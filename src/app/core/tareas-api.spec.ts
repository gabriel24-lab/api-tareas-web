import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { TareasApi } from './tareas-api';

const URL = `${environment.apiUrl}/tareas`;

describe('TareasApi', () => {
  let api: TareasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TareasApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listar envía la paginación y omite los filtros vacíos', () => {
    api.listar({ buscar: '   ', estado: 'todas', limit: 11, offset: 20 }).subscribe();

    const peticion = http.expectOne((p) => p.url === URL);
    expect(peticion.request.params.get('limit')).toBe('11');
    expect(peticion.request.params.get('offset')).toBe('20');
    expect(peticion.request.params.has('buscar')).toBe(false);
    expect(peticion.request.params.has('completada')).toBe(false);
    peticion.flush([]);
  });

  it('listar convierte el filtro de estado en ?completada= y recorta la búsqueda', () => {
    api.listar({ buscar: ' pan ', estado: 'pendientes', limit: 10, offset: 0 }).subscribe();

    const peticion = http.expectOne((p) => p.url === URL);
    expect(peticion.request.params.get('buscar')).toBe('pan');
    expect(peticion.request.params.get('completada')).toBe('false');
    peticion.flush([]);
  });

  it('cada operación usa el método y la ruta correctos', () => {
    const datos = { titulo: 'Pan', descripcion: null };

    api.crear(datos).subscribe();
    api.actualizar(3, datos).subscribe();
    api.cambiarEstado(3, true).subscribe();
    api.eliminar(3).subscribe();

    const crear = http.expectOne({ method: 'POST', url: URL });
    expect(crear.request.body).toEqual(datos);
    crear.flush({});

    http.expectOne({ method: 'PUT', url: `${URL}/3` }).flush({});

    const estado = http.expectOne({ method: 'PATCH', url: `${URL}/3/estado` });
    expect(estado.request.body).toEqual({ completada: true });
    estado.flush({});

    http.expectOne({ method: 'DELETE', url: `${URL}/3` }).flush(null);
  });
});
