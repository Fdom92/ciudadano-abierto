import { round2 } from '@ca/utilities';
import { IMPUESTO_ELECTRICIDAD, IVA_2026 } from './params-2026';

/** Coste de un consumo a un precio medio por kWh. */
export function costeConsumo(kwh: number, precioKwh: number): number {
  return round2(Math.max(0, kwh) * Math.max(0, precioKwh));
}

export interface EntradaAutoconsumo {
  potenciaKwp: number;
  /** Producción anual esperada por kWp instalado (depende de la ubicación y la orientación). */
  produccionKwhPorKwp: number;
  consumoAnualKwh: number;
  /** Parte de la producción que se consume en el momento, en %. */
  porcentajeAutoconsumo: number;
  precioCompraKwh: number;
  /** Compensación por la energía vertida a la red, en €/kWh. */
  precioExcedenteKwh: number;
  inversion: number;
  mantenimientoAnual?: number;
}

export interface ResultadoAutoconsumo {
  produccionAnual: number;
  autoconsumida: number;
  excedentes: number;
  /** Parte del consumo cubierta con producción propia, en %. */
  cobertura: number;
  ahorroAnual: number;
  /** Años para recuperar la inversión; `null` si el ahorro no es positivo. */
  amortizacionAnios: number | null;
}

/** Simulación básica de autoconsumo fotovoltaico, sin degradación de paneles ni cambios de precio. */
export function simularAutoconsumo(e: EntradaAutoconsumo): ResultadoAutoconsumo {
  const produccion = Math.max(0, e.potenciaKwp) * Math.max(0, e.produccionKwhPorKwp);
  const pct = Math.min(100, Math.max(0, e.porcentajeAutoconsumo)) / 100;
  const consumo = Math.max(0, e.consumoAnualKwh);
  const autoconsumida = Math.min(produccion * pct, consumo);
  const excedentes = produccion - autoconsumida;
  const ahorro = autoconsumida * e.precioCompraKwh + excedentes * e.precioExcedenteKwh - (e.mantenimientoAnual ?? 0);
  return {
    produccionAnual: round2(produccion),
    autoconsumida: round2(autoconsumida),
    excedentes: round2(excedentes),
    cobertura: consumo > 0 ? round2((autoconsumida / consumo) * 100) : 0,
    ahorroAnual: round2(ahorro),
    amortizacionAnios: ahorro > 0 ? round2(Math.max(0, e.inversion) / ahorro) : null,
  };
}

export interface TerminoEnergia {
  periodo: string;
  kwh: number;
  precioKwh: number;
}

export interface TerminoPotencia {
  periodo: string;
  kw: number;
  /** Precio en €/kW y día. */
  precioKwDia: number;
}

export interface OtroConcepto {
  concepto: string;
  importe: number;
  /** Si forma parte de la base del impuesto eléctrico (por defecto, no). */
  enBaseImpuestoElectrico?: boolean;
}

export interface EntradaFactura {
  dias: number;
  energia: TerminoEnergia[];
  potencia: TerminoPotencia[];
  /**
   * Tipo del impuesto eléctrico en %, tal como figure en la factura (el general es `IMPUESTO_ELECTRICIDAD.tipoGeneral`).
   * Si es mayor que 0, se aplica el mínimo de 1 € por MWh de uso doméstico (Ley 38/1992, art. 99.2.b).
   */
  impuestoElectricoPct?: number;
  /** Otros conceptos (alquiler de contador, bono social, descuentos negativos...). */
  otros?: OtroConcepto[];
  ivaPct: number;
}

export interface ResultadoFactura {
  energia: number;
  potencia: number;
  impuestoElectrico: number;
  otros: number;
  baseImponible: number;
  iva: number;
  total: number;
  /** Coste medio total por kWh consumido; `null` sin consumo. */
  costeMedioKwh: number | null;
}

/** Desglose de una factura eléctrica con los precios y conceptos que introduce la persona usuaria. */
export function calcularFactura(e: EntradaFactura): ResultadoFactura {
  const dias = Math.max(0, e.dias);
  const energia = e.energia.reduce((s, t) => s + Math.max(0, t.kwh) * t.precioKwh, 0);
  const potencia = e.potencia.reduce((s, t) => s + Math.max(0, t.kw) * t.precioKwDia * dias, 0);
  const otros = e.otros ?? [];
  const baseIE = energia + potencia + otros.filter((o) => o.enBaseImpuestoElectrico).reduce((s, o) => s + o.importe, 0);
  const kwh = e.energia.reduce((s, t) => s + Math.max(0, t.kwh), 0);
  const tipoIE = e.impuestoElectricoPct ?? 0;
  const impuestoElectrico = tipoIE > 0 ? Math.max(baseIE * (tipoIE / 100), (kwh / 1000) * IMPUESTO_ELECTRICIDAD.minimoEurMwh.otrosUsos) : 0;
  const otrosTotal = otros.reduce((s, o) => s + o.importe, 0);
  const base = energia + potencia + impuestoElectrico + otrosTotal;
  const iva = base * (e.ivaPct / 100);
  const total = round2(base + iva);
  return {
    energia: round2(energia),
    potencia: round2(potencia),
    impuestoElectrico: round2(impuestoElectrico),
    otros: round2(otrosTotal),
    baseImponible: round2(base),
    iva: round2(iva),
    total,
    costeMedioKwh: kwh > 0 ? Math.round((total / kwh) * 10000) / 10000 : null,
  };
}

/** Compara dos facturas del mismo periodo y extrapola el ahorro a un año. */
export function compararFacturas(a: EntradaFactura, b: EntradaFactura) {
  const ra = calcularFactura(a);
  const rb = calcularFactura(b);
  const ahorroPeriodo = round2(ra.total - rb.total);
  const dias = Math.max(a.dias, 1);
  return { a: ra, b: rb, ahorroPeriodo, ahorroMensual: round2((ahorroPeriodo / dias) * (365 / 12)), ahorroAnual: round2((ahorroPeriodo / dias) * 365) };
}

/**
 * IVA de la electricidad en 2026 según la fecha y la potencia contratada (AEAT).
 * Devuelve `null` fuera de 2026, porque solo se han verificado los tipos de ese año.
 */
export function ivaElectricidad2026(fechaIso: string, potenciaKw: number): number | null {
  if (!fechaIso.startsWith('2026-')) return null;
  const r = IVA_2026.electricidadReducido;
  const f = fechaIso.slice(0, 10);
  return potenciaKw <= r.potenciaMaximaKw && f >= r.desde && f <= r.hasta ? r.tipo : IVA_2026.general;
}
