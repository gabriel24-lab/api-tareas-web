import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { TareaFormulario } from '../../components/tarea-formulario/tarea-formulario';
import { TareaItem } from '../../components/tarea-item/tarea-item';
import { mensajeDeError } from '../../core/errores';
import { FiltroEstado, Tarea, TareaEntrada } from '../../core/modelos';
import { Sesion } from '../../core/sesion';
import { TareasApi } from '../../core/tareas-api';

const TAREAS_POR_PAGINA = 10;

@Component({
  selector: 'app-tareas',
  imports: [ReactiveFormsModule, TareaFormulario, TareaItem],
  templateUrl: './tareas.html',
})
export class Tareas implements OnInit {
  private readonly api = inject(TareasApi);
  readonly sesion = inject(Sesion);

  private readonly formularioNueva = viewChild.required(TareaFormulario);

  // --- Estado de la pantalla (signals) ---
  readonly tareas = signal<Tarea[]>([]);
  readonly cargando = signal(true);
  readonly creando = signal(false);
  /** Id de la tarea que se está guardando, para desactivar sus botones. */
  readonly ocupadaId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  // --- Filtros y paginación ---
  readonly estado = signal<FiltroEstado>('todas');
  readonly pagina = signal(0);
  readonly hayPaginaSiguiente = signal(false);
  readonly buscar = new FormControl('', { nonNullable: true });

  readonly opcionesEstado: { valor: FiltroEstado; texto: string }[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'pendientes', texto: 'Pendientes' },
    { valor: 'completadas', texto: 'Completadas' },
  ];

  constructor() {
    // Espera 300 ms tras dejar de escribir antes de buscar,
    // para no hacer una petición por cada letra.
    this.buscar.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.irAPagina(0));
  }

  ngOnInit(): void {
    // Al recargar la página hay token pero no datos del usuario: se piden.
    if (!this.sesion.usuario()) {
      this.sesion.cargarUsuario().subscribe({ error: () => undefined });
    }
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    // Se pide una tarea de más: si llega, sabemos que hay página siguiente.
    this.api
      .listar({
        buscar: this.buscar.value,
        estado: this.estado(),
        limit: TAREAS_POR_PAGINA + 1,
        offset: this.pagina() * TAREAS_POR_PAGINA,
      })
      .subscribe({
        next: (tareas) => {
          this.hayPaginaSiguiente.set(tareas.length > TAREAS_POR_PAGINA);
          this.tareas.set(tareas.slice(0, TAREAS_POR_PAGINA));
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeDeError(error));
          this.cargando.set(false);
        },
      });
  }

  irAPagina(pagina: number): void {
    this.pagina.set(pagina);
    this.cargar();
  }

  cambiarFiltro(estado: FiltroEstado): void {
    this.estado.set(estado);
    this.irAPagina(0);
  }

  crear(datos: TareaEntrada): void {
    this.creando.set(true);
    this.error.set(null);

    this.api.crear(datos).subscribe({
      next: (tarea) => {
        this.formularioNueva().reiniciar();
        this.creando.set(false);
        this.mostrarAviso(`Tarea «${tarea.titulo}» creada.`);
        this.cargar();
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error));
        this.creando.set(false);
      },
    });
  }

  actualizar(tarea: Tarea, datos: TareaEntrada): void {
    this.guardarCambio(tarea.id, this.api.actualizar(tarea.id, datos));
  }

  cambiarEstado(tarea: Tarea, completada: boolean): void {
    this.guardarCambio(tarea.id, this.api.cambiarEstado(tarea.id, completada));
  }

  eliminar(tarea: Tarea): void {
    this.ocupadaId.set(tarea.id);
    this.api.eliminar(tarea.id).subscribe({
      next: () => {
        this.ocupadaId.set(null);
        this.mostrarAviso(`Tarea «${tarea.titulo}» eliminada.`);
        // Si era la última tarea de la página, vuelve a la anterior.
        const quedaVacia = this.tareas().length === 1 && this.pagina() > 0;
        this.irAPagina(quedaVacia ? this.pagina() - 1 : this.pagina());
      },
      error: (error: unknown) => this.fallo(error),
    });
  }

  /** Para editar y cambiar de estado: reemplaza la tarea en la lista con la respuesta. */
  private guardarCambio(id: number, peticion: ReturnType<TareasApi['actualizar']>): void {
    this.ocupadaId.set(id);
    this.error.set(null);
    peticion.subscribe({
      next: (actualizada) => {
        this.tareas.update((lista) => lista.map((t) => (t.id === id ? actualizada : t)));
        this.ocupadaId.set(null);
      },
      error: (error: unknown) => this.fallo(error),
    });
  }

  private fallo(error: unknown): void {
    this.error.set(mensajeDeError(error));
    this.ocupadaId.set(null);
  }

  private mostrarAviso(texto: string): void {
    this.aviso.set(texto);
    setTimeout(() => {
      if (this.aviso() === texto) {
        this.aviso.set(null);
      }
    }, 3000);
  }
}
