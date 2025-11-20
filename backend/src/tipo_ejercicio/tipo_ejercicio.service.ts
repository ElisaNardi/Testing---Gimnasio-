import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { tipo_ejercicio } from "./entities/tipo_ejercicio.entity";
import { Create_tipo_ejercicioDto } from './dto/create-tipo_ejercicio.dto';

@Injectable()
export class tipo_ejercicio_service {
  constructor(
    @InjectRepository(tipo_ejercicio)
    private readonly repo: Repository<tipo_ejercicio>,
  ) {}

  async create(TipoEjercicio: Create_tipo_ejercicioDto): Promise<tipo_ejercicio> {
    const entity = this.repo.create(TipoEjercicio);
    return this.repo.save(entity);
  }

  findAll(): Promise<tipo_ejercicio[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<tipo_ejercicio> {
    const found = await this.repo.findOne({ where: { id_tipo_ejercicio: id } });
    if (!found) throw new NotFoundException('TipoEjercicio no encontrado');
    return found;
  }

  async update(id: number, createTipoEjercicioDto: Create_tipo_ejercicioDto): Promise<tipo_ejercicio> {
    const entity = await this.findOne(id);
    if (createTipoEjercicioDto.descripcion !== undefined) entity.descripcion = createTipoEjercicioDto.descripcion;
    return this.repo.save(entity);
  }

  async remove(id: number) {
    const TipoEjercicio = await this.findOne(id);
    if (!TipoEjercicio) throw new NotFoundException('TipoEjercicio no encontrado');
    await this.repo.remove(TipoEjercicio);
  }
}
