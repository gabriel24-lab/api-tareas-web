import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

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
    expect(pagina.textContent).toContain('Todavía no tienes tareas');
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
});
