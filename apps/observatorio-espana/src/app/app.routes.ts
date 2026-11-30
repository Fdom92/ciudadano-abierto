import { Route } from '@angular/router';
import { PILARES } from '@ca/observatorio';
import { InicioPage } from './pages/inicio';

const T = (t: string) => `${t} · Observatorio España`;

/**
 * Rutas de la V10 conservadas: inicio, cuentas, politicas, electoral, contraste, datos, debate,
 * programas, pactos, territorios, metodo y cuaderno. Las secundarias se cargan bajo demanda.
 */
export const appRoutes: Route[] = [
  { path: '', component: InicioPage, title: T('Inicio') },
  { path: 'inicio', redirectTo: '' },
  ...(['bolsillo', 'trabajo', 'vivienda', 'pensiones', 'servicios'] as const).map((pilar) => ({
    path: pilar,
    loadComponent: () => import('./pages/pilar').then((m) => m.PilarPage),
    data: { pilar },
    title: T(PILARES.find((p) => p.id === pilar)?.nombre ?? ''),
  })),
  { path: 'analisis', loadComponent: () => import('./pages/galeria').then((m) => m.GaleriaPage), title: T('Galería de análisis') },
  { path: 'analisis/:id', loadComponent: () => import('./pages/analisis').then((m) => m.AnalisisPage), title: T('Análisis') },
  { path: 'datos', loadComponent: () => import('./pages/datos').then((m) => m.DatosPage), title: T('Indicadores históricos') },
  { path: 'cuentas', loadComponent: () => import('./pages/cuentas').then((m) => m.CuentasPage), title: T('Dinero público') },
  { path: 'politicas', loadComponent: () => import('./pages/politicas').then((m) => m.PoliticasPage), title: T('Gobierno y elecciones') },
  { path: 'contraste', loadComponent: () => import('./pages/contraste').then((m) => m.ContrastePage), title: T('Resultados por tema') },
  { path: 'pactos', loadComponent: () => import('./pages/pactos').then((m) => m.PactosPage), title: T('Promesas y pactos') },
  { path: 'electoral', redirectTo: 'politicas' },
  { path: 'programas', loadComponent: () => import('./pages/programas').then((m) => m.ProgramasPage), title: T('Programas') },
  { path: 'debate', loadComponent: () => import('./pages/debate').then((m) => m.DebatePage), title: T('Especial debate · Verificaciones') },
  { path: 'territorios', loadComponent: () => import('./pages/territorios').then((m) => m.TerritoriosPage), title: T('Tu territorio') },
  { path: 'estado-datos', loadComponent: () => import('./pages/estado-datos').then((m) => m.EstadoDatosPage), title: T('Estado de los datos') },
  { path: 'metodo', loadComponent: () => import('./pages/metodo').then((m) => m.MetodoPage), title: T('Fuentes y cobertura') },
  { path: 'cuaderno', loadComponent: () => import('./pages/cuaderno').then((m) => m.CuadernoPage), title: T('Mi cuaderno') },
  { path: '**', redirectTo: '' },
];
