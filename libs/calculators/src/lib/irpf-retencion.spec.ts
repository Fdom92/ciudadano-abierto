import { calcularRetencion, escalaRetencion, limiteExento, minimoPersonalFamiliar, reduccionArt20, truncar2 } from './irpf-retencion';

const soltero = { anioNacimiento: 1990, situacionFamiliar: 3 as const };

describe('escala de retención 2026', () => {
  it('reproduce el ejemplo del algoritmo AEAT (base 24.000 → 5.365,50)', () => {
    expect(escalaRetencion(24000)).toBeCloseTo(5365.5, 6);
  });
  it('aplica cada tramo en su frontera', () => {
    expect(escalaRetencion(0)).toBe(0);
    expect(escalaRetencion(12450)).toBeCloseTo(2365.5, 6);
    expect(escalaRetencion(60000)).toBeCloseTo(17901.5, 6);
    expect(escalaRetencion(300000)).toBeCloseTo(125901.5, 6);
    expect(escalaRetencion(300100)).toBeCloseTo(125901.5 + 47, 6);
  });
});

describe('reducción del artículo 20', () => {
  it('es máxima hasta 14.852 y nula desde 19.747,50', () => {
    expect(reduccionArt20(10000)).toBe(7302);
    expect(reduccionArt20(14852)).toBe(7302);
    expect(reduccionArt20(19747.5)).toBe(0);
    expect(reduccionArt20(50000)).toBe(0);
  });
  it('es continua en 17.673,52', () => {
    expect(reduccionArt20(17673.52)).toBeCloseTo(2364.34, 1);
  });
});

describe('mínimo personal y familiar', () => {
  it('incrementa por edad', () => {
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0 })).toBe(5550);
    expect(minimoPersonalFamiliar({ ...soltero, anioNacimiento: 1960, retribucion: 0, cotizaciones: 0 })).toBe(6700);
    expect(minimoPersonalFamiliar({ ...soltero, anioNacimiento: 1950, retribucion: 0, cotizaciones: 0 })).toBe(8100);
  });
  it('suma descendientes por orden de edad, menores de 3 años y cómputo por mitad', () => {
    const descendientes = [
      { anioNacimiento: 2025, porEntero: true },
      { anioNacimiento: 2018, porEntero: true },
    ];
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, descendientes })).toBe(5550 + 2400 + 2700 + 2800);
    const mitad = descendientes.map((d) => ({ ...d, porEntero: false }));
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, descendientes: mitad })).toBe(5550 + (2400 + 2700 + 2800) / 2);
  });
  it('excluye descendientes de 25 años o más sin discapacidad', () => {
    const descendientes = [{ anioNacimiento: 2000, porEntero: true }];
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, descendientes })).toBe(5550);
    const conDisc = [{ anioNacimiento: 2000, porEntero: true, discapacidad: 'desde65' as const }];
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, descendientes: conDisc })).toBe(5550 + 2400 + 9000 + 3000);
  });
  it('reparte el mínimo de ascendientes por convivencia', () => {
    const ascendientes = [{ anioNacimiento: 1945, convivencia: 2 }];
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, ascendientes })).toBe(5550 + 575 + 700);
    const joven = [{ anioNacimiento: 1970, convivencia: 1 }];
    expect(minimoPersonalFamiliar({ ...soltero, retribucion: 0, cotizaciones: 0, ascendientes: joven })).toBe(5550);
  });
});

describe('tipo de retención', () => {
  it('30.000 € sin hijos: cuota 4.926 y tipo 16,42 %', () => {
    const r = calcularRetencion({ ...soltero, retribucion: 30000, cotizaciones: 1950 });
    expect(r.exento).toBe(false);
    expect(r.base).toBeCloseTo(26050, 6);
    expect(r.cuota).toBe(4926);
    expect(r.tipo).toBe(16.42);
    expect(r.importe).toBe(4926);
  });
  it('18.000 € aplica el límite del 43 %', () => {
    const r = calcularRetencion({ ...soltero, retribucion: 18000, cotizaciones: 1170 });
    expect(r.reduccionTrabajo).toBe(3840.5);
    expect(r.cuota).toBe(913.32);
    expect(r.tipo).toBe(5.07);
    expect(r.importe).toBe(912.6);
  });
  it('no retiene por debajo del límite excluyente', () => {
    expect(calcularRetencion({ ...soltero, retribucion: 15876, cotizaciones: 1000 }).exento).toBe(true);
    expect(calcularRetencion({ ...soltero, retribucion: 15877, cotizaciones: 1000 }).exento).toBe(false);
    expect(limiteExento(2, 5)).toBe(19262);
    expect(limiteExento(1, 0)).toBeNull();
  });
  it('rechaza la situación 1 sin descendientes', () => {
    expect(() => calcularRetencion({ ...soltero, situacionFamiliar: 1, retribucion: 30000, cotizaciones: 0 })).toThrow();
  });
  it('aplica los tipos mínimos por contrato', () => {
    expect(calcularRetencion({ ...soltero, retribucion: 16000, cotizaciones: 1000, contrato: 'inferiorAnio' }).tipo).toBe(2);
    expect(calcularRetencion({ ...soltero, retribucion: 16000, cotizaciones: 1000, contrato: 'especial' }).tipo).toBe(15);
  });
  it('reduce la cuota al 40 % en Ceuta, Melilla y La Palma', () => {
    const r = calcularRetencion({ ...soltero, retribucion: 30000, cotizaciones: 1950, ceutaMelillaLaPalma: true });
    expect(r.tipo).toBe(truncar2(((4926 * 0.4) / 30000) * 100));
  });
  it('no falla con retribución cero', () => {
    expect(calcularRetencion({ ...soltero, retribucion: 0, cotizaciones: 0 }).importe).toBe(0);
  });
  it('trunca, no redondea, el tipo', () => {
    expect(truncar2(17.85964523)).toBe(17.85);
    expect(truncar2(16.42)).toBe(16.42);
  });
});

describe('contrastado con el simulador de retenciones de la AEAT (2026)', () => {
  it('24.000 € brutos, nacido en 1992, situación 3, sin hijos: base 20.440, mínimo 5.550, tipo 13,51 %, retención 3.242,40 €', () => {
    const r = calcularRetencion({ retribucion: 24000, cotizaciones: 1560, anioNacimiento: 1992, situacionFamiliar: 3 });
    expect(r.otrosGastos).toBe(2000);
    expect(r.reduccionTrabajo).toBe(0);
    expect(r.base).toBe(20440);
    expect(r.minimoPersonalFamiliar).toBe(5550);
    expect(r.tipo).toBe(13.51);
    expect(r.importe).toBeCloseTo(3242.4, 2);
  });
});
