import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata } from '@nestjs/common';
import { DetallePlanEntrenamientoService } from './detalle_plan_entrenamiento.service';
import { CreateDetallePlanEntrenamientoDto } from './dto/create-detalle_plan_entrenamiento.dto';
import { UpdateDetallePlanEntrenamientoDto } from './dto/update-detalle_plan_entrenamiento.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('detalle-plan-entrenamiento')
export class DetallePlanEntrenamientoController {
  constructor(private readonly detallePlanEntrenamientoService: DetallePlanEntrenamientoService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createDetallePlanEntrenamientoDto: CreateDetallePlanEntrenamientoDto) {
    return this.detallePlanEntrenamientoService.create(createDetallePlanEntrenamientoDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.detallePlanEntrenamientoService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.detallePlanEntrenamientoService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.detallePlanEntrenamientoService.remove(+id);
  }
}
