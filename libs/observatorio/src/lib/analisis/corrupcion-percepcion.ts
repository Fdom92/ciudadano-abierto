import { AnalysisDefinition } from '@ca/analysis';
import { D, fila, pts, serie, ultimo } from './comun';

export const corrupcionPercepcion: AnalysisDefinition<D> = {
  id: 'corrupcion-percepcion',
  title: 'Índice de percepción de la corrupción',
  question: '¿Cómo se percibe la corrupción en España frente a Europa?',
  description: 'Muestra la puntuación de España en el índice de percepción de la corrupción de Transparency International frente a la media de la UE-27.',
  category: 'Integridad institucional',
  featured: true,
  datasets: ['historico'],
  keywords: ['corrupcion', 'percepcion de la corrupcion', 'transparencia', 'calidad institucional', 'transparency international'],
  method:
    'Índice de percepción de la corrupción de Transparency International (0 = muy corrupto, 100 = muy limpio), difundido por Eurostat (sdg_16_50). Se muestran España y la media de la UE-27.',
  limitations: [
    'Mide percepciones de personas expertas y empresas, no casos probados ni dinero defraudado.',
    'Un cambio de pocos puntos puede estar dentro del margen de error del índice.',
    'No identifica administraciones, partidos ni personas.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const s = serie(d, 'percepcion-corrupcion');
    const es = ultimo(s);
    const ue = ultimo(s, true);
    if (!s || !es) return null;
    const vals = pts(s).filter((p) => p.value !== null) as { label: string; value: number }[];
    const max = vals.reduce((a, b) => (b.value > a.value ? b : a), vals[0]);
    return {
      headline: {
        value: String(es.value),
        label: `puntos sobre 100 en ${es.label}${ue ? ` (UE-27: ${ue.value})` : ''}; más puntos, menos corrupción percibida`,
        kind: 'oficial',
      },
      summary: `España obtuvo ${es.value} puntos en ${es.label}${ue ? `, frente a ${ue.value} de media en la UE-27` : ''}. Su mejor puntuación de la serie fue ${max.value} en ${max.label}.`,
      charts: [
        {
          type: 'lineas',
          title: 'Índice de percepción de la corrupción',
          unit: 'Puntos de 0 a 100 · Transparency International vía Eurostat',
          gap: true,
          digits: 0,
          series: [
            { name: 'España', points: pts(s), kind: 'oficial', unit: s.unit },
            { name: 'UE-27', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })), kind: 'oficial', unit: s.unit },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Recursos de la justicia',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [fila('Gasto público en tribunales de justicia', serie(d, 'gasto-tribunales'))],
        },
      ],
      notes: [
        'Una puntuación más alta indica menos corrupción percibida.',
        'El seguimiento de las promesas y los pactos documentados está en «Gobierno y elecciones», con la fuente de cada expediente.',
      ],
      evidence: [{ name: s.name, points: pts(s), kind: 'oficial', unit: s.unit }],
      period: es.label,
    };
  },
};
