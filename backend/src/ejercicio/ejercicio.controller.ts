import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException } from '@nestjs/common';
import { EjercicioService } from './ejercicio.service';
import { CreateEjercicioDto } from './dto/create-ejercicio.dto';
import { UpdateEjercicioDto } from './dto/update-ejercicio.dto';
import { UseGuards, SetMetadata } from '@nestjs/common';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';

@Controller('ejercicio')
export class EjercicioController {
  constructor(private readonly ejercicioService: EjercicioService) { }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createEjercicioDto: CreateEjercicioDto) {
    // Log payload for debugging when nombre is missing/null
    console.log('[EjercicioController.create] payload:', createEjercicioDto);
    if (!createEjercicioDto || !createEjercicioDto.nombre) {
      throw new BadRequestException('Campo "nombre" es obligatorio en el payload');
    }
    return this.ejercicioService.create(createEjercicioDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  async findAll() {
    const ejercicios = await this.ejercicioService.findAll();
    return ejercicios;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  async findOneBy(@Param('id') id: string) {
    const ejercicio = await this.ejercicioService.findOneBy(+id);
    if (!ejercicio) {
      return { message: 'Ejercicio no encontrado' };
    }
    return ejercicio;
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateEjercicioDto: UpdateEjercicioDto) {
    return await this.ejercicioService.update(+id, updateEjercicioDto);
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.ejercicioService.remove(+id);
  }
}
