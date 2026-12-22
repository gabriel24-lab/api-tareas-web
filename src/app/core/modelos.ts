/**
 * Tipos de TypeScript que reflejan los esquemas de Pydantic de la API.
 * Si la API cambia un campo, hay que cambiarlo aquí también.
 */

export interface Usuario {
  id: number;
  email: string;
  fecha_creacion: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface Tarea {
  id: number;
  titulo: string;
  descripcion: string | null;
  completada: boolean;
  /** Fecha en formato ISO y en UTC, por ejemplo "2026-12-22T19:29:37Z". */
  fecha_creacion: string;
}

/** Lo que se envía para crear o editar una tarea. */
export interface TareaEntrada {
  titulo: string;
  descripcion: string | null;
}

export type FiltroEstado = 'todas' | 'pendientes' | 'completadas';

export interface FiltrosTareas {
  buscar: string;
  estado: FiltroEstado;
  limit: number;
  offset: number;
}
