import { IsInt, Min } from 'class-validator';
//IsInt: regla que exige que el valor sea un entero.
//Min: regla que exige que el valor sea ≥ a un mínimo
//No se ejecutan solas: las corre Nest cuando usás el ValidationPipe en main.ts.

export class create_plan_entrenamiento_Dto { //Define el DTO  que describe qué espero en el body del POST.
  @IsInt({ message: 'El numeroPlanEntrenamiento debe ser un número entero' })
  //el campo debe ser un entero.
  //Si el valor no es entero o no es numérico, la validación falla y Nest devuelve 400 con ese mensaje personalizado.
  @Min(1, { message: 'El numeroPlanEntrenamiento debe ser mayor que 0' })
  //el entero debe ser ≥ 1.
  // Si mandan 0 o un negativo, cae en 400 con este mensaje.
  numeroPlanEntrenamiento: number;
}