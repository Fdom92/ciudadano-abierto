import { AnalysisDefinition, change, commonLabels, indexBase100, only, signedPct } from '@ca/analysis';
import { HITOS } from '../editorial';
import { aEurosDe, D, fila, pts, serie } from './comun';

export const productividadSalarios: AnalysisDefinition<D> = {
  id: 'productividad-salarios',
  title: 'Productividad frente a remuneración real',
  question: '¿Llega al trabajador la riqueza que genera?',
  description: 'Compara cuánto ha crecido lo que se produce por hora trabajada con lo que crece la remuneración por hora descontada la inflación.',
  category: 'Economía y poder adquisitivo',
  datasets: ['historico'],
  keywords: ['productividad', 'salarios reales', 'reparto de la riqueza', 'remuneracion', 'coste laboral por hora'],
  method:
    'Productividad real por hora trabajada (PIB en volumen por hora, Eurostat nama_10_lp_ulc). Remuneración de asalariados por hora (incluye cotizaciones a cargo de la empresa) pasada a euros constantes con el IPCA armonizado (cálculo propio). Ambas en índice con base en el primer año común = 100.',
  limitations: [
    'La remuneración se deflacta con los precios de consumo y la productividad con los precios de producción: si unos suben más que otros, la comparación cambia.',
    'La remuneración incluye las cotizaciones sociales de la empresa: no es el salario que recibe el trabajador.',
    'Los cambios en la composición del empleo (más o menos empleo de baja productividad) mueven ambas series.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const pr = serie(d, 'productividad-hora');
    const rm = serie(d, 'remuneracion-hora');
    if (!pr || !rm) return null;
    const ultimoRm = rm.labels.filter((_, i) => typeof rm.values[i] === 'number').at(-1);
    if (!ultimoRm) return null;
    const real = aEurosDe(d, pts(rm), ultimoRm);
    const labels = commonLabels(pts(pr), real);
    const base = labels[0];
    const last = labels.at(-1);
    if (!base || !last) return null;
    const ip = only(indexBase100(pts(pr), base), labels);
    const ir = only(indexBase100(real, base), labels);
    const cp = change(ip, base, last) ?? 0;
    const cr = change(ir, base, last) ?? 0;
    return {
      headline: {
        value: signedPct(cp),
        label: `productividad por hora entre ${base} y ${last}, frente a ${signedPct(cr)} de remuneración real por hora`,
        kind: 'calculo',
      },
      summary: `Entre ${base} y ${last}, lo que se produce por hora trabajada creció ${signedPct(cp)} y la remuneración por hora, descontada la inflación, ${signedPct(cr)}.`,
      charts: [
        {
          type: 'indice-base-100',
          title: 'Productividad y remuneración real por hora',
          unit: `Índice ${base} = 100 · cálculo propio con Eurostat`,
          gap: true,
          markers: HITOS,
          series: [
            { name: 'Productividad por hora', points: ip, kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Remuneración real por hora', points: ir, kind: 'calculo', unit: `Índice ${base} = 100` },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Últimos datos',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Remuneración por hora (nominal)', rm),
            fila('Productividad real por hora', pr),
            fila('Salario mediano en euros de 2025', serie(d, 'mediana-real'), 0),
          ],
        },
      ],
      notes: [
        'Si la remuneración real crece menos que la productividad, la parte de la riqueza que va a los salarios baja; si crece más, sube.',
        'Los saltos de 2020 y 2021 coinciden con la pandemia; marcar un hecho no implica que explique toda la variación.',
      ],
      evidence: [pr, rm].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
