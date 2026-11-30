import { AnalysisDefinition, lastLabel } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, fila, FUENTE_COFOG, gastoFuncion, n1, pts, serie, ultimo } from './comun';

export const deudaIntereses: AnalysisDefinition<D> = {
  id: 'deuda-intereses',
  title: 'Deuda pública e intereses',
  question: '¿Cuánto nos cuesta la deuda pública?',
  description: 'Relaciona el tamaño de la deuda pública con lo que se paga cada año en intereses y con la parte del gasto que se llevan.',
  category: 'Fiscalidad y dinero público',
  datasets: ['historico', 'cuentas'],
  keywords: ['deuda publica', 'intereses de la deuda', 'coste de la deuda', 'endeudamiento', 'deficit'],
  method:
    'Deuda bruta consolidada de las administraciones públicas en % del PIB (Eurostat, procedimiento de déficit excesivo). Intereses = función COFOG 01.7 «Operaciones de deuda pública» del gasto de las administraciones (Eurostat gov_10a_exp). Intereses por cada 100 € de gasto = intereses / gasto total × 100 (cálculo propio).',
  limitations: [
    'Los intereses dependen de los tipos a los que se emitió la deuda en años anteriores, no solo de los actuales.',
    'La deuda en % del PIB baja si el PIB crece aunque la deuda en euros suba.',
    'El último año del gasto puede ser provisional.',
  ],
  sources: [FUENTE_COFOG],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const deuda = serie(d, 'deuda-pib');
    const total = gastoFuncion(d, 'TOTAL');
    const int = gastoFuncion(d, 'GF0107');
    const year = lastLabel(int);
    const de = ultimo(deuda);
    if (!deuda || !year || !de) return null;
    const mill = int.map((p) => ({ label: p.label, value: p.value === null ? null : p.value / 1e6 }));
    const por100 = int.flatMap((p) => {
      const t = total.find((x) => x.label === p.label)?.value;
      return p.value !== null && t ? [{ label: p.label, value: (p.value / t) * 100, kind: 'calculo' as const }] : [];
    });
    const ult = por100.at(-1);
    const max = por100.reduce((a, b) => (b.value > a.value ? b : a), por100[0]);
    if (!ult) return null;
    return {
      headline: {
        value: formatNumber((int.find((p) => p.label === year)?.value ?? 0) / 1e6, 0) + ' M€',
        label: `en intereses de la deuda en ${year}: ${n1(ult.value)} € de cada 100 € de gasto público`,
        kind: 'calculo',
      },
      summary:
        `La deuda pública era el ${n1(de.value)} % del PIB en ${de.label}. En ${year}, los intereses supusieron ${n1(ult.value)} € de cada 100 € de gasto; ` +
        `el máximo de la serie fue ${n1(max.value)} € en ${max.label}.`,
      charts: [
        {
          type: 'lineas',
          title: 'Deuda pública',
          unit: '% del PIB · Eurostat',
          gap: true,
          markers: HITOS,
          series: [
            { name: 'España', points: pts(deuda), kind: 'oficial', unit: '% del PIB' },
            { name: 'UE-27', points: deuda.labels.map((label, i) => ({ label, value: deuda.euValues?.[i] ?? null })), kind: 'oficial', unit: '% del PIB' },
          ],
        },
        {
          type: 'lineas',
          title: 'Intereses pagados cada año',
          unit: 'Millones de € corrientes · Eurostat',
          includeZero: true,
          digits: 0,
          markers: HITOS,
          series: [{ name: 'Intereses', points: mill, kind: 'oficial', unit: 'M€' }],
        },
        { type: 'barras', title: 'Intereses por cada 100 € de gasto público', unit: '€ de cada 100 · cálculo propio', bars: por100.slice(-12), suffix: ' €' },
      ],
      contrasts: [
        {
          title: 'Otras medidas de las cuentas públicas',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Deuda pública en euros', serie(d, 'deuda-euros'), 0),
            fila('Saldo presupuestario (déficit si es negativo)', serie(d, 'saldo-publico')),
            fila('Gasto público total', serie(d, 'gasto-publico')),
          ],
        },
      ],
      notes: [
        'Se comparan intereses y gasto del mismo año y del mismo conjunto de administraciones.',
        'Marcar la crisis de 2008 no implica que explique toda la subida de la deuda.',
      ],
      evidence: [
        { name: deuda.name, points: pts(deuda), kind: 'oficial', unit: deuda.unit },
        { name: 'Intereses (COFOG 01.7)', points: mill, kind: 'oficial', unit: 'M€' },
      ],
      period: year,
    };
  },
};
