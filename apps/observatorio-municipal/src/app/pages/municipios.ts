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
