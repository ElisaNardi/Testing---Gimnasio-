import { PartialType } from '@nestjs/mapped-types';
import { RegisterCobroDto } from './register-cobro.dto';

export class UpdateCobroDto extends PartialType(RegisterCobroDto) {}
