import { Component, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { InscripcionService } from './inscripcion.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-registrarinscripcion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './registrarinscripcion.component.html',
  styleUrls: ['./registrarinscripcion.component.css']
})
export class RegistrarInscripcionComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  mostrarSidebar = false;
  loading = false;
  profesores: any[] = [];
  planesInscripcion: any[] = [];
  
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private inscripcionService: InscripcionService,
    private auth: AuthService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.form = this.fb.group({
      nombre: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
      apellido: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
      dni: this.fb.nonNullable.control('', [Validators.required]),
      telefono: this.fb.nonNullable.control('', [Validators.required]),
      correo: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
      estadoSalud: this.fb.nonNullable.control(''),
      fecha_nacimiento: this.fb.nonNullable.control('', Validators.required),
      direccion: this.fb.nonNullable.control(''),
      plan: this.fb.nonNullable.control('', Validators.required),
      entrenador: this.fb.nonNullable.control('', Validators.required)
    });
  }

  ngOnInit(): void {
    // Aplica un fondo claro global SOLO mientras este componente esté activo
    this.renderer.addClass(this.document.body, 'light-bg');
    this.loadSelects();
  }

  async loadSelects() {
    try {
      this.loading = true;
      const [profesores, planes] = await Promise.all([
        this.inscripcionService.getProfesores(),
        this.inscripcionService.getPlanesInscripcion()
      ]);
      this.profesores = profesores || [];
      this.planesInscripcion = planes || [];
    } catch (e) {
      console.error('Error cargando selects:', e);
      this.profesores = [];
      this.planesInscripcion = [];
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(this.document.body, 'light-bg');
  }

  plans = [
    { id: 'p1', name: 'Plan 1' },
    { id: 'p2', name: 'Plan 2' },
    { id: 'p3', name: 'Plan 3' }
  ];

  trainers = [
    { id: 't1', name: 'Entrenador 1' },
    { id: 't2', name: 'Entrenador 2' },
    { id: 't3', name: 'Entrenador 3' }
  ];

  

  get f() { return this.form.controls; }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    (async () => {
      try {
        const v = this.form.value;
        // Build register cliente DTO (backend expects fecha_nacimiento as date)
        const registerDto: any = {
          nombre: v.nombre,
          apellido: v.apellido,
          correo: v.correo,
          telefono: v.telefono,
          dni: v.dni,
          direccion: v.direccion || '',
          fecha_nacimiento: v.fecha_nacimiento ? new Date(v.fecha_nacimiento) : new Date(),
          estadoSalud: v.estadoSalud || ''
        };

        // Create cliente first
        let cliente: any = null;
        try {
          cliente = await this.inscripcionService.registerCliente(registerDto);
        } catch (regErr: any) {
          // Handle conflict: cliente already exists (409)
          if (regErr?.status === 409) {
            // Try to locate existing cliente by DNI or correo
            try {
              const clientes = await this.inscripcionService.getClientes();
              const found = (clientes || []).find((c: any) => String(c.dni) === String(v.dni) || (c.correo && c.correo === v.correo));
              if (found) {
                cliente = found;
              } else {
                throw regErr; // rethrow original if not found
              }
            } catch (e2) {
              throw regErr; // rethrow original conflict if we can't recover
            }
          } else {
            throw regErr;
          }
        }

        // Map frontend plan/entrenador ids to numeric IDs expected by backend
        // TODO: replace mapping by real lists from backend (plan_inscripcion, plan_entrenamiento)
        const clienteId = cliente?.id_cliente ?? cliente?.id ?? null;
        const profesorId = Number(v.entrenador) || 1;
        const planId = Number(v.plan) || 1;
        const createInsDto: any = {
          cliente: Number(clienteId),
          profesor: Number(profesorId),
          plan_entrenamiento: Number(planId),
          planInscripcion: Number(planId),
          metodoDePagoId: 1
        };

        console.log('Enviando DTO de inscripcion:', createInsDto);

        await this.inscripcionService.crearInscripcion(createInsDto);
        alert('Inscripción registrada correctamente');
        this.router.navigate(['/menu-entrenador']);
      } catch (e: any) {
        console.error('Error registrando inscripción:', e);
        const status = e?.status ?? e?.statusCode ?? 'unknown';
        const serverMsg = e?.error?.message || e?.message || JSON.stringify(e?.error) || e;
        alert(`Error al registrar inscripción (status ${status}): ${serverMsg}`);
      }
    })();
  }

  toggleSidebar() {
    this.mostrarSidebar = !this.mostrarSidebar;
  }

  logout() {
    this.router.navigate(['/login']);
  }
}
