import { Module } from '@nestjs/common';
import { InscripcionService } from './inscripcion.service';
import { InscripcionController } from './inscripcion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from './entities/inscripcion.entity';
import { AuthModule } from 'src/auth/auth.module';
import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { CobroModule } from 'src/cobro/cobro.module';

@Module({
  imports: [TypeOrmModule.forFeature([Inscripcion, EstadoInscripcion, Plan_inscripcion, Cliente, Profesor, Plan_entrenamiento]), AuthModule, CobroModule],
  controllers: [InscripcionController],
  providers: [InscripcionService],
  exports: [InscripcionService],
})
export class InscripcionModule { }
