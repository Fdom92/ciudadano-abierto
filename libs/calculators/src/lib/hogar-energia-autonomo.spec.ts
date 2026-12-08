import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcularAutonomo, cuotaReta, salarioEquivalente, tarifaHoraria, tramoReta } from './autonomo';
import {
  bateriaRespaldo,
  calcularFactura,
  compararFacturas,
  costeConsumo,
  EntradaFactura,
  tiposElectricidad,
  placasQueCaben,
  simularAutoconsumo,
} from './energia';
import { IMPUESTO_ELECTRICIDAD, IVA } from './parametros';
import { reservaAgua, reservaComida } from './hogar';
import { calcularNomina } from './nomina';
import { balancePorMes, gastosPorCategoria, Movimiento, progresoObjetivo } from './presupuesto';

describe('reserva de agua', () => {
  it('1,5 l por persona y día durante 3 días por defecto', () => {
    expect(reservaAgua({ adultos: 2, ninos: 2 })).toEqual({ personas: 4, dias: 3, litrosPersonaDia: 1.5, litrosTotales: 18, envases: null });
  });
  it('calcula envases y tolera entradas no válidas', () => {
    expect(reservaAgua({ adultos: 1, ninos: 0, dias: 5, litrosEnvase: 5 }).envases).toBe(2);
  });
  it('reserva de comida: días de comida que cubrir, sin cantidades que las fuentes no dan', () => {
    expect(reservaComida({ adultos: 2, ninos: 1 })).toEqual({ personas: 3, dias: 3, diasPersona: 9 });
    expect(reservaComida({ adultos: 1, ninos: 0, dias: 7 }).diasPersona).toBe(7);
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
  it('impuesto eléctrico al tipo general (Ley 38/1992, art. 99): 270 kWh pasan de 60,14 € a 63,16 €', () => {
    expect(IMPUESTO_ELECTRICIDAD.tipoGeneral).toBe(5.11269632);
    const caso: EntradaFactura = {
      dias: 30,
      energia: [{ periodo: 'Energía', kwh: 270, precioKwh: 0.13 }],
      potencia: [{ periodo: 'Potencia', kw: 4.6, precioKwDia: 0.1 }],
      otros: [{ concepto: 'Alquiler del contador', importe: 0.8 }],
      ivaPct: 21,
    };
    expect(calcularFactura({ ...caso, impuestoElectricoPct: 0 }).total).toBe(60.14);
    const r = calcularFactura({ ...caso, impuestoElectricoPct: IMPUESTO_ELECTRICIDAD.tipoGeneral });
    expect(r.impuestoElectrico).toBe(2.5);
    expect(r.total).toBe(63.16);
  });
  it('el impuesto eléctrico no baja de 1 € por MWh en uso doméstico (art. 99.2.b)', () => {
    const barata: EntradaFactura = { dias: 30, energia: [{ periodo: 'Energía', kwh: 1000, precioKwh: 0.01 }], potencia: [], ivaPct: 21 };
    // 0,5 % de 10 € = 0,05 €, menos que 1 €/MWh × 1 MWh: se paga el mínimo.
    expect(calcularFactura({ ...barata, impuestoElectricoPct: 0.5 }).impuestoElectrico).toBe(1);
    // Con 0 % (la persona indica que su factura no lo lleva) no se aplica el mínimo.
    expect(calcularFactura({ ...barata, impuestoElectricoPct: 0 }).impuestoElectrico).toBe(0);
  });
  it('compara dos tarifas y extrapola al año', () => {
    const c = compararFacturas(factura, { ...factura, energia: [{ periodo: 'Único', kwh: 250, precioKwh: 0.12 }] });
    expect(c.ahorroPeriodo).toBeGreaterThan(0);
    expect(c.ahorroAnual).toBeCloseTo((c.ahorroPeriodo / 30) * 365, 1);
  });
  describe('tiposElectricidad: IVA e impuesto eléctrico según la fecha de la factura', () => {
    const GENERAL = IMPUESTO_ELECTRICIDAD.tipoGeneral;
    it('rebaja del 22/03 al 31/05/2026: IVA 10 % e impuesto 0,5 %', () => {
      expect(tiposElectricidad('2026-04-15', 4.6)).toMatchObject({ ivaPct: 10, impuestoElectricoPct: 0.5 });
      expect(tiposElectricidad('2026-04-15', 4.6)?.motivoIva).toContain('Real Decreto-ley 7/2026');
      expect(tiposElectricidad('2026-04-15', 4.6)?.motivoImpuesto).toContain('Real Decreto-ley 7/2026, art. 40');
    });
    it('el día antes de la rebaja, tipos generales', () => {
      expect(tiposElectricidad('2026-03-21', 4.6)).toMatchObject({ ivaPct: 21, impuestoElectricoPct: GENERAL });
      expect(tiposElectricidad('2026-03-21', 4.6)?.motivoIva).toContain('tipo general');
    });
    it('10 kW exactos: 10 % desde el 22/03 (el RDL 10/2026 aclara «inferior o igual a 10 kW» sin cambiar el contenido)', () => {
      expect(tiposElectricidad('2026-03-22', 10)?.ivaPct).toBe(10);
      expect(tiposElectricidad('2026-04-15', 10)?.ivaPct).toBe(10);
      expect(tiposElectricidad('2026-05-31', 10)?.ivaPct).toBe(10);
      expect(tiposElectricidad('2026-06-01', 10)?.ivaPct).toBe(21);
    });
    it('más de 10 kW: IVA general salvo vulnerable severo; el impuesto eléctrico baja igual', () => {
      expect(tiposElectricidad('2026-04-15', 10.01)).toMatchObject({ ivaPct: 21, impuestoElectricoPct: 0.5 });
      expect(tiposElectricidad('2026-04-15', 10.01, true)?.ivaPct).toBe(10);
      expect(tiposElectricidad('2026-04-15', 10.01, true)?.motivoIva).toContain('vulnerable severo');
    });
    it('junio de 2026: la condición del IPC no se cumplió, tipos generales', () => {
      const t = tiposElectricidad('2026-06-15', 4.6);
      expect(t).toMatchObject({ ivaPct: 21, impuestoElectricoPct: GENERAL });
      expect(t?.motivoIva).toContain('no se cumplió');
    });
    it('sin datos del año: null', () => {
      expect(tiposElectricidad('2025-12-31', 4.6)).toBeNull();
      expect(tiposElectricidad('2027-01-15', 4.6)).toBeNull();
    });
    it('un mes con la condición sin resolver: null', () => {
      const pendientes = [...IVA.electricidadReducida, ...IMPUESTO_ELECTRICIDAD.rebajas].filter((r) => r.condicion?.cumplida === null);
      for (const r of pendientes) expect(tiposElectricidad(r.desde, 4.6)).toBeNull();
    });
  });
});

describe('RETA calculado a mano desde la Orden PJC/297/2026, art. 18', () => {
  // Base mínima del tramo × 31,50 % (art. 18: 28,30 + 1,30 + 0,90 MEI; art. 37: 0,90 cese + 0,10 FP), al céntimo.
  const casos: [number, 'reducida' | 'general', number, number, number][] = [
    [670, 'reducida', 1, 653.59, 205.88],
    [670.01, 'reducida', 2, 718.95, 226.47],
    [1166.69, 'reducida', 3, 849.67, 267.65],
    [1166.7, 'general', 1, 950.98, 299.56],
    [6000, 'general', 11, 1732.03, 545.59],
    [6000.01, 'general', 12, 1928.1, 607.35],
  ];
  it.each(casos)('%d €/mes → tabla %s, tramo %d, base %d, cuota %d', (rendimiento, tabla, numero, base, cuota) => {
    const r = cuotaReta(rendimiento);
    expect(r.tramo).toMatchObject({ tabla, numero });
    expect(r.base).toBe(base);
    expect(r.cuota).toBe(cuota);
  });
});

describe('autónomo', () => {
  it('numera los tramos como la Orden PJC/297/2026: tabla reducida 1-3 y tabla general 1-12', () => {
    expect(tramoReta(-500)).toMatchObject({ tabla: 'reducida', numero: 1 });
    expect(tramoReta(670)).toMatchObject({ tabla: 'reducida', numero: 1 });
    expect(tramoReta(670.01)).toMatchObject({ tabla: 'reducida', numero: 2 });
    expect(tramoReta(1166.69)).toMatchObject({ tabla: 'reducida', numero: 3 });
    expect(tramoReta(1166.7)).toMatchObject({ tabla: 'general', numero: 1, desde: 1166.7, hasta: 1300 });
    expect(tramoReta(2500)).toMatchObject({ tabla: 'general', numero: 7, desde: 2330, hasta: 2760 });
    expect(tramoReta(6000)).toMatchObject({ tabla: 'general', numero: 11 });
    expect(tramoReta(1e7)).toMatchObject({ tabla: 'general', numero: 12, hasta: Infinity });
  });
  it('ajusta la base elegida a los límites del tramo', () => {
    expect(cuotaReta(2500).base).toBe(1356.21);
    expect(cuotaReta(2500, 99999).base).toBe(2760);
    expect(cuotaReta(2500, 1).base).toBe(1356.21);
  });
  it('elige el tramo tras restar el 7 % de gastos genéricos (LGSS art. 308.1.c regla 2.ª; calculado a mano): 2.900 − 400 → 2.325 → tramo 6, 401,47 €', () => {
    const r = calcularAutonomo({ facturacionMensual: 2900, gastosMensuales: 400, provisionIrpfPct: 20 });
    expect(r.rendimientoNeto).toBe(2500);
    expect(r.deduccionGastosGenericosPct).toBe(7);
    expect(r.rendimientoComputable).toBe(2325);
    expect(r.tramo).toMatchObject({ tabla: 'general', numero: 6, hasta: 2330 });
    expect(r.cuotaAutonomo).toBe(401.47);
    // El 7 % solo sirve para elegir el tramo: el beneficio es el rendimiento real menos la cuota.
    expect(r.beneficio).toBe(2098.53);
  });
  it('con el 3 % (305.2 b y e; calculado a mano) elige otro tramo y no baja de la base mínima del grupo 7 del Régimen General', () => {
    const r = calcularAutonomo({ facturacionMensual: 2900, gastosMensuales: 400, provisionIrpfPct: 20, deduccionGastosGenericosPct: 3 });
    expect(r.rendimientoComputable).toBe(2425);
    expect(r.tramo).toMatchObject({ tabla: 'general', numero: 7 });
    // La base mínima del tramo 7 (1.356,21) queda por debajo del suelo del grupo 7 (1.424,40): se cotiza por el suelo.
    expect(r.baseCotizacion).toBe(1424.4);
    expect(r.cuotaAutonomo).toBe(448.69);
    const bajo = calcularAutonomo({ facturacionMensual: 1000, gastosMensuales: 0, provisionIrpfPct: 0, deduccionGastosGenericosPct: 3 });
    expect(bajo.tramo).toMatchObject({ tabla: 'reducida', numero: 3 });
    expect(bajo.baseCotizacion).toBe(1424.4);
    expect(bajo.cuotaAutonomo).toBe(448.69);
  });
  it('separa IVA, cuota, provisión y neto', () => {
    const r = calcularAutonomo({ facturacionMensual: 3000, gastosMensuales: 500, ivaSoportadoMensual: 50, provisionIrpfPct: 20 });
    expect(r.ivaRepercutido).toBe(630);
    expect(r.ivaAIngresar).toBe(580);
    expect(r.tramo).toMatchObject({ tabla: 'general', numero: 6 });
    expect(r.cuotaAutonomo).toBe(401.47);
    expect(r.beneficio).toBe(2098.53);
    expect(r.provisionIrpf).toBe(419.71);
    expect(r.netoMensual).toBe(1678.82);
    expect(r.netoAnual).toBe(20145.89); // sin redondear el neto mensual
  });
  it('no provisiona IRPF con pérdidas', () => {
    const r = calcularAutonomo({ facturacionMensual: 500, gastosMensuales: 600, provisionIrpfPct: 20 });
    expect(r.provisionIrpf).toBe(0);
    expect(r.netoMensual).toBeLessThan(0);
  });
  it('calcula la tarifa horaria necesaria', () => {
    const t = tarifaHoraria(1678.82, 500, 20, 100);
    expect(t).toBeCloseTo(30, 1);
    // Con el 3 % la cuota es mayor y hace falta cobrar más por hora para el mismo neto.
    expect(tarifaHoraria(1678.82, 500, 20, 100, 3)).toBeGreaterThan(t ?? 0);
    // Justo por encima de una frontera de tramo el neto baja: la tarifa debe ser la mínima, no una posterior al salto.
    for (const f of [2000, 2505, 2506, 3005, 3006, 3500, 4200]) {
      const objetivo = calcularAutonomo({ facturacionMensual: f, gastosMensuales: 500, provisionIrpfPct: 20 }).netoMensual;
      expect(tarifaHoraria(objetivo, 500, 20, 100)).toBeLessThanOrEqual(f / 100 + 0.01);
    }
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

describe('placas que caben en el tejado', () => {
  it('cuenta placas enteras y suma su potencia', () => {
    // 20 m² útiles con placas de 2 m² y 450 W: 10 placas, 4,5 kWp.
    expect(placasQueCaben({ superficieUtilM2: 20, superficiePlacaM2: 2, potenciaPlacaW: 450 })).toEqual({ placas: 10, potenciaKwp: 4.5 });
    expect(placasQueCaben({ superficieUtilM2: 21.9, superficiePlacaM2: 2, potenciaPlacaW: 450 }).placas).toBe(10);
  });
  it('sin datos de la placa no estima nada', () => {
    expect(placasQueCaben({ superficieUtilM2: 20, superficiePlacaM2: 0, potenciaPlacaW: 450 })).toBeNull();
    expect(placasQueCaben({ superficieUtilM2: 0, superficiePlacaM2: 2, potenciaPlacaW: 450 })).toBeNull();
  });
});

describe('batería de respaldo', () => {
  it('300 W durante 8 horas: 2,4 kWh; con una descarga útil del 80 %, 3 kWh de batería', () => {
    expect(bateriaRespaldo({ consumoW: 300, horas: 8 })).toEqual({ energiaKwh: 2.4, capacidadKwh: 2.4, potenciaInversorW: 300 });
    expect(bateriaRespaldo({ consumoW: 300, horas: 8, descargaUtilPct: 80 }).capacidadKwh).toBe(3);
  });
  it('sin consumo u horas, nada que cubrir', () => {
    expect(bateriaRespaldo({ consumoW: 0, horas: 8 }).capacidadKwh).toBe(0);
    expect(bateriaRespaldo({ consumoW: 300, horas: 0 }).capacidadKwh).toBe(0);
  });
});

/** Casos guardados por scripts/casos-oficiales/cnmc-factura.mjs (simulador de la factura de la CNMC, PVPC, CP 28001). */
interface CasoCnmc {
  id: string;
  hasta: string;
  potenciaKw: number;
  kwh: number;
  dias: number;
  terminoFijo: number;
  terminoVariable: number;
  financiacionBonoSocial: number;
  impuestoElectrico: number;
  equipoMedida: number;
  iva: number;
  ivaPct: number;
  total: number;
}
const CNMC: { consultado: string; casos: CasoCnmc[] } = JSON.parse(
  readFileSync(join(import.meta.dirname, '../../../../docs/fuentes/casos-oficiales/cnmc-factura.json'), 'utf8'),
);

describe(`contrastado con el simulador de la factura de la CNMC (${CNMC.consultado})`, () => {
  it('tiene los casos', () => expect(CNMC.casos.length).toBeGreaterThanOrEqual(7));
  for (const c of CNMC.casos) {
    it(`${c.id}: con los tipos de la fecha de la factura (${c.hasta}) da el impuesto eléctrico, el IVA y el total de la CNMC`, () => {
      const tipos = tiposElectricidad(c.hasta, c.potenciaKw);
      expect(tipos?.ivaPct).toBe(c.ivaPct);
      const r = calcularFactura({
        dias: c.dias,
        energia: [{ periodo: 'Total', kwh: c.kwh, precioKwh: c.terminoVariable / c.kwh }],
        potencia: [{ periodo: 'Total', kw: c.potenciaKw, precioKwDia: c.terminoFijo / (c.potenciaKw * c.dias) }],
        impuestoElectricoPct: tipos?.impuestoElectricoPct,
        // La CNMC incluye la financiación del bono social en la base del impuesto eléctrico; el contador, no.
        otros: [
          { concepto: 'Financiación del bono social', importe: c.financiacionBonoSocial, enBaseImpuestoElectrico: true },
          { concepto: 'Equipo de medida', importe: c.equipoMedida },
        ],
        ivaPct: tipos?.ivaPct ?? NaN,
      });
      expect(r.impuestoElectrico).toBe(c.impuestoElectrico);
      expect(r.iva).toBe(c.iva);
      expect(r.total).toBe(c.total);
    });
  }
});
