import { Component, OnInit, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Tarea, TareaEntrada } from '../../core/modelos';

/**
 * Formulario de título y descripción. Se usa para crear (sin `tarea`)
 * y para editar (con `tarea`, que rellena los campos).
 */
@Component({
  selector: 'app-tarea-formulario',
  imports: [ReactiveFormsModule],
  templateUrl: './tarea-formulario.html',
})
export class TareaFormulario implements OnInit {
  readonly tarea = input<Tarea | null>(null);
  readonly textoBoton = input('Añadir tarea');
  readonly ocupado = input(false);
  /** Muestra el botón "Cancelar" (solo tiene sentido al editar). */
  readonly cancelable = input(false);

  readonly guardar = output<TareaEntrada>();
  readonly cancelar = output<void>();

  // Mismos límites que la API (TareaEntrada en schemas.py).
  readonly formulario = inject(FormBuilder).nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(500)]],
  });

  ngOnInit(): void {
    const tarea = this.tarea();
    if (tarea) {
      this.formulario.setValue({ titulo: tarea.titulo, descripcion: tarea.descripcion ?? '' });
    }
  }

  /** El padre lo llama cuando la tarea se ha creado bien. */
  reiniciar(): void {
    this.formulario.reset();
  }

  enviar(): void {
    const titulo = this.formulario.controls.titulo.value.trim();
    if (this.formulario.invalid || !titulo) {
      this.formulario.markAllAsTouched();
      return;
    }

    const descripcion = this.formulario.controls.descripcion.value.trim();
    this.guardar.emit({ titulo, descripcion: descripcion || null });
  }
}
