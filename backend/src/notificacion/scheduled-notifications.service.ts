import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Raw } from 'typeorm';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { NotificacionService } from './email_notificacion.service';
import { EstadoContext } from 'src/estado_inscripcion/state/estado.contex';

@Injectable()
export class ScheduledNotificationsService {
  private readonly logger = new Logger(ScheduledNotificationsService.name);

  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepo: Repository<Cliente>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly notificacionService: NotificacionService,
  ) {}

  // Ejecuta diariamente a las 09:00 -> cumpleaños y recordatorios
  @Cron('0 9 * * *')
  async dailyNotifications() {
    try {
      await this.sendBirthdayNotifications();
      await this.sendReminderNotifications();
    } catch (err) {
      this.logger.error('Error en notificaciones diarias: ' + (err.message || err));
    }
  }

  private async sendBirthdayNotifications() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    // RAW puede depender de la DB; en la mayoría de setups MySQL funciona
    const clientes = await this.clienteRepo.find({
      where: { eliminado: false, fecha_nacimiento: Raw(alias => `DAY(${alias}) = ${day} AND MONTH(${alias}) = ${month}`) },
      relations: ['inscripcion', 'inscripcion.plan_inscripcion'],
    });

    this.logger.log(`Encontrados ${clientes.length} cumpleaños hoy.`);
    for (const c of clientes) {
      try {
        await this.notificacionService.sendEmail({
          to: c.correo,
          subject: `¡Feliz cumpleaños ${c.nombre}!`,
          template: 'cumpelaños',
          context: {
            nombre: c.nombre,
            plan: c.inscripcion?.plan_inscripcion?.nombre ?? '',
            fechaVencimiento: c.inscripcion?.fechaVencimiento ?? null,
          },
        });
        this.logger.log(`Correo de cumpleaños enviado a ${c.correo}`);
      } catch (err) {
        this.logger.error(`Error enviando email a ${c.correo}: ${err.message || err}`);
      }
    }
  }

  private async sendReminderNotifications() {
    const target = new Date();
    target.setDate(target.getDate() + 5);
    const start = new Date(target);
    start.setHours(0, 0, 0, 0);
    const end = new Date(target);
    end.setHours(23, 59, 59, 999);

    const inscripciones = await this.inscripcionRepo.find({
      where: {
        eliminado: false,
        fechaVencimiento: Between(start, end),
      },
      relations: ['cliente', 'plan_inscripcion'],
    });

    this.logger.log(`Encontradas ${inscripciones.length} inscripciones con vencimiento en 5 días.`);
    for (const ins of inscripciones) {
      try {
        const hoy = new Date();
        const fechaVencimiento = new Date(ins.fechaVencimiento);
        const msPorDia = 1000 * 60 * 60 * 24;
        const diasRestantes = Math.max(0, Math.ceil((fechaVencimiento.getTime() - hoy.getTime()) / msPorDia));

        const fechaVencimientoFormatted = fechaVencimiento.toLocaleDateString('es-ES', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

        const monto = ins.plan_inscripcion?.precio ?? null;
        const diasRestantesPlural = diasRestantes === 1 ? 'día' : 'días';

        await this.notificacionService.sendEmail({
          to: ins.cliente?.correo,
          subject: `Recordatorio: tu inscripción vence en ${diasRestantes} ${diasRestantesPlural}`,
          template: 'recordatorio',
          context: {
            nombre: ins.cliente?.nombre,
            plan: ins.plan_inscripcion?.nombre,
            fechaVencimientoFormatted,
            diasRestantes,
            diasRestantesPlural,
            monto,
          },
        });
        this.logger.log(`Recordatorio enviado a ${ins.cliente?.correo}`);
      } catch (err) {
        this.logger.error(`Error enviando recordatorio a ${ins.cliente?.correo}: ${err.message || err}`);
      }
    }
  }

  // Verificar estados automáticamente: Activa -> En deuda, En deuda -> Inactiva
  // Se ejecuta a las 00:05 cada día
  @Cron('5 0 * * *')
  async verifyStatesCron() {
    try {
      const inscripciones = await this.inscripcionRepo.find({
        where: { eliminado: false },
        relations: ['cliente', 'plan_inscripcion', 'Estado_Inscripcion'],
      });

      this.logger.log(`Verificando estados para ${inscripciones.length} inscripciones.`);

      for (const ins of inscripciones) {
        const prev = ins.estado;
        try {
          const ctx = new EstadoContext(ins);
          await ctx.verificarEstado();
        } catch (err) {
          this.logger.error(`EstadoContext error para inscripcion ${ins.id_Inscripcion}: ${err.message || err}`);
          continue;
        }

        if (ins.estado !== prev) {
          // Persistir cambio de estado
          await this.inscripcionRepo.save(ins);
          this.logger.log(`Inscripcion ${ins.id_Inscripcion} transitó de ${prev} a ${ins.estado}`);
        }
      }
    } catch (err) {
      this.logger.error('Error en verifyStatesCron: ' + (err.message || err));
    }
  }

  // Método público para ejecutar las tareas ahora (útil para pruebas manuales)
  async runAllNow() {
    await this.sendBirthdayNotifications();
    await this.sendReminderNotifications();
    await this.verifyStatesCron();
  }
}
