import { Injectable, NotFoundException, SetMetadata, UseGuards } from '@nestjs/common';
import { CreateMetodoDePagoDto } from './dto/create-metodo_de_pago.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetodoDePago } from './entities/metodo_de_pago.entity';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Injectable()
export class MetodoDePagoService {

  constructor(
    @InjectRepository(MetodoDePago)
    private metodoDePagoRepository: Repository<MetodoDePago>,
  ) {}

  create(createMetodoDePagoDto: CreateMetodoDePagoDto) {
    const metodoDePago = this.metodoDePagoRepository.create(createMetodoDePagoDto);
    return this.metodoDePagoRepository.save(metodoDePago);
  }

  async findAll(): Promise<MetodoDePago[]> {
    return await this.metodoDePagoRepository.find();
  }

  async findOne(id: number): Promise<MetodoDePago | null> {
    if (!id) {
      throw new NotFoundException('ID de método de pago no proporcionado');
    }
    return await this.metodoDePagoRepository.findOneBy({ id_metodo_de_pago: id });
  }

  async update(id: number, updateMetodoDePagoDto: CreateMetodoDePagoDto) {
    if (!await this.metodoDePagoRepository.findOneBy({ id_metodo_de_pago: id })) {
      throw new NotFoundException('Método de pago no encontrado');
    }
    return await this.metodoDePagoRepository.update(id, updateMetodoDePagoDto);
  } 

  async remove(id: number) {
    const metodo_de_pago = await this.metodoDePagoRepository.findOneBy({ id_metodo_de_pago: id });
    if (metodo_de_pago) {
      return await this.metodoDePagoRepository.update(id, { eliminado: true });
    }
    else {
      throw new NotFoundException('Método de pago no encontrado');
    }
  }
}
