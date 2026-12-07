import { avisoCaducidad, caducidad, CifraNormativa, informeCaducidad, PeriodoFechado, periodoEnVigor } from './caducidad';

const consultado = '2026-01-10';
const p = (x: Partial<PeriodoFechado>): PeriodoFechado => ({ fuente: { consultado }, ...x });

describe('caducidad', () => {
  it('cifra del año en curso a 24 días de acabar: caduca pronto', () => {
    expect(caducidad(p({ ejercicio: 2026 }), new Date(2026, 11, 7))).toEqual({ estado: 'caduca-pronto', fin: '2026-12-31', dias: 24 });
  });

  it('el último día, a las 23:59, aún vale; el día siguiente, a las 00:00, ha caducado', () => {
    expect(caducidad(p({ ejercicio: 2026 }), new Date(2026, 11, 31, 23, 59))).toMatchObject({ estado: 'caduca-pronto', dias: 0 });
    expect(caducidad(p({ ejercicio: 2026 }), new Date(2027, 0, 1, 0, 0)).estado).toBe('caducada');
  });

  it('a mitad de año: vigente', () => {
    expect(caducidad(p({ ejercicio: 2026 }), new Date(2026, 5, 1))).toEqual({ estado: 'vigente', fin: '2026-12-31', dias: 213 });
  });

  it('si hay fecha de fin, manda sobre el ejercicio', () => {
    expect(caducidad(p({ ejercicio: 2026, vigencia: { hasta: '2026-06-30' } }), new Date(2026, 6, 1))).toMatchObject({
      estado: 'caducada',
      fin: '2026-06-30',
    });
  });

  it('cifras del año siguiente cargadas antes de tiempo: vigentes', () => {
    expect(caducidad(p({ ejercicio: 2027 }), new Date(2026, 11, 7)).estado).toBe('vigente');
  });

  it('sin año ni fecha de fin: revisar si se consultó hace más de 12 meses', () => {
    expect(caducidad({ fuente: { consultado: '2025-12-06' } }, new Date(2026, 11, 7))).toEqual({ estado: 'revisar' });
    expect(caducidad({ fuente: { consultado: '2025-12-08' } }, new Date(2026, 11, 7))).toEqual({ estado: 'vigente' });
  });
});

describe('avisoCaducidad', () => {
  it('cita la cifra caducada más antigua y el año en curso', () => {
    const cifras = [p({ ejercicio: 2026 }), p({ ejercicio: 2025 }), p({ ejercicio: 2027 })];
    expect(avisoCaducidad(cifras, new Date(2027, 0, 5))).toBe('Calculado con las cifras de 2025; las de 2027 aún no están incorporadas.');
  });

  it('sin ejercicio, cita la fecha de fin', () => {
    expect(avisoCaducidad([p({ vigencia: { hasta: '2026-06-30' } })], new Date(2026, 6, 1))).toBe(
      'Calculado con cifras vigentes hasta el 30/06/2026; las nuevas aún no están incorporadas.',
    );
  });

  it('si la caducada acabó por su fecha de fin, cita esa fecha aunque tenga ejercicio', () => {
    expect(avisoCaducidad([p({ ejercicio: 2026, vigencia: { hasta: '2026-06-30' } })], new Date(2026, 9, 1))).toBe(
      'Calculado con cifras vigentes hasta el 30/06/2026; las nuevas aún no están incorporadas.',
    );
  });

  it('cita la que acabó antes, sea por año o por fecha de fin', () => {
    const cifras = [p({ ejercicio: 2025 }), p({ vigencia: { hasta: '2024-06-30' } })];
    expect(avisoCaducidad(cifras, new Date(2026, 0, 5))).toBe(
      'Calculado con cifras vigentes hasta el 30/06/2024; las nuevas aún no están incorporadas.',
    );
  });

  it('no avisa si nada ha caducado', () => {
    expect(avisoCaducidad([p({ ejercicio: 2026 }), { fuente: { consultado: '2020-01-01' } }], new Date(2026, 11, 7))).toBeNull();
  });
});

describe('informeCaducidad', () => {
  const cifra = (id: string, ejercicio: number, url?: string): CifraNormativa => ({
    id,
    titulo: `Tema ${id}`,
    periodo: { ejercicio, fuente: { titulo: `Fuente ${id}`, url, consultado } },
  });

  it('lista las caducadas con su fuente y omite las vigentes', () => {
    const md = informeCaducidad([cifra('a', 2027), cifra('b', 2025, 'https://www.boe.es/b')], new Date(2026, 5, 1));
    expect(md).toContain('**Tema b**');
    expect(md).toContain('Caducada');
    expect(md).toContain('[Fuente b](https://www.boe.es/b)');
    expect(md).not.toContain('Tema a');
  });

  it('vacío si todo está vigente', () => {
    expect(informeCaducidad([cifra('a', 2026)], new Date(2026, 5, 1))).toBe('');
  });
});

describe('periodoEnVigor', () => {
  const f = { fuente: { consultado: '2026-01-01' } };
  const p26 = { ...f, ejercicio: 2026 };
  const p27 = { ...f, vigencia: { desde: '2027-01-01' } };
  it('no aplica un periodo añadido por adelantado', () => {
    expect(periodoEnVigor([p26, p27], new Date(2026, 11, 31))).toBe(p26);
    expect(periodoEnVigor([p26, p27], new Date(2027, 0, 1))).toBe(p27);
  });
  it('sin fecha de inicio cuenta como empezado; si ninguno ha empezado, el primero', () => {
    const sinFecha = { ...f };
    expect(periodoEnVigor([p26, sinFecha], new Date(2026, 5, 1))).toBe(sinFecha);
    expect(periodoEnVigor([p27], new Date(2026, 5, 1))).toBe(p27);
  });
});
