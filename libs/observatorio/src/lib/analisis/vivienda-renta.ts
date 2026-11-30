import { AnalysisDefinition, change, commonLabels, compareSentence, indexBase100, lastLabel, only } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { D, fila, pts, serie } from './comun';

export const viviendaRenta: AnalysisDefinition<D> = {
  id: 'vivienda-renta',
  title: 'Precio de la vivienda frente a la renta de los hogares',
  question: '¿Ha subido la vivienda más que los ingresos de los hogares?',
  description:
    'Compara el índice de precios de la vivienda con la renta neta media por hogar, ambos en índice 2015 = 100, y el número de años de renta necesarios para comprar una vivienda tipo.',
  category: 'Vivienda',
  featured: true,
  datasets: ['historico', 'vivienda'],
  keywords: ['vivienda', 'precio de la vivienda', 'comprar una casa', 'años de renta', 'salarios y vivienda', 'acceso a la vivienda'],
  method:
    'El índice de precios de la vivienda de Eurostat (2015 = 100) se compara con la renta neta media anual por hogar de la Encuesta de Condiciones de Vida del INE, pasada a índice 2015 = 100. Ambas en euros corrientes. La cifra destacada procede del Banco de España.',
  limitations: [
    'No hay todavía una serie salarial oficial en el proyecto: se usa la renta neta por hogar, que incluye todas las fuentes de ingresos y depende del tamaño del hogar.',
    'En la ECV, la etiqueta es el año en que se perciben los ingresos; la encuesta se realiza al año siguiente.',
    'Los precios son medias nacionales; las diferencias entre territorios son grandes.',
  ],
  sources: [],
  updated: '2026-11-27',
  status: 'publicado',
  compute: (d) => {
    const precio = indexBase100(pts(serie(d, 'precio-vivienda')), '2015');
    const renta = indexBase100(pts(serie(d, 'ecv-renta-hogar')), '2015');
    const labels = commonLabels(precio, renta);
    const last = labels.at(-1);
    const anos = serie(d, 'bde-anos-renta');
    if (!last || !anos) return null;
    const lastAnos = lastLabel(pts(anos)) ?? '';
    const vAnos = anos.values[anos.labels.indexOf(lastAnos)] ?? null;
    return {
      headline: {
        value: vAnos === null ? 'Sin dato' : formatNumber(vAnos, 1) + ' años',
        label: `de renta bruta del hogar para comprar una vivienda tipo (${lastAnos})`,
        kind: 'oficial',
      },
      summary: compareSentence(
        'el precio de la vivienda',
        change(precio, '2015', last) ?? 0,
        'la renta neta media por hogar',
        change(renta, '2015', last) ?? 0,
        '2015',
        last,
      ),
      charts: [
        {
          type: 'indice-base-100',
          title: 'Precio de la vivienda y renta de los hogares',
          unit: 'Índice 2015 = 100 · euros corrientes',
          series: [
            {
              name: 'Precio de la vivienda',
              points: only(precio, labels),
              kind: 'oficial',
              unit: 'Índice 2015 = 100',
            },
            {
              name: 'Renta neta media por hogar (índice)',
              points: only(renta, labels),
              kind: 'calculo',
              unit: 'Índice 2015 = 100',
            },
          ],
          gap: true,
        },
        {
          type: 'lineas',
          title: 'Años de renta bruta para comprar una vivienda tipo',
          unit: 'Años de renta · Banco de España',
          series: [
            {
              name: 'Años de renta',
              points: pts(anos),
              kind: 'oficial',
              unit: 'años',
            },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Otras mediciones del acceso a la vivienda',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Años de renta bruta para comprar una vivienda tipo', anos),
            fila('Cuota teórica del primer año sobre la renta del hogar', serie(d, 'bde-esfuerzo'), 0),
            fila('Variación anual del precio de compra (INE)', serie(d, 'ipv-nacional')),
            fila('Inquilinos a precio de mercado con sobrecarga por el coste de la vivienda', serie(d, 'sobrecarga-alquiler-mercado')),
          ],
          note: 'Banco de España, INE y Eurostat miden cosas distintas (precio, esfuerzo financiero, sobrecarga). Coinciden en la dirección, no en la cifra.',
        },
      ],
      notes: [
        'La zona sombreada es la brecha acumulada entre precio y renta desde 2015.',
        'Ambas series están en euros corrientes: la comparación no necesita descontar la inflación porque afecta a las dos.',
        'La renta es por hogar, no por persona ni por salario: si los hogares son más pequeños, la renta por hogar crece menos.',
      ],
      evidence: [
        {
          name: 'Precios de compraventa de vivienda',
          points: pts(serie(d, 'precio-vivienda')),
          kind: 'oficial',
          unit: 'índice 2015 = 100',
        },
        {
          name: 'Renta neta media por hogar',
          points: pts(serie(d, 'ecv-renta-hogar')),
          kind: 'oficial',
          unit: '€/año',
        },
      ],
      period: last,
    };
  },
};
