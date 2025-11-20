import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cobro } from './entities/cobro.entity';
import { RegisterCobroDto } from './dto/register-cobro.dto';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { MetodoDePago } from 'src/metodo_de_pago/entities/metodo_de_pago.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { EstadoContext } from 'src/estado_inscripcion/state/estado.contex';
import { NotificacionService } from 'src/notificacion/email_notificacion.service';

@Injectable()
export class CobroService {
  constructor(
    @InjectRepository(Cobro)
    private readonly cobroRepository: Repository<Cobro>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepository: Repository<Inscripcion>,
    @InjectRepository(EstadoInscripcion)
    private readonly estadoInscripcionRepository: Repository<EstadoInscripcion>,
    @InjectRepository(Plan_inscripcion)
    private readonly planInscripcionRepository: Repository<Plan_inscripcion>,
    @InjectRepository(MetodoDePago)
    private readonly metodoDePagoRepository: Repository<MetodoDePago>,
    @InjectRepository(Profesor)
    private readonly profesorRepository: Repository<Profesor>,
    private readonly notificacionService: NotificacionService,
  ) {}

  async registrarCobro(id_profesor_logeado: number, registerCobroDto: RegisterCobroDto): Promise<Cobro> {
    // Validar existencia de inscripción y cargar datos necesarios
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { id_Inscripcion: registerCobroDto.inscripcion },
      relations: ['cliente', 'plan_inscripcion']
    });
    
    if (!inscripcion) {
      throw new NotFoundException(`Inscripción con ID ${registerCobroDto.inscripcion} no encontrada.`);
    }

    // Cargar entidades completas
    const estadoActivo = await this.estadoInscripcionRepository.findOne({
      where: { id_EstadoInscripcion: 1 }
    });
    if (!estadoActivo) {
      throw new NotFoundException('Estado de inscripción ACTIVO no encontrado.');
    }

    const metodoDePagoEntity = await this.metodoDePagoRepository.findOne({
      where: { id_metodo_de_pago: registerCobroDto.metodo_de_pago }
    });
    if (!metodoDePagoEntity) {
      throw new NotFoundException(`Método de pago con ID ${registerCobroDto.metodo_de_pago} no encontrado.`);
    }

    const profesorLogeado = await this.profesorRepository.findOne({ 
      where: { id_profesor: id_profesor_logeado }
    });
    if (!profesorLogeado) {
      throw new NotFoundException(`Profesor con ID ${id_profesor_logeado} no encontrado.`);
    }

    // Datos a utilizar
    const fechaCobro = new Date();
    const nuevaFechaVencimiento = new Date(fechaCobro.getTime() + (30 * 24 * 60 * 60 * 1000));

    // Manejar Cambio de Plan
    let planUtilizado = inscripcion.plan_inscripcion;
    
    if (registerCobroDto.planInscripcion) {
      const nuevoPlan = await this.planInscripcionRepository.findOne({
        where: { id_plan_inscripcion: registerCobroDto.planInscripcion }
      });
      if (!nuevoPlan) {
        throw new NotFoundException(`Nuevo Plan de Inscripción con ID ${registerCobroDto.planInscripcion} no encontrado.`);
      }
      // Actualizar la FK de la inscripción
      inscripcion.plan_inscripcion = nuevoPlan;
      planUtilizado = nuevoPlan;
    }

    // Usar patrón State para manejar la renovación/estado de la inscripción
    try {
      const estadoContext = new EstadoContext(inscripcion);
      // renovar() actualizará fechaVencimiento y estado según la estrategia
      await estadoContext.renovar();
    } catch (err) {
      // Si el state falla, fallback a establecer fecha y estado por defecto
      inscripcion.Estado_Inscripcion = estadoActivo;
      inscripcion.fechaVencimiento = nuevaFechaVencimiento;
    }

    await this.inscripcionRepository.save(inscripcion);

    // Registrar el Cobro
    const nuevoCobro = new Cobro();
    if ( planUtilizado.precio < 0) {
      throw new BadRequestException('El monto del plan de inscripción no puede ser negativo.');
    }
    nuevoCobro.inscripcion = inscripcion;
    nuevoCobro.plan_inscripcion = planUtilizado;
    nuevoCobro.metodoDePago = metodoDePagoEntity;
    nuevoCobro.monto = planUtilizado.precio;
    nuevoCobro.fechaCobro = fechaCobro;
    nuevoCobro.profesor_cobro = profesorLogeado;
    nuevoCobro.eliminado = false;

    const cobroGuardado = await this.cobroRepository.save(nuevoCobro);

    // Enviar notificación por email usando el servicio existente
    try {
      await this.notificacionService.sendEmail({
        to: inscripcion.cliente?.correo,
        subject: 'Pago recibido - Inscripción reactivada',
        template: 'reactivacion',
        context: {
          nombre: inscripcion.cliente?.nombre,
          plan: planUtilizado?.nombre,
          fechaVencimiento: inscripcion.fechaVencimiento,
        },
      });
    } catch (err) {
      // Log/error handling se puede mejorar; por ahora no rompemos el flujo si falla el email
      console.error('Error enviando notificación de cobro:', err.message || err);
    }

    return cobroGuardado;
  }
  
  async registrarCobroInicial(data: { 
    inscripcion: Inscripcion,
    plan: Plan_inscripcion,
    metodoDePagoId: number,
    id_profesor_logeado: number 
  }): Promise<Cobro> {
    // Cargar entidad completa del método de pago
    const metodoDePagoEntity = await this.metodoDePagoRepository.findOne({
      where: { id_metodo_de_pago: data.metodoDePagoId }
    });
    if (!metodoDePagoEntity) {
      throw new NotFoundException(`Método de pago con ID ${data.metodoDePagoId} no encontrado.`);
    }
    const profesorLogeado = await this.profesorRepository.findOne({ 
      where: { id_profesor: data.id_profesor_logeado }
    });
    if (!profesorLogeado) {
      throw new NotFoundException(`Profesor con ID ${data.id_profesor_logeado} no encontrado.`);
    }

    // Crear el cobro inicial
    const fechaCobro = new Date();
    const cobroInicial = new Cobro();
    if ( data.plan.precio < 0) {
      throw new BadRequestException('El monto del plan de inscripción no puede ser negativo.');
    }
    cobroInicial.inscripcion = data.inscripcion;
    cobroInicial.plan_inscripcion = data.plan;
    cobroInicial.metodoDePago = metodoDePagoEntity;
    cobroInicial.monto = data.plan.precio;
    cobroInicial.profesor_cobro = profesorLogeado; // Quien registra el cobro inicial
    cobroInicial.fechaCobro = fechaCobro;
    cobroInicial.eliminado = false;

    const cobroGuardado = await this.cobroRepository.save(cobroInicial);
    // Notificar al cliente sobre el cobro inicial / reactivación
    try {
      await this.notificacionService.sendEmail({
        to: data.inscripcion.cliente?.correo,
        subject: 'Pago inicial registrado',
        template: 'primera_vez',
        context: {
          nombre: data.inscripcion.cliente?.nombre,
          plan: data.plan.nombre,
          fechaVencimiento: data.inscripcion.fechaVencimiento,
        },
      });
    } catch (err) {
      console.error('Error enviando notificación de cobro inicial:', err.message || err);
    }

    return cobroGuardado;
  }

  async findAll(): Promise<Cobro[]> {
    return await this.cobroRepository.find({ 
      where: { eliminado: false },
      relations: ['inscripcion', 'plan_inscripcion', 'metodoDePago', 'profesor_cobro'] 
    });
  }

  async obtenerCobrosPorAlumno(id_cliente: number): Promise<Cobro[]> {
    const cobros = await this.cobroRepository.createQueryBuilder('cobro')
      .leftJoinAndSelect('cobro.inscripcion', 'inscripcion')
      .leftJoinAndSelect('cobro.plan_inscripcion', 'plan_inscripcion')
      .leftJoinAndSelect('cobro.metodoDePago', 'metodoDePago')
      .leftJoinAndSelect('cobro.profesor_cobro', 'profesor_cobro') 
      .where('inscripcion.cliente = :id_cliente', { id_cliente })
      .andWhere('cobro.eliminado = false')
      .getMany();
    return cobros;
  }

  async findOne(id: number): Promise<Cobro> {
    const cobro = await this.cobroRepository.findOne({
      where: { id_cobro: id, eliminado: false },
      relations: ['inscripcion', 'plan_inscripcion', 'metodoDePago', 'profesor_cobro'] 
    });
    if (!cobro) {
      throw new NotFoundException(`Cobro con ID ${id} no encontrado.`);
    }
    return cobro;
  }

  async remove(id: number) {
    const cobro = await this.cobroRepository.findOne({ where: { id_cobro: id } });
    if (!cobro) {
      throw new NotFoundException(`Cobro con ID ${id} no encontrado.`);
    }
    cobro.eliminado = true;
    return await this.cobroRepository.save(cobro);
  }
}