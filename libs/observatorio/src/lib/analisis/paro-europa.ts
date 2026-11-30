import { AnalysisDefinition, toPoints } from '@ca/analysis';
import { formatPct } from '@ca/utilities';
import type { Serie } from '../serie';
import { HITOS } from '../editorial';
import { D, fila, pts, serie, ultimo } from './comun';

export const paroEuropa: AnalysisDefinition<D> = {
  id: 'paro-europa',
  title: 'Paro en España frente a la UE',
  question: '¿Cuánta gente busca trabajo y no lo encuentra?',
  description: 'Compara la tasa de paro y la de paro juvenil de España con la media de la UE-27, con la misma definición de Eurostat.',
  category: 'Empleo',
  featured: true,
  datasets: ['historico', 'calidad'],
  keywords: ['paro', 'desempleo', 'sin trabajo', 'paro juvenil', 'parados'],
  method:
    'Tasas de paro anuales de Eurostat (une_rt_a) para España y la UE-27, misma definición de la OIT. La cifra destacada es la tasa de paro de la EPA del último trimestre publicado (INE).',
  limitations: [
    'La tasa de paro de la EPA es una encuesta; el paro registrado del SEPE cuenta inscripciones y da cifras distintas.',
    'La tasa trimestral no está desestacionalizada: compara el mismo trimestre de cada año.',
    'Las tasas de paro juvenil se calculan sobre los jóvenes activos, no sobre todos los jóvenes.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const pa = serie(d, 'paro-anual');
    const pj = serie(d, 'paro-joven');
    const pt = ultimo(serie(d, 'paro-trimestral'));
    const es = ultimo(pa);
    const ue = ultimo(pa, true);
    if (!pa || !es || !ue) return null;
    const doble = (s: Serie) => [
      {
        name: 'España',
        points: pts(s),
        kind: 'oficial' as const,
        unit: s.unit,
      },
      {
        name: 'UE-27',
        points: toPoints(s.labels, s.euValues ?? []),
        kind: 'oficial' as const,
        unit: s.unit,
      },
    ];
    return {
      headline: pt
        ? {
            value: formatPct(pt.value, 2),
            label: `de la población activa está en paro según la EPA (${pt.label})`,
            kind: 'oficial',
          }
        : {
            value: formatPct(es.value, 1),
            label: `tasa de paro (${es.label})`,
            kind: 'oficial',
          },
      summary:
        `En ${es.label}, la tasa de paro anual fue del ${formatPct(es.value, 1)} en España y del ${formatPct(ue.value, 1)} en la UE-27.` +
        (pj
          ? ` Entre los menores de 25 años activos, ${formatPct(ultimo(pj)?.value ?? NaN, 1)} frente a ${formatPct(ultimo(pj, true)?.value ?? NaN, 1)}.`
          : ''),
      charts: [
        {
          type: 'lineas',
          title: 'Tasa de paro: España y UE-27',
          unit: '% de la población activa · Eurostat',
          series: doble(pa),
          gap: true,
          markers: HITOS,
          includeZero: true,
        },
        ...(pj
          ? [
              {
                type: 'lineas' as const,
                title: 'Paro juvenil (menores de 25 años): España y UE-27',
                unit: '% de los jóvenes activos · Eurostat',
                series: doble(pj),
                gap: true,
                includeZero: true,
              },
            ]
          : []),
      ],
      contrasts: [
        {
          title: 'El paro medido de distintas formas',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Tasa de paro trimestral (EPA)', serie(d, 'paro-trimestral'), 2),
            fila('Tasa de paro anual (Eurostat)', pa),
            fila('Paro juvenil', pj),
            fila('Paro de larga duración', serie(d, 'paro-larga-duracion')),
          ],
          note: 'La EPA (INE) y Eurostat usan la misma definición; la diferencia entre la cifra trimestral y la anual se debe al periodo. El paro registrado del SEPE es otra medida y está en «Tu territorio».',
        },
      ],
      notes: [
        'La zona sombreada es la diferencia entre la tasa de España y la media europea.',
        'Una tasa de paro más baja puede deberse a más empleo o a menos personas buscando trabajo: conviene mirarla junto a la ocupación.',
      ],
      evidence: [],
      period: es.label,
    };
  },
};
