import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDetallePlanEntrenamientoDto } from './dto/create-detalle_plan_entrenamiento.dto';
import { Ejercicio } from 'src/ejercicio/entities/ejercicio.entity';
import { Detalle_plan_entrenamiento } from './entities/detalle_plan_entrenamiento.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';

@Injectable()
export class DetallePlanEntrenamientoService {

  constructor(
    @InjectRepository(Detalle_plan_entrenamiento)
    private readonly detallePlanEntrenamientoRepository: Repository<Detalle_plan_entrenamiento>,
    @InjectRepository(Ejercicio)
    private readonly ejercicioRepository: Repository<Ejercicio>,
    @InjectRepository(Plan_entrenamiento)
    private readonly planEntrenamientoRepository: Repository<Plan_entrenamiento>,
  ) {}

  async create(createDetallePlanEntrenamientoDto: CreateDetallePlanEntrenamientoDto): Promise<Detalle_plan_entrenamiento> {
    // Verificar que el ejercicio existe
    const ejercicioExiste = await this.ejercicioRepository.exist({
      where: { id_Ejercicio: createDetallePlanEntrenamientoDto.ejercicio }
    });
    if (!ejercicioExiste) {
      throw new NotFoundException('Ejercicio no encontrado');
    }
    const planExiste = await this.planEntrenamientoRepository.exist({
      where: { id_plan_entrenamiento: createDetallePlanEntrenamientoDto.planEntrenamiento }
    });
    if (!ejercicioExiste && !planExiste) {
      throw new NotFoundException('Ejercicio o plan de entrenamiento no encontrado');
    }
    // Crear detalle de plan de entrenamiento
    const detalle = this.detallePlanEntrenamientoRepository.create({
      dia: createDetallePlanEntrenamientoDto.dia,
      id_ejercicio: { id_Ejercicio: createDetallePlanEntrenamientoDto.ejercicio } as Ejercicio,
      series: createDetallePlanEntrenamientoDto.series,
      repeticiones: createDetallePlanEntrenamientoDto.repeticiones,
      rir: createDetallePlanEntrenamientoDto.rir,
      descanso: createDetallePlanEntrenamientoDto.descanso,
      plan_entrenamiento: { id_plan_entrenamiento: createDetallePlanEntrenamientoDto.planEntrenamiento } as Plan_entrenamiento,
    });
    return await this.detallePlanEntrenamientoRepository.save(detalle);
  }

  async findAll(): Promise<Detalle_plan_entrenamiento[]> {
    return await this.detallePlanEntrenamientoRepository.find();
  }

  async findOne(id: number): Promise<Detalle_plan_entrenamiento> {
    const detalle = await this.detallePlanEntrenamientoRepository.findOne({ where: { id_detalle_plan_entrenamiento: id } });
    if (!detalle) {
      throw new NotFoundException('Detalle de plan de entrenamiento no encontrado');
    }
    return detalle;
  }

  async update(id: number, updateDetallePlanEntrenamientoDto: CreateDetallePlanEntrenamientoDto) {
    const detalle = await this.findOne(id);
    if (!detalle) {
      throw new NotFoundException('Detalle de plan de entrenamiento no encontrado');
    }
    else {
    return await this.detallePlanEntrenamientoRepository.update(id, {
        dia: updateDetallePlanEntrenamientoDto.dia,
        id_ejercicio: { id_Ejercicio: updateDetallePlanEntrenamientoDto.ejercicio } as Ejercicio,
        series: updateDetallePlanEntrenamientoDto.series,
        repeticiones: updateDetallePlanEntrenamientoDto.repeticiones,
        rir: updateDetallePlanEntrenamientoDto.rir,
        descanso: updateDetallePlanEntrenamientoDto.descanso
      });
    }
  }

  async remove(id: number) {
    const detalle = await this.findOne(id);
    if (!detalle) {
        throw new NotFoundException('Detalle de plan de entrenamiento no encontrado');
    }
    return await this.detallePlanEntrenamientoRepository.delete(id);


  }
}
