import type { ObservatorioData } from '@ca/search';
import { validateDefinition } from '@ca/analysis';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ANALYSES, sourcesFor } from './index';

const DATA = resolve(__dirname, '../../../../../data');
const d: ObservatorioData = {};
for (const n of ['historico', 'vivienda', 'calidad', 'cuentas', 'detalle-gasto']) d[n] = JSON.parse(readFileSync(resolve(DATA, n + '.json'), 'utf8'));
d['all'] = ['historico', 'vivienda', 'calidad'].flatMap((n) => d[n].series);

describe('catálogo de análisis', () => {
  it('incluye los diez análisis del MVP con identificadores únicos', () => {
    expect(ANALYSES.length).toBeGreaterThanOrEqual(10);
    expect(new Set(ANALYSES.map((a) => a.id)).size).toBe(ANALYSES.length);
  });
  it.each(ANALYSES.map((a) => [a.id, a] as const))('%s cumple las reglas de publicación', (_, a) => {
    expect(validateDefinition({ ...a, sources: sourcesFor(a, d) } as never)).toEqual([]);
  });
  it.each(ANALYSES.filter((a) => a.status === 'publicado').map((a) => [a.id, a] as const))('%s se calcula con los datos reales', (_, a) => {
    const r = a.compute?.(d);
    expect(r).toBeTruthy();
    expect(r?.headline.value).not.toContain('NaN');
    expect(r?.summary).not.toMatch(/NaN|undefined/);
    expect(r?.charts.length).toBeGreaterThan(0);
  });
  it('el reparto por cada 100 euros suma 100', () => {
    const r = ANALYSES.find((a) => a.id === 'cada-100-euros')?.compute?.(d);
    const total = (r?.charts[0].bars ?? []).reduce((s, b) => s + b.value, 0);
    expect(total).toBeCloseTo(100, 0);
  });
});
