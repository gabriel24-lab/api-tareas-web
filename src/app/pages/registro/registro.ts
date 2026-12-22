import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import { MarcoAcceso } from '../../components/marco-acceso/marco-acceso';
import { mensajeDeError } from '../../core/errores';
import { Sesion } from '../../core/sesion';

/** Validador del formulario completo: las dos contraseñas deben coincidir. */
function passwordsIguales(grupo: AbstractControl): ValidationErrors | null {
  const password = grupo.get('password')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return password === confirmar ? null : { passwordsDistintas: true };
}

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, MarcoAcceso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './registro.html',
})
export class Registro {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  /** Muestra las dos contraseñas en claro. */
  readonly verPassword = signal(false);

  // Las mismas reglas que valida la API (UsuarioCrear en schemas.py),
  // para avisar antes de enviar. La API vuelve a validarlas igualmente.
  readonly formulario = inject(FormBuilder).nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
      confirmar: ['', [Validators.required]],
    },
    { validators: passwordsIguales },
  );

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { email, password } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.error.set(null);

    // Crea la cuenta y, si va bien, inicia sesión directamente.
    this.sesion
      .registrar(email, password)
      .pipe(switchMap(() => this.sesion.iniciarSesion(email, password)))
      .subscribe({
        next: () => void this.router.navigate(['/tareas']),
        error: (error: unknown) => {
          this.error.set(mensajeDeError(error));
          this.enviando.set(false);
        },
      });
  }
}
