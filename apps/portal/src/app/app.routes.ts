import { Route } from '@angular/router';
import { AboutPage } from './pages/about';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: 'Herramientas · Ciudadano Abierto' },
  {
    path: 'que-hago-si/:id',
    loadComponent: () => import('./pages/itinerario').then((m) => m.ItinerarioPage),
    title: '¿Qué hago si…? · Ciudadano Abierto',
  },
  { path: 'acerca', component: AboutPage, title: 'Acerca y privacidad · Ciudadano Abierto' },
  { path: '**', redirectTo: '' },
];
