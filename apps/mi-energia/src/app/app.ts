import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell appName="Mi Energía" tagline="Consumo y autoconsumo" [links]="links"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [];
}
