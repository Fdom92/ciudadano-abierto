import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';
import { ObsSearch } from './core/search-box';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell, ObsSearch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell appName="Observatorio España" tagline="Datos y políticas públicas" [links]="links"><ca-obs-search /><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Situación de España', exact: true },
    { path: '/cuentas', label: 'Dinero público' },
    { path: '/politicas', label: 'Gestión de gobiernos' },
    { path: '/electoral', label: 'Elecciones' },
    { path: '/territorios', label: 'Territorios' },
  ];
}
