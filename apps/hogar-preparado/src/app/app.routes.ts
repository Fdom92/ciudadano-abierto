import { Route } from '@angular/router';
import { HomePage } from './pages/home';
import { PlanPage } from './pages/plan';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Agua y kit · Hogar Preparado' },
  { path: 'plan', component: PlanPage, title: 'Plan familiar · Hogar Preparado' },
  { path: '**', redirectTo: '' },
];
