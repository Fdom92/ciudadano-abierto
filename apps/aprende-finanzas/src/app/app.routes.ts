import { Route } from '@angular/router';
import { DebtPage } from './pages/debt';
import { EmergencyPage } from './pages/emergency';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Interés compuesto · Aprende Finanzas' },
  { path: 'fondo-emergencia', component: EmergencyPage, title: 'Fondo de emergencia · Aprende Finanzas' },
  { path: 'endeudamiento', component: DebtPage, title: 'Endeudamiento · Aprende Finanzas' },
  { path: '**', redirectTo: '' },
];
