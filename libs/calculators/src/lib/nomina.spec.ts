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

describe('nómina con las cifras de 2019 (a igual salario real)', () => {
  const soltero = { brutoAnual: 25000, pagas: 14, duracion: 'indefinido', situacionFamiliar: 3, anioNacimiento: 1985 } as const;

  it('25.000 €: cotización del 6,35 % y retención calculadas a mano con la Ley y el Reglamento de 2019', () => {
    const r = calcularNomina(soltero, 2019);
    // 4,70 + 1,55 + 0,10 = 6,35 % de 25.000 (sin MEI ni solidaridad en 2019)
    expect(r.cotizacionAnual).toBe(1587.5);
    expect(r.desglose.map((c) => c.concepto)).not.toContain('Mecanismo de equidad intergeneracional (MEI)');
    // Base 25.000 − 1.587,50 − 2.000 = 21.412,50 (sin reducción del art. 20: rendimiento > 16.825)
    expect(r.retencion.base).toBe(21412.5);
    // Escala 2019: 4.225,50 + 1.212,50 × 30 % − 5.550 × 19 % = 3.534,75 → 14,13 %
    expect(r.retencion.tipo).toBe(14.13);
    expect(r.retencion.importe).toBe(3532.5);
  });

  it('15.000 €: reducción del art. 20 de 2019 y límite del 43 % para retribuciones de hasta 22.000 €', () => {
    const r = calcularNomina({ ...soltero, brutoAnual: 15000 }, 2019);
    // 5.565 − 1,5 × (14.047,50 − 13.115)
    expect(r.retencion.reduccionTrabajo).toBe(4166.25);
    // (15.000 − 14.000) × 43 % = 430 → 2,86 %
    expect(r.retencion.tipo).toBe(2.86);
  });

  it('sin cifras verificadas de un año, no calcula', () => {
    expect(() => calcularNomina(soltero, 2015)).toThrow(/2015/);
    expect(() => calcularNomina({ ...soltero, ceutaMelillaLaPalma: true }, 2019)).toThrow(/Ceuta/);
  });

  it('sin ejercicio, las cifras vigentes no cambian', () => {
    expect(calcularNomina(soltero)).toEqual(calcularNomina(soltero, undefined));
    expect(calcularNomina(soltero).cotizacionAnual).not.toBe(1587.5);
  });
});
