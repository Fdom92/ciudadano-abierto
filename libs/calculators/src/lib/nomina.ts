import { round2 } from '@ca/utilities';
import { calcularRetencion, EntradaRetencion, ResultadoRetencion } from './irpf-retencion';
import { COTIZACION_GENERAL_2026 as C } from './params-2026';

/**
 * Estimación de nómina de una persona trabajadora por cuenta ajena en el régimen general.
 * Supuestos: retribución fija repartida en 12 o 14 pagas, con las pagas extra prorrateadas en la base de cotización;
 * sin horas extra, conceptos exentos ni retribución en especie.
 */
export interface EntradaNomina extends Omit<EntradaRetencion, 'retribucion' | 'cotizaciones'> {
  brutoAnual: number;
  pagas: 12 | 14;
  /** Determina el tipo de desempleo (1,55 % indefinido; 1,60 % temporal). */
  duracion: 'indefinido' | 'temporal';
  /** Base mínima de cotización del grupo profesional (euros/mes). Si se omite, no se aplica. */
  baseMinimaMensual?: number;
}

export interface ConceptoNomina {
  concepto: string;
  /** Porcentaje aplicado, si procede. */
  tipo?: number;
  anual: number;
}

export interface ResultadoNomina {
  brutoAnual: number;
  baseCotizacionMensual: number;
  cotizacionAnual: number;
  retencion: ResultadoRetencion;
  netoAnual: number;
  /** Importe bruto de cada paga. */
  brutoPaga: number;
  /** Neto de una paga ordinaria. */
  netoPagaOrdinaria: number;
  /** Neto de una paga extra (sin cotización, ya prorrateada); `null` con 12 pagas. */
  netoPagaExtra: number | null;
  /** Media mensual del neto anual (neto anual / 12). */
  netoMensualMedio: number;
  desglose: ConceptoNomina[];
}

/** Cotización de solidaridad mensual a cargo del trabajador sobre la retribución que excede la base máxima. */
export function cotizacionSolidaridad(retribucionMensual: number): number {
  let total = 0;
  let desde: number = C.baseMaximaMensual;
  for (const [hasta, tipo] of C.solidaridad) {
    if (retribucionMensual <= desde) break;
    total += (Math.min(retribucionMensual, hasta) - desde) * (tipo / 100);
    desde = hasta;
  }
  return total;
}

/** Datos de la persona para la retención, sin los campos propios de la nómina. */
function datosIrpf(e: EntradaNomina): Omit<EntradaRetencion, 'retribucion' | 'cotizaciones'> {
  const copia: Partial<EntradaNomina> = { ...e };
  delete copia.brutoAnual;
  delete copia.pagas;
  delete copia.duracion;
  delete copia.baseMinimaMensual;
  return copia as Omit<EntradaRetencion, 'retribucion' | 'cotizaciones'>;
}

export function calcularNomina(e: EntradaNomina): ResultadoNomina {
  const bruto = Math.max(0, e.brutoAnual);
  const mensual = bruto / 12;
  const base = Math.min(Math.max(mensual, e.baseMinimaMensual ?? 0), C.baseMaximaMensual);
  const desempleo = e.duracion === 'temporal' ? C.desempleoTemporal : C.desempleoIndefinido;
  const tipos: [string, number][] = [
    ['Contingencias comunes', C.contingenciasComunes],
    ['Desempleo', desempleo],
    ['Formación profesional', C.formacionProfesional],
    ['Mecanismo de equidad intergeneracional (MEI)', C.mei],
  ];
  const cotizaciones: ConceptoNomina[] = tipos.map(([concepto, tipo]) => ({ concepto, tipo, anual: round2(base * (tipo / 100) * 12) }));
  const solidaridad = round2(cotizacionSolidaridad(mensual) * 12);
  if (solidaridad > 0) cotizaciones.push({ concepto: 'Cotización de solidaridad', anual: solidaridad });
  const cotizacionAnual = round2(cotizaciones.reduce((s, c) => s + c.anual, 0));

  const retencion = calcularRetencion({ ...datosIrpf(e), retribucion: bruto, cotizaciones: cotizacionAnual });
  const netoAnual = round2(bruto - cotizacionAnual - retencion.importe);

  const brutoPaga = bruto / e.pagas;
  const irpfPaga = brutoPaga * (retencion.tipo / 100);
  const netoPagaOrdinaria = round2(brutoPaga - cotizacionAnual / 12 - irpfPaga);
  const netoPagaExtra = e.pagas === 14 ? round2(brutoPaga - irpfPaga) : null;

  return {
    brutoAnual: bruto,
    baseCotizacionMensual: round2(base),
    cotizacionAnual,
    retencion,
    netoAnual,
    brutoPaga: round2(brutoPaga),
    netoPagaOrdinaria,
    netoPagaExtra,
    netoMensualMedio: round2(netoAnual / 12),
    desglose: [...cotizaciones, { concepto: 'Retención de IRPF', tipo: retencion.tipo, anual: retencion.importe }],
  };
}

export interface ComparacionNominas {
  a: ResultadoNomina;
  b: ResultadoNomina;
  diferenciaBrutaAnual: number;
  diferenciaNetaAnual: number;
  /** Parte de la subida bruta que llega al neto, en %; `null` si no hay diferencia bruta. */
  porcentajeQueLlegaAlNeto: number | null;
}

export function compararNominas(a: EntradaNomina, b: EntradaNomina): ComparacionNominas {
  const ra = calcularNomina(a);
  const rb = calcularNomina(b);
  const db = rb.brutoAnual - ra.brutoAnual;
  const dn = round2(rb.netoAnual - ra.netoAnual);
  return { a: ra, b: rb, diferenciaBrutaAnual: round2(db), diferenciaNetaAnual: dn, porcentajeQueLlegaAlNeto: db === 0 ? null : round2((dn / db) * 100) };
}
