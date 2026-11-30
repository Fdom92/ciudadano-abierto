import { Route } from '@angular/router';
import { GuiaPage } from './pages/guia';
import { HomePage } from './pages/home';
import { TRAMITES } from './pages/tramites';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Trámites · Trámites Fácil' },
  ...TRAMITES.map((t) => ({ path: t.id, component: GuiaPage, title: `${t.titulo} · Trámites Fácil`, data: { id: t.id } })),
  { path: '**', redirectTo: '' },
];
