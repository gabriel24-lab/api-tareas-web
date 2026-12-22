import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Sesion } from '../../core/sesion';
import { Registro } from './registro';

describe('Página de registro', () => {
  let sesionFalsa: { registrar: ReturnType<typeof vi.fn>; iniciarSesion: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    sesionFalsa = { registrar: vi.fn(), iniciarSesion: vi.fn() };
    TestBed.configureTestingModule({
      imports: [Registro],
      providers: [provideRouter([]), { provide: Sesion, useValue: sesionFalsa }],
    });
  });

  it('no envía nada si las contraseñas no coinciden', () => {
    const componente = TestBed.createComponent(Registro).componentInstance;
    componente.formulario.setValue({
      email: 'ana@example.com',
      password: 'contraseña-larga',
      confirmar: 'otra-distinta',
    });

    componente.enviar();

    expect(componente.formulario.hasError('passwordsDistintas')).toBe(true);
    expect(sesionFalsa.registrar).not.toHaveBeenCalled();
  });

  it('exige al menos 8 caracteres, como la API', () => {
    const componente = TestBed.createComponent(Registro).componentInstance;
    componente.formulario.setValue({
      email: 'ana@example.com',
      password: 'corta',
      confirmar: 'corta',
    });

    componente.enviar();

    expect(componente.formulario.controls.password.hasError('minlength')).toBe(true);
    expect(sesionFalsa.registrar).not.toHaveBeenCalled();
  });
});
