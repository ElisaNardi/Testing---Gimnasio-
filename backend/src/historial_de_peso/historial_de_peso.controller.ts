import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, SetMetadata } from '@nestjs/common';
import { HistorialDePesoService } from './historial_de_peso.service';
import { CreateHistorialDePesoDto } from './dto/create-historial_de_peso.dto';
import { UpdateHistorialDePesoDto } from './dto/update-historial_de_peso.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('historial-de-peso')
export class HistorialDePesoController {
  constructor(private readonly historialDePesoService: HistorialDePesoService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() createHistorialDePesoDto: CreateHistorialDePesoDto) {
    return this.historialDePesoService.create(createHistorialDePesoDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.historialDePesoService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.historialDePesoService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get('me')
  async meHistorialDePeso(@Req() req) {
    const historial = await this.historialDePesoService.meHistorialDePeso(req.user.id);
    return historial;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateHistorialDePesoDto: UpdateHistorialDePesoDto) {
    return this.historialDePesoService.update(+id, updateHistorialDePesoDto);
  }
}
