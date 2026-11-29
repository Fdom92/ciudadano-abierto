import { paginasCon } from './programas';

describe('búsqueda en programas', () => {
  it('exige todos los términos y acepta prefijos, sin tildes', () => {
    const pages = [['vivienda', 'protegida'], ['vivienda'], ['proteccion', 'viviendas']];
    expect(paginasCon(pages, 'Vivienda protegida')).toEqual([1]);
    expect(paginasCon(pages, 'vivien')).toEqual([1, 2, 3]);
    expect(paginasCon(pages, 'a')).toEqual([]);
  });
});

import { leerCuaderno } from './cuaderno';

describe('cuaderno (compatibilidad con la V10)', () => {
  const st = (v: string | null) => ({ getItem: () => v });
  it('lee la clave oe-records de la V10', () => {
    expect(leerCuaderno(st(null))).toEqual({ claims: [], promises: [] });
    expect(leerCuaderno(st('{"claims":[{"claim":"x"}],"promises":[]}'))?.claims).toHaveLength(1);
  });
  it('rechaza datos corruptos sin romper', () => {
    expect(leerCuaderno(st('{roto'))).toBeNull();
    expect(leerCuaderno(st('{"claims":3}'))).toBeNull();
  });
});
