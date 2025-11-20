import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe, UseGuards, SetMetadata, Req } from '@nestjs/common';
//@Controller: define la ruta base.
//@Param: lee parámetros de la URL (p.ej. :id).
//@Body: lee el body JSON del request.
//ParseIntPipe: convierte/valida un string de la URL a number (o lanza 400).

import { PlanEntrenamientoService } from './plan_entrenamiento.service'; // service =  lógica real.
import { create_plan_entrenamiento_Dto  } from './dto/create_plan_entrenamiento.dto'; //DTO de creación (valida el body).
import { update_plan_entrenamiento_Dto } from './dto/update_plan_entrenamiento.dto'; // DTO de actualización (campos opcionales).
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('plan-entrenamiento')//Ruta base: todas las rutas de este controller empiezan así. Ej: POST /planes_entrenamiento

export class PlanEntrenamientoController {
  constructor(private readonly service: PlanEntrenamientoService) {}
  //Inyección del service vía constructor. "readonly" = no se reasigna.
  // Nest crea una instancia del service y te la pasa automáticamente (DI).

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post() // Define el endpoint POST /planes_entrenamiento
  create(@Body() dto: create_plan_entrenamiento_Dto ) {//@Body() extrae el JSON y lo castea/valida con el DTO.
    return this.service.create(dto);//Delegamos la creación al service. Devuelve Promise. (Nest maneja Promises automáticamente en la respuesta).
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [2])
  @Get('me')
  async obtenerMiPlan(@Req() request) {
    const idCliente = request.user.id;
    if (!idCliente) {
      throw new Error('ID de cliente no encontrado en el token');
    }
    return this.service.obtenerPlanCliente(idCliente);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()// Define el endpoint GET /planes-entrenamiento
  findAll() {
    return this.service.findAll();// Llama al service para traer todos los planes.
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')// Define el endpoint GET /planes_entrenamiento/:id
  findOne(@Param('id', ParseIntPipe) id: number) {//@Param lee "id" de la URL y ParseIntPipe lo pasa a number.
    return this.service.findOne(id);//Llama al service; si no existe, el service lanza 404.
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch(':id')//Define el endpoint PATCH /planes_entrenamiento/:id
  update(
    @Param('id', ParseIntPipe) id: number,// Convierte/valida el :id a number.
    @Body() dto: update_plan_entrenamiento_Dto,//@Body validado con DTO de actualización (campos opcionales).
  ) {
    return this.service.update(id, dto);// Delegamos en el service la actualización.
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')//Define el endpoint DELETE /planes_entrenamiento/:id
  remove(@Param('id', ParseIntPipe) id: number) { //Convierte/valida el :id a number.
    return this.service.remove(id); //Delegamos el borrado al service (DELETE o soft delete).
  }
}
