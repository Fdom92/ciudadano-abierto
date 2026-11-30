import { cambioReal } from './bolsillo';

describe('Tu bolsillo', () => {
  const inf = { '2021': 3, '2022': 8.3 };
  it('descuenta la inflación acumulada del neto', () => {
    const r = cambioReal({ anio: 2020, bruto: 30000, irpf: 4000, ss: 2000 }, { anio: 2022, bruto: 33000, irpf: 5000, ss: 2100 }, inf);
    if (typeof r === 'string') throw new Error(r);
    expect(r.factor).toBeCloseTo(1.03 * 1.083, 10);
    expect(r.real).toBeCloseTo((25900 / (1.03 * 1.083) / 24000 - 1) * 100, 6);
  });
  it('valida años, importes y datos de inflación', () => {
    expect(cambioReal({ anio: 2022, bruto: 1, irpf: 0, ss: 0 }, { anio: 2020, bruto: 1, irpf: 0, ss: 0 }, inf)).toContain('orden');
    expect(cambioReal({ anio: 2020, bruto: 100, irpf: 80, ss: 30 }, { anio: 2021, bruto: 1, irpf: 0, ss: 0 }, inf)).toContain('válidos');
    expect(cambioReal({ anio: 2020, bruto: 100, irpf: 0, ss: 0 }, { anio: 2024, bruto: 100, irpf: 0, ss: 0 }, inf)).toContain('inflación');
  });
});
