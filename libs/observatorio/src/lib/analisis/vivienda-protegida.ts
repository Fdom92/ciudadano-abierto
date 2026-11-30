import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, mapa, n1, pts, serie } from './comun';

export const viviendaProtegida: AnalysisDefinition<D> = {
  id: 'vivienda-protegida',
  title: 'Vivienda protegida frente a vivienda libre',
  question: '¿Cuánta vivienda protegida se construye?',
  description: 'Compara las viviendas protegidas y libres terminadas cada año y qué parte del total es protegida.',
  category: 'Vivienda',
  datasets: ['vivienda'],
  keywords: ['vivienda protegida', 'vpo', 'vivienda social', 'vivienda publica', 'vivienda libre', 'construccion'],
  method:
    'Viviendas libres terminadas (estimación del Ministerio) y viviendas protegidas con calificación definitiva (planes estatales y autonómicos), MIVAU, Observatorio de Vivienda y Suelo. Parte protegida = protegidas / (libres + protegidas) × 100 (cálculo propio).',
  limitations: [
    'Vivienda protegida no es lo mismo que vivienda pública: un promotor privado también puede construirla.',
    'Mide viviendas terminadas, no el parque existente ni las viviendas en alquiler social.',
    'Las viviendas libres son una estimación administrativa.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const l = serie(d, 'viv-libres-fin');
    const p = serie(d, 'viv-protegidas-fin');
    if (!l || !p) return null;
    const ml = mapa(pts(l));
    const mp = mapa(pts(p));
    const labels = [...ml.keys()].filter((y) => mp.has(y));
    const last = labels.at(-1);
    const first = labels[0];
    if (!last || !first) return null;
    const pct = (y: string) => ((mp.get(y) as number) / ((ml.get(y) as number) + (mp.get(y) as number))) * 100;
    const max = labels.reduce((a, b) => ((mp.get(b) as number) > (mp.get(a) as number) ? b : a));
    return {
      headline: { value: n1(pct(last)) + ' %', label: `de las viviendas terminadas en ${last} fueron protegidas`, kind: 'calculo' },
      summary:
        `En ${last} se terminaron ${formatNumber(mp.get(last) as number, 0)} viviendas protegidas y ${formatNumber(ml.get(last) as number, 0)} libres: ` +
        `la protegida fue el ${n1(pct(last))} % del total. El máximo de la serie fue en ${max}, con ${formatNumber(mp.get(max) as number, 0)} protegidas (${n1(pct(max))} %).`,
      charts: [
        {
          type: 'lineas',
          title: 'Viviendas terminadas al año',
          unit: 'Viviendas · MIVAU',
          includeZero: true,
          digits: 0,
          markers: HITOS,
          series: [
            { name: 'Libres', points: pts(l), kind: 'estimacion', unit: 'viviendas' },
            { name: 'Protegidas', points: pts(p), kind: 'oficial', unit: 'viviendas' },
          ],
        },
        {
          type: 'barras',
          title: 'Parte protegida de las viviendas terminadas',
          unit: '% del total · cálculo propio',
          bars: labels.map((y) => ({ label: y, value: pct(y), kind: 'calculo' as const })),
          suffix: ' %',
        },
      ],
      notes: [
        'La caída de la vivienda libre a partir de 2008 coincide con la crisis financiera; marcarla no implica que explique toda la variación.',
        'Para saber si hay suficiente vivienda hay que compararla con los hogares que se forman: ver «¿Construimos suficientes viviendas para la población?».',
      ],
      evidence: [l, p].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
