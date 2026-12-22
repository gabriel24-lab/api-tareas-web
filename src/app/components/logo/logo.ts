import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marca de la app: un tick a bolígrafo dentro de un cuadrado, y el nombre. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <svg class="size-8" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" class="fill-boli" />
      <path
        d="M9 16.5l4.5 4.5L23 11.5"
        fill="none"
        stroke="#fff"
        stroke-width="3.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span class="font-display text-xl font-bold tracking-tight">Tareas</span>
  `,
})
export class Logo {}
