import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Tarea, TareaEntrada } from '../../core/modelos';
import { Icono } from '../icono/icono';

const MAX_TITULO = 100;
const MAX_DESCRIPCION = 500;

/**
 * Formulario de una tarea, con dos aspectos:
 * - Crear (sin `tarea`): una barra rápida. Escribes el título y pulsas Intro.
 *   La descripción es opcional y se abre con un botón.
 * - Editar (con `tarea`): título y descripción rellenos, Guardar y Cancelar.
 *   La tecla Esc cancela.
 */
@Component({
  selector: 'app-tarea-formulario',
  imports: [ReactiveFormsModule, Icono],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tarea-formulario.html',
})
export class TareaFormulario implements OnInit {
  private readonly injector = inject(Injector);

  readonly tarea = input<Tarea | null>(null);
  readonly ocupado = input(false);

  readonly guardar = output<TareaEntrada>();
  readonly cancelar = output<void>();

  readonly maxTitulo = MAX_TITULO;
  readonly maxDescripcion = MAX_DESCRIPCION;

  // Mismos límites que la API (TareaEntrada en schemas.py).
  readonly formulario = inject(FormBuilder).nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(MAX_TITULO)]],
    descripcion: ['', [Validators.maxLength(MAX_DESCRIPCION)]],
  });

  /** Solo se muestran errores después de intentar guardar, no mientras se escribe. */
  readonly intentado = signal(false);
  readonly conDescripcion = signal(false);

  private readonly campoTitulo = viewChild<ElementRef<HTMLInputElement>>('campoTitulo');
  private readonly campoDescripcion =
    viewChild<ElementRef<HTMLTextAreaElement>>('campoDescripcion');

  private readonly titulo = toSignal(this.formulario.controls.titulo.valueChanges, {
    initialValue: '',
  });
  /** El contador solo aparece cerca del límite, para no distraer. */
  readonly contador = computed(() => {
    const largo = this.titulo().length;
    return largo >= MAX_TITULO - 20 ? `${largo}/${MAX_TITULO}` : null;
  });

  constructor() {
    // Al abrir la edición, el cursor va directo al título.
    afterNextRender(() => {
      if (this.tarea()) {
        this.campoTitulo()?.nativeElement.focus();
      }
    });
  }

  ngOnInit(): void {
    const tarea = this.tarea();
    if (tarea) {
      this.formulario.setValue({ titulo: tarea.titulo, descripcion: tarea.descripcion ?? '' });
      this.conDescripcion.set(true);
    }
  }

  get tituloInvalido(): boolean {
    return this.intentado() && !this.formulario.controls.titulo.value.trim();
  }

  alternarDescripcion(): void {
    const abrir = !this.conDescripcion();
    this.conDescripcion.set(abrir);
    if (abrir) {
      afterNextRender(() => this.campoDescripcion()?.nativeElement.focus(), {
        injector: this.injector,
      });
    } else {
      this.formulario.controls.descripcion.setValue('');
    }
  }

  /** El padre lo llama cuando la tarea se ha creado bien. */
  reiniciar(): void {
    this.formulario.reset();
    this.intentado.set(false);
    this.conDescripcion.set(false);
    this.campoTitulo()?.nativeElement.focus();
  }

  enviar(): void {
    this.intentado.set(true);
    const titulo = this.formulario.controls.titulo.value.trim();
    if (this.formulario.invalid || !titulo) {
      this.campoTitulo()?.nativeElement.focus();
      return;
    }

    const descripcion = this.formulario.controls.descripcion.value.trim();
    this.guardar.emit({ titulo, descripcion: descripcion || null });
  }
}
