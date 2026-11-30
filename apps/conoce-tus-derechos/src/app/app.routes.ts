import { Route } from '@angular/router';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Derechos laborales · Conoce tus Derechos' },
  { path: '**', redirectTo: '' },
];
