import { chainIndex, Point, toPoints } from '@ca/analysis';
import { metaSerie } from '@ca/data-access';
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

/** Valores con dato por periodo. */
export const mapa = (p: Point[]) => new Map(p.filter((x) => x.value !== null).map((x) => [x.label, x.value as number]));

/** Nivel de precios anual encadenado con una serie de inflación en % anual (primer año = 100). Por defecto, el IPCA de toda la cesta. */
export function nivelPrecios(d: D, cesta = 'inflacion-armonizada'): Map<string, number> {
  const s = serie(d, cesta);
  // Solo se encadena una tasa de variación (catálogo de series); otra medida no sirve de deflactor.
  if (!s || metaSerie(cesta)?.medida !== 'tasa') return new Map();
  return mapa(chainIndex(pts(s), s.labels[0]));
}

/** Pasa importes corrientes a euros del año `base` con los precios de `cesta`. Un año sin precio queda sin dato (no se rellena). */
export function deflactarCon(d: D, p: Point[], cesta: string, base: string): Point[] {
  const n = nivelPrecios(d, cesta);
  const b = n.get(base);
  return p.map((x) => {
    const pt = n.get(x.label);
    return { label: x.label, value: x.value === null || !b || !pt ? null : (x.value * b) / pt };
  });
}

/** Pasa importes corrientes a euros del año `base` con el IPCA de toda la cesta. */
export const aEurosDe = (d: D, p: Point[], base: string): Point[] => deflactarCon(d, p, 'inflacion-armonizada', base);

/** Población media de cada año: media del 1 de enero de ese año y del siguiente (criterio de Eurostat para tasas por habitante). */
export function poblacionMedia(d: D): Map<string, number> {
  const p = mapa(pts(serie(d, 'poblacion-residente')));
  const out = new Map<string, number>();
  for (const [y, v] of p) {
    const sig = p.get(String(Number(y) + 1));
    if (sig !== undefined) out.set(y, (v + sig) / 2);
  }
  return out;
}

/** Divide una serie entre la población media del año. */
export const porHabitante = (d: D, p: Point[]): Point[] => {
  const pob = poblacionMedia(d);
  return p.map((x) => ({ label: x.label, value: x.value === null || !pob.get(x.label) ? null : x.value / (pob.get(x.label) as number) }));
};

/** Gasto de las administraciones públicas por funciones (`cuentas.json`, Eurostat gov_10a_exp, millones de euros corrientes). */
export interface Cuentas {
  sourceUrl: string;
  labels: string[];
  series: { id: string; name: string; values: (number | null)[] }[];
}
export const FUENTE_COFOG = {
  label: 'Eurostat · gov_10a_exp (gasto público por funciones)',
  url: 'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=es',
};
/** Partida de gasto COFOG en euros (no en millones). */
export function gastoFuncion(d: D, id: string): Point[] {
  const c = d['cuentas'] as Cuentas | undefined;
  const s = c?.series.find((x) => x.id === id);
  return c && s ? toPoints(c.labels, s.values).map((p) => ({ label: p.label, value: p.value === null ? null : p.value * 1e6 })) : [];
}
