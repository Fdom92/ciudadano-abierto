import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { appRoutes } from './app.routes';

// Rutas con «#» para que las recargas funcionen en GitHub Pages (docs/ARCHITECTURE.md, «Patrones»).
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(appRoutes, withHashLocation(), withComponentInputBinding())],
};
