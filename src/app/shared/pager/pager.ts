import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, input, output } from '@angular/core';

/**
 * Pie de tabla con "Showing x to y of z entries" y la paginación del template Admina.
 */
@Component({
  selector: 'app-pager',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-24">
      <span>Showing {{ from() }} to {{ to() }} of {{ total() }} entries</span>
      <ul class="pagination d-flex flex-wrap align-items-center gap-2 justify-content-center mb-0">
        <li class="page-item">
          <button type="button" class="page-link bg-neutral-200 text-secondary-light fw-semibold radius-8 border-0 d-flex align-items-center justify-content-center h-32-px w-32-px text-md"
            [disabled]="page() <= 1" (click)="go(1)" aria-label="First page">
            <iconify-icon icon="ep:d-arrow-left"></iconify-icon>
          </button>
        </li>
        @for (number of pages(); track number) {
          <li class="page-item">
            <button type="button" class="page-link fw-semibold radius-8 border-0 d-flex align-items-center justify-content-center h-32-px w-32-px text-md"
              [class.bg-primary-600]="number === page()" [class.text-white]="number === page()"
              [class.bg-neutral-200]="number !== page()" [class.text-secondary-light]="number !== page()"
              (click)="go(number)">{{ number }}</button>
          </li>
        }
        <li class="page-item">
          <button type="button" class="page-link bg-neutral-200 text-secondary-light fw-semibold radius-8 border-0 d-flex align-items-center justify-content-center h-32-px w-32-px text-md"
            [disabled]="page() >= totalPages()" (click)="go(totalPages())" aria-label="Last page">
            <iconify-icon icon="ep:d-arrow-right"></iconify-icon>
          </button>
        </li>
      </ul>
    </div>
  `,
})
export class Pager {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly total = input.required<number>();
  readonly perPage = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly from = computed(() => (this.total() === 0 ? 0 : (this.page() - 1) * this.perPage() + 1));
  protected readonly to = computed(() => Math.min(this.page() * this.perPage(), this.total()));
  /** Hasta 5 números de página alrededor de la actual. */
  protected readonly pages = computed(() => {
    const total = this.totalPages();
    const start = Math.max(1, Math.min(this.page() - 2, total - 4));
    return Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
  });

  protected go(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.page()) {
      this.pageChange.emit(page);
    }
  }
}
