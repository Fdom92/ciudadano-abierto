import { AnalysisDefinition, Point } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, mapa, n1, pts, serie } from './comun';

/** Aumento de población de cada año: 1 de enero del año siguiente menos 1 de enero de ese año. */
export function aumentoPoblacion(d: D): Point[] {
  const p = mapa(pts(serie(d, 'poblacion-residente')));
  return [...p.keys()].flatMap((y) => {
    const sig = p.get(String(Number(y) + 1));
    return sig === undefined ? [] : [{ label: y, value: sig - (p.get(y) as number) }];
  });
}

export const poblacionVivienda: AnalysisDefinition<D> = {
  id: 'poblacion-vivienda',
  title: 'Crecimiento de la población frente a viviendas terminadas',
  question: '¿Construimos suficientes viviendas para la población que llega?',
  description: 'Compara cuántos residentes nuevos tiene España cada año con cuántas viviendas se terminan, mientras no haya serie oficial de hogares nuevos.',
  category: 'Inmigración y demografía',
  featured: true,
  datasets: ['historico', 'vivienda'],
  keywords: ['construimos suficientes viviendas', 'falta de vivienda', 'poblacion', 'nuevos residentes', 'oferta de vivienda', 'demanda de vivienda'],
  method:
    'Aumento de población = residentes a 1 de enero del año siguiente − residentes a 1 de enero (Eurostat, demo_gind). Viviendas terminadas = libres + protegidas (MIVAU). Residentes nuevos por vivienda = aumento de población / viviendas terminadas (cálculo propio). Periodos de cinco años para suavizar.',
  limitations: [
    'Una vivienda la ocupa un hogar, no una persona: la comparación correcta es con los hogares nuevos, que se añadirá con la serie de hogares del INE.',
    'No incluye viviendas rehabilitadas, cambios de uso ni viviendas vacías o turísticas.',
    'El año de terminación no coincide con el de ocupación.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const v = serie(d, 'viv-terminadas');
    const pob = serie(d, 'poblacion-residente');
    if (!v || !pob) return null;
    const inc = aumentoPoblacion(d);
    const mv = mapa(pts(v));
    const labels = inc.map((p) => p.label).filter((y) => mv.has(y));
    const last = labels.at(-1);
    if (!last) return null;
    const tramos: { label: string; value: number; kind: 'calculo' }[] = [];
    for (let i = labels.length; i >= 5; i -= 5) {
      const ys = labels.slice(i - 5, i);
      const pers = ys.reduce((s, y) => s + (inc.find((p) => p.label === y)?.value ?? 0), 0);
      const viv = ys.reduce((s, y) => s + (mv.get(y) as number), 0);
      tramos.unshift({ label: `${ys[0]}–${ys.at(-1)}`, value: pers / viv, kind: 'calculo' });
    }
    const ult = tramos.at(-1);
    if (!ult) return null;
    return {
      headline: { value: n1(ult.value), label: `residentes nuevos por cada vivienda terminada en ${ult.label}`, kind: 'calculo' },
      summary:
        `En ${ult.label}, la población aumentó en ${n1(ult.value)} personas por cada vivienda terminada. ` +
        `En ${last} llegaron ${formatNumber(inc.find((p) => p.label === last)?.value ?? 0, 0)} residentes más y se terminaron ${formatNumber(mv.get(last) as number, 0)} viviendas.`,
      charts: [
        {
          type: 'lineas',
          title: 'Residentes nuevos y viviendas terminadas cada año',
          unit: 'Personas y viviendas · Eurostat y MIVAU',
          includeZero: true,
          digits: 0,
          markers: HITOS,
          series: [
            { name: 'Aumento de población', points: inc.filter((p) => mv.has(p.label)), kind: 'calculo', unit: 'personas' },
            { name: 'Viviendas terminadas', points: pts(v).filter((p) => labels.includes(p.label)), kind: 'oficial', unit: 'viviendas' },
          ],
        },
        {
          type: 'barras',
          title: 'Residentes nuevos por vivienda terminada',
          unit: 'Personas por vivienda · periodos de cinco años · cálculo propio',
          bars: tramos,
        },
      ],
      notes: [
        'Si los residentes nuevos por vivienda superan el tamaño medio de un hogar, se construye menos de lo que crece la población. Es una aproximación hasta tener la serie de hogares.',
        'Qué parte del crecimiento viene de la migración y cuál de los nacimientos: ver «¿De dónde viene el crecimiento de la población?».',
      ],
      evidence: [pob, v].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
