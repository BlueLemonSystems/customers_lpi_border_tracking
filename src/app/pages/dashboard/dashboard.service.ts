import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response';

export interface LabelCount {
  label: string;
  total: number;
}

export interface DashboardEmbarque {
  embid: number;
  embEntry: string | null;
  embPedimento: string | null;
  embCarrier: string | null;
  embCliente: string | null;
  embShipper: string | null;
  embConsignatario: string | null;
  embDateRegistration: string;
  /** Cuántos de los 13 campos están capturados. */
  filled: number;
  documents: number;
  completed: boolean;
}

/** Respuesta de GET Portal/dashboard (solo los embarques de la entidad del contacto). */
export interface EmbarquesSummary {
  fieldsTotal: number;
  filters: { from: string | null; to: string | null };
  totals: {
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
    documents: number;
  };
  monthly: { month: string; completed: number; pending: number }[];
  missingFields: { field: string; count: number }[];
  rojoVerde: LabelCount[];
  topCustomers: LabelCount[];
  topCarriers: LabelCount[];
  recent: DashboardEmbarque[];
}

/** Filtros del dashboard del portal (fechas Y-m-d y número de embarque; vacíos = sin filtro). */
export interface DashboardFilters {
  from: string;
  to: string;
  embid: number | null;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  embarques(filters: DashboardFilters): Observable<EmbarquesSummary> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== null && value !== '') params = params.set(key, String(value));
    }
    return this.http
      .get<ApiResponse<EmbarquesSummary>>(`${environment.apiUrl}/Portal/dashboard`, { params })
      .pipe(map((r) => r.data));
  }
}
