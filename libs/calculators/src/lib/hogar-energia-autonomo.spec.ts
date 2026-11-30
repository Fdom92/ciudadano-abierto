import { calcularAutonomo, cuotaReta, salarioEquivalente, tarifaHoraria, tramoReta } from './autonomo';
import { calcularFactura, compararFacturas, costeConsumo, EntradaFactura, ivaElectricidad2026, simularAutoconsumo } from './energia';
import { reservaAgua } from './hogar';
import { calcularNomina } from './nomina';
import { balancePorMes, gastosPorCategoria, Movimiento, progresoObjetivo } from './presupuesto';

describe('reserva de agua', () => {
  it('1,5 l por persona y día durante 3 días por defecto', () => {
    expect(reservaAgua({ adultos: 2, ninos: 2 })).toEqual({ personas: 4, dias: 3, litrosPersonaDia: 1.5, litrosTotales: 18, envases: null });
  });
  it('calcula envases y tolera entradas no válidas', () => {
    expect(reservaAgua({ adultos: 1, ninos: 0, dias: 5, litrosEnvase: 5 }).envases).toBe(2);
    expect(reservaAgua({ adultos: 3, ninos: 0, litrosEnvase: 1.5 }).envases).toBe(9);
    expect(reservaAgua({ adultos: -2, ninos: 0 }).litrosTotales).toBe(0);
  });
});

describe('presupuesto familiar', () => {
  const movs: Movimiento[] = [
    { tipo: 'ingreso', categoria: 'Nómina', importe: 2000, fecha: '2026-10-01' },
    { tipo: 'gasto', categoria: 'Vivienda', importe: 800, fecha: '2026-10-03' },
    { tipo: 'gasto', categoria: 'Comida', importe: 400, fecha: '2026-10-10' },
    { tipo: 'gasto', categoria: 'Comida', importe: 100, fecha: '2026-09-10' },
    { tipo: 'gasto', categoria: 'Roto', importe: NaN, fecha: '2026-10-10' },
    { tipo: 'gasto', categoria: 'Sin fecha', importe: 10, fecha: '' },
  ];
  it('agrupa por mes en orden y calcula la tasa de ahorro', () => {
    expect(balancePorMes(movs)).toEqual([
      { mes: '2026-09', ingresos: 0, gastos: 100, balance: -100, tasaAhorro: null },
      { mes: '2026-10', ingresos: 2000, gastos: 1200, balance: 800, tasaAhorro: 40 },
    ]);
  });
  it('reparte el gasto por categorías', () => {
    expect(gastosPorCategoria(movs, '2026-10')).toEqual([
      { categoria: 'Vivienda', importe: 800, porcentaje: 66.67 },
      { categoria: 'Comida', importe: 400, porcentaje: 33.33 },
    ]);
    expect(gastosPorCategoria([])).toEqual([]);
  });
  it('sigue un objetivo de ahorro', () => {
    expect(progresoObjetivo(1000, 250, 250)).toEqual({ porcentaje: 25, falta: 750, mesesRestantes: 3 });
    expect(progresoObjetivo(1000, 1500, 0)).toEqual({ porcentaje: 100, falta: 0, mesesRestantes: 0 });
    expect(progresoObjetivo(1000, 0, 0).mesesRestantes).toBeNull();
  });
});

describe('energía y factura', () => {
  it('calcula el coste de un consumo', () => {
    expect(costeConsumo(250, 0.15)).toBe(37.5);
    expect(costeConsumo(-1, 0.15)).toBe(0);
  });
  it('simula autoconsumo y amortización', () => {
    const r = simularAutoconsumo({
      potenciaKwp: 3,
      produccionKwhPorKwp: 1500,
      consumoAnualKwh: 4000,
      porcentajeAutoconsumo: 40,
      precioCompraKwh: 0.15,
      precioExcedenteKwh: 0.05,
      inversion: 4500,
    });
    expect(r.produccionAnual).toBe(4500);
    expect(r.autoconsumida).toBe(1800);
    expect(r.excedentes).toBe(2700);
    expect(r.ahorroAnual).toBe(1800 * 0.15 + 2700 * 0.05);
    expect(r.amortizacionAnios).toBeCloseTo(4500 / 405, 2);
    expect(r.cobertura).toBe(45);
  });
  it('limita el autoconsumo al consumo y no amortiza sin ahorro', () => {
    const r = simularAutoconsumo({
      potenciaKwp: 10,
      produccionKwhPorKwp: 1500,
      consumoAnualKwh: 1000,
      porcentajeAutoconsumo: 100,
      precioCompraKwh: 0.15,
      precioExcedenteKwh: 0,
      inversion: 1000,
      mantenimientoAnual: 1000,
    });
    expect(r.autoconsumida).toBe(1000);
    expect(r.amortizacionAnios).toBeNull();
  });
  const factura: EntradaFactura = {
    dias: 30,
    energia: [{ periodo: 'Único', kwh: 250, precioKwh: 0.15 }],
    potencia: [{ periodo: 'P1', kw: 4.6, precioKwDia: 0.1 }],
    impuestoElectricoPct: 5, // tipo de ejemplo: en la app lo introduce la persona usuaria
    otros: [{ concepto: 'Alquiler de contador', importe: 0.81 }],
    ivaPct: 21,
  };
  it('desglosa la factura', () => {
    const r = calcularFactura(factura);
    expect(r.energia).toBe(37.5);
    expect(r.potencia).toBe(13.8);
    expect(r.impuestoElectrico).toBe(2.57);
    expect(r.baseImponible).toBe(54.68);
    expect(r.total).toBe(66.16);
    expect(calcularFactura({ ...factura, energia: [] }).costeMedioKwh).toBeNull();
  });
  it('compara dos tarifas y extrapola al año', () => {
    const c = compararFacturas(factura, { ...factura, energia: [{ periodo: 'Único', kwh: 250, precioKwh: 0.12 }] });
    expect(c.ahorroPeriodo).toBeGreaterThan(0);
    expect(c.ahorroAnual).toBeCloseTo((c.ahorroPeriodo / 30) * 365, 1);
  });
  it('aplica el IVA de la electricidad de 2026', () => {
    expect(ivaElectricidad2026('2026-04-15', 4.6)).toBe(10);
    expect(ivaElectricidad2026('2026-03-21', 4.6)).toBe(21);
    expect(ivaElectricidad2026('2026-05-31', 10)).toBe(10);
    expect(ivaElectricidad2026('2026-04-15', 15)).toBe(21);
    expect(ivaElectricidad2026('2025-04-15', 4.6)).toBeNull();
  });
});

describe('autónomo', () => {
  it('elige el tramo del RETA y respeta sus fronteras', () => {
    expect(tramoReta(-500).indice).toBe(1);
    expect(tramoReta(670).indice).toBe(1);
    expect(tramoReta(670.01).indice).toBe(2);
    expect(tramoReta(1166.69).indice).toBe(3);
    expect(tramoReta(1166.7).indice).toBe(4);
    expect(tramoReta(6000).indice).toBe(14);
    expect(tramoReta(1e7).indice).toBe(15);
  });
  it('ajusta la base elegida a los límites del tramo', () => {
    expect(cuotaReta(2500).base).toBe(1356.21);
    expect(cuotaReta(2500, 99999).base).toBe(2760);
    expect(cuotaReta(2500, 1).base).toBe(1356.21);
  });
  it('separa IVA, cuota, provisión y neto', () => {
    const r = calcularAutonomo({ facturacionMensual: 3000, gastosMensuales: 500, ivaSoportadoMensual: 50, provisionIrpfPct: 20 });
    expect(r.ivaRepercutido).toBe(630);
    expect(r.ivaAIngresar).toBe(580);
    expect(r.tramo.indice).toBe(10);
    expect(r.cuotaAutonomo).toBe(427.21);
    expect(r.beneficio).toBe(2072.79);
    expect(r.provisionIrpf).toBe(414.56);
    expect(r.netoMensual).toBe(1658.23);
    expect(r.netoAnual).toBe(19898.78); // sin redondear el neto mensual
  });
  it('no provisiona IRPF con pérdidas', () => {
    const r = calcularAutonomo({ facturacionMensual: 500, gastosMensuales: 600, provisionIrpfPct: 20 });
    expect(r.provisionIrpf).toBe(0);
    expect(r.netoMensual).toBeLessThan(0);
  });
  it('calcula la tarifa horaria necesaria', () => {
    const t = tarifaHoraria(1658.23, 500, 20, 100);
    expect(t).toBeCloseTo(30, 1);
    expect(tarifaHoraria(1000, 0, 20, 0)).toBeNull();
    expect(tarifaHoraria(1000, 0, 100, 100)).toBeNull();
  });
  it('encuentra el salario por cuenta ajena con el mismo neto', () => {
    const persona = { pagas: 14 as const, duracion: 'indefinido' as const, anioNacimiento: 1990, situacionFamiliar: 3 as const };
    const bruto = salarioEquivalente(23124, persona);
    expect(bruto).not.toBeNull();
    expect(calcularNomina({ ...persona, brutoAnual: bruto ?? 0 }).netoAnual).toBeCloseTo(23124, -1);
    expect(salarioEquivalente(0, persona)).toBe(0);
  });
});
