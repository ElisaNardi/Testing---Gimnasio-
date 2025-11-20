import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEstadoInscripcionDto } from './dto/create-estado_inscripcion.dto';
import { UpdateEstadoInscripcionDto } from './dto/update-estado_inscripcion.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { EstadoInscripcion } from './entities/estado_inscripcion.entity';
import { Repository } from 'typeorm';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { EstadoContext } from './state/estado.contex';

@Injectable()
export class EstadoInscripcionService {
  constructor(
    @InjectRepository(EstadoInscripcion)
    private readonly estadoInscripcionRepository: Repository<EstadoInscripcion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
  ) {}

  async verificarEstadoInscripcion(id: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({ where: { id_Inscripcion: id } });
    if (!inscripcion) throw new NotFoundException('Inscripción no encontrada');

    const contexto = new EstadoContext(inscripcion);
    await contexto.verificarEstado();

    return this.inscripcionRepo.save(inscripcion);
  }

  async renovarInscripcion(id: number): Promise<Inscripcion> {
    const inscripcion = await this.inscripcionRepo.findOne({ where: { id_Inscripcion: id } });
    if (!inscripcion) throw new NotFoundException('Inscripción no encontrada');

    const contexto = new EstadoContext(inscripcion);
    await contexto.renovar();

    return this.inscripcionRepo.save(inscripcion);
  }

  create(createEstadoInscripcionDto: CreateEstadoInscripcionDto) {
    const nuevoEstado = this.estadoInscripcionRepository.create(createEstadoInscripcionDto);
    if (!nuevoEstado) {
      throw new NotFoundException('Error creating EstadoInscripcion');
    }
    return this.estadoInscripcionRepository.save(nuevoEstado);
  }
  
  findAll() {
    return this.estadoInscripcionRepository.find({ where: { eliminado: false } });
  }

  findOne(id: number) {
    if (!id) {
      throw new NotFoundException('ID must be provided');
    }
    return this.estadoInscripcionRepository.findOne({ where: { id_EstadoInscripcion: id, eliminado: false } });
  }

  async update(id: number, UpdateEstadoInscripcionDto: UpdateEstadoInscripcionDto) {
    if (!(await this.estadoInscripcionRepository.findOne({ where: { id_EstadoInscripcion: id } }))) {
      throw new NotFoundException('EstadoInscripcion not found');
    }
    return await this.estadoInscripcionRepository.update(id, UpdateEstadoInscripcionDto);
  } 

  async remove(id: number) {
    const estado = await this.estadoInscripcionRepository.findOne({ where: { id_EstadoInscripcion: id } });
    if (estado) {
      estado.eliminado = true;
      return this.estadoInscripcionRepository.save(estado);
    }
    else {
      throw new NotFoundException('EstadoInscripcion not found');
    }
  }
}
