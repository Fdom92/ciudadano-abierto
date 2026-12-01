import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';
import { PILARES } from '@ca/observatorio';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-shell herramienta="observatorio-espana" appName="Observatorio España" tagline="Datos públicos explicados" [links]="links">
      <router-outlet />
    </ca-shell>
  `,
})
export class App {
  protected readonly links: NavLink[] = [{ path: '/', label: 'Inicio', exact: true }, ...PILARES.map((p) => ({ path: p.ruta, label: p.nombre }))];
}
