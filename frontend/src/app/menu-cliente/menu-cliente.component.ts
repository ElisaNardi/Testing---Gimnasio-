import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Componente de menú para el CLIENTE.
 * Muestra accesos rápidos a:
 * - Mi cuenta (datos personales del cliente autenticado y cobros)
 * - Mi plan (detalle del plan y su fecha de vencimiento)
 * La navegación se hace con Router para mantener una SPA (sin recargar la página).
 */

@Component({
  selector: 'app-menu-cliente',
  templateUrl: './menu-cliente.component.html',
  styleUrls: ['./menu-cliente.component.css'],
})
export class MenuClienteComponent implements OnInit {
  nombreCliente: string = '';
  fotoCliente: string = '';

  ngOnInit(): void {
    // Ejemplo
    this.nombreCliente = 'Elisa';
    this.fotoCliente = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';
  }
  
  // Inyectamos Router para poder navegar al hacer clic en los botones
  constructor(private router: Router) {}

  /**
   * Navega a la vista de "Mi cuenta".
   */
  irAMiCuenta(): void {
    this.router.navigate(['/mi-cuenta']);
  }

  /**
   * Navega a la vista de "Mi plan".
   * Aquí el usuario verá su plan de entrenamiento y la fecha de vencimiento del plan.
   */
  irAMiPlan(): void {
    this.router.navigate(['/mi-plan']);
  }

  /**
   * Navega a la vista de "Mi inscripción".
   * Aquí el usuario verá la fecha de vencimiento de su inscripción/cuota.
   */
  irAMiInscripcion(): void {
    this.router.navigate(['/mi-inscripcion']);
  }
}
