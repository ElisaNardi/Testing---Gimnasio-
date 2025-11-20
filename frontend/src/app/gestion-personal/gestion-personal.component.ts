import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';
import { InscripcionService } from '../registrarinscripcion/inscripcion.service';

interface Entrenador {
  nombre: string;
  email: string;
  especialidad: string;
  estado: 'Activo' | 'Inactivo';
}

@Component({
  selector: 'app-gestion-personal',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AppDrawerComponent],
  templateUrl: './gestion-personal.component.html',
  styleUrls: ['./gestion-personal.component.css']
})
export class GestionPersonalComponent implements OnInit {
  termino = '';
  mostrarSidebar = false;

  entrenadores: Entrenador[] = [];
  loading = false;

  filtrados: Entrenador[] = [];

  constructor(private inscripcionService: InscripcionService) {}

  // modal / form state for Nuevo Entrenador
  mostrarModal = false;
  nuevo = {
    nombre: '', apellido: '', dni: '', direccion: '', telefono: '', correo: ''
  };

  ngOnInit(): void {
    this.filtrados = this.entrenadores;
    this.loadProfesores();
  }

  async loadProfesores() {
    try {
      this.loading = true;
      const list = await this.inscripcionService.getProfesores();
      this.entrenadores = (list || []).map((p: any) => ({
        nombre: `${p.nombre} ${p.apellido}`,
        email: p.correo,
        especialidad: p.direccion || '',
        estado: p.eliminado ? 'Inactivo' : 'Activo'
      }));
      this.filtrados = this.entrenadores;
    } catch (e) {
      console.error('Error cargando profesores:', e);
      this.entrenadores = [];
      this.filtrados = [];
    } finally {
      this.loading = false;
    }
  }

  buscar(): void {
    const t = this.termino.trim().toLowerCase();
    if (!t) { this.filtrados = this.entrenadores; return; }
    this.filtrados = this.entrenadores.filter(e => e.nombre.toLowerCase().includes(t) || e.email.toLowerCase().includes(t) || e.especialidad.toLowerCase().includes(t));
  }

  abrirModal() { this.mostrarModal = true; }
  cerrarModal() { this.mostrarModal = false; this.resetForm(); }

  submitNuevoEntrenador() {
    if (!this.nuevo.nombre || !this.nuevo.apellido || !this.nuevo.dni) {
      alert('Completa al menos nombre, apellido y DNI');
      return;
    }
    (async () => {
      try {
        this.loading = true;
        const payload = {
          nombre: this.nuevo.nombre,
          apellido: this.nuevo.apellido,
          dni: this.nuevo.dni,
          direccion: this.nuevo.direccion || '',
          telefono: this.nuevo.telefono || '',
          correo: this.nuevo.correo || ''
        };
        const created = await this.inscripcionService.registerProfesor(payload);
        // Push to UI list
        this.entrenadores.unshift({
          nombre: `${created.nombre} ${created.apellido}`,
          email: created.correo || (this.nuevo.correo || '-'),
          especialidad: created.direccion || (this.nuevo.direccion || ''),
          estado: created.eliminado ? 'Inactivo' : 'Activo'
        });
        this.filtrados = this.entrenadores;
        this.cerrarModal();
      } catch (e) {
        console.error('Error creando profesor:', e);
        const msg = (e as any)?.message ?? (e as any)?.error ?? String(e);
        alert('Error al crear entrenador: ' + msg);
      } finally {
        this.loading = false;
      }
    })();
  }

  resetForm() {
    this.nuevo = { nombre: '', apellido: '', dni: '', direccion: '', telefono: '', correo: '' };
  }

  toggleSidebar() { this.mostrarSidebar = !this.mostrarSidebar; }

  logout() { window.location.href = '/login'; }
}
