import { AnalysisDefinition } from '@ca/analysis';
import { HITOS } from '../editorial';
import { D, fila, n1, pts, serie, ultimo } from './comun';

const doble = (s: NonNullable<ReturnType<typeof serie>>) => [
  { name: 'España', points: pts(s), kind: 'oficial' as const, unit: s.unit },
  { name: 'UE-27', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })), kind: 'oficial' as const, unit: s.unit },
];

export const temporalidadParcialidad: AnalysisDefinition<D> = {
  id: 'temporalidad-parcialidad',
  title: 'Temporalidad frente a parcialidad no deseada',
  question: '¿Es el empleo menos precario que antes?',
  description: 'Compara dos formas distintas de precariedad, los contratos temporales y la jornada parcial no deseada, en España y la UE-27.',
  category: 'Empleo',
  datasets: ['historico', 'calidad'],
  keywords: ['precariedad', 'temporalidad', 'contrato temporal', 'parcialidad', 'jornada parcial', 'reforma laboral', 'calidad del empleo'],
  method:
    'Encuesta de Fuerza de Trabajo de la UE (Eurostat): asalariados de 15 a 64 años con contrato temporal sobre el total de asalariados, y ocupados a tiempo parcial que no encontraron empleo a jornada completa sobre el total de ocupados a tiempo parcial.',
  limitations: [
    'Los fijos discontinuos cuentan como indefinidos aunque pasen periodos sin trabajar.',
    'La parcialidad no deseada se mide sobre los ocupados a tiempo parcial, no sobre todos los ocupados.',
    'Ver dos series juntas no explica por qué cambian.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const t = serie(d, 'temporalidad-asalariada');
    const p = serie(d, 'parcialidad-involuntaria');
    const te = ultimo(t);
    const tu = ultimo(t, true);
    const pe = ultimo(p);
    const pu = ultimo(p, true);
    if (!t || !p || !te || !pe) return null;
    return {
      headline: {
        value: n1(te.value) + ' %',
        label: `de los asalariados tenía contrato temporal en ${te.label}${tu ? ` (UE-27: ${n1(tu.value)} %)` : ''}`,
        kind: 'oficial',
      },
      summary:
        `En ${te.label}, el ${n1(te.value)} % de los asalariados tenía contrato temporal${tu ? `, frente al ${n1(tu.value)} % de la UE-27` : ''}. ` +
        `Entre quienes trabajan a tiempo parcial, el ${n1(pe.value)} % lo hace porque no encuentra jornada completa${pu ? ` (UE-27: ${n1(pu.value)} %)` : ''}.`,
      charts: [
        {
          type: 'lineas',
          title: 'Asalariados con contrato temporal',
          unit: '% de los asalariados · Eurostat',
          gap: true,
          markers: HITOS.map((h) => (h.label === '2022' ? { ...h, text: 'Reforma laboral · Guerra en Ucrania' } : h)),
          series: doble(t),
        },
        { type: 'lineas', title: 'Parcialidad no deseada', unit: '% de los ocupados a tiempo parcial · Eurostat', gap: true, markers: HITOS, series: doble(p) },
      ],
      contrasts: [
        {
          title: 'La misma pregunta con la EPA trimestral (INE)',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Temporalidad (EPA)', serie(d, 'temporalidad')),
            fila('Parcialidad no deseada (EPA)', serie(d, 'parcial-invol')),
            fila('Empleo a tiempo parcial', serie(d, 'parcialidad')),
          ],
          note: 'La EPA es la parte española de la encuesta europea; las cifras trimestrales difieren de las medias anuales.',
        },
      ],
      notes: [
        'Son formas de precariedad distintas: una puede bajar mientras la otra no se mueve.',
        'Marcar la reforma laboral de 2022 no implica que explique por sí sola el cambio.',
      ],
      evidence: [t, p].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: te.label,
    };
  },
};
