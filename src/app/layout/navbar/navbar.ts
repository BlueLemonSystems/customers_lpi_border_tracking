import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutService } from '../layout.service';

@Component({
  selector: 'app-navbar',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  protected readonly layout = inject(LayoutService);
  /** Debajo del nombre: la entidad del contacto (cliente, carrier, …). */
  protected readonly roleName = computed(() => this.auth.user()?.entity ?? '');
}
