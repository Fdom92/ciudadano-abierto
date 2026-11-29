import { barLayout, lineLayout, niceTicks, unionLabels } from './chart-geometry';

describe('geometría de gráficas', () => {
  it('genera marcas redondas que cubren el rango', () => {
    expect(niceTicks(0, 100)).toEqual([0, 20, 40, 60, 80, 100]);
    const t = niceTicks(3.2, 9.7);
    expect(t[0]).toBeLessThanOrEqual(3.2);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(9.7);
    expect(niceTicks(5, 5).length).toBeGreaterThan(1);
    expect(niceTicks(NaN, 1)).toEqual([]);
  });
  it('une etiquetas en orden de aparición', () => {
    expect(unionLabels([{ name: 'a', points: [{ label: '2020', value: 1 }, { label: '2021', value: 2 }] }, { name: 'b', points: [{ label: '2022', value: 1 }] }])).toEqual(['2020', '2021', '2022']);
  });
  it('corta la línea en los huecos en lugar de rellenarlos', () => {
    const l = lineLayout([{ name: 'a', points: [{ label: '1', value: 1 }, { label: '2', value: null }, { label: '3', value: 3 }] }]);
    expect(l.paths[0].d.match(/M/g)).toHaveLength(2);
    expect(l.paths[0].d).not.toContain('L');
    expect(l.paths[0].dots).toHaveLength(2);
  });
  it('dibuja discontinuas las series no oficiales', () => {
    const l = lineLayout([
      { name: 'a', points: [{ label: '1', value: 1 }], kind: 'oficial' },
      { name: 'b', points: [{ label: '1', value: 1 }], kind: 'proyeccion' },
    ]);
    expect(l.paths.map((p) => p.dashed)).toEqual([false, true]);
  });
  it('sitúa el cero de las barras con signo', () => {
    const b = barLayout([{ label: 'a', value: 2 }, { label: 'b', value: -1 }]);
    expect(b.bars[1].negative).toBe(true);
    expect(b.bars[1].x + b.bars[1].w).toBeCloseTo(b.zero, 6);
    expect(b.bars[0].x).toBeCloseTo(b.zero, 6);
  });
});
