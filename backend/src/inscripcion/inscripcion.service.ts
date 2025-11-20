import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateInscripcionDto } from './dto/create-inscripcion.dto';
import { UpdateInscripcionDto } from './dto/update-inscripcion.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Inscripcion } from './entities/inscripcion.entity';
import { Repository } from 'typeorm';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { CobroService } from 'src/cobro/cobro.service';

@Injectable()
export class InscripcionService {
  constructor(
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepository: Repository<Inscripcion>,
    @InjectRepository(EstadoInscripcion)
    private readonly estadoInscripcionRepository: Repository<EstadoInscripcion>,
    @InjectRepository(Plan_inscripcion)
    private readonly planInscripcionRepository: Repository<Plan_inscripcion>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Profesor)
    private readonly profesorRepository: Repository<Profesor>,
    @InjectRepository(Plan_entrenamiento)
    private readonly planEntrenamientoRepository: Repository<Plan_entrenamiento>,
    private readonly cobroService: CobroService,
  ) {}

  async create(id_profesor_logeado: number, createInscripcionDto: CreateInscripcionDto): Promise<Inscripcion> {
    // Desestructurar el DTO para obtener los IDs
    const { cliente, profesor, plan_entrenamiento, planInscripcion, metodoDePagoId } = createInscripcionDto; 

    // Verificar si el cliente ya tiene una inscripción activa
    const activeInscriptionExists = await this.inscripcionRepository.exist({
      where: { 
        cliente: { id_cliente: cliente },
        eliminado: false 
      }
    });
    if (activeInscriptionExists) {
      throw new ConflictException(`El Cliente con ID ${cliente} ya tiene una inscripción activa.`);
    }

    // Verificar que las entidades relacionadas existen
    const clienteEntity = await this.clienteRepository.findOne({ 
      where: { id_cliente: cliente }
    });
    if (!clienteEntity) {
      throw new NotFoundException(`Cliente con ID ${cliente} no encontrado.`);
    }

    const profesorEntity = await this.profesorRepository.findOne({ 
      where: { id_profesor: profesor }
    });
    if (!profesorEntity) {
      throw new NotFoundException(`Profesor con ID ${profesor} no encontrado.`);
    }

    const planEntrenamientoEntity = await this.planEntrenamientoRepository.findOne({ 
      where: { id_plan_entrenamiento: plan_entrenamiento }
    });
    
    if (!planEntrenamientoEntity) {
      throw new NotFoundException(`Plan de Entrenamiento con ID ${plan_entrenamiento} no encontrado.`);
    }

    const planInscripcionEntity = await this.planInscripcionRepository.findOne({ 
      where: { id_plan_inscripcion: planInscripcion }
    });
    if (!planInscripcionEntity) {
      throw new NotFoundException(`Plan de Inscripción con ID ${planInscripcion} no encontrado.`);
    }

    const estadoInscripcionEntity = await this.estadoInscripcionRepository.findOne({ 
      where: { id_EstadoInscripcion: 1 }
    });
    if (!estadoInscripcionEntity) {
      throw new NotFoundException('Estado de inscripción ACTIVO no encontrado.');
    }

    // Calcular las fechas
    const fechaInscripcion = new Date();
    const fechaVencimiento = new Date(fechaInscripcion.getTime() + (30 * 24 * 60 * 60 * 1000));
    
    // Crear la inscripción
    const inscripcion = new Inscripcion();
    inscripcion.cliente = clienteEntity;
    inscripcion.profesor = profesorEntity;
    inscripcion.plan_entrenamiento = planEntrenamientoEntity;
    inscripcion.plan_inscripcion = planInscripcionEntity;
    inscripcion.Estado_Inscripcion = estadoInscripcionEntity;
    inscripcion.fechaInscripcion = fechaInscripcion;
    inscripcion.fechaVencimiento = fechaVencimiento;
    inscripcion.eliminado = false;

    const inscripcionGuardada = await this.inscripcionRepository.save(inscripcion);

    // Registra el cobro inicial PASANDO el profesor logeado
    try {
      await this.cobroService.registrarCobroInicial({
        inscripcion: inscripcionGuardada,
        plan: planInscripcionEntity,
        metodoDePagoId: metodoDePagoId,
        id_profesor_logeado: id_profesor_logeado
      });
    } catch (e) {
      await this.inscripcionRepository.delete(inscripcionGuardada.id_Inscripcion);
      throw new Error(`Inscripción exitosa pero falló el cobro: ${e.message}`);
    }
    
    return inscripcionGuardada;
  }

  async findAll(): Promise<Inscripcion[]> {
    return this.inscripcionRepository.find({
      where: { eliminado: false },
      relations: ['cliente', 'profesor', 'plan_entrenamiento', 'plan_inscripcion', 'Estado_Inscripcion'],
    });
  }

  async findOne(id: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { id_Inscripcion: id },
      relations: ['cliente', 'profesor', 'plan_entrenamiento', 'plan_inscripcion', 'Estado_Inscripcion'],
    });
    if (!inscripcion) {
      throw new NotFoundException(`Inscripción con ID ${id} no encontrada.`);
    }
    return inscripcion;
  }

  async update(id: number, updateInscripcionDto: UpdateInscripcionDto) {
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { id_Inscripcion: id }
    });
    if (!inscripcion) {
      throw new NotFoundException(`Inscripción con ID ${id} no encontrada.`);
    }
    Object.assign(inscripcion, updateInscripcionDto);
    return await this.inscripcionRepository.save(inscripcion);
  }

  async remove(id: number) {
    const inscripcion = await this.inscripcionRepository.findOne({ 
      where: { id_Inscripcion: id } 
    });
    if (!inscripcion) {
      throw new NotFoundException(`Inscripción con ID ${id} no encontrada.`);
    }
    inscripcion.eliminado = true;
    return await this.inscripcionRepository.save(inscripcion);
  }
}