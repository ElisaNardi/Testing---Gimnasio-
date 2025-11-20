import { Module } from '@nestjs/common';
import { DetallePlanEntrenamientoService } from './detalle_plan_entrenamiento.service';
import { DetallePlanEntrenamientoController } from './detalle_plan_entrenamiento.controller';
import { Detalle_plan_entrenamiento } from './entities/detalle_plan_entrenamiento.entity';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ejercicio } from 'src/ejercicio/entities/ejercicio.entity';
import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Detalle_plan_entrenamiento, Ejercicio, Plan_entrenamiento]), AuthModule],
  controllers: [DetallePlanEntrenamientoController],
  providers: [DetallePlanEntrenamientoService],
  exports: [DetallePlanEntrenamientoService],
})
export class DetallePlanEntrenamientoModule {}
