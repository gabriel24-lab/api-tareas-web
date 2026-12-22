import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { Tarea, TareaEntrada } from '../../core/modelos';
import { Icono } from '../icono/icono';
import { Resaltado } from '../resaltado/resaltado';
import { TareaFormulario } from '../tarea-formulario/tarea-formulario';

/**
 * Una fila de la lista. No llama a la API: avisa al padre con outputs
 * (cambiarEstado, actualizar, eliminar) y el padre decide qué hacer.
 */
@Component({
  selector: 'app-tarea-item',
  imports: [DatePipe, Icono, Resaltado, TareaFormulario],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // El propio <app-tarea-item> es el elemento de la lista (dentro de un <ul>).
  host: { class: 'block', role: 'listitem' },
  templateUrl: './tarea-item.html',
})
export class TareaItem {
  private readonly injector = inject(Injector);

  readonly tarea = input.required<Tarea>();
  readonly ocupado = input(false);
  /** Texto buscado, para resaltarlo en el título y la descripción. */
  readonly busqueda = input('');
  /** Recién creada o editada: se marca un momento con el subrayador. */
  readonly recien = input(false);

  readonly cambiarEstado = output<boolean>();
  readonly actualizar = output<TareaEntrada>();
  readonly eliminar = output<void>();

  readonly editando = signal(false);
  readonly confirmandoBorrado = signal(false);

  private readonly botonEditar = viewChild<ElementRef<HTMLButtonElement>>('botonEditar');
  private readonly botonNoEliminar = viewChild<ElementRef<HTMLButtonElement>>('botonNoEliminar');

  guardarCambios(datos: TareaEntrada): void {
    this.actualizar.emit(datos);
    this.editando.set(false);
  }

  cancelarEdicion(): void {
    this.editando.set(false);
    // Devuelve el foco al botón que abrió la edición (importante con teclado).
    this.enfocarDespues(() => this.botonEditar());
  }

  pedirConfirmacion(): void {
    this.confirmandoBorrado.set(true);
    this.enfocarDespues(() => this.botonNoEliminar());
  }

  private enfocarDespues(elemento: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => elemento()?.nativeElement.focus(), { injector: this.injector });
  }
}
