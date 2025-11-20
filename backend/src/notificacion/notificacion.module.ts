import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotificacionService } from './email_notificacion.service';
import { TemplateService } from './email_template.service';
import { NotificacionController } from './notificacion.controller';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { ScheduledNotificationsService } from './scheduled-notifications.service';

@Module({
  imports: [
    ConfigModule,
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Cliente, Inscripcion]),
  ],
  providers: [NotificacionService, TemplateService, ScheduledNotificationsService],
  controllers: [NotificacionController],
  exports: [NotificacionService],
})
export class NotificacionModule {}
