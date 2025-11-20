import { Module } from '@nestjs/common';
import { CobroService } from './cobro.service';
import { CobroController } from './cobro.controller';
import { Cobro } from './entities/cobro.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { MetodoDePago } from 'src/metodo_de_pago/entities/metodo_de_pago.entity';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { NotificacionModule } from 'src/notificacion/notificacion.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cobro, Inscripcion, EstadoInscripcion, Plan_inscripcion, MetodoDePago, Profesor]),
    AuthModule,
    NotificacionModule,
  ],
  controllers: [CobroController],
  providers: [CobroService],
  exports: [CobroService],
})
export class CobroModule {}
