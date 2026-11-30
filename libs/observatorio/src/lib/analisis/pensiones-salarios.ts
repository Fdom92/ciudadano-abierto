import { AnalysisDefinition, change, commonLabels, indexBase100, only, Point, signedPct } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { aEurosDe, D, fila, mapa, n1, pts, serie } from './comun';

/** Pensión mensual en 14 pagas prorrateada a 12, para compararla con el salario mensual con pagas extra prorrateadas. */
const prorrateo = (p: Point[]): Point[] => p.map((x) => ({ label: x.label, value: x.value === null ? null : (x.value * 14) / 12 }));

export const pensionesSalarios: AnalysisDefinition<D> = {
  id: 'pensiones-salarios',
  title: 'Pensiones frente a salarios',
  question: '¿Cómo evolucionan salarios y pensiones?',
  description: 'Compara la pensión media de jubilación con el salario medio y mediano, en euros de hoy y en crecimiento desde el primer año común.',
  category: 'Pensiones',
  featured: true,
  datasets: ['calidad', 'historico'],
  keywords: ['pension media', 'salario medio', 'jubilados', 'pensiones y salarios', 'revalorizacion', 'pension jubilacion'],
  method:
    'Pensión media de jubilación a 31 de diciembre (Seguridad Social), que se cobra en 14 pagas, multiplicada por 14/12 para compararla con el salario bruto mensual con pagas extra prorrateadas (INE). Pensión / salario × 100 (cálculo propio). Euros de hoy con el IPCA armonizado anual (Eurostat).',
  limitations: [
    'La pensión es bruta y el salario también: ninguno descuenta el IRPF, y los pensionistas no pagan cotizaciones.',
    'La pensión media mezcla pensiones de quienes cotizaron con salarios de hace décadas con las de las nuevas jubilaciones, más altas.',
    'Solo hay cuatro años comunes (desde 2022) con las series descargadas; la serie de pensiones anterior está en los históricos de la Seguridad Social.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const pj = serie(d, 'pension-media-jubilacion');
    const pt = serie(d, 'pension-media');
    const sm = serie(d, 'sueldo-medio');
    const sd = serie(d, 'sueldo-mediano');
    if (!pj || !pt || !sm || !sd) return null;
    const pen = prorrateo(pts(pj));
    const labels = commonLabels(pen, pts(sm), pts(sd));
    const base = labels[0];
    const last = labels.at(-1);
    if (!base || !last) return null;
    const mp = mapa(pen);
    const mm = mapa(pts(sm));
    const md = mapa(pts(sd));
    const ratio = (y: string, m: Map<string, number>) => ((mp.get(y) as number) / (m.get(y) as number)) * 100;
    const ix = (p: Point[]) => only(indexBase100(p, base), labels);
    const real = (p: Point[]) => only(aEurosDe(d, p, last), labels);
    const cp = change(pen, base, last) ?? 0;
    const cs = change(pts(sm), base, last) ?? 0;
    const cd = change(pts(sd), base, last) ?? 0;
    return {
      headline: {
        value: n1(ratio(last, md)) + ' %',
        label: `del salario mediano equivale la pensión media de jubilación en ${last} (prorrateada a 12 meses)`,
        kind: 'calculo',
      },
      summary:
        `En ${last}, la pensión media de jubilación fue de ${formatNumber(pj.values[pj.labels.indexOf(last)] as number, 0)} € en 14 pagas (${formatNumber(mp.get(last) as number, 0)} € al mes prorrateada), ` +
        `el ${n1(ratio(last, md))} % del salario mediano y el ${n1(ratio(last, mm))} % del medio. Entre ${base} y ${last}, la pensión media de jubilación varió ${signedPct(cp)}; el salario medio, ${signedPct(cs)}, y el mediano, ${signedPct(cd)}.`,
      charts: [
        {
          type: 'indice-base-100',
          title: 'Pensión de jubilación y salarios',
          unit: `Índice ${base} = 100 · cálculo propio con Seguridad Social e INE`,
          gap: true,
          series: [
            { name: 'Pensión media de jubilación', points: ix(pen), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Salario mediano', points: ix(pts(sd)), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Salario medio', points: ix(pts(sm)), kind: 'calculo', unit: `Índice ${base} = 100` },
          ],
        },
        {
          type: 'lineas',
          title: 'En euros de hoy, al mes',
          unit: `€ de ${last} al mes · pensión prorrateada a 12 pagas · cálculo propio`,
          digits: 0,
          series: [
            { name: 'Salario medio', points: real(pts(sm)), kind: 'calculo', unit: '€/mes' },
            { name: 'Salario mediano', points: real(pts(sd)), kind: 'calculo', unit: '€/mes' },
            { name: 'Pensión media de jubilación', points: real(pen), kind: 'calculo', unit: '€/mes' },
            { name: 'Pensión media (todas)', points: real(prorrateo(pts(pt))), kind: 'calculo', unit: '€/mes' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Otras cifras del sistema de pensiones',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Pensiones contributivas en vigor', serie(d, 'numero-pensiones'), 0),
            fila('Pensión contributiva media (todas las clases, 14 pagas)', pt, 0),
            fila('Gasto público en protección de la vejez', serie(d, 'gasto-vejez')),
          ],
          note: 'La pensión media de todas las clases incluye viudedad, orfandad e incapacidad, de cuantías distintas a la jubilación.',
        },
      ],
      notes: [
        'La pensión se prorratea a 12 meses (× 14/12) porque el salario del INE ya reparte las pagas extra entre los 12 meses.',
        'La pensión media cambia por dos vías: la revalorización de las pensiones existentes y la diferencia entre las pensiones que se dan de alta y las que se dan de baja. Esta serie no separa ambas.',
      ],
      evidence: [pj, pt, sm, sd].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
