import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  standalone: true,
  selector: 'app-mi-plan',
  imports: [CommonModule, RouterModule],
  templateUrl: './mi-plan.component.html',
  styleUrl: './mi-plan.component.css'
})
export class MiPlanComponent implements OnInit {

  // 👉 Inyección directa del servicio HTTP
  private http = inject(HttpClient);

  // 👉 URL base y endpoint del backend
  private readonly BASE_URL = 'http://localhost:3000/api';
  private readonly ENDPOINT = '/plan-entrenamiento/mi-plan';

  // 👉 Signals para estado de carga, error y datos
  cargando = signal(true);                  // mientras se carga el plan
  error = signal<string | null>(null);      // mensaje de error si falla
  plan = signal<any>(null);                 // plan recibido del backend
  sinPlan = signal(false);                  // si el backend responde 404

  // 👉 Día actual del plan (persistido en localStorage)
  diaActual = signal<number>(1);

  // 👉 Computed: devuelve el objeto del día actual
  diaActualData = computed(() => {
    const p = this.plan();
    const index = this.diaActual() - 1;
    return p?.dias?.[index];
  });

  // 👉 Ejercicios marcados como hechos (switches)
  hechos = new Map<number, boolean>();

  // 👉 Placeholder si no hay plan asignado
  diasPlaceholder = 3;
  planPlaceholder = signal<any>({
    id_plan: 0,
    entrenador: '—',
    fecha_vencimiento: '',
    dias: Array.from({ length: this.diasPlaceholder }).map((_, i) => ({
      numero_dia: i + 1,
      ejercicios: [
        { id_ejercicio: 1000 + i * 10 + 1, nombre: 'Ejercicio 1', tipo: '—', series: 0, repeticiones: 0, link_video: '' },
        { id_ejercicio: 1000 + i * 10 + 2, nombre: 'Ejercicio 2', tipo: '—', series: 0, repeticiones: 0, link_video: '' },
        { id_ejercicio: 1000 + i * 10 + 3, nombre: 'Ejercicio 3', tipo: '—', series: 0, repeticiones: 0, link_video: '' }
      ]
    }))
  });

  // 👉 Al iniciar el componente
  ngOnInit(): void {
    const guardado = localStorage.getItem('diaActual');
    this.diaActual.set(guardado ? parseInt(guardado) : 1);
    this.cargarPlan();
  }

  // 👉 Headers con token (si usás JWT)
  private headersAuth() {
    const token = localStorage.getItem('auth_token') ?? '';
    return { headers: new HttpHeaders({ Authorization: token ? `Bearer ${token}` : '' }) };
  }

  irADia(numero: number): void {
  this.diaActual.set(numero);
  localStorage.setItem('diaActual', numero.toString());
}


  // 👉 Llama al backend para obtener el plan
  private cargarPlan(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.http.get<any>(`${this.BASE_URL}${this.ENDPOINT}`, this.headersAuth())
      .subscribe({
        next: (resp) => {
          this.plan.set(resp);
          this.cargando.set(false);
        },
        error: (err) => {
          console.error(err);
          if (err?.status === 404) {
            this.sinPlan.set(true);
          } else {
            this.error.set('No pudimos cargar tu plan. Intenta más tarde.');
          }
          this.cargando.set(false);
        }
      });
  }

  // 👉 Marca o desmarca un ejercicio como hecho
  toggleHecho(ej: any): void {
    const cur = this.hechos.get(ej.id_ejercicio) ?? false;
    this.hechos.set(ej.id_ejercicio, !cur);
  }

  // 👉 Abre el video del ejercicio en otra pestaña
  abrirVideo(url?: string): void {
    if (!url) return;
    window.open(url, '_blank');
  }

  // 👉 Simula descarga de PDF
  descargarPDF(): void {
    alert('Descarga en construcción ');
  }

  // 👉 Formatea fecha ISO a formato local
  formatearFecha(iso: string): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString();
  }

  // 👉 Avanza al siguiente día del plan
  terminarDia(): void {
    const planData = this.plan();
    if (!planData?.dias) return;

    const siguienteDia = this.diaActual() + 1;
    if (siguienteDia <= planData.dias.length) {
      this.diaActual.set(siguienteDia);
      localStorage.setItem('diaActual', siguienteDia.toString());
    } else {
      alert('¡Plan completado!');
    }
  }

  // 👉 trackBy para *ngFor en ejercicios
  trackEjercicio = (_: number, ej: any) => ej.id_ejercicio;

  // 👉 Getters para usar en el HTML sin errores
  get cargandoVal() { return this.cargando(); }
  get errorVal() { return this.error(); }
  get planVal() { return this.plan(); }
  get sinPlanVal() { return this.sinPlan(); }
  get diaActualDataVal() { return this.diaActualData(); }
  get planPlaceholderVal() { return this.planPlaceholder(); }

}

