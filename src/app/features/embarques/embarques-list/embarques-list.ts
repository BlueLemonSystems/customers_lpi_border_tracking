import { DatePipe } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { Pager } from '../../../shared/pager/pager';
import { EmbarqueDocuments } from '../embarque-documents/embarque-documents';
import { EmbarqueFilters, EmbarquesPage, EmbarquesService, PortalEmbarque } from '../embarques.service';

/** Columnas de la tabla (los 13 campos del embarque y los Comentarios del Administrador, solo lectura). */
const COLUMNS: { field: keyof PortalEmbarque; label: string; long?: boolean }[] = [
  { field: 'embEntry', label: 'Entry' },
  { field: 'embPedimento', label: 'Pedimento' },
  { field: 'embBillOfLading', label: 'Bill Of Lading' },
  { field: 'embNumCaja', label: 'Num Caja' },
  { field: 'embCarrier', label: 'Carrier' },
  { field: 'embPoNum', label: 'PO Num' },
  { field: 'embConsignatario', label: 'Consignatario' },
  { field: 'embCliente', label: 'Cliente' },
  { field: 'embShipper', label: 'Shipper' },
  { field: 'embFactura', label: 'Factura' },
  { field: 'embRojoVerde', label: 'Rojo-Verde' },
  { field: 'embModulacionMex', label: 'Modulacion MEX' },
  { field: 'embModulacionUsa', label: 'Modulacion USA' },
  { field: 'embAdminComments', label: 'Comentarios del Administrador', long: true },
];

/**
 * Shipments (status pending) y Shipment Historical (status completed, con rango de fechas),
 * como en el portal anterior pero con los embarques del sistema nuevo. Solo lectura.
 */
@Component({
  selector: 'app-embarques-list',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [DatePipe, Pager, EmbarqueDocuments],
  templateUrl: './embarques-list.html',
  styles: `
    .capture { min-width: 110px; }
    .search-input { width: 220px; }
    td, th { white-space: nowrap; }
    td.long-text { max-width: 280px; overflow: hidden; text-overflow: ellipsis; }
  `,
})
export class EmbarquesList {
  private readonly api = inject(EmbarquesService);
  private readonly route = inject(ActivatedRoute);

  protected readonly columns = COLUMNS;
  protected readonly status = this.route.snapshot.data['status'] as 'pending' | 'completed';
  protected readonly historical = this.status === 'completed';
  protected readonly perPageOptions = [100, 200, 500];

  protected readonly page = signal(1);
  protected readonly perPage = signal(100);
  protected readonly search = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly rangeError = signal('');
  protected readonly data = signal<EmbarquesPage | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  protected readonly documentsOf = signal<PortalEmbarque | null>(null);

  protected readonly rows = computed(() => this.data()?.registros ?? []);

  private readonly searchChanges = new Subject<string>();

  constructor() {
    this.searchChanges.pipe(debounceTime(350), takeUntilDestroyed(inject(DestroyRef))).subscribe(() => {
      this.page.set(1);
      this.load();
    });
    this.load();
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.searchChanges.next(value);
  }

  protected applyRange(): void {
    if (this.from() && this.to() && this.from() > this.to()) {
      this.rangeError.set('The end date must be on or after the start date.');
      return;
    }
    this.page.set(1);
    this.load();
  }

  /** Botón Clear: quita búsqueda y fechas (clear(dt1) en el anterior). */
  protected clear(): void {
    this.search.set('');
    this.from.set('');
    this.to.set('');
    this.page.set(1);
    this.load();
  }

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected setPerPage(value: string): void {
    this.perPage.set(Number(value));
    this.page.set(1);
    this.load();
  }

  protected progress(row: PortalEmbarque): number {
    return Math.round((row.filled * 100) / (this.data()?.fieldsTotal ?? 13));
  }

  protected value(row: PortalEmbarque, field: keyof PortalEmbarque): string {
    const value = row[field];
    return value === null || value === '' ? '—' : String(value);
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.rangeError.set('');
    const filters: EmbarqueFilters = { status: this.status, from: this.from(), to: this.to(), search: this.search().trim() };
    this.api.page(this.page(), this.perPage(), filters).subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
