import { searchItems } from '@ca/search';
import { ANALYSES } from './analisis';
import type { D } from './analisis/comun';

export interface AnalisisEncontrado {
  id: string;
  pregunta: string;
  /** Cifra principal y su explicación, ya calculadas con los datos cargados. */
  valor: string;
  etiqueta: string;
}

/** Puntuación mínima de `searchItems` para dar un análisis como respuesta (evita coincidencias por una palabra suelta). */
const UMBRAL = 3;

/**
 * Análisis publicados que responden a una pregunta en lenguaje natural («¿Cobro más de verdad?» → salarios frente a
 * precios). Busca en la pregunta y las palabras clave de cada análisis y lo calcula con los datos dados.
 */
export function buscarAnalisis(q: string, d: D, limite = 2): AnalisisEncontrado[] {
  const publicados = ANALYSES.filter((a) => a.status === 'publicado' && a.compute).map((a) => ({ ...a, title: a.question }));
  return searchItems(publicados, q, limite)
    .filter((h) => h.score >= UMBRAL)
    .flatMap(({ item: a }) => {
      const r = a.compute?.(d);
      return r ? [{ id: a.id, pregunta: a.question, valor: r.headline.value, etiqueta: r.headline.label }] : [];
    });
}
