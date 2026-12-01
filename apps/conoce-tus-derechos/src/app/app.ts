import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="conoce-tus-derechos" appName="Conoce tus Derechos" tagline="Lo que dice la ley" [links]="links"
    ><router-outlet
  /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [];
}
