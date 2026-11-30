import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';
import { filter, map } from 'rxjs';
import { PILARES } from '@ca/observatorio';
import { ObsSearch } from './core/search-box';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell, ObsSearch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-shell appName="Observatorio España" tagline="Datos públicos explicados" [links]="links">
      @if (portada()) {
        <ca-obs-search />
      }
      <router-outlet />
    </ca-shell>
  `,
})
export class App {
  private readonly router = inject(Router);
  /** El buscador solo encabeza la portada, para no empujar el contenido de cada pilar. */
  protected readonly portada = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects.split('?')[0] === '/'),
    ),
    { initialValue: true },
  );
  protected readonly links: NavLink[] = [{ path: '/', label: 'Inicio', exact: true }, ...PILARES.map((p) => ({ path: p.ruta, label: p.nombre }))];
}
