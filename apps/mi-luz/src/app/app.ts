import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="mi-luz" appName="Mi Luz" [links]="links"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Mi factura', exact: true },
    { path: '/comparar', label: 'Comparar tarifas' },
    { path: '/placas', label: 'Placas solares' },
    { path: '/bateria', label: 'Batería' },
  ];
}
