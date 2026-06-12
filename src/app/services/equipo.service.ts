import { Injectable } from '@angular/core';
import { HttpClient }  from '@angular/common/http';
import { Observable }  from 'rxjs';

export interface Equipo {
  id:          number;
  nombre:      string;
  modelo:      string;
  numeroSerie: string;
  ubicacion:   string;
}

/**
 * EquipoService — Responsabilidad Única: operaciones HTTP sobre equipos.
 * El JWT es agregado automáticamente por el JwtInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class EquipoService {

  private readonly API_URL = 'http://localhost:8080/api/equipos';

  constructor(private http: HttpClient) {}

  obtenerEquiposPorCliente(clienteId: number): Observable<Equipo[]> {
    return this.http.get<Equipo[]>(`${this.API_URL}/cliente/${clienteId}`);
  }
}
