import type { HistoricoSerie } from '@ca/data-access';

/** Serie de cualquiera de las colecciones de indicadores (historico, vivienda, calidad). */
export type Serie = HistoricoSerie & { sources?: unknown; euValues?: (number | null)[] };

/** Fuentes citadas por clave en `contrastes.json`: [etiqueta, url, descripción]. */
export type SourceMap = Record<string, [string, string, string?]>;

/** Índice del último valor con dato (−1 si no hay ninguno). */
export function ultimoIndice(values: (number | null | undefined)[]): number {
  for (let i = values.length - 1; i >= 0; i--) if (typeof values[i] === 'number') return i;
  return -1;
}
