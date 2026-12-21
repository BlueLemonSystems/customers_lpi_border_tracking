import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { MenuItem } from '../../core/models/auth.models';
import { PORTAL } from '../../portal.config';
import { LayoutService } from '../layout.service';

interface MenuGroup {
  key: string;
  title: string;
  icon: string;
  links: { path: string; title: string; icon: string }[];
}

/** Íconos Phosphor por ruta (la API manda íconos "ti" del template anterior). */
const ICONS: Record<string, string> = {
  '/starter': 'ph-house-simple',
  '/shipment_pendings': 'ph-truck-trailer',
  '/shipment_historico': 'ph-book-open',
};

/**
 * Twin sidebar del template Admina, armado con el menú que manda la API en el token owlpl
 * (Home, Shipment Pendings y Shipment Historical, como asignarMenuClientes() del proyecto anterior).
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styles: `
    .twin-panel__logo img {
      height: 56px;
    }
  `,
})
export class Sidebar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly layout = inject(LayoutService);
  protected readonly portalName = PORTAL.name;

  protected readonly groups = computed<MenuGroup[]>(() =>
    this.auth.menu().map((item) => this.toGroup(item)),
  );
  protected readonly mainGroups = computed(() => this.groups().filter((group) => group.key !== 'settings'));
  protected readonly settingsGroup = computed(() => this.groups().find((group) => group.key === 'settings'));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** Grupo elegido a mano en el riel; si no, el del módulo abierto. */
  private readonly pickedGroup = signal<string | null>(null);
  protected readonly activeGroup = computed(() => {
    const picked = this.pickedGroup();
    if (picked) {
      return picked;
    }
    const url = this.url().split('?')[0];
    const match = this.groups().find((group) => group.links.some((link) => link.path && url.startsWith(link.path)));
    return match?.key ?? this.groups()[0]?.key ?? '';
  });

  constructor() {
    // Al navegar, el riel vuelve a seguir al módulo abierto.
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.pickedGroup.set(null);
      this.layout.closeMobile();
    });
  }

  protected selectGroup(group: MenuGroup): void {
    this.pickedGroup.set(group.key);
    this.layout.expand();
  }

  private toGroup(item: MenuItem): MenuGroup {
    const key = item.path || 'settings';
    const children = item.submenu.length ? item.submenu : [item];
    return {
      key,
      title: item.title,
      icon: ICONS[key] ?? 'ph-circle',
      links: children.map((child) => ({
        path: child.path,
        title: child.title,
        icon: ICONS[child.path] ?? 'ph-dot-outline',
      })),
    };
  }
}
