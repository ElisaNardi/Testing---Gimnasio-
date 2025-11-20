import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata } from '@nestjs/common';
import { MetodoDePagoService } from './metodo_de_pago.service';
import { CreateMetodoDePagoDto } from './dto/create-metodo_de_pago.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('metodo-de-pago')
export class MetodoDePagoController {
  constructor(private readonly metodoDePagoService: MetodoDePagoService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createMetodoDePagoDto: CreateMetodoDePagoDto) {
    return this.metodoDePagoService.create(createMetodoDePagoDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  async findAll() {
    const metodosDePago = await this.metodoDePagoService.findAll();
    return metodosDePago;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const metodoDePago = await this.metodoDePagoService.findOne(+id);
    if (!metodoDePago) {
      return { message: 'Método de pago no encontrado' };
    }
    return metodoDePago;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateMetodoDePagoDto: CreateMetodoDePagoDto) {
    const updatedMetodoDePago = await this.metodoDePagoService.update(+id, updateMetodoDePagoDto);
    if (!updatedMetodoDePago) {
      return { message: 'Método de pago no encontrado' };
    }
    return updatedMetodoDePago;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.metodoDePagoService.remove(+id);
  }
  
}
