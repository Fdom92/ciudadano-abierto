import type { AnalysisDefinition } from '@ca/analysis';
import { calcularNomina, COTIZACION_GENERAL_2026, IRPF_RETENCIONES_2026, referenciaFuente } from '@ca/calculators';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';
import { OCDE } from '../editorial';
import type { D } from './comun';

export const brutoNeto: AnalysisDefinition<D> = {
  id: 'bruto-neto',
  title: 'Salario bruto frente a salario neto',
  question: '¿Qué parte del salario bruto llega al bolsillo?',
  description: 'Simula, con los parámetros de 2026, cuánto queda neto de distintos salarios brutos después de cotizaciones y retención de IRPF.',
  category: 'Economía y poder adquisitivo',
  featured: false,
  datasets: [],
  keywords: ['bruto', 'neto', 'nomina', 'irpf', 'cotizaciones', 'cuanto me quitan'],
  method:
    'Cálculo con @ca/calculators: cotización del trabajador (Orden PJC/297/2026) y algoritmo de retención de la AEAT de 2026, para una persona sin hijos, nacida en 1990, con contrato indefinido y 14 pagas.',
  limitations: [
    'Es una simulación de la retención, no del impuesto final de la declaración.',
    'La comparación histórica «a igual salario real» necesita parámetros de años anteriores, todavía sin verificar.',
    'Las cotizaciones de 2026 están pendientes de recomprobar en el BOE.',
  ],
  sources: [IRPF_RETENCIONES_2026.fuente, COTIZACION_GENERAL_2026.fuente].map(referenciaFuente).map((r) => ({ label: r.label, url: r.url ?? '' })),
  updated: '2026-11-27',
  status: 'publicado',
  compute: () => {
    const brutos = Array.from({ length: 14 }, (_, i) => 15000 + i * 5000);
    const r = brutos.map((b) =>
      calcularNomina({
        brutoAnual: b,
        pagas: 14,
        duracion: 'indefinido',
        anioNacimiento: 1990,
        situacionFamiliar: 3,
      }),
    );
    const label = (b: number) => formatNumber(b / 1000, 0) + ' mil €';
    const pct = (f: (x: (typeof r)[number]) => number) =>
      r.map((x, i) => ({
        label: label(brutos[i]),
        value: (f(x) / x.brutoAnual) * 100,
      }));
    const r30 = r[3];
    return {
      headline: {
        value: formatPct((r30.netoAnual / r30.brutoAnual) * 100, 1),
        label: `del bruto llega neto con un salario de ${formatEur(30000, 0)} (2026)`,
        kind: 'simulacion',
      },
      summary: `Con ${formatEur(30000, 0)} brutos al año, la simulación deja ${formatEur(r30.netoAnual, 0)} netos: ${formatEur(r30.cotizacionAnual, 0)} van a cotizaciones y ${formatEur(r30.retencion.importe, 0)} a retención de IRPF.`,
      charts: [
        {
          type: 'lineas',
          title: 'Reparto del salario bruto según su cuantía (2026)',
          unit: '% del salario bruto anual · simulación',
          includeZero: true,
          series: [
            {
              name: 'Neto',
              points: pct((x) => x.netoAnual),
              kind: 'simulacion',
              unit: '%',
            },
            {
              name: 'Retención de IRPF',
              points: pct((x) => x.retencion.importe),
              kind: 'simulacion',
              unit: '%',
            },
            {
              name: 'Cotizaciones del trabajador',
              points: pct((x) => x.cotizacionAnual),
              kind: 'simulacion',
              unit: '%',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Otra forma de medirlo: la cuña fiscal de la OCDE',
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: OCDE['Fiscalidad'].rows.map(([l, es, oc, u]) => ({
            label: l,
            values: [formatNumber(es, 1), formatNumber(oc, 1), u],
            source: {
              label: OCDE['Fiscalidad'].date,
              url: OCDE['Fiscalidad'].source,
            },
          })),
          note: OCDE['Fiscalidad'].note,
        },
      ],
      notes: [
        'La simulación mide lo que se descuenta de la nómina del trabajador. La OCDE incluye también las cotizaciones de la empresa, por eso su porcentaje es mayor.',
        'La retención es un pago a cuenta: la declaración de la renta puede salir a pagar o a devolver.',
      ],
      evidence: [],
      period: '2026',
    };
  },
};
