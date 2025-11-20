import { IsNumber, IsNotEmpty, IsString } from 'class-validator';

export class CreatePlanInscripcionDto {
  @IsNumber()
  @IsNotEmpty()
  precio: number;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @IsNotEmpty()
  cantidadDias: number;
}