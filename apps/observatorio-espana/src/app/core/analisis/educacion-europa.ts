import { AnalysisDefinition, toPoints } from '@ca/analysis';
import { formatNumber, formatPct } from '@ca/utilities';
import { HITOS, OCDE } from '../editorial';
import { D, fila, pts, serie, ultimo } from './comun';

export const educacionEuropa: AnalysisDefinition<D> = {
  id: 'educacion-europa',
  title: 'Educación en España frente a Europa y la OCDE',
  question: '¿Cuántos jóvenes dejan los estudios antes de tiempo?',
  description: 'Compara el abandono educativo temprano de España con la UE-27 y la formación de la población con la media de la OCDE.',
  category: 'Servicios públicos y bienestar',
  featured: true,
  datasets: ['historico'],
  keywords: ['educacion', 'abandono escolar', 'estudios', 'universidad', 'fracaso escolar'],
  method:
    'Abandono educativo temprano (Eurostat, edat_lfse_14): jóvenes de 18 a 24 años que no han terminado la segunda etapa de secundaria y no siguen formándose. Comparativa con la OCDE de Panorama de la educación 2026.',
  limitations: [
    'Reducir el abandono no equivale a igualar el nivel de aprendizaje.',
    'Las cohortes y definiciones de Eurostat y la OCDE son distintas: no se restan entre sí.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const ab = serie(d, 'abandono-educativo');
    const es = ultimo(ab);
    const ue = ultimo(ab, true);
    if (!ab || !es) return null;
    const ini = pts(ab).find((p) => p.value !== null);
    const o = OCDE['Educación'];
    return {
      headline: {
        value: formatPct(es.value, 1),
        label: `de los jóvenes de 18 a 24 años dejó los estudios sin terminar la secundaria postobligatoria (${es.label})`,
        kind: 'oficial',
      },
      summary:
        `El abandono educativo temprano pasó del ${formatPct(ini?.value ?? NaN, 1)} en ${ini?.label} al ${formatPct(es.value, 1)} en ${es.label}` +
        (ue ? `; la media de la UE-27 es del ${formatPct(ue.value, 1)}.` : '.'),
      charts: [
        {
          type: 'lineas',
          title: 'Abandono educativo temprano: España y UE-27',
          unit: '% de los jóvenes de 18 a 24 años · Eurostat',
          includeZero: true,
          gap: true,
          markers: HITOS,
          series: [
            { name: 'España', points: pts(ab), kind: 'oficial', unit: '%' },
            {
              name: 'UE-27',
              points: toPoints(ab.labels, ab.euValues ?? []),
              kind: 'oficial',
              unit: '%',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: o.title + ' · España frente a la OCDE',
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: o.rows.map(([l, a, b, u]) => ({
            label: l,
            values: [formatNumber(a, 1), formatNumber(b, 1), u],
            source: { label: o.date, url: o.source },
          })),
          note: o.note,
        },
        {
          title: 'Otros indicadores de formación',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Población de 25 a 34 años con educación superior', serie(d, 'educacion-superior-joven')),
            fila('Jóvenes sin empleo ni estudios', serie(d, 'sin-empleo-formacion')),
            fila('Gasto público en educación', serie(d, 'gasto-educacion')),
          ],
        },
      ],
      notes: [
        'España tiene a la vez más jóvenes con estudios superiores y más jóvenes sin secundaria postobligatoria que la media: la formación está más polarizada.',
        'Las competencias educativas son principalmente autonómicas; la media nacional oculta diferencias entre comunidades.',
      ],
      evidence: [],
      period: es.label,
    };
  },
};
