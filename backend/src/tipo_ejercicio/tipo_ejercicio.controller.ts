import { Post, Get, Patch, Delete, Param, Body, ParseIntPipe, /*, UseGuards*/ 
SetMetadata,
UseGuards} from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { tipo_ejercicio_service } from './tipo_ejercicio.service';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Create_tipo_ejercicioDto } from './dto/create-tipo_ejercicio.dto';
// import { JwtAuthGuard } from '../auth/auth.guard'; // si querés protegerlo

@Controller('tipo_ejercicio') // => /tipo-ejercicio
// @UseGuards(JwtAuthGuard)
export class tipo_ejercicio_controller {
  constructor(private readonly service: tipo_ejercicio_service) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  create(@Body() tipoEjercicioDto: { nombre: string; descripcion: string }) {
    // Body esperado: { "nombre": "Pecho", "descripcion": "Ejercicio de pecho" }
    return this.service.create(tipoEjercicioDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() createTipoEjercicioDto: Create_tipo_ejercicioDto,
  ) {
    return this.service.update(id, createTipoEjercicioDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
