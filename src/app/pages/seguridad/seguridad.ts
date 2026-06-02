import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';

@Component({
  selector: 'app-seguridad',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Sidebar,
    Topbar
  ],
  templateUrl: './seguridad.html',
  styleUrl: './seguridad.css',
})
export class Seguridad implements OnInit {

  usuarioSeleccionado: any = null;
  usuarioNombre = '';
  permisosUsuario: any[] = [];

  busqueda = '';
  busquedaUsuario = '';

  usuarios: any[] = [];
  usuariosFiltrados: any[] = [];
  programas: any[] = [];
  programasFiltrados: any[] = [];

  private apiUrl = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarOpciones();
  }

  cargarUsuarios() {
    this.http.get(`${this.apiUrl}/usuarios`)
      .subscribe({
        next: (data: any) => {
          this.usuarios = data;
          this.usuariosFiltrados = [...data];
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
  }

  cargarOpciones() {
    this.http.get(`${this.apiUrl}/api/menus/2`)
      .subscribe({
        next: (data: any) => {
          this.programas = data.map((m: any) => ({
            id_menu: m.id_menu,
            nombre: m.nombre,
            tipo: m.programas ? 'PROGRAMA' : m.menupadre ? 'SUBMENU' : 'MENU',
            activo: false
          }));
          this.programasFiltrados = [...this.programas];
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
  }

  filtrarUsuarios() {
    const texto = this.busquedaUsuario.toLowerCase().trim();
    this.usuariosFiltrados = this.usuarios.filter((u: any) =>
      u.nombre.toLowerCase().includes(texto)
    );
  }

  seleccionarUsuario(u: any) {
    this.usuarioSeleccionado = u.id_usuario;
    this.usuarioNombre = u.nombre;
    this.busqueda = '';
    this.cargarPermisosUsuario();
  }

  cargarPermisosUsuario() {
    if (!this.usuarioSeleccionado) {
      this.limpiarSeleccion();
      return;
    }

    this.http.get(`${this.apiUrl}/api/permisos/${this.usuarioSeleccionado}`)
      .subscribe({
        next: (data: any) => {
          this.permisosUsuario = data;
          this.programas.forEach((p: any) => {
            p.activo = this.permisosUsuario.some(
              (perm: any) => Number(perm.id_menu) === Number(p.id_menu)
            );
          });
          this.programasFiltrados = [...this.programas];
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
  }

  filtrarProgramas() {
    const texto = this.busqueda.toLowerCase().trim();
    this.programasFiltrados = this.programas.filter((p: any) =>
      p.nombre.toLowerCase().includes(texto) ||
      p.tipo.toLowerCase().includes(texto)
    );
  }

  seleccionarTodo() {
    this.programasFiltrados.forEach(p => p.activo = true);
  }

  limpiarSeleccion() {
    this.programas.forEach(p => p.activo = false);
    this.programasFiltrados = [...this.programas];
  }

  permisosActivos(): number {
    return this.programasFiltrados.filter(p => p.activo).length;
  }

  guardarPermisos() {
    if (!this.usuarioSeleccionado) {
      alert('Seleccione un usuario');
      return;
    }

    const permisos = this.programas
      .filter(p => p.activo)
      .map(p => Number(p.id_menu));

    this.http.post(`${this.apiUrl}/api/permisos`, {
      id_usuario: Number(this.usuarioSeleccionado),
      permisos: permisos
    }).subscribe({
      next: (data: any) => {
        alert(data.mensaje || 'Permisos guardados correctamente');
        this.cargarPermisosUsuario();
      },
      error: (err) => {
        console.error(err);
        alert('Error al guardar permisos');
      }
    });
  }

  trackByMenu(index: number, item: any) {
    return item.id_menu;
  }
}