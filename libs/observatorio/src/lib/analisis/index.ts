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
import { salarioMedioMediano } from './salario-medio-mediano';
import { costeVida } from './coste-vida';
import { temporalidadParcialidad } from './temporalidad-parcialidad';
import { fijosDiscontinuos } from './fijos-discontinuos';
import { viviendaProtegida } from './vivienda-protegida';
import { poblacionVivienda } from './poblacion-vivienda';
import { crecimientoPoblacion } from './crecimiento-poblacion';
import { poblacionServicios } from './poblacion-servicios';
import { gastoRealHabitante } from './gasto-real-habitante';
import { deudaIntereses } from './deuda-intereses';
import { recaudacionImpuestos } from './recaudacion-impuestos';
import { recaudacionServicios } from './recaudacion-servicios';
import { presupuestoEjecucion, fuentesEjecucion } from './presupuesto-ejecucion';
import { corrupcionPercepcion } from './corrupcion-percepcion';
import { hogaresViviendas } from './hogares-viviendas';
import { pensionesSalarios } from './pensiones-salarios';
import { poderAdquisitivoMedidas } from './poder-adquisitivo-medidas';
import { irpfSalarioReal } from './irpf-salario-real';
import { productividadSalarios } from './productividad-salarios';
import { ahorroHogares } from './ahorro-hogares';
import { emancipacion } from './emancipacion';
import { pobrezaTransferencias } from './pobreza-transferencias';
import { portalesOficiales } from './portales-oficiales';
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
  salarioMedioMediano,
  costeVida,
  temporalidadParcialidad,
  fijosDiscontinuos,
  viviendaProtegida,
  poblacionVivienda,
  crecimientoPoblacion,
  poblacionServicios,
  gastoRealHabitante,
  deudaIntereses,
  recaudacionImpuestos,
  recaudacionServicios,
  presupuestoEjecucion,
  corrupcionPercepcion,
  hogaresViviendas,
  pensionesSalarios,
  poderAdquisitivoMedidas,
  irpfSalarioReal,
  productividadSalarios,
  ahorroHogares,
  emancipacion,
  pobrezaTransferencias,
  portalesOficiales,
  ...PENDIENTES,
];

/** Ficheros de `data/` que necesitan los análisis, además de los básicos. */
export const DATOS_ANALISIS = [...new Set(ANALYSES.flatMap((a) => a.datasets))];

/** Series que usa cada análisis (para citar sus fuentes y no repetirlas como hallazgos sueltos). */
export const SERIES_DE_ANALISIS: Record<string, string[]> = {
  'vivienda-renta': ['precio-vivienda', 'ecv-renta-hogar', 'bde-anos-renta'],
  'cotizaciones-pensiones': ['ss-cotizaciones', 'ss-contributivas'],
  'salarios-inflacion': ['sueldo-mediano', 'mediana-real', 'inflacion-armonizada'],
  'ocupacion-horas': ['ocupacion-trimestral', 'horas-efectivas'],
  'paro-europa': ['paro-anual', 'paro-trimestral', 'paro-joven'],
  'educacion-europa': ['abandono-educativo'],
  'sanidad-resultados': ['gasto-sanidad', 'espera-medica', 'consulta-no-atendida'],
  'salario-medio-mediano': ['sueldo-medio', 'sueldo-mediano'],
  'coste-vida': ['sueldo-mediano', 'inflacion-armonizada', 'precios-alimentos', 'precios-energia', 'alquileres-ipca'],
  'temporalidad-parcialidad': ['temporalidad-asalariada', 'parcialidad-involuntaria', 'temporalidad'],
  'fijos-discontinuos': ['fd-actividad'],
  'vivienda-protegida': ['viv-protegidas-fin'],
  'poblacion-vivienda': ['poblacion-residente', 'viv-terminadas'],
  'crecimiento-poblacion': ['nacimientos', 'poblacion-residente', 'inmigracion', 'emigracion'],
  'poblacion-servicios': ['poblacion-residente', 'camas-hospitalarias', 'inflacion-armonizada'],
  'gasto-real-habitante': ['poblacion-residente', 'inflacion-armonizada'],
  'deuda-intereses': ['deuda-pib'],
  'recaudacion-impuestos': ['presion-fiscal'],
  'hogares-viviendas': ['hogares', 'viv-terminadas'],
  'portales-oficiales': ['fotocasa-venta', 'fotocasa-alquiler', 'ipv-nacional', 'ine-ipva-tasa', 'alquileres-ipca'],
  'pensiones-salarios': ['pension-media-jubilacion-1dic', 'pension-media-1dic', 'salario-medio-anual', 'salario-mediano-anual', 'inflacion-armonizada'],
  'irpf-salario-real': ['inflacion-armonizada'],
  'poder-adquisitivo-medidas': [
    'pension-media-1dic',
    'salario-medio-anual',
    'renta-mediana-65',
    'inflacion-armonizada',
    'precios-alimentos',
    'ipca-vivienda',
  ],
  'productividad-salarios': ['productividad-hora', 'remuneracion-hora', 'inflacion-armonizada'],
  'ahorro-hogares': ['tasa-ahorro-hogares'],
  emancipacion: ['edad-emancipacion'],
  'pobreza-transferencias': ['pobreza-antes-transferencias', 'pobreza-despues-transferencias', 'pobreza-infantil'],
  'recaudacion-servicios': ['presion-fiscal', 'gasto-publico', 'inflacion-armonizada', 'espera-medica', 'abandono-educativo'],
  'corrupcion-percepcion': ['percepcion-corrupcion'],
};

/** Fuentes de un análisis: las declaradas más las de las series que usa. */
export function sourcesFor(a: AnalysisDefinition<D>, d: D): { label: string; url: string }[] {
  const extra = a.id === 'presupuesto-ejecucion' ? fuentesEjecucion(d) : [];
  const seen = new Set<string>();
  return [...a.sources, ...extra, ...(SERIES_DE_ANALISIS[a.id] ?? []).flatMap((id) => ref(serie(d, id)))].filter(
    (s) => !seen.has(s.label) && !!seen.add(s.label),
  );
}
