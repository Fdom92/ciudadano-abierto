import { amortizar, aportacionesPeriodicas, cuotaMensual, efectoAportaciones, ratioEndeudamiento, resumenAnual } from './prestamo';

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
