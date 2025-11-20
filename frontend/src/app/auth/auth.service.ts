import { Injectable } from '@angular/core';
import { LoginI, TokenI } from '../Interfaces/token';
import { ROLE } from './roles';
import { HttpClient } from '@angular/common/http';
import { timer } from 'rxjs';
import moment from 'moment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private url = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Devuelve el objeto de token almacenado en localStorage (o null)
  getTokenObject(): any | null {
    const tokenString = localStorage.getItem('token');
    if (!tokenString) return null;
    try {
      return JSON.parse(tokenString);
    } catch (error) {
      return null;
    }
  }

  // Guarda el objeto de token en localStorage
  setTokenObject(tokenObj: any): void {
    try {
      console.log('setTokenObject: intentando guardar token en localStorage', tokenObj);
      localStorage.setItem('token', JSON.stringify(tokenObj));
      console.log('setTokenObject: token guardado correctamente en localStorage');
    } catch (error) {
      console.error('Error guardando token en localStorage', error);
    }
  }

  async login(body: LoginI): Promise<TokenI> {
    try {
      // Asegurar que no exista un token viejo (mock) antes de intentar el login real
      this.logout();

      // mapear el body del formulario a lo que espera el backend
      const payload = {
        email: (body as any).correo ?? (body as any).email,
        password: (body as any).contraseña ?? (body as any).password,
      };

      console.log('Intentando login en:', `${this.url}/auth/login`, payload);
      const response: any = await this.http.post(`${this.url}/auth/login`, payload).toPromise();
      console.log('Respuesta recibida del backend (login):', response);

      // Normalizar la respuesta para almacenamiento local
      const tokenObject: any = {
        accessToken: response.access_token ?? response.accessToken ?? null,
        refreshToken: response.refresh_token ?? response.refreshToken ?? null,
        expirationTime: null,
        user: response.user ?? null,
      };

      // Si el JWT contiene 'exp', calcular expirationTime y programar refresh
      try {
        if (tokenObject.accessToken) {
          const payloadJwt = JSON.parse(atob(tokenObject.accessToken.split('.')[1]));
          if (payloadJwt.exp) {
            tokenObject.expirationTime = new Date(payloadJwt.exp * 1000).toISOString();
            const time = moment(tokenObject.expirationTime).diff(moment());
            timer(time * 0.5).subscribe(async () => {
              await this.refreshToken();
            });
          }
        }
      } catch (e) {
        console.warn('No se pudo decodificar JWT para expirationTime', e);
      }

      this.setTokenObject(tokenObject);
      console.log('login: tokenObject guardado y se devuelve el objeto', tokenObject);
      return tokenObject;
    } catch (error: any) {
      console.error('Error completo en login:', error);
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    if (error.status === 401) {
      return new Error('Credenciales inválidas');
    } else if (error.status === 500) {
      return new Error('Error interno del servidor');
    } else if (error.status === 0) {
      return new Error('No se puede conectar al servidor');
    } else {
      return new Error(error.error?.message || error.message || 'Error en el login');
    }
  }

  async refreshToken(): Promise<void> {
    try {
      const tokenString = localStorage.getItem('token');
      if (!tokenString) return;
      const tokenObject: any = JSON.parse(tokenString);

      // El backend expone POST /auth/refresh con { refresh_token }
      const response: any = await this.http.post(`${this.url}/auth/refresh`, { refresh_token: tokenObject.refreshToken }).toPromise();
      console.log('Respuesta refresh token:', response);

      tokenObject.accessToken = response.accessToken ?? response.access_token ?? tokenObject.accessToken;
      tokenObject.refreshToken = response.refreshToken ?? response.refresh_token ?? tokenObject.refreshToken;
      // si el nuevo accessToken trae exp, actualizar expirationTime
      try {
        if (tokenObject.accessToken) {
          const payloadJwt = JSON.parse(atob(tokenObject.accessToken.split('.')[1]));
          if (payloadJwt.exp) tokenObject.expirationTime = new Date(payloadJwt.exp * 1000).toISOString();
        }
      } catch {}
      this.setTokenObject(tokenObject);
    } catch (error) {
      console.error('Error rrefrescar token:', error);
      this.logout();
    }
  }

  /**
   * Devuelve el id del rol (number | string) o null si no existe.
   * Maneja distintos shapes: user.rol = { id: X } | user.role = { id: X } | user.rol = 'profesor' (legacy)
   */
  getUserRoleId(): number | null {
    const tokenObject = this.getTokenObject();
    if (!tokenObject) return null;

    // Preferir el user.roleId retornado por el backend
    const user = tokenObject.user;
    if (user && (user.roleId !== undefined && user.roleId !== null)) {
      const maybe = Number(user.roleId);
      return Number.isNaN(maybe) ? null : maybe;
    }

    // Si user.rol es un objeto con id
    if (user && user.rol && typeof user.rol === 'object' && (user.rol.id !== undefined && user.rol.id !== null)) {
      const maybe = Number(user.rol.id);
      return Number.isNaN(maybe) ? null : maybe;
    }

    // Si user.rol es un string legacy ('profesor'/'cliente'), intentar mapearlo
    if (user && typeof user.rol === 'string') {
      const r = (user.rol as string).toLowerCase();
      if (r === 'profesor') return ROLE.PROFESOR;
      if (r === 'cliente') return ROLE.CLIENTE;
    }

    // Fallback: intentar extraer roleId del payload del JWT
    try {
      const jwt = tokenObject.accessToken ?? tokenObject.access_token ?? null;
      if (!jwt) return null;
      const payload = JSON.parse(atob(jwt.split('.')[1]));
      const maybe = Number(payload.roleId ?? payload.role_id ?? payload.role);
      return Number.isNaN(maybe) ? null : maybe;
    } catch (e) {
      console.error('No se pudo extraer roleId del JWT:', e);
      return null;
    }
  }

  // Verifica si el token es válido y no ha expirado
  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    if (!token) return false;
    try {
      const tokenObject = JSON.parse(token);
      const jwtToken = tokenObject.accessToken ?? tokenObject.access_token ?? tokenObject.token;
      if (!jwtToken) return false;
      // Verificar expiración
      const payload = JSON.parse(atob(jwtToken.split('.')[1]));
      if (payload.exp) {
        return Date.now() < payload.exp * 1000;
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  // Si se deslogea el usuario, elimina el token del localStorage
  logout(): void {
    console.log('Borrando token de localStorage');
    localStorage.removeItem('token');
  }
}