import { effect, Injectable, signal } from '@angular/core';

/** Estado del sidebar (colapsado en escritorio / abierto en móvil). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);

  constructor() {
    // El CSS del template usa body.twin-collapsed para recorrer el contenido.
    effect(() => document.body.classList.toggle('twin-collapsed', this.collapsed()));
  }

  toggleCollapsed(): void {
    this.collapsed.update((value) => !value);
  }

  expand(): void {
    this.collapsed.set(false);
  }

  openMobile(): void {
    this.mobileOpen.set(true);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
