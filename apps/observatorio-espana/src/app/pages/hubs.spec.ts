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

import { escalarGasto } from './cuentas';

describe('gasto por habitante y en euros constantes', () => {
  const pob = new Map<string, number | null>([
    ['2020', 1_000_000],
    ['2021', 2_000_000],
  ]);
  const inf = new Map<string, number | null>([['2021', 10]]);
  it('convierte millones en euros por habitante', () => {
    expect(escalarGasto(['2020', '2021'], [10, 20], 'habitante', pob, inf, '2021')).toEqual([10, 10]);
  });
  it('lleva a precios del último año y no rellena huecos', () => {
    const r = escalarGasto(['2019', '2020', '2021'], [5, 10, null], 'real', pob, inf, '2021');
    expect(r[0]).toBeNull();
    expect(r[1]).toBeCloseTo(11, 10);
    expect(r[2]).toBeNull();
  });
});

import { costeCuatroAnios } from './programas';

describe('simulador presupuestario', () => {
  it('aplica la fórmula de la V10 y exige los cuatro importes', () => {
    expect(costeCuatroAnios([100, 50, 10, 5])).toBe('240 M€');
    expect(costeCuatroAnios([100, null, 10, 5])).toBe('Sin estimar');
  });
});

import { buscarFragmentos } from './debate';

describe('transcripción del debate', () => {
  it('localiza fragmentos con todos los términos como prefijo', () => {
    const p: [string, string[]][] = [
      ['0:10', ['pensiones', 'cotizaciones']],
      ['0:20', ['pensiones']],
    ];
    expect(buscarFragmentos(p, 'Pensión cotiza')).toEqual(['0:10']);
    expect(buscarFragmentos(p, 'pension cotiza')).toEqual(['0:10']);
    expect(buscarFragmentos(p, 'pensi')).toEqual(['0:10', '0:20']);
    expect(buscarFragmentos(p, 'a')).toEqual([]);
  });
});

import { buscarTerritorios } from './territorios';

describe('buscador de territorios', () => {
  const t = [
    { key: 'ES', name: 'España', parent: '', level: 'Estado', population: {} },
    { key: 'MU-28148', name: 'Torrejón de Ardoz', parent: 'PR-28', level: 'Municipio', population: {} },
  ];
  it('busca por nombre sin tildes o por código INE y propone ejemplos sin texto', () => {
    expect(buscarTerritorios(t, 'torrejon').map((x) => x.key)).toEqual(['MU-28148']);
    expect(buscarTerritorios(t, '28148')).toHaveLength(1);
    expect(buscarTerritorios(t, '').map((x) => x.key)).toEqual(['ES', 'MU-28148']);
  });
});
