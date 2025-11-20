import { PartialType } from '@nestjs/mapped-types';
import { CreateEstadoInscripcionDto } from './create-estado_inscripcion.dto';

export class UpdateEstadoInscripcionDto extends PartialType(CreateEstadoInscripcionDto) {
    nombre?: string;
    descripcion?: string;
}
