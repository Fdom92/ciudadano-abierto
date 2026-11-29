import { corte, ventana } from './gobiernos';

describe('comparación por presidencias', () => {
  it('toma el primer y último dato dentro de los ejercicios, ignorando huecos', () => {
    const v = ventana(['2018', '2019', '2020 T1', '2021', '2026'], [1, null, 3, 4, 9], 2019, 2025);
    expect(v.primero).toEqual({ label: '2020 T1', value: 3 });
    expect(v.ultimo).toEqual({ label: '2021', value: 4 });
    expect(ventana(['2000'], [1], 2019, 2025).primero).toBeUndefined();
  });
  it('limita la ventana a cuatro ejercicios si se pide', () => {
    expect(corte(2005, 2010, true)).toBe(2008);
    expect(corte(2005, 2010, false)).toBe(2010);
    expect(corte(2000, 2001, true)).toBe(2001);
  });
});
