import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class RutinasService {
  private base = 'http://localhost:3000';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): { headers?: HttpHeaders } {
    const tokenObj = this.auth.getTokenObject();
    const token = tokenObj?.accessToken ?? tokenObj?.access_token ?? null;
    return token ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) } : {};
  }

  async getPlanes(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/plan-entrenamiento`, this.headers());
    return await lastValueFrom(obs);
  }

  async getMyPlan(): Promise<any> {
    const obs = this.http.get<any>(`${this.base}/plan-entrenamiento/me`, this.headers());
    return await lastValueFrom(obs);
  }

  async createPlan(payload: { numeroPlanEntrenamiento: number; nombre?: string }): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/plan-entrenamiento`, payload, this.headers());
    return await lastValueFrom(obs);
  }

  async getDetalles(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/detalle-plan-entrenamiento`, this.headers());
    return await lastValueFrom(obs);
  }

  async createDetalle(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/detalle-plan-entrenamiento`, payload, this.headers());
    return await lastValueFrom(obs);
  }
}
