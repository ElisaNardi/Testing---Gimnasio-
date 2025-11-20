import { EstadoStrategy } from './state_strategy.interface';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

export class ActivoState implements EstadoStrategy {
  async verificarEstado(inscripcion: Inscripcion): Promise<void> {
    const hoy = new Date();
    if (hoy > inscripcion.fechaVencimiento) {
      inscripcion.estado = 'En deuda';
      console.log('📅 La inscripción ha pasado a EN DEUDA.');
    }
  }

  async renovar(inscripcion: Inscripcion): Promise<void> {
    const nuevaFecha = new Date();
    nuevaFecha.setDate(nuevaFecha.getDate() + 30);
    inscripcion.fechaVencimiento = nuevaFecha;
    console.log('✅ Inscripción renovada, sigue activa.');
  }
}
