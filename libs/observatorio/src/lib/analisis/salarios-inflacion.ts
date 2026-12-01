import { AnalysisDefinition, chainIndex, change, commonLabels, compareSentence, indexBase100, only, signedPct } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import type { Serie } from '../serie';
import { D, pts, serie, ultimo } from './comun';

export const salariosInflacion: AnalysisDefinition<D> = {
  id: 'salarios-inflacion',
  title: 'Salarios frente a inflación',
  question: '¿Han subido los salarios más que los precios?',
  description:
    'Compara la subida del salario mediano bruto con la de los precios (IPCA), ambas en índice 2020 = 100, y el salario mediano en euros constantes.',
  category: 'Economía y poder adquisitivo',
  featured: true,
  datasets: ['historico', 'calidad'],
  keywords: ['salarios', 'inflacion', 'sueldo real', 'poder adquisitivo', 'cobro mas', 'cobro de verdad', 'cuanto cobro', 'sueldo de verdad', 'precios'],
  method:
    'Salario mediano y medio mensual bruto del empleo principal (INE, EPA). El nivel de precios se obtiene encadenando la inflación media anual armonizada de Eurostat desde 2020. El salario en euros de 2025 es la serie publicada en el proyecto (salario × inflación acumulada hasta 2025).',
  limitations: [
    'Son salarios brutos: no descuentan IRPF ni cotizaciones.',
    'El IPCA es la inflación de una cesta media; la de cada hogar depende de en qué gasta.',
    'La serie salarial de la EPA empieza en 2020 en el proyecto; no permite comparar con años anteriores.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const med = serie(d, 'sueldo-mediano');
    const real = serie(d, 'mediana-real');
    const precios = chainIndex(pts(serie(d, 'inflacion-armonizada')), '2020');
    if (!med || !real) return null;
    const sal = indexBase100(pts(med), '2020');
    const labels = commonLabels(sal, precios);
    const last = labels.at(-1);
    if (!last) return null;
    const cReal = change(pts(real), '2020', last) ?? 0;
    const fila2 = (label: string, s: Serie | undefined, d0 = 0) => {
      const a = s ? pts(s).find((p) => p.value !== null) : undefined;
      const b = ultimo(s);
      return {
        label,
        values: [
          a ? formatNumber(a.value as number, d0) + ' (' + a.label + ')' : '—',
          b ? formatNumber(b.value, d0) + ' (' + b.label + ')' : '—',
          s?.unit ?? '',
        ],
        source: s ? { label: s.sourceLabel, url: s.sourceUrl } : undefined,
      };
    };
    return {
      headline: {
        value: signedPct(cReal),
        label: `salario mediano descontada la inflación entre 2020 y ${last}`,
        kind: 'calculo',
      },
      summary: compareSentence('el salario mediano bruto', change(sal, '2020', last) ?? 0, 'los precios', change(precios, '2020', last) ?? 0, '2020', last),
      charts: [
        {
          type: 'indice-base-100',
          title: 'Salario mediano y precios',
          unit: 'Índice 2020 = 100 · cálculo propio con INE y Eurostat',
          gap: true,
          series: [
            {
              name: 'Salario mediano bruto',
              points: only(sal, labels),
              kind: 'calculo',
              unit: 'Índice 2020 = 100',
            },
            {
              name: 'Precios (IPCA)',
              points: only(precios, labels),
              kind: 'calculo',
              unit: 'Índice 2020 = 100',
            },
          ],
        },
        {
          type: 'lineas',
          title: 'Salario mediano en euros de 2025',
          unit: 'Euros brutos al mes, a precios de 2025',
          series: [
            {
              name: 'Salario mediano real',
              points: pts(real),
              kind: 'calculo',
              unit: '€ de 2025',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Salario medio, mediano y mínimo',
          columns: ['Indicador', 'Primer dato', 'Último dato', 'Unidad'],
          rows: [
            fila2('Salario mediano mensual', med),
            fila2('Salario medio mensual', serie(d, 'sueldo-medio')),
            fila2('Salario mediano en euros de 2025', real),
            fila2('SMI bruto anual a jornada completa', serie(d, 'smi-anual')),
          ],
          note: 'El salario medio es mayor que el mediano porque los sueldos más altos elevan la media. La mediana divide a los asalariados en dos mitades.',
        },
      ],
      notes: [
        'La zona sombreada es la distancia entre salarios y precios: cuando la línea del salario va por debajo, el sueldo compra menos que en 2020.',
        'La mitad de los asalariados cobra menos que el salario mediano: refleja mejor el sueldo típico que la media.',
        'Que el salario real suba o baje no se debe atribuir por sí solo a una medida concreta: influyen convenios, composición del empleo y precios internacionales.',
      ],
      evidence: [
        {
          name: 'Salario mediano mensual',
          points: pts(med),
          kind: 'oficial',
          unit: med.unit,
        },
        {
          name: 'Inflación armonizada',
          points: pts(serie(d, 'inflacion-armonizada')),
          kind: 'oficial',
          unit: '% anual',
        },
      ],
      period: last,
    };
  },
};
