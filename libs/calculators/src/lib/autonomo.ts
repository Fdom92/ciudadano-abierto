import { round2 } from '@ca/utilities';
import { calcularNomina, EntradaNomina } from './nomina';
import { IVA_2026, RETA_2026 } from './params-2026';

/**
 * Estimación orientativa de los ingresos de una persona autónoma en estimación directa.
 * Distingue IVA (no es ingreso: se cobra y se ingresa a Hacienda), cotización (RETA), provisión para IRPF y beneficio.
 *
 * Simplificaciones: el rendimiento neto para elegir tramo es facturación menos gastos, sin la cuota de autónomo
 * (equivale a casilla 0224 + 0186). No se aplican gastos de difícil justificación, tarifa plana ni bonificaciones,
 * porque esos parámetros no están verificados. La provisión de IRPF es un porcentaje elegido por la persona usuaria,
 * no la cuota real del impuesto.
 */
export interface TramoReta {
  indice: number;
  hasta: number;
  baseMinima: number;
  baseMaxima: number;
}

/** Tramo del RETA 2026 según el rendimiento neto mensual. */
export function tramoReta(rendimientoNetoMensual: number): TramoReta {
  const r = Math.round(rendimientoNetoMensual * 100) / 100;
  const i = RETA_2026.tramos.findIndex(([hasta]) => r <= hasta);
  const [hasta, baseMinima, baseMaxima] = RETA_2026.tramos[i];
  return { indice: i + 1, hasta, baseMinima, baseMaxima };
}

/** Cuota mensual del RETA para una base dada (se ajusta a los límites del tramo). */
export function cuotaReta(rendimientoNetoMensual: number, base?: number): { tramo: TramoReta; base: number; cuota: number } {
  const tramo = tramoReta(rendimientoNetoMensual);
  const b = Math.min(Math.max(base ?? tramo.baseMinima, tramo.baseMinima), tramo.baseMaxima);
  return { tramo, base: b, cuota: round2(b * (RETA_2026.tipoTotal / 100)) };
}

export interface EntradaAutonomo {
  /** Facturación mensual sin IVA. */
  facturacionMensual: number;
  /** Gastos deducibles de la actividad, mensuales y sin IVA. */
  gastosMensuales: number;
  /** IVA soportado deducible en los gastos, mensual. */
  ivaSoportadoMensual?: number;
  /** Tipo de IVA repercutido. Por defecto, el general (21 %). Usa 0 si la actividad está exenta. */
  ivaPct?: number;
  /** Base de cotización elegida; si se omite, la mínima del tramo. */
  baseCotizacion?: number;
  /** Porcentaje del beneficio que se reserva para el IRPF (supuesto de la persona usuaria). */
  provisionIrpfPct: number;
}

export interface ResultadoAutonomo {
  facturacion: number;
  ivaRepercutido: number;
  ivaSoportado: number;
  /** IVA que habrá que ingresar (o compensar si es negativo). No es ingreso propio. */
  ivaAIngresar: number;
  gastos: number;
  rendimientoNeto: number;
  tramo: TramoReta;
  baseCotizacion: number;
  cuotaAutonomo: number;
  beneficio: number;
  provisionIrpf: number;
  netoMensual: number;
  netoAnual: number;
}

export function calcularAutonomo(e: EntradaAutonomo): ResultadoAutonomo {
  const fact = Math.max(0, e.facturacionMensual);
  const gastos = Math.max(0, e.gastosMensuales);
  const ivaRep = fact * ((e.ivaPct ?? IVA_2026.general) / 100);
  const ivaSop = Math.max(0, e.ivaSoportadoMensual ?? 0);
  const rendimiento = fact - gastos;
  const { tramo, base, cuota } = cuotaReta(rendimiento, e.baseCotizacion);
  const beneficio = rendimiento - cuota;
  const provision = Math.max(0, beneficio) * (Math.max(0, e.provisionIrpfPct) / 100);
  const neto = beneficio - provision;
  return {
    facturacion: round2(fact),
    ivaRepercutido: round2(ivaRep),
    ivaSoportado: round2(ivaSop),
    ivaAIngresar: round2(ivaRep - ivaSop),
    gastos: round2(gastos),
    rendimientoNeto: round2(rendimiento),
    tramo,
    baseCotizacion: base,
    cuotaAutonomo: cuota,
    beneficio: round2(beneficio),
    provisionIrpf: round2(provision),
    netoMensual: round2(neto),
    netoAnual: round2(neto * 12),
  };
}

/**
 * Tarifa por hora necesaria para obtener un neto mensual, dados gastos, provisión y horas facturables al mes.
 * La cuota depende de la facturación, así que se resuelve por búsqueda binaria. `null` si no es alcanzable.
 */
export function tarifaHoraria(netoMensualObjetivo: number, gastosMensuales: number, provisionIrpfPct: number, horasFacturablesMes: number): number | null {
  if (horasFacturablesMes <= 0 || provisionIrpfPct >= 100) return null;
  const neto = (f: number) => calcularAutonomo({ facturacionMensual: f, gastosMensuales, provisionIrpfPct }).netoMensual;
  let lo = 0;
  let hi = Math.max(1000, (netoMensualObjetivo + gastosMensuales) * 4);
  if (neto(hi) < netoMensualObjetivo) return null;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (neto(mid) >= netoMensualObjetivo) hi = mid;
    else lo = mid;
  }
  return Math.ceil((hi / horasFacturablesMes) * 100) / 100;
}

/**
 * Salario bruto anual por cuenta ajena con el mismo neto anual. Comparación orientativa:
 * el neto del autónomo depende de la provisión elegida y no incluye vacaciones, bajas ni indemnizaciones.
 */
export function salarioEquivalente(netoAnual: number, persona: Omit<EntradaNomina, 'brutoAnual'>): number | null {
  if (netoAnual <= 0) return 0;
  let lo = 0;
  let hi = 10_000_000;
  if (calcularNomina({ ...persona, brutoAnual: hi }).netoAnual < netoAnual) return null;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (calcularNomina({ ...persona, brutoAnual: mid }).netoAnual >= netoAnual) hi = mid;
    else lo = mid;
  }
  return Math.round(hi);
}
