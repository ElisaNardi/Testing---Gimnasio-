// role.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from './auth.service';
import { ROLE } from './roles';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const userRoleId = this.authService.getUserRoleId(); // Obtener el id del rol del usuario
  const allowedRoles = (route.data && route.data['roles']) as Array<number> | undefined; // Roles permitidos para la ruta (ids)

    // Si no hay token/rol, redirigir al login
    if (userRoleId == null) {
      this.router.navigate(['/login']);
      return false;
    }

    // Si no se especificaron roles en la ruta, permitir acceso
    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    // Comparación directa usando números
    if (allowedRoles.includes(userRoleId as number)) {
      return true;
    }

    // Acceso denegado - redirigir según rol o a login
    this.redirectToHomeByRole(userRoleId);
    return false;
  }

  private redirectToHomeByRole(roleId: number | null): void {
    console.log('Acceso denegado. Redirigiendo según rol id:', roleId);
    // Mapear ids conocidos a rutas usando constantes
    if (roleId === ROLE.PROFESOR) {
      this.router.navigate(['/menu-entrenador']);
    } else if (roleId === ROLE.CLIENTE) {
      this.router.navigate(['/menu-cliente']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}