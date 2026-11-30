import { AnalysisDefinition } from '@ca/analysis';
import { D, fila, n1, pts, serie, ultimo } from './comun';

export const emancipacion: AnalysisDefinition<D> = {
  id: 'emancipacion',
  title: 'Edad de emancipación en España y Europa',
  question: '¿A qué edad se van los jóvenes de casa de sus padres?',
  description: 'Compara la edad media a la que los jóvenes dejan el hogar familiar en España y en la UE-27, junto con el esfuerzo de pagar un alquiler.',
  category: 'Vivienda',
  featured: true,
  datasets: ['historico'],
  keywords: ['emancipacion', 'jovenes', 'irse de casa', 'vivir con los padres', 'edad de emancipacion'],
  method: 'Edad media estimada de salida del hogar de los padres (Eurostat yth_demo_030, a partir de la Encuesta de Fuerza de Trabajo de la UE).',
  limitations: [
    'Es una estimación a partir de una encuesta, no un registro: cambios de pocas décimas no son significativos.',
    'No distingue los motivos (vivienda, empleo, estudios o preferencias).',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const s = serie(d, 'edad-emancipacion');
    const es = ultimo(s);
    const ue = ultimo(s, true);
    if (!s || !es) return null;
    const primero = pts(s).find((p) => p.value !== null);
    return {
      headline: { value: n1(es.value) + ' años', label: `edad media de emancipación en ${es.label}${ue ? ` (UE-27: ${n1(ue.value)})` : ''}`, kind: 'oficial' },
      summary:
        `En ${es.label}, los jóvenes dejaron el hogar de sus padres a los ${n1(es.value)} años de media${ue ? `, ${n1(es.value - ue.value)} años más tarde que la media de la UE-27` : ''}.` +
        (primero?.value != null ? ` En ${primero.label} la edad era de ${n1(primero.value)} años.` : ''),
      charts: [
        {
          type: 'lineas',
          title: 'Edad media de salida del hogar de los padres',
          unit: 'Años · Eurostat',
          gap: true,
          series: [
            { name: 'España', points: pts(s), kind: 'oficial', unit: 'años' },
            { name: 'UE-27', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })), kind: 'oficial', unit: 'años' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Vivienda y empleo de los jóvenes',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Inquilinos a precio de mercado con sobrecarga', serie(d, 'sobrecarga-alquiler-mercado')),
            fila('Paro juvenil', serie(d, 'paro-joven')),
            fila('Jóvenes sin empleo ni estudios', serie(d, 'sin-empleo-formacion')),
          ],
          note: 'Se muestran juntas para dar contexto; no permiten saber cuánto pesa cada una en la decisión de emanciparse.',
        },
      ],
      notes: ['La media de la UE-27 agrupa países con edades de emancipación muy distintas.'],
      evidence: [{ name: s.name, points: pts(s), kind: 'oficial', unit: s.unit }],
      period: es.label,
    };
  },
};
