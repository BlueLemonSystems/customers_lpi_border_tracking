import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/ui/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast-stack position-fixed top-0 end-0 p-24 d-flex flex-column gap-12" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div
          class="alert mb-0 px-24 py-12 radius-8 d-flex align-items-start justify-content-between gap-12 shadow-sm"
          [class]="'bg-' + toast.type + '-100 text-' + toast.type + '-600 border-' + toast.type + '-600 border-start-width-3-px'"
          role="alert"
        >
          <div>
            <div class="fw-semibold text-md">{{ toast.title }}</div>
            <div class="text-sm">{{ toast.message }}</div>
          </div>
          <button type="button" class="bg-transparent border-0 text-xl line-height-1" aria-label="Close" (click)="toasts.dismiss(toast.id)">
            <i class="ri-close-line"></i>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      z-index: 2000;
      width: min(380px, 100vw);
      pointer-events: none;
    }
    .alert {
      pointer-events: auto;
      border-left-style: solid;
    }
  `,
})
export class ToastContainer {
  protected readonly toasts = inject(ToastService);
}
