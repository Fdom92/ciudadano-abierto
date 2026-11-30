import type { ObservatorioData } from '@ca/search';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { candidatos, lecturasSerie, magnitud, seleccionar, SELECCION, vistazo } from './hallazgos';
import { PILARES } from './pilares';
import type { Serie } from './serie';

const DATA = resolve(__dirname, '../../../../data');
const d: ObservatorioData = {};
for (const n of ['historico', 'vivienda', 'calidad', 'cuentas', 'detalle-gasto', 'compromisos'])
  d[n] = JSON.parse(readFileSync(resolve(DATA, n + '.json'), 'utf8'));
d['all'] = ['historico', 'vivienda', 'calidad'].flatMap((n) => d[n].series);
const HOY = new Date('2026-11-30');

const serie = (id: string, values: number[], eu?: number[], unit = '% de activos'): Serie =>
  ({
    id,
    name: 'Tasa de paro anual',
    unit,
    labels: values.map((_, i) => String(2014 + i)),
    values,
    euValues: eu,
    sourceLabel: 'Eurostat',
    sourceUrl: 'https://x',
  }) as Serie;

describe('hallazgos', () => {
  it('mide la magnitud en puntos para porcentajes y en términos relativos para el resto', () => {
    expect(magnitud(10, 15.5, true)).toBe(3);
    expect(magnitud(10, 11, true)).toBe(1);
    expect(magnitud(100, 125, false)).toBe(3);
    expect(magnitud(100, 102, false)).toBe(0);
  });
  it('interpreta el sentido según el indicador: bajar el paro es una mejora', () => {
    const s = serie('paro-anual', [24, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10.5, 10], [10, 9, 9, 8, 8, 7, 7, 7, 6, 6, 6, 6]);
    const l = lecturasSerie(s, HOY);
    const cambio = l.find((h) => h.tipo === 'cambio');
    expect(cambio?.sentido).toBe('mejora');
    expect(cambio?.titulo).toContain('baja de 14 % a 10 %');
    expect(l.find((h) => h.tipo === 'record')?.titulo).toContain('el valor más bajo desde 2014');
    expect(l.find((h) => h.tipo === 'europa')?.sentido).toBe('empeora');
  });
  it.each(PILARES.map((p) => [p.nombre, p] as const))('%s: candidatos ordenados y selección dentro de los límites', (_, p) => {
    const lista = candidatos(p, d, HOY);
    expect(lista.length).toBeGreaterThan(0);
    const totales = lista.map((h) => h.puntuacion.total);
    expect([...totales].sort((a, b) => b - a)).toEqual(totales);
    for (const h of lista) {
      expect(h.puntuacion.total).toBeLessThanOrEqual(10);
      expect(h.titulo).not.toMatch(/NaN|undefined/);
      expect(h.fuentes.length).toBeGreaterThan(0);
    }
    const { destacados, otros } = seleccionar(lista);
    expect(destacados.length).toBeLessThanOrEqual(SELECCION.maximo);
    expect(destacados.length).toBe(
      Math.min(lista.length, Math.max(SELECCION.minimo, Math.min(SELECCION.maximo, lista.filter((h) => h.puntuacion.total >= SELECCION.umbral).length))),
    );
    expect(destacados.length + otros.length).toBe(lista.length);
  });
  it('no repite como hallazgo suelto un indicador que ya explica un análisis del pilar', () => {
    const vivienda = PILARES.find((p) => p.id === 'vivienda');
    if (!vivienda) throw new Error('sin pilar');
    const ids = candidatos(vivienda, d, HOY).map((h) => h.id);
    expect(ids).toContain('hogares-viviendas');
    expect(ids.some((id) => id.startsWith('hogares:'))).toBe(false);
  });
});

describe('sentido de los análisis', () => {
  const todos = PILARES.flatMap((p) => candidatos(p, d, HOY)).filter((h) => h.tipo === 'analisis');
  it('marca mejora o empeora, con su porqué, solo en los análisis con sentido claro', () => {
    const salarios = todos.find((h) => h.id === 'salarios-inflacion');
    expect(salarios?.sentido).not.toBe('neutro');
    expect(salarios?.porQue).toMatch(/ha crecido (más|menos) que/);
    expect(todos.find((h) => h.id === 'cada-100-euros')?.sentido).toBe('neutro');
    for (const h of todos.filter((x) => x.sentido !== 'neutro')) expect(h.porQue).toBeTruthy();
  });
});

describe('vistazo', () => {
  it('encabeza cada pilar con su análisis principal', () => {
    for (const p of PILARES.filter((x) => x.principal)) {
      const v = vistazo(p, d, HOY);
      expect(v[0]?.id).toBe(p.principal);
      expect(v.length).toBeLessThanOrEqual(4);
      expect(new Set(v.map((h) => h.id)).size).toBe(v.length);
    }
  });
});
