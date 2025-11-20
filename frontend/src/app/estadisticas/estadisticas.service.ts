import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstadisticasService {
  private base = 'http://localhost:3000/estadisticas';

  constructor(private http: HttpClient) {}

  ingresosPorMes(): Observable<Array<{ mes: number; anio: number; monto: number }>> {
    return this.http.get<Array<{ mes: number; anio: number; monto: number }>>(`${this.base}/ingresos-mes`);
  }

  distribucionPlanes(): Observable<Array<{ nombre: string; cantidad: number }>> {
    return this.http.get<Array<{ nombre: string; cantidad: number }>>(`${this.base}/distribucion-planes`);
  }

  clientesPorEstado(): Observable<Array<{ estado: string; cantidad: number }>> {
    return this.http.get<Array<{ estado: string; cantidad: number }>>(`${this.base}/clientes-estado`);
  }
}
