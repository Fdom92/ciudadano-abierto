import { AnalysisDefinition, change, commonLabels, indexBase100, lastLabel, only, Point, signedPct } from '@ca/analysis';
import { HITOS } from '../editorial';
import { aEurosDe, D, fila, FUENTE_COFOG, gastoFuncion, mapa, porHabitante, pts, serie } from './comun';

export const recaudacionServicios: AnalysisDefinition<D> = {
  id: 'recaudacion-servicios',
  title: 'Recaudación frente a servicios públicos',
  question: '¿Se traduce una mayor recaudación en mejores servicios públicos?',
  description: 'Pone junto a la recaudación real por habitante el gasto en sanidad y educación y dos resultados: la espera médica y el abandono escolar.',
  category: 'Fiscalidad y dinero público',
  featured: true,
  datasets: ['historico', 'cuentas'],
  keywords: ['impuestos y servicios', 'para que sirven mis impuestos', 'recaudacion', 'servicios publicos', 'pagamos mas impuestos'],
  method:
    'Recaudación en euros = gasto público total en euros × (presión fiscal en % del PIB / gasto público en % del PIB), con datos de Eurostat; equivale a impuestos y cotizaciones obligatorias. Gasto en sanidad (COFOG 07) y educación (COFOG 09). Todo por habitante (población media) y en euros del último año con el IPCA armonizado, en índice con base en el primer año común = 100 (cálculo propio). Resultados: necesidad médica no cubierta por lista de espera y abandono educativo temprano (Eurostat).',
  limitations: [
    'Relacionar recaudación y resultados no demuestra que una cosa cause la otra: los resultados dependen de la gestión, la demografía y la economía.',
    'La mayor parte de la recaudación financia pensiones y otras prestaciones, no solo sanidad y educación.',
    'La espera médica es una pregunta de encuesta, no el registro de listas de espera de las comunidades.',
  ],
  sources: [FUENTE_COFOG],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const pf = mapa(pts(serie(d, 'presion-fiscal')));
    const gp = mapa(pts(serie(d, 'gasto-publico')));
    const total = gastoFuncion(d, 'TOTAL');
    const year = lastLabel(total);
    if (!year) return null;
    const recNom: Point[] = total.map((p) => ({
      label: p.label,
      value: p.value === null || !pf.get(p.label) || !gp.get(p.label) ? null : (p.value * (pf.get(p.label) as number)) / (gp.get(p.label) as number),
    }));
    const real = (p: Point[]) => aEurosDe(d, porHabitante(d, p), year);
    const rec = real(recNom);
    const sed: Point[] = gastoFuncion(d, 'GF07').map((p, i) => {
      const e = gastoFuncion(d, 'GF09')[i]?.value;
      return { label: p.label, value: p.value === null || e == null ? null : p.value + e };
    });
    const se = real(sed);
    const labels = commonLabels(rec, se);
    const base = labels[0];
    const last = labels.at(-1);
    if (!base || !last) return null;
    const ix = (p: Point[]) => only(indexBase100(p, base), labels);
    const vr = change(rec, base, last) ?? 0;
    const vs = change(se, base, last) ?? 0;
    const espera = serie(d, 'espera-medica');
    const abandono = serie(d, 'abandono-educativo');
    return {
      headline: {
        value: signedPct(vr),
        label: `recaudación real por habitante entre ${base} y ${last}, frente a ${signedPct(vs)} del gasto en sanidad y educación`,
        kind: 'calculo',
      },
      summary:
        `Descontada la inflación, lo recaudado por habitante en impuestos y cotizaciones varió ${signedPct(vr)} entre ${base} y ${last}, y el gasto por habitante en sanidad y educación, ${signedPct(vs)}. ` +
        'Los resultados se muestran aparte porque no dependen solo del dinero.',
      charts: [
        {
          type: 'indice-base-100',
          title: 'Recaudación y gasto en sanidad y educación por habitante',
          unit: `Índice ${base} = 100 · euros reales por habitante · cálculo propio con Eurostat`,
          gap: true,
          markers: HITOS,
          series: [
            { name: 'Recaudación por habitante', points: ix(rec), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Sanidad y educación por habitante', points: ix(se), kind: 'calculo', unit: `Índice ${base} = 100` },
          ],
        },
        ...(espera && abandono
          ? [
              {
                type: 'lineas' as const,
                title: 'Dos resultados de los servicios públicos',
                unit: '% de la población de referencia · Eurostat',
                includeZero: true,
                series: [
                  { name: 'Abandono educativo temprano', points: pts(abandono), kind: 'oficial' as const, unit: abandono.unit },
                  { name: 'Necesidad médica no cubierta por espera', points: pts(espera), kind: 'oficial' as const, unit: espera.unit },
                ],
              },
            ]
          : []),
      ],
      contrasts: [
        {
          title: 'Esfuerzo y gasto frente a Europa',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Presión fiscal', serie(d, 'presion-fiscal')),
            fila('Gasto público en salud', serie(d, 'gasto-sanidad')),
            fila('Gasto público en educación', serie(d, 'gasto-educacion')),
          ],
        },
      ],
      notes: [
        'El abandono educativo es el porcentaje de jóvenes de 18 a 24 años sin estudios posobligatorios que no se forman; la espera médica, el porcentaje de personas que declara no haber recibido atención por la lista de espera.',
        'Para ver todo el destino del dinero: «¿A qué se destina cada 100 euros de gasto público?».',
      ],
      evidence: ['presion-fiscal', 'gasto-publico', 'espera-medica', 'abandono-educativo'].flatMap((id) => {
        const x = serie(d, id);
        return x ? [{ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit }] : [];
      }),
      period: last,
    };
  },
};
