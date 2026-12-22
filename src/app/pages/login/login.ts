import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { mensajeDeError } from '../../core/errores';
import { Sesion } from '../../core/sesion';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  /** Viene de la URL (?sesion=caducada) cuando el token caducó. */
  readonly motivo = input<string | undefined>(undefined, { alias: 'sesion' });

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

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

    this.sesion.iniciarSesion(email, password).subscribe({
      next: () => void this.router.navigate(['/tareas']),
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error));
        this.enviando.set(false);
      },
    });
  }
}
