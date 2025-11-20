import { PartialType } from '@nestjs/mapped-types';
import { CreatePlanInscripcionDto } from './createplan_inscripcion.dto';

export class UpdatePlanInscripcionDto extends PartialType(CreatePlanInscripcionDto) {}
