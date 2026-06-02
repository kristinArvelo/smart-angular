import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit {

  colapsado = false;
  usuarioActivo: any = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const usuario = localStorage.getItem('usuarioActivo');
    if (usuario) {
      this.usuarioActivo = JSON.parse(usuario);
    }
  }

  toggleSidebar() {
    this.colapsado = !this.colapsado;
  }

  irARecientes() {
    // Si ya estamos en dashboard, hace scroll directo
    if (this.router.url === '/dashboard') {
      const el = document.getElementById('recientes');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // Si estamos en otra página, navega al dashboard y luego hace scroll
      this.router.navigate(['/dashboard']).then(() => {
        setTimeout(() => {
          const el = document.getElementById('recientes');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 300);
      });
    }
  }

}