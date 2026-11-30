import { AnalysisDefinition, AnalysisSeries, chainIndex, change, commonLabels, compareSentence, indexBase100, only, signedPct } from '@ca/analysis';
import { HITOS } from '../editorial';
import { D, fila, pts, serie } from './comun';

export const pibPorHabitante: AnalysisDefinition<D> = {
  id: 'pib-por-habitante',
  title: 'PIB frente a PIB real por habitante',
  question: '¿Crece la economía igual que la riqueza por persona?',
  description: 'Compara el crecimiento del PIB real total con el del PIB real por habitante, ambos en índice 2000 = 100.',
  category: 'Economía y poder adquisitivo',
  featured: true,
  datasets: ['historico'],
  keywords: ['pib', 'crecimiento', 'riqueza por persona', 'pib per capita', 'economia crece'],
  method:
    'El índice del PIB real se obtiene encadenando las tasas de crecimiento en volumen de Eurostat desde 2000. El PIB real por habitante (euros de 2020) se pasa a índice 2000 = 100. Solo se comparan años con dato en ambas series.',
  limitations: [
    'Los años 2024 y 2025 son provisionales en Eurostat y pueden revisarse.',
    'Por construcción, la diferencia entre ambos índices refleja la variación de la población; no indica por sí sola mejor o peor bienestar.',
    'El PIB por habitante es una media: no informa de cómo se reparte la renta.',
  ],
  sources: [
    {
      label: 'Eurostat · nama_10_gdp (crecimiento real del PIB)',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/nama_10_gdp/default/table?lang=es',
    },
    {
      label: 'Eurostat · nama_10_pc (PIB real por habitante)',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/nama_10_pc/default/table?lang=es',
    },
  ],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const pib = chainIndex(pts(serie(d, 'crecimiento-real')), '2000');
    const pc = indexBase100(pts(serie(d, 'pib-real-habitante')), '2000');
    const labels = commonLabels(pib, pc);
    const last = labels.at(-1);
    if (!last) return null;
    const a = change(pib, '2000', last) ?? 0;
    const b = change(pc, '2000', last) ?? 0;
    const series: AnalysisSeries[] = [
      {
        name: 'PIB real (índice)',
        points: only(pib, labels),
        kind: 'calculo',
        unit: 'Índice 2000 = 100',
      },
      {
        name: 'PIB real por habitante (índice)',
        points: only(pc, labels),
        kind: 'calculo',
        unit: 'Índice 2000 = 100',
      },
    ];
    return {
      headline: {
        value: signedPct(b),
        label: `PIB real por habitante entre 2000 y ${last}`,
        kind: 'calculo',
      },
      summary: compareSentence('el PIB real', a, 'el PIB real por habitante', b, '2000', last),
      charts: [
        {
          type: 'indice-base-100',
          title: 'PIB real y PIB real por habitante',
          unit: 'Índice 2000 = 100 · cálculo propio con datos de Eurostat',
          series,
          gap: true,
          markers: HITOS,
        },
      ],
      contrasts: [
        {
          title: 'España frente a la UE-27',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [fila('Crecimiento real del PIB', serie(d, 'crecimiento-real')), fila('PIB real por habitante', serie(d, 'pib-real-habitante'), 0)],
          note: 'Misma fuente y definición (Eurostat) para ambos territorios.',
        },
      ],
      notes: [
        'La zona sombreada es la distancia entre el crecimiento de la economía y el de la riqueza media por persona: se ensancha cuando la población crece.',
        'Las caídas de 2009 y 2020 coinciden con la crisis financiera y la pandemia; marcar un hecho no implica que explique toda la variación.',
      ],
      evidence: [
        {
          name: 'Crecimiento real del PIB',
          points: pts(serie(d, 'crecimiento-real')),
          kind: 'oficial',
          unit: '% anual',
        },
        {
          name: 'PIB real por habitante',
          points: pts(serie(d, 'pib-real-habitante')),
          kind: 'oficial',
          unit: '€ de 2020 por persona',
        },
      ],
      period: last,
    };
  },
};
