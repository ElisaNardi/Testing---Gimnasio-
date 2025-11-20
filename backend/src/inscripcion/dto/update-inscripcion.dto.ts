import { PartialType } from '@nestjs/mapped-types';
import { CreateInscripcionDto } from './create-inscripcion.dto';

export class UpdateInscripcionDto extends PartialType(CreateInscripcionDto) {
    plan_entrenamiento?: number;
    planInscripcion?: number;
    profesor?: number
}
