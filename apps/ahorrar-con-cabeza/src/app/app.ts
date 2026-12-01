import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ca-shell herramienta="ahorrar-con-cabeza" appName="Ahorrar con cabeza" [links]="links"><router-outlet /></ca-shell>`,
})
export class App {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Fondo de emergencia', exact: true },
    { path: '/jubilacion', label: 'Jubilación' },
    { path: '/deudas', label: 'Deudas' },
    { path: '/interes-compuesto', label: 'Interés compuesto' },
  ];
}
