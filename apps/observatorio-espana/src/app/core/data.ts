import { Injectable } from '@angular/core';
import { dataBaseUrl, fetchDataset, HistoricoSerie } from '@ca/data-access';
import type { ObservatorioData } from '@ca/search';

/** Colecciones básicas que la V10 cargaba al arrancar. */
export const BASE = ['historico', 'vivienda', 'calidad', 'contrastes', 'auditoria', 'programas', 'compromisos'] as const;

/** Serie de cualquiera de las colecciones de indicadores (historico, vivienda, calidad). */
export type Serie = HistoricoSerie & { sources?: unknown; euValues?: (number | null)[] };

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
export function legacyLink(href: string): { path: string; query: Record<string, string> } {
  const [page, q] = href.replace(/^#\/?/, '').split('?');
  const path = !page || page === 'inicio' ? '/' : '/' + page;
  return { path, query: Object.fromEntries(new URLSearchParams(q ?? '')) };
}

/** Índice del último valor con dato (−1 si no hay ninguno). */
export function ultimoIndice(values: (number | null | undefined)[]): number {
  for (let i = values.length - 1; i >= 0; i--) if (typeof values[i] === 'number') return i;
  return -1;
}
