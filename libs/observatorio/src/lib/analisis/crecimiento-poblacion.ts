import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, fila, mapa, poblacionMedia, pts, serie } from './comun';
import { aumentoPoblacion } from './poblacion-vivienda';

export const crecimientoPoblacion: AnalysisDefinition<D> = {
  id: 'crecimiento-poblacion',
  title: 'Saldo migratorio y crecimiento natural',
  question: '¿De dónde viene el crecimiento de la población?',
  description: 'Separa el aumento anual de la población en saldo migratorio (llegadas menos salidas) y crecimiento natural (nacimientos menos defunciones).',
  category: 'Inmigración y demografía',
  datasets: ['historico'],
  keywords: ['inmigracion', 'saldo migratorio', 'poblacion', 'natalidad', 'mortalidad', 'crecimiento natural', 'demografia'],
  method:
    'Aumento de población = residentes a 1 de enero del año siguiente − residentes a 1 de enero (Eurostat, demo_gind). Saldo migratorio en personas = tasa de migración neta con ajuste estadístico (por 1.000 habitantes) × población media / 1.000. Crecimiento natural = aumento de población − saldo migratorio (cálculo propio, misma identidad que usa Eurostat).',
  limitations: [
    'El saldo migratorio de Eurostat incluye un ajuste estadístico: recoge también las correcciones de los padrones y censos.',
    'El crecimiento natural se obtiene por diferencia; no es la estadística de nacimientos y defunciones del INE.',
    'No distingue nacionalidad ni migración regular o irregular.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const sm = serie(d, 'saldo-migratorio');
    const pob = serie(d, 'poblacion-residente');
    if (!sm || !pob) return null;
    const media = poblacionMedia(d);
    const tasa = mapa(pts(sm));
    const inc = aumentoPoblacion(d).filter((p) => tasa.has(p.label) && media.has(p.label));
    const mig = inc.map((p) => ({ label: p.label, value: ((tasa.get(p.label) as number) * (media.get(p.label) as number)) / 1000 }));
    const nat = inc.map((p, i) => ({ label: p.label, value: (p.value as number) - mig[i].value }));
    const last = inc.at(-1)?.label;
    if (!last) return null;
    const m = mig.at(-1)?.value ?? 0;
    const n = nat.at(-1)?.value ?? 0;
    const desde = nat.findIndex((p, i) => nat.slice(i).every((q) => q.value < 0));
    const natural =
      n < 0
        ? `la diferencia entre nacimientos y defunciones restó ${formatNumber(-n, 0)}`
        : `la diferencia entre nacimientos y defunciones sumó ${formatNumber(n, 0)}`;
    return {
      headline: { value: formatNumber(m, 0), label: `personas de saldo migratorio en ${last}; ${natural}`, kind: 'calculo' },
      summary:
        `En ${last}, la población aumentó en ${formatNumber(inc.at(-1)?.value ?? 0, 0)} personas: el saldo migratorio sumó ${formatNumber(m, 0)} y ${natural}.` +
        (desde >= 0 ? ` Mueren más personas de las que nacen cada año desde ${nat[desde].label}.` : ''),
      charts: [
        {
          type: 'lineas',
          title: 'Componentes del aumento de población',
          unit: 'Personas al año · cálculo propio con Eurostat',
          includeZero: true,
          digits: 0,
          markers: HITOS,
          series: [
            { name: 'Saldo migratorio', points: mig, kind: 'calculo', unit: 'personas' },
            { name: 'Crecimiento natural', points: nat, kind: 'calculo', unit: 'personas' },
          ],
        },
        {
          type: 'barras-signo',
          title: `Crecimiento natural por año`,
          unit: 'Personas · nacimientos menos defunciones · cálculo propio',
          bars: nat.slice(-10).map((p) => ({ ...p, kind: 'calculo' as const })),
          digits: 0,
        },
      ],
      contrasts: [
        {
          title: 'Indicadores relacionados',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [fila('Saldo migratorio', sm), fila('Hijos por mujer', serie(d, 'fecundidad'), 2), fila('Población a 1 de enero', pob, 0)],
        },
      ],
      notes: [
        'El saldo migratorio es la diferencia entre quienes llegan y quienes se van, de cualquier nacionalidad, incluidos los españoles.',
        'La caída de 2020 coincide con la pandemia; marcar un hecho no implica que explique toda la variación.',
      ],
      evidence: [pob, sm].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: last,
    };
  },
};
