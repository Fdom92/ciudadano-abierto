import { AnalysisDefinition, change, commonLabels, indexBase100, only, Point, signedPct } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { aEurosDe, D, fila, mapa, n1, pts, serie } from './comun';

/** Pensión mensual en 14 pagas prorrateada a 12, para compararla con el salario anual repartido en 12 meses. */
const prorrateo = (p: Point[]): Point[] => p.map((x) => ({ label: x.label, value: x.value === null ? null : (x.value * 14) / 12 }));
/** Ganancia anual de la Encuesta de Estructura Salarial repartida en 12 meses. */
const alMes = (p: Point[]): Point[] => p.map((x) => ({ label: x.label, value: x.value === null ? null : x.value / 12 }));

export const pensionesSalarios: AnalysisDefinition<D> = {
  id: 'pensiones-salarios',
  title: 'Pensiones frente a salarios',
  question: '¿Cómo evolucionan salarios y pensiones?',
  description:
    'Compara la pensión media de jubilación con el salario medio y mediano desde 2008, en euros de hoy y en crecimiento desde el primer año común.',
  category: 'Pensiones',
  featured: true,
  datasets: ['calidad', 'historico'],
  keywords: ['pension media', 'salario medio', 'jubilados', 'pensiones y salarios', 'revalorizacion', 'pension jubilacion'],
  method:
    'Pensión media de jubilación a 1 de diciembre de cada año (Seguridad Social, histórico de estadísticas), que se cobra en 14 pagas, multiplicada por 14/12. ' +
    'Ganancia bruta anual media y mediana por trabajador (INE, Encuesta Anual de Estructura Salarial) dividida entre 12. Pensión / salario × 100 (cálculo propio). ' +
    'Euros de hoy con el IPCA armonizado anual (Eurostat).',
  limitations: [
    'La pensión es bruta y el salario también: ninguno descuenta el IRPF, y los pensionistas no pagan cotizaciones.',
    'La pensión media mezcla pensiones de quienes cotizaron con salarios de hace décadas con las de las nuevas jubilaciones, más altas.',
    'La Encuesta de Estructura Salarial se publica con unos dos años de retraso: el último año común es anterior al último de pensiones.',
    'El salario incluye a quienes trabajan a tiempo parcial o solo parte del año, lo que baja la media y la mediana.',
  ],
  sources: [],
  updated: '2026-12-07',
  status: 'publicado',
  compute: (d) => {
    const pj = serie(d, 'pension-media-jubilacion-1dic');
    const pt = serie(d, 'pension-media-1dic');
    const sm = serie(d, 'salario-medio-anual');
    const sd = serie(d, 'salario-mediano-anual');
    if (!pj || !pt || !sm || !sd) return null;
    const pen = prorrateo(pts(pj));
    const med = alMes(pts(sm));
    const mdn = alMes(pts(sd));
    const labels = commonLabels(pen, med, mdn);
    const base = labels[0];
    const last = labels.at(-1);
    if (!base || !last) return null;
    const mp = mapa(pen);
    const ratio = (y: string, p: Point[]) => ((mp.get(y) as number) / (mapa(p).get(y) as number)) * 100;
    const ix = (p: Point[]) => only(indexBase100(p, base), labels);
    const real = (p: Point[]) => only(aEurosDe(d, p, last), labels);
    const cp = change(pen, base, last) ?? 0;
    const cs = change(med, base, last) ?? 0;
    const cd = change(mdn, base, last) ?? 0;
    return {
      headline: {
        value: n1(ratio(last, mdn)) + ' %',
        label: `del salario mediano equivale la pensión media de jubilación en ${last} (las dos repartidas en 12 meses)`,
        kind: 'calculo',
      },
      summary:
        `En ${last}, la pensión media de jubilación era de ${formatNumber(pj.values[pj.labels.indexOf(last)] as number, 0)} € en 14 pagas (${formatNumber(mp.get(last) as number, 0)} € al mes repartida en 12), ` +
        `el ${n1(ratio(last, mdn))} % del salario mediano y el ${n1(ratio(last, med))} % del medio (en ${base}: ${n1(ratio(base, mdn))} % y ${n1(ratio(base, med))} %). ` +
        `Entre ${base} y ${last}, la pensión media de jubilación varió ${signedPct(cp)}; el salario medio, ${signedPct(cs)}, y el mediano, ${signedPct(cd)}, en euros corrientes.`,
      charts: [
        {
          type: 'indice-base-100',
          title: 'Pensión de jubilación y salarios',
          unit: `Índice ${base} = 100 · cálculo propio con Seguridad Social e INE`,
          gap: true,
          series: [
            { name: 'Pensión media de jubilación', points: ix(pen), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Salario mediano', points: ix(mdn), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Salario medio', points: ix(med), kind: 'calculo', unit: `Índice ${base} = 100` },
          ],
        },
        {
          type: 'lineas',
          title: 'En euros de hoy, al mes',
          unit: `€ de ${last} al mes, repartidos en 12 meses · cálculo propio`,
          digits: 0,
          series: [
            { name: 'Salario medio', points: real(med), kind: 'calculo', unit: '€/mes' },
            { name: 'Salario mediano', points: real(mdn), kind: 'calculo', unit: '€/mes' },
            { name: 'Pensión media de jubilación', points: real(pen), kind: 'calculo', unit: '€/mes' },
            { name: 'Pensión media (todas las clases)', points: real(prorrateo(pts(pt))), kind: 'calculo', unit: '€/mes' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Otras cifras del sistema de pensiones',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Pensiones contributivas en vigor', serie(d, 'numero-pensiones'), 0),
            fila('Pensión media de jubilación a 31 de diciembre (libro mensual)', serie(d, 'pension-media-jubilacion'), 0),
            fila('Tasa de sustitución agregada (pensión mediana 65-74 / ingresos del trabajo 50-59)', serie(d, 'tasa-sustitucion-pensiones'), 2),
            fila('Gasto público en protección de la vejez', serie(d, 'gasto-vejez')),
          ],
          note: 'La tasa de sustitución de Eurostat compara rentas medianas de la encuesta de condiciones de vida, no la pensión media de la Seguridad Social.',
        },
      ],
      notes: [
        'La pensión se multiplica por 14/12 y el salario anual se divide entre 12 para comparar el mismo periodo.',
        'La pensión media cambia por dos vías: la revalorización de las pensiones existentes y la diferencia entre las pensiones que se dan de alta y las que se dan de baja. Esta serie no separa ambas.',
        'La cifra a 1 de diciembre es anterior a la revalorización de enero y difiere unas décimas de la de 31 de diciembre del libro mensual; por eso no se mezclan.',
        'Con otras medidas la comparación cambia: el análisis «Poder adquisitivo: depende de la medida» lo muestra.',
      ],
      evidence: [pj, pt, sm, sd].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
