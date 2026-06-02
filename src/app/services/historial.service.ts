import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class HistorialService {

  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  registrarVisita(id_programa: number | null, sigla: string) {
    const usuario = JSON.parse(localStorage.getItem('usuarioActivo') || '{}');
    if (!usuario.id_usuario) return;

    this.http.post(`${this.apiUrl}/api/historial`, {
      id_usuario: usuario.id_usuario,
      id_programa: id_programa,
      accion: 'VISITA',
      observacion: `Acceso al programa ${sigla}`
    }).subscribe({ error: (err) => console.error(err) });
  }
}