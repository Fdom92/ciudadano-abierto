import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="hogar-preparado" appName="Hogar Preparado" tagline="Preparación ante emergencias" [links]="links"
    ><router-outlet
  /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Agua y kit', exact: true },
    { path: '/plan', label: 'Plan familiar' },
  ];
}
