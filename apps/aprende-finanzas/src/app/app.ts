import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell appName="Aprende Finanzas" tagline="Educación financiera práctica" [links]="links"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Interés compuesto', exact: true },
    { path: '/fondo-emergencia', label: 'Fondo de emergencia' },
    { path: '/endeudamiento', label: 'Endeudamiento' },
  ];
}
