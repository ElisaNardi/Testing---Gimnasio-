import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';

export interface EstadoStrategy {
  verificarEstado(inscripcion: Inscripcion): Promise<void>;
  renovar(inscripcion: Inscripcion): Promise<void>;
}
