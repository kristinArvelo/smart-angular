import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {

  usuario_login = '';
  clave_hash = '';
  recordarme = false;
  mostrarClave = false;
  cargando = false;
  errorMsg = '';
  anio = new Date().getFullYear();

  private apiUrl = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    const usuarioActivo = localStorage.getItem('usuarioActivo');
    if (usuarioActivo) {
      this.router.navigate(['/dashboard']);
      return;
    }

    const recordado = localStorage.getItem('recordarme');
    if (recordado) {
      const datos = JSON.parse(recordado);
      this.usuario_login = datos.usuario_login || '';
      this.recordarme = true;
    }
  }

  iniciarSesion() {
    if (!this.usuario_login || !this.clave_hash) {
      this.errorMsg = 'Ingresa tu usuario y contraseña.';
      return;
    }

    this.cargando = true;
    this.errorMsg = '';

    this.http.post(`${this.apiUrl}/login`, {
      usuario_login: this.usuario_login,
      clave_hash: this.clave_hash
    }).subscribe({
      next: (res: any) => {

        // Guardar recordarme
        if (this.recordarme) {
          localStorage.setItem('recordarme', JSON.stringify({
            usuario_login: this.usuario_login
          }));
        } else {
          localStorage.removeItem('recordarme');
        }

        // Cargar perfil completo con imagen
        this.http.get(`${this.apiUrl}/api/perfil/${res.usuario.id_usuario}`)
          .subscribe({
            next: (perfil: any) => {
              this.cargando = false;
              localStorage.setItem('usuarioActivo', JSON.stringify(perfil));
              this.router.navigate(['/dashboard']);
            },
            error: () => {
              // Si falla cargar perfil, usa el usuario básico
              this.cargando = false;
              localStorage.setItem('usuarioActivo', JSON.stringify(res.usuario));
              this.router.navigate(['/dashboard']);
            }
          });
      },
      error: (err) => {
        this.cargando = false;
        this.errorMsg = 'Usuario o contraseña incorrectos.';
        console.error(err);
      }
    });
  }
}