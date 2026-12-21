import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response';

/** Documento de un embarque (lpid_documents_embarques). */
export interface EmbarqueDocument {
  docshiid: string;
  doctypshiDescription: string;
  docshiFechaRegistro: string;
  docshiFileClientName: string;
}

/** Documentos del embarque en el portal: solo lectura (igual que el portal anterior). */
@Injectable({ providedIn: 'root' })
export class EmbarqueDocumentsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/Portal`;

  list(embid: number | string): Observable<EmbarqueDocument[] | null> {
    return this.http.get<ApiResponse<EmbarqueDocument[] | null>>(`${this.base}/documents_data_modal/${embid}`).pipe(map((r) => r.data));
  }

  file(docshiid: number | string): Observable<Blob> {
    return this.http.get(`${this.base}/return_file_shipment/${docshiid}`, { responseType: 'blob' });
  }
}
