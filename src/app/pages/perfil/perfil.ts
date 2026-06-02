import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { Sidebar } from '../../components/sidebar/sidebar';
import { Topbar } from '../../components/topbar/topbar';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar, Topbar],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {

  usuarioActivo: any = null;
  imagenPreview: string = '';
  inicial = 'U';
  mostrarClave = false;
  guardando = false;
  errorMsg = '';
  successMsg = '';

  form = {
    nombre: '',
    correo: '',
    usuario_login: '',
    nuevaClave: '',
    confirmarClave: ''
  };

  private apiUrl = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const usuario = localStorage.getItem('usuarioActivo');
    if (!usuario) {
      this.router.navigate(['/']);
      return;
    }

    this.usuarioActivo = JSON.parse(usuario);
    this.cargarPerfil();
  }

  cargarPerfil() {
    this.http.get(`${this.apiUrl}/api/perfil/${this.usuarioActivo.id_usuario}`)
      .subscribe({
        next: (data: any) => {
          this.form.nombre = data.nombre || '';
          this.form.correo = data.correo || '';
          this.form.usuario_login = data.usuario_login || '';
          this.imagenPreview = data.imagen || '';
          this.inicial = data.nombre?.charAt(0).toUpperCase() || 'U';
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    // Validar tamaño (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      this.errorMsg = 'La imagen no puede superar 2MB.';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      // Redimensionar imagen antes de guardar
      this.redimensionarImagen(e.target.result, 200, 200).then(base64 => {
        this.imagenPreview = base64;
        this.errorMsg = '';
        this.cdr.detectChanges();
      });
    };
    reader.readAsDataURL(file);
  }

  redimensionarImagen(base64: string, maxW: number, maxH: number): Promise<string> {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;

        if (w > maxW) { h = h * maxW / w; w = maxW; }
        if (h > maxH) { w = w * maxH / h; h = maxH; }

        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = base64;
    });
  }

  quitarFoto() {
    this.imagenPreview = '';
  }

  guardar() {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.form.nombre || !this.form.correo) {
      this.errorMsg = 'Nombre y correo son obligatorios.';
      return;
    }

    if (this.form.nuevaClave && this.form.nuevaClave !== this.form.confirmarClave) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      return;
    }

    this.guardando = true;

    const body: any = {
      nombre: this.form.nombre,
      correo: this.form.correo,
      imagen: this.imagenPreview
    };

    if (this.form.nuevaClave) {
      body.clave_hash = this.form.nuevaClave;
    }

    this.http.put(`${this.apiUrl}/api/perfil/${this.usuarioActivo.id_usuario}`, body)
      .subscribe({
        next: () => {
          this.guardando = false;
          this.successMsg = 'Perfil actualizado correctamente.';
          this.form.nuevaClave = '';
          this.form.confirmarClave = '';

          // Actualizar localStorage
          this.usuarioActivo.nombre = this.form.nombre;
          this.usuarioActivo.imagen = this.imagenPreview;
          localStorage.setItem('usuarioActivo', JSON.stringify(this.usuarioActivo));

          this.cdr.detectChanges();

          setTimeout(() => {
            this.successMsg = '';
            this.cdr.detectChanges();
          }, 3000);
        },
        error: (err) => {
          this.guardando = false;
          this.errorMsg = 'Error al guardar. Intenta de nuevo.';
          console.error(err);
          this.cdr.detectChanges();
        }
      });
  }
}