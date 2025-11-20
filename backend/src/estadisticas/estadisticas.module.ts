import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstadisticasService } from './estadisticas.service';
import { EstadisticasController } from 'src/estadisticas/estadisticas.controller';
import { Cobro } from 'src/cobro/entities/cobro.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cobro, Inscripcion, Plan_inscripcion])],
  providers: [EstadisticasService],
  controllers: [EstadisticasController],
  exports: [EstadisticasService],
})
export class EstadisticasModule {}
