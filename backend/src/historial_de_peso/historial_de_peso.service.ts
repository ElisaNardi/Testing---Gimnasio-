import { Injectable } from '@nestjs/common';
import { CreateHistorialDePesoDto } from './dto/create-historial_de_peso.dto';
import { UpdateHistorialDePesoDto } from './dto/update-historial_de_peso.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { HistorialDePeso } from './entities/historial_de_peso.entity';
import { Repository } from 'typeorm';

@Injectable()
export class HistorialDePesoService {
  constructor(
    @InjectRepository(HistorialDePeso)
    private readonly historialDePesoRepository: Repository<HistorialDePeso>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}
 
  async create(createHistorialDePesoDto: CreateHistorialDePesoDto): Promise<HistorialDePeso> {
      const cliente = await this.clienteRepository.findOne({
      where: { id_cliente: createHistorialDePesoDto.id_cliente, eliminado: false }
    });
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }
    const historialDePeso = this.historialDePesoRepository.create({
      peso: createHistorialDePesoDto.peso,
      cliente: cliente,
    });
    return await this.historialDePesoRepository.save(historialDePeso);
  }
  
  async findAll(): Promise<HistorialDePeso[]> {
    return await this.historialDePesoRepository.find({ where: { eliminado: false } });
  }

  async findOne(id: number): Promise<HistorialDePeso> {
    const historialDePeso =  await this.historialDePesoRepository.findOne({
      where: { id_historial_de_peso: id, eliminado: false }
    });
    if (!historialDePeso) {
      throw new Error('Historial de peso no encontrado');
    }
    return historialDePeso;
  }

  async meHistorialDePeso(id_cliente: number): Promise<HistorialDePeso[]> {
    return await this.historialDePesoRepository.find({ 
      where: { cliente: { id_cliente: id_cliente, eliminado: false }, eliminado: false },
      order: { fecha: 'DESC' }
    });
  }

  async update(id: number, updateHistorialDePesoDto: UpdateHistorialDePesoDto): Promise<HistorialDePeso> {
    await this.historialDePesoRepository.update(id, updateHistorialDePesoDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const historialDePeso = await this.findOne(id);
    if (!historialDePeso) {
      throw new Error('Historial de peso no encontrado');
    }
    await this.historialDePesoRepository.update(historialDePeso.id_historial_de_peso, { eliminado: true });
  }

}