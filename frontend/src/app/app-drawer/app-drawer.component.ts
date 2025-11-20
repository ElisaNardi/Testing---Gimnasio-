import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app-drawer.component.html',
  styleUrls: ['./app-drawer.component.css']
})
export class AppDrawerComponent {
  @Input() isOpen = false;
  @Output() toggle = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  onLinkClick() { this.toggle.emit(); }
  onLogoutClick() { this.logout.emit(); }
}
