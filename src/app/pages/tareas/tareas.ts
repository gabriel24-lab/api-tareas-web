import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Icono } from '../../components/icono/icono';
import { Logo } from '../../components/logo/logo';
import { TareaFormulario } from '../../components/tarea-formulario/tarea-formulario';
import { TareaItem } from '../../components/tarea-item/tarea-item';
import { mensajeDeError } from '../../core/errores';
import { FiltroEstado, Tarea, TareaEntrada } from '../../core/modelos';
import { Sesion } from '../../core/sesion';
import { TareasApi } from '../../core/tareas-api';

const TAREAS_POR_PAGINA = 10;
const DURACION_AVISO_MS = 3000;

@Component({
  selector: 'app-tareas',
  imports: [DatePipe, ReactiveFormsModule, Icono, Logo, TareaFormulario, TareaItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tareas.html',
})
export class Tareas implements OnInit {
  private readonly api = inject(TareasApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly sesion = inject(Sesion);

  private readonly formularioNueva = viewChild.required(TareaFormulario);

  readonly hoy = new Date();

  // --- Estado de la pantalla (signals) ---
  readonly tareas = signal<Tarea[]>([]);
  readonly cargando = signal(true);
  /** Diferencia la primera carga (esqueleto) de las siguientes (la lista se atenúa). */
  readonly yaCargo = signal(false);
  readonly creando = signal(false);
  /** Id de la tarea que se está guardando, para desactivar sus botones. */
  readonly ocupadaId = signal<number | null>(null);
  /** Id de la tarea recién creada o editada, para resaltarla un momento. */
  readonly recienId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  // --- Filtros y paginación ---
  readonly estado = signal<FiltroEstado>('todas');
  readonly pagina = signal(0);
  readonly hayPaginaSiguiente = signal(false);
  readonly buscar = new FormControl('', { nonNullable: true });
  /** La búsqueda que ya se ha aplicado (tras la espera), para resaltar coincidencias. */
  readonly busquedaAplicada = signal('');

  readonly hayFiltros = computed(() => this.busquedaAplicada() !== '' || this.estado() !== 'todas');

  readonly opcionesEstado: { valor: FiltroEstado; texto: string }[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'pendientes', texto: 'Pendientes' },
    { valor: 'completadas', texto: 'Completadas' },
  ];

  private readonly textoBuscado = toSignal(this.buscar.valueChanges, { initialValue: '' });
  readonly hayTextoBuscado = computed(() => this.textoBuscado() !== '');

  private temporizadorAviso?: ReturnType<typeof setTimeout>;

  constructor() {
    // Espera 300 ms tras dejar de escribir antes de buscar,
    // para no hacer una petición por cada letra.
    this.buscar.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((texto) => {
        this.busquedaAplicada.set(texto.trim());
        this.irAPagina(0);
      });

    this.destroyRef.onDestroy(() => clearTimeout(this.temporizadorAviso));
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
        buscar: this.busquedaAplicada(),
        estado: this.estado(),
        limit: TAREAS_POR_PAGINA + 1,
        offset: this.pagina() * TAREAS_POR_PAGINA,
      })
      .subscribe({
        next: (tareas) => {
          this.hayPaginaSiguiente.set(tareas.length > TAREAS_POR_PAGINA);
          this.tareas.set(tareas.slice(0, TAREAS_POR_PAGINA));
          this.cargando.set(false);
          this.yaCargo.set(true);
        },
        error: (error: unknown) => {
          this.error.set(mensajeDeError(error));
          this.cargando.set(false);
          this.yaCargo.set(true);
        },
      });
  }

  irAPagina(pagina: number, subir = false): void {
    this.pagina.set(pagina);
    this.cargar();
    if (subir) {
      document.getElementById('lista')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  cambiarFiltro(estado: FiltroEstado): void {
    this.estado.set(estado);
    this.irAPagina(0);
  }

  quitarFiltros(): void {
    this.estado.set('todas');
    if (this.buscar.value) {
      this.buscar.setValue(''); // la búsqueda vacía recarga la lista ella sola
    } else {
      this.irAPagina(0);
    }
  }

  limpiarBusqueda(): void {
    this.buscar.setValue('');
  }

  crear(datos: TareaEntrada): void {
    this.creando.set(true);
    this.error.set(null);

    this.api.crear(datos).subscribe({
      next: (tarea) => {
        this.formularioNueva().reiniciar();
        this.creando.set(false);
        this.mostrarAviso('Tarea añadida');
        if (!this.seVeConLosFiltros(tarea)) {
          return;
        }
        // La API devuelve primero las más nuevas, así que la tarea nueva va en la página 1.
        if (this.pagina() > 0) {
          this.irAPagina(0, true);
        } else {
          // Ya estamos en la página 1: se añade arriba sin volver a pedir la lista.
          if (this.tareas().length === TAREAS_POR_PAGINA) {
            this.hayPaginaSiguiente.set(true); // la última se pasa a la página 2
          }
          this.tareas.update((lista) => [tarea, ...lista].slice(0, TAREAS_POR_PAGINA));
        }
        this.marcarRecien(tarea.id);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error));
        this.creando.set(false);
      },
    });
  }

  actualizar(tarea: Tarea, datos: TareaEntrada): void {
    this.ocupadaId.set(tarea.id);
    this.error.set(null);
    this.api.actualizar(tarea.id, datos).subscribe({
      next: (actualizada) => {
        this.reemplazar(actualizada);
        this.ocupadaId.set(null);
        this.marcarRecien(actualizada.id);
        this.mostrarAviso('Cambios guardados');
      },
      error: (error: unknown) => this.fallo(error),
    });
  }

  /**
   * Cambio "optimista": la casilla se marca al instante y la petición va detrás.
   * Si la API falla, se deshace el cambio y se muestra el error.
   */
  cambiarEstado(tarea: Tarea, completada: boolean): void {
    this.error.set(null);
    this.reemplazar({ ...tarea, completada });
    this.api.cambiarEstado(tarea.id, completada).subscribe({
      next: (actualizada) => this.reemplazar(actualizada),
      error: (error: unknown) => {
        this.reemplazar(tarea);
        this.error.set(mensajeDeError(error));
      },
    });
  }

  eliminar(tarea: Tarea): void {
    this.ocupadaId.set(tarea.id);
    this.error.set(null);
    this.api.eliminar(tarea.id).subscribe({
      next: () => {
        this.ocupadaId.set(null);
        this.mostrarAviso('Tarea eliminada');
        // Si era la última tarea de la página, vuelve a la anterior.
        const quedaVacia = this.tareas().length === 1 && this.pagina() > 0;
        this.irAPagina(quedaVacia ? this.pagina() - 1 : this.pagina());
      },
      error: (error: unknown) => this.fallo(error),
    });
  }

  /** ¿Aparecería esta tarea con el filtro y la búsqueda actuales? */
  private seVeConLosFiltros(tarea: Tarea): boolean {
    if (this.estado() === 'completadas' && !tarea.completada) {
      return false;
    }
    const termino = this.busquedaAplicada().toLowerCase();
    const texto = `${tarea.titulo} ${tarea.descripcion ?? ''}`.toLowerCase();
    return termino === '' || texto.includes(termino);
  }

  private reemplazar(tarea: Tarea): void {
    this.tareas.update((lista) => lista.map((t) => (t.id === tarea.id ? tarea : t)));
  }

  private fallo(error: unknown): void {
    this.error.set(mensajeDeError(error));
    this.ocupadaId.set(null);
  }

  private marcarRecien(id: number): void {
    this.recienId.set(id);
    setTimeout(() => {
      if (this.recienId() === id) {
        this.recienId.set(null);
      }
    }, 1700);
  }

  private mostrarAviso(texto: string): void {
    clearTimeout(this.temporizadorAviso);
    this.aviso.set(texto);
    this.temporizadorAviso = setTimeout(() => this.aviso.set(null), DURACION_AVISO_MS);
  }
}
