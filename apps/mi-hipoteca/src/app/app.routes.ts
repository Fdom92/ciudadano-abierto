import { Route } from '@angular/router';
import { ComparePage } from './pages/compare';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Calcular · Mi Hipoteca' },
  { path: 'comparar', component: ComparePage, title: 'Comparar dos hipotecas · Mi Hipoteca' },
  { path: '**', redirectTo: '' },
];
