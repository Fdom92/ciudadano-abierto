import { AnalysisDefinition, change, commonLabels, compareSentence, indexBase100, only, signedPct } from '@ca/analysis';
import type { Serie } from '../serie';
import { HITOS } from '../editorial';
import { D, fila, n1, pts, serie } from './comun';

export const ocupacionHoras: AnalysisDefinition<D> = {
  id: 'ocupacion-horas',
  title: 'Ocupación frente a horas trabajadas',
  question: '¿Trabaja más gente o se trabajan más horas?',
  description: 'Compara el número de ocupados con el total de horas efectivas trabajadas, en el tercer trimestre de cada año, en índice 2002 = 100.',
  category: 'Empleo',
  featured: true,
  datasets: ['calidad'],
  keywords: ['empleo', 'ocupados', 'horas trabajadas', 'trabajo', 'jornada', 'afiliados'],
  method:
    'Ocupados y horas efectivas semanales por ocupado de la EPA (INE), tercer trimestre de cada año para comparar la misma estación. Horas totales = ocupados × horas por ocupado (cálculo propio). Ambas series en índice 2002 = 100.',
  limitations: [
    'Las horas efectivas incluyen a los ocupados que no trabajaron esa semana (vacaciones, bajas): no son las horas pagadas.',
    'Los cambios de base poblacional y la metodología de 2021 afectan a la comparación de largo plazo.',
    'Una persona con dos empleos cuenta una vez como ocupada.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const oc = serie(d, 'ocupacion-trimestral');
    const hr = serie(d, 'horas-efectivas');
    if (!oc || !hr) return null;
    const t3 = (s: Serie) =>
      pts(s)
        .filter((p) => p.label.endsWith('T3'))
        .map((p) => ({ label: p.label.slice(0, 4), value: p.value }));
    const o = t3(oc);
    const h = t3(hr);
    const horasTot = o.map((p) => {
      const x = h.find((q) => q.label === p.label)?.value;
      return {
        label: p.label,
        value: p.value !== null && x != null ? p.value * x : null,
      };
    });
    const io = indexBase100(o, '2002');
    const ih = indexBase100(horasTot, '2002');
    const labels = commonLabels(io, ih);
    const last = labels.at(-1);
    if (!last) return null;
    const co = change(io, '2002', last) ?? 0;
    const ch = change(ih, '2002', last) ?? 0;
    const hIni = h.find((p) => p.label === '2002')?.value;
    const hFin = h.find((p) => p.label === last)?.value;
    return {
      headline: {
        value: signedPct(co),
        label: `ocupados entre 2002 y ${last} (tercer trimestre)`,
        kind: 'calculo',
      },
      summary:
        compareSentence('el número de ocupados', co, 'el total de horas trabajadas', ch, '2002', last) +
        (hIni && hFin ? ` Las horas por ocupado pasaron de ${n1(hIni)} a ${n1(hFin)} a la semana.` : ''),
      charts: [
        {
          type: 'indice-base-100',
          title: 'Ocupados y horas trabajadas',
          unit: 'Índice 2002 = 100 · tercer trimestre · cálculo propio con la EPA',
          gap: true,
          markers: HITOS,
          series: [
            {
              name: 'Ocupados',
              points: only(io, labels),
              kind: 'calculo',
              unit: 'Índice 2002 = 100',
            },
            {
              name: 'Horas trabajadas totales',
              points: only(ih, labels),
              kind: 'calculo',
              unit: 'Índice 2002 = 100',
            },
          ],
        },
        {
          type: 'lineas',
          title: 'Horas efectivas semanales por ocupado',
          unit: 'Horas a la semana · tercer trimestre',
          markers: HITOS,
          series: [
            {
              name: 'Horas por ocupado',
              points: h,
              kind: 'oficial',
              unit: 'horas',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Otras medidas del empleo',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Tasa de paro (EPA)', serie(d, 'paro-trimestral'), 2),
            fila('Tasa de empleo de 20 a 64 años', serie(d, 'empleo-2064')),
            fila('Asalariados con contrato temporal', serie(d, 'temporalidad-asalariada')),
            fila('Parcialidad no deseada', serie(d, 'parcialidad-involuntaria')),
          ],
          note: 'Más ocupados no implica más horas por persona: el empleo a tiempo parcial y las vacaciones cambian el total de horas.',
        },
      ],
      notes: [
        'La zona sombreada es la diferencia entre el crecimiento del número de personas ocupadas y el de las horas que trabajan en total.',
        'Se compara siempre el tercer trimestre porque las vacaciones de verano cambian mucho las horas de un trimestre a otro.',
        'La caída de horas en 2020 coincide con la pandemia; marcar un hecho no implica que explique toda la variación.',
      ],
      evidence: [
        {
          name: 'Ocupación trimestral',
          points: pts(oc),
          kind: 'oficial',
          unit: oc.unit,
        },
        {
          name: 'Horas efectivas semanales por ocupado',
          points: pts(hr),
          kind: 'oficial',
          unit: hr.unit,
        },
      ],
      period: last,
    };
  },
};
