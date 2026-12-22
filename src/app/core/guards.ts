import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Sesion } from './sesion';

/** Solo deja entrar si hay sesión; si no, lleva al login. */
export const soloConSesion: CanActivateFn = () => {
  const sesion = inject(Sesion);
  return sesion.estaAutenticado() || inject(Router).createUrlTree(['/login']);
};

/** Para login y registro: si ya hay sesión, lleva directamente a las tareas. */
export const soloSinSesion: CanActivateFn = () => {
  const sesion = inject(Sesion);
  return !sesion.estaAutenticado() || inject(Router).createUrlTree(['/tareas']);
};
