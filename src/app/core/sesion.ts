import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, switchMap, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { Token, Usuario } from './modelos';

const CLAVE_TOKEN = 'api-tareas.token';

/** Motivo por el que se cerró la sesión; la pantalla de login lo muestra. */
export type MotivoCierre = 'manual' | 'caducada';

/**
 * Guarda quién ha iniciado sesión y su token.
 *
 * Usa "signals": valores que, al cambiar, actualizan automáticamente
 * la parte de la pantalla que los muestra.
 */
@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  /** El token se guarda en localStorage para no perder la sesión al recargar. */
  readonly token = signal<string | null>(localStorage.getItem(CLAVE_TOKEN));
  readonly usuario = signal<Usuario | null>(null);
  readonly estaAutenticado = computed(() => this.token() !== null);

  registrar(email: string, password: string): Observable<Usuario> {
    return this.http.post<Usuario>(`${environment.apiUrl}/usuarios`, { email, password });
  }

  /**
   * Inicia sesión y después carga los datos del usuario.
   * /auth/token espera un formulario (no JSON), como manda el estándar OAuth2.
   */
  iniciarSesion(email: string, password: string): Observable<Usuario> {
    const formulario = new HttpParams().set('username', email).set('password', password);

    return this.http.post<Token>(`${environment.apiUrl}/auth/token`, formulario).pipe(
      tap((respuesta) => this.guardarToken(respuesta.access_token)),
      switchMap(() => this.cargarUsuario()),
    );
  }

  cargarUsuario(): Observable<Usuario> {
    return this.http
      .get<Usuario>(`${environment.apiUrl}/usuarios/me`)
      .pipe(tap((usuario) => this.usuario.set(usuario)));
  }

  cerrarSesion(motivo: MotivoCierre = 'manual'): void {
    localStorage.removeItem(CLAVE_TOKEN);
    this.token.set(null);
    this.usuario.set(null);
    void this.router.navigate(['/login'], {
      queryParams: motivo === 'caducada' ? { sesion: 'caducada' } : {},
    });
  }

  private guardarToken(token: string): void {
    localStorage.setItem(CLAVE_TOKEN, token);
    this.token.set(token);
  }
}
