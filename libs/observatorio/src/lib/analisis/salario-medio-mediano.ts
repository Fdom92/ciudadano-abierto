import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { D, fila, mapa, n1, pts, serie } from './comun';

export const salarioMedioMediano: AnalysisDefinition<D> = {
  id: 'salario-medio-mediano',
  title: 'Salario medio frente a salario mediano',
  question: '¿Cobra la mayoría lo que dice el salario medio?',
  description: 'Compara el salario medio con el mediano (el que deja a la mitad de los asalariados por debajo) para ver cómo se reparten los sueldos.',
  category: 'Economía y poder adquisitivo',
  datasets: ['calidad'],
  keywords: ['salario medio', 'salario mediano', 'sueldo', 'cuanto cobra la gente', 'distribucion salarial', 'desigualdad salarial'],
  method:
    'Salario bruto mensual medio y mediano del empleo principal de los asalariados (INE, Salario del empleo principal, con pagas extraordinarias prorrateadas). Diferencia = medio − mediano; porcentaje = diferencia / mediano × 100 (cálculo propio).',
  limitations: [
    'Importes brutos y nominales: no descuentan impuestos ni inflación.',
    'Solo el empleo principal de los asalariados; no incluye a autónomos ni segundos empleos.',
    'La serie anual empieza en 2020.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const me = serie(d, 'sueldo-medio');
    const md = serie(d, 'sueldo-mediano');
    if (!me || !md) return null;
    const a = mapa(pts(me));
    const b = mapa(pts(md));
    const labels = [...b.keys()].filter((l) => a.has(l));
    const last = labels.at(-1);
    if (!last) return null;
    const brecha = labels.map((l) => ({
      label: l,
      value: (((a.get(l) as number) - (b.get(l) as number)) / (b.get(l) as number)) * 100,
      kind: 'calculo' as const,
    }));
    const dif = (a.get(last) as number) - (b.get(last) as number);
    return {
      headline: { value: formatNumber(dif, 0) + ' €', label: `al mes separan el salario medio del mediano en ${last}`, kind: 'calculo' },
      summary:
        `En ${last}, el salario medio fue de ${formatNumber(a.get(last) as number, 0)} € brutos al mes y el mediano, de ${formatNumber(b.get(last) as number, 0)} €: ` +
        `la mitad de los asalariados cobra menos de esa cifra. La media queda un ${n1(brecha.at(-1)?.value ?? 0)} % por encima porque los sueldos más altos la elevan.`,
      charts: [
        {
          type: 'lineas',
          title: 'Salario medio y salario mediano',
          unit: '€ brutos al mes · INE',
          gap: true,
          digits: 0,
          series: [
            { name: 'Salario medio', points: pts(me), kind: 'oficial', unit: '€/mes' },
            { name: 'Salario mediano', points: pts(md), kind: 'oficial', unit: '€/mes' },
          ],
        },
        { type: 'barras', title: 'Cuánto supera la media a la mediana', unit: '% sobre el salario mediano · cálculo propio', bars: brecha, suffix: ' %' },
      ],
      contrasts: [
        {
          title: 'Otras referencias salariales',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Salario mínimo interprofesional (anual)', serie(d, 'smi-anual'), 0),
            fila('Salario mediano en euros de 2025', serie(d, 'mediana-real'), 0),
          ],
          note: 'El SMI es un mínimo legal a jornada completa; el salario mediano incluye jornadas parciales.',
        },
      ],
      notes: [
        'El salario mediano describe mejor a un asalariado típico: no se mueve por unos pocos sueldos muy altos.',
        'La zona sombreada es la diferencia entre ambos; si crece, los salarios altos se separan del centro.',
      ],
      evidence: [
        { name: me.name, points: pts(me), kind: 'oficial', unit: me.unit },
        { name: md.name, points: pts(md), kind: 'oficial', unit: md.unit },
      ],
      period: last,
    };
  },
};
