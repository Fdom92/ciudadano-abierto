/**
 * Modelos de los ficheros de `data/` que usa el Observatorio y accesos tipados a ellos.
 * Usa estas funciones en lugar de leer `data['…']` directamente: si cambia un fichero, solo hay que tocar aquí.
 */
import type { ObservatorioData } from '@ca/search';
import type { Serie } from './serie';
import type { SourceMap } from './serie';

export interface Contraste {
  topic: string;
  title: string;
  finding: string;
  contrast: string;
  test: string;
  refs: string[];
}

export interface Hito {
  date: string;
  text: string;
  url: string;
}

export interface Compromiso {
  territory: string;
  party: string;
  topic: string;
  title: string;
  origin: string;
  target: string;
  deadline: string;
  status: string;
  milestones: Hito[];
  result: string;
  nextCheck?: string;
}

export interface Verificacion {
  id: string;
  party: string;
  topic: string;
  minute: string;
  claim: string;
  status: string;
  detail: string;
  refs: string[];
  checked: string;
}

export interface Propuesta {
  topic: string;
  title: string;
  reference: string;
  evidence: string;
  feasibility: string;
  cost: string;
  source?: string;
}

export interface Programa {
  party: string;
  actor: string;
  url: string;
  document: string;
  scope: string;
  proposals: Propuesta[];
}

/** Gasto de las administraciones por funciones (COFOG): `TOTAL`, áreas `GFnn` y subfunciones `GFnnnn`. */
export interface CuentasPublicas {
  sourceUrl: string;
  labels: string[];
  series: { id: string; name: string; values: (number | null)[] }[];
}

type D = ObservatorioData | undefined;

/** Todas las series de indicadores (historico, vivienda y calidad). */
export const series = (d: D): Serie[] => (d?.['all'] as Serie[] | undefined) ?? [];
/** Temas de los contrastes, en el orden del fichero. */
export const temas = (d: D): string[] => (d?.['topics'] as string[] | undefined) ?? [];
export const contrastes = (d: D): Contraste[] => (d?.['contrastes']?.files as Contraste[] | undefined) ?? [];
export const revisionContrastes = (d: D): string => (d?.['contrastes']?.reviewed as string | undefined) ?? '';
/** Catálogo de fuentes citadas por clave: [etiqueta, url, descripción]. */
export const fuentesContraste = (d: D): SourceMap => (d?.['contrastes']?.sources as SourceMap | undefined) ?? {};
export const compromisos = (d: D): Compromiso[] => (d?.['compromisos']?.records as Compromiso[] | undefined) ?? [];
export const auditoria = (d: D): Verificacion[] => (d?.['auditoria'] as Verificacion[] | undefined) ?? [];
export const programas = (d: D): Programa[] => (d?.['programas']?.parties as Programa[] | undefined) ?? [];
export const cuentasPublicas = (d: D): CuentasPublicas | undefined => d?.['cuentas'] as CuentasPublicas | undefined;

/**
 * Verificaciones de medios independientes y evaluaciones de la AIReF por pilar
 * (`verificaciones.json`, scripts/data/actualizar-verificaciones.py).
 */
export interface Verificaciones {
  actualizado: string;
  nota: string;
  fuentes: Record<string, { nombre: string; web: string; tipo: string; clase: 'verificacion' | 'evaluacion' }>;
  pilares: Record<string, { fuente: string; titulo: string; fecha: string; url: string }[]>;
}
