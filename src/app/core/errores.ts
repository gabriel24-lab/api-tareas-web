import { HttpErrorResponse } from '@angular/common/http';

/** Un error de validación de FastAPI (respuesta 422). */
interface ErrorValidacion {
  loc: (string | number)[];
  msg: string;
}

/**
 * Convierte un error de la API en un mensaje que se puede mostrar al usuario.
 *
 * FastAPI responde con `{"detail": "texto"}` en los errores normales
 * y con `{"detail": [{loc, msg}, ...]}` en los de validación (422).
 */
export function mensajeDeError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ha ocurrido un error inesperado.';
  }

  if (error.status === 0) {
    return 'No se pudo conectar con la API. ¿Está arrancada en http://localhost:8000?';
  }

  const detalle: unknown = error.error?.detail;

  if (typeof detalle === 'string') {
    return detalle;
  }

  if (Array.isArray(detalle) && detalle.length > 0) {
    return (detalle as ErrorValidacion[])
      .map((e) => `${String(e.loc.at(-1))}: ${e.msg}`)
      .join(' · ');
  }

  return `Error ${error.status} al hablar con la API.`;
}
