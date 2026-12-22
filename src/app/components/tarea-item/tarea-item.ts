import { DatePipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';

import { Tarea, TareaEntrada } from '../../core/modelos';
import { TareaFormulario } from '../tarea-formulario/tarea-formulario';

/**
 * Una tarea de la lista. No llama a la API: avisa al padre con outputs
 * (cambiarEstado, actualizar, eliminar) y el padre decide qué hacer.
 */
@Component({
  selector: 'app-tarea-item',
  imports: [DatePipe, TareaFormulario],
  // El propio <app-tarea-item> es el elemento de la lista (dentro de un <ul>).
  // "block" hace que respete el espacio entre tarjetas (por defecto es inline).
  host: { class: 'block', role: 'listitem' },
  templateUrl: './tarea-item.html',
})
export class TareaItem {
  readonly tarea = input.required<Tarea>();
  readonly ocupado = input(false);

  readonly cambiarEstado = output<boolean>();
  readonly actualizar = output<TareaEntrada>();
  readonly eliminar = output<void>();

  readonly editando = signal(false);
  readonly confirmandoBorrado = signal(false);

  guardarCambios(datos: TareaEntrada): void {
    this.actualizar.emit(datos);
    this.editando.set(false);
  }
}
