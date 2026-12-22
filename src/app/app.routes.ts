import { Routes } from '@angular/router';

import { soloConSesion, soloSinSesion } from './core/guards';

/**
 * Cada ruta se carga solo cuando se visita (loadComponent),
 * así la primera carga de la web es más ligera.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tareas' },
  {
    path: 'login',
    title: 'Iniciar sesión · Tareas',
    canActivate: [soloSinSesion],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    title: 'Crear cuenta · Tareas',
    canActivate: [soloSinSesion],
    loadComponent: () => import('./pages/registro/registro').then((m) => m.Registro),
  },
  {
    path: 'tareas',
    title: 'Mis tareas',
    canActivate: [soloConSesion],
    loadComponent: () => import('./pages/tareas/tareas').then((m) => m.Tareas),
  },
  { path: '**', redirectTo: 'tareas' },
];
