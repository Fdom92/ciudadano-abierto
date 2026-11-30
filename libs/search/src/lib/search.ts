import { fold } from '@ca/utilities';
import { Tool, TOOLS } from './catalog';

/**
 * Búsqueda local tolerante: sin servidor ni IA. Normaliza tildes, ignora palabras vacías,
 * reconoce frases completas y admite un error de escritura en palabras largas.
 */
const STOPWORDS = new Set(
  'a al algo como con cual cuanto cuanta cuantos de del donde el en es esta este hay la las lo los me mi mis mucho para por que quiero se si sobre su sus te tengo tu un una uno y ya yo voy hacer saber puedo necesito'.split(
    ' ',
  ),
);

export const tokens = (text: string): string[] =>
  fold(text)
    .replace(/[^a-z0-9ñ ]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));

/** Distancia de edición de Damerau-Levenshtein limitada a 1 (rápida). */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

function wordMatches(q: string, w: string): number {
  if (q === w) return 1;
  if (q.length >= 4 && w.startsWith(q)) return 0.8;
  if (w.length >= 4 && q.startsWith(w)) return 0.8;
  if (q.length >= 5 && withinOneEdit(q, w)) return 0.7;
  return 0;
}

export interface SearchItem {
  id: string;
  title: string;
  keywords: string[];
}

export interface SearchHit<T extends SearchItem> {
  item: T;
  score: number;
}

/** Busca en cualquier lista de elementos con título y palabras clave. */
export function searchItems<T extends SearchItem>(items: T[], query: string, limit = 5): SearchHit<T>[] {
  const q = tokens(query);
  const phrase = fold(query);
  if (!q.length) return [];
  const hits = items.map((item) => {
    let score = 0;
    for (const k of item.keywords) {
      // Bonificación solo para expresiones de varias palabras; las sueltas puntúan abajo.
      const fk = fold(k);
      const n = tokens(k).length;
      if (n > 1 && phrase.includes(fk)) score += 2 + n;
    }
    const vocab = new Set([...tokens(item.title), ...item.keywords.flatMap(tokens)]);
    for (const w of q) {
      let best = 0;
      for (const v of vocab) best = Math.max(best, wordMatches(w, v));
      score += best;
    }
    return { item, score };
  });
  return hits
    .filter((h) => h.score >= 0.7)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit);
}

/** Busca herramientas del catálogo. */
export function searchTools(query: string, limit = 5): SearchHit<SearchItem & { tool: Tool }>[] {
  return searchItems(
    TOOLS.map((tool) => ({ id: tool.id, title: tool.name, keywords: [...tool.keywords, tool.problem], tool })),
    query,
    limit,
  );
}
