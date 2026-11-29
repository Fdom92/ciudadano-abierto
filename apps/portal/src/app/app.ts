import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell appName="Ciudadano Abierto" tagline="Herramientas públicas y gratuitas" [links]="links" [isPortal]="true"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Herramientas', exact: true },
    { path: '/acerca', label: 'Acerca y privacidad' },
  ];
}
