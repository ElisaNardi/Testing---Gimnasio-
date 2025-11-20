import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirmacion-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirmacion-modal.component.html',
  styleUrls: ['./confirmacion-modal.component.css']
})
export class ConfirmacionModalComponent {
  @Input() mensaje = '¿Estás seguro?';
  @Output() confirmado = new EventEmitter<boolean>();

  confirmar(decision: boolean) {
    this.confirmado.emit(decision);
  }
}
