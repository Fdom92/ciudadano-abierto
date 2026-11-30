import { Route } from '@angular/router';
import { ComparePage } from './pages/compare';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Mi factura · Mi Factura' },
  { path: 'comparar', component: ComparePage, title: 'Comparar tarifas · Mi Factura' },
  { path: '**', redirectTo: '' },
];
