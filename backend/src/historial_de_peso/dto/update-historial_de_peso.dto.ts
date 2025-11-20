import { PartialType } from '@nestjs/mapped-types';
import { CreateHistorialDePesoDto } from './create-historial_de_peso.dto';

export class UpdateHistorialDePesoDto extends PartialType(CreateHistorialDePesoDto) {}
