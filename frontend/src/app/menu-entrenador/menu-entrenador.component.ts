import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-menu-entrenador',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './menu-entrenador.component.html',
  styleUrls: ['./menu-entrenador.component.css']
})
export class MenuEntrenadorComponent {
  logout() { window.location.href = '/login'; }
}
