import { EntradaFactura, IMPUESTO_ELECTRICIDAD } from '@ca/calculators';

/** Datos de una factura tal como aparecen en el recibo. */
export interface Tarifa {
  dias: number;
  kwh: number;
  precioKwh: number;
  potenciaKw: number;
  precioKwDia: number;
  impuestoElectricoPct: number;
  alquilerContador: number;
  ivaPct: number;
}

export const TARIFA_INICIAL: Tarifa = {
  dias: 30,
  kwh: 270,
  precioKwh: 0.13,
  potenciaKw: 4.6,
  precioKwDia: 0.1,
  /** Tipo general del impuesto eléctrico. Si la factura dice otro (por ejemplo, durante una rebaja temporal), se cambia en «Afinar». */
  impuestoElectricoPct: IMPUESTO_ELECTRICIDAD.tipoGeneral,
  alquilerContador: 0.8,
  ivaPct: 21,
};

export function aFactura(t: Tarifa): EntradaFactura {
  return {
    dias: t.dias,
    energia: [{ periodo: 'Energía', kwh: t.kwh, precioKwh: t.precioKwh }],
    potencia: [{ periodo: 'Potencia', kw: t.potenciaKw, precioKwDia: t.precioKwDia }],
    impuestoElectricoPct: t.impuestoElectricoPct,
    otros: t.alquilerContador ? [{ concepto: 'Alquiler del contador', importe: t.alquilerContador }] : [],
    ivaPct: t.ivaPct,
  };
}
