import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { MenusService } from '../../services/menus';
import { FavoritosService } from '../../services/favoritos';

@Component({
  standalone: true,
  selector: 'app-topbar',
  imports: [CommonModule, FormsModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css',
})
export class Topbar implements OnInit {

  busqueda = '';
  resultados: any[] = [];
  opciones: any[] = [];
  mostrarFavoritos = false;
  mostrarUserMenu = false;
  favoritos: any[] = [];
  rutaActual = '';
  nombrePaginaActual = '';
  usuarioActivo: any = null;
  inicialUsuario = 'U';
  darkMode = false;
  escuchando = false;

  readonly vozDisponible = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;

  private apiUrl = 'http://localhost:3000';

  constructor(
    private location: Location,
    private router: Router,
    private menusService: MenusService,
    private favoritosService: FavoritosService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.cargarUsuarioActivo();
    this.cargarOpciones();
    this.cargarFavoritos();
    this.actualizarPaginaActual();
    this.aplicarModoGuardado();

    window.addEventListener('storage', () => {
      this.cargarUsuarioActivo();
    });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.actualizarPaginaActual();
        this.cargarUsuarioActivo();
      });
  }

  toggleVoz() {
    if (!this.vozDisponible) return;

    if (this.escuchando) {
      this.escuchando = false;
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const texto = event.results[0][0].transcript;
      this.busqueda = texto;
      this.buscar();
      this.escuchando = false;

      // Si hay exactamente un resultado navega automáticamente
      setTimeout(() => {
        if (this.resultados.length === 1) {
          this.abrirResultado(this.resultados[0]);
        }
      }, 500);
    };

    recognition.onerror = (e: any) => {
      console.error('VOZ ERROR:', e.error);
      this.escuchando = false;
    };

    recognition.onend = () => {
      this.escuchando = false;
    };

    this.busqueda = '';
    recognition.start();
    this.escuchando = true;
  }

  aplicarModoGuardado() {
    const guardado = localStorage.getItem('darkMode');
    this.darkMode = guardado === 'true';
    document.body.classList.toggle('dark', this.darkMode);
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    document.body.classList.toggle('dark', this.darkMode);
    localStorage.setItem('darkMode', String(this.darkMode));
  }

  cargarUsuarioActivo() {
    const usuario = localStorage.getItem('usuarioActivo');
    if (usuario) {
      this.usuarioActivo = JSON.parse(usuario);
      this.inicialUsuario = this.usuarioActivo.nombre
        ? this.usuarioActivo.nombre.charAt(0).toUpperCase()
        : 'U';
    }
  }

  cargarOpciones() {
    this.menusService.obtenerTodosMenus().subscribe({
      next: (data: any) => {
        const menus = data.map((m: any) => ({
          id_menu: m.id_menu,
          nombre: m.nombre,
          ruta: m.programas
            ? `/programa/${m.programas}`
            : `/modulo/${m.id_modulo}/menu/${m.id_menu}`
        }));

        let modulos = [
          { id_menu: null, nombre: 'Finanzas', ruta: '/modulo/2' }
        ];

        if (this.usuarioActivo?.tipo === 'A') {
          modulos.push({ id_menu: null, nombre: 'Seguridad', ruta: '/seguridad' });
          this.opciones = [...modulos, ...menus];
          this.actualizarPaginaActual();
          return;
        }

        if (!this.usuarioActivo?.id_usuario) {
          this.opciones = [];
          return;
        }

        this.http.get(`${this.apiUrl}/api/permisos/${this.usuarioActivo.id_usuario}`)
          .subscribe({
            next: (permisos: any) => {
              const menusPermitidos = menus.filter((m: any) =>
                permisos.some((p: any) => Number(p.id_menu) === Number(m.id_menu))
              );
              this.opciones = [...modulos, ...menusPermitidos];
              this.actualizarPaginaActual();
            },
            error: (err) => {
              console.error(err);
              this.opciones = modulos;
            }
          });
      },
      error: (err) => console.error(err)
    });
  }

  actualizarPaginaActual() {
    this.rutaActual = this.router.url;
    const encontrada = this.opciones.find(o => o.ruta === this.rutaActual);
    this.nombrePaginaActual = encontrada
      ? encontrada.nombre
      : this.rutaActual.replace('/', '');
  }

  agregarPaginaActual() {
    const nombre = this.nombrePaginaActual || this.rutaActual;
    this.favoritosService.toggleFavorito(nombre, this.rutaActual);
    this.cargarFavoritos();
    alert('Favoritos actualizado');
  }

  cargarFavoritos() {
    this.favoritos = this.favoritosService.obtenerFavoritos();
  }

  togglePanelFavoritos() {
    this.cargarFavoritos();
    this.mostrarFavoritos = !this.mostrarFavoritos;
  }

  toggleUserMenu() {
    this.mostrarUserMenu = !this.mostrarUserMenu;
  }

  irAPerfil() {
    this.mostrarUserMenu = false;
    this.router.navigate(['/perfil']);
  }

  cerrarSesion(event: Event) {
    event.stopPropagation();
    localStorage.removeItem('usuarioActivo');
    this.router.navigate(['/']);
  }

  volver() {
    this.location.back();
  }

  normalizar(texto: string): string {
    return texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  buscar() {
    const texto = this.normalizar(this.busqueda.trim());

    if (!texto) {
      this.resultados = [];
      return;
    }

    this.resultados = this.opciones
      .filter(o => this.normalizar(o.nombre).includes(texto))
      .slice(0, 8);
  }

  abrirResultado(item: any) {
    this.router.navigateByUrl(item.ruta);
    this.resultados = [];
    this.busqueda = '';
  }

  abrirFavorito(item: any) {
    this.router.navigateByUrl(item.ruta);
    this.mostrarFavoritos = false;
  }

  quitarFavorito(item: any) {
    this.favoritosService.toggleFavorito(item.nombre, item.ruta);
    this.cargarFavoritos();
  }
}
