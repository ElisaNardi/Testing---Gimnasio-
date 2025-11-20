import { IsInt, IsNotEmpty, IsString } from 'class-validator';
import { tipo_ejercicio } from 'src/tipo_ejercicio/entities/tipo_ejercicio.entity';

export class CreateEjercicioDto {


  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @IsString()
  @IsNotEmpty()
  linkVideo: string;

  @IsInt()
  @IsNotEmpty()
  id_tipo_ejercicio: number; // FK
}
