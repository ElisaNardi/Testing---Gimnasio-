import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class InscripcionService {
  private base = 'http://localhost:3000';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): { headers?: HttpHeaders } {
    const tokenObj = this.auth.getTokenObject();
    const token = tokenObj?.accessToken ?? tokenObj?.access_token ?? null;
    return token ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) } : {};
  }

  async registerCliente(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/cliente/register`, payload, this.headers());
    return await lastValueFrom(obs);
  }

  async crearInscripcion(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/inscripcion`, payload, this.headers());
    return await lastValueFrom(obs);
  }

  // Get list of profesores (trainers)
  async getProfesores(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/profesor`, this.headers());
    return await lastValueFrom(obs);
  }

  // Get all clientes (may require admin role)
  async getClientes(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/cliente`, this.headers());
    return await lastValueFrom(obs);
  }

  // Get list of plan_inscripcion
  async getPlanesInscripcion(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/plan-inscripcion`, this.headers());
    return await lastValueFrom(obs);
  }

  // Create a new plan_inscripcion (requires proper role; token will be attached if available)
  async createPlanInscripcion(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/plan-inscripcion`, payload, this.headers());
    return await lastValueFrom(obs);
  }

  // Register a new profesor (trainer)
  async registerProfesor(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/profesor/register`, payload, this.headers());
    return await lastValueFrom(obs);
  }

  // Get all inscripciones
  async getInscripciones(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/inscripcion`, this.headers());
    return await lastValueFrom(obs);
  }

  async updateInscripcion(id: number, payload: any): Promise<any> {
    const obs = this.http.patch<any>(`${this.base}/inscripcion/${id}`, payload, this.headers());
    return await lastValueFrom(obs);
  }
}
