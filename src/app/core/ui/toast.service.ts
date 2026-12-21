import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'danger' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

/**
 * Avisos flotantes (reemplaza ngx-toastr y CustomToasterService del proyecto anterior).
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  success(message: string, title = 'Success'): void {
    this.show('success', title, message);
  }

  error(message: string, title = 'Error'): void {
    this.show('danger', title, message, 6000);
  }

  warning(message: string, title = 'Warning'): void {
    this.show('warning', title, message);
  }

  /** Mensajes que usaba CustomToasterService al guardar. */
  savedOk(): void {
    this.success('Record saved successfully');
  }

  saveFailed(message?: string): void {
    this.error(message || 'The record could not be saved');
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((toast) => toast.id !== id));
  }

  private show(type: ToastType, title: string, message: string, timeout = 4000): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, type, title, message }]);
    setTimeout(() => this.dismiss(id), timeout);
  }
}
