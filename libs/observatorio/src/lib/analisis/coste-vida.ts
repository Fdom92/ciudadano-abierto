import { AnalysisDefinition, chainIndex, change, commonLabels, indexBase100, only, signedPct } from '@ca/analysis';
import { D, fila, pts, serie } from './comun';

export const costeVida: AnalysisDefinition<D> = {
  id: 'coste-vida',
  title: 'Salarios frente a alimentos, energía y alquiler',
  question: '¿Han subido los salarios al ritmo de la comida, la luz y el alquiler?',
  description:
    'Compara desde 2020 el salario mediano con los precios de los alimentos, la energía del hogar, los alquileres y toda la cesta de la compra, en índice 2020 = 100.',
  category: 'Economía y poder adquisitivo',
  datasets: ['historico', 'calidad'],
  keywords: ['coste de la vida', 'precio comida', 'alimentos', 'alquiler', 'precio de la luz', 'energia', 'cesta de la compra', 'carestia'],
  method:
    'Salario bruto mensual mediano (INE) en índice 2020 = 100. Los precios se construyen encadenando las tasas medias anuales del IPCA armonizado (Eurostat) de la cesta completa, de alimentos y bebidas no alcohólicas, de electricidad, gas y otros combustibles y de alquileres efectivos, con base 2020 = 100 (cálculo propio).',
  limitations: [
    'El salario es bruto; el neto puede evolucionar de forma distinta.',
    'El alquiler del IPCA incluye contratos antiguos y sube menos que los alquileres que se firman hoy.',
    'La energía del IPCA incluye electricidad, gas y otros combustibles del hogar; no los carburantes.',
    'Las tasas publicadas están redondeadas a un decimal.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const sal = serie(d, 'sueldo-mediano');
    const ipc = serie(d, 'inflacion-armonizada');
    const ali = serie(d, 'precios-alimentos');
    const alq = serie(d, 'alquileres-ipca');
    const ene = serie(d, 'precios-energia');
    if (!sal || !ipc || !ali || !alq || !ene) return null;
    const base = '2020';
    const s = indexBase100(pts(sal), base);
    const [i, a, q, e] = [ipc, ali, alq, ene].map((x) => chainIndex(pts(x), base));
    const labels = commonLabels(s, i, a, q, e).filter((l) => l >= base);
    const last = labels.at(-1);
    if (!last) return null;
    const v = (p: typeof s) => change(p, base, last) ?? 0;
    const linea = (name: string, p: typeof s, kind: 'oficial' | 'calculo') => ({ name, points: only(p, labels), kind, unit: 'Índice 2020 = 100' });
    return {
      headline: { value: signedPct(v(a)), label: `los alimentos entre ${base} y ${last}, frente a ${signedPct(v(s))} el salario mediano`, kind: 'calculo' },
      summary: `Entre ${base} y ${last}, el salario mediano subió ${signedPct(v(s))}; los alimentos, ${signedPct(v(a))}; la energía del hogar, ${signedPct(v(e))}; toda la cesta, ${signedPct(v(i))}, y los alquileres del IPCA, ${signedPct(v(q))}.`,
      charts: [
        {
          type: 'indice-base-100',
          title: 'Salario mediano y precios',
          unit: 'Índice 2020 = 100 · cálculo propio con INE y Eurostat',
          gap: true,
          series: [
            linea('Salario mediano', s, 'calculo'),
            linea('Alimentos', a, 'calculo'),
            linea('Energía del hogar', e, 'calculo'),
            linea('Toda la cesta (IPCA)', i, 'calculo'),
            linea('Alquileres (IPCA)', q, 'calculo'),
          ],
        },
      ],
      contrasts: [
        {
          title: 'Últimas tasas anuales',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Inflación de alimentos', ali),
            fila('Inflación de electricidad, gas y combustibles', ene),
            fila('Inflación de alquileres', alq),
            fila('Inflación general', ipc),
          ],
        },
      ],
      notes: [
        'La zona sombreada es la diferencia entre el salario y los alimentos.',
        'Cada hogar gasta en comida, energía y alquiler una parte distinta de su renta, así que cada uno nota estas subidas de forma diferente.',
      ],
      evidence: [sal, ipc, ali, ene, alq].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
