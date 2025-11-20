import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata } from '@nestjs/common';
import { EstadoInscripcionService } from './estado_inscripcion.service';
import { CreateEstadoInscripcionDto } from './dto/create-estado_inscripcion.dto';
import { UpdateEstadoInscripcionDto } from './dto/update-estado_inscripcion.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('estado-inscripcion')
export class EstadoInscripcionController {
  constructor(private readonly estadoInscripcionService: EstadoInscripcionService) {}

  @Post('verificar/:id')
  async verificar(@Param('id') id: number) {
    return this.estadoInscripcionService.verificarEstadoInscripcion(id);
  }

  @Post('renovar/:id')
  async renovar(@Param('id') id: number) {
    return this.estadoInscripcionService.renovarInscripcion(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createEstadoInscripcionDto: CreateEstadoInscripcionDto) {
    return this.estadoInscripcionService.create(createEstadoInscripcionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.estadoInscripcionService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.estadoInscripcionService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateEstadoInscripcionDto: UpdateEstadoInscripcionDto) {
  return await this.estadoInscripcionService.update(+id, updateEstadoInscripcionDto);
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.estadoInscripcionService.remove(+id);
  }
}
