import { toPoints } from '@ca/analysis';
import type { ObservatorioData } from '@ca/search';
import { formatNumber } from '@ca/utilities';
import { Serie } from '../serie';

/** Utilidades comunes de los análisis: lectura de series y filas de contraste. */
export type D = ObservatorioData;

export const serie = (d: D, id: string): Serie | undefined => (d['all'] as Serie[] | undefined)?.find((s) => s.id === id);
export const pts = (s: Serie | undefined) => (s ? toPoints(s.labels, s.values) : []);
export const ref = (s: Serie | undefined) => (s ? [{ label: s.sourceLabel, url: s.sourceUrl }] : []);
export const n1 = (v: number) => formatNumber(v, 1);
/** Último valor con dato de una serie (España o UE-27) con su periodo. */
export function ultimo(s: Serie | undefined, ue = false): { label: string; value: number } | null {
  if (!s) return null;
  const vals = ue ? (s.euValues ?? []) : s.values;
  for (let i = s.labels.length - 1; i >= 0; i--) {
    const v = vals[i];
    if (typeof v === 'number' && Number.isFinite(v)) return { label: s.labels[i], value: v };
  }
  return null;
}
export const fila = (label: string, s: Serie | undefined, digits = 1) => {
  const es = ultimo(s);
  const ue = ultimo(s, true);
  return {
    label,
    values: [
      es ? formatNumber(es.value, digits) + ' (' + es.label + ')' : 'Sin dato',
      ue ? formatNumber(ue.value, digits) + ' (' + ue.label + ')' : '—',
      s?.unit ?? '',
    ],
    source: s ? { label: s.sourceLabel, url: s.sourceUrl } : undefined,
  };
};
