import { AnalysisDefinition, Point } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, mapa, n1, pts, serie } from './comun';

export const hogaresViviendas: AnalysisDefinition<D> = {
  id: 'hogares-viviendas',
  title: 'Nuevos hogares frente a viviendas terminadas',
  question: '¿Se construyen tantas viviendas como hogares se forman?',
  description: 'Compara cuántos hogares nuevos aparecen cada año con cuántas viviendas se terminan.',
  category: 'Vivienda',
  featured: true,
  datasets: ['historico', 'vivienda'],
  keywords: ['hogares', 'nuevos hogares', 'viviendas terminadas', 'construccion', 'deficit de vivienda', 'faltan viviendas'],
  method:
    'Hogares nuevos = hogares privados de un año − los del año anterior (Eurostat lfst_hhnhtych, a partir de la EPA). Viviendas terminadas = libres + protegidas (MIVAU). Hogares nuevos por vivienda terminada en periodos de cinco años (cálculo propio).',
  limitations: [
    'El número de hogares procede de una encuesta: la variación de un año a otro tiene margen de error; por eso se agrupan periodos de cinco años.',
    'Las viviendas terminadas no incluyen rehabilitaciones ni cambios de uso, y parte del parque está vacío o es de uso turístico o secundario.',
    'Un hogar nuevo no siempre necesita una vivienda nueva: puede ocupar una existente que queda libre.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const h = serie(d, 'hogares');
    const v = serie(d, 'viv-terminadas');
    if (!h || !v) return null;
    const mh = mapa(pts(h));
    const mv = mapa(pts(v));
    const nuevos: Point[] = [...mh.keys()].flatMap((y) => {
      const prev = mh.get(String(Number(y) - 1));
      return prev === undefined ? [] : [{ label: y, value: ((mh.get(y) as number) - prev) * 1000 }];
    });
    const labels = nuevos.map((p) => p.label).filter((y) => mv.has(y));
    const last = labels.at(-1);
    if (!last) return null;
    const tramos: { label: string; value: number; kind: 'calculo' }[] = [];
    for (let i = labels.length; i >= 5; i -= 5) {
      const ys = labels.slice(i - 5, i);
      const hog = ys.reduce((s, y) => s + (nuevos.find((p) => p.label === y)?.value ?? 0), 0);
      const viv = ys.reduce((s, y) => s + (mv.get(y) as number), 0);
      tramos.unshift({ label: `${ys[0]}–${ys.at(-1)}`, value: hog / viv, kind: 'calculo' });
    }
    const ult = tramos.at(-1);
    if (!ult) return null;
    const ys = labels.slice(-5);
    const hog5 = ys.reduce((s, y) => s + (nuevos.find((p) => p.label === y)?.value ?? 0), 0);
    const viv5 = ys.reduce((s, y) => s + (mv.get(y) as number), 0);
    return {
      headline: { value: n1(ult.value), label: `hogares nuevos por cada vivienda terminada en ${ult.label}`, kind: 'calculo' },
      summary:
        `Entre ${ys[0]} y ${last} se formaron unos ${formatNumber(hog5, 0)} hogares nuevos y se terminaron ${formatNumber(viv5, 0)} viviendas: ` +
        `${n1(ult.value)} hogares por vivienda. ${ult.value > 1 ? 'Se forman más hogares de los que se construyen viviendas.' : 'Se terminan más viviendas que hogares se forman.'}`,
      charts: [
        { type: 'barras', title: 'Hogares nuevos por vivienda terminada', unit: 'Periodos de cinco años · cálculo propio con Eurostat y MIVAU', bars: tramos },
        {
          type: 'lineas',
          title: 'Hogares nuevos y viviendas terminadas cada año',
          unit: 'Hogares y viviendas · Eurostat (EPA) y MIVAU',
          includeZero: true,
          digits: 0,
          markers: HITOS,
          series: [
            { name: 'Hogares nuevos', points: nuevos.filter((p) => mv.has(p.label)), kind: 'calculo', unit: 'hogares' },
            { name: 'Viviendas terminadas', points: pts(v).filter((p) => labels.includes(p.label)), kind: 'oficial', unit: 'viviendas' },
          ],
        },
      ],
      notes: [
        'Un valor por encima de 1 significa que se forman más hogares de los que se terminan viviendas: esos hogares ocupan viviendas que ya existían.',
        'Comparación con la población que llega: «¿Construimos suficientes viviendas para la población que llega?».',
      ],
      evidence: [h, v].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
