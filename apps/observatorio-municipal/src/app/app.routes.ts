import { Route } from '@angular/router';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Buscar municipio · Observatorio Municipal' },
  { path: '**', redirectTo: '' },
];
