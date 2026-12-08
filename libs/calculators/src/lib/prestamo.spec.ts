import {
  amortizar,
  amortizarHipoteca,
  aportacionesPeriodicas,
  cuotaMensual,
  efectoAportaciones,
  escenariosEuribor,
  ratioEndeudamiento,
  resumenAnual,
  tiposHipoteca,
} from './prestamo';

const suma = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

describe('préstamo de cuota constante', () => {
  it('150.000 € al 3 % a 30 años: cuota 632,41 €', () => {
    expect(cuotaMensual(150000, 3, 360)).toBeCloseTo(632.41, 2);
  });
  it('con interés cero divide el capital', () => {
    expect(cuotaMensual(12000, 0, 24)).toBe(500);
    expect(amortizar({ capital: 12000, tipoAnual: 0, plazoMeses: 24 }).totalIntereses).toBe(0);
  });
  it('devuelve cero con capital o plazo nulos', () => {
    expect(cuotaMensual(0, 3, 360)).toBe(0);
    expect(cuotaMensual(1000, 3, 0)).toBe(0);
    expect(amortizar({ capital: 1000, tipoAnual: 3, plazoMeses: 0 }).tabla).toHaveLength(0);
  });
  it('la tabla amortiza exactamente el capital y termina a cero', () => {
    const r = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 });
    expect(r.tabla).toHaveLength(360);
    expect(r.tabla.at(-1)?.pendiente).toBe(0);
    expect(suma(r.tabla.map((f) => f.amortizacion))).toBeCloseTo(150000, 0);
    expect(r.totalPagado).toBeCloseTo(150000 + r.totalIntereses, 0);
    expect(r.totalIntereses).toBeCloseTo(632.41 * 360 - 150000, -1);
  });
  it('la amortización anticipada reduciendo plazo acorta el préstamo y ahorra intereses', () => {
    const base = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 });
    const r = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 }, [{ mes: 60, importe: 20000, modo: 'plazo' }]);
    expect(r.meses).toBeLessThan(360);
    expect(r.totalIntereses).toBeLessThan(base.totalIntereses);
    expect(r.tabla[60].cuota).toBeCloseTo(base.cuota, 1);
  });
  it('la amortización anticipada reduciendo cuota mantiene el plazo', () => {
    const r = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 }, [{ mes: 60, importe: 20000, modo: 'cuota' }]);
    expect(r.meses).toBe(360);
    expect(r.tabla[60].cuota).toBeLessThan(r.cuota);
    expect(r.tabla.at(-1)?.pendiente).toBe(0);
  });
  it('una anticipada mayor que la deuda la cancela', () => {
    const r = amortizar({ capital: 10000, tipoAnual: 5, plazoMeses: 60 }, [{ mes: 12, importe: 1e9, modo: 'plazo' }]);
    expect(r.meses).toBe(12);
    expect(r.tabla.at(-1)?.pendiente).toBe(0);
  });
  it('agrupa por años', () => {
    const anual = resumenAnual(amortizar({ capital: 12000, tipoAnual: 0, plazoMeses: 24 }).tabla);
    expect(anual).toEqual([
      { anio: 1, intereses: 0, amortizacion: 6000, pendiente: 6000 },
      { anio: 2, intereses: 0, amortizacion: 6000, pendiente: 0 },
    ]);
  });
  it('calcula la ratio de endeudamiento', () => {
    expect(ratioEndeudamiento(700, 2000)).toBe(35);
    expect(ratioEndeudamiento(700, 0)).toBeNull();
  });
});

describe('aportaciones periódicas', () => {
  const e = { capital: 150000, tipoAnual: 3, plazoMeses: 300 };
  it('genera una aportación cada mes o cada año, sin pasar del plazo', () => {
    expect(
      aportacionesPeriodicas(300, 100, 12, 'plazo')
        .map((a) => a.mes)
        .slice(0, 3),
    ).toEqual([12, 24, 36]);
    expect(aportacionesPeriodicas(300, 100, 12, 'plazo').at(-1)?.mes).toBe(288);
    expect(aportacionesPeriodicas(300, 0, 1, 'plazo')).toEqual([]);
  });
  it('reducir plazo ahorra más intereses que reducir cuota y acorta el préstamo', () => {
    const r = efectoAportaciones(e, 2000, 12);
    expect(r.plazo.meses).toBeLessThan(r.sin.meses);
    expect(r.plazo.mesesAhorrados).toBeGreaterThan(0);
    expect(r.cuota.meses).toBe(r.sin.meses);
    expect(r.cuota.cuotaTras12).toBeLessThan(r.sin.cuota);
    expect(r.plazo.interesesAhorrados).toBeGreaterThan(r.cuota.interesesAhorrados);
    expect(r.cuota.interesesAhorrados).toBeGreaterThan(0);
  });
  it('lo adelantado más la deuda pagada cuadra con el capital', () => {
    const r = efectoAportaciones(e, 100, 1);
    const capitalPagado = r.plazo.tabla.reduce((s, f) => s + f.amortizacion + f.anticipada, 0);
    expect(capitalPagado).toBeCloseTo(150000, 0);
  });
});

/** Capital pendiente tras k cuotas c a un tipo mensual i (fórmula cerrada, para contrastar el cuadro). */
const pendienteTras = (p: number, i: number, c: number, k: number) => p * Math.pow(1 + i, k) - (c * (Math.pow(1 + i, k) - 1)) / i;

describe('hipoteca fija, variable o mixta', () => {
  it('fija: un solo tipo, igual que el préstamo de siempre', () => {
    const t = tiposHipoteca({ modalidad: 'fija', tipoFijo: 3, plazoMeses: 360 });
    expect(t).toEqual({ tipoAnual: 3, tramos: [] });
    expect(amortizar({ capital: 150000, plazoMeses: 360, ...t }).cuota).toBe(632.41);
  });

  it('mixta: 5 años al 2 % y después Euríbor 2,5 + 0,5 = 3 %; la cuota se recalcula con lo que queda', () => {
    const t = tiposHipoteca({ modalidad: 'mixta', tipoFijo: 2, mesesFijos: 60, euribor: 2.5, diferencial: 0.5, plazoMeses: 300 });
    expect(t).toEqual({ tipoAnual: 2, tramos: [{ desdeMes: 61, tipoAnual: 3 }] });
    const r = amortizar({ capital: 200000, plazoMeses: 300, ...t });
    const c1 = cuotaMensual(200000, 2, 300);
    const p60 = pendienteTras(200000, 0.02 / 12, c1, 60);
    expect(r.cuota).toBeCloseTo(c1, 2);
    expect(r.tabla[60].cuota).toBeCloseTo(cuotaMensual(p60, 3, 240), 1);
    expect(r.revisiones).toEqual([{ mes: 61, tipoAnual: 3, cuota: expect.closeTo(cuotaMensual(p60, 3, 240), 1) }]);
    expect(r.meses).toBe(300);
    expect(r.tabla.at(-1)?.pendiente).toBe(0);
  });

  it('variable: tipo inicial los primeros meses y después Euríbor + diferencial', () => {
    const t = tiposHipoteca({ modalidad: 'variable', tipoFijo: 1.9, mesesFijos: 12, euribor: 3.2, diferencial: 0.6, plazoMeses: 360 });
    expect(t.tipoAnual).toBe(1.9);
    expect(t.tramos).toEqual([{ desdeMes: 13, tipoAnual: 3.8 }]);
  });

  it('el interés nunca es negativo (Ley 5/2019, art. 21.4), sin suelo por encima de cero', () => {
    const t = tiposHipoteca({ modalidad: 'variable', tipoFijo: 1, mesesFijos: 12, euribor: -0.5, diferencial: 0.3, plazoMeses: 240 });
    expect(t.tramos[0].tipoAnual).toBe(0);
    const t2 = tiposHipoteca({ modalidad: 'variable', tipoFijo: 1, mesesFijos: 12, euribor: -0.2, diferencial: 0.5, plazoMeses: 240 });
    expect(t2.tramos[0].tipoAnual).toBeCloseTo(0.3, 10);
  });

  it('si el tramo variable empieza con el plazo ya acabado, la hipoteca es fija en la práctica', () => {
    const t = tiposHipoteca({ modalidad: 'mixta', tipoFijo: 2, mesesFijos: 360, euribor: 3, diferencial: 1, plazoMeses: 240 });
    expect(t.tramos).toEqual([]);
  });

  it('con un adelanto para acortar plazo, la revisión de tipo mantiene el plazo acortado', () => {
    const base = { capital: 150000, plazoMeses: 300, tipoAnual: 2, tramos: [{ desdeMes: 61, tipoAnual: 4 }] };
    const sin = amortizar(base, [{ mes: 24, importe: 20000, modo: 'plazo' }]);
    const sinAdelanto = amortizar(base);
    expect(sin.meses).toBeLessThan(sinAdelanto.meses);
    expect(sin.tabla.at(-1)?.pendiente).toBe(0);
  });
});

describe('escenarios de Euríbor', () => {
  const cond = { modalidad: 'mixta' as const, tipoFijo: 2, mesesFijos: 60, euribor: 2.5, diferencial: 0.5, plazoMeses: 300 };
  it('amortizarHipoteca aplica los tipos de la modalidad', () => {
    const r = amortizarHipoteca(200000, cond);
    expect(r.revisiones[0].tipoAnual).toBe(3);
  });
  it('un punto más de Euríbor sube la cuota tras la revisión y los intereses; uno menos los baja', () => {
    const [baja, base, sube] = escenariosEuribor(200000, cond, [-1, 0, 1]);
    expect(base.cuotaTrasRevision).toBeCloseTo(amortizarHipoteca(200000, cond).revisiones[0].cuota, 2);
    expect(sube.cuotaTrasRevision).toBeGreaterThan(base.cuotaTrasRevision ?? 0);
    expect(baja.cuotaTrasRevision).toBeLessThan(base.cuotaTrasRevision ?? 0);
    expect(sube.totalIntereses).toBeGreaterThan(base.totalIntereses);
    expect(sube.tipoVariable).toBe(4);
  });
  it('en una hipoteca fija no hay revisión', () => {
    const [e] = escenariosEuribor(150000, { modalidad: 'fija', tipoFijo: 3, plazoMeses: 360 }, [1]);
    expect(e.cuotaTrasRevision).toBeNull();
    expect(e.tipoVariable).toBeNull();
  });
});

/**
 * Casos oficiales: simuladores del Portal del Cliente Bancario del Banco de España, consultados el 08/12/2026.
 * Entradas y resultados completos en docs/fuentes/casos-oficiales/bde-prestamo.json (scripts/casos-oficiales/bde-prestamo.mjs).
 * El simulador cobra cada cuota redondeada al céntimo y redondea los intereses de cada mes; la última cuota cierra el préstamo.
 */
describe('contrastado con el simulador del Banco de España (08/12/2026)', () => {
  const a = () => amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 });
  it('A: 150.000 € al 3 % a 30 años: cuota 632,41 €, intereses 77.665,33 € y última cuota 630,14 €', () => {
    const r = a();
    expect(r.cuota).toBe(632.41);
    expect(r.totalIntereses).toBeCloseTo(77665.33, 2);
    expect(r.tabla[0].pendiente).toBeCloseTo(149742.59, 2);
    expect(r.tabla[23].pendiente).toBeCloseTo(143641.24, 2);
    expect(r.tabla[59].pendiente).toBeCloseTo(133359.25, 2);
    expect(r.tabla[60].pendiente).toBeCloseTo(133060.24, 2);
    expect(r.meses).toBe(360);
    expect(r.tabla[359].cuota).toBeCloseTo(630.14, 2);
  });
  it('B: 200.000 € al 2,5 % a 25 años: cuota 897,23 €, intereses 69.170,47 € y última cuota 898,70 €', () => {
    const r = amortizar({ capital: 200000, tipoAnual: 2.5, plazoMeses: 300 });
    expect(r.cuota).toBe(897.23);
    expect(r.totalIntereses).toBeCloseTo(69170.47, 2);
    expect(r.tabla[11].pendiente).toBeCloseTo(194166.71, 2);
    expect(r.tabla[59].pendiente).toBeCloseTo(169320.58, 2);
    expect(r.tabla[299].cuota).toBeCloseTo(898.7, 2);
  });
  it('C: mixta, 180.000 € al 2 % cinco años y al 3,5 % después: cuota 665,32 €, desde el mes 61 785,82 €', () => {
    const r = amortizarHipoteca(180000, { modalidad: 'mixta', tipoFijo: 2, mesesFijos: 60, euribor: 3.5, diferencial: 0, plazoMeses: 360 });
    expect(r.cuota).toBe(665.32);
    expect(r.revisiones).toEqual([{ mes: 61, tipoAnual: 3.5, cuota: 785.82 }]);
    // Pendiente tras 5 años: el del simulador sin tipo posterior (caso C0, filas al céntimo). Con tipo posterior, el simulador no
    // redondea las filas (156.967,85 € en el mes 60) y sus intereses totales (95.664,33 €) se separan unos céntimos de un recibo real.
    expect(r.tabla[59].pendiente).toBeCloseTo(156967.57, 2);
    expect(Math.abs(r.totalIntereses - 95664.33)).toBeLessThan(1);
  });
  // D y E: el simulador de amortización parcial parte del pendiente tras la cuota 24 del caso A (143.641,24 €), 28 años y 10.000 €.
  const interesesDesde25 = (r: ReturnType<typeof a>) => r.tabla.slice(24).reduce((s, f) => s + f.intereses, 0);
  it('D: 10.000 € anticipados en el mes 24 reduciendo plazo: misma cuota, 301 meses más e intereses de 56.677,28 €', () => {
    const r = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 }, [{ mes: 24, importe: 10000, modo: 'plazo' }]);
    expect(r.meses - 24).toBe(301);
    expect(r.tabla[30].cuota).toBe(632.41);
    expect(interesesDesde25(r)).toBeCloseTo(56677.28, 2);
  });
  it('E: 10.000 € anticipados en el mes 24 reduciendo cuota: 588,38 €, mismo plazo e intereses de 64.053,79 €', () => {
    const r = amortizar({ capital: 150000, tipoAnual: 3, plazoMeses: 360 }, [{ mes: 24, importe: 10000, modo: 'cuota' }]);
    expect(r.meses).toBe(360);
    expect(r.tabla[30].cuota).toBe(588.38);
    expect(interesesDesde25(r)).toBeCloseTo(64053.79, 2);
  });
});
