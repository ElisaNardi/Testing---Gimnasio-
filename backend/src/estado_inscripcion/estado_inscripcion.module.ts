import { Module } from '@nestjs/common';
import { EstadoInscripcionService } from './estado_inscripcion.service';
import { EstadoInscripcionController } from './estado_inscripcion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { ScheduleModule } from '@nestjs/schedule';
import { EstadoInscripcion } from './entities/estado_inscripcion.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EstadoInscripcion, Inscripcion]), AuthModule, ScheduleModule.forRoot()],
  controllers: [EstadoInscripcionController],
  providers: [EstadoInscripcionService],
  exports: [EstadoInscripcionService],
})
export class EstadoInscripcionModule {}
