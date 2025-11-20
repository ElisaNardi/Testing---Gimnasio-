import { Component, OnDestroy, OnInit, Renderer2, Inject } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-registrar-personal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './registrar-personal.component.html',
  styleUrls: ['./registrar-personal.component.css']
})
export class RegistrarPersonalComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  mostrarSidebar = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.form = this.fb.group({
      nombre: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
      apellido: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
      dni: this.fb.nonNullable.control('', [Validators.required]),
      telefono: this.fb.nonNullable.control('', [Validators.required]),
      correo: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
      especialidad: this.fb.nonNullable.control('')
    });
  }

  ngOnInit(): void {
    this.renderer.addClass(this.document.body, 'light-bg');
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(this.document.body, 'light-bg');
  }

  get f() { return this.form.controls; }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    console.log('Registrar personal (profesor)', this.form.value);
    alert('Profesor registrado correctamente (simulado)');
    this.router.navigate(['/inscripciones']);
  }

  toggleSidebar() { this.mostrarSidebar = !this.mostrarSidebar; }

  logout() { this.router.navigate(['/login']); }
}
