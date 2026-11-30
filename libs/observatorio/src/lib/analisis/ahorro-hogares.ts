import { AnalysisDefinition } from '@ca/analysis';
import { HITOS } from '../editorial';
import { D, fila, n1, pts, serie, ultimo } from './comun';

export const ahorroHogares: AnalysisDefinition<D> = {
  id: 'ahorro-hogares',
  title: 'Capacidad de ahorro de los hogares',
  question: '¿Cuánto consiguen ahorrar los hogares?',
  description: 'Muestra qué parte de su renta disponible ahorran los hogares cada año, en España y en la UE-27.',
  category: 'Economía y poder adquisitivo',
  datasets: ['historico'],
  keywords: ['ahorro', 'tasa de ahorro', 'hogares', 'llegar a fin de mes', 'cuanto ahorramos'],
  method:
    'Tasa de ahorro bruto de los hogares e instituciones sin fines de lucro: ahorro bruto entre renta disponible bruta ajustada (Eurostat nasa_10_ki, contabilidad nacional por sectores).',
  limitations: [
    'Es una media de todos los hogares: muchos no ahorran nada y unos pocos ahorran mucho.',
    'El ahorro bruto incluye la amortización de la vivienda en propiedad y otros conceptos que no son dinero disponible.',
    'El último año puede ser provisional.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const s = serie(d, 'tasa-ahorro-hogares');
    const es = ultimo(s);
    const ue = ultimo(s, true);
    if (!s || !es) return null;
    const vals = pts(s).filter((p) => p.value !== null) as { label: string; value: number }[];
    const max = vals.reduce((a, b) => (b.value > a.value ? b : a), vals[0]);
    return {
      headline: {
        value: n1(es.value) + ' %',
        label: `de su renta disponible ahorraron los hogares en ${es.label}${ue ? ` (UE-27: ${n1(ue.value)} %)` : ''}`,
        kind: 'oficial',
      },
      summary: `En ${es.label}, los hogares ahorraron el ${n1(es.value)} % de su renta disponible${ue ? `, frente al ${n1(ue.value)} % en la UE-27` : ''}. El máximo de la serie fue el ${n1(max.value)} % en ${max.label}.`,
      charts: [
        {
          type: 'lineas',
          title: 'Tasa de ahorro bruto de los hogares',
          unit: '% de la renta disponible · Eurostat',
          gap: true,
          markers: HITOS,
          series: [
            { name: 'España', points: pts(s), kind: 'oficial', unit: s.unit },
            { name: 'UE-27', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })), kind: 'oficial', unit: s.unit },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Señales de dificultad económica',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Atrasos en la hipoteca o el alquiler', serie(d, 'atrasos-vivienda')),
            fila('Riesgo de pobreza o exclusión social', serie(d, 'riesgo-pobreza')),
            fila('Sobrecarga por el coste de la vivienda', serie(d, 'sobrecarga-vivienda')),
          ],
        },
      ],
      notes: ['El pico de 2020 coincide con la pandemia; marcar un hecho no implica que explique toda la variación.'],
      evidence: [{ name: s.name, points: pts(s), kind: 'oficial', unit: s.unit }],
      period: es.label,
    };
  },
};
