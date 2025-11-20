/*
  Componente standalone (sin módulo) para "Mi cuenta".
  - Mantiene datos de ejemplo que coinciden con la referencia.
  - Si luego integrás datos reales desde un servicio, podés reemplazar las propiedades.
*/

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mi-cuenta',
  standalone: true,        // Componente standalone para usar con loadComponent en las rutas
  imports: [CommonModule], // CommonModule: ngFor, ngIf, pipes comunes
  templateUrl: './mi-cuenta.component.html',
  styleUrls: ['./mi-cuenta.component.css']
})
export class MiCuentaComponent {
  // Bloque "PRÓXIMO PAGO" (datos mockeados para visual)
  cuenta = {
    plan: 'tipo plan',           // Texto del tipo de plan
    fecha_vencimiento: '00/00/0000', // Fecha de vencimiento como string
    monto: 0                     // Monto (entero). Pipe number lo muestra como "$0"
  };

  // Historial de pagos con tres filas (como en la referencia)
  historial = [
    {
      fecha_vencimiento: '02/09/2025',
      estado: 'En deuda',        // Se estiliza en rojo en CSS con .estado-deuda
      metodo_pago: '',           // Vacío => se muestra "-" en la plantilla
      fecha_pago: '',            // Vacío => se muestra "-" en la plantilla
      monto: 0
    },
    {
      fecha_vencimiento: '02/08/2025',
      estado: 'Pagada',          // Se estiliza en verde en CSS con .estado-pagada
      metodo_pago: 'Transferencia',
      fecha_pago: '01/08/2025',
      monto: 0
    },
    {
      fecha_vencimiento: '02/07/2025',
      estado: 'Pagada',
      metodo_pago: 'Transferencia',
      fecha_pago: '01/07/2025',
      monto: 0
    }
  ];
}
