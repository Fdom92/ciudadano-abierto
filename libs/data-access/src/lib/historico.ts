/** Estructura de `data/historico.json` (series de Eurostat de España y la UE-27). */
export interface HistoricoSerie {
  id: string;
  topic: string;
  name: string;
  unit: string;
  note?: string;
  labels: string[];
  values: (number | null)[];
  euValues?: (number | null)[];
  sourceUrl: string;
  sourceLabel: string;
  updated: string;
  confidence?: string;
  method?: string;
  /** Marcas de Eurostat por periodo: p provisional, e estimado, b ruptura de serie, d definición distinta. */
  flags?: Record<string, string>;
}

export interface Historico {
  retrieved: string;
  series: HistoricoSerie[];
  unavailable: unknown[];
}

/**
 * URL base de los datos. En el sitio publicado (scripts/build-pages.mjs), la etiqueta
 * `<meta name="ca-datos">` apunta a la carpeta compartida (`../datos/`); en desarrollo, `datos/` de la propia app.
 */
export function dataBaseUrl(): string {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="ca-datos"]')?.content;
  return new URL(meta || 'datos/', document.baseURI).href;
}

/** Serie como objeto año → valor, sin rellenar huecos. */
export function serieComoMapa(s: Pick<HistoricoSerie, 'labels' | 'values'>): Record<string, number | null> {
  return Object.fromEntries(s.labels.map((l, i) => [l, s.values[i] ?? null]));
}
