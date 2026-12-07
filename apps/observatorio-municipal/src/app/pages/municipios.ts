import { fold } from '@ca/utilities';
import { Territorio, ultimo } from './partes';

export { deudaPorHabitante, municipiosDe, rentaMedia, ultimo } from './partes';
export type { DeudaMunicipal, ParoMunicipal, RentaMunicipal, Territorio } from './partes';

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

/** Convierte una serie año → valor en puntos para gráfica; «<5» y otros textos quedan como hueco. */
export function puntos(serie: Record<string, number | string> | undefined): { label: string; value: number | null }[] {
  if (!serie) return [];
  return Object.entries(serie)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, value: typeof v === 'number' ? v : null }));
}

/** «un 12 % más que», «un 5 % menos que» o «igual que» (±2 %). */
export function comparar(valor: number, referencia: number): string {
  const d = (valor / referencia - 1) * 100;
  if (Math.abs(d) < 2) return 'parecida a';
  return `un ${Math.round(Math.abs(d))} % ${d > 0 ? 'más alta' : 'más baja'} que`;
}
