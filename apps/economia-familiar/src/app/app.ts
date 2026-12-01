import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="economia-familiar" appName="Economía Familiar" tagline="Ingresos, gastos y ahorro" [links]="links"
    ><router-outlet
  /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Mis cuentas', exact: true },
    { path: '/datos', label: 'Mis datos' },
  ];
}
