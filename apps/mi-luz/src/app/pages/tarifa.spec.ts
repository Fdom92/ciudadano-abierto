import { calcularFactura, IMPUESTO_ELECTRICIDAD } from '@ca/calculators';
import { aFactura, Tarifa, TARIFA_INICIAL, tiposDeTarifa, vulnerableCambiaIva } from './tarifa';

const julio: Tarifa = { ...TARIFA_INICIAL, fecha: '2026-07-15' };

describe('Mi Luz: tarifa de partida', () => {
  it('incluye el impuesto eléctrico al tipo general: con los cuatro datos de la factura el total no se queda corto', () => {
    expect(TARIFA_INICIAL.impuestoElectricoPct).toBe(IMPUESTO_ELECTRICIDAD.tipoGeneral);
    expect(calcularFactura(aFactura({ ...julio, kwh: 270 })).total).toBe(63.16);
  });
  it('la fecha de la factura es hoy', () => {
    const hoy = new Date();
    const iso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    expect(TARIFA_INICIAL.fecha).toBe(iso);
    expect(TARIFA_INICIAL.tiposManuales).toBe(false);
    expect(TARIFA_INICIAL.vulnerableSevero).toBe(false);
  });
});

describe('Mi Luz: impuestos según la fecha de la factura', () => {
  it('abril de 2026 con 4,6 kW: IVA 10 % e impuesto 0,5 %, con su motivo', () => {
    const t = tiposDeTarifa({ ...TARIFA_INICIAL, fecha: '2026-04-15', potenciaKw: 4.6 });
    expect(t).toMatchObject({ ivaPct: 10, impuestoElectricoPct: 0.5, sinDatos: false });
    expect(t.motivo).toContain('Real Decreto-ley 7/2026');
  });
  it('con «usar los tipos de mi factura» manda lo escrito (IGIC del 7 %), aunque la fecha tenga datos', () => {
    const t = tiposDeTarifa({ ...TARIFA_INICIAL, fecha: '2026-04-15', tiposManuales: true, ivaPct: 7, impuestoElectricoPct: 3 });
    expect(t).toEqual({ ivaPct: 7, impuestoElectricoPct: 3, motivo: null, sinDatos: false });
  });
  it('sin datos de la fecha (2027): usa los tipos escritos y lo avisa', () => {
    const t = tiposDeTarifa({ ...TARIFA_INICIAL, fecha: '2027-01-15', ivaPct: 21, impuestoElectricoPct: 4 });
    expect(t).toEqual({ ivaPct: 21, impuestoElectricoPct: 4, motivo: null, sinDatos: true });
  });
  it('una fecha vacía o incompleta cuenta como sin datos', () => {
    expect(tiposDeTarifa({ ...TARIFA_INICIAL, fecha: '' }).sinDatos).toBe(true);
  });
  it('aFactura aplica los tipos de la fecha: dos tarifas con la misma fecha llevan los mismos impuestos', () => {
    const a = aFactura({ ...TARIFA_INICIAL, fecha: '2026-04-15' });
    const b = aFactura({ ...TARIFA_INICIAL, fecha: '2026-04-15', precioKwh: 0.11, precioKwDia: 0.12 });
    expect([a.ivaPct, a.impuestoElectricoPct]).toEqual([10, 0.5]);
    expect([b.ivaPct, b.impuestoElectricoPct]).toEqual([a.ivaPct, a.impuestoElectricoPct]);
  });
  it('el bono social de vulnerable severo solo cambia el IVA con más de 10 kW y en fechas con rebaja', () => {
    expect(vulnerableCambiaIva({ ...TARIFA_INICIAL, fecha: '2026-04-15', potenciaKw: 12 })).toBe(true);
    expect(vulnerableCambiaIva({ ...TARIFA_INICIAL, fecha: '2026-04-15', potenciaKw: 4.6 })).toBe(false);
    expect(vulnerableCambiaIva({ ...TARIFA_INICIAL, fecha: '2026-07-15', potenciaKw: 12 })).toBe(false);
    expect(tiposDeTarifa({ ...TARIFA_INICIAL, fecha: '2026-04-15', potenciaKw: 12, vulnerableSevero: true }).ivaPct).toBe(10);
  });
});
