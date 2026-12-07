/**
 * Datos municipales por partes: el índice para buscar, una parte por provincia y las medias de provincia y España, generados a partir de
 * `data/territorios.json`, `paro-municipal.json`, `deuda-municipal.json` y `renta-municipal.json`.
 *
 * Este fichero no importa nada: lo usan la app y `scripts/data/municipios-por-partes.mts`, que Node ejecuta tal cual. Así las medias
 * publicadas se calculan con las mismas fórmulas que la ficha.
 */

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

/** Índice para buscar: código INE, nombre, código de provincia y última población. */
export interface IndiceMunicipios {
  /** Código de provincia → [provincia, comunidad]. */
  provincias: Record<string, [string, string]>;
  municipios: [codigo: string, nombre: string, provincia: string, poblacion: number][];
}

/** Lo que hace falta de un municipio para su ficha. */
export interface FichaMunicipio {
  name: string;
  population: Record<string, number>;
  /** Recuentos pequeños aparecen como «<5». */
  paro?: Record<string, number | string>;
  deuda?: Record<string, number>;
  renta?: Record<string, number>;
}

/** Una provincia: sus municipios por clave (`MU-28079`). */
export interface ParteProvincia {
  municipios: Record<string, FichaMunicipio>;
}

/** Medias por año de cada provincia (por código) y de España (`ES`). Cálculo propio, redondeado a céntimos. */
export interface MediasMunicipales {
  renta: Record<string, Record<string, number>>;
  deudaHab: Record<string, Record<string, number>>;
}

/** Último año con dato numérico de una serie año → valor. */
export function ultimo<T>(serie: Record<string, T> | undefined): [string, T] | undefined {
  if (!serie) return undefined;
  return Object.entries(serie)
    .filter(([, v]) => v !== null && v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .at(-1);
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

const codigo = (key: string) => key.replace(/^[A-Z]{2}-/, '');
const centimos = (v: number) => Math.round(v * 100) / 100;

/** Medias de un conjunto de municipios en cada año con dato; los años sin ningún dato no aparecen. */
function mediasPorAnio(anios: string[], calcular: (anio: string) => number | null): Record<string, number> {
  const r: Record<string, number> = {};
  for (const a of anios) {
    const v = calcular(a);
    if (v !== null) r[a] = centimos(v);
  }
  return r;
}

export function generarPartes(
  territorios: Territorio[],
  paro: ParoMunicipal,
  deuda: DeudaMunicipal,
  renta: RentaMunicipal,
): { indice: IndiceMunicipios; provincias: Record<string, ParteProvincia>; medias: MediasMunicipales } {
  const porClave = new Map(territorios.map((t) => [t.key, t]));
  const municipios = territorios.filter((t) => t.level === 'Municipio');
  const indice: IndiceMunicipios = { provincias: {}, municipios: [] };
  const provincias: Record<string, ParteProvincia> = {};
  for (const t of municipios) {
    const prov = codigo(t.parent);
    if (!indice.provincias[prov]) {
      const p = porClave.get(t.parent);
      indice.provincias[prov] = [p?.name ?? '', porClave.get(p?.parent ?? '')?.name ?? ''];
    }
    indice.municipios.push([codigo(t.key), t.name, prov, ultimo(t.population)?.[1] ?? 0]);
    const ficha: FichaMunicipio = { name: t.name, population: t.population };
    const pa = paro.values[t.key];
    const de = deuda.values[t.key];
    const re = renta[codigo(t.key)];
    if (pa) ficha.paro = pa;
    if (de) ficha.deuda = de;
    if (re) ficha.renta = re;
    (provincias[prov] ??= { municipios: {} }).municipios[t.key] = ficha;
  }
  const aniosRenta = [...new Set(Object.values(renta).flatMap((r) => Object.keys(r)))].sort();
  const aniosDeuda = deuda.years.map(String);
  const medias: MediasMunicipales = { renta: {}, deudaHab: {} };
  for (const ambito of ['ES', ...Object.keys(provincias).sort()]) {
    const conjunto = municipiosDe(municipios, ambito === 'ES' ? 'ES' : `PR-${ambito}`);
    medias.renta[ambito] = mediasPorAnio(aniosRenta, (a) => rentaMedia(conjunto, renta, a));
    medias.deudaHab[ambito] = mediasPorAnio(aniosDeuda, (a) => deudaPorHabitante(conjunto, deuda, a));
  }
  return { indice, provincias, medias };
}
