import { EstadoStrategy } from './state_strategy.interface';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

export class InactivoState implements EstadoStrategy {
  async verificarEstado(): Promise<void> {
    console.log('📌 Inscripción inactiva. No hay transición automática.');
  }

  async renovar(inscripcion: Inscripcion): Promise<void> {
    const nuevaFecha = new Date();
    nuevaFecha.setDate(nuevaFecha.getDate() + 30);
    inscripcion.estado = 'Activa';
    inscripcion.fechaVencimiento = nuevaFecha;
    console.log('🔁 Reactivación → Estado cambiado a Activa.');
  }
}
