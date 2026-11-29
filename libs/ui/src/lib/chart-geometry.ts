import { ValueKind } from '@ca/utilities';

/** Geometría pura de las gráficas (sin Angular), para poder probarla. */

export interface Point {
  label: string;
  value: number | null;
}

export interface ChartSeries {
  name: string;
  points: Point[];
  /** Clase de valor de toda la serie: oficial y cálculo se dibujan continuos; el resto, discontinuos. */
  kind?: ValueKind;
}

export interface Box {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const DEFAULT_BOX: Box = { width: 720, height: 300, left: 56, right: 16, top: 14, bottom: 34 };

/** Marcas «redondas» para un eje: 1, 2, 2,5 o 5 × 10^n. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (min === max) {
    const d = Math.abs(min) || 1;
    min -= d / 2;
    max += d / 2;
  }
  const raw = (max - min) / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Math.round(v / step) * step);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/** Etiquetas del eje X en orden de aparición (unión de todas las series). */
export function unionLabels(series: ChartSeries[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of series)
    for (const p of s.points)
      if (!seen.has(p.label)) {
        seen.add(p.label);
        out.push(p.label);
      }
  return out;
}

export interface LineLayout {
  labels: string[];
  ticks: number[];
  x: (i: number) => number;
  y: (v: number) => number;
  /** Trazos SVG por serie; los huecos (null) cortan la línea, nunca se rellenan. */
  paths: { name: string; d: string; dashed: boolean; dots: { cx: number; cy: number; label: string; value: number }[] }[];
  xTicks: { i: number; label: string }[];
}

export function lineLayout(series: ChartSeries[], box: Box = DEFAULT_BOX, includeZero = false): LineLayout {
  const labels = unionLabels(series);
  const values = series.flatMap((s) => s.points.map((p) => p.value)).filter((v): v is number => v !== null && Number.isFinite(v));
  let lo = values.length ? Math.min(...values) : 0;
  let hi = values.length ? Math.max(...values) : 1;
  if (includeZero) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  }
  const ticks = niceTicks(lo, hi);
  const t0 = ticks[0] ?? lo;
  const t1 = ticks[ticks.length - 1] ?? hi;
  const plotW = box.width - box.left - box.right;
  const plotH = box.height - box.top - box.bottom;
  const x = (i: number) => box.left + (labels.length <= 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW);
  const y = (v: number) => box.top + plotH - ((v - t0) / (t1 - t0 || 1)) * plotH;
  const index = new Map(labels.map((l, i) => [l, i]));
  const paths = series.map((s) => {
    let d = '';
    let pen = false;
    const dots: LineLayout['paths'][number]['dots'] = [];
    for (const p of s.points) {
      const i = index.get(p.label) ?? 0;
      if (p.value === null || !Number.isFinite(p.value)) {
        pen = false;
        continue;
      }
      const cx = x(i);
      const cy = y(p.value);
      d += `${pen ? 'L' : 'M'}${cx.toFixed(1)},${cy.toFixed(1)}`;
      pen = true;
      dots.push({ cx, cy, label: p.label, value: p.value });
    }
    return { name: s.name, d, dashed: !!s.kind && s.kind !== 'oficial' && s.kind !== 'calculo', dots };
  });
  const step = Math.max(1, Math.ceil(labels.length / 8));
  const xTicks = labels.map((label, i) => ({ i, label })).filter(({ i }) => i % step === 0 || i === labels.length - 1);
  return { labels, ticks, x, y, paths, xTicks };
}

export interface BarItem {
  label: string;
  value: number;
  kind?: ValueKind;
}

/** Barras horizontales con signo: el cero queda donde corresponde y el eje siempre lo incluye. */
export function barLayout(items: BarItem[], width = 720, labelWidth = 220, rowHeight = 30) {
  const values = items.map((i) => i.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const plotLeft = labelWidth;
  const plotW = width - labelWidth - 70;
  const scale = (v: number) => plotLeft + ((v - lo) / (hi - lo || 1)) * plotW;
  const zero = scale(0);
  const bars = items.map((it, k) => {
    const a = scale(Math.min(0, it.value));
    const b = scale(Math.max(0, it.value));
    return { ...it, x: a, y: 8 + k * rowHeight, w: Math.max(1, b - a), h: rowHeight - 10, negative: it.value < 0, textX: it.value < 0 ? a - 6 : b + 6 };
  });
  return { bars, zero, height: 16 + items.length * rowHeight };
}
