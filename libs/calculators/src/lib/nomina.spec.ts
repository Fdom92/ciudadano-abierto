import { calcularRetencion } from './irpf-retencion';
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

describe('retribución flexible', () => {
  // 30.000 € brutos, de ellos 11 €/día de comida 200 días (2.200 €) y 1.200 € de transporte: 3.400 € en especie.
  const flex = { comidaDiaria: 11, diasComida: 200, transporteMensual: 100, mesesTransporte: 12 };
  it('sin retribución flexible, todo igual que antes', () => {
    const r = calcularNomina(base);
    expect(r.flexible.total).toBe(0);
    expect(r.netoDinerarioAnual).toBe(r.netoAnual);
  });
  it('cotiza igual (la especie cotiza, LGSS 147) y paga menos IRPF (los límites del art. 42 LIRPF)', () => {
    const sin = calcularNomina(base);
    const con = calcularNomina({ ...base, flexible: flex });
    expect(con.cotizacionAnual).toBe(sin.cotizacionAnual);
    expect(con.flexible.total).toBe(3400);
    expect(con.flexible.exento).toBe(3400);
    // La retención se calcula sobre 30.000 − 3.400.
    expect(con.retencion.importe).toBe(
      calcularRetencion({ retribucion: 26600, cotizaciones: sin.cotizacionAnual, anioNacimiento: 1990, situacionFamiliar: 3 }).importe,
    );
    expect(con.flexible.ahorroIrpf).toBeCloseTo(sin.retencion.importe - con.retencion.importe, 2);
    expect(con.flexible.ahorroIrpf).toBeGreaterThan(0);
    // Neto total (dinero + especie) sube justo lo que baja el IRPF; en dinero se cobra la especie de menos.
    expect(con.netoAnual).toBeCloseTo(sin.netoAnual + con.flexible.ahorroIrpf, 1);
    expect(con.netoDinerarioAnual).toBeCloseTo(con.netoAnual - 3400, 1);
    expect(12 * con.netoPagaOrdinaria + 2 * (con.netoPagaExtra ?? 0)).toBeCloseTo(con.netoDinerarioAnual, 0);
  });
  it('lo que pasa de los límites tributa: comida por encima de 11 €/día, transporte por encima de 136,36 €/mes y 1.500 €/año', () => {
    const r = calcularNomina({ ...base, flexible: { comidaDiaria: 15, diasComida: 200, transporteMensual: 200, mesesTransporte: 12 } });
    expect(r.flexible.total).toBe(3000 + 2400);
    expect(r.flexible.exento).toBe(2200 + 1500);
    expect(r.flexible.sujeto).toBe(5400 - 3700);
  });
  it('seguro médico: 500 € por persona (1.500 € con discapacidad); guardería, sin límite', () => {
    const r = calcularNomina({ ...base, flexible: { seguroAnual: 1800, personasSeguro: 3, personasSeguroDiscapacidad: 1, guarderiaAnual: 2000 } });
    expect(r.flexible.exento).toBe(Math.min(1800, 2 * 500 + 1500) + 2000);
    const r2 = calcularNomina({ ...base, flexible: { seguroAnual: 1800, personasSeguro: 2 } });
    expect(r2.flexible.exento).toBe(1000);
    expect(r2.flexible.sujeto).toBe(800);
  });
  it('la formación exigida por el puesto no tributa ni cotiza', () => {
    const sin = calcularNomina(base);
    const r = calcularNomina({ ...base, flexible: { formacionAnual: 1200 } });
    expect(r.cotizacionAnual).toBeLessThan(sin.cotizacionAnual);
    expect(r.baseCotizacionMensual).toBe((30000 - 1200) / 12);
    expect(r.flexible.exento).toBe(1200);
  });
  it('avisa si la especie pasa del 30 % del salario (ET 26.1)', () => {
    expect(calcularNomina({ ...base, flexible: flex }).flexible.superaTope).toBe(false);
    expect(calcularNomina({ ...base, flexible: { guarderiaAnual: 9500 } }).flexible.superaTope).toBe(true);
  });
});
