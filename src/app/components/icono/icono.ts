import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type NombreIcono =
  'buscar' | 'editar' | 'eliminar' | 'salir' | 'anterior' | 'siguiente' | 'mas' | 'cerrar';

/**
 * Iconos en SVG escritos directamente en el HTML: no hay que descargar
 * ninguna imagen ni librería de iconos. Heredan el color del texto (currentColor).
 * Son decorativos (aria-hidden): el botón que los contiene lleva su propia etiqueta.
 */
@Component({
  selector: 'app-icono',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      [attr.width]="tamano()"
      [attr.height]="tamano()"
    >
      @switch (nombre()) {
        @case ('buscar') {
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        }
        @case ('editar') {
          <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
          <path d="m13.5 6.5 4 4" />
        }
        @case ('eliminar') {
          <path d="M4 7h16M10 11v6M14 11v6" />
          <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        }
        @case ('salir') {
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 17l-5-5 5-5M5 12h11" />
        }
        @case ('anterior') {
          <path d="m15 18-6-6 6-6" />
        }
        @case ('siguiente') {
          <path d="m9 18 6-6-6-6" />
        }
        @case ('mas') {
          <path d="M12 5v14M5 12h14" />
        }
        @case ('cerrar') {
          <path d="M6 6l12 12M18 6 6 18" />
        }
      }
    </svg>
  `,
})
export class Icono {
  readonly nombre = input.required<NombreIcono>();
  readonly tamano = input(20);
}
