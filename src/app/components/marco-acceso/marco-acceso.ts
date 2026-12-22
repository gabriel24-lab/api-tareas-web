import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Logo } from '../logo/logo';

/**
 * Estructura común del login y del registro.
 * - Escritorio: a la izquierda, qué es la app (con una lista de ejemplo que se
 *   marca y se tacha sola una vez); a la derecha, el formulario.
 * - Móvil y tablet: solo el logo y el formulario, sin nada que haga scroll de más.
 * El formulario llega desde la página con <ng-content>.
 */
@Component({
  selector: 'app-marco-acceso',
  imports: [Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './marco-acceso.html',
  styles: `
    /* La única animación automática de la web: la primera tarea de ejemplo
       se marca y se tacha al cargar la página. */
    .demo-hecha .bola {
      animation: rellenar 0.2s ease-out 0.9s both;
    }
    .demo-hecha path {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: trazo 0.3s ease-out 1.05s forwards;
    }
    .demo-hecha .texto {
      background-image: linear-gradient(currentColor, currentColor);
      background-repeat: no-repeat;
      background-position: 0 58%;
      background-size: 0% 2px;
      animation: tachar 0.45s ease-out 1.3s forwards;
    }
    @keyframes rellenar {
      from {
        background-color: #fff;
        border-color: rgb(91 101 120 / 0.5);
      }
      to {
        background-color: #2546c4;
        border-color: #2546c4;
      }
    }
    @keyframes trazo {
      to {
        stroke-dashoffset: 0;
      }
    }
    @keyframes tachar {
      to {
        background-size: 100% 2px;
        color: #5b6578;
      }
    }
  `,
})
export class MarcoAcceso {
  readonly titulo = input.required<string>();
  readonly subtitulo = input.required<string>();
}
