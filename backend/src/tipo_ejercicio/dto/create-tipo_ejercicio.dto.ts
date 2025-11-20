import { IsNotEmpty, IsString } from 'class-validator';

export class Create_tipo_ejercicioDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  nombre: string;

  descripcion: string;
}
