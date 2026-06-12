import { Injectable } from '@angular/core';
import { HttpClient }  from '@angular/common/http';
import { Observable }  from 'rxjs';

export interface CrearOrdenRequest {
  equipoId:    number;
  tecnicoId?:  number | null;
  tipo:        string;
  descripcion: string;
  prioridad:   string;
}

export interface OrdenResponse {
  id:            number;
  tipo:          string;
  descripcion:   string;
  prioridad:     string;
  estado:        string;
  fechaSolicitud:string;
  equipoId:      number;
}

/**
 * OrdenService — Responsabilidad Única: operaciones HTTP sobre órdenes de trabajo.
 * Consume POST /api/ordenes (canal REST, JWT).
 */
@Injectable({ providedIn: 'root' })
export class OrdenService {

  private readonly API_URL = 'http://localhost:8080/api/ordenes';

  constructor(private http: HttpClient) {}

  crearOrden(orden: CrearOrdenRequest): Observable<OrdenResponse> {
    return this.http.post<OrdenResponse>(this.API_URL, orden);
  }
}
