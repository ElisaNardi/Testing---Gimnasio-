import { EstadoStrategy } from './state_strategy.interface';
import { ActivoState } from './activo.state';
import { EnDeudaState } from './en_deuda.state';
import { InactivoState } from './inactivo.state';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

export class EstadoContext {
  private strategy: EstadoStrategy;

  constructor(private inscripcion: Inscripcion) {
    this.strategy = this.getStrategy(inscripcion.estado);
  }

  private getStrategy(estado: string): EstadoStrategy {
    switch (estado) {
      case 'Activa':
        return new ActivoState();
      case 'En deuda':
        return new EnDeudaState();
      case 'Inactiva':
        return new InactivoState();
      default:
        throw new Error(`Estado inválido: ${estado}`);
    }
  }

  async verificarEstado(): Promise<void> {
    await this.strategy.verificarEstado(this.inscripcion);
  }

  async renovar(): Promise<void> {
    await this.strategy.renovar(this.inscripcion);
  }
}
