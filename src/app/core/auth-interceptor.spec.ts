import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../environments/environment';
import { authInterceptor } from './auth-interceptor';
import { Sesion } from './sesion';

const API = environment.apiUrl;

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let cliente: HttpClient;
  let router: Router;

  function configurar(token: string | null): void {
    localStorage.clear();
    if (token) {
      localStorage.setItem('api-tareas.token', token);
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    cliente = TestBed.inject(HttpClient);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  }

  afterEach(() => http.verify());

  it('añade el token a las peticiones a nuestra API', () => {
    configurar('abc');
    cliente.get(`${API}/tareas`).subscribe();
    expect(http.expectOne(`${API}/tareas`).request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('no envía el token a otras webs', () => {
    configurar('abc');
    cliente.get('https://otra-web.example/datos').subscribe();
    expect(
      http.expectOne('https://otra-web.example/datos').request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('no añade cabecera si no hay sesión', () => {
    configurar(null);
    cliente.get(`${API}/tareas`).subscribe({ error: () => undefined });
    expect(http.expectOne(`${API}/tareas`).request.headers.has('Authorization')).toBe(false);
  });

  it('cierra la sesión si la API responde 401 (token caducado)', () => {
    configurar('caducado');
    cliente.get(`${API}/tareas`).subscribe({ error: () => undefined });

    http
      .expectOne(`${API}/tareas`)
      .flush({ detail: 'Token inválido' }, { status: 401, statusText: '' });

    expect(TestBed.inject(Sesion).estaAutenticado()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { sesion: 'caducada' },
    });
  });

  it('un 401 en el login (contraseña incorrecta) no se trata como sesión caducada', () => {
    configurar('abc');
    cliente.post(`${API}/auth/token`, {}).subscribe({ error: () => undefined });

    http.expectOne(`${API}/auth/token`).flush({}, { status: 401, statusText: '' });

    expect(router.navigate).not.toHaveBeenCalled();
  });
});
