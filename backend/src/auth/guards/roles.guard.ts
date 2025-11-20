import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Solo recibe IDs numéricos
    const requiredRoleIds = this.reflector.getAllAndOverride<number[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    console.log('Rol IDs requeridos para este endpoint:', requiredRoleIds);

    // Si no hay roles requeridos, permitir acceso
    if (!requiredRoleIds || requiredRoleIds.length === 0) {
      console.log('Acceso permitido');
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('Usuario no autenticado');
    }

    console.log('Usuario autenticado:', { 
      id: user.id, 
      roleId: user.roleId 
    });

    // Verificación - solo compara IDs
    const hasRole = requiredRoleIds.includes(user.roleId);
    
    if (!hasRole) {
      console.log(`Acceso denegado. Role ID ${user.roleId} no tiene permisos`);
      throw new ForbiddenException(
        `No tienes permisos. Se requiere uno de estos role IDs: ${requiredRoleIds.join(', ')}. Tu role ID: ${user.roleId}`
      );
    }

    console.log('Acceso permitido - Role ID válido');
    return true;
  }
}