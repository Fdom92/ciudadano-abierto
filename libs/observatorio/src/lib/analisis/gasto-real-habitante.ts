import { AnalysisDefinition, change, commonLabels, lastLabel, only, signedPct } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { aEurosDe, D, FUENTE_COFOG, gastoFuncion, porHabitante, pts, serie } from './comun';

/** Gasto real por habitante de una función COFOG, en euros del año `base`. */
export const gastoRealPorHabitante = (d: D, id: string, base: string) => aEurosDe(d, porHabitante(d, gastoFuncion(d, id)), base);

export const gastoRealHabitante: AnalysisDefinition<D> = {
  id: 'gasto-real-habitante',
  title: 'Gasto público real por habitante',
  question: '¿Gastan más las administraciones por cada habitante, descontada la inflación?',
  description:
    'Divide el gasto de todas las administraciones públicas entre la población y lo expresa en euros de hoy, en total y en sanidad, educación y vejez.',
  category: 'Fiscalidad y dinero público',
  datasets: ['cuentas', 'historico'],
  keywords: ['gasto publico por habitante', 'gasto real', 'gasto por persona', 'gasto sanitario por habitante', 'gasto educativo por habitante'],
  method:
    'Gasto de las administraciones públicas (S13) por funciones COFOG en euros corrientes (Eurostat gov_10a_exp), dividido entre la población media del año (media de residentes a 1 de enero de ese año y del siguiente, Eurostat demo_gind) y pasado a euros del último año con el IPCA armonizado medio anual (cálculo propio).',
  limitations: [
    'Deflactar con el IPCA mide el poder de compra del gasto en bienes de consumo; los costes de los servicios públicos (sueldos, medicamentos) pueden evolucionar de otra forma.',
    'Más gasto no equivale a mejores servicios: depende de la eficiencia y de las necesidades (por ejemplo, el envejecimiento).',
    'El último año del gasto puede ser provisional.',
  ],
  sources: [FUENTE_COFOG],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const year = lastLabel(gastoFuncion(d, 'TOTAL'));
    if (!year) return null;
    const total = gastoRealPorHabitante(d, 'TOTAL', year);
    const funciones = [
      ['GF07', 'Sanidad'],
      ['GF09', 'Educación'],
      ['GF1002', 'Vejez'],
    ].map(([id, name]) => ({ name, points: gastoRealPorHabitante(d, id, year) }));
    const labels = commonLabels(total, ...funciones.map((f) => f.points));
    const first = labels[0];
    const last = labels.at(-1);
    if (!first || !last) return null;
    const vt = total.find((p) => p.label === last)?.value ?? 0;
    const ct = change(total, first, last) ?? 0;
    const cambios = funciones.map((f) => `${f.name.toLowerCase()}, ${signedPct(change(f.points, first, last) ?? 0)}`).join('; ');
    return {
      headline: {
        value: formatNumber(vt, 0) + ' €',
        label: `de gasto público por habitante en ${last}, en euros de ${year} (${signedPct(ct)} desde ${first})`,
        kind: 'calculo',
      },
      summary: `Descontada la inflación, el gasto público por habitante varió ${signedPct(ct)} entre ${first} y ${last}. Por funciones: ${cambios}.`,
      charts: [
        {
          type: 'lineas',
          title: 'Gasto público total por habitante',
          unit: `€ de ${year} por habitante · cálculo propio con Eurostat`,
          digits: 0,
          markers: HITOS,
          series: [{ name: 'Gasto total', points: only(total, labels), kind: 'calculo', unit: '€ por habitante' }],
        },
        {
          type: 'lineas',
          title: 'Sanidad, educación y vejez por habitante',
          unit: `€ de ${year} por habitante · cálculo propio con Eurostat`,
          digits: 0,
          markers: HITOS,
          series: funciones.map((f) => ({ name: f.name, points: only(f.points, labels), kind: 'calculo' as const, unit: '€ por habitante' })),
        },
      ],
      notes: [
        'En 2020 el gasto sube y la economía cae: por eso el gasto en % del PIB y el gasto por habitante cuentan historias distintas.',
        '«Vejez» es la función COFOG 10.2 (sobre todo pensiones de jubilación); no incluye viudedad ni incapacidad.',
      ],
      evidence: [
        { name: 'Gasto público total', points: gastoFuncion(d, 'TOTAL'), kind: 'oficial', unit: '€ corrientes' },
        ...['poblacion-residente', 'inflacion-armonizada'].flatMap((id) => {
          const x = serie(d, id);
          return x ? [{ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit }] : [];
        }),
      ],
      period: last,
    };
  },
};
