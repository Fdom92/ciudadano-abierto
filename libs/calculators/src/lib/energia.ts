import { round2 } from '@ca/utilities';
import { IMPUESTO_ELECTRICIDAD, IVA, type RebajaElectricidad } from './parametros';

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
  // Como en la factura: cada línea se cobra al céntimo, y el impuesto eléctrico y el IVA se calculan sobre líneas ya redondeadas.
  const baseIE = round2(energia) + round2(potencia) + otros.filter((o) => o.enBaseImpuestoElectrico).reduce((s, o) => s + o.importe, 0);
  const kwh = e.energia.reduce((s, t) => s + Math.max(0, t.kwh), 0);
  const tipoIE = e.impuestoElectricoPct ?? 0;
  const impuestoElectrico = round2(
    tipoIE > 0 ? Math.max(baseIE * (tipoIE / 100), (kwh / 1000) * IMPUESTO_ELECTRICIDAD.minimoEurMwh.otrosUsos) : 0,
  );
  const otrosTotal = otros.reduce((s, o) => s + o.importe, 0);
  const base = round2(round2(energia) + round2(potencia) + impuestoElectrico + round2(otrosTotal));
  const iva = round2(base * (e.ivaPct / 100));
  const total = round2(base + iva);
  return {
    energia: round2(energia),
    potencia: round2(potencia),
    impuestoElectrico,
    otros: round2(otrosTotal),
    baseImponible: base,
    iva,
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

/** IVA e impuesto eléctrico de una factura, con el porqué de cada tipo. */
export interface TiposElectricidad {
  ivaPct: number;
  impuestoElectricoPct: number;
  motivoIva: string;
  motivoImpuesto: string;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pct = (n: number) => `${String(n).replace('.', ',')} %`;
/** «del 22/03 al 31/05/2026». */
const periodo = (r: RebajaElectricidad) =>
  `del ${r.desde.slice(8, 10)}/${r.desde.slice(5, 7)} al ${r.hasta.slice(8, 10)}/${r.hasta.slice(5, 7)}/${r.hasta.slice(0, 4)}`;

/** El tipo de un impuesto en una fecha: la rebaja que la cubre (si se aplica) o el general, con el porqué. `null`: condición sin resolver. */
function tipoEnFecha(
  fecha: string,
  rebajas: RebajaElectricidad[],
  general: number,
  aplica: (r: RebajaElectricidad) => string | null,
): { tipo: number; motivo: string } | null {
  const enFecha = rebajas.filter((r) => fecha >= r.desde && fecha <= r.hasta);
  if (enFecha.some((r) => r.condicion?.cumplida === null)) return null;
  for (const r of enFecha.filter((r) => !r.condicion || r.condicion.cumplida)) {
    const quien = aplica(r);
    if (quien !== null) return { tipo: r.tipo, motivo: `${pct(r.tipo)}: ${quien}${periodo(r)} (${r.norma})` };
  }
  const noCumplida = enFecha.find((r) => r.condicion?.cumplida === false);
  const nota = noCumplida
    ? ` (en ${MESES[Number(fecha.slice(5, 7)) - 1]} de ${fecha.slice(0, 4)} la rebaja dependía de que la luz subiera más de un 15 % en el IPC, y no se cumplió)`
    : '';
  return { tipo: general, motivo: `${pct(general)}: tipo general${nota}` };
}

/**
 * IVA e impuesto eléctrico según la fecha de la factura (manda la fecha en que el precio es exigible: Ley 37/1992, art. 75.Uno.7.º, y
 * Ley 38/1992, art. 95.a), la potencia contratada y si se cobra el bono social como vulnerable severo.
 * Devuelve `null` si no hay cifras verificadas de ese año o si la fecha cae en un mes cuya rebaja depende de un dato aún sin publicar.
 */
export function tiposElectricidad(fechaIso: string, potenciaKw: number, vulnerableSevero = false): TiposElectricidad | null {
  const fecha = fechaIso.slice(0, 10);
  if (Number(fecha.slice(0, 4)) !== IVA.ejercicio) return null;
  const iva = tipoEnFecha(fecha, IVA.electricidadReducida, IVA.general, (r) => {
    const max = r.potenciaMaximaKw;
    if (max === undefined || potenciaKw <= max) return max === undefined ? '' : `potencia de hasta ${String(max).replace('.', ',')} kW, `;
    return r.vulnerableSevero && vulnerableSevero ? 'vulnerable severo con bono social, ' : null;
  });
  const ie = tipoEnFecha(fecha, IMPUESTO_ELECTRICIDAD.rebajas, IMPUESTO_ELECTRICIDAD.tipoGeneral, () => '');
  if (!iva || !ie) return null;
  return { ivaPct: iva.tipo, impuestoElectricoPct: ie.tipo, motivoIva: iva.motivo, motivoImpuesto: ie.motivo };
}

/** Datos del tejado y de la placa elegida (los de la placa vienen en su ficha técnica). */
export interface EntradaTejado {
  /** Superficie del tejado donde se pueden poner placas (orientada al sol y sin sombras), en m². */
  superficieUtilM2: number;
  /** Superficie de una placa, en m². */
  superficiePlacaM2: number;
  /** Potencia de una placa, en vatios pico. */
  potenciaPlacaW: number;
}

/**
 * Cuántas placas enteras caben en la superficie útil y qué potencia suman. Estimación por superficie: no tiene en cuenta la forma del
 * tejado, las separaciones entre filas ni las normas de la comunidad. `null` si falta algún dato.
 */
export function placasQueCaben(e: EntradaTejado): { placas: number; potenciaKwp: number } | null {
  if (e.superficieUtilM2 <= 0 || e.superficiePlacaM2 <= 0 || e.potenciaPlacaW <= 0) return null;
  const placas = Math.floor(e.superficieUtilM2 / e.superficiePlacaM2 + 1e-9);
  return { placas, potenciaKwp: round2((placas * e.potenciaPlacaW) / 1000) };
}

export interface EntradaBateria {
  /** Potencia de lo imprescindible encendido a la vez (nevera, luces, router…), en vatios. */
  consumoW: number;
  /** Horas que se quiere cubrir sin red. */
  horas: number;
  /** Parte de la capacidad que se puede usar sin dañar la batería (en su ficha técnica), en %. Por defecto, 100. */
  descargaUtilPct?: number;
}

/**
 * Batería para cubrir lo imprescindible durante un corte (modo respaldo o isla): energía necesaria, capacidad de batería teniendo en
 * cuenta la descarga útil, y potencia mínima que debe dar el inversor en ese modo.
 */
export function bateriaRespaldo(e: EntradaBateria): { energiaKwh: number; capacidadKwh: number; potenciaInversorW: number } {
  const w = Math.max(0, e.consumoW);
  const energia = (w * Math.max(0, e.horas)) / 1000;
  const util = Math.min(100, Math.max(1, e.descargaUtilPct ?? 100)) / 100;
  return { energiaKwh: round2(energia), capacidadKwh: round2(energia / util), potenciaInversorW: Math.round(w) };
}
