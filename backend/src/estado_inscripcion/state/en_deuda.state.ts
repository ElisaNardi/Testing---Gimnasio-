import { EstadoStrategy } from './state_strategy.interface';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

export class EnDeudaState implements EstadoStrategy {
  async verificarEstado(inscripcion: Inscripcion): Promise<void> {
    const hoy = new Date();
    const diasDiferencia =
      (hoy.getTime() - inscripcion.fechaVencimiento.getTime()) / (1000 * 60 * 60 * 24);

    if (diasDiferencia > 30) {
      inscripcion.estado = 'Inactiva';
      console.log('❌ Pasaron más de 30 días de deuda → Inactiva.');
    }
  }

  async renovar(inscripcion: Inscripcion): Promise<void> {
    const nuevaFecha = new Date();
    nuevaFecha.setDate(nuevaFecha.getDate() + 30);
    inscripcion.estado = 'Activa';
    inscripcion.fechaVencimiento = nuevaFecha;
    console.log('💸 Pago recibido → Estado cambiado a Activa.');
  }
}
