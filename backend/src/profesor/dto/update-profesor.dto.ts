import { PartialType } from '@nestjs/mapped-types';
import { RegisterProfesorDto } from './register-profesor.dto';

export class UpdateProfesorDto extends PartialType(RegisterProfesorDto) {}
