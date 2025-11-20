import { PartialType } from '@nestjs/mapped-types';
import { create_plan_entrenamiento_Dto } from './create_plan_entrenamiento.dto';

export class update_plan_entrenamiento_Dto extends PartialType(create_plan_entrenamiento_Dto) {
    // PartialType = todos los campos opcionales.
    nombre?: string;
    descripcion?: string;
    numeroPlanEntrenamiento?: number;
}
