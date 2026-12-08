import { round2 } from '@ca/utilities';
import { calcularRetencion, EntradaRetencion, ResultadoRetencion } from './irpf-retencion';
import { COTIZACION_GENERAL, ParametrosCotizacion, parametrosCotizacion, parametrosRetencion, RETRIBUCION_FLEXIBLE as F } from './parametros';

/**
 * Estimación de nómina de una persona trabajadora por cuenta ajena en el régimen general.
 * Supuestos: retribución fija repartida en 12 o 14 pagas, con las pagas extra prorrateadas en la base de cotización; sin horas extra.
 * La retribución flexible (opcional) es parte del bruto que se cobra en especie: cotiza igual que el sueldo, salvo la formación exigida
 * por el puesto, y no tributa en IRPF hasta los límites de la ley (`data/normativa/retribucion-flexible.json`).
 */

/** Parte del bruto anual que se cobra en especie. Importes en euros. */
export interface RetribucionFlexible {
  /** Tarjeta o vale comida por día hábil, y días al año. */
  comidaDiaria?: number;
  diasComida?: number;
  /** Tarjeta de transporte público al mes, y meses al año. */
  transporteMensual?: number;
  mesesTransporte?: number;
  /** Seguro médico al año (total), personas cubiertas (trabajador, cónyuge, hijos) y cuántas con discapacidad. */
  seguroAnual?: number;
  personasSeguro?: number;
  personasSeguroDiscapacidad?: number;
  /** Guardería (primer ciclo de educación infantil) al año. */
  guarderiaAnual?: number;
  /** Formación exigida por el puesto, al año. */
  formacionAnual?: number;
}

export interface ResultadoFlexible {
  /** Todo lo que se cobra en especie al año. */
  total: number;
  /** Parte exenta de IRPF. */
  exento: number;
  /** Parte que tributa (lo que pasa de los límites). */
  sujeto: number;
  /** IRPF que se deja de retener frente a cobrar todo en dinero. */
  ahorroIrpf: number;
  /** Si la especie supera el tope del Estatuto de los Trabajadores (30 % del salario). */
  superaTope: boolean;
}
export interface EntradaNomina extends Omit<EntradaRetencion, 'retribucion' | 'cotizaciones'> {
  brutoAnual: number;
  pagas: 12 | 14;
  /** Determina el tipo de desempleo (1,55 % indefinido; 1,60 % temporal). */
  duracion: 'indefinido' | 'temporal';
  /** Base mínima de cotización del grupo profesional (euros/mes). Si se omite, no se aplica. */
  baseMinimaMensual?: number;
  /** Parte del bruto que se cobra en especie (opcional). */
  flexible?: RetribucionFlexible;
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
  /** Neto total: bruto menos cotizaciones y retención (incluye lo cobrado en especie). */
  netoAnual: number;
  /** Lo que llega en dinero al año: el neto total menos lo cobrado en especie. */
  netoDinerarioAnual: number;
  flexible: ResultadoFlexible;
  /** Importe bruto de cada paga. */
  brutoPaga: number;
  /** Neto en dinero de una paga ordinaria (la especie se reparte en las 12 mensualidades). */
  netoPagaOrdinaria: number;
  /** Neto de una paga extra (sin cotización, ya prorrateada); `null` con 12 pagas. */
  netoPagaExtra: number | null;
  /** Media mensual del neto anual (neto anual / 12). */
  netoMensualMedio: number;
  desglose: ConceptoNomina[];
}

/** Cotización de solidaridad mensual a cargo del trabajador sobre la retribución que excede la base máxima. */
export function cotizacionSolidaridad(retribucionMensual: number, C: ParametrosCotizacion = COTIZACION_GENERAL): number {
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
  delete copia.flexible;
  return copia as Omit<EntradaRetencion, 'retribucion' | 'cotizaciones'>;
}

/** Cuánto de la retribución flexible está en especie, cuánto es exento de IRPF y cuánto es formación (que tampoco cotiza). */
function especie(f: RetribucionFlexible = {}): { total: number; exento: number; formacion: number } {
  const n = (v?: number) => Math.max(0, v ?? 0);
  const comida = n(f.comidaDiaria) * n(f.diasComida);
  const comidaExenta = Math.min(n(f.comidaDiaria), F.comidaDiariaExenta) * n(f.diasComida);
  const transporte = n(f.transporteMensual) * n(f.mesesTransporte);
  const transporteExento = Math.min(Math.min(n(f.transporteMensual), F.transporteMensualExento) * n(f.mesesTransporte), F.transporteAnualExento);
  const conDiscapacidad = Math.min(n(f.personasSeguroDiscapacidad), n(f.personasSeguro));
  const limiteSeguro = (n(f.personasSeguro) - conDiscapacidad) * F.seguroPersonaExento + conDiscapacidad * F.seguroDiscapacidadExento;
  const seguroExento = Math.min(n(f.seguroAnual), limiteSeguro);
  const formacion = n(f.formacionAnual);
  const total = comida + transporte + n(f.seguroAnual) + n(f.guarderiaAnual) + formacion;
  return { total, exento: comidaExenta + transporteExento + seguroExento + n(f.guarderiaAnual) + formacion, formacion };
}

function cotizacionesDe(baseMensual: number, retribucionMensual: number, duracion: EntradaNomina['duracion'], C: ParametrosCotizacion): ConceptoNomina[] {
  const desempleo = duracion === 'temporal' ? C.desempleoTemporal : C.desempleoIndefinido;
  const tipos = (
    [
      ['Contingencias comunes', C.contingenciasComunes],
      ['Desempleo', desempleo],
      ['Formación profesional', C.formacionProfesional],
      ['Mecanismo de equidad intergeneracional (MEI)', C.mei],
    ] as [string, number][]
  ).filter(([, tipo]) => tipo > 0); // el MEI no existía antes de 2023
  const cotizaciones: ConceptoNomina[] = tipos.map(([concepto, tipo]) => ({ concepto, tipo, anual: round2(baseMensual * (tipo / 100) * 12) }));
  const solidaridad = round2(cotizacionSolidaridad(retribucionMensual, C) * 12);
  if (solidaridad > 0) cotizaciones.push({ concepto: 'Cotización de solidaridad', anual: solidaridad });
  return cotizaciones;
}

/**
 * Nómina anual con las cifras vigentes o, con `ejercicio`, con las verificadas de ese año (para comparar «a igual salario real»).
 * La retribución flexible solo tiene cifras verificadas del año vigente.
 */
export function calcularNomina(e: EntradaNomina, ejercicio?: number): ResultadoNomina {
  const C = parametrosCotizacion(ejercicio);
  const P = parametrosRetencion(ejercicio);
  const bruto = Math.max(0, e.brutoAnual);
  const sp = especie(e.flexible);
  if (ejercicio !== undefined && sp.total > 0) throw new Error(`Sin cifras verificadas de retribución flexible para ${ejercicio}.`);
  // Cotiza todo el bruto, en dinero o en especie, salvo la formación exigida por el puesto (LGSS art. 147.2.d).
  const mensual = (bruto - sp.formacion) / 12;
  const base = Math.min(Math.max(mensual, e.baseMinimaMensual ?? 0), C.baseMaximaMensual);
  const cotizaciones = cotizacionesDe(base, mensual, e.duracion, C);
  const cotizacionAnual = round2(cotizaciones.reduce((s, c) => s + c.anual, 0));

  // Tributa el bruto menos la parte exenta de la especie.
  const persona = datosIrpf(e);
  const retencion = calcularRetencion({ ...persona, retribucion: Math.max(0, bruto - sp.exento), cotizaciones: cotizacionAnual }, P);
  const sinFlexible = sp.total > 0 ? calcularRetencion({ ...persona, retribucion: bruto, cotizaciones: cotizacionAnual }, P) : retencion;
  const netoAnual = round2(bruto - cotizacionAnual - retencion.importe);
  const netoDinerario = round2(netoAnual - sp.total);

  // Cada paga ordinaria lleva una doceava parte de la especie; la retención se aplica a lo que tributa de esa paga.
  const brutoPaga = bruto / e.pagas;
  const especieMes = sp.total / 12;
  const sujetoEspecieMes = (sp.total - sp.exento) / 12;
  const irpfPaga = (brutoPaga - especieMes + sujetoEspecieMes) * (retencion.tipo / 100);
  const netoPagaOrdinaria = round2(brutoPaga - especieMes - cotizacionAnual / 12 - irpfPaga);
  const netoPagaExtra = e.pagas === 14 ? round2(brutoPaga - brutoPaga * (retencion.tipo / 100)) : null;

  return {
    brutoAnual: bruto,
    baseCotizacionMensual: round2(base),
    cotizacionAnual,
    retencion,
    netoAnual,
    netoDinerarioAnual: netoDinerario,
    flexible: {
      total: round2(sp.total),
      exento: round2(sp.exento),
      sujeto: round2(sp.total - sp.exento),
      ahorroIrpf: round2(sinFlexible.importe - retencion.importe),
      superaTope: bruto > 0 && sp.total - sp.formacion > (bruto * F.especieMaximoPct) / 100,
    },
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
