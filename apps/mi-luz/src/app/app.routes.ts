import { Route } from '@angular/router';
import { ComparePage } from './pages/compare';
import { HomePage } from './pages/home';
import { PlacasPage } from './pages/placas';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Mi factura · Mi Luz' },
  { path: 'comparar', component: ComparePage, title: 'Comparar tarifas · Mi Luz' },
  { path: 'placas', component: PlacasPage, title: 'Placas solares · Mi Luz' },
  { path: '**', redirectTo: '' },
];
