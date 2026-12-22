import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../environments/environment';
import { authInterceptor } from './auth-interceptor';
import { Sesion } from './sesion';

const API = environment.apiUrl;
const USUARIO = { id: 1, email: 'ana@example.com', fecha_creacion: '2026-12-22T10:00:00Z' };

/**
 * HttpTestingController sustituye a la API real: comprobamos qué petición
 * se hizo y le damos nosotros la respuesta con flush().
 */
describe('Sesion', () => {
  let http: HttpTestingController;
  let router: Router;

  function crearSesion(): Sesion {
    return TestBed.inject(Sesion);
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify()); // falla si quedó alguna petición sin responder

  it('empieza sin sesión si no hay token guardado', () => {
    expect(crearSesion().estaAutenticado()).toBe(false);
  });

  it('recupera el token guardado al recargar la página', () => {
    localStorage.setItem('api-tareas.token', 'token-guardado');
    expect(crearSesion().estaAutenticado()).toBe(true);
  });

  it('inicia sesión con un formulario, guarda el token y carga el usuario', () => {
    const sesion = crearSesion();
    let usuarioRecibido: unknown;

    sesion.iniciarSesion('ana@example.com', 'secreto123').subscribe((u) => (usuarioRecibido = u));

    const login = http.expectOne(`${API}/auth/token`);
    expect(login.request.method).toBe('POST');
    expect(login.request.body.toString()).toBe('username=ana@example.com&password=secreto123');
    login.flush({ access_token: 'abc', token_type: 'bearer' });

    const me = http.expectOne(`${API}/usuarios/me`);
    expect(me.request.headers.get('Authorization')).toBe('Bearer abc');
    me.flush(USUARIO);

    expect(sesion.token()).toBe('abc');
    expect(localStorage.getItem('api-tareas.token')).toBe('abc');
    expect(sesion.usuario()).toEqual(USUARIO);
    expect(usuarioRecibido).toEqual(USUARIO);
  });

  it('cerrar sesión borra el token y lleva al login', () => {
    localStorage.setItem('api-tareas.token', 'abc');
    const sesion = crearSesion();

    sesion.cerrarSesion();

    expect(sesion.estaAutenticado()).toBe(false);
    expect(localStorage.getItem('api-tareas.token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: {} });
  });
});
