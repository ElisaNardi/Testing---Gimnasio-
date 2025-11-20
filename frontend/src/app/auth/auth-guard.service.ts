import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private router: Router, private authService: AuthService) {} 

  canActivate(): boolean {
    // Usar la función de AuthService para validar expiración y presencia del token
    if (this.authService.isAuthenticated()) {
      return true;
    }

    // Si no está autenticado, forzar logout (limpia storage) y redirigir
    this.authService.logout();
    this.router.navigate(['/login']);
    return false;
  }
}