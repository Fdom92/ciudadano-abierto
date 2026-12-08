import { EntradaFactura, IMPUESTO_ELECTRICIDAD, IVA, tiposElectricidad } from '@ca/calculators';

/** Datos de una factura tal como aparecen en el recibo. */
export interface Tarifa {
  dias: number;
  kwh: number;
  precioKwh: number;
  potenciaKw: number;
  precioKwDia: number;
  alquilerContador: number;
  /** Fecha de la factura (ISO): decide el IVA y el impuesto eléctrico. */
  fecha: string;
  /** Cobra el bono social como vulnerable severo (IVA reducido con cualquier potencia en las fechas con rebaja). */
  vulnerableSevero: boolean;
  /** Usar los tipos escritos a mano (Canarias, Ceuta, Melilla o lo que diga la factura) en vez de los de la fecha. */
  tiposManuales: boolean;
  /** Tipos escritos a mano: se usan con `tiposManuales` o si no hay datos de la fecha. */
  impuestoElectricoPct: number;
  ivaPct: number;
}

/** Fecha de hoy en la hora local, en ISO. */
export function hoyIso(hoy = new Date()): string {
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

export const TARIFA_INICIAL: Tarifa = {
  dias: 30,
  kwh: 270,
  precioKwh: 0.13,
  potenciaKw: 4.6,
  precioKwDia: 0.1,
  alquilerContador: 0.8,
  fecha: hoyIso(),
  vulnerableSevero: false,
  tiposManuales: false,
  impuestoElectricoPct: IMPUESTO_ELECTRICIDAD.tipoGeneral,
  ivaPct: IVA.general,
};

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Tipos que se aplican a la factura: los de su fecha, con el motivo, o los escritos a mano si se piden o si no hay datos de esa
 * fecha (`sinDatos`).
 */
export function tiposDeTarifa(t: Tarifa): { ivaPct: number; impuestoElectricoPct: number; motivo: string | null; sinDatos: boolean } {
  const manuales = { ivaPct: t.ivaPct, impuestoElectricoPct: t.impuestoElectricoPct, motivo: null };
  if (t.tiposManuales) return { ...manuales, sinDatos: false };
  const d = FECHA.test(t.fecha) ? tiposElectricidad(t.fecha, t.potenciaKw, t.vulnerableSevero) : null;
  if (!d) return { ...manuales, sinDatos: true };
  return {
    ivaPct: d.ivaPct,
    impuestoElectricoPct: d.impuestoElectricoPct,
    motivo: `Impuesto eléctrico del ${d.motivoImpuesto}. IVA del ${d.motivoIva}.`,
    sinDatos: false,
  };
}

/** Si tener el bono social como vulnerable severo cambia el IVA en la fecha y potencia de la factura. */
export function vulnerableCambiaIva(t: Tarifa): boolean {
  if (!FECHA.test(t.fecha)) return false;
  const con = tiposElectricidad(t.fecha, t.potenciaKw, true);
  const sin = tiposElectricidad(t.fecha, t.potenciaKw, false);
  return !!con && !!sin && con.ivaPct !== sin.ivaPct;
}

export function aFactura(t: Tarifa): EntradaFactura {
  const { ivaPct, impuestoElectricoPct } = tiposDeTarifa(t);
  return {
    dias: t.dias,
    energia: [{ periodo: 'Energía', kwh: t.kwh, precioKwh: t.precioKwh }],
    potencia: [{ periodo: 'Potencia', kw: t.potenciaKw, precioKwDia: t.precioKwDia }],
    impuestoElectricoPct,
    otros: t.alquilerContador ? [{ concepto: 'Alquiler del contador', importe: t.alquilerContador }] : [],
    ivaPct,
  };
}
