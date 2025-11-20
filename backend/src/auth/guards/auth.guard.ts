import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      
      console.log('🔍 Payload del token:', {
        id: payload.id,
        roleId: payload.roleId,
        correo: payload.correo
      });
      
      if (!payload.id || !payload.roleId) {
        throw new UnauthorizedException('Token con estructura inválida');
      }
      
      // ✅ Usuario SIMPLIFICADO - solo ID del rol
      request.user = {
        id: payload.id,
        roleId: payload.roleId, // ✅ Solo el ID numérico
        correo: payload.correo,
        nombre: payload.nombre,
        apellido: payload.apellido,
      };
      
      console.log('🔐 Usuario autenticado:', { 
        id: request.user.id, 
        roleId: request.user.roleId
      });
      
    } catch (error) {
      console.error('❌ Error en JwtAuthGuard:', error.message);
      throw new UnauthorizedException('Token inválido o expirado');
    }
    
    return true;
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}