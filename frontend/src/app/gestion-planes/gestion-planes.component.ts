import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';
import { InscripcionService } from '../registrarinscripcion/inscripcion.service';

@Component({
  selector: 'app-gestion-planes',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AppDrawerComponent],
  templateUrl: './gestion-planes.component.html',
  styleUrls: ['./gestion-planes.component.css']
})
export class GestionPlanesComponent {
  mostrarSidebar = false;
  loading = false;

  toggleSidebar() {
    this.mostrarSidebar = !this.mostrarSidebar;
  }

  logout() {
    // Placeholder: el manejo real de logout está en otro servicio
    console.log('logout');
  }

  planes: any[] = [];

  constructor(private inscripcionService: InscripcionService) {}

  async ngOnInit() {
    await this.loadPlanes();
  }

  async loadPlanes() {
    try {
      this.loading = true;
      const list = await this.inscripcionService.getPlanesInscripcion();
      this.planes = (list || []).map(p => ({
        nombre: p.nombre,
        duracion: `${p.cantidadDias} días`,
        precio: p.precio,
        descripcion: p.nombre,
        beneficios: [],
        activo: !p.eliminado
      }));
    } catch (e) {
      console.error('Error cargando planes:', e);
      this.planes = [];
    } finally {
      this.loading = false;
    }
  }

  

  editar(plan: any) {
    console.log('Editar plan', plan);
  }

  eliminar(plan: any) {
    console.log('Eliminar plan', plan);
  }
  
  // Modal / form state (simplified: no duracion ni beneficios)
  mostrarModal = false;
  nuevoPlan = {
    nombre: '',
    precio: 0,
    descripcion: ''
  };

  abrirNuevoPlanModal() {
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.resetNuevoPlan();
  }

  crearPlan() {
    if (!this.nuevoPlan.nombre) { alert('Nombre requerido'); return; }
    const plan = {
      nombre: this.nuevoPlan.nombre,
      duracion: '1 mes', // default fixed duration
      precio: Number(this.nuevoPlan.precio) || 0,
      descripcion: this.nuevoPlan.descripcion || '',
      beneficios: [],
      activo: true
    };
    (async () => {
      try {
        this.loading = true;
        // Prepare payload according to backend DTO (createplan_inscripcion.dto)
        const payload: any = {
          nombre: plan.nombre,
          precio: Number(plan.precio) || 0,
          cantidadDias: 30,
          descripcion: plan.descripcion || ''
        };
        const created = await this.inscripcionService.createPlanInscripcion(payload);
        // Map returned entity to the frontend list format
        this.planes.unshift({
          nombre: created.nombre || plan.nombre,
          duracion: `${created.cantidadDias ?? 30} días`,
          precio: created.precio ?? plan.precio,
          descripcion: created.descripcion ?? plan.descripcion,
          beneficios: [],
          activo: !created.eliminado
        });
        this.cerrarModal();
      } catch (e) {
        console.error('Error creando plan en backend:', e);
        const err: any = e;
        if (err?.status === 403) {
          alert('No tienes permisos para crear planes. Inicia sesión como administrador.');
        } else {
          const msg = err?.error?.message ?? err?.message ?? String(err);
          alert('Error al crear plan: ' + msg);
        }
      } finally {
        this.loading = false;
      }
    })();
  }

  resetNuevoPlan() {
    this.nuevoPlan = { nombre: '', precio: 0, descripcion: '' };
  }
}
