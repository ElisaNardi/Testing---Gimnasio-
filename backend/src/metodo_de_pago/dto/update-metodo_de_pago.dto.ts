import { PartialType } from '@nestjs/mapped-types';
import { CreateMetodoDePagoDto } from './create-metodo_de_pago.dto';

export class UpdateMetodoDePagoDto extends PartialType(CreateMetodoDePagoDto) {
    nombre?: string;
    descripcion?: string;
}
