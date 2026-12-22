import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of } from 'rxjs';

import { partirPorCoincidencias } from '../../components/resaltado/resaltado';
import { Tarea } from '../../core/modelos';
import { Sesion } from '../../core/sesion';
import { TareasApi } from '../../core/tareas-api';
import { Tareas } from './tareas';

function tarea(id: number, titulo: string): Tarea {
  return {
    id,
    titulo,
    descripcion: null,
    completada: false,
    fecha_creacion: '2026-12-22T10:00:00Z',
  };
}

/**
 * Prueba de componente: se sustituye TareasApi por un objeto falso
 * para comprobar qué muestra la pantalla sin necesitar la API real.
 */
describe('Página de tareas', () => {
  let apiFalsa: { listar: ReturnType<typeof vi.fn> };

  async function mostrar(tareas: Tarea[]): Promise<HTMLElement> {
    apiFalsa = { listar: vi.fn().mockReturnValue(of(tareas)) };

    TestBed.configureTestingModule({
      imports: [Tareas],
      providers: [
        provideRouter([]),
        { provide: TareasApi, useValue: apiFalsa },
        {
          provide: Sesion,
          useValue: {
            usuario: () => ({ id: 1, email: 'ana@example.com', fecha_creacion: '' }),
            cerrarSesion: vi.fn(),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(Tareas);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra las tareas que devuelve la API y el email del usuario', async () => {
    const pagina = await mostrar([tarea(1, 'Comprar pan'), tarea(2, 'Pagar la luz')]);

    const titulos = Array.from(pagina.querySelectorAll('app-tarea-item p.font-medium')).map((p) =>
      p.textContent?.trim(),
    );
    expect(titulos).toEqual(['Comprar pan', 'Pagar la luz']);
    expect(pagina.textContent).toContain('ana@example.com');
  });

  it('pide una tarea de más para saber si hay página siguiente', async () => {
    await mostrar([]);
    expect(apiFalsa.listar).toHaveBeenCalledWith({
      buscar: '',
      estado: 'todas',
      limit: 11,
      offset: 0,
    });
  });

  it('muestra un mensaje cuando no hay tareas y no la paginación', async () => {
    const pagina = await mostrar([]);
    expect(pagina.textContent).toContain('Tu lista está vacía');
    expect(pagina.querySelector('nav[aria-label="Paginación"]')).toBeNull();
  });

  it('con 11 resultados muestra 10 y activa "Siguiente"', async () => {
    const once = Array.from({ length: 11 }, (_, i) => tarea(i + 1, `Tarea ${i + 1}`));
    const pagina = await mostrar(once);

    expect(pagina.querySelectorAll('app-tarea-item').length).toBe(10);
    const siguiente = Array.from(pagina.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Siguiente'),
    );
    expect(siguiente?.disabled).toBe(false);
  });

  it('marcar una tarea la actualiza al instante, antes de que responda la API', async () => {
    const pagina = await mostrar([tarea(1, 'Comprar pan')]);
    // La API "tarda": cambiarEstado devuelve un observable que nunca emite.
    const apiConEstado = TestBed.inject(TareasApi) as unknown as {
      cambiarEstado: ReturnType<typeof vi.fn>;
    };
    apiConEstado.cambiarEstado = vi.fn().mockReturnValue(new Subject());

    pagina.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await TestBed.inject(ApplicationRef).whenStable();

    expect(pagina.querySelector('.tachable')?.classList).toContain('tachado');
    expect(apiConEstado.cambiarEstado).toHaveBeenCalledWith(1, true);
  });

  it('una tarea nueva sale arriba y, con la página llena, activa "Siguiente"', async () => {
    const diez = Array.from({ length: 10 }, (_, i) => tarea(10 - i, `Tarea ${10 - i}`));
    const pagina = await mostrar(diez);
    const api = TestBed.inject(TareasApi) as unknown as { crear: ReturnType<typeof vi.fn> };
    api.crear = vi.fn().mockReturnValue(of(tarea(11, 'Tarea nueva')));

    const titulo = pagina.querySelector<HTMLInputElement>('input[placeholder="Añade una tarea…"]')!;
    titulo.value = 'Tarea nueva';
    titulo.dispatchEvent(new Event('input'));
    titulo.form!.requestSubmit();
    await TestBed.inject(ApplicationRef).whenStable();

    const items = pagina.querySelectorAll('app-tarea-item');
    expect(items.length).toBe(10);
    expect(items[0].textContent).toContain('Tarea nueva');
    expect(items[9].textContent).toContain('Tarea 2'); // la Tarea 1 pasa a la página 2
    const siguiente = Array.from(pagina.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Siguiente'),
    );
    expect(siguiente?.disabled).toBe(false);
  });
});

describe('partirPorCoincidencias', () => {
  it('separa las coincidencias sin distinguir mayúsculas', () => {
    expect(partirPorCoincidencias('Comprar PAN y pan rallado', 'pan')).toEqual([
      { texto: 'Comprar ', coincide: false },
      { texto: 'PAN', coincide: true },
      { texto: ' y ', coincide: false },
      { texto: 'pan', coincide: true },
      { texto: ' rallado', coincide: false },
    ]);
  });

  it('trata los símbolos de la búsqueda como texto normal', () => {
    expect(partirPorCoincidencias('¿Cuánto es 2+2?', '2+2')).toEqual([
      { texto: '¿Cuánto es ', coincide: false },
      { texto: '2+2', coincide: true },
      { texto: '?', coincide: false },
    ]);
  });
});
