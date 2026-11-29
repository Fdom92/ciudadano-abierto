import { Route } from '@angular/router';
import { DataPage } from './pages/data';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Mis cuentas · Economía Familiar' },
  { path: 'datos', component: DataPage, title: 'Mis datos · Economía Familiar' },
  { path: '**', redirectTo: '' },
];
