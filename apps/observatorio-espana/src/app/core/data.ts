import { Injectable } from '@angular/core';
import { dataBaseUrl, fetchDataset } from '@ca/data-access';
import type { Serie } from '@ca/observatorio';
import type { ObservatorioData } from '@ca/search';

/** Colecciones básicas que la V10 cargaba al arrancar. */
export const BASE = ['historico', 'vivienda', 'calidad', 'contrastes', 'auditoria', 'programas', 'compromisos'] as const;

export type { Serie } from '@ca/observatorio';

/** Carga y conserva en memoria los ficheros de `datos/`. Cada fichero se pide una sola vez. */
@Injectable({ providedIn: 'root' })
export class ObservatorioStore {
  private readonly cache = new Map<string, Promise<unknown>>();
  readonly data: ObservatorioData = {};

  load<T = unknown>(name: string): Promise<T> {
    let p = this.cache.get(name);
    if (!p) {
      p = fetchDataset<unknown>(name, dataBaseUrl()).then((v) => (this.data[name] = v));
      p.catch(() => this.cache.delete(name));
      this.cache.set(name, p);
    }
    return p as Promise<T>;
  }

  async loadAll(names: readonly string[]): Promise<ObservatorioData> {
    await Promise.all(names.map((n) => this.load(n)));
    if (names.some((n) => n === 'historico' || n === 'vivienda' || n === 'calidad') || !this.data['all']) this.derive();
    return this.data;
  }

  /** Igual que la V10: `all` reúne las series de indicadores y `topics` los temas de los análisis. */
  private derive(): void {
    const d = this.data;
    d['all'] = ['historico', 'vivienda', 'calidad'].flatMap((n) => (d[n]?.series as Serie[] | undefined) ?? []);
    if (d['contrastes']) d['topics'] = [...new Set((d['contrastes'].files as { topic: string }[]).map((f) => f.topic))];
  }

  series(id: string): Serie | undefined {
    return (this.data['all'] as Serie[] | undefined)?.find((s) => s.id === id);
  }
}

/** Convierte una ruta de la V10 (`#datos?id=x`) en ruta y parámetros del enrutador. */
/**
 * El buscador de la V10 enlaza los municipios a una pestaña de territorios que esta versión no tiene: los municipios están en el
 * Observatorio Municipal (`../observatorio-municipal/`). Devuelve su dirección, o `null` si el enlace es interno del Observatorio.
 */
export function enlaceMunicipal(href: string): string | null {
  const [page, q] = href.replace(/^#\/?/, '').split('?');
  if (page !== 'territorios') return null;
  const id = new URLSearchParams(q ?? '').get('id');
  return '../observatorio-municipal/' + (id?.startsWith('MU-') ? '#/?m=' + encodeURIComponent(id) : '');
}

export function legacyLink(href: string): { path: string; query: Record<string, string> } {
  const [page, q] = href.replace(/^#\/?/, '').split('?');
  const path = !page || page === 'inicio' ? '/' : '/' + page;
  return { path, query: Object.fromEntries(new URLSearchParams(q ?? '')) };
}

export { ultimoIndice } from '@ca/observatorio';
