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

export function lineLayout(series: ChartSeries[], box: Box = DEFAULT_BOX, includeZero = false, maxXTicks = 8): LineLayout {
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
  const step = Math.max(1, Math.ceil(labels.length / maxXTicks));
  // Siempre se rotula el último periodo; se omite la marca anterior si quedaría demasiado cerca (menos del 80 % del paso).
  const xTicks = labels.map((label, i) => ({ i, label })).filter(({ i }) => (i % step === 0 && labels.length - 1 - i >= step * 0.8) || i === labels.length - 1);
  return { labels, ticks, x, y, paths, xTicks };
}

export interface BarItem {
  label: string;
  value: number;
  kind?: ValueKind;
}

/**
 * Barras horizontales con signo: el cero queda donde corresponde y el eje siempre lo incluye.
 * `stacked` (pantallas estrechas): el nombre va encima de cada barra y la barra ocupa todo el ancho, para no cortarlo.
 */
export function barLayout(items: BarItem[], width = 720, labelWidth = 220, rowHeight = 30, stacked = false) {
  const values = items.map((i) => i.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  // En modo apilado se reserva sitio a la izquierda para el valor de las barras negativas.
  const plotLeft = stacked ? (lo < 0 ? 64 : 0) : labelWidth;
  const plotW = width - plotLeft - 70;
  const scale = (v: number) => plotLeft + ((v - lo) / (hi - lo || 1)) * plotW;
  const zero = scale(0);
  const row = stacked ? rowHeight + 16 : rowHeight;
  const bars = items.map((it, k) => {
    const a = scale(Math.min(0, it.value));
    const b = scale(Math.max(0, it.value));
    const y = 8 + k * row + (stacked ? 18 : 0);
    return {
      ...it,
      x: a,
      y,
      w: Math.max(1, b - a),
      h: rowHeight - 10,
      negative: it.value < 0,
      textX: it.value < 0 ? a - 6 : b + 6,
      labelY: stacked ? y - 6 : y + (rowHeight - 10) / 2 + 4,
    };
  });
  return { bars, zero, height: 16 + items.length * row };
}

/** Caja con margen derecho para rotular cada serie al final de su línea (estilo infografía). */
export const LABELLED_BOX: Box = { width: 680, height: 320, left: 52, right: 150, top: 26, bottom: 32 };

export interface EndLabel {
  index: number;
  x: number;
  y: number;
  /** Posición vertical tras separar etiquetas que se solapan. */
  ty: number;
  value: number;
}

/** Etiquetas al final de cada serie, separadas al menos `gap` píxeles y dentro de la caja. */
export function endLabels(layout: LineLayout, box: Box = LABELLED_BOX, gap = 30): EndLabel[] {
  const out = layout.paths
    .map((p, index) => {
      const d = p.dots.at(-1);
      return d ? { index, x: d.cx, y: d.cy, ty: d.cy, value: d.value } : null;
    })
    .filter((l): l is EndLabel => l !== null)
    .sort((a, b) => a.y - b.y);
  const top = box.top + 8;
  const bottom = box.height - box.bottom - 4;
  for (let i = 0; i < out.length; i++) {
    out[i].ty = Math.max(out[i].y, top, i ? out[i - 1].ty + gap : -Infinity);
  }
  // Si la última se sale por abajo, se suben las etiquetas desde el final.
  const last = out.at(-1);
  if (last && last.ty > bottom) {
    last.ty = bottom;
    for (let i = out.length - 2; i >= 0; i--) out[i].ty = Math.max(top, Math.min(out[i].ty, out[i + 1].ty - gap));
  }
  return out.sort((a, b) => a.index - b.index);
}

/** Polígono del área entre dos series en los periodos con dato en ambas (brecha). Vacío si no hay al menos dos. */
export function gapArea(layout: LineLayout, a: ChartSeries, b: ChartSeries): string {
  const index = new Map(layout.labels.map((l, i) => [l, i]));
  const vb = new Map(b.points.map((p) => [p.label, p.value]));
  const both = a.points.filter((p) => p.value !== null && vb.get(p.label) != null);
  if (both.length < 2) return '';
  const top = both.map((p) => `${layout.x(index.get(p.label) ?? 0).toFixed(1)},${layout.y(p.value as number).toFixed(1)}`);
  const bottom = [...both].reverse().map((p) => `${layout.x(index.get(p.label) ?? 0).toFixed(1)},${layout.y(vb.get(p.label) as number).toFixed(1)}`);
  return 'M' + [...top, ...bottom].join('L') + 'Z';
}

export interface Marker {
  /** Periodo del eje X donde se marca el hecho (debe existir en las series). */
  label: string;
  /** Hecho fechado y neutral, con su fuente en el texto que lo acompaña. */
  text: string;
}

/** Posición X de cada hito presente en el eje. */
export function markerPositions(layout: LineLayout, markers: Marker[], box?: Box): { x: number; text: string; row: number; textX: number }[] {
  const index = new Map(layout.labels.map((l, i) => [l, i]));
  // Ancho aproximado del texto (11 px ≈ 6 px por carácter). Si no cabe a la derecha de su línea, se desplaza a la izquierda
  // hasta caber en el gráfico; si pisa a otro, baja una fila.
  const ancho = (t: string) => t.length * 6 + 8;
  const limite = box ? box.width : Infinity;
  const out: { x: number; text: string; row: number; textX: number; to: number }[] = [];
  for (const m of markers.filter((m) => index.has(m.label))) {
    const x = layout.x(index.get(m.label) ?? 0);
    const from = Math.max(0, Math.min(x, limite - ancho(m.text)));
    const to = from + ancho(m.text);
    let row = 0;
    while (out.some((o) => o.row === row && from < o.to && to > o.textX - 4)) row++;
    out.push({ x, text: m.text, row, textX: from + 4, to });
  }
  return out.map(({ x, text, row, textX }) => ({ x, text, row, textX }));
}
