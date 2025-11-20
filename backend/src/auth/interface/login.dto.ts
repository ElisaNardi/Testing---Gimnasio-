import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string; // Correo electrónico del usuario, es obligatorio (no puede estar vacío)

  @IsString()
  @IsNotEmpty()
  password: string; // Contraseña del usuario, es obligatoria (no puede estar vacía)
}