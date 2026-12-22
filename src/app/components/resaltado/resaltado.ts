import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface Trozo {
  texto: string;
  coincide: boolean;
}

/** Parte un texto en trozos, marcando los que coinciden con la búsqueda (sin distinguir mayúsculas). */
export function partirPorCoincidencias(texto: string, busqueda: string): Trozo[] {
  const termino = busqueda.trim();
  if (!termino) {
    return [{ texto, coincide: false }];
  }

  // Escapa los caracteres especiales para buscar el texto tal cual.
  const escapado = termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return texto
    .split(new RegExp(`(${escapado})`, 'gi'))
    .filter((trozo) => trozo !== '')
    .map((trozo) => ({ texto: trozo, coincide: trozo.toLowerCase() === termino.toLowerCase() }));
}

/**
 * Muestra un texto con las coincidencias de la búsqueda pasadas por "subrayador".
 * No usa innerHTML: Angular escapa el texto, así que es seguro con cualquier contenido.
 * La plantilla está en una sola línea para no añadir espacios entre los trozos
 * ("prettier-ignore" evita que el formateador la parta en varias líneas).
 */
@Component({
  selector: 'app-resaltado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // prettier-ignore
  template: `@for (trozo of trozos(); track $index) {@if (trozo.coincide) {<mark class="resaltado">{{ trozo.texto }}</mark>} @else {{{ trozo.texto }}}}`,
})
export class Resaltado {
  readonly texto = input.required<string>();
  readonly busqueda = input('');

  readonly trozos = computed(() => partirPorCoincidencias(this.texto(), this.busqueda()));
}
