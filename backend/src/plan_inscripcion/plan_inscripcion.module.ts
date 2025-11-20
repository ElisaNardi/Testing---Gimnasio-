import { Module } from '@nestjs/common';
import { PlanInscripcionService } from './plan_inscripcion.service';
import { PlanInscripcionController } from './plan_inscripcion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plan_inscripcion } from './entities/plan_inscripcion.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Plan_inscripcion]),AuthModule],
  controllers: [PlanInscripcionController],
  providers: [PlanInscripcionService],
  exports: [PlanInscripcionService],
})
export class PlanInscripcionModule {}
