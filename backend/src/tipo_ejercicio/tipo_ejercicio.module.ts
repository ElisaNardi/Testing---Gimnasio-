import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// Update the import path if the file is named 'tipo_ejercicio.entity.ts' instead of 'tipoEjercicio.entity.ts'
import { tipo_ejercicio } from '../tipo_ejercicio/entities/tipo_ejercicio.entity';
import { tipo_ejercicio_service } from './tipo_ejercicio.service';
import { tipo_ejercicio_controller } from './tipo_ejercicio.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([tipo_ejercicio]),AuthModule],
  controllers: [tipo_ejercicio_controller],
  providers: [tipo_ejercicio_service],
  exports: [tipo_ejercicio_service],
})
export class tipo_ejercicio_module {}
