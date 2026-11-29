import { calcularNomina, compararNominas, cotizacionSolidaridad, EntradaNomina } from './nomina';

const base: EntradaNomina = { brutoAnual: 30000, pagas: 14, duracion: 'indefinido', anioNacimiento: 1990, situacionFamiliar: 3 };

describe('nómina', () => {
  it('30.000 € en 14 pagas, indefinido, sin hijos', () => {
    const r = calcularNomina(base);
    expect(r.baseCotizacionMensual).toBe(2500);
    expect(r.cotizacionAnual).toBe(1950);
    expect(r.retencion.tipo).toBe(16.42);
    expect(r.netoAnual).toBe(23124);
    expect(r.netoPagaOrdinaria).toBe(1628.5);
    expect(r.netoPagaExtra).toBe(1791);
    expect(12 * r.netoPagaOrdinaria + 2 * (r.netoPagaExtra ?? 0)).toBeCloseTo(r.netoAnual, 1);
  });
  it('en 12 pagas el neto anual no cambia y no hay paga extra', () => {
    const r = calcularNomina({ ...base, pagas: 12 });
    expect(r.netoAnual).toBe(23124);
    expect(r.netoPagaExtra).toBeNull();
    expect(r.netoPagaOrdinaria).toBe(1927);
  });
  it('el contrato temporal cotiza un 1,60 % por desempleo', () => {
    const r = calcularNomina({ ...base, duracion: 'temporal' });
    expect(r.desglose.find((c) => c.concepto === 'Desempleo')?.anual).toBe(480);
  });
  it('respeta la base mínima y la base máxima', () => {
    expect(calcularNomina({ ...base, brutoAnual: 12000, baseMinimaMensual: 1424.4 }).baseCotizacionMensual).toBe(1424.4);
    expect(calcularNomina({ ...base, brutoAnual: 90000 }).baseCotizacionMensual).toBe(5101.2);
  });
  it('calcula la cotización de solidaridad por tramos', () => {
    expect(cotizacionSolidaridad(5101.2)).toBe(0);
    expect(cotizacionSolidaridad(7500)).toBeCloseTo(510.12 * 0.0019 + 1888.68 * 0.0021, 6);
    expect(cotizacionSolidaridad(10000)).toBeCloseTo(510.12 * 0.0019 + 2040.48 * 0.0021 + 2348.2 * 0.0024, 6);
    const r = calcularNomina({ ...base, brutoAnual: 90000 });
    expect(r.desglose.some((c) => c.concepto === 'Cotización de solidaridad')).toBe(true);
  });
  it('un salario bajo queda exento de retención', () => {
    const r = calcularNomina({ ...base, brutoAnual: 15000 });
    expect(r.retencion.importe).toBe(0);
    expect(r.netoAnual).toBe(15000 - r.cotizacionAnual);
  });
  it('con bruto cero todo es cero', () => {
    const r = calcularNomina({ ...base, brutoAnual: 0 });
    expect(r.netoAnual).toBe(0);
    expect(r.netoPagaOrdinaria).toBe(0);
  });
  it('compara dos salarios', () => {
    const c = compararNominas(base, { ...base, brutoAnual: 32000 });
    expect(c.diferenciaBrutaAnual).toBe(2000);
    expect(c.diferenciaNetaAnual).toBeGreaterThan(0);
    expect(c.diferenciaNetaAnual).toBeLessThan(2000);
    expect(compararNominas(base, base).porcentajeQueLlegaAlNeto).toBeNull();
  });
});
