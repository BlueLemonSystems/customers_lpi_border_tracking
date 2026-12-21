import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Footer } from '../footer/footer';
import { Navbar } from '../navbar/navbar';
import { Sidebar } from '../sidebar/sidebar';

export interface Breadcrumb {
  title: string;
  url?: string;
}

interface PageInfo {
  title: string;
  breadcrumbs: Breadcrumb[];
}

/**
 * Layout del template Admina: sidebar + navbar + encabezado de página + contenido + footer.
 * El título y las migas salen de `data: { title, breadcrumbs }` de cada ruta.
 */
@Component({
  selector: 'app-layout',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [RouterOutlet, RouterLink, Sidebar, Navbar, Footer],
  templateUrl: './app-layout.html',
})
export class AppLayout {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly page = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.readPageInfo()),
    ),
    { initialValue: { title: '', breadcrumbs: [] } as PageInfo },
  );

  private readPageInfo(): PageInfo {
    let route = this.route.snapshot;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return {
      title: route.data['title'] ?? '',
      breadcrumbs: route.data['breadcrumbs'] ?? [],
    };
  }
}
