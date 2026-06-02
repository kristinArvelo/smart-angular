import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';
import { ModulosService } from '../../services/modulos';
import { FavoritosService } from '../../services/favoritos';
import { Favorito } from '../../components/favorito/favorito';
@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    Sidebar,
    Topbar,
    Favorito
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  modulos: any[] = [];
  recientes: any[] = [];
  favoritos: any[] = [];

  constructor(
    private modulosService: ModulosService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private favoritosService: FavoritosService
  ) {}

 ngOnInit(): void {
  this.cargarModulos();
  this.cargarRecientes();
  this.cargarFavoritos();

  setInterval(() => {
    this.cargarRecientes();
    this.cargarFavoritos();
  }, 1000);
}

  cargarModulos() {
    this.modulosService.obtenerModulos()
      .subscribe({
        next: (data: any) => {
          console.log('MODULOS:', data);
          this.modulos = data;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('ERROR:', err.status, err.error);
        }
      });
  }

  cargarRecientes() {
    this.recientes = JSON.parse(
      localStorage.getItem('recientes') || '[]'
    );

    console.log('RECIENTES:', this.recientes);
  }

 abrirModulo(modulo: any) {
  const ruta = `/modulo/${modulo.id_modulo}`;

  const reciente = {
    nombre: modulo.nombre,
    ruta: ruta,
    fecha: new Date().toISOString()
  };

  const recientes = JSON.parse(
    localStorage.getItem('recientes') || '[]'
  );

  const filtrados = recientes.filter(
    (item: any) => item.ruta !== ruta
  );

  filtrados.unshift(reciente);

  localStorage.setItem(
    'recientes',
    JSON.stringify(filtrados.slice(0, 10))
  );

  this.router.navigate([ruta]);
}

toggleFavoritoModulo(modulo: any) {

  const ruta =
    `/modulo/${modulo.id_modulo}`;

  this.favoritosService.toggleFavorito(
    modulo.nombre,
    ruta
  );

  this.cargarFavoritos();

}
 abrirReciente(item: any) {
  this.router.navigateByUrl(item.ruta);
}
cargarFavoritos() {
  this.favoritos = this.favoritosService.obtenerFavoritos();
  console.log('FAVORITOS DASHBOARD:', this.favoritos);
  this.cdr.detectChanges();
}
}