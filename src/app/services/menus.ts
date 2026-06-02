import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MenusService {

  private apiUrl = 'http://localhost:3000/api/menus';

  constructor(private http: HttpClient) {}

  obtenerMenusPorModulo(idModulo: number) {
    return this.http.get(`${this.apiUrl}/${idModulo}`);
  }

  obtenerTodosMenus() {
    return this.http.get(`${this.apiUrl}/2`);
  }

}