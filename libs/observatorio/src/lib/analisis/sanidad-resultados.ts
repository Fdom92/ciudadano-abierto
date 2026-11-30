import { AnalysisDefinition, lastLabel, toPoints } from '@ca/analysis';
import { formatNumber, formatPct } from '@ca/utilities';
import { HITOS, OCDE } from '../editorial';
import { D, pts, serie } from './comun';

export const sanidadResultados: AnalysisDefinition<D> = {
  id: 'sanidad-resultados',
  title: 'Gasto sanitario frente a resultados asistenciales',
  question: '¿Cómo evolucionan el gasto sanitario y las necesidades médicas sin cubrir?',
  description:
    'Muestra juntos el gasto público en salud y el porcentaje de población que no recibe atención médica por la lista de espera o por coste o distancia.',
  category: 'Servicios públicos y bienestar',
  featured: true,
  datasets: ['historico'],
  keywords: ['sanidad', 'listas de espera', 'gasto sanitario', 'cita medica', 'medicos'],
  method: 'Series de Eurostat sin transformar, en gráficas separadas porque sus unidades son distintas.',
  limitations: [
    'Ver dos series juntas no demuestra que una cause la otra: intervienen el envejecimiento, la organización y la financiación de cada comunidad.',
    'La necesidad no cubierta es una respuesta declarada en una encuesta, no un registro de listas de espera.',
    'El último año del gasto puede ser provisional.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const g = serie(d, 'gasto-sanidad');
    const e = serie(d, 'espera-medica');
    const c = serie(d, 'consulta-no-atendida');
    if (!g || !e) return null;
    const lg = lastLabel(pts(g)) ?? '';
    const le = lastLabel(pts(e)) ?? '';
    const vg = g.values[g.labels.indexOf(lg)];
    const ve = e.values[e.labels.indexOf(le)];
    return {
      headline: {
        value: formatPct(ve, 1),
        label: `de la población de 16 años o más declaró necesidad médica sin cubrir por lista de espera (${le})`,
        kind: 'oficial',
      },
      summary: `El gasto público en salud fue del ${formatPct(vg, 1)} del PIB en ${lg}. En ${le}, el ${formatPct(ve, 1)} de la población declaró una necesidad de atención médica no cubierta por la lista de espera.`,
      charts: [
        {
          type: 'lineas',
          title: 'Gasto público en salud',
          unit: '% del PIB',
          markers: HITOS,
          series: [
            {
              name: 'España',
              points: pts(g),
              kind: 'oficial',
              unit: '% del PIB',
            },
            {
              name: 'UE-27',
              points: toPoints(g.labels, g.euValues ?? []),
              kind: 'oficial',
              unit: '% del PIB',
            },
          ],
        },
        {
          type: 'lineas',
          title: 'Necesidad de atención médica sin cubrir',
          unit: '% de la población de 16 años o más',
          includeZero: true,
          series: [
            {
              name: 'Por lista de espera',
              points: pts(e),
              kind: 'oficial',
              unit: '%',
            },
            ...(c
              ? [
                  {
                    name: 'Por coste, distancia o espera',
                    points: pts(c),
                    kind: 'oficial' as const,
                    unit: '%',
                  },
                ]
              : []),
          ],
        },
      ],
      contrasts: [
        {
          title: OCDE['Sanidad'].title + ' · España frente a la OCDE',
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: OCDE['Sanidad'].rows.map(([l, es, oc, u]) => ({
            label: l,
            values: [formatNumber(es, 1), formatNumber(oc, 1), u],
            source: {
              label: OCDE['Sanidad'].date,
              url: OCDE['Sanidad'].source,
            },
          })),
          note: OCDE['Sanidad'].note,
        },
      ],
      notes: [
        'España gasta menos por persona que la media de la OCDE y declara menos necesidades sin atender. Comparar gasto y resultados entre países no permite concluir qué causa qué.',
        'La espera para una consulta concreta depende de cada comunidad autónoma; esta encuesta es una media nacional.',
      ],
      evidence: [],
      period: le,
    };
  },
};
