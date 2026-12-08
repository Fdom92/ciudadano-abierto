import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcularNomina, EJERCICIO, SerieAnual } from '@ca/calculators';
import { describe, expect, it } from 'vitest';
import { aEntrada, Persona, PERSONA_INICIAL } from './person';
import { ANIO_COMPARACION, igualSalarioReal } from './salario-real';

interface Serie {
  id: string;
  labels: string[];
  values: (number | null)[];
}
const historico: { series: Serie[] } = JSON.parse(readFileSync(join(import.meta.dirname, '../../../../../data/historico.json'), 'utf8'));
const ipca = historico.series.find((s) => s.id === 'inflacion-armonizada');
const inflacion: SerieAnual = Object.fromEntries((ipca?.labels ?? []).map((l, i) => [l, ipca?.values[i]]));

const comparar = (p: Persona) => igualSalarioReal(p, calcularNomina(aEntrada(p)), inflacion);

describe('mismo sueldo real en 2019', () => {
  it('descuenta la inflación hasta el último año publicado y aplica las reglas de 2019', () => {
    const p = { ...PERSONA_INICIAL, brutoAnual: 25000 };
    const c = comparar(p);
    if (!c) throw new Error('sin comparación');
    expect(c.hasta).toBeLessThanOrEqual(EJERCICIO);
    expect(c.hasta).toBeGreaterThan(ANIO_COMPARACION);
    expect(c.factor).toBeGreaterThan(1.15);
    expect(c.brutoAntes).toBe(Math.round(25000 / c.factor));
    expect(c.antes.brutoAnual).toBe(c.brutoAntes);
    // Sin MEI ni solidaridad en 2019: solo contingencias comunes, desempleo y formación.
    expect(c.antes.desglose.some((d) => /MEI|equidad/i.test(d.concepto))).toBe(false);
    expect(c.netoAntesHoy).toBeCloseTo(c.antes.netoAnual * c.factor, 6);
    expect(c.diferenciaNeto).toBeCloseTo(calcularNomina(aEntrada(p)).netoAnual - c.netoAntesHoy, 6);
  });

  it('mantiene la edad y la familia de hoy', () => {
    const mayor = comparar({ ...PERSONA_INICIAL, anioNacimiento: EJERCICIO - 66 });
    expect(mayor?.antes.retencion.minimoPersonalFamiliar).toBe(5550 + 1150);
    const conHijo = comparar({ ...PERSONA_INICIAL, hijos: 1, hijosMenores3: 1 });
    expect(conHijo?.antes.retencion.minimoPersonalFamiliar).toBe(5550 + 2400 + 2800);
  });

  it('no compara sin sueldo, sin inflación o con retribución flexible', () => {
    expect(igualSalarioReal({ ...PERSONA_INICIAL, brutoAnual: 0 }, calcularNomina(aEntrada(PERSONA_INICIAL)), inflacion)).toBeNull();
    expect(igualSalarioReal(PERSONA_INICIAL, calcularNomina(aEntrada(PERSONA_INICIAL)), {})).toBeNull();
    expect(comparar({ ...PERSONA_INICIAL, flexible: { transporteMensual: 50, mesesTransporte: 11 } })).toBeNull();
  });
});
