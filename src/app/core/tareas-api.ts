import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { FiltrosTareas, Tarea, TareaEntrada } from './modelos';

/** Una función por cada ruta de /tareas de la API. */
@Injectable({ providedIn: 'root' })
export class TareasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/tareas`;

  listar(filtros: FiltrosTareas): Observable<Tarea[]> {
    let params = new HttpParams().set('limit', filtros.limit).set('offset', filtros.offset);

    const buscar = filtros.buscar.trim();
    if (buscar) {
      params = params.set('buscar', buscar);
    }
    if (filtros.estado !== 'todas') {
      params = params.set('completada', filtros.estado === 'completadas');
    }

    return this.http.get<Tarea[]>(this.url, { params });
  }

  crear(datos: TareaEntrada): Observable<Tarea> {
    return this.http.post<Tarea>(this.url, datos);
  }

  actualizar(id: number, datos: TareaEntrada): Observable<Tarea> {
    return this.http.put<Tarea>(`${this.url}/${id}`, datos);
  }

  cambiarEstado(id: number, completada: boolean): Observable<Tarea> {
    return this.http.patch<Tarea>(`${this.url}/${id}/estado`, { completada });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
