import { AnalysisDefinition, lastLabel, per100, signedPct, toPoints } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { RECAUDACION } from '../editorial';
import { D, n1 } from './comun';

export const cada100Euros: AnalysisDefinition<D> = {
  id: 'cada-100-euros',
  title: 'Distribución de cada 100 euros de gasto público',
  question: '¿A qué se destina cada 100 euros de gasto público?',
  description: 'Reparte el gasto de todas las administraciones públicas por funciones (clasificación COFOG) en el último año con dato.',
  category: 'Fiscalidad y dinero público',
  featured: true,
  datasets: ['cuentas'],
  keywords: ['gasto publico', 'donde van mis impuestos', 'donde va el dinero', 'a donde va el dinero', 'cada 100 euros', 'en que se gasta', 'presupuesto'],
  method:
    'Gasto total de las administraciones públicas (sector S13) por función, en millones de euros corrientes (Eurostat gov_10a_exp). Cada función se divide entre el gasto total del mismo año y se multiplica por 100.',
  limitations: [
    'Incluye a todas las administraciones (Estado, comunidades, entidades locales y Seguridad Social).',
    'Las funciones agrupan partidas muy distintas: «Protección social» incluye pensiones, desempleo y otras prestaciones.',
    'El último año puede ser provisional.',
  ],
  sources: [
    {
      label: 'Eurostat · gov_10a_exp (gasto público por funciones)',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=es',
    },
  ],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const c = d['cuentas'] as
      | {
          labels: string[];
          series: { id: string; name: string; values: (number | null)[] }[];
        }
      | undefined;
    if (!c) return null;
    const total = c.series.find((s) => s.id === 'TOTAL');
    if (!total) return null;
    const year = lastLabel(toPoints(c.labels, total.values));
    if (!year) return null;
    const i = c.labels.indexOf(year);
    const funcs = c.series.filter((s) => /^GF\d{2}$/.test(s.id));
    const bars = per100(
      funcs.map((s) => ({ label: s.name, value: s.values[i] ?? null })),
      total.values[i] as number,
    )
      .sort((a, b) => b.value - a.value)
      .map((b) => ({ ...b, kind: 'calculo' as const }));
    const top = bars[0];
    return {
      headline: {
        value: formatNumber(top.value, 1) + ' €',
        label: `de cada 100 € de gasto público fueron a ${top.label} en ${year}`,
        kind: 'calculo',
      },
      summary: `En ${year}, de cada 100 euros de gasto de las administraciones públicas, ${n1(bars[0].value)} se destinaron a ${bars[0].label}, ${n1(bars[1].value)} a ${bars[1].label} y ${n1(bars[2].value)} a ${bars[2].label}.`,
      charts: [
        {
          type: 'barras',
          title: `Cada 100 euros de gasto público en ${year}`,
          unit: `Euros de cada 100 · cálculo propio con Eurostat (${year})`,
          bars,
          suffix: ' €',
        },
      ],
      contrasts: [
        {
          title: 'De dónde sale el dinero: recaudación tributaria de la AEAT',
          columns: ['Impuesto', '2024', '2025', 'Variación'],
          rows: RECAUDACION.rows.map(([n, a, b]) => ({
            label: n,
            values: [formatNumber(a, 0) + ' M€', formatNumber(b, 0) + ' M€', signedPct((b / a - 1) * 100)],
            source: {
              label: 'AEAT · informe de recaudación, cuadro 1.2',
              url: RECAUDACION.source,
            },
          })),
          note: RECAUDACION.note,
        },
      ],
      notes: [
        'El gasto de Eurostat incluye a todas las administraciones; la recaudación de la AEAT es solo una parte de los ingresos (faltan cotizaciones y tributos autonómicos y locales). No deben restarse entre sí.',
        'Una partida mayor no significa por sí sola un servicio mejor o peor: depende de la población atendida y de los precios.',
      ],
      evidence: funcs.map((s) => ({
        name: s.name,
        points: toPoints(c.labels, s.values),
        kind: 'oficial',
        unit: 'millones € corrientes',
      })),
      period: year,
    };
  },
};
