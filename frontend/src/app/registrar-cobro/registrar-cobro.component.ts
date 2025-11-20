import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-registrar-cobro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registrar-cobro.component.html',
  styleUrls: ['./registrar-cobro.component.css']
})
export class RegistrarCobroComponent {
  pagoExitoso = false;
  @Input() inscripcion: any;
  @Output() close = new EventEmitter<void>();

  pagoForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.pagoForm = this.fb.group({
      cliente: [{ value: '', disabled: true }],
      plan: [{ value: '', disabled: true }],
      monto: ['', [Validators.required, Validators.pattern(/^[0-9]+([\.,][0-9]{1,2})?$/)]],
      fechaPago: [new Date().toISOString().substring(0, 10), Validators.required],
      metodoPago: ['Efectivo', Validators.required]
    });
  }

  ngOnInit() {
    if (this.inscripcion) {
      this.pagoForm.patchValue({
        cliente: this.inscripcion.nombre,
        plan: 'Premium' // O el plan que corresponda
      });
    }
  }

  confirmarPago() {
    if (this.pagoForm.valid) {
      console.log('Pago confirmado:', this.pagoForm.getRawValue());
      this.pagoExitoso = true;
    }
  }

  descargarRecibo() {
    // Lógica para descargar el recibo
    alert('Descargando recibo...');
    this.close.emit();
  }

  closeModal() {
    this.close.emit();
  }
}
