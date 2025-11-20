import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ROLE } from '../auth/roles';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    //El cuerpo del formulario y sus validaciones 
    this.loginForm = this.formBuilder.group({ 
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }
  async onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    if (this.loginForm.invalid) return;
    this.isLoading = true;
    try {
      const response = await this.authService.login(this.loginForm.value);
      // Si el servicio guarda el token, redirigimos según role id
      const roleId = this.authService.getUserRoleId();
      if (roleId === ROLE.PROFESOR) {
        await this.router.navigate(['/menu-entrenador']);
      } else if (roleId === ROLE.CLIENTE) {
        await this.router.navigate(['/menu-cliente']);
      } else {
        // si no reconoce el rol, ir a login o a una ruta por defecto
        await this.router.navigate(['/login']);
      }
    } catch (error: any) {
      console.error('Error en login:', error);
      this.errorMessage = error?.message || 'Error en el login';
    } finally {
      this.isLoading = false;
    }
  } //FUNCIONALIDAD COMENTADA PARA PODER PROBAR EL FRONT SIN LEVANTAR EL BACK.
 /* async onSubmit(): Promise<void> {
    this.submitted = true;
    this.errorMessage = '';
    if (this.loginForm.invalid) { // Si el formulario es invalido, no hacer nada
      return;
    }
    this.isLoading = true; 
    try { //Toma el formulario y llama al servicio de autenticacion
      //await this.authService.login(this.loginForm.value);
      this.redirectByRole(); //redirige segun el rol del logeado
    } catch (error: any) { // Manejo de error de login
      console.error('Error en login:', error);
      this.errorMessage = error.message;
    } finally {
      this.isLoading = false;
    }
  }

 private redirectByRole(): void { // Logica para direccionar segun rol
  const role = this.authService.getUserRole(); // Obtentiene el rol del usuario
  if (role === 'profesor') {
    this.router.navigate(['/menu-entrenador']);
  } else if (role === 'cliente') {
    this.router.navigate(['/menu-cliente']);
  } else {
    this.router.navigate(['/home']);
  }
}

*/

  // Evitar advertencias del template Angular sobre tipos en los controles
  // Se expone como `any` para que el template pueda usar `f['email']`/`f.email` sin errores
  get f(): any { return this.loginForm.controls; }
}