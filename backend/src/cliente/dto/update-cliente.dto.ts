import { PartialType } from '@nestjs/mapped-types';
import { RegisterClienteDto } from './register-cliente.dto';

export class UpdateClienteDto extends PartialType(RegisterClienteDto) { 

    // Propiedades adicionales para la actualización
    nombre: string;
    apellido: string;
    correo: string;
    telefono: string;
    dni: string;
    direccion: string;
    fecha_nacimiento: Date;
    estadoSalud: string;

}
