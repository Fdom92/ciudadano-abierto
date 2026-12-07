import { fold } from '@ca/utilities';
import { FichaMunicipio, IndiceMunicipios, ultimo } from './partes';

export { deudaPorHabitante, municipiosDe, rentaMedia, ultimo } from './partes';
export type { DeudaMunicipal, FichaMunicipio, IndiceMunicipios, MediasMunicipales, ParoMunicipal, ParteProvincia, RentaMunicipal, Territorio } from './partes';

export interface Coincidencia {
  /** Clave del municipio, como en la URL: `MU-28079`. */
  key: string;
  name: string;
  provincia: string;
}

/** Busca municipios por nombre, sin tildes; primero los que empiezan por el texto, luego por población. */
export function buscarMunicipios(indice: IndiceMunicipios, q: string, limite = 12): Coincidencia[] {
  const fq = fold(q.trim());
  if (fq.length < 2) return [];
  return indice.municipios
    .filter(([, nombre]) => fold(nombre).includes(fq))
    .map((m) => ({ m, empieza: fold(m[1]).startsWith(fq) ? 0 : 1 }))
    .sort((a, b) => a.empieza - b.empieza || b.m[3] - a.m[3] || a.m[1].localeCompare(b.m[1], 'es'))
    .slice(0, limite)
    .map(({ m: [cod, name, prov] }) => ({ key: `MU-${cod}`, name, provincia: indice.provincias[prov]?.[0] ?? '' }));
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

/** Una cifra con su año, para comparar dos municipios. */
export interface CifraAnio {
  valor: number | string;
  anio: string;
}
export interface FilaComparacion {
  nombre: string;
  unidad: 'personas' | 'euros';
  a?: CifraAnio;
  b?: CifraAnio;
}

/** Deuda viva a 31/12 del último año entre la población a 1 de enero del siguiente. Cálculo propio. */
export function deudaHabitante(f: FichaMunicipio): CifraAnio | undefined {
  const d = ultimo(f.deuda);
  const p = d ? f.population[String(Number(d[0]) + 1)] : undefined;
  return d && p ? { valor: d[1] / p, anio: d[0] } : undefined;
}

const cifra = (u: [string, number | string] | undefined): CifraAnio | undefined =>
  u && { valor: typeof u[1] === 'number' ? u[1] : 'Menos de 5', anio: u[0] };

/** Las cifras de dos municipios lado a lado, cada una con el último año que tiene; nunca se rellenan huecos. */
export function compararMunicipios(a: FichaMunicipio, b: FichaMunicipio): FilaComparacion[] {
  const filas = (f: FichaMunicipio) => [cifra(ultimo(f.population)), cifra(ultimo(f.paro)), cifra(ultimo(f.renta)), deudaHabitante(f)];
  const fa = filas(a);
  const fb = filas(b);
  const nombres: [string, FilaComparacion['unidad']][] = [
    ['Población', 'personas'],
    ['Paro registrado (octubre)', 'personas'],
    ['Renta neta media por habitante', 'euros'],
    ['Deuda del ayuntamiento por habitante', 'euros'],
  ];
  return nombres.map(([nombre, unidad], i) => ({ nombre, unidad, a: fa[i], b: fb[i] }));
}
