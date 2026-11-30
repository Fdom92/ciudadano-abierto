import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { D, n1 } from './comun';

interface Ejecucion {
  source: string;
  contrast: string;
  /** [capítulo, crédito definitivo, obligaciones reconocidas, pagos] en millones de euros. */
  rows: [string, number, number | null, number | null][];
  initial: { source: string; year: string; values: number[] };
}

export const presupuestoEjecucion: AnalysisDefinition<D> = {
  id: 'presupuesto-ejecucion',
  title: 'Presupuesto frente a ejecución',
  question: '¿Se gasta lo que se presupuesta?',
  description:
    'Compara, para el Estado en 2025, el presupuesto inicial, el crédito disponible tras las modificaciones y lo que realmente se pagó, por capítulos.',
  category: 'Fiscalidad y dinero público',
  datasets: ['detalle-gasto'],
  keywords: ['ejecucion presupuestaria', 'presupuesto', 'se gasta lo presupuestado', 'inversiones', 'credito', 'pagos'],
  method:
    'Crédito inicial (presupuesto prorrogado, SEPG), crédito definitivo, obligaciones reconocidas y pagos del Estado en 2025 por capítulos no financieros (IGAE, ejecución mensual de diciembre, en millones de euros redondeados). Ejecución = pagos / crédito definitivo × 100 (cálculo propio).',
  limitations: [
    'Solo el Estado: no incluye comunidades autónomas, entidades locales ni Seguridad Social.',
    'Las cifras de ejecución están redondeadas; el cierre definitivo puede variar.',
    'Pagar menos de lo presupuestado no indica por sí solo ahorro ni mala gestión: puede deberse a retrasos o a créditos que no hacían falta.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const e = (d['detalle-gasto'] as { execution?: Ejecucion } | undefined)?.execution;
    if (!e) return null;
    const filas = e.rows.map((r, i) => ({ label: r[0], inicial: e.initial.values[i], definitivo: r[1], pagos: r[3] }));
    const total = filas.find((f) => f.label.startsWith('Total'));
    const caps = filas.filter((f) => f !== total && f.pagos !== null && f.definitivo > 0);
    if (!total || total.pagos === null) return null;
    const pct = (total.pagos / total.definitivo) * 100;
    const bars = caps
      .map((f) => ({ label: f.label, value: ((f.pagos as number) / f.definitivo) * 100, kind: 'calculo' as const }))
      .sort((a, b) => a.value - b.value);
    return {
      headline: { value: n1(pct) + ' %', label: 'del crédito definitivo no financiero del Estado se pagó en 2025', kind: 'calculo' },
      summary:
        `En 2025 el Estado partía de un presupuesto prorrogado de ${formatNumber(total.inicial, 0)} M€ en gasto no financiero; tras las modificaciones, el crédito llegó a unos ${formatNumber(total.definitivo, 0)} M€ y se pagaron unos ${formatNumber(total.pagos, 0)} M€ (${n1(pct)} %). ` +
        `El capítulo con menor ejecución fue ${bars[0].label.toLowerCase()} (${n1(bars[0].value)} %).`,
      charts: [
        {
          type: 'barras',
          title: 'Parte pagada del crédito definitivo, por capítulo',
          unit: '% · Estado, 2025 · cálculo propio con la IGAE',
          bars,
          suffix: ' %',
        },
        {
          type: 'barras',
          title: 'Del presupuesto inicial a lo pagado',
          unit: 'Millones de euros · gasto no financiero del Estado, 2025',
          digits: 0,
          bars: [
            { label: 'Presupuesto inicial (prorrogado)', value: total.inicial, kind: 'oficial' },
            { label: 'Crédito definitivo', value: total.definitivo, kind: 'oficial' },
            { label: 'Pagado', value: total.pagos, kind: 'oficial' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Fases del gasto por capítulo (millones de euros)',
          columns: ['Capítulo', 'Inicial', 'Definitivo', 'Pagado'],
          rows: filas.map((f) => ({
            label: f.label,
            values: [formatNumber(f.inicial, 0), formatNumber(f.definitivo, 0), f.pagos === null ? '—' : formatNumber(f.pagos, 0)],
            source: { label: 'IGAE · ejecución presupuestaria', url: e.source },
          })),
        },
      ],
      notes: [
        'Crédito inicial, definitivo, obligaciones y pagos son fases distintas del gasto: el definitivo incluye las ampliaciones aprobadas durante el año.',
        'El fondo de contingencia no se ejecuta como tal: se usa para financiar otras modificaciones.',
      ],
      evidence: [
        { name: 'Crédito definitivo', points: filas.map((f) => ({ label: f.label, value: f.definitivo })), kind: 'oficial', unit: 'M€' },
        { name: 'Pagos', points: filas.map((f) => ({ label: f.label, value: f.pagos })), kind: 'oficial', unit: 'M€' },
      ],
      period: '2025',
    };
  },
};

/** Fuentes del análisis (las URL van en el propio fichero de datos). */
export const fuentesEjecucion = (d: D) => {
  const e = (d['detalle-gasto'] as { execution?: Ejecucion } | undefined)?.execution;
  return e
    ? [
        { label: 'IGAE · ejecución presupuestaria del Estado, diciembre de 2025', url: e.source },
        { label: 'SEPG · presupuestos del Estado', url: e.initial.source },
      ]
    : [];
};
