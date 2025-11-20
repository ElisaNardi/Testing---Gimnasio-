import { Module } from '@nestjs/common';
import { EjercicioService } from './ejercicio.service';
import { EjercicioController } from './ejercicio.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ejercicio } from './entities/ejercicio.entity';
import { AuthModule } from 'src/auth/auth.module';
import { tipo_ejercicio } from 'src/tipo_ejercicio/entities/tipo_ejercicio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ejercicio, tipo_ejercicio]), AuthModule],
  controllers: [EjercicioController],
  providers: [EjercicioService],
  exports: [EjercicioService],
})
export class EjercicioModule { }
