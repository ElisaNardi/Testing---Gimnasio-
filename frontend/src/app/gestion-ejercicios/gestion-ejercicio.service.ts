import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class GestionEjercicioService {
  private base = 'http://localhost:3000';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): { headers?: HttpHeaders } {
    const tokenObj = this.auth.getTokenObject();
    const token = tokenObj?.accessToken ?? tokenObj?.access_token ?? null;
    return token ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) } : {};
  }

  async getEjercicios(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/ejercicio`, this.headers());
    return await lastValueFrom(obs);
  }

  async getTipos(): Promise<any[]> {
    const obs = this.http.get<any[]>(`${this.base}/tipo_ejercicio`, this.headers());
    return await lastValueFrom(obs);
  }

  async createEjercicio(payload: any): Promise<any> {
    const obs = this.http.post<any>(`${this.base}/ejercicio`, payload, this.headers());
    return await lastValueFrom(obs);
  }
}
