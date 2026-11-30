import { inject, resource } from '@angular/core';
import type { ObservatorioData } from '@ca/search';
import { BASE, ObservatorioStore } from './data';

/** Recurso con las colecciones básicas más las indicadas. */
export function useData(extra: string[] = []) {
  const store = inject(ObservatorioStore);
  return resource<ObservatorioData, unknown>({ loader: () => store.loadAll([...BASE, ...extra]) });
}
