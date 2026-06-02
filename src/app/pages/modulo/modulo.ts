import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';
import { MenusService } from '../../services/menus';

@Component({
  selector: 'app-modulo',
  standalone: true,
  imports: [CommonModule, Sidebar, Topbar],
  templateUrl: './modulo.html',
  styleUrl: './modulo.css',
})
export class Modulo implements OnInit {

  idModulo = 0;
  menus: any[] = [];
  programas: any[] = [];
  nombreModulo = '';
  usuarioActivo: any = null;
  permisosUsuario: any[] = [];

  private apiUrl = 'http://localhost:3000';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private menusService: MenusService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.idModulo = Number(this.route.snapshot.paramMap.get('id'));
    const usuario = localStorage.getItem('usuarioActivo');
    if (usuario) this.usuarioActivo = JSON.parse(usuario);
    this.cargarMenus();
    this.cargarProgramas();
  }

  cargarMenus() {
    this.menusService.obtenerMenusPorModulo(this.idModulo).subscribe({
      next: (data: any) => {
        if (this.idModulo === 2) this.nombreModulo = 'Finanzas';
        if (this.idModulo === 5) this.nombreModulo = 'Seguridad';

        if (this.usuarioActivo?.tipo === 'A') {
          this.filtrarMenusPrincipales(data);
          return;
        }
        this.cargarPermisosYFiltrar(data);
      },
      error: (err) => console.error(err)
    });
  }

  cargarProgramas() {
    this.http.get(`${this.apiUrl}/api/programas/modulo/${this.idModulo}`)
      .subscribe({
        next: (data: any) => {
          this.programas = data;
          this.cdr.detectChanges();
        },
        error: (err) => {
          // Si no hay endpoint aún, simplemente no muestra programas
          this.programas = [];
        }
      });
  }

  cargarPermisosYFiltrar(data: any[]) {
    if (!this.usuarioActivo?.id_usuario) {
      this.menus = [];
      return;
    }
    this.http.get(`${this.apiUrl}/api/permisos/${this.usuarioActivo.id_usuario}`)
      .subscribe({
        next: (permisos: any) => {
          this.permisosUsuario = permisos;
          const menusPermitidos = data.filter((m: any) =>
            this.permisosUsuario.some((p: any) => Number(p.id_menu) === Number(m.id_menu))
          );
          this.filtrarMenusPrincipales(menusPermitidos);
        },
        error: (err) => {
          console.error(err);
          this.menus = [];
        }
      });
  }

  filtrarMenusPrincipales(data: any[]) {
    this.menus = data.filter((m: any) =>
      m.menupadre === null || m.menupadre === '' ||
      m.menupadre === 0 || m.menupadre === '0'
    );
    this.cdr.detectChanges();
  }

  abrirMenu(menu: any) {
    this.router.navigate(['/modulo', this.idModulo, 'menu', menu.id_menu]);
  }

  abrirPrograma(programa: any) {
    this.router.navigate(['/programa', programa.sigla]);
  }
}