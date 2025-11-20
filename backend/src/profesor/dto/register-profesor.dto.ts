export class RegisterProfesorDto {

    nombre: string;
    apellido: string;
    dni: string;
    direccion: string;
    telefono: string;
    correo: string;
    contraseña?: string; // Opcional, se genera automáticamente
}
