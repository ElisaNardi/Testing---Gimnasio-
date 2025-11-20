import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata } from '@nestjs/common';
import { PlanInscripcionService } from './plan_inscripcion.service';
import { CreatePlanInscripcionDto } from './dto/createplan_inscripcion.dto';
import { UpdatePlanInscripcionDto } from './dto/updateplan_inscripcion.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('plan-inscripcion')
export class PlanInscripcionController {
  constructor(private readonly planInscripcionService: PlanInscripcionService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createPlanInscripcionDto: CreatePlanInscripcionDto) {
    return this.planInscripcionService.create(createPlanInscripcionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.planInscripcionService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.planInscripcionService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePlanInscripcionDto: UpdatePlanInscripcionDto) {
    return this.planInscripcionService.update(+id, updatePlanInscripcionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.planInscripcionService.remove(+id);
  }
}
