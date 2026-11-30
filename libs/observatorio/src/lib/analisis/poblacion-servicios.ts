import { AnalysisDefinition, change, commonLabels, indexBase100, lastLabel, only, Point, signedPct } from '@ca/analysis';
import { HITOS, OCDE } from '../editorial';
import { aEurosDe, D, FUENTE_COFOG, gastoFuncion, mapa, poblacionMedia, pts, serie } from './comun';

export const poblacionServicios: AnalysisDefinition<D> = {
  id: 'poblacion-servicios',
  title: 'Población frente a recursos sanitarios y educativos',
  question: '¿Crece la población al mismo ritmo que los servicios públicos?',
  description: 'Compara el crecimiento de la población con el del gasto real en sanidad y educación y con el número de camas hospitalarias.',
  category: 'Inmigración y demografía',
  featured: true,
  datasets: ['historico', 'cuentas'],
  keywords: ['poblacion y servicios', 'colapso sanidad', 'camas hospitalarias', 'gasto sanitario', 'gasto educativo', 'servicios publicos'],
  method:
    'Población media del año (Eurostat demo_gind). Gasto de las administraciones en sanidad (COFOG 07) y educación (COFOG 09), pasado a euros del último año con el IPCA armonizado (Eurostat). Camas totales = camas por 100.000 habitantes × población media / 100.000 (cálculo propio). Todo en índice con base en el primer año común = 100.',
  limitations: [
    'Gasto y camas son recursos, no resultados: no dicen si la atención es mejor o peor.',
    'Una población más envejecida necesita más atención sanitaria con el mismo número de habitantes.',
    'Faltan en los datos las plantillas de médicos, enfermeros y docentes por año; se muestra el último dato de la OCDE.',
  ],
  sources: [FUENTE_COFOG],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const camasHab = serie(d, 'camas-hospitalarias');
    const year = lastLabel(gastoFuncion(d, 'TOTAL'));
    if (!camasHab || !year) return null;
    const pob = poblacionMedia(d);
    const pPob: Point[] = [...pob].map(([label, value]) => ({ label, value }));
    const camas = pts(camasHab).map((p) => ({
      label: p.label,
      value: p.value === null || !pob.get(p.label) ? null : (p.value * (pob.get(p.label) as number)) / 1e5,
    }));
    const san = aEurosDe(d, gastoFuncion(d, 'GF07'), year);
    const edu = aEurosDe(d, gastoFuncion(d, 'GF09'), year);
    const labels = commonLabels(pPob, camas, san, edu);
    const base = labels[0];
    const last = labels.at(-1);
    if (!base || !last) return null;
    const ix = (p: Point[]) => only(indexBase100(p, base), labels);
    const v = (p: Point[]) => change(p, base, last) ?? 0;
    const c = mapa(pts(camasHab));
    return {
      headline: {
        value: signedPct(v(pPob)),
        label: `población entre ${base} y ${last}, frente a ${signedPct(v(camas))} en camas hospitalarias`,
        kind: 'calculo',
      },
      summary:
        `Entre ${base} y ${last}, la población varió ${signedPct(v(pPob))}; el gasto real en sanidad, ${signedPct(v(san))}; en educación, ${signedPct(v(edu))}, y el número de camas hospitalarias, ${signedPct(v(camas))}. ` +
        `Las camas por cada 100.000 habitantes pasaron de ${Math.round(c.get(base) ?? 0)} a ${Math.round(c.get(last) ?? 0)}.`,
      charts: [
        {
          type: 'indice-base-100',
          title: 'Población y recursos de sanidad y educación',
          unit: `Índice ${base} = 100 · cálculo propio con Eurostat`,
          markers: HITOS,
          series: [
            { name: 'Población', points: ix(pPob), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Gasto real en sanidad', points: ix(san), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Gasto real en educación', points: ix(edu), kind: 'calculo', unit: `Índice ${base} = 100` },
            { name: 'Camas hospitalarias', points: ix(camas), kind: 'calculo', unit: `Índice ${base} = 100` },
          ],
        },
        {
          type: 'lineas',
          title: 'Camas hospitalarias por habitante',
          unit: 'Camas por 100.000 habitantes · Eurostat',
          gap: true,
          digits: 0,
          series: [
            { name: 'España', points: pts(camasHab), kind: 'oficial', unit: camasHab.unit },
            {
              name: 'UE-27',
              points: camasHab.labels.map((label, i) => ({ label, value: camasHab.euValues?.[i] ?? null })),
              kind: 'oficial',
              unit: camasHab.unit,
            },
          ],
        },
      ],
      contrasts: [
        {
          title: OCDE['Sanidad'].title + ' · España frente a la OCDE',
          columns: ['Indicador', 'España', 'OCDE', 'Unidad'],
          rows: OCDE['Sanidad'].rows.map(([n, es, oc, u]) => ({
            label: n,
            values: [String(es).replace('.', ','), String(oc).replace('.', ','), u],
            source: { label: OCDE['Sanidad'].date, url: OCDE['Sanidad'].source },
          })),
          note: OCDE['Sanidad'].note,
        },
      ],
      notes: [
        'Si la línea de un recurso queda por debajo de la de población, ese recurso por habitante ha bajado.',
        'Las camas son solo un recurso: no miden la calidad ni la rapidez de la atención.',
      ],
      evidence: ['poblacion-residente', 'camas-hospitalarias', 'gasto-sanidad', 'gasto-educacion'].flatMap((id) => {
        const x = serie(d, id);
        return x ? [{ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit }] : [];
      }),
      period: last,
    };
  },
};
