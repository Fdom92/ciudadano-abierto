import {
  AnalysisDefinition,
  chainIndex,
  change,
  commonLabels,
  compareSentence,
  indexBase100,
  lastLabel,
  per100,
  puedeDeflactar,
  puedeIndexar,
  signedPct,
  toPoints,
  validateDefinition,
} from './analysis';

const P = (pairs: [string, number | null][]) => pairs.map(([label, value]) => ({ label, value }));

describe('transformaciones', () => {
  it('índice base 100 en el periodo indicado o en el primero con dato', () => {
    expect(
      indexBase100(
        P([
          ['2020', 50],
          ['2021', 75],
          ['2022', null],
        ]),
      ),
    ).toEqual(
      P([
        ['2020', 100],
        ['2021', 150],
        ['2022', null],
      ]),
    );
    expect(
      indexBase100(
        P([
          ['2020', 50],
          ['2021', 75],
        ]),
        '2021',
      )[0].value,
    ).toBeCloseTo(66.667, 2);
    expect(
      indexBase100(
        P([
          ['2020', null],
          ['2021', 75],
        ]),
        '2020',
      ).every((p) => p.value === null),
    ).toBe(true);
  });
  it('encadena tasas y se interrumpe ante un hueco', () => {
    const r = chainIndex(
      P([
        ['1999', 9],
        ['2000', 5],
        ['2001', 10],
        ['2002', null],
        ['2003', 1],
      ]),
      '2000',
    );
    expect(r.map((p) => p.value)).toEqual([null, 100, 110.00000000000001, null, null]);
  });
  it('reparte por cada 100 e ignora partes sin dato', () => {
    expect(
      per100(
        [
          { label: 'a', value: 25 },
          { label: 'b', value: null },
          { label: 'c', value: 75 },
        ],
        100,
      ),
    ).toEqual([
      { label: 'a', value: 25 },
      { label: 'c', value: 75 },
    ]);
    expect(per100([{ label: 'a', value: 1 }], 0)).toEqual([]);
  });
  it('calcula variaciones, periodos comunes y último dato', () => {
    const a = P([
      ['2020', 100],
      ['2021', 110],
      ['2022', null],
    ]);
    const b = P([
      ['2020', 1],
      ['2021', null],
      ['2022', 3],
    ]);
    expect(change(a, '2020', '2021')).toBeCloseTo(10, 10);
    expect(change(a, '2020', '2022')).toBeNull();
    expect(commonLabels(a, b)).toEqual(['2020']);
    expect(lastLabel(a)).toBe('2021');
    expect(toPoints(['x', 'y'], [1, undefined])).toEqual(
      P([
        ['x', 1],
        ['y', null],
      ]),
    );
  });
  it('redacta comparaciones descriptivas con signo', () => {
    expect(signedPct(12.34)).toBe('+12,3 %');
    expect(signedPct(-4)).toBe('−4 %');
    expect(compareSentence('el PIB real', 10, 'el PIB por habitante', -2, '2000', '2025')).toBe(
      'Entre 2000 y 2025, el PIB real varió +10 % y el PIB por habitante, −2 %.',
    );
  });
});

describe('validación de definiciones', () => {
  const base: AnalysisDefinition<never> = {
    id: 'x',
    title: 'X',
    question: '¿Qué pasa?',
    description: 'Compara dos series.',
    category: 'Vivienda',
    datasets: [],
    keywords: [],
    method: 'Índice base 100.',
    limitations: ['L'],
    sources: [{ label: 'INE', url: 'https://www.ine.es' }],
    updated: '2026-11-27',
    status: 'publicado',
    compute: () => null,
  };
  it('acepta una definición completa', () => expect(validateDefinition(base)).toEqual([]));
  it('rechaza publicados sin fuentes y pendientes sin dependencia', () => {
    expect(validateDefinition({ ...base, sources: [] })).toContain('Falta al menos una fuente.');
    expect(validateDefinition({ ...base, status: 'pendiente', compute: undefined })).toContain('Un análisis pendiente debe documentar la serie que falta.');
  });
  it('rechaza lenguaje causal', () => {
    expect(validateDefinition({ ...base, description: 'El paro bajó gracias a la reforma.' })).toContain('Lenguaje causal no permitido.');
  });
});

describe('reglas de combinación', () => {
  it('solo deflacta niveles en euros corrientes y solo indexa niveles e índices', () => {
    expect(puedeDeflactar({ medida: 'nivel', precios: 'corrientes' })).toBe(true);
    expect(puedeDeflactar({ medida: 'nivel', precios: 'constantes' })).toBe(false);
    expect(puedeDeflactar({ medida: 'tasa', precios: null })).toBe(false);
    expect(puedeDeflactar({ medida: 'porcentaje', precios: null })).toBe(false);
    expect(puedeIndexar({ medida: 'tasa', precios: null })).toBe(false);
    expect(puedeIndexar({ medida: 'indice', precios: null })).toBe(true);
    expect(puedeIndexar({ medida: 'nivel', precios: 'corrientes' })).toBe(true);
  });
});
