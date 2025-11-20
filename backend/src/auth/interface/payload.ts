import { JwtPayload } from 'jsonwebtoken';

export interface Payload extends JwtPayload {
  id: number;
  correo: string;
  exp: number;
  roleId: number; 
  nombre: string;
  apellido: string;
}