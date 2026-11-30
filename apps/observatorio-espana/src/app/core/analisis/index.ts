import { AnalysisDefinition } from '@ca/analysis';
import { D, ref, serie } from './comun';
import { pibPorHabitante } from './pib-por-habitante';
import { cada100Euros } from './cada-100-euros';
import { viviendaRenta } from './vivienda-renta';
import { cotizacionesPensiones } from './cotizaciones-pensiones';
import { sanidadResultados } from './sanidad-resultados';
import { brutoNeto } from './bruto-neto';
import { salariosInflacion } from './salarios-inflacion';
import { paroEuropa } from './paro-europa';
import { educacionEuropa } from './educacion-europa';
import { ocupacionHoras } from './ocupacion-horas';
import { PENDIENTES } from './pendientes';

/**
 * Catálogo de análisis (docs/OBSERVATORIO-ANALISIS.md). Para añadir uno: crea un fichero en esta carpeta con su
 * definición (pregunta, método, limitaciones, fuentes y cálculo) y añádelo a esta lista y al pilar que corresponda
 * (core/pilares.ts). `validateDefinition` comprueba en los tests que cumple las reglas de rigor.
 */
export const ANALYSES: AnalysisDefinition<D>[] = [
  pibPorHabitante,
  cada100Euros,
  viviendaRenta,
  cotizacionesPensiones,
  sanidadResultados,
  brutoNeto,
  salariosInflacion,
  paroEuropa,
  educacionEuropa,
  ocupacionHoras,
  ...PENDIENTES,
];

/** Fuentes de un análisis: las declaradas o, si no hay, las de las series que usa. */
export function sourcesFor(a: AnalysisDefinition<D>, d: D): { label: string; url: string }[] {
  if (a.sources.length) return a.sources;
  const ids: Record<string, string[]> = {
    'vivienda-renta': ['precio-vivienda', 'ecv-renta-hogar', 'bde-anos-renta'],
    'cotizaciones-pensiones': ['ss-cotizaciones', 'ss-contributivas'],
    'salarios-inflacion': ['sueldo-mediano', 'mediana-real', 'inflacion-armonizada'],
    'ocupacion-horas': ['ocupacion-trimestral', 'horas-efectivas'],
    'paro-europa': ['paro-anual', 'paro-trimestral', 'paro-joven'],
    'educacion-europa': ['abandono-educativo'],
    'sanidad-resultados': ['gasto-sanidad', 'espera-medica', 'consulta-no-atendida'],
  };
  const seen = new Set<string>();
  return (ids[a.id] ?? []).flatMap((id) => ref(serie(d, id))).filter((s) => !seen.has(s.url) && !!seen.add(s.url));
}
