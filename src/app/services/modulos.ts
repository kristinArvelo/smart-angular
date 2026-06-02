import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ModulosService {

  private apiUrl = 'http://localhost:3000/modulos';

  constructor(private http: HttpClient) {}

  obtenerModulos() {
    return this.http.get(this.apiUrl);
  }

}