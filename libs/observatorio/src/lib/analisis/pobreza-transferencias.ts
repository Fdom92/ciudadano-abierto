import { AnalysisDefinition } from '@ca/analysis';
import { D, fila, n1, pts, serie, ultimo } from './comun';

export const pobrezaTransferencias: AnalysisDefinition<D> = {
  id: 'pobreza-transferencias',
  title: 'Pobreza antes y después de las prestaciones',
  question: '¿Cuánta pobreza reducen las prestaciones sociales?',
  description:
    'Compara el riesgo de pobreza antes y después de las prestaciones sociales (sin contar pensiones) y muestra la pobreza infantil frente a Europa.',
  category: 'Servicios públicos y bienestar',
  featured: true,
  datasets: ['historico'],
  keywords: ['pobreza', 'pobreza infantil', 'prestaciones', 'transferencias sociales', 'redistribucion', 'ingreso minimo'],
  method:
    'Tasa de riesgo de pobreza (renta por debajo del 60 % de la mediana) antes de transferencias sociales, con las pensiones contadas como renta (Eurostat ilc_li10), y después de todas las transferencias (ilc_li02). Reducción = antes − después, en puntos (cálculo propio). Pobreza infantil: tasa AROPE de menores de 18 años (ilc_peps01n).',
  limitations: [
    'El umbral es relativo: si la renta mediana baja, la tasa puede bajar sin que nadie mejore.',
    'La renta de la encuesta se refiere al año anterior a la entrevista.',
    'La tasa «antes de transferencias» es un cálculo hipotético: no dice cuánta gente sería pobre si no existieran, porque las personas actuarían de otra forma.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const antes = serie(d, 'pobreza-antes-transferencias');
    const despues = serie(d, 'pobreza-despues-transferencias');
    const inf = serie(d, 'pobreza-infantil');
    const a = ultimo(antes);
    const p = ultimo(despues);
    const au = ultimo(antes, true);
    const pu = ultimo(despues, true);
    if (!antes || !despues || !a || !p || a.label !== p.label) return null;
    const ie = ultimo(inf);
    const iu = ultimo(inf, true);
    const reduccion = a.value - p.value;
    return {
      headline: {
        value: n1(reduccion) + ' puntos',
        label: `reducen las prestaciones sociales (sin pensiones) la tasa de pobreza en ${p.label}: del ${n1(a.value)} % al ${n1(p.value)} %`,
        kind: 'calculo',
      },
      summary:
        `En ${p.label}, el ${n1(a.value)} % de la población estaría en riesgo de pobreza sin las prestaciones sociales distintas de las pensiones; con ellas, el ${n1(p.value)} %.` +
        (au && pu ? ` En la UE-27 la reducción es de ${n1(au.value - pu.value)} puntos.` : '') +
        (ie
          ? ` Entre los menores de 18 años, el ${n1(ie.value)} % está en riesgo de pobreza o exclusión social${iu ? ` (UE-27: ${n1(iu.value)} %)` : ''}.`
          : ''),
      charts: [
        {
          type: 'lineas',
          title: 'Riesgo de pobreza antes y después de las prestaciones',
          unit: '% de la población · Eurostat (las pensiones se cuentan como renta en ambas)',
          gap: true,
          series: [
            { name: 'Antes de prestaciones', points: pts(antes), kind: 'oficial', unit: '%' },
            { name: 'Después de prestaciones', points: pts(despues), kind: 'oficial', unit: '%' },
          ],
        },
        ...(inf
          ? [
              {
                type: 'lineas' as const,
                title: 'Riesgo de pobreza o exclusión de los menores',
                unit: '% de menores de 18 años · Eurostat',
                gap: true,
                series: [
                  { name: 'España', points: pts(inf), kind: 'oficial' as const, unit: '%' },
                  { name: 'UE-27', points: inf.labels.map((label, i) => ({ label, value: inf.euValues?.[i] ?? null })), kind: 'oficial' as const, unit: '%' },
                ],
              },
            ]
          : []),
      ],
      contrasts: [
        {
          title: 'Esfuerzo público',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Gasto público en familia e infancia', serie(d, 'gasto-familia')),
            fila('Riesgo de pobreza o exclusión social (total)', serie(d, 'riesgo-pobreza')),
          ],
        },
      ],
      notes: ['La zona sombreada es la pobreza que reducen las prestaciones (desempleo, familia, vivienda, exclusión, etc.).'],
      evidence: [antes, despues, ...(inf ? [inf] : [])].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: p.label,
    };
  },
};
