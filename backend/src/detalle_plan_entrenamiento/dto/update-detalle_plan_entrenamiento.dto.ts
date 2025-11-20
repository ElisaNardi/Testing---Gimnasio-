import { PartialType } from '@nestjs/mapped-types';
import { CreateDetallePlanEntrenamientoDto } from './create-detalle_plan_entrenamiento.dto';

export class UpdateDetallePlanEntrenamientoDto extends PartialType(CreateDetallePlanEntrenamientoDto) {
    dia?: number;
    ejercicio?: number;
    series?: number;
    repeticiones?: number;
    rir?: string;
    descanso?: string;
}
