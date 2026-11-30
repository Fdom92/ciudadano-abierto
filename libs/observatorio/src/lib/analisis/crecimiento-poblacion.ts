import { AnalysisDefinition } from '@ca/analysis';
import { formatNumber } from '@ca/utilities';
import { HITOS } from '../editorial';
import { D, fila, mapa, pts, serie } from './comun';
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
    'Crecimiento natural = nacimientos − defunciones del año (Eurostat demo_gind). Aumento de población = residentes a 1 de enero del año siguiente − residentes a 1 de enero. Saldo migratorio = aumento de población − crecimiento natural (cálculo propio; es la misma identidad con la que Eurostat calcula la migración neta con ajuste estadístico). Llegadas y salidas: estadísticas de migración de Eurostat (migr_imm1ctz y migr_emi1ctz).',
  limitations: [
    'El saldo obtenido por diferencia incluye un ajuste estadístico: recoge también las correcciones de los padrones y censos.',
    'Llegadas y salidas se publican con un año más de retraso que la población.',
    'No distingue nacionalidad ni migración regular o irregular.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const sm = serie(d, 'saldo-migratorio');
    const pob = serie(d, 'poblacion-residente');
    const nac = serie(d, 'nacimientos');
    const def = serie(d, 'defunciones');
    const imm = serie(d, 'inmigracion');
    const emi = serie(d, 'emigracion');
    if (!sm || !pob || !nac || !def) return null;
    const mn = mapa(pts(nac));
    const md = mapa(pts(def));
    const inc = aumentoPoblacion(d).filter((p) => mn.has(p.label) && md.has(p.label));
    const nat = inc.map((p) => ({ label: p.label, value: (mn.get(p.label) as number) - (md.get(p.label) as number) }));
    const mig = inc.map((p, i) => ({ label: p.label, value: (p.value as number) - nat[i].value }));
    const last = inc.at(-1)?.label;
    if (!last) return null;
    const m = mig.at(-1)?.value ?? 0;
    const n = nat.at(-1)?.value ?? 0;
    const desde = nat.findIndex((p, i) => nat.slice(i).every((q) => q.value < 0));
    const natural =
      n < 0 ? `nacieron ${formatNumber(-n, 0)} personas menos de las que murieron` : `nacieron ${formatNumber(n, 0)} personas más de las que murieron`;
    return {
      headline: { value: formatNumber(m, 0), label: `personas de saldo migratorio en ${last}; además, ${natural}`, kind: 'calculo' },
      summary:
        `En ${last}, la población aumentó en ${formatNumber(inc.at(-1)?.value ?? 0, 0)} personas: el saldo migratorio sumó ${formatNumber(m, 0)} y ${natural} ` +
        `(${formatNumber(mn.get(last) as number, 0)} nacimientos y ${formatNumber(md.get(last) as number, 0)} defunciones).` +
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
          type: 'lineas',
          title: 'Nacimientos y defunciones',
          unit: 'Personas al año · Eurostat',
          digits: 0,
          series: [
            { name: 'Nacimientos', points: pts(nac), kind: 'oficial', unit: 'personas' },
            { name: 'Defunciones', points: pts(def), kind: 'oficial', unit: 'personas' },
          ],
        },
        ...(imm && emi
          ? [
              {
                type: 'lineas' as const,
                title: 'Llegadas y salidas de residentes',
                unit: 'Personas al año, de cualquier nacionalidad · Eurostat',
                includeZero: true,
                digits: 0,
                markers: HITOS,
                series: [
                  { name: 'Llegadas (inmigración)', points: pts(imm), kind: 'oficial' as const, unit: 'personas' },
                  { name: 'Salidas (emigración)', points: pts(emi), kind: 'oficial' as const, unit: 'personas' },
                ],
              },
            ]
          : []),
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
      evidence: [pob, nac, def, sm, ...(imm ? [imm] : []), ...(emi ? [emi] : [])].map((x) => ({
        name: x.name,
        points: pts(x),
        kind: 'oficial' as const,
        unit: x.unit,
      })),
      period: last,
    };
  },
};
