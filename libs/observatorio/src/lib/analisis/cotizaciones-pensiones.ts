import { AnalysisDefinition, lastLabel } from '@ca/analysis';
import { formatNumber, formatPct } from '@ca/utilities';
import { PENSIONES_LARGO_PLAZO } from '../editorial';
import { D, pts, serie } from './comun';

export const cotizacionesPensiones: AnalysisDefinition<D> = {
  id: 'cotizaciones-pensiones',
  title: 'Cotizaciones frente a gasto en pensiones',
  question: '¿Cubren las cotizaciones el gasto en pensiones contributivas?',
  description: 'Compara los ingresos por cotizaciones sociales con el gasto en pensiones contributivas de la Seguridad Social.',
  category: 'Pensiones',
  featured: true,
  datasets: ['vivienda'],
  keywords: ['pensiones', 'cotizaciones', 'pagar las pensiones', 'seguridad social', 'deficit pensiones'],
  method: 'Cociente anual: 100 × derechos reconocidos por todas las cotizaciones / gasto en pensiones contributivas con complementos a mínimos.',
  limitations: [
    'La recopilación procede de una fuente secundaria («Todo lo que pagas») a partir de datos de la Seguridad Social; está pendiente de sustituirse por las liquidaciones oficiales.',
    'Las cotizaciones incluyen las destinadas a otras prestaciones (incapacidad temporal, desempleo…) y, desde 2023, el MEI.',
    'Excluye Clases Pasivas y pensiones no contributivas. El saldo del sistema incluye además transferencias del Estado.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const cot = serie(d, 'ss-cotizaciones');
    const pen = serie(d, 'ss-contributivas');
    const cob = serie(d, 'ss-cobertura');
    if (!cot || !pen || !cob) return null;
    const last = lastLabel(pts(cob)) ?? '';
    const v = cob.values[cob.labels.indexOf(last)] ?? null;
    return {
      headline: {
        value: v === null ? 'Sin dato' : formatPct(v, 1),
        label: `del gasto en pensiones contributivas equivale a lo ingresado por cotizaciones (${last})`,
        kind: 'calculo',
      },
      summary: `En ${last}, los ingresos por cotizaciones equivalieron al ${v === null ? '—' : formatPct(v, 1)} del gasto en pensiones contributivas. La comparación incluye cotizaciones destinadas a otras prestaciones.`,
      charts: [
        {
          type: 'lineas',
          title: 'Ingresos por cotizaciones y gasto en pensiones contributivas',
          unit: 'Millones de euros corrientes',
          includeZero: true,
          digits: 0,
          series: [
            {
              name: 'Cotizaciones',
              points: pts(cot),
              kind: 'oficial',
              unit: 'millones €',
            },
            {
              name: 'Pensiones contributivas',
              points: pts(pen),
              kind: 'oficial',
              unit: 'millones €',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Qué dicen otras instituciones',
          columns: ['Fuente', 'Medida', 'Valor', 'Tipo'],
          rows: [
            {
              label: 'Esta web',
              values: ['Cotizaciones / pensiones contributivas', v === null ? '—' : formatPct(v, 1) + ' (' + last + ')', 'Cálculo propio'],
              source: { label: cot.sourceLabel, url: cot.sourceUrl },
            },
            {
              label: 'FEDEA',
              values: ['Cotizaciones / todo el gasto contributivo', 'Menos de 3/4', 'Estimación'],
              source: {
                label: 'FEDEA, noviembre de 2026',
                url: PENSIONES_LARGO_PLAZO.fedea,
              },
            },
            {
              label: 'AIReF',
              values: ['Gasto bruto en pensiones', PENSIONES_LARGO_PLAZO.gasto2025 + ' % del PIB (2025)', 'Dato'],
              source: {
                label: 'AIReF, mayo de 2026',
                url: PENSIONES_LARGO_PLAZO.airef,
              },
            },
            {
              label: 'AIReF',
              values: ['Gasto bruto en pensiones', formatNumber(PENSIONES_LARGO_PLAZO.gasto2050, 1) + ' % del PIB (2050)', 'Proyección'],
              source: {
                label: 'AIReF, mayo de 2026',
                url: PENSIONES_LARGO_PLAZO.airef,
              },
            },
          ],
          note: 'Las cifras no se contradicen: cada una divide magnitudes distintas. La proyección de AIReF depende de sus supuestos.',
        },
      ],
      notes: [
        PENSIONES_LARGO_PLAZO.fedeaTexto,
        'El sistema recibe además transferencias del Estado; que las cotizaciones no cubran todo el gasto no implica impago de pensiones.',
      ],
      evidence: [
        {
          name: 'Cotizaciones respecto del gasto en pensiones',
          points: pts(cob),
          kind: 'calculo',
          unit: '%',
        },
      ],
      period: last,
    };
  },
};
