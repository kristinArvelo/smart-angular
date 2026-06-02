import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';
import { FavoritosService } from '../../services/favoritos';
import { HistorialService } from '../../services/historial.service';

@Component({
  selector: 'app-programa',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar, Topbar],
  templateUrl: './programa.html',
  styleUrl: './programa.css',
})
export class Programa implements OnInit {

  codigoPrograma = '';
  config: any = null;
  columnas: any[] = [];
  filtros: any[] = [];
  registros: any[] = [];
  registrosFiltrados: any[] = [];
  busqueda = '';
  filtroActivo: any = {};
  esFavorito = false;
  cargando = true;
  error = '';

  private apiUrl = 'http://localhost:3000';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private favoritosService: FavoritosService,
    private cdr: ChangeDetectorRef,
    private historialService: HistorialService // ← 2. inyectar
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.codigoPrograma = params.get('codigo') || '';
      this.cargarConfig();
    });
  }

  cargarConfig() {
    this.cargando = true;
    this.error = '';

    this.http.get(`${this.apiUrl}/api/programa/${this.codigoPrograma}/config`)
      .subscribe({
        next: (data: any) => {
          this.config = data;
          this.columnas = data.columnas || [];
          this.filtros = data.filtros || [];

          this.filtros.forEach((f: any) => {
            this.filtroActivo[f.campo] = f.opciones?.[0]?.valor || '';
          });

          this.cargando = false;
          this.guardarReciente();
          this.verificarFavorito();
          this.filtrar();

          // ← 3. registrar visita en historial
          this.historialService.registrarVisita(
            this.config?.id_programa || null,
            this.codigoPrograma
          );

          this.cdr.detectChanges();
        },
        error: (err) => {
          this.cargando = false;
          this.error = 'No se encontró configuración para este programa.';
          console.error(err);
          this.cdr.detectChanges();
        }
      });
  }

  guardarReciente() {
    const usuario = JSON.parse(localStorage.getItem('usuarioActivo') || '{}');
    const key = `recientes_${usuario.id_usuario || 'guest'}`;
    const reciente = {
      nombre: this.config?.nombre || this.codigoPrograma,
      ruta: `/programa/${this.codigoPrograma}`,
      fecha: new Date().toISOString()
    };
    const recientes = JSON.parse(localStorage.getItem(key) || '[]');
    const filtrados = recientes.filter((r: any) => r.ruta !== reciente.ruta);
    filtrados.unshift(reciente);
    localStorage.setItem(key, JSON.stringify(filtrados.slice(0, 10)));
  }

  verificarFavorito() {
    this.esFavorito = this.favoritosService.esFavorito(
      `/programa/${this.codigoPrograma}`
    );
  }

  toggleFavorito() {
    this.esFavorito = this.favoritosService.toggleFavorito(
      this.config?.nombre || this.codigoPrograma,
      `/programa/${this.codigoPrograma}`
    );
    this.cdr.detectChanges();
  }

  cambiarFiltro(campo: string, valor: string) {
    this.filtroActivo[campo] = valor;
    this.filtrar();
  }

  filtrar() {
    const texto = this.busqueda.toLowerCase().trim();

    this.registrosFiltrados = this.registros.filter(r => {
      const coincideTexto = !texto || this.columnas.some(col =>
        String(r[col.campo] || '').toLowerCase().includes(texto)
      );

      const coincideFiltros = this.filtros.every((f: any) => {
        const valorActivo = this.filtroActivo[f.campo];
        if (!valorActivo || valorActivo === 'TODOS') return true;
        return r[f.campo] === valorActivo;
      });

      return coincideTexto && coincideFiltros;
    });
  }

  getCellClass(col: any, valor: any): string {
    if (col.tipo === 'badge') return `badge-${String(valor).toLowerCase()}`;
    if (col.tipo === 'monto') return 'td-monto';
    return '';
  }

  onSelChange(registro: any) {
    console.log('Sel cambiado:', registro);
    this.filtrar();
  }
}