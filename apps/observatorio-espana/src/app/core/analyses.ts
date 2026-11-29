import { AnalysisDefinition, AnalysisSeries, chainIndex, change, commonLabels, compareSentence, indexBase100, lastLabel, only, per100, signedPct, toPoints } from '@ca/analysis';
import { calcularNomina, COTIZACION_GENERAL_2026, IRPF_RETENCIONES_2026, referenciaFuente } from '@ca/calculators';
import type { ObservatorioData } from '@ca/search';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';
import { Serie } from './data';

/**
 * Catálogo inicial de análisis (MVP, docs/OBSERVATORIO-ANALISIS.md §3).
 * Solo se publican los que se pueden calcular con series verificables de `data/`; el resto documenta su dependencia.
 */
type D = ObservatorioData;
const serie = (d: D, id: string): Serie | undefined => (d['all'] as Serie[] | undefined)?.find((s) => s.id === id);
const pts = (s: Serie | undefined) => (s ? toPoints(s.labels, s.values) : []);
const ref = (s: Serie | undefined) => (s ? [{ label: s.sourceLabel, url: s.sourceUrl }] : []);
const n1 = (v: number) => formatNumber(v, 1);

export const ANALYSES: AnalysisDefinition<D>[] = [
  {
    id: 'pib-por-habitante',
    title: 'PIB frente a PIB real por habitante',
    question: '¿Crece la economía igual que la riqueza por persona?',
    description: 'Compara el crecimiento del PIB real total con el del PIB real por habitante, ambos en índice 2000 = 100.',
    category: 'Economía y poder adquisitivo',
    featured: true,
    datasets: ['historico'],
    keywords: ['pib', 'crecimiento', 'riqueza por persona', 'pib per capita', 'economia crece'],
    method: 'El índice del PIB real se obtiene encadenando las tasas de crecimiento en volumen de Eurostat desde 2000. El PIB real por habitante (euros de 2020) se pasa a índice 2000 = 100. Solo se comparan años con dato en ambas series.',
    limitations: [
      'Los años 2024 y 2025 son provisionales en Eurostat y pueden revisarse.',
      'Por construcción, la diferencia entre ambos índices refleja la variación de la población; no indica por sí sola mejor o peor bienestar.',
      'El PIB por habitante es una media: no informa de cómo se reparte la renta.',
    ],
    sources: [
      { label: 'Eurostat · nama_10_gdp (crecimiento real del PIB)', url: 'https://ec.europa.eu/eurostat/databrowser/view/nama_10_gdp/default/table?lang=es' },
      { label: 'Eurostat · nama_10_pc (PIB real por habitante)', url: 'https://ec.europa.eu/eurostat/databrowser/view/nama_10_pc/default/table?lang=es' },
    ],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const pib = chainIndex(pts(serie(d, 'crecimiento-real')), '2000');
      const pc = indexBase100(pts(serie(d, 'pib-real-habitante')), '2000');
      const labels = commonLabels(pib, pc);
      const last = labels.at(-1);
      if (!last) return null;
      const a = change(pib, '2000', last) ?? 0;
      const b = change(pc, '2000', last) ?? 0;
      const series: AnalysisSeries[] = [
        { name: 'PIB real (índice)', points: only(pib, labels), kind: 'calculo', unit: 'Índice 2000 = 100' },
        { name: 'PIB real por habitante (índice)', points: only(pc, labels), kind: 'calculo', unit: 'Índice 2000 = 100' },
      ];
      return {
        headline: { value: signedPct(b), label: `PIB real por habitante entre 2000 y ${last}`, kind: 'calculo' },
        summary: compareSentence('el PIB real', a, 'el PIB real por habitante', b, '2000', last),
        charts: [{ type: 'indice-base-100', title: 'PIB real y PIB real por habitante', unit: 'Índice 2000 = 100 · cálculo propio con datos de Eurostat', series }],
        evidence: [
          { name: 'Crecimiento real del PIB', points: pts(serie(d, 'crecimiento-real')), kind: 'oficial', unit: '% anual' },
          { name: 'PIB real por habitante', points: pts(serie(d, 'pib-real-habitante')), kind: 'oficial', unit: '€ de 2020 por persona' },
        ],
        period: last,
      };
    },
  },
  {
    id: 'cada-100-euros',
    title: 'Distribución de cada 100 euros de gasto público',
    question: '¿A qué se destina cada 100 euros de gasto público?',
    description: 'Reparte el gasto de todas las administraciones públicas por funciones (clasificación COFOG) en el último año con dato.',
    category: 'Fiscalidad y dinero público',
    featured: true,
    datasets: ['cuentas'],
    keywords: ['gasto publico', 'donde van mis impuestos', 'cada 100 euros', 'en que se gasta', 'presupuesto'],
    method: 'Gasto total de las administraciones públicas (sector S13) por función, en millones de euros corrientes (Eurostat gov_10a_exp). Cada función se divide entre el gasto total del mismo año y se multiplica por 100.',
    limitations: [
      'Incluye a todas las administraciones (Estado, comunidades, entidades locales y Seguridad Social).',
      'Las funciones agrupan partidas muy distintas: «Protección social» incluye pensiones, desempleo y otras prestaciones.',
      'El último año puede ser provisional.',
    ],
    sources: [{ label: 'Eurostat · gov_10a_exp (gasto público por funciones)', url: 'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=es' }],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const c = d['cuentas'] as { labels: string[]; series: { id: string; name: string; values: (number | null)[] }[] } | undefined;
      if (!c) return null;
      const total = c.series.find((s) => s.id === 'TOTAL');
      if (!total) return null;
      const year = lastLabel(toPoints(c.labels, total.values));
      if (!year) return null;
      const i = c.labels.indexOf(year);
      const funcs = c.series.filter((s) => /^GF\d{2}$/.test(s.id));
      const bars = per100(funcs.map((s) => ({ label: s.name, value: s.values[i] ?? null })), total.values[i] as number)
        .sort((a, b) => b.value - a.value)
        .map((b) => ({ ...b, kind: 'calculo' as const }));
      const top = bars[0];
      return {
        headline: { value: formatNumber(top.value, 1) + ' €', label: `de cada 100 € de gasto público fueron a ${top.label} en ${year}`, kind: 'calculo' },
        summary: `En ${year}, de cada 100 euros de gasto de las administraciones públicas, ${n1(bars[0].value)} se destinaron a ${bars[0].label}, ${n1(bars[1].value)} a ${bars[1].label} y ${n1(bars[2].value)} a ${bars[2].label}.`,
        charts: [{ type: 'barras', title: `Cada 100 euros de gasto público en ${year}`, unit: `Euros de cada 100 · cálculo propio con Eurostat (${year})`, bars }],
        evidence: funcs.map((s) => ({ name: s.name, points: toPoints(c.labels, s.values), kind: 'oficial', unit: 'millones € corrientes' })),
        period: year,
      };
    },
  },
  {
    id: 'vivienda-renta',
    title: 'Precio de la vivienda frente a la renta de los hogares',
    question: '¿Ha subido la vivienda más que los ingresos de los hogares?',
    description: 'Compara el índice de precios de la vivienda con la renta neta media por hogar, ambos en índice 2015 = 100, y el número de años de renta necesarios para comprar una vivienda tipo.',
    category: 'Vivienda',
    featured: true,
    datasets: ['historico', 'vivienda'],
    keywords: ['vivienda', 'precio de la vivienda', 'comprar una casa', 'años de renta', 'salarios y vivienda', 'acceso a la vivienda'],
    method: 'El índice de precios de la vivienda de Eurostat (2015 = 100) se compara con la renta neta media anual por hogar de la Encuesta de Condiciones de Vida del INE, pasada a índice 2015 = 100. Ambas en euros corrientes. La cifra destacada procede del Banco de España.',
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
        headline: { value: vAnos === null ? 'Sin dato' : formatNumber(vAnos, 1) + ' años', label: `de renta bruta del hogar para comprar una vivienda tipo (${lastAnos})`, kind: 'oficial' },
        summary: compareSentence('el precio de la vivienda', change(precio, '2015', last) ?? 0, 'la renta neta media por hogar', change(renta, '2015', last) ?? 0, '2015', last),
        charts: [
          {
            type: 'indice-base-100', title: 'Precio de la vivienda y renta de los hogares', unit: 'Índice 2015 = 100 · euros corrientes',
            series: [
              { name: 'Precio de la vivienda', points: only(precio, labels), kind: 'oficial', unit: 'Índice 2015 = 100' },
              { name: 'Renta neta media por hogar (índice)', points: only(renta, labels), kind: 'calculo', unit: 'Índice 2015 = 100' },
            ],
          },
          { type: 'lineas', title: 'Años de renta bruta para comprar una vivienda tipo', unit: 'Años de renta · Banco de España', series: [{ name: 'Años de renta', points: pts(anos), kind: 'oficial', unit: 'años' }] },
        ],
        evidence: [
          { name: 'Precios de compraventa de vivienda', points: pts(serie(d, 'precio-vivienda')), kind: 'oficial', unit: 'índice 2015 = 100' },
          { name: 'Renta neta media por hogar', points: pts(serie(d, 'ecv-renta-hogar')), kind: 'oficial', unit: '€/año' },
        ],
        period: last,
      };
    },
  },
  {
    id: 'cotizaciones-pensiones',
    title: 'Cotizaciones frente a gasto en pensiones',
    question: '¿Cubren las cotizaciones el gasto en pensiones contributivas?',
    description: 'Compara los ingresos por cotizaciones sociales con el gasto en pensiones contributivas de la Seguridad Social.',
    category: 'Pensiones',
    featured: true,
    datasets: ['vivienda'],
    keywords: ['pensiones', 'cotizaciones', 'pagar las pensiones', 'seguridad social', 'deficit pensiones'],
    method: 'Cociente anual: 100 × derechos reconocidos por todas las cotizaciones / gasto en pensiones contributivas con complementos a mínimos.',
    limitations: [
      'La recopilación procede de una fuente secundaria («Todo lo que pagas») a partir de datos de la Seguridad Social; está pendiente de sustituirse por las liquidaciones oficiales.',
      'Las cotizaciones incluyen las destinadas a otras prestaciones (incapacidad temporal, desempleo…) y, desde 2023, el MEI.',
      'Excluye Clases Pasivas y pensiones no contributivas. El saldo del sistema incluye además transferencias del Estado.',
    ],
    sources: [],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const cot = serie(d, 'ss-cotizaciones');
      const pen = serie(d, 'ss-contributivas');
      const cob = serie(d, 'ss-cobertura');
      if (!cot || !pen || !cob) return null;
      const last = lastLabel(pts(cob)) ?? '';
      const v = cob.values[cob.labels.indexOf(last)] ?? null;
      return {
        headline: { value: v === null ? 'Sin dato' : formatPct(v, 1), label: `del gasto en pensiones contributivas equivale a lo ingresado por cotizaciones (${last})`, kind: 'calculo' },
        summary: `En ${last}, los ingresos por cotizaciones equivalieron al ${v === null ? '—' : formatPct(v, 1)} del gasto en pensiones contributivas. La comparación incluye cotizaciones destinadas a otras prestaciones.`,
        charts: [
          {
            type: 'lineas', title: 'Ingresos por cotizaciones y gasto en pensiones contributivas', unit: 'Millones de euros corrientes', includeZero: true, digits: 0,
            series: [
              { name: 'Cotizaciones', points: pts(cot), kind: 'oficial', unit: 'millones €' },
              { name: 'Pensiones contributivas', points: pts(pen), kind: 'oficial', unit: 'millones €' },
            ],
          },
        ],
        evidence: [{ name: 'Cotizaciones respecto del gasto en pensiones', points: pts(cob), kind: 'calculo', unit: '%' }],
        period: last,
      };
    },
  },
  {
    id: 'sanidad-resultados',
    title: 'Gasto sanitario frente a resultados asistenciales',
    question: '¿Cómo evolucionan el gasto sanitario y las necesidades médicas sin cubrir?',
    description: 'Muestra juntos el gasto público en salud y el porcentaje de población que no recibe atención médica por la lista de espera o por coste o distancia.',
    category: 'Servicios públicos y bienestar',
    featured: true,
    datasets: ['historico'],
    keywords: ['sanidad', 'listas de espera', 'gasto sanitario', 'cita medica', 'medicos'],
    method: 'Series de Eurostat sin transformar, en gráficas separadas porque sus unidades son distintas.',
    limitations: [
      'Ver dos series juntas no demuestra que una cause la otra: intervienen el envejecimiento, la organización y la financiación de cada comunidad.',
      'La necesidad no cubierta es una respuesta declarada en una encuesta, no un registro de listas de espera.',
      'El último año del gasto puede ser provisional.',
    ],
    sources: [],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const g = serie(d, 'gasto-sanidad');
      const e = serie(d, 'espera-medica');
      const c = serie(d, 'consulta-no-atendida');
      if (!g || !e) return null;
      const lg = lastLabel(pts(g)) ?? '';
      const le = lastLabel(pts(e)) ?? '';
      const vg = g.values[g.labels.indexOf(lg)];
      const ve = e.values[e.labels.indexOf(le)];
      return {
        headline: { value: formatPct(ve, 1), label: `de la población de 16 años o más declaró necesidad médica sin cubrir por lista de espera (${le})`, kind: 'oficial' },
        summary: `El gasto público en salud fue del ${formatPct(vg, 1)} del PIB en ${lg}. En ${le}, el ${formatPct(ve, 1)} de la población declaró una necesidad de atención médica no cubierta por la lista de espera.`,
        charts: [
          { type: 'lineas', title: 'Gasto público en salud', unit: '% del PIB', series: [{ name: 'Gasto público en salud', points: pts(g), kind: 'oficial', unit: '% del PIB' }] },
          {
            type: 'lineas', title: 'Necesidad de atención médica sin cubrir', unit: '% de la población de 16 años o más', includeZero: true,
            series: [
              { name: 'Por lista de espera', points: pts(e), kind: 'oficial', unit: '%' },
              ...(c ? [{ name: 'Por coste, distancia o espera', points: pts(c), kind: 'oficial' as const, unit: '%' }] : []),
            ],
          },
        ],
        evidence: [],
        period: le,
      };
    },
  },
  {
    id: 'bruto-neto',
    title: 'Salario bruto frente a salario neto',
    question: '¿Qué parte del salario bruto llega al bolsillo?',
    description: 'Simula, con los parámetros de 2026, cuánto queda neto de distintos salarios brutos después de cotizaciones y retención de IRPF.',
    category: 'Economía y poder adquisitivo',
    featured: false,
    datasets: [],
    keywords: ['bruto', 'neto', 'nomina', 'irpf', 'cotizaciones', 'cuanto me quitan'],
    method: 'Cálculo con @ca/calculators: cotización del trabajador (Orden PJC/297/2026) y algoritmo de retención de la AEAT de 2026, para una persona sin hijos, nacida en 1990, con contrato indefinido y 14 pagas.',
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
      const r = brutos.map((b) => calcularNomina({ brutoAnual: b, pagas: 14, duracion: 'indefinido', anioNacimiento: 1990, situacionFamiliar: 3 }));
      const label = (b: number) => formatNumber(b / 1000, 0) + ' mil €';
      const pct = (f: (x: (typeof r)[number]) => number) => r.map((x, i) => ({ label: label(brutos[i]), value: (f(x) / x.brutoAnual) * 100 }));
      const r30 = r[3];
      return {
        headline: { value: formatPct((r30.netoAnual / r30.brutoAnual) * 100, 1), label: `del bruto llega neto con un salario de ${formatEur(30000, 0)} (2026)`, kind: 'simulacion' },
        summary: `Con ${formatEur(30000, 0)} brutos al año, la simulación deja ${formatEur(r30.netoAnual, 0)} netos: ${formatEur(r30.cotizacionAnual, 0)} van a cotizaciones y ${formatEur(r30.retencion.importe, 0)} a retención de IRPF.`,
        charts: [
          {
            type: 'lineas', title: 'Reparto del salario bruto según su cuantía (2026)', unit: '% del salario bruto anual · simulación', includeZero: true,
            series: [
              { name: 'Neto', points: pct((x) => x.netoAnual), kind: 'simulacion', unit: '%' },
              { name: 'Retención de IRPF', points: pct((x) => x.retencion.importe), kind: 'simulacion', unit: '%' },
              { name: 'Cotizaciones del trabajador', points: pct((x) => x.cotizacionAnual), kind: 'simulacion', unit: '%' },
            ],
          },
        ],
        evidence: [],
        period: '2026',
      };
    },
  },
  {
    id: 'salarios-inflacion', title: 'Salarios frente a inflación', question: '¿Han subido los salarios más que los precios?',
    description: 'Comparará el salario medio y mediano en euros constantes con la inflación.', category: 'Economía y poder adquisitivo', datasets: [],
    keywords: ['salarios', 'inflacion', 'sueldo real', 'poder adquisitivo'], method: '', limitations: [], sources: [], updated: '2026-11-27',
    status: 'pendiente', dependency: 'Serie oficial de salarios (INE, Encuesta Trimestral de Coste Laboral o Encuesta de Estructura Salarial).',
  },
  {
    id: 'hogares-viviendas', title: 'Nuevos hogares frente a viviendas terminadas', question: '¿Se construyen tantas viviendas como hogares se forman?',
    description: 'Comparará la creación neta de hogares con las viviendas terminadas.', category: 'Vivienda', datasets: [],
    keywords: ['hogares', 'viviendas terminadas', 'construccion', 'deficit de vivienda'], method: '', limitations: [], sources: [], updated: '2026-11-27',
    status: 'pendiente', dependency: 'Número de hogares (INE, Encuesta Continua de Hogares). Las viviendas terminadas ya están disponibles.',
  },
  {
    id: 'ocupacion-horas', title: 'Ocupación frente a horas trabajadas', question: '¿Trabaja más gente o se trabajan más horas?',
    description: 'Comparará el número de ocupados con las horas efectivas trabajadas.', category: 'Empleo', datasets: [],
    keywords: ['empleo', 'ocupados', 'horas trabajadas', 'afiliados'], method: '', limitations: [], sources: [], updated: '2026-11-27',
    status: 'pendiente', dependency: 'Ocupados y horas efectivas (INE, EPA o Contabilidad Nacional Trimestral).',
  },
  {
    id: 'pensiones-salarios', title: 'Pensiones frente a salarios', question: '¿Cómo se compara la pensión media con el salario medio?',
    description: 'Comparará la pensión media con el salario medio y mediano.', category: 'Pensiones', datasets: [],
    keywords: ['pension media', 'salario medio', 'jubilados', 'pensiones y salarios'], method: '', limitations: [], sources: [], updated: '2026-11-27',
    status: 'pendiente', dependency: 'Pensión media (Seguridad Social, estadística mensual de pensiones) y salario medio y mediano (INE).',
  },
];

/** Fuentes de un análisis: las declaradas o, si no hay, las de las series que usa. */
export function sourcesFor(a: AnalysisDefinition<D>, d: D): { label: string; url: string }[] {
  if (a.sources.length) return a.sources;
  const ids: Record<string, string[]> = {
    'vivienda-renta': ['precio-vivienda', 'ecv-renta-hogar', 'bde-anos-renta'],
    'cotizaciones-pensiones': ['ss-cotizaciones', 'ss-contributivas'],
    'sanidad-resultados': ['gasto-sanidad', 'espera-medica', 'consulta-no-atendida'],
  };
  const seen = new Set<string>();
  return (ids[a.id] ?? []).flatMap((id) => ref(serie(d, id))).filter((s) => !seen.has(s.url) && !!seen.add(s.url));
}
