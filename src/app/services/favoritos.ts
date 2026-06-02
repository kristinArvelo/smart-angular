import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritosService {

  private getKey(): string {
    const usuario = localStorage.getItem('usuarioActivo');
    if (usuario) {
      const parsed = JSON.parse(usuario);
      return `favoritos_${parsed.id_usuario}`;
    }
    return 'favoritos_guest';
  }

  obtenerFavoritos() {
    return JSON.parse(
      localStorage.getItem(this.getKey()) || '[]'
    );
  }

  esFavorito(ruta: string) {
    return this.obtenerFavoritos().some(
      (f: any) => f.ruta === ruta
    );
  }

  toggleFavorito(nombre: string, ruta: string) {
    const favoritos = this.obtenerFavoritos();
    const existe = favoritos.some((f: any) => f.ruta === ruta);

    if (existe) {
      const nuevos = favoritos.filter((f: any) => f.ruta !== ruta);
      localStorage.setItem(this.getKey(), JSON.stringify(nuevos));
      return false;
    }

    favoritos.unshift({ nombre, ruta });
    localStorage.setItem(this.getKey(), JSON.stringify(favoritos));
    return true;
  }

}