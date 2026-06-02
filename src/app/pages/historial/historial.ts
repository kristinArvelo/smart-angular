import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar, Topbar, DatePipe],
  templateUrl: './historial.html',
  styleUrl: './historial.css',
})
export class Historial implements OnInit {

  historial: any[] = [];
  historialFiltrado: any[] = [];
  busqueda = '';
  filtroActivo = 'HOY';

  filtros = [
    { valor: 'HOY', label: 'Hoy' },
    { valor: 'SEMANA', label: 'Esta semana' },
    { valor: 'MES', label: 'Este mes' },
    { valor: 'TODO', label: 'Todo' },
  ];

  private apiUrl = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const usuario = JSON.parse(localStorage.getItem('usuarioActivo') || '{}');
    if (usuario.tipo !== 'A') {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.cargarHistorial();
  }

  cargarHistorial() {
    this.http.get(`${this.apiUrl}/api/historial`).subscribe({
      next: (data: any) => {
        this.historial = data;
        this.filtrar();
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  cambiarFiltro(valor: string) {
    this.filtroActivo = valor;
    this.filtrar();
  }

  filtrar() {
    const texto = this.busqueda.toLowerCase().trim();
    const ahora = new Date();

    this.historialFiltrado = this.historial.filter(r => {
      const fecha = new Date(r.fecha_hora);

      let coincideFecha = true;
      if (this.filtroActivo === 'HOY') {
        coincideFecha = fecha.toDateString() === ahora.toDateString();
      } else if (this.filtroActivo === 'SEMANA') {
        const hace7 = new Date(ahora); hace7.setDate(ahora.getDate() - 7);
        coincideFecha = fecha >= hace7;
      } else if (this.filtroActivo === 'MES') {
        coincideFecha = fecha.getMonth() === ahora.getMonth() &&
                        fecha.getFullYear() === ahora.getFullYear();
      }

      const coincideTexto = !texto ||
        (r.usuario || '').toLowerCase().includes(texto) ||
        (r.usuario_login || '').toLowerCase().includes(texto) ||
        (r.programa || '').toLowerCase().includes(texto) ||
        (r.sigla || '').toLowerCase().includes(texto);

      return coincideFecha && coincideTexto;
    });
  }

  get totalHoy(): number {
    const hoy = new Date().toDateString();
    return this.historial.filter(r => new Date(r.fecha_hora).toDateString() === hoy).length;
  }

  get usuariosUnicos(): number {
    return new Set(this.historialFiltrado.map(r => r.id_usuario)).size;
  }

  get programasUnicos(): number {
    return new Set(this.historialFiltrado.filter(r => r.sigla).map(r => r.sigla)).size;
  }

  exportar() {
    const headers = ['Fecha', 'Usuario', 'Login', 'Programa', 'Accion', 'Observacion'];
    const rows = this.historialFiltrado.map(r => [
      new Date(r.fecha_hora).toLocaleString(),
      r.usuario || '',
      r.usuario_login || '',
      r.sigla || '',
      r.accion || '',
      r.observacion || ''
    ]);

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historial_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}