import { fold } from '@ca/utilities';

/** Estructuras de `data/territorios.json`, `paro-municipal.json`, `deuda-municipal.json` y `renta-municipal.json`. */
export interface Territorio {
  key: string;
  name: string;
  parent: string;
  level: string;
  population: Record<string, number>;
}
export interface ParoMunicipal {
  sources: Record<string, string>;
  /** Recuentos pequeños aparecen como «<5». */
  values: Record<string, Record<string, number | string>>;
}
export interface DeudaMunicipal {
  years: number[];
  sources: Record<string, string>;
  values: Record<string, Record<string, number>>;
}
/** Clave: código INE del municipio sin el prefijo «MU-». */
export type RentaMunicipal = Record<string, Record<string, number>>;

export interface Coincidencia {
  t: Territorio;
  provincia: string;
}

/** Busca municipios por nombre, sin tildes; primero los que empiezan por el texto, luego por población. */
export function buscarMunicipios(territorios: Territorio[], q: string, limite = 12): Coincidencia[] {
  const fq = fold(q.trim());
  if (fq.length < 2) return [];
  const nombres = new Map(territorios.map((t) => [t.key, t.name]));
  return territorios
    .filter((t) => t.level === 'Municipio' && fold(t.name).includes(fq))
    .map((t) => ({ t, empieza: fold(t.name).startsWith(fq) ? 0 : 1, pob: ultimo(t.population)?.[1] ?? 0 }))
    .sort((a, b) => a.empieza - b.empieza || b.pob - a.pob || a.t.name.localeCompare(b.t.name, 'es'))
    .slice(0, limite)
    .map(({ t }) => ({ t, provincia: nombres.get(t.parent) ?? '' }));
}

/** Último año con dato numérico de una serie año → valor. */
export function ultimo<T>(serie: Record<string, T> | undefined): [string, T] | undefined {
  if (!serie) return undefined;
  return Object.entries(serie)
    .filter(([, v]) => v !== null && v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .at(-1);
}

/** Convierte una serie año → valor en puntos para gráfica; «<5» y otros textos quedan como hueco. */
export function puntos(serie: Record<string, number | string> | undefined): { label: string; value: number | null }[] {
  if (!serie) return [];
  return Object.entries(serie)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, value: typeof v === 'number' ? v : null }));
}

/** Municipios de un ámbito: los de una provincia (`PR-…`) o todos (`ES`). */
export function municipiosDe(territorios: Territorio[], ambito: string): Territorio[] {
  return territorios.filter((t) => t.level === 'Municipio' && (ambito === 'ES' || t.parent === ambito));
}

/**
 * Renta media por habitante de un conjunto de municipios en un año: media de cada municipio ponderada por su población ese año
 * (equivale a renta total / población). Solo cuenta los municipios con dato de renta y de población. Cálculo propio.
 */
export function rentaMedia(municipios: Territorio[], renta: RentaMunicipal, anio: string): number | null {
  let suma = 0;
  let pob = 0;
  for (const t of municipios) {
    const r = renta[t.key.replace(/^MU-/, '')]?.[anio];
    const p = t.population[anio];
    if (typeof r === 'number' && p) {
      suma += r * p;
      pob += p;
    }
  }
  return pob ? suma / pob : null;
}

/** Deuda viva por habitante de un conjunto de municipios: deuda a 31/12 del año entre la población a 1 de enero del siguiente. Cálculo propio. */
export function deudaPorHabitante(municipios: Territorio[], deuda: DeudaMunicipal, anio: string): number | null {
  let suma = 0;
  let pob = 0;
  const siguiente = String(Number(anio) + 1);
  for (const t of municipios) {
    const d = deuda.values[t.key]?.[anio];
    const p = t.population[siguiente];
    if (typeof d === 'number' && p) {
      suma += d;
      pob += p;
    }
  }
  return pob ? suma / pob : null;
}

/** «un 12 % más que», «un 5 % menos que» o «igual que» (±2 %). */
export function comparar(valor: number, referencia: number): string {
  const d = (valor / referencia - 1) * 100;
  if (Math.abs(d) < 2) return 'parecida a';
  return `un ${Math.round(Math.abs(d))} % ${d > 0 ? 'más alta' : 'más baja'} que`;
}
