// app.routes.ts
import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { MenuEntrenadorComponent } from './menu-entrenador/menu-entrenador.component';
import { RegistrarInscripcionComponent } from './registrarinscripcion/registrarinscripcion.component';
import { AuthGuard } from './auth/auth-guard.service';
import { RoleGuard } from './auth/role-guard.service';
import { ROLE } from './auth/roles';
import { MenuClienteComponent } from './menu-cliente/menu-cliente.component';
import { InscripcionesComponent } from './inscripciones/inscripciones.component';
import { RegistrarCobroComponent } from './registrar-cobro/registrar-cobro.component';
import { RutinasComponent } from './rutinas/rutinas.component';
import { MiPlanComponent } from './mi-plan/mi-plan.component';
import { EstadisticasComponent } from './estadisticas/estadisticas.component';
import { MiCuentaComponent } from './mi-cuenta/mi-cuenta.component';
import { RegistrarPersonalComponent } from './registrar-personal/registrar-personal.component';
import { GestionPersonalComponent } from './gestion-personal/gestion-personal.component';
import { GestionPlanesComponent } from './gestion-planes/gestion-planes.component';
import { GestionEjerciciosComponent } from './gestion-ejercicios/gestion-ejercicios.component';


export const routes: Routes = [
  // Rutas PUBLICAS 
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },

  // Rutas para PROFESORES
  { 
    path: 'menu-entrenador', 
    component: MenuEntrenadorComponent,
    canActivate: [AuthGuard, RoleGuard], // Guardianes
    // En el backend los roles se crean en orden: profesor (id=1), cliente (id=2)
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'inscripciones',
    component: InscripcionesComponent,
    canActivate: [AuthGuard, RoleGuard],
  data: { roles: [ROLE.PROFESOR] }

  },
  {
    path: 'rutinas',
    component: RutinasComponent,
    // Permitir acceso tanto a profesores como a clientes (opcional)
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR, ROLE.CLIENTE] }
  },
  {
    path: 'registrar-inscripcion', 
    component: RegistrarInscripcionComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'registrar-personal',
    component: RegistrarPersonalComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'personal',
    component: GestionPersonalComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'planes',
    component: GestionPlanesComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'ejercicios',
    component: GestionEjerciciosComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.PROFESOR] }
  },
  {
    path: 'registrar-cobro',
    component: RegistrarCobroComponent
  },
  {
    path: 'estadisticas',
    component: EstadisticasComponent
  },

  // Rutas para CLIENTES
 {
    path: 'menu-cliente',
    component: MenuClienteComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.CLIENTE] }
  },
 // PARA MI PLAN
  {
    path: 'mi-plan',
    component: MiPlanComponent,    // esta es la vista que querés ver en http://localhost:4200/mi-plan
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [ROLE.CLIENTE] }
  },

  {
  path: 'mi-cuenta',
  component: MiCuentaComponent
  }
  
];