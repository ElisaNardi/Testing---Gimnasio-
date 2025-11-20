import { Component, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RegistrarCobroComponent } from '../registrar-cobro/registrar-cobro.component';
import { ConfirmacionModalComponent } from '../confirmacion-modal/confirmacion-modal.component';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';
import { InscripcionService } from '../registrarinscripcion/inscripcion.service';

interface Inscripcion {
  numero: number;
  nombre: string;
  estado: 'Activa' | 'Inactiva';
}

@Component({
  selector: 'app-inscripciones',
  standalone: true,
  imports: [CommonModule, RouterModule, RegistrarCobroComponent, ConfirmacionModalComponent, FormsModule, AppDrawerComponent],
  templateUrl: './inscripciones.component.html',
  styleUrls: ['./inscripciones.component.css']
})
export class InscripcionesComponent implements OnInit, OnDestroy {
  terminoBusqueda = '';
  inscripcionesFiltradas: Inscripcion[] = [];
  // Sort state
  sortDirection: '' | 'asc' | 'desc' = '';
  mostrarModalConfirmacion = false;
  mensajeConfirmacion = '';
  inscripcionAEliminar: any = null;
  mensajeExito = '';
  mostrarModalCobro = false;
  inscripcionSeleccionada: any = null;
  titulo = 'Inscripciones';
  mostrarSidebar = false;

  inscripciones: Inscripcion[] = [];
  loading = false;

  constructor(
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
    private inscripcionService: InscripcionService
  ) {}

  ngOnInit(): void {
    this.renderer.addClass(this.document.body, 'light-bg');
    this.inscripcionesFiltradas = this.inscripciones;
    this.loadInscripciones();
  }

  async loadInscripciones() {
    try {
      this.loading = true;
      const list = await this.inscripcionService.getInscripciones();
      // Map backend inscripcion entities to the UI interface
      this.inscripciones = (list || []).map((it: any, idx: number) => ({
        numero: it.id_Inscripcion ?? idx + 1,
        nombre: it.cliente?.nombre ? `${it.cliente.nombre} ${it.cliente.apellido}` : (it.cliente?.correo || 'Sin nombre'),
        estado: it.Estado_Inscripcion?.nombre === 'ACTIVO' || it.Estado_Inscripcion?.id_EstadoInscripcion === 1 ? 'Activa' : 'Inactiva'
      }));
      this.inscripcionesFiltradas = this.inscripciones;
      this.applySort();
    } catch (e) {
      console.error('Error cargando inscripciones:', e);
      this.inscripciones = [];
      this.inscripcionesFiltradas = [];
    } finally {
      this.loading = false;
    }
  }
  //Logica aplicada del buscador de inscripciones filtra por cada elemento
  buscar(): void {
    if (this.terminoBusqueda) {
      this.inscripcionesFiltradas = this.inscripciones.filter(inscripcion =>
        inscripcion.nombre.toLowerCase().includes(this.terminoBusqueda.toLowerCase())
      );
    } else {
      this.inscripcionesFiltradas = this.inscripciones;
    }
    this.applySort();
  }

  // Set sort direction and apply it
  setSort(direction: 'asc' | 'desc' | '') {
    this.sortDirection = direction;
    this.applySort();
  }

  // Cycle sort: '' -> asc -> desc -> ''
  cycleSort() {
    if (!this.sortDirection) this.setSort('asc');
    else if (this.sortDirection === 'asc') this.setSort('desc');
    else this.setSort('');
    // if cleared, re-run search to restore original order
    if (!this.sortDirection) this.buscar();
  }

  applySort() {
    if (!this.sortDirection) return;
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    this.inscripcionesFiltradas.sort((a, b) => (a.numero - b.numero) * dir);
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(this.document.body, 'light-bg');
  }
  //Logica de eliminacion de Inscripcion
  abrirModalConfirmacion(inscripcion: any) {
    this.inscripcionAEliminar = inscripcion;
    this.mensajeConfirmacion = `¿Estás seguro que deseas eliminar la inscripción de ${inscripcion.nombre}?`;
    this.mostrarModalConfirmacion = true;
  }

  manejarConfirmacion(confirmado: boolean) {
    if (confirmado && this.inscripcionAEliminar) {
      // Lógica para eliminar la inscripción
      console.log('Eliminando inscripción:', this.inscripcionAEliminar);
      this.mensajeExito = '¡Borrado exitoso!';
      setTimeout(() => this.mensajeExito = '', 3000); // Ocultar mensaje después de 3 segundos
    }
    this.mostrarModalConfirmacion = false;
    this.inscripcionAEliminar = null;
  }
  //Logica para la apertura del modal del cobro
  abrirModalCobro(inscripcion: any) {
    this.inscripcionSeleccionada = inscripcion;
    this.mostrarModalCobro = true;
  }

  cerrarModalCobro() {
    this.mostrarModalCobro = false;
    this.inscripcionSeleccionada = null;
  }

  editar(item: Inscripcion) {
    alert(`Editar inscripción N° ${item.numero}`);
  }

  toggleSidebar() {
    this.mostrarSidebar = !this.mostrarSidebar;
  }

  logout() {
    // TODO: integrar con servicio de autenticación si aplica
    // Por ahora redirige al login
    window.location.href = '/login';
  }
}
