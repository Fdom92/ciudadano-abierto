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
    expect(
      unionLabels([
        {
          name: 'a',
          points: [
            { label: '2020', value: 1 },
            { label: '2021', value: 2 },
          ],
        },
        { name: 'b', points: [{ label: '2022', value: 1 }] },
      ]),
    ).toEqual(['2020', '2021', '2022']);
  });
  it('corta la línea en los huecos en lugar de rellenarlos', () => {
    const l = lineLayout([
      {
        name: 'a',
        points: [
          { label: '1', value: 1 },
          { label: '2', value: null },
          { label: '3', value: 3 },
        ],
      },
    ]);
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
    const b = barLayout([
      { label: 'a', value: 2 },
      { label: 'b', value: -1 },
    ]);
    expect(b.bars[1].negative).toBe(true);
    expect(b.bars[1].x + b.bars[1].w).toBeCloseTo(b.zero, 6);
    expect(b.bars[0].x).toBeCloseTo(b.zero, 6);
  });
  it('en modo apilado pone el nombre encima de la barra y usa todo el ancho', () => {
    const b = barLayout([{ label: 'Transferencias de capital', value: 5 }], 360, 120, 34, true);
    expect(b.bars[0].labelY).toBeLessThan(b.bars[0].y);
    expect(b.bars[0].x).toBe(0);
  });
});

import { endLabels, gapArea, LABELLED_BOX, markerPositions } from './chart-geometry';

describe('rotulación estilo infografía', () => {
  const series = [
    {
      name: 'A',
      points: [
        { label: '2020', value: 100 },
        { label: '2021', value: 120 },
      ],
    },
    {
      name: 'B',
      points: [
        { label: '2020', value: 100 },
        { label: '2021', value: 119 },
      ],
    },
  ];
  const l = lineLayout(series, LABELLED_BOX);
  it('separa las etiquetas finales que se solapan', () => {
    const e = endLabels(l, LABELLED_BOX, 30);
    expect(e).toHaveLength(2);
    expect(Math.abs(e[0].ty - e[1].ty)).toBeGreaterThanOrEqual(30);
    expect(e[0].value).toBe(120);
  });
  it('dibuja el área de brecha solo con periodos comunes', () => {
    expect(gapArea(l, series[0], series[1])).toMatch(/^M.*Z$/);
    expect(gapArea(l, series[0], { name: 'C', points: [{ label: '2020', value: 1 }] })).toBe('');
  });
  it('sitúa solo los hitos que existen en el eje', () => {
    expect(
      markerPositions(l, [
        { label: '2021', text: 'x' },
        { label: '1999', text: 'y' },
      ]),
    ).toHaveLength(1);
  });
  it('baja una fila los hitos que se pisarían y mete dentro del gráfico los que no caben', () => {
    const m = markerPositions(
      l,
      [
        { label: '2020', text: 'Un hecho con un texto tan largo que llega hasta el otro extremo del eje' },
        { label: '2021', text: 'Otro hecho con un texto bastante largo' },
      ],
      LABELLED_BOX,
    );
    expect(m.map((x) => x.row)).toEqual([0, 1]);
    expect(m[1].textX + 'Otro hecho con un texto bastante largo'.length * 6).toBeLessThanOrEqual(LABELLED_BOX.width);
  });
});
