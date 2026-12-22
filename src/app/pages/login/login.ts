import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MarcoAcceso } from '../../components/marco-acceso/marco-acceso';
import { mensajeDeError } from '../../core/errores';
import { Sesion } from '../../core/sesion';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MarcoAcceso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(Sesion);
  private readonly router = inject(Router);

  /** Viene de la URL (?sesion=caducada) cuando el token caducó. */
  readonly sesion = input<string>();

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  /** Muestra la contraseña en claro: evita errores al escribir en el móvil. */
  readonly verPassword = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched(); // muestra los mensajes de error
      return;
    }

    const { email, password } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.error.set(null);

    this.auth.iniciarSesion(email, password).subscribe({
      next: () => void this.router.navigate(['/tareas']),
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error));
        this.enviando.set(false);
      },
    });
  }
}
