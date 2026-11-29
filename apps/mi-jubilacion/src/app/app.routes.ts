import { Route } from '@angular/router';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Simular · Mi Jubilación' },
  { path: '**', redirectTo: '' },
];
