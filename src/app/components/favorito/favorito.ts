import {
  Component,
  Input,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { FavoritosService } from '../../services/favoritos';

@Component({
  selector: 'app-favorito',
  standalone: true,

  imports: [
    CommonModule
  ],

  templateUrl: './favorito.html',
  styleUrl: './favorito.css',
})

export class Favorito implements OnInit {

  @Input() nombre = '';
  @Input() ruta = '';

  esFavorito = false;

  constructor(
    private favoritosService: FavoritosService
  ) {}

  ngOnInit(): void {

    this.esFavorito =
      this.favoritosService.esFavorito(
        this.ruta
      );

  }

  toggleFavorito(event: Event) {

    event.stopPropagation();

    this.esFavorito =
      this.favoritosService.toggleFavorito(
        this.nombre,
        this.ruta
      );

  }

}