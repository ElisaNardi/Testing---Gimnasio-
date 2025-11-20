import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateEjercicioDto } from './dto/create-ejercicio.dto';
import { UpdateEjercicioDto } from './dto/update-ejercicio.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ejercicio } from './entities/ejercicio.entity';
import { tipo_ejercicio } from 'src/tipo_ejercicio/entities/tipo_ejercicio.entity';

@Injectable()
export class EjercicioService {
  constructor( // Este contructor se encarga de cargar el repositorio de ejercicios que vendria a ser la forma por la cual vamos a comunicarnos con la base de datos.
    @InjectRepository(Ejercicio)
    private readonly ejercicioRepository: Repository<Ejercicio>,
    @InjectRepository(tipo_ejercicio)
    private readonly tipoEjercicioRepository: Repository<tipo_ejercicio>,
  ) { }

async create(createEjercicioDto: CreateEjercicioDto): Promise<Ejercicio> {
  // Verificar que el tipo de ejercicio existe
  const tipoExists = await this.tipoEjercicioRepository.exist({
    where: { id_tipo_ejercicio: createEjercicioDto.id_tipo_ejercicio }
  });
  if (!tipoExists) {
    throw new NotFoundException('Tipo de ejercicio no encontrado');
  }
  // Crear ejercicio
  const ejercicio = this.ejercicioRepository.create({
    nombre: createEjercicioDto.nombre,
    descripcion: createEjercicioDto.descripcion,
    linkVideo: createEjercicioDto.linkVideo,
    tipo_ejercicio: { id_tipo_ejercicio: createEjercicioDto.id_tipo_ejercicio } as tipo_ejercicio,
  });
  return await this.ejercicioRepository.save(ejercicio);
}


  async findAll(): Promise<Ejercicio[]> { // Este metoddo devuelve una promesa que es un array de los ejercicios encontrados en la base de datos con el .find()
    return await this.ejercicioRepository.find();
  }

  async findOneBy(id: number): Promise<Ejercicio | null> {
    if (!id) {
      throw new NotFoundException('ID de ejercicio no proporcionado');
    }
    return await this.ejercicioRepository.findOneBy({ id_Ejercicio: id });
  }

  async update(id: number, updateEjercicioDto: UpdateEjercicioDto) {
    if (updateEjercicioDto.id_tipo_ejercicio) {
      const tipoExists = await this.tipoEjercicioRepository.exist({
        where: { id_tipo_ejercicio: updateEjercicioDto.id_tipo_ejercicio }
      });
      if (!tipoExists) {
        throw new NotFoundException('Tipo de ejercicio no encontrado');
      }
    }
    return await this.ejercicioRepository.update(id, updateEjercicioDto);
  }

  async remove(id: number) {
    const ejercicio = await this.ejercicioRepository.findOneBy({ id_Ejercicio: id });
    if (ejercicio) {
      return await this.ejercicioRepository.update(id, { eliminado: true });
    }
    else {
      throw new NotFoundException('Ejercicio no encontrado');
    }
  }
}




