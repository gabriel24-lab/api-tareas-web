import { HttpErrorResponse } from '@angular/common/http';

import { mensajeDeError } from './errores';

describe('mensajeDeError', () => {
  it('avisa si la API no está arrancada (status 0)', () => {
    const error = new HttpErrorResponse({ status: 0 });
    expect(mensajeDeError(error)).toContain('No se pudo conectar con la API');
  });

  it('usa el "detail" de texto que envía FastAPI', () => {
    const error = new HttpErrorResponse({
      status: 404,
      error: { detail: 'No existe ninguna tarea con id 7' },
    });
    expect(mensajeDeError(error)).toBe('No existe ninguna tarea con id 7');
  });

  it('resume los errores de validación (422) con el campo y el mensaje', () => {
    const error = new HttpErrorResponse({
      status: 422,
      error: {
        detail: [
          { loc: ['body', 'titulo'], msg: 'String should have at least 1 character' },
          { loc: ['body', 'descripcion'], msg: 'String too long' },
        ],
      },
    });
    expect(mensajeDeError(error)).toBe(
      'titulo: String should have at least 1 character · descripcion: String too long',
    );
  });

  it('da un mensaje genérico si la respuesta no tiene "detail"', () => {
    const error = new HttpErrorResponse({ status: 500, error: 'Internal Server Error' });
    expect(mensajeDeError(error)).toBe('Error 500 al hablar con la API.');
  });

  it('da un mensaje genérico para errores que no son HTTP', () => {
    expect(mensajeDeError(new Error('fallo'))).toBe('Ha ocurrido un error inesperado.');
  });
});
