import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Modulo } from './pages/modulo/modulo';
import { Menu } from './pages/menu/menu';
import { Programa } from './pages/programa/programa';
import { Seguridad } from './pages/seguridad/seguridad';
import { Perfil } from './pages/perfil/perfil';
import { Historial } from './pages/historial/historial';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'dashboard', component: Dashboard },
  { path: 'modulo/5', redirectTo: 'seguridad', pathMatch: 'full' },
  { path: 'modulo/:id', component: Modulo },
  { path: 'modulo/:idModulo/menu/:idMenu', component: Menu },
  { path: 'programa/:codigo', component: Programa },
  { path: 'seguridad', component: Seguridad },
  { path: 'perfil', component: Perfil },
  { path: 'historial', component: Historial }
];