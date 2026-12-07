import { formatNumber, SourceRef, ValueKind } from '@ca/utilities';

/**
 * Motor declarativo de análisis interpretativos (docs/OBSERVATORIO-ANALISIS.md).
 * Cada análisis declara qué pregunta responde, qué series usa, cómo las transforma y con qué limitaciones.
 * Las transformaciones son puras y nunca rellenan huecos.
 */

export type AnalysisCategory =
  | 'Economía y poder adquisitivo'
  | 'Vivienda'
  | 'Empleo'
  | 'Pensiones'
  | 'Fiscalidad y dinero público'
  | 'Inmigración y demografía'
  | 'Servicios públicos y bienestar'
  | 'Integridad institucional';

export type ChartKind = 'lineas' | 'indice-base-100' | 'barras' | 'barras-signo' | 'cifra';

export interface Point {
  label: string;
  value: number | null;
}

export interface AnalysisSeries {
  name: string;
  points: Point[];
  kind: ValueKind;
  unit: string;
}

export interface ChartSpec {
  type: ChartKind;
  title: string;
  unit: string;
  series?: AnalysisSeries[];
  bars?: { label: string; value: number; kind?: ValueKind }[];
  includeZero?: boolean;
  digits?: number;
  /** Sombrea la brecha entre las dos primeras series. */
  gap?: boolean;
  /** Hechos fechados y neutrales; no implican causalidad. */
  markers?: { label: string; text: string }[];
  /** Sufijo de los valores de las barras (« %», « €»). */
  suffix?: string;
}

/** Misma pregunta medida por otras fuentes, para contrastar. Cada fila indica su fuente. */
export interface ContrastTable {
  title: string;
  columns: string[];
  rows: { label: string; values: string[]; source?: SourceRef }[];
  note?: string;
}

export interface AnalysisResult {
  /** Cifra principal del nivel 1. */
  headline: { value: string; label: string; kind: ValueKind };
  /** Interpretación breve generada a partir de los datos. */
  summary: string;
  /** Gráficas del nivel 2 (la primera, simplificada, también en el nivel 1). Series de unidades distintas van en gráficas separadas. */
  charts: ChartSpec[];
  /** Contraste con otras fuentes (nivel 2). */
  contrasts?: ContrastTable[];
  /** Matices para interpretar la comparación sin sacar conclusiones erróneas. */
  notes?: string[];
  /** Nivel 3: series originales con valores exactos. */
  evidence: AnalysisSeries[];
  /** Último periodo con dato en las series usadas. */
  period: string;
}

export interface AnalysisDefinition<D = unknown> {
  id: string;
  title: string;
  question: string;
  description: string;
  category: AnalysisCategory;
  /** Destacado al inicio de su categoría. */
  featured?: boolean;
  /** Ficheros de `data/` que necesita. */
  datasets: string[];
  /** Preguntas para el buscador. */
  keywords: string[];
  method: string;
  limitations: string[];
  sources: SourceRef[];
  updated: string;
  /** `pendiente`: falta una serie oficial; se documenta la dependencia y no se calcula. */
  status: 'publicado' | 'pendiente';
  dependency?: string;
  compute?: (data: D) => AnalysisResult | null;
}

/** Índice base 100 en el periodo `base` (o el primero con dato). Sin dato en la base, devuelve todo nulo. */
/** Lo mínimo de los metadatos de una serie (`MetaSerie` de @ca/data-access) que necesitan las reglas de combinación. */
export interface MedidaSerie {
  medida: string;
  precios: string | null;
}

/** Solo se descuenta la inflación a un nivel en euros corrientes (no a una tasa, un porcentaje o unos euros ya constantes). */
export const puedeDeflactar = (m: MedidaSerie): boolean => m.medida === 'nivel' && m.precios === 'corrientes';

/** Solo se pasa a base 100 un nivel o un índice; una tasa de variación se encadena antes (`chainIndex`). */
export const puedeIndexar = (m: MedidaSerie): boolean => m.medida === 'nivel' || m.medida === 'indice';

export function indexBase100(points: Point[], base?: string): Point[] {
  const ref = base ? points.find((p) => p.label === base)?.value : points.find((p) => p.value !== null && p.value !== 0)?.value;
  if (ref === null || ref === undefined || ref === 0) return points.map((p) => ({ label: p.label, value: null }));
  return points.map((p) => ({ label: p.label, value: p.value === null ? null : (p.value / ref) * 100 }));
}

/**
 * Convierte tasas de variación anual (%) en un índice encadenado: base 100 en `base` y cada periodo posterior
 * multiplica (1 + tasa). Si falta una tasa, el índice se interrumpe desde ese punto (no se rellena).
 */
export function chainIndex(rates: Point[], base: string): Point[] {
  const out: Point[] = [];
  let level: number | null = null;
  for (const p of rates) {
    if (p.label === base) level = 100;
    else if (level !== null) level = p.value === null ? null : level * (1 + p.value / 100);
    out.push({ label: p.label, value: p.label < base ? null : level });
  }
  return out;
}

/** Reparto de un total en partes por cada 100 unidades. Ignora partes sin dato. */
export function per100(parts: { label: string; value: number | null }[], total: number): { label: string; value: number }[] {
  if (!(total > 0)) return [];
  return parts
    .filter((p): p is { label: string; value: number } => p.value !== null && Number.isFinite(p.value))
    .map((p) => ({ label: p.label, value: (p.value / total) * 100 }));
}

/** Variación porcentual entre dos periodos de una serie; `null` si falta alguno. */
export function change(points: Point[], from: string, to: string): number | null {
  const a = points.find((p) => p.label === from)?.value;
  const b = points.find((p) => p.label === to)?.value;
  if (a === null || a === undefined || b === null || b === undefined || a === 0) return null;
  return (b / a - 1) * 100;
}

/** Periodos con dato en todas las series (intersección; nunca se rellena). */
export function commonLabels(...series: Point[][]): string[] {
  const sets = series.map((s) => new Set(s.filter((p) => p.value !== null).map((p) => p.label)));
  return (series[0] ?? []).map((p) => p.label).filter((l) => sets.every((s) => s.has(l)));
}

/** Último periodo con dato. */
export function lastLabel(points: Point[]): string | undefined {
  return [...points].reverse().find((p) => p.value !== null)?.label;
}

/** Recorta una serie a una lista de periodos. */
export function only(points: Point[], labels: string[]): Point[] {
  const keep = new Set(labels);
  return points.filter((p) => keep.has(p.label));
}

/** Convierte etiquetas y valores paralelos en puntos. */
export function toPoints(labels: string[], values: (number | null | undefined)[]): Point[] {
  return labels.map((label, i) => ({ label, value: typeof values[i] === 'number' && Number.isFinite(values[i]) ? (values[i] as number) : null }));
}

/** Texto con signo y formato español: «+12,3 %», «−4 %». */
export function signedPct(v: number, digits = 1): string {
  const s = formatNumber(Math.abs(v), digits);
  return (v > 0 ? '+' : v < 0 ? '−' : '') + s + ' %';
}

/**
 * Frase comparativa descriptiva entre dos series, sin atribuir causas:
 * «Entre 2000 y 2025, A varió +x % y B +y %.»
 */
export function compareSentence(nameA: string, a: number, nameB: string, b: number, from: string, to: string): string {
  return `Entre ${from} y ${to}, ${nameA} varió ${signedPct(a)} y ${nameB}, ${signedPct(b)}.`;
}

/** Comprueba que un análisis publicado tiene lo mínimo exigido por la especificación. */
export function validateDefinition(d: AnalysisDefinition<never>): string[] {
  const errors: string[] = [];
  if (!d.question.trim().endsWith('?')) errors.push('La pregunta debe formularse como pregunta.');
  if (d.status === 'publicado') {
    if (!d.sources.length) errors.push('Falta al menos una fuente.');
    if (!d.limitations.length) errors.push('Faltan las limitaciones.');
    if (!d.compute) errors.push('Falta el cálculo.');
  } else if (!d.dependency) errors.push('Un análisis pendiente debe documentar la serie que falta.');
  if (/\b(gracias a|culpa de|provocó|por culpa)\b/i.test(d.description + d.method)) errors.push('Lenguaje causal no permitido.');
  return errors;
}
