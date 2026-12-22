import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { Sesion } from './sesion';

/**
 * Se ejecuta en cada petición HTTP:
 * 1. Si hay sesión, añade la cabecera  Authorization: Bearer <token>.
 * 2. Si la API responde 401 (token caducado o inválido), cierra la sesión.
 */
export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(Sesion);
  const token = sesion.token();
  const esNuestraApi = peticion.url.startsWith(environment.apiUrl);

  // Solo se envía el token a nuestra API, nunca a otras webs.
  const peticionFinal =
    token && esNuestraApi
      ? peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : peticion;

  return siguiente(peticionFinal).pipe(
    catchError((error: unknown) => {
      // En /auth/token, un 401 significa "contraseña incorrecta", no "sesión caducada".
      const esLogin = peticion.url.endsWith('/auth/token');
      if (error instanceof HttpErrorResponse && error.status === 401 && token && !esLogin) {
        sesion.cerrarSesion('caducada');
      }
      return throwError(() => error);
    }),
  );
};
