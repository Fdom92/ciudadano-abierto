import { fondoEmergencia, simularAhorro, simularEscenarios, simularJubilacion } from './ahorro';
import { factorPrecios, poderAdquisitivo } from './inflacion';

describe('ahorro e interés compuesto', () => {
  it('sin rentabilidad, el capital es lo aportado', () => {
    const r = simularAhorro({ capitalInicial: 1000, aportacionMensual: 100, rentabilidadAnual: 0, anios: 10 });
    expect(r.capitalFinal).toBe(13000);
    expect(r.rendimientos).toBe(0);
    expect(r.evolucion).toHaveLength(11);
  });
  it('capitaliza mensualmente un capital inicial', () => {
    const r = simularAhorro({ capitalInicial: 10000, aportacionMensual: 0, rentabilidadAnual: 6, anios: 1 });
    expect(r.capitalFinal).toBeCloseTo(10000 * Math.pow(1.005, 12), 2);
  });
  it('coincide con la fórmula de la renta mensual', () => {
    const r = simularAhorro({ capitalInicial: 0, aportacionMensual: 200, rentabilidadAnual: 4, anios: 20 });
    const i = 0.04 / 12;
    expect(r.capitalFinal).toBeCloseTo((200 * (Math.pow(1 + i, 240) - 1)) / i, 1);
  });
  it('descuenta la inflación supuesta', () => {
    const r = simularAhorro({ capitalInicial: 1000, aportacionMensual: 0, rentabilidadAnual: 0, anios: 2, inflacionAnual: 2 });
    expect(r.capitalFinalReal).toBeCloseTo(1000 / 1.0404, 2);
  });
  it('acepta plazo cero y rentabilidades negativas', () => {
    expect(simularAhorro({ capitalInicial: 500, aportacionMensual: 50, rentabilidadAnual: 5, anios: 0 }).capitalFinal).toBe(500);
    expect(simularAhorro({ capitalInicial: 1000, aportacionMensual: 0, rentabilidadAnual: -12, anios: 1 }).capitalFinal).toBeLessThan(1000);
  });
  it('compara escenarios y edades de jubilación', () => {
    const esc = [
      { nombre: 'Prudente', rentabilidadAnual: 1 },
      { nombre: 'Optimista', rentabilidadAnual: 5 },
    ];
    const r = simularEscenarios({ capitalInicial: 0, aportacionMensual: 100, anios: 10 }, esc);
    expect(r[1].capitalFinal).toBeGreaterThan(r[0].capitalFinal);
    const j = simularJubilacion({ capitalInicial: 0, aportacionMensual: 100, edadActual: 40, edadObjetivo: 30 }, esc);
    expect(j[0].capitalFinal).toBe(0);
  });
  it('calcula el fondo de emergencia', () => {
    expect(fondoEmergencia(1500, 6, 3000, 500)).toEqual({ objetivo: 9000, falta: 6000, mesesParaReunirlo: 12 });
    expect(fondoEmergencia(1500, 6, 10000)).toEqual({ objetivo: 9000, falta: 0, mesesParaReunirlo: 0 });
    expect(fondoEmergencia(1500, 6, 0, 0).mesesParaReunirlo).toBeNull();
  });
});

describe('poder adquisitivo', () => {
  const tasas = { '2020': -0.3, '2021': 3, '2022': 8.3, '2023': 3.4 };
  it('encadena tasas anuales', () => {
    expect(factorPrecios(tasas, 2020, 2022)).toBeCloseTo(1.03 * 1.083, 10);
    expect(factorPrecios(tasas, 2022, 2020)).toBeCloseTo(1 / (1.03 * 1.083), 10);
    expect(factorPrecios(tasas, 2021, 2021)).toBe(1);
  });
  it('2015-2025 da 26,69 % con las tasas publicadas a un decimal (el índice de Eurostat da 26,65 %: diferencia por redondeo)', () => {
    // Eurostat prc_hicp_aind, CP00, ES, RCH_A_AVG, publicado el 06/02/2026. El índice INX_A_AVG (2015 = 100) vale 126,65 en 2025.
    const es = { '2016': -0.3, '2017': 2, '2018': 1.7, '2019': 0.8, '2020': -0.3, '2021': 3, '2022': 8.3, '2023': 3.4, '2024': 2.9, '2025': 2.7 };
    expect(poderAdquisitivo(es, 1000, 2015, 2025)?.inflacionAcumulada).toBe(26.69);
    expect(Math.abs(26.69 - (126.65 / 100 - 1) * 100)).toBeLessThan(0.05);
  });
  it('no rellena años sin dato', () => {
    expect(factorPrecios(tasas, 2023, 2025)).toBeNull();
    expect(poderAdquisitivo({ '2021': 3, '2023': 2 }, 100, 2020, 2023)).toBeNull();
  });
  it('calcula equivalencia y pérdida real', () => {
    const r = poderAdquisitivo(tasas, 1000, 2020, 2023, 1100);
    const f = 1.03 * 1.083 * 1.034;
    expect(r?.equivalente).toBeCloseTo(1000 * f, 1);
    expect(r?.inflacionAcumulada).toBeCloseTo((f - 1) * 100, 1);
    expect(r?.variacionReal).toBeCloseTo((1100 / (1000 * f) - 1) * 100, 1);
  });
});
