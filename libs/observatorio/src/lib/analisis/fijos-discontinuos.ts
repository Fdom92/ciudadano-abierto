import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { D, mapa, n1, pts, serie } from './comun';

export const fijosDiscontinuos: AnalysisDefinition<D> = {
  id: 'fijos-discontinuos',
  title: 'Fijos discontinuos en actividad e inactividad',
  question: '¿Cuántos fijos discontinuos están sin trabajar?',
  description: 'Muestra cuántas personas con contrato fijo discontinuo estaban trabajando y cuántas en periodo de inactividad al final de cada año.',
  category: 'Empleo',
  datasets: ['calidad'],
  keywords: ['fijos discontinuos', 'fijo discontinuo', 'paro oculto', 'inactividad', 'reforma laboral'],
  method:
    'Estimación de UGT a partir de los microdatos de la EPA, cuarto trimestre de cada año (miles de personas). Porcentaje en inactividad = inactivos / (activos + inactivos) × 100 (cálculo propio).',
  limitations: [
    'Fuente secundaria: es una explotación sindical de la EPA, no una estadística oficial publicada por el INE.',
    'Solo cuarto trimestre: la actividad de este colectivo cambia mucho con la temporada.',
    'Las personas inactivas de este colectivo no cuentan como paradas en el paro registrado.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const a = serie(d, 'fd-actividad');
    const i = serie(d, 'fd-inactividad');
    if (!a || !i) return null;
    const ma = mapa(pts(a));
    const mi = mapa(pts(i));
    const labels = [...ma.keys()].filter((l) => mi.has(l));
    const last = labels.at(-1);
    if (!last) return null;
    const cuando = (l: string) => `el cuarto trimestre de ${l.slice(0, 4)}`;
    const pct = (l: string) => ((mi.get(l) as number) / ((ma.get(l) as number) + (mi.get(l) as number))) * 100;
    return {
      headline: {
        value: formatNumber(mi.get(last) as number, 0) + ' mil',
        label: `fijos discontinuos estaban sin trabajar en ${cuando(last)} (${n1(pct(last))} % del total)`,
        kind: 'estimacion',
      },
      summary: `En ${cuando(last)} había unos ${formatNumber((ma.get(last) as number) + (mi.get(last) as number), 0)} mil fijos discontinuos: ${formatNumber(ma.get(last) as number, 0)} mil trabajando y ${formatNumber(mi.get(last) as number, 0)} mil en periodo de inactividad, según la estimación de UGT con la EPA.`,
      charts: [
        {
          type: 'lineas',
          title: 'Fijos discontinuos al final de cada año',
          unit: 'Miles de personas · cuarto trimestre · estimación UGT con la EPA',
          includeZero: true,
          digits: 0,
          series: [
            { name: 'Trabajando', points: pts(a), kind: 'estimacion', unit: 'miles' },
            { name: 'En inactividad', points: pts(i), kind: 'estimacion', unit: 'miles' },
          ],
        },
        {
          type: 'barras',
          title: 'Parte en inactividad',
          unit: '% de los fijos discontinuos · cálculo propio',
          bars: labels.map((l) => ({ label: l, value: pct(l), kind: 'calculo' as const })),
          suffix: ' %',
        },
      ],
      notes: [
        'Fuente secundaria señalada: conviene contrastarla con la EPA del INE cuando publique esta desagregación.',
        'La inactividad entre campañas es propia de este contrato; no equivale a estar en paro.',
      ],
      evidence: [a, i].map((x) => ({ name: x.name, points: pts(x), kind: 'estimacion' as const, unit: x.unit })),
      period: last,
    };
  },
};
