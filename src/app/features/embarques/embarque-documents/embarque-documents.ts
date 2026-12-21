import { DatePipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, input, OnInit, output, signal } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { EmbarqueDocument, EmbarqueDocumentsService } from './embarque-documents.service';

/**
 * Modal de documentos del embarque. Como en el portal anterior es de solo lectura:
 * lista (tipo, fecha, nombre) y el nombre abre el archivo en otra pestaña.
 */
@Component({
  selector: 'app-embarque-documents',
  imports: [DatePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './embarque-documents.html',
})
export class EmbarqueDocuments implements OnInit {
  private readonly api = inject(EmbarqueDocumentsService);
  private readonly toast = inject(ToastService);

  readonly embid = input.required<number | string>();
  /** Lo que va después de "Documentos de" (el carrier). */
  readonly subject = input('');
  readonly closed = output<void>();

  protected readonly loading = signal(true);
  protected readonly documents = signal<EmbarqueDocument[] | null>(null);

  ngOnInit(): void {
    this.api.list(this.embid()).subscribe({
      next: (documents) => {
        this.documents.set(documents);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected close(): void {
    this.closed.emit();
  }

  /** Abre el archivo en otra pestaña (directDownloadFile en el anterior). */
  protected open(document: EmbarqueDocument): void {
    const tab = window.open('', '_blank');
    this.api.file(document.docshiid).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        if (tab) {
          tab.location.href = url;
        } else {
          window.open(url, '_blank');
        }
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => {
        tab?.close();
        this.toast.error('File not found.');
      },
    });
  }
}
