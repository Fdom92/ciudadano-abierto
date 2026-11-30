import { AnalysisDefinition, per100 } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { RECAUDACION } from '../editorial';
import { D, fila, n1, pts, serie, ultimo } from './comun';

/** «del IRPF», «del impuesto de sociedades»… */
const NOMBRE: Record<string, string> = {
  IRPF: 'del IRPF',
  IVA: 'del IVA',
  Sociedades: 'del impuesto de sociedades',
  'Impuestos especiales': 'de los impuestos especiales',
  Resto: 'del resto',
};
const de = (l: string) => NOMBRE[l] ?? 'de ' + l;

export const recaudacionImpuestos: AnalysisDefinition<D> = {
  id: 'recaudacion-impuestos',
  title: 'Recaudación desglosada por impuestos',
  question: '¿De qué impuestos sale el dinero?',
  description:
    'Reparte la recaudación de la Agencia Tributaria por impuestos y muestra cómo han evolucionado desde 2000 los grandes impuestos y las cotizaciones, frente a Europa.',
  category: 'Fiscalidad y dinero público',
  datasets: ['historico'],
  keywords: ['recaudacion', 'impuestos', 'irpf', 'iva', 'sociedades', 'de donde sale el dinero', 'presion fiscal'],
  method:
    'Recaudación tributaria neta de devoluciones de 2025 por impuestos (AEAT, informe mensual de diciembre, cuadro 1.2). Cada impuesto se divide entre el total y se multiplica por 100 (cálculo propio). La evolución desde 2000 (impuestos sobre la renta de los hogares, sobre los beneficios de las empresas, IVA y cotizaciones sociales, en % del PIB) y la presión fiscal total proceden de Eurostat (gov_10a_taxag).',
  limitations: [
    'La recaudación de la AEAT no incluye cotizaciones sociales, tributos propios de comunidades ni impuestos locales.',
    'Incluye la parte de IRPF e IVA que después se transfiere a comunidades autónomas y ayuntamientos.',
    'La presión fiscal mide la recaudación sobre el PIB, no lo que paga cada persona.',
  ],
  sources: [{ label: 'AEAT · informe de recaudación, cuadro 1.2', url: RECAUDACION.source }],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const rows = RECAUDACION.rows.filter(([n]) => n !== 'TOTAL');
    const total = RECAUDACION.rows.find(([n]) => n === 'TOTAL');
    const pf = serie(d, 'presion-fiscal');
    if (!total || !pf) return null;
    const bars = per100(
      rows.map(([label, , v]) => ({ label, value: v })),
      total[2],
    )
      .sort((a, b) => b.value - a.value)
      .map((b) => ({ ...b, kind: 'calculo' as const }));
    const es = ultimo(pf);
    const ue = ultimo(pf, true);
    return {
      headline: {
        value: n1(bars[0].value) + ' €',
        label: `de cada 100 € que recaudó la Agencia Tributaria en 2025 vinieron ${de(bars[0].label)}`,
        kind: 'calculo',
      },
      summary:
        `En 2025, la Agencia Tributaria recaudó ${formatNumber(total[2], 0)} millones de euros: de cada 100 €, ${n1(bars[0].value)} ${de(bars[0].label)}, ${n1(bars[1].value)} ${de(bars[1].label)} y ${n1(bars[2].value)} ${de(bars[2].label)}.` +
        (es && ue
          ? ` Contando cotizaciones y todos los tributos, la presión fiscal fue del ${n1(es.value)} % del PIB en ${es.label} (UE-27: ${n1(ue.value)} %).`
          : ''),
      charts: [
        {
          type: 'barras',
          title: 'Cada 100 € recaudados por la Agencia Tributaria en 2025',
          unit: '€ de cada 100 · cálculo propio con la AEAT',
          bars,
          suffix: ' €',
        },
        {
          type: 'lineas',
          title: 'Grandes impuestos y cotizaciones desde 2000',
          unit: '% del PIB · Eurostat (todas las administraciones)',
          includeZero: true,
          series: (
            [
              ['cotizaciones-sociales', 'Cotizaciones sociales'],
              ['recaudacion-renta-hogares', 'Renta de los hogares (IRPF)'],
              ['iva', 'IVA'],
              ['recaudacion-sociedades', 'Beneficios de las empresas'],
            ] as const
          ).flatMap(([id, name]) => {
            const x = serie(d, id);
            return x ? [{ name, points: pts(x), kind: 'oficial' as const, unit: '% del PIB' }] : [];
          }),
        },
        {
          type: 'lineas',
          title: 'Presión fiscal',
          unit: 'Impuestos y cotizaciones, % del PIB · Eurostat',
          gap: true,
          series: [
            { name: 'España', points: pts(pf), kind: 'oficial', unit: '% del PIB' },
            { name: 'UE-27', points: pf.labels.map((label, i) => ({ label, value: pf.euValues?.[i] ?? null })), kind: 'oficial', unit: '% del PIB' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Variación entre 2024 y 2025 (AEAT)',
          columns: ['Impuesto', '2024', '2025', 'Unidad'],
          rows: RECAUDACION.rows.map(([n, a, b]) => ({
            label: n,
            values: [formatNumber(a, 0), formatNumber(b, 0), 'M€'],
            source: { label: 'AEAT · cuadro 1.2', url: RECAUDACION.source },
          })),
          note: RECAUDACION.note,
        },
        {
          title: 'Impuestos en Eurostat frente a la UE-27',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Impuestos sobre la renta de los hogares', serie(d, 'recaudacion-renta-hogares')),
            fila('Impuestos sobre los beneficios de las empresas', serie(d, 'recaudacion-sociedades')),
            fila('IVA', serie(d, 'iva')),
            fila('Cotizaciones sociales netas', serie(d, 'cotizaciones-sociales')),
          ],
        },
      ],
      notes: [
        '«Resto» agrupa los demás conceptos del informe de recaudación de la AEAT.',
        'La comparación de la presión fiscal con Europa no dice nada sobre qué servicios se reciben a cambio.',
      ],
      evidence: [
        { name: 'Recaudación AEAT 2025', points: RECAUDACION.rows.map(([label, , v]) => ({ label, value: v })), kind: 'oficial', unit: 'M€' },
        { name: pf.name, points: pts(pf), kind: 'oficial', unit: pf.unit },
      ],
      period: '2025',
    };
  },
};
