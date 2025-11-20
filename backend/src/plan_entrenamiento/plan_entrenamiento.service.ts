import { Injectable, NotFoundException } from '@nestjs/common'; 
 //@Injectable: marca la clase como inyectable (DI).
//NotFoundException: error HTTP 404 listo para usar.
import { InjectRepository } from '@nestjs/typeorm';// Decorador para pedirle a Nest el Repository<T> de TypeORM.
import { Repository } from 'typeorm';// Tipo genérico de TypeORM que expone métodos: find, findOne, save, remove, etc.
// Entity y DTOs
import { Plan_entrenamiento} from './entities/plan_entrenamiento.entity';// Tu entidad (mapea a la tabla 'plan_entrenamiento').
import { create_plan_entrenamiento_Dto  } from './dto/create_plan_entrenamiento.dto'; // DTO de creación (ya validado por ValidationPipe).
import { update_plan_entrenamiento_Dto } from './dto/update_plan_entrenamiento.dto'; // DTO de actualización (Partial del Create).
import { Detalle_plan_entrenamiento } from 'src/detalle_plan_entrenamiento/entities/detalle_plan_entrenamiento.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

@Injectable() //  Hace que esta clase pueda ser inyectada como "provider" en Nest.
export class PlanEntrenamientoService {//Declarás la clase del servicio (lógica de negocio).

  constructor(
    @InjectRepository(Plan_entrenamiento)// Le pedís a Nest/TypeORM el Repository<PlanEntrenamiento>.
    private readonly repo: Repository<Plan_entrenamiento>,// Propiedad inyectada: hablamos con la base de datos.
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepository: Repository<Inscripcion>,
    @InjectRepository(Detalle_plan_entrenamiento)
    private readonly detallePlanRepository: Repository<Detalle_plan_entrenamiento>,
  ) {}


  async create(dto: create_plan_entrenamiento_Dto ): Promise<Plan_entrenamiento> { //Método asíncrono: devuelve Promise<Entidad>.
    const entity = this.repo.create(dto);// Crea una instancia de la entidad en memoria (NO guarda).
    return this.repo.save(entity);//Persiste en DB: INSERT (y devuelve la entidad con ID).
  }

 //Obtiene la rutina del cliente agrupada por día
  async obtenerPlanCliente(idCliente: number) {
    // Buscar la inscripción activa del cliente
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { 
        cliente: { id_cliente: idCliente },
        eliminado: false 
      },
      relations: ['plan_entrenamiento']
    });
    //Verificar si la inscripción existe y tiene un plan de entrenamiento
    if (!inscripcion) {
      throw new NotFoundException('Cliente no tiene una inscripción activa');
    }
    if (!inscripcion.plan_entrenamiento) {
      throw new NotFoundException('La inscripción no tiene un plan de entrenamiento asignado');
    }

    // Buscar los detalles del plan de entrenamiento asociado a la inscripción
    const detallesPlan = await this.detallePlanRepository.find({
      where: { 
        plan_entrenamiento: { id_plan_entrenamiento: inscripcion.plan_entrenamiento.id_plan_entrenamiento },
        eliminado: false 
      },
      relations: [
        'id_ejercicio', 
        'id_ejercicio.tipo_ejercicio'
      ],
      order: {
        dia: 'ASC', // Ordenar por día ascendente
        id_detalle_plan_entrenamiento: 'ASC' // Ordenar por ID de detalle para mantener un orden consistente dentro del día
      }
    });
    console.log(` Encontrados ${detallesPlan.length} detalles del plan`);
    // Agrupar por día
    const planAgrupadoPorDia = this.agruparPorDia(detallesPlan);
    return {
      plan_entrenamiento: {
        id: inscripcion.plan_entrenamiento.id_plan_entrenamiento,
        numero: inscripcion.plan_entrenamiento.numeroPlanEntrenamiento,
      },
      dias: planAgrupadoPorDia
    };
  }
  // Función para agrupar los detalles por día
  private agruparPorDia(detalles: Detalle_plan_entrenamiento[]) {
    const agrupado = {};

    detalles.forEach(detalle => {
      if (!agrupado[detalle.dia]) {
        agrupado[detalle.dia] = [];
      }

      // Agregar el detalle al día correspondiente
      agrupado[detalle.dia].push({
        id_detalle: detalle.id_detalle_plan_entrenamiento,
        ejercicio: {
          id: detalle.id_ejercicio.id_Ejercicio, 
          nombre: detalle.id_ejercicio.nombre,   
          tipo: detalle.id_ejercicio.tipo_ejercicio?.nombre,
          linkVideo: detalle.id_ejercicio.linkVideo
        },
        series: detalle.series,
        repeticiones: detalle.repeticiones,
        rir: detalle.rir,
        descanso: detalle.descanso
      });
    });
    // Convertir a array ordenado
    return Object.keys(agrupado)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map(dia => ({
        dia: parseInt(dia),
        ejercicios: agrupado[dia]
      }));
  }

  async findAll(): Promise<Plan_entrenamiento[]> { //Lista: devuelve Promise<Array<Entidad>>.
    return this.repo.find();//SELECT * FROM plan_entrenamiento (respecto a la entidad).
  }

  async findOne(id: number): Promise<Plan_entrenamiento> {// Trae 1 por ID (o 404 si no existe).
    const found = await this.repo.findOne({// Espera a la consulta (Promise → await).
      where: { id_plan_entrenamiento: id }, // Criterio: columna PK de tu entidad = id recibido.
    });
    if (!found) throw new NotFoundException('Plan no encontrado'); // Si vino null → tira 404 (controlado, prolijo).
    return found;// Si existe → devuelve.
  }

  async update(//Actualización parcial (PATCH).
    id: number,// Identificador del plan a editar.
    dto: update_plan_entrenamiento_Dto// Cambios (todos opcionales por PartialType).
  ): Promise<Plan_entrenamiento> {
    const plan = await this.findOne(id); // Reuso findOne: si no existe, ya lanza 404.
    if (!plan) {
      throw new NotFoundException('Plan no encontrado');
    }
    Object.assign(plan, dto);//Mezclo propiedades del dto sobre la entidad cargada.
    return this.repo.save(plan);//save detecta que ya tiene ID → hace UPDATE.
  }

  async remove(id: number) {  //Borrado: por ahora físico.
    const plan = await this.findOne(id)//Verifico existencia (404 si no existe).
    if (!plan) {
      throw new NotFoundException('Plan no encontrado');
    }
    return this.repo.update(id, { eliminado: true });
  }
}
