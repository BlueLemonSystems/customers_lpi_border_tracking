import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response';

export interface PortalEmbarque {
  embid: number;
  embEntry: string | null;
  embPedimento: string | null;
  embBillOfLading: string | null;
  embNumCaja: string | null;
  embCarrier: string | null;
  embPoNum: string | null;
  embConsignatario: string | null;
  embCliente: string | null;
  embShipper: string | null;
  embFactura: string | null;
  embRojoVerde: string | null;
  embModulacionMex: string | null;
  embModulacionUsa: string | null;
  /** Comentarios del Administrador: solo lectura (lo captura LPI). */
  embAdminComments: string | null;
  embDateRegistration: string;
  filled: number;
  documents: number;
  completed: boolean;
}

export interface EmbarquesPage {
  cuantos: number;
  total_paginas: number;
  pagina_actual: number;
  fieldsTotal: number;
  registros: PortalEmbarque[];
}

export interface EmbarqueFilters {
  status: 'pending' | 'completed' | '';
  from: string;
  to: string;
  search: string;
}

/** Embarques de la entidad del contacto (la API filtra por el token). */
@Injectable({ providedIn: 'root' })
export class EmbarquesService {
  private readonly http = inject(HttpClient);

  page(pagina: number, porPagina: number, filtros: EmbarqueFilters): Observable<EmbarquesPage> {
    return this.http
      .post<ApiResponse<EmbarquesPage>>(`${environment.apiUrl}/Portal/embarquesp`, { pagina, por_pagina: porPagina, filtros })
      .pipe(map((r) => r.data));
  }
}
