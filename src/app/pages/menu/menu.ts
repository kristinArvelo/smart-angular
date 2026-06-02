import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';
import { MenusService } from '../../services/menus';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, Sidebar, Topbar],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {

  idModulo = 0;
  idMenu = 0;
  nombreMenu = '';
  breadcrumb: string[] = [];
  subMenus: any[] = [];
  programas: any[] = [];
  usuarioActivo: any = null;
  permisosUsuario: any[] = [];

  private apiUrl = 'http://localhost:3000';

  constructor(
    private route: ActivatedRoute,
    private menusService: MenusService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const usuario = localStorage.getItem('usuarioActivo');
    if (usuario) this.usuarioActivo = JSON.parse(usuario);

    this.route.paramMap.subscribe(params => {
      this.idModulo = Number(params.get('idModulo'));
      this.idMenu = Number(params.get('idMenu'));
      this.cargarSubMenus();
      this.cargarProgramas();
    });
  }

  cargarSubMenus() {
    this.menusService.obtenerMenusPorModulo(this.idModulo).subscribe({
      next: (data: any) => {
        const menuActual = data.find((m: any) => Number(m.id_menu) === this.idMenu);

        if (menuActual) {
          this.nombreMenu = menuActual.nombre;
          const padre = data.find((m: any) => Number(m.id_menu) === Number(menuActual.menupadre));
          this.breadcrumb = ['Inicio', 'Finanzas'];
          if (padre) this.breadcrumb.push(padre.nombre);
          this.breadcrumb.push(menuActual.nombre);
        }

        if (this.usuarioActivo?.tipo === 'A') {
          this.subMenus = data.filter((m: any) => Number(m.menupadre) === this.idMenu);
          this.cdr.detectChanges();
          return;
        }

        this.cargarPermisosYFiltrar(data);
      },
      error: (err) => console.error(err)
    });
  }

  cargarProgramas() {
    this.http.get(`${this.apiUrl}/api/programas/menu/${this.idMenu}`)
      .subscribe({
        next: (data: any) => {
          this.programas = data;
          this.cdr.detectChanges();
        },
        error: () => {
          this.programas = [];
        }
      });
  }

  cargarPermisosYFiltrar(data: any[]) {
    if (!this.usuarioActivo?.id_usuario) {
      this.subMenus = [];
      return;
    }

    this.http.get(`${this.apiUrl}/api/permisos/${this.usuarioActivo.id_usuario}`)
      .subscribe({
        next: (permisos: any) => {
          this.permisosUsuario = permisos;
          this.subMenus = data.filter((m: any) =>
            Number(m.menupadre) === this.idMenu &&
            this.permisosUsuario.some((p: any) => Number(p.id_menu) === Number(m.id_menu))
          );
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.subMenus = [];
        }
      });
  }

  abrirSubMenu(sub: any) {
    const ruta = sub.programas
      ? `/programa/${sub.programas}`
      : `/modulo/${this.idModulo}/menu/${sub.id_menu}`;

    const usuario = JSON.parse(localStorage.getItem('usuarioActivo') || '{}');
    const key = `recientes_${usuario.id_usuario || 'guest'}`;
    const reciente = { nombre: sub.nombre, ruta, fecha: new Date().toISOString() };
    const recientes = JSON.parse(localStorage.getItem(key) || '[]');
    const filtrados = recientes.filter((item: any) => item.ruta !== ruta);
    filtrados.unshift(reciente);
    localStorage.setItem(key, JSON.stringify(filtrados.slice(0, 10)));

    if (sub.programas) {
      this.router.navigate(['/programa', sub.programas]);
      return;
    }

    this.router.navigate(['/modulo', this.idModulo, 'menu', sub.id_menu]);
  }

  abrirPrograma(programa: any) {
    this.router.navigate(['/programa', programa.sigla]);
  }
}