import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="mi-hipoteca" appName="Mi Hipoteca" tagline="Cuota, intereses y amortización" [links]="links"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Calcular', exact: true },
    { path: '/comparar', label: 'Comparar dos hipotecas' },
  ];
}
