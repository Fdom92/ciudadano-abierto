/**
 * Cifras editoriales del Observatorio: las que no vienen de una serie con API (comparativas de la OCDE, recaudación de la AEAT,
 * AIReF y FEDEA, escenario de la Comisión Europea, ejecución y contratación, hitos de las gráficas). Están en la capa de datos
 * (`data/cifras-editoriales.json`), cada bloque con su fuente; aquí solo se tipan. Se actualizan a mano (ver `data/README.md`).
 */
import cifras from '@ca/datos/cifras-editoriales.json';

/** Hechos fechados y neutrales para marcar en las gráficas anuales. */
export const HITOS: { label: string; text: string }[] = cifras.HITOS;

/** Comparativas con la OCDE por ámbito. Filas: [indicador, España, media OCDE, unidad]. */
// JSON no distingue tuplas de listas: se indica la forma de las filas (los tests calculan cada análisis con estos datos).
export const OCDE = cifras.OCDE as unknown as Record<
  string,
  { title: string; date: string; source: string; rows: [string, number, number, string][]; note: string }
>;

/** Recaudación tributaria de la AEAT, millones de euros. Filas: [impuesto, año anterior, último año]. */
export const RECAUDACION = cifras.RECAUDACION as Omit<typeof cifras.RECAUDACION, 'rows'> & { rows: [string, number, number][] };

/** Perspectiva de las pensiones a largo plazo (AIReF y FEDEA). */
export const PENSIONES_LARGO_PLAZO = cifras.PENSIONES_LARGO_PLAZO;

/** Escenario presupuestario de la Comisión Europea. Filas: [magnitud y tres años]. */
export const ESCENARIO_CE = cifras.ESCENARIO_CE as { source: string; rows: [string, string, string, string][] };

/** Cifras de ejecución presupuestaria, contratación y retribuciones, con la fuente de cada bloque. */
export const DINERO = cifras.DINERO as Omit<typeof cifras.DINERO, 'retribuciones'> & {
  retribuciones: { source: string; rows: [string, number][] };
};

/** Indicadores prioritarios por ámbito en «Cómo va este ámbito». */
export const PRIORIDAD: Record<string, string[]> = {
  Empleo: ['paro-trimestral', 'horas-efectivas', 'temporalidad-asalariada', 'mediana-real'],
  Vivienda: ['viv-terminadas', 'precio-vivienda', 'sobrecarga-alquiler-mercado', 'atrasos-vivienda'],
  Sanidad: ['gasto-sanidad', 'espera-medica', 'camas-hospitalarias', 'esperanza-vida'],
  Educación: ['gasto-educacion', 'abandono-educativo', 'educacion-superior-joven', 'sin-empleo-formacion'],
  Economía: ['crecimiento-real', 'pib-real-habitante', 'inflacion-armonizada', 'precios-alimentos'],
};
