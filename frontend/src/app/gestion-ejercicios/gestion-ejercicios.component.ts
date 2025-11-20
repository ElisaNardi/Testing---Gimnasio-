import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';
import { GestionEjercicioService } from './gestion-ejercicio.service';

interface Ejercicio {
  titulo: string;
  grupo: string;
  nivel: 'Principiante'|'Intermedio'|'Avanzado';
  musculos: string[];
  descripcion: string;
}

@Component({
  selector: 'app-gestion-ejercicios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppDrawerComponent],
  templateUrl: './gestion-ejercicios.component.html',
  styleUrls: ['./gestion-ejercicios.component.css']
})
export class GestionEjerciciosComponent {
  mostrarSidebar = false;
  mostrarModal = false;
  loading = false;

  termino = '';
  filtro = 'Todas';

  tipos: Array<{ id_tipo_ejercicio: number; nombre: string }> = [];

  ejercicios: Ejercicio[] = [
    { titulo: 'Sentadillas', grupo: 'Piernas', nivel: 'Intermedio', musculos: ['Cuádriceps','Glúteos'], descripcion: 'Ejercicio fundamental para el tren inferior' },
    { titulo: 'Press de Banca', grupo: 'Pecho', nivel: 'Intermedio', musculos: ['Pectorales','Tríceps'], descripcion: 'Ejercicio básico para desarrollo de pecho' },
    { titulo: 'Peso Muerto', grupo: 'Espalda', nivel: 'Avanzado', musculos: ['Espalda baja','Glúteos','Isquiotibiales'], descripcion: 'Ejercicio compuesto para todo el cuerpo' }
  ];

  // Nuevo ejercicio en formulario modal (no imagen ni selector de dificultad en el modal)
  nuevoEjercicio: Partial<Ejercicio & { linkVideo?: string; id_tipo_ejercicio?: number }> = { titulo: '', grupo: '', nivel: 'Principiante', musculos: [], descripcion: '', linkVideo: '', id_tipo_ejercicio: 1 };

  constructor(private ejercicioService: GestionEjercicioService) {}

  async ngOnInit() {
    await Promise.all([this.loadEjercicios(), this.loadTipos()]);
  }

  async loadEjercicios() {
    try {
      this.loading = true;
      const list = await this.ejercicioService.getEjercicios();
      // Map backend entities to frontend model if needed
      this.ejercicios = (list || []).map((e: any) => ({
        titulo: e.titulo || e.nombre || '',
        grupo: e.tipo || e.grupo || '',
        nivel: e.nivel || 'Principiante',
        musculos: Array.isArray(e.musculos) ? e.musculos : (e.musculos ? String(e.musculos).split(',').map((s: string) => s.trim()) : []),
        descripcion: e.descripcion || ''
      }));
    } catch (err) {
      console.error('Error cargando ejercicios:', err);
      this.ejercicios = this.ejercicios || [];
    } finally {
      this.loading = false;
    }
  }

  async loadTipos() {
    try {
      const list = await this.ejercicioService.getTipos();
      this.tipos = (list || []).map((t: any) => ({ id_tipo_ejercicio: t.id_tipo_ejercicio ?? t.id, nombre: t.nombre }));
    } catch (err) {
      console.error('Error cargando tipos de ejercicio:', err);
      this.tipos = [];
    }
  }

  get ejerciciosFiltrados() {
    const q = this.termino.trim().toLowerCase();
    return this.ejercicios.filter(e => {
      // filter by 'grupo' (tipo de ejercicio) instead of difficulty
      if (this.filtro !== 'Todas' && this.filtro !== '' && e.grupo !== this.filtro) return false;
      if (!q) return true;
      return e.titulo.toLowerCase().includes(q) || e.grupo.toLowerCase().includes(q) || e.musculos.join(' ').toLowerCase().includes(q) || e.descripcion.toLowerCase().includes(q);
    });
  }

  toggleSidebar() { this.mostrarSidebar = !this.mostrarSidebar; }
  logout() { window.location.href = '/login'; }

  abrirNuevoEjercicio() { this.mostrarModal = true; }
  cerrarModal() { this.mostrarModal = false; this.resetNuevoEjercicio(); }

  crearEjercicio() {
    // Validar que haya título y tipo seleccionado (id_tipo_ejercicio)
    if (!this.nuevoEjercicio.titulo || !((this.nuevoEjercicio as any).id_tipo_ejercicio)) {
      alert('Completa Nombre y Tipo de Ejercicio');
      return;
    }
    (async () => {
      try {
        this.loading = true;
        // Construir payload acorde al DTO backend: nombre, descripcion, linkVideo, id_tipo_ejercicio
        // Por ahora asignamos un id_tipo_ejercicio por defecto (1). Si deseas mapear por nombre de grupo,
        // podemos cargar los tipos desde `/tipo_ejercicio` y seleccionar el id correspondiente.
        const payload = {
          nombre: this.nuevoEjercicio.titulo!.trim(),
          descripcion: this.nuevoEjercicio.descripcion || '',
          linkVideo: (this.nuevoEjercicio as any).linkVideo || '',
          id_tipo_ejercicio: Number((this.nuevoEjercicio as any).id_tipo_ejercicio) || 1
        };
        const created = await this.ejercicioService.createEjercicio(payload);
        const tipoNombre = created.tipo_ejercicio?.nombre || this.tipos.find(t => t.id_tipo_ejercicio === payload.id_tipo_ejercicio)?.nombre || '';
        const nuevo: Ejercicio = {
          titulo: created.nombre || payload.nombre,
          grupo: tipoNombre,
          nivel: (this.nuevoEjercicio.nivel as any) || 'Principiante',
          musculos: Array.isArray(this.nuevoEjercicio.musculos)
            ? (this.nuevoEjercicio.musculos as string[])
            : (this.nuevoEjercicio.musculos ? String(this.nuevoEjercicio.musculos).split(',').map(s=>s.trim()).filter(Boolean) : []),
          descripcion: created.descripcion || payload.descripcion
        };
        this.ejercicios.unshift(nuevo);
        this.cerrarModal();
      } catch (e) {
        console.error('Error creando ejercicio:', e);
        const msg = (e as any)?.message ?? (e as any)?.error ?? String(e);
        alert('Error al crear ejercicio: ' + msg);
      } finally {
        this.loading = false;
      }
    })();
  }

  resetNuevoEjercicio() {
    this.nuevoEjercicio = { titulo: '', grupo: '', nivel: 'Principiante', musculos: [], descripcion: '', linkVideo: '', id_tipo_ejercicio: 1 };
  }
}
