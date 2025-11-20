import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';
import { RutinasService } from './rutinas.service';
import { GestionEjercicioService } from '../gestion-ejercicios/gestion-ejercicio.service';
import { InscripcionService } from '../registrarinscripcion/inscripcion.service';

interface Rutina {
  id: number;
  titulo: string;
  cliente: string;
  entrenador: string;
  objetivo: string;
  diasPorSemana: number;
  estado: 'Activa' | 'Completada' | 'Pausada';
}

interface Ejercicio {
  tipo: string;
  series: number;
  repeticiones: string;
  rir: string;
  descanso: number; // en segundos
  ejercicioId?: number;
}

@Component({
  selector: 'app-rutinas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppDrawerComponent],
  templateUrl: './rutinas.component.html',
  styleUrls: ['./rutinas.component.css']
})
export class RutinasComponent {
  terminoBusqueda = '';
  mostrarSidebar = false;

    loading = false;
    rutinas: Rutina[] = [];

  get rutinasFiltradas(): Rutina[] {
    const t = this.terminoBusqueda.trim().toLowerCase();
    if (!t) return this.rutinas;
    // Filtrar solo por nombre del cliente
    return this.rutinas.filter((r: Rutina) => r.cliente.toLowerCase().includes(t));
  }

    constructor(private rutinasService: RutinasService, private ejercicioService: GestionEjercicioService, private inscripcionService: InscripcionService) {}

    async ngOnInit() {
      await Promise.all([this.loadPlanes(), this.loadEjercicios(), this.loadClientesDisponibles()]);
    }
  // Estado modal Crear Rutina
  mostrarModalRutina = false;
  modoEdicion = false;
  indiceEdicion: number | null = null;
  nombreRutina = '';
  clienteRutina: any = '';
  objetivoRutina = '';
  diasOptions = [2, 3, 5];
  diasPorSemanaSeleccionados = 3;
  diaActual = 1;
  ejerciciosPorDia: Ejercicio[][] = [];

  // Modal Agregar Ejercicio
  mostrarModalEjercicio = false;
  tiposEjercicio = [];
  ejercicioSeleccionado = '';
  series = 4;
  repeticiones = '8-12';
  rir = '2';
  descanso = 90;

  nuevaRutina() {
    this.mostrarModalRutina = true;
    this.modoEdicion = false;
    this.indiceEdicion = null;
    this.diasPorSemanaSeleccionados = 3;
    this.diaActual = 1;
    this.ejerciciosPorDia = Array.from({ length: this.diasPorSemanaSeleccionados }, () => []);
  }

  async loadPlanes() {
    try {
      this.loading = true;
      const planes = await this.rutinasService.getPlanes();
      this.rutinas = (planes || []).map((p: any) => ({
        id: p.id_plan_entrenamiento ?? p.id ?? 0,
        titulo: p.nombre || `Plan ${p.numeroPlanEntrenamiento}`,
        cliente: '-',
        entrenador: '-',
        objetivo: 'General',
        diasPorSemana: Array.isArray(p.detalle_plan_entrenamiento) ? new Set(p.detalle_plan_entrenamiento.map((d: any) => d.dia)).size : 3,
        estado: p.eliminado ? 'Pausada' : 'Activa'
      }));
    } catch (err) {
      console.error('Error cargando planes de entrenamiento:', err);
    } finally {
      this.loading = false;
    }
  }

  ejerciciosBackend: any[] = [];
  clientes: any[] = [];
  clientesDisponibles: any[] = [];
  async loadEjercicios() {
    try {
      this.ejerciciosBackend = await this.ejercicioService.getEjercicios();
    } catch (err) {
      console.error('Error cargando ejercicios backend:', err);
      this.ejerciciosBackend = [];
    }
  }

  async loadClientesDisponibles() {
    try {
      const clientes = await this.inscripcionService.getClientes();
      const inscripciones = await this.inscripcionService.getInscripciones();
      this.clientes = clientes || [];
      // Mapear inscripciones por cliente
      const insByClient = new Map<number, any>();
      (inscripciones || []).forEach((i: any) => {
        const clientId = i.cliente?.id_cliente ?? i.cliente;
        if (clientId) insByClient.set(clientId, i);
      });
      // Clientes disponibles: aquellos que NO tengan un plan_entrenamiento asociado en su inscripcion
      this.clientesDisponibles = (this.clientes || []).map((c: any) => {
        const id = c.id_cliente ?? c.id;
        const ins = insByClient.get(id);
        return {
          id: id,
          nombre: c.nombre,
          apellido: c.apellido,
          inscripcionId: ins ? (ins.id_Inscripcion ?? ins.id_Inscripcion ?? ins.id) : null,
          tienePlan: !!(ins && ins.plan_entrenamiento)
        };
      }).filter((c: any) => !c.tienePlan);
    } catch (err) {
      console.error('Error cargando clientes:', err);
      this.clientes = [];
      this.clientesDisponibles = [];
    }
  }

  cerrarModalRutina() {
    this.mostrarModalRutina = false;
  }

  onChangeDias() {
    const prev = this.ejerciciosPorDia || [];
    this.ejerciciosPorDia = Array.from({ length: this.diasPorSemanaSeleccionados }, (_, i) => prev[i] || []);
    if (this.diaActual > this.diasPorSemanaSeleccionados) this.diaActual = this.diasPorSemanaSeleccionados;
  }

  siguienteDia() {
    if (this.diaActual < this.diasPorSemanaSeleccionados) this.diaActual++;
  }
  diaAnterior() {
    if (this.diaActual > 1) this.diaActual--;
  }

  abrirModalEjercicio() {
    this.mostrarModalEjercicio = true;
    this.ejercicioSeleccionado = '';
    this.series = 4;
    this.repeticiones = '8-12';
    this.rir = '2';
    this.descanso = 90;
  }
  cerrarModalEjercicio() {
    this.mostrarModalEjercicio = false;
  }
  agregarEjercicio() {
    if (!this.ejercicioSeleccionado) return;
    // ejercicioSeleccionado puede ser el id o el objeto; buscar en ejerciciosBackend
    const sel = this.ejercicioSeleccionado as any;
    const selId = typeof sel === 'object' ? (sel.id_Ejercicio ?? sel.id) : sel;
    const ejObj = this.ejerciciosBackend.find(e => (e.id_Ejercicio ?? e.id) == selId) || { nombre: String(this.ejercicioSeleccionado), id_Ejercicio: selId };
    const nuevo: Ejercicio = {
      tipo: ejObj.nombre || ejObj.titulo || String(this.ejercicioSeleccionado),
      series: this.series,
      repeticiones: this.repeticiones,
      rir: this.rir,
      descanso: this.descanso,
      ejercicioId: ejObj.id_Ejercicio ?? ejObj.id
    };
    if (!this.ejerciciosPorDia[this.diaActual - 1]) this.ejerciciosPorDia[this.diaActual - 1] = [];
    this.ejerciciosPorDia[this.diaActual - 1].push(nuevo);
    this.cerrarModalEjercicio();
  }

  crearRutina() {
    if (this.modoEdicion && this.indiceEdicion !== null) {
      // Actualiza la rutina existente (solo local por ahora)
      const r = this.rutinas[this.indiceEdicion];
      r.titulo = this.nombreRutina;
      r.cliente = this.clienteRutina;
      r.objetivo = this.objetivoRutina;
      r.diasPorSemana = this.diasPorSemanaSeleccionados;
    } else {
      // Crear plan en backend: usamos el siguiente numero como max+1
      (async () => {
        try {
          this.loading = true;
          const maxNumero = this.rutinas.reduce((acc: number, r: Rutina) => {
            const m = (r.titulo || '').match(/(\d+)$/);
            return Math.max(acc, m ? Number(m[1]) : 0);
          }, 0);
          const numero = maxNumero + 1;
          const created = await this.rutinasService.createPlan({ numeroPlanEntrenamiento: numero, nombre: this.nombreRutina || `Plan ${numero}` });
          const planId = created.id_plan_entrenamiento ?? created.id;
          this.rutinas.unshift({
            id: planId,
            titulo: created.nombre || `Plan ${created.numeroPlanEntrenamiento ?? numero}`,
            cliente: this.clienteRutina || '-',
            entrenador: '-',
            objetivo: this.objetivoRutina || 'General',
            diasPorSemana: this.diasPorSemanaSeleccionados,
            estado: 'Activa'
          });

          // Si el cliente seleccionado tiene una inscripcion existente, asignar el plan_entrenamiento
          const clienteSel = this.clientesDisponibles.find((c: any) => (c.id == this.clienteRutina));
          if (clienteSel && clienteSel.inscripcionId) {
            try {
              await this.inscripcionService.updateInscripcion(clienteSel.inscripcionId, { plan_entrenamiento: planId });
            } catch (err2) {
              console.warn('No se pudo asignar plan a la inscripcion existente:', err2);
            }
          } else {
            // Si no hay inscripcion, avisar al usuario que debe crear una inscripcion para ese cliente
            if (this.clienteRutina) {
              alert('El cliente seleccionado no tiene una inscripción existente. Debes crear una inscripcion para asignarle la rutina.');
            }
          }

          // Crear los detalles del plan (detalles por día -> ejerciciosPorDia)
          for (let d = 0; d < this.ejerciciosPorDia.length; d++) {
            const dia = d + 1;
            const list = this.ejerciciosPorDia[d] || [];
            for (const ex of list) {
              const repeticionesNum = parseInt(String(ex.repeticiones).split('-')[0]) || 0;
              const detallePayload = {
                ejercicio: ex.ejercicioId ?? null,
                dia: dia,
                series: Number(ex.series) || 0,
                repeticiones: repeticionesNum,
                rir: ex.rir || '',
                descanso: String(ex.descanso || ''),
                planEntrenamiento: planId
              };
              try {
                await this.rutinasService.createDetalle(detallePayload);
              } catch (errDet) {
                console.error('Error creando detalle del plan:', errDet);
              }
            }
          }
        } catch (e) {
          console.error('Error creando plan de entrenamiento:', e);
          alert('Error al crear la rutina: ' + ((e as any)?.message ?? String(e)));
        } finally {
          this.loading = false;
        }
      })();
    }
    // Cierra el modal
    this.mostrarModalRutina = false;
  }

  verDetalles(r: Rutina) {}
  editar(r: Rutina) {
    // Habilita modo edición y precarga datos básicos
    this.mostrarModalRutina = true;
    this.modoEdicion = true;
    this.indiceEdicion = this.rutinas.findIndex((x: Rutina) => x.id === r.id);
    this.nombreRutina = r.titulo;
    this.clienteRutina = r.cliente;
    this.objetivoRutina = r.objetivo;
    this.diasPorSemanaSeleccionados = r.diasPorSemana;
    this.diaActual = 1;
    this.ejerciciosPorDia = Array.from({ length: this.diasPorSemanaSeleccionados }, () => []);
  }

  toggleSidebar() {
    this.mostrarSidebar = !this.mostrarSidebar;
  }

  logout() {
    window.location.href = '/login';
  }
}
