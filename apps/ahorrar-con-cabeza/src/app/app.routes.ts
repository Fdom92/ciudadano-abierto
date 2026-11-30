import { Route } from '@angular/router';
import { JubilacionPage } from './pages/jubilacion';
import { DebtPage } from './pages/debt';
import { EmergencyPage } from './pages/emergency';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: EmergencyPage, title: 'Fondo de emergencia · Ahorrar con cabeza' },
  { path: 'jubilacion', component: JubilacionPage, title: 'Jubilación · Ahorrar con cabeza' },
  { path: 'deudas', component: DebtPage, title: 'Deudas · Ahorrar con cabeza' },
  { path: 'interes-compuesto', component: HomePage, title: 'Interés compuesto · Ahorrar con cabeza' },
  // Direcciones de la antigua Aprende Finanzas.
  { path: 'fondo-emergencia', redirectTo: '' },
  { path: 'endeudamiento', redirectTo: 'deudas' },
  { path: '**', redirectTo: '' },
];
