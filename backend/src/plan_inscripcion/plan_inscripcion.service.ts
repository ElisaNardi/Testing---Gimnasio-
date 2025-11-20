import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan_inscripcion } from './entities/plan_inscripcion.entity'; // Asegúrate de que la ruta sea correcta
import { CreatePlanInscripcionDto } from './dto/createplan_inscripcion.dto'; // Importamos el DTO
import { UpdatePlanInscripcionDto } from './dto/updateplan_inscripcion.dto';

@Injectable()
export class PlanInscripcionService {
  constructor(
    @InjectRepository(Plan_inscripcion)
    private readonly planInscripcionRepository: Repository<Plan_inscripcion>, // Repositorio inyectado
  ) {}

  async create(createPlanDto: CreatePlanInscripcionDto): Promise<Plan_inscripcion> {
    // Verificar si ya existe un plan con el mismo nombre
    const existingPlan = await this.planInscripcionRepository.findOne({
      where: { nombre: createPlanDto.nombre },
    });
    if (existingPlan) {
      throw new ConflictException('El nombre ya está registrado');
    }

    // Crear y guardar el nuevo plan de inscripción
    const plan = this.planInscripcionRepository.create(createPlanDto);
    return await this.planInscripcionRepository.save(plan);
  }

  //Trae todos los planes de inscripción
  async findAll(): Promise<Plan_inscripcion[]> {
    return await this.planInscripcionRepository.find();
  }

  //trae un plan de inscripción por id
  async findOne(id: number): Promise<Plan_inscripcion> {
    const plan = await this.planInscripcionRepository.findOne({
      where: { id_plan_inscripcion: id },
    });

    if (!plan) {
      throw new NotFoundException(`Plan de Inscripción con ID ${id} no encontrado`);
    }

    return plan;
  }

  async update(id: number, updateDto: UpdatePlanInscripcionDto): Promise<Plan_inscripcion> {
    // Si viene nombre, validar unicidad con otros registros
    if (updateDto.nombre) {
      const conflict = await this.planInscripcionRepository.findOne({
        where: { nombre: updateDto.nombre },
      });
      if (conflict && conflict.id_plan_inscripcion !== id) {
        throw new ConflictException('El nombre ya está registrado');
      }
    }

    const preloaded = await this.planInscripcionRepository.preload({
      id_plan_inscripcion: id,
      ...updateDto,
    } as Plan_inscripcion);

    if (!preloaded) {
      throw new NotFoundException(`Plan de Inscripción con ID ${id} no encontrado`);
    }

    return await this.planInscripcionRepository.save(preloaded);
  }

 //Elimina un plan de inscripción por id
  async remove(id: number): Promise<void> {
    // Verifica si existe
    const plan = await this.planInscripcionRepository.findOne({
      where: { id_plan_inscripcion: id },
    });
    if (!plan) {
      throw new NotFoundException(`Plan de Inscripción con ID ${id} no encontrado`);
    }
    await this.planInscripcionRepository.delete(id);
  }
}
