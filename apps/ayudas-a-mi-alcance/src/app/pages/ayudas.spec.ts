import { evaluar, limitePatrimonio, rentaGarantizada, Resultado, Situacion } from './ayudas';

const base: Situacion = {
  edad: 35,
  adultos: 1,
  menores0a2: 0,
  menores3a5: 0,
  menores6a17: 0,
  monoparental: false,
  ingresosMes: 0,
  patrimonio: 0,
  residenciaUnAnio: true,
  nacimiento: false,
  diasCotizados7: 0,
  diasCotizadosVida: 0,
  sinEmpleo: false,
  diasCotizadosParo6: 0,
};
const de = (s: Partial<Situacion>, id: string) => evaluar({ ...base, ...s }).find((r) => r.id === id) as Resultado;

describe('renta garantizada del IMV 2026 (Seguridad Social)', () => {
  it('coincide con la tabla oficial por tamaño de hogar', () => {
    expect(rentaGarantizada(base)).toBe(733.6);
    expect(rentaGarantizada({ ...base, adultos: 2 })).toBe(953.68);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 1 })).toBe(1173.76);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 2 })).toBe(1393.84);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 5 })).toBe(1613.92);
  });
  it('suma el complemento monoparental', () => {
    expect(rentaGarantizada({ ...base, menores0a2: 1, monoparental: true })).toBe(1115.07);
    expect(rentaGarantizada({ ...base, menores0a2: 4, monoparental: true })).toBe(1775.31);
  });
  it('escala el límite de patrimonio', () => {
    expect(limitePatrimonio(base)).toBe(26409.6);
    expect(limitePatrimonio({ ...base, adultos: 2 })).toBe(36973.44);
    expect(limitePatrimonio({ ...base, adultos: 9 })).toBe(68664.96);
  });
});

describe('evaluar', () => {
  it('IMV: podría corresponder con ingresos bajos y estima la diferencia', () => {
    const r = de({ ingresosMes: 300 }, 'imv');
    expect(r.estado).toBe('podria');
    expect(r.cuantia).toContain('433,60');
  });
  it('IMV: no corresponde si los ingresos no quedan 10 € por debajo', () => {
    expect(de({ ingresosMes: 725 }, 'imv').estado).toBe('no');
    expect(de({ ingresosMes: 723.6 }, 'imv').estado).toBe('podria');
  });
  it('IMV: patrimonio y residencia', () => {
    expect(de({ patrimonio: 30000 }, 'imv').estado).toBe('no');
    expect(de({ residenciaUnAnio: false }, 'imv').estado).toBe('no');
    expect(de({ edad: 20 }, 'imv').estado).toBe('revisar');
  });
  it('CAPI: suma por edades y aplica el 300 %', () => {
    const r = de({ adultos: 2, menores0a2: 1, menores6a17: 1, ingresosMes: 2000 }, 'capi');
    expect(r.estado).toBe('podria');
    expect(r.cuantia).toContain('172,50');
    expect(de({ adultos: 2, menores0a2: 1, ingresosMes: 3600 }, 'capi').estado).toBe('no');
    expect(de({}, 'capi').estado).toBe('no');
  });
  it('nacimiento: cotización mínima según la edad', () => {
    expect(de({ nacimiento: true, edad: 20 }, 'nacimiento').estado).toBe('podria');
    expect(de({ nacimiento: true, edad: 24, diasCotizados7: 90 }, 'nacimiento').estado).toBe('podria');
    expect(de({ nacimiento: true, edad: 30, diasCotizados7: 150, diasCotizadosVida: 300 }, 'nacimiento').estado).toBe('no');
    expect(de({ nacimiento: true, edad: 30, diasCotizadosVida: 360 }, 'nacimiento').estado).toBe('podria');
  });
  it('paro: 360 días en 6 años', () => {
    expect(de({ sinEmpleo: true, diasCotizadosParo6: 359 }, 'paro').estado).toBe('no');
    expect(de({ sinEmpleo: true, diasCotizadosParo6: 360 }, 'paro').estado).toBe('podria');
  });
  it('ordena primero las que podrían corresponder', () => {
    expect(evaluar({ ...base, sinEmpleo: true, diasCotizadosParo6: 400, ingresosMes: 2000 })[0].id).toBe('paro');
  });
});
