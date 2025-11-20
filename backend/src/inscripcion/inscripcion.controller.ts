import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { InscripcionService } from './inscripcion.service';
import { CreateInscripcionDto } from './dto/create-inscripcion.dto';
import { UseGuards, SetMetadata } from '@nestjs/common';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { Inscripcion } from './entities/inscripcion.entity';
import { UpdateInscripcionDto } from './dto/update-inscripcion.dto';

@Controller('inscripcion')
export class InscripcionController {
  constructor(private readonly inscripcionService: InscripcionService) { }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  async create(@Req() req, @Body() createInscripcionDto: CreateInscripcionDto): Promise<Inscripcion> {
    return await this.inscripcionService.create(req.user.id, createInscripcionDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [2])
  @Get('me')
  async meInscripcion(@Req() req) {
    const id_cliente = req.user.id_cliente;
    return await this.inscripcionService.findOne(id_cliente);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.inscripcionService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inscripcionService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateInscripcionDto: UpdateInscripcionDto) {
    return await this.inscripcionService.update(+id, updateInscripcionDto)
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inscripcionService.remove(+id);
  }
}