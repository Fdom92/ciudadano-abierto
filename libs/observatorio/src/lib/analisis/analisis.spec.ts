import type { ObservatorioData } from '@ca/search';
import { validateDefinition } from '@ca/analysis';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ANALYSES, sourcesFor } from './index';
import { DEFLACTORES, MEDIDAS, variacionReal } from './poder-adquisitivo-medidas';
import { serie } from './comun';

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
  it('pensiones frente a salarios empieza en 2008 con las series largas', () => {
    const r = ANALYSES.find((a) => a.id === 'pensiones-salarios')?.compute?.(d);
    const pension = r?.charts[0].series?.[0].points ?? [];
    expect(pension[0]).toEqual({ label: '2008', value: 100 });
    expect(r?.period).toBe('2024');
    // 2024: 1.449,86 × 14 / 12 frente a 24.497,17 / 12
    expect(r?.headline.value).toBe('82,9 %');
  });
  it('poder adquisitivo según la medida: seis medidas por tres índices, todo cálculo propio', () => {
    const r = ANALYSES.find((a) => a.id === 'poder-adquisitivo-medidas')?.compute?.(d);
    const t = r?.contrasts?.[0];
    expect(t?.rows).toHaveLength(MEDIDAS.length);
    expect(t?.columns).toHaveLength(DEFLACTORES.length + 1);
    expect(r?.period).toBe('2024');
    expect(t?.rows.every((f) => f.values.length === DEFLACTORES.length && !f.values.includes('Sin dato'))).toBe(true);
    expect(r?.charts[0].bars?.every((b) => b.kind === 'calculo')).toBe(true);
    expect(r?.summary).not.toMatch(/porque|debido a|culpa/);
  });
  it('la variación real se calcula hasta el último año común y sin rellenar', () => {
    const c = variacionReal(d, serie(d, 'salario-mediano-anual'), 'inflacion-armonizada');
    expect(c.hasta).toBe('2024');
    expect(variacionReal(d, serie(d, 'sueldo-medio'), 'inflacion-armonizada')).toEqual({ valor: null, hasta: null });
    expect(variacionReal(d, serie(d, 'salario-medio-anual'), 'pension-media-1dic').valor).toBeNull();
  });
});
