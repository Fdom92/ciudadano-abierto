import { AnalysisDefinition, AnalysisSeries, chainIndex, change, commonLabels, compareSentence, indexBase100, lastLabel, only, per100, signedPct, toPoints } from '@ca/analysis';
import { calcularNomina, COTIZACION_GENERAL_2026, IRPF_RETENCIONES_2026, referenciaFuente } from '@ca/calculators';
import type { ObservatorioData } from '@ca/search';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';
import { Serie } from './data';
import { HITOS, OCDE, PENSIONES_LARGO_PLAZO, RECAUDACION } from './editorial';

/**
 * Catálogo inicial de análisis (MVP, docs/OBSERVATORIO-ANALISIS.md §3).
 * Solo se publican los que se pueden calcular con series verificables de `data/`; el resto documenta su dependencia.
 */
type D = ObservatorioData;
const serie = (d: D, id: string): Serie | undefined => (d['all'] as Serie[] | undefined)?.find((s) => s.id === id);
const pts = (s: Serie | undefined) => (s ? toPoints(s.labels, s.values) : []);
const ref = (s: Serie | undefined) => (s ? [{ label: s.sourceLabel, url: s.sourceUrl }] : []);
const n1 = (v: number) => formatNumber(v, 1);
/** Último valor con dato de una serie (España o UE-27) con su periodo. */
function ultimo(s: Serie | undefined, ue = false): { label: string; value: number } | null {
  if (!s) return null;
  const vals = ue ? (s.euValues ?? []) : s.values;
  for (let i = s.labels.length - 1; i >= 0; i--) {
    const v = vals[i];
    if (typeof v === 'number' && Number.isFinite(v)) return { label: s.labels[i], value: v };
  }
  return null;
}
const fila = (label: string, s: Serie | undefined, digits = 1) => {
  const es = ultimo(s);
  const ue = ultimo(s, true);
  return {
    label,
    values: [es ? formatNumber(es.value, digits) + ' (' + es.label + ')' : 'Sin dato', ue ? formatNumber(ue.value, digits) + ' (' + ue.label + ')' : '—', s?.unit ?? ''],
    source: s ? { label: s.sourceLabel, url: s.sourceUrl } : undefined,
  };
};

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
        charts: [{ type: 'indice-base-100', title: 'PIB real y PIB real por habitante', unit: 'Índice 2000 = 100 · cálculo propio con datos de Eurostat', series, gap: true, markers: HITOS }],
        contrasts: [
          {
            title: 'España frente a la UE-27',
            columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
            rows: [fila('Crecimiento real del PIB', serie(d, 'crecimiento-real')), fila('PIB real por habitante', serie(d, 'pib-real-habitante'), 0)],
            note: 'Misma fuente y definición (Eurostat) para ambos territorios.',
          },
        ],
        notes: [
          'La zona sombreada es la distancia entre el crecimiento de la economía y el de la riqueza media por persona: se ensancha cuando la población crece.',
          'Las caídas de 2009 y 2020 coinciden con la crisis financiera y la pandemia; marcar un hecho no implica que explique toda la variación.',
        ],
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
        charts: [{ type: 'barras', title: `Cada 100 euros de gasto público en ${year}`, unit: `Euros de cada 100 · cálculo propio con Eurostat (${year})`, bars, suffix: ' €' }],
        contrasts: [
          {
            title: 'De dónde sale el dinero: recaudación tributaria de la AEAT',
            columns: ['Impuesto', '2024', '2025', 'Variación'],
            rows: RECAUDACION.rows.map(([n, a, b]) => ({
              label: n,
              values: [formatNumber(a, 0) + ' M€', formatNumber(b, 0) + ' M€', signedPct((b / a - 1) * 100)],
              source: { label: 'AEAT · informe de recaudación, cuadro 1.2', url: RECAUDACION.source },
            })),
            note: RECAUDACION.note,
          },
        ],
        notes: [
          'El gasto de Eurostat incluye a todas las administraciones; la recaudación de la AEAT es solo una parte de los ingresos (faltan cotizaciones y tributos autonómicos y locales). No deben restarse entre sí.',
          'Una partida mayor no significa por sí sola un servicio mejor o peor: depende de la población atendida y de los precios.',
        ],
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
            gap: true,
          },
          { type: 'lineas', title: 'Años de renta bruta para comprar una vivienda tipo', unit: 'Años de renta · Banco de España', series: [{ name: 'Años de renta', points: pts(anos), kind: 'oficial', unit: 'años' }] },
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
        contrasts: [
          {
            title: 'Qué dicen otras instituciones',
            columns: ['Fuente', 'Medida', 'Valor', 'Tipo'],
            rows: [
              { label: 'Esta web', values: ['Cotizaciones / pensiones contributivas', v === null ? '—' : formatPct(v, 1) + ' (' + last + ')', 'Cálculo propio'], source: { label: cot.sourceLabel, url: cot.sourceUrl } },
              { label: 'FEDEA', values: ['Cotizaciones / todo el gasto contributivo', 'Menos de 3/4', 'Estimación'], source: { label: 'FEDEA, noviembre de 2026', url: PENSIONES_LARGO_PLAZO.fedea } },
              { label: 'AIReF', values: ['Gasto bruto en pensiones', PENSIONES_LARGO_PLAZO.gasto2025 + ' % del PIB (2025)', 'Dato'], source: { label: 'AIReF, mayo de 2026', url: PENSIONES_LARGO_PLAZO.airef } },
              { label: 'AIReF', values: ['Gasto bruto en pensiones', formatNumber(PENSIONES_LARGO_PLAZO.gasto2050, 1) + ' % del PIB (2050)', 'Proyección'], source: { label: 'AIReF, mayo de 2026', url: PENSIONES_LARGO_PLAZO.airef } },
            ],
            note: 'Las cifras no se contradicen: cada una divide magnitudes distintas. La proyección de AIReF depende de sus supuestos.',
          },
        ],
        notes: [PENSIONES_LARGO_PLAZO.fedeaTexto, 'El sistema recibe además transferencias del Estado; que las cotizaciones no cubran todo el gasto no implica impago de pensiones.'],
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
          { type: 'lineas', title: 'Gasto público en salud', unit: '% del PIB', markers: HITOS, series: [{ name: 'España', points: pts(g), kind: 'oficial', unit: '% del PIB' }, { name: 'UE-27', points: toPoints(g.labels, g.euValues ?? []), kind: 'oficial', unit: '% del PIB' }] },
          {
            type: 'lineas', title: 'Necesidad de atención médica sin cubrir', unit: '% de la población de 16 años o más', includeZero: true,
            series: [
              { name: 'Por lista de espera', points: pts(e), kind: 'oficial', unit: '%' },
              ...(c ? [{ name: 'Por coste, distancia o espera', points: pts(c), kind: 'oficial' as const, unit: '%' }] : []),
            ],
          },
        ],
        contrasts: [
          {
            title: OCDE['Sanidad'].title + ' · España frente a la OCDE',
            columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
            rows: OCDE['Sanidad'].rows.map(([l, es, oc, u]) => ({ label: l, values: [formatNumber(es, 1), formatNumber(oc, 1), u], source: { label: OCDE['Sanidad'].date, url: OCDE['Sanidad'].source } })),
            note: OCDE['Sanidad'].note,
          },
        ],
        notes: [
          'España gasta menos por persona que la media de la OCDE y declara menos necesidades sin atender. Comparar gasto y resultados entre países no permite concluir qué causa qué.',
          'La espera para una consulta concreta depende de cada comunidad autónoma; esta encuesta es una media nacional.',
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
        contrasts: [
          {
            title: 'Otra forma de medirlo: la cuña fiscal de la OCDE',
            columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
            rows: OCDE['Fiscalidad'].rows.map(([l, es, oc, u]) => ({ label: l, values: [formatNumber(es, 1), formatNumber(oc, 1), u], source: { label: OCDE['Fiscalidad'].date, url: OCDE['Fiscalidad'].source } })),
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
  },
  {
    id: 'salarios-inflacion',
    title: 'Salarios frente a inflación',
    question: '¿Han subido los salarios más que los precios?',
    description: 'Compara la subida del salario mediano bruto con la de los precios (IPCA), ambas en índice 2020 = 100, y el salario mediano en euros constantes.',
    category: 'Economía y poder adquisitivo',
    featured: true,
    datasets: ['historico', 'calidad'],
    keywords: ['salarios', 'inflacion', 'sueldo real', 'poder adquisitivo', 'cobro mas', 'precios'],
    method: 'Salario mediano y medio mensual bruto del empleo principal (INE, EPA). El nivel de precios se obtiene encadenando la inflación media anual armonizada de Eurostat desde 2020. El salario en euros de 2025 es la serie publicada en el proyecto (salario × inflación acumulada hasta 2025).',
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
        return { label, values: [a ? formatNumber(a.value as number, d0) + ' (' + a.label + ')' : '—', b ? formatNumber(b.value, d0) + ' (' + b.label + ')' : '—', s?.unit ?? ''], source: s ? { label: s.sourceLabel, url: s.sourceUrl } : undefined };
      };
      return {
        headline: { value: signedPct(cReal), label: `salario mediano descontada la inflación entre 2020 y ${last}`, kind: 'calculo' },
        summary: compareSentence('el salario mediano bruto', change(sal, '2020', last) ?? 0, 'los precios', change(precios, '2020', last) ?? 0, '2020', last),
        charts: [
          {
            type: 'indice-base-100', title: 'Salario mediano y precios', unit: 'Índice 2020 = 100 · cálculo propio con INE y Eurostat', gap: true,
            series: [
              { name: 'Salario mediano bruto', points: only(sal, labels), kind: 'calculo', unit: 'Índice 2020 = 100' },
              { name: 'Precios (IPCA)', points: only(precios, labels), kind: 'calculo', unit: 'Índice 2020 = 100' },
            ],
          },
          { type: 'lineas', title: 'Salario mediano en euros de 2025', unit: 'Euros brutos al mes, a precios de 2025', series: [{ name: 'Salario mediano real', points: pts(real), kind: 'calculo', unit: '€ de 2025' }] },
        ],
        contrasts: [
          {
            title: 'Salario medio, mediano y mínimo',
            columns: ['Indicador', 'Primer dato', 'Último dato', 'Unidad'],
            rows: [fila2('Salario mediano mensual', med), fila2('Salario medio mensual', serie(d, 'sueldo-medio')), fila2('Salario mediano en euros de 2025', real), fila2('SMI bruto anual a jornada completa', serie(d, 'smi-anual'))],
            note: 'El salario medio es mayor que el mediano porque los sueldos más altos elevan la media. La mediana divide a los asalariados en dos mitades.',
          },
        ],
        notes: [
          'La zona sombreada es la distancia entre salarios y precios: cuando la línea del salario va por debajo, el sueldo compra menos que en 2020.',
          'La mitad de los asalariados cobra menos que el salario mediano: refleja mejor el sueldo típico que la media.',
          'Que el salario real suba o baje no se debe atribuir por sí solo a una medida concreta: influyen convenios, composición del empleo y precios internacionales.',
        ],
        evidence: [
          { name: 'Salario mediano mensual', points: pts(med), kind: 'oficial', unit: med.unit },
          { name: 'Inflación armonizada', points: pts(serie(d, 'inflacion-armonizada')), kind: 'oficial', unit: '% anual' },
        ],
        period: last,
      };
    },
  },
  {
    id: 'paro-europa',
    title: 'Paro en España frente a la UE',
    question: '¿Cuánta gente busca trabajo y no lo encuentra?',
    description: 'Compara la tasa de paro y la de paro juvenil de España con la media de la UE-27, con la misma definición de Eurostat.',
    category: 'Empleo',
    featured: true,
    datasets: ['historico', 'calidad'],
    keywords: ['paro', 'desempleo', 'sin trabajo', 'paro juvenil', 'parados'],
    method: 'Tasas de paro anuales de Eurostat (une_rt_a) para España y la UE-27, misma definición de la OIT. La cifra destacada es la tasa de paro de la EPA del último trimestre publicado (INE).',
    limitations: [
      'La tasa de paro de la EPA es una encuesta; el paro registrado del SEPE cuenta inscripciones y da cifras distintas.',
      'La tasa trimestral no está desestacionalizada: compara el mismo trimestre de cada año.',
      'Las tasas de paro juvenil se calculan sobre los jóvenes activos, no sobre todos los jóvenes.',
    ],
    sources: [],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const pa = serie(d, 'paro-anual');
      const pj = serie(d, 'paro-joven');
      const pt = ultimo(serie(d, 'paro-trimestral'));
      const es = ultimo(pa);
      const ue = ultimo(pa, true);
      if (!pa || !es || !ue) return null;
      const doble = (s: Serie) => [
        { name: 'España', points: pts(s), kind: 'oficial' as const, unit: s.unit },
        { name: 'UE-27', points: toPoints(s.labels, s.euValues ?? []), kind: 'oficial' as const, unit: s.unit },
      ];
      return {
        headline: pt ? { value: formatPct(pt.value, 2), label: `de la población activa está en paro según la EPA (${pt.label})`, kind: 'oficial' } : { value: formatPct(es.value, 1), label: `tasa de paro (${es.label})`, kind: 'oficial' },
        summary: `En ${es.label}, la tasa de paro anual fue del ${formatPct(es.value, 1)} en España y del ${formatPct(ue.value, 1)} en la UE-27.` + (pj ? ` Entre los menores de 25 años activos, ${formatPct(ultimo(pj)?.value ?? NaN, 1)} frente a ${formatPct(ultimo(pj, true)?.value ?? NaN, 1)}.` : ''),
        charts: [
          { type: 'lineas', title: 'Tasa de paro: España y UE-27', unit: '% de la población activa · Eurostat', series: doble(pa), gap: true, markers: HITOS, includeZero: true },
          ...(pj ? [{ type: 'lineas' as const, title: 'Paro juvenil (menores de 25 años): España y UE-27', unit: '% de los jóvenes activos · Eurostat', series: doble(pj), gap: true, includeZero: true }] : []),
        ],
        contrasts: [
          {
            title: 'El paro medido de distintas formas',
            columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
            rows: [fila('Tasa de paro trimestral (EPA)', serie(d, 'paro-trimestral'), 2), fila('Tasa de paro anual (Eurostat)', pa), fila('Paro juvenil', pj), fila('Paro de larga duración', serie(d, 'paro-larga-duracion'))],
            note: 'La EPA (INE) y Eurostat usan la misma definición; la diferencia entre la cifra trimestral y la anual se debe al periodo. El paro registrado del SEPE es otra medida y está en «Tu territorio».',
          },
        ],
        notes: [
          'La zona sombreada es la diferencia entre la tasa de España y la media europea.',
          'Una tasa de paro más baja puede deberse a más empleo o a menos personas buscando trabajo: conviene mirarla junto a la ocupación.',
        ],
        evidence: [],
        period: es.label,
      };
    },
  },
  {
    id: 'educacion-europa',
    title: 'Educación en España frente a Europa y la OCDE',
    question: '¿Cuántos jóvenes dejan los estudios antes de tiempo?',
    description: 'Compara el abandono educativo temprano de España con la UE-27 y la formación de la población con la media de la OCDE.',
    category: 'Servicios públicos y bienestar',
    featured: true,
    datasets: ['historico'],
    keywords: ['educacion', 'abandono escolar', 'estudios', 'universidad', 'fracaso escolar'],
    method: 'Abandono educativo temprano (Eurostat, edat_lfse_14): jóvenes de 18 a 24 años que no han terminado la segunda etapa de secundaria y no siguen formándose. Comparativa con la OCDE de Panorama de la educación 2026.',
    limitations: [
      'Reducir el abandono no equivale a igualar el nivel de aprendizaje.',
      'Las cohortes y definiciones de Eurostat y la OCDE son distintas: no se restan entre sí.',
    ],
    sources: [],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const ab = serie(d, 'abandono-educativo');
      const es = ultimo(ab);
      const ue = ultimo(ab, true);
      if (!ab || !es) return null;
      const ini = pts(ab).find((p) => p.value !== null);
      const o = OCDE['Educación'];
      return {
        headline: { value: formatPct(es.value, 1), label: `de los jóvenes de 18 a 24 años dejó los estudios sin terminar la secundaria postobligatoria (${es.label})`, kind: 'oficial' },
        summary: `El abandono educativo temprano pasó del ${formatPct(ini?.value ?? NaN, 1)} en ${ini?.label} al ${formatPct(es.value, 1)} en ${es.label}` + (ue ? `; la media de la UE-27 es del ${formatPct(ue.value, 1)}.` : '.'),
        charts: [
          {
            type: 'lineas', title: 'Abandono educativo temprano: España y UE-27', unit: '% de los jóvenes de 18 a 24 años · Eurostat', includeZero: true, gap: true, markers: HITOS,
            series: [
              { name: 'España', points: pts(ab), kind: 'oficial', unit: '%' },
              { name: 'UE-27', points: toPoints(ab.labels, ab.euValues ?? []), kind: 'oficial', unit: '%' },
            ],
          },
        ],
        contrasts: [
          {
            title: o.title + ' · España frente a la OCDE',
            columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
            rows: o.rows.map(([l, a, b, u]) => ({ label: l, values: [formatNumber(a, 1), formatNumber(b, 1), u], source: { label: o.date, url: o.source } })),
            note: o.note,
          },
          {
            title: 'Otros indicadores de formación',
            columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
            rows: [fila('Población de 25 a 34 años con educación superior', serie(d, 'educacion-superior-joven')), fila('Jóvenes sin empleo ni estudios', serie(d, 'sin-empleo-formacion')), fila('Gasto público en educación', serie(d, 'gasto-educacion'))],
          },
        ],
        notes: [
          'España tiene a la vez más jóvenes con estudios superiores y más jóvenes sin secundaria postobligatoria que la media: la formación está más polarizada.',
          'Las competencias educativas son principalmente autonómicas; la media nacional oculta diferencias entre comunidades.',
        ],
        evidence: [],
        period: es.label,
      };
    },
  },
  {
    id: 'hogares-viviendas', title: 'Nuevos hogares frente a viviendas terminadas', question: '¿Se construyen tantas viviendas como hogares se forman?',
    description: 'Comparará la creación neta de hogares con las viviendas terminadas.', category: 'Vivienda', datasets: [],
    keywords: ['hogares', 'viviendas terminadas', 'construccion', 'deficit de vivienda'], method: '', limitations: [], sources: [], updated: '2026-11-27',
    status: 'pendiente', dependency: 'Número de hogares (INE, Encuesta Continua de Hogares). Las viviendas terminadas ya están disponibles.',
  },
  {
    id: 'ocupacion-horas',
    title: 'Ocupación frente a horas trabajadas',
    question: '¿Trabaja más gente o se trabajan más horas?',
    description: 'Compara el número de ocupados con el total de horas efectivas trabajadas, en el tercer trimestre de cada año, en índice 2002 = 100.',
    category: 'Empleo',
    featured: true,
    datasets: ['calidad'],
    keywords: ['empleo', 'ocupados', 'horas trabajadas', 'trabajo', 'jornada', 'afiliados'],
    method: 'Ocupados y horas efectivas semanales por ocupado de la EPA (INE), tercer trimestre de cada año para comparar la misma estación. Horas totales = ocupados × horas por ocupado (cálculo propio). Ambas series en índice 2002 = 100.',
    limitations: [
      'Las horas efectivas incluyen a los ocupados que no trabajaron esa semana (vacaciones, bajas): no son las horas pagadas.',
      'Los cambios de base poblacional y la metodología de 2021 afectan a la comparación de largo plazo.',
      'Una persona con dos empleos cuenta una vez como ocupada.',
    ],
    sources: [],
    updated: '2026-11-27',
    status: 'publicado',
    compute: (d) => {
      const oc = serie(d, 'ocupacion-trimestral');
      const hr = serie(d, 'horas-efectivas');
      if (!oc || !hr) return null;
      const t3 = (s: Serie) => pts(s).filter((p) => p.label.endsWith('T3')).map((p) => ({ label: p.label.slice(0, 4), value: p.value }));
      const o = t3(oc);
      const h = t3(hr);
      const horasTot = o.map((p) => {
        const x = h.find((q) => q.label === p.label)?.value;
        return { label: p.label, value: p.value !== null && x != null ? p.value * x : null };
      });
      const io = indexBase100(o, '2002');
      const ih = indexBase100(horasTot, '2002');
      const labels = commonLabels(io, ih);
      const last = labels.at(-1);
      if (!last) return null;
      const co = change(io, '2002', last) ?? 0;
      const ch = change(ih, '2002', last) ?? 0;
      const hIni = h.find((p) => p.label === '2002')?.value;
      const hFin = h.find((p) => p.label === last)?.value;
      return {
        headline: { value: signedPct(co), label: `ocupados entre 2002 y ${last} (tercer trimestre)`, kind: 'calculo' },
        summary: compareSentence('el número de ocupados', co, 'el total de horas trabajadas', ch, '2002', last) + (hIni && hFin ? ` Las horas por ocupado pasaron de ${n1(hIni)} a ${n1(hFin)} a la semana.` : ''),
        charts: [
          {
            type: 'indice-base-100', title: 'Ocupados y horas trabajadas', unit: 'Índice 2002 = 100 · tercer trimestre · cálculo propio con la EPA', gap: true, markers: HITOS,
            series: [
              { name: 'Ocupados', points: only(io, labels), kind: 'calculo', unit: 'Índice 2002 = 100' },
              { name: 'Horas trabajadas totales', points: only(ih, labels), kind: 'calculo', unit: 'Índice 2002 = 100' },
            ],
          },
          { type: 'lineas', title: 'Horas efectivas semanales por ocupado', unit: 'Horas a la semana · tercer trimestre', markers: HITOS, series: [{ name: 'Horas por ocupado', points: h, kind: 'oficial', unit: 'horas' }] },
        ],
        contrasts: [
          {
            title: 'Otras medidas del empleo',
            columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
            rows: [fila('Tasa de paro (EPA)', serie(d, 'paro-trimestral'), 2), fila('Tasa de empleo de 20 a 64 años', serie(d, 'empleo-2064')), fila('Asalariados con contrato temporal', serie(d, 'temporalidad-asalariada')), fila('Parcialidad no deseada', serie(d, 'parcialidad-involuntaria'))],
            note: 'Más ocupados no implica más horas por persona: el empleo a tiempo parcial y las vacaciones cambian el total de horas.',
          },
        ],
        notes: [
          'La zona sombreada es la diferencia entre el crecimiento del número de personas ocupadas y el de las horas que trabajan en total.',
          'Se compara siempre el tercer trimestre porque las vacaciones de verano cambian mucho las horas de un trimestre a otro.',
          'La caída de horas en 2020 coincide con la pandemia; marcar un hecho no implica que explique toda la variación.',
        ],
        evidence: [
          { name: 'Ocupación trimestral', points: pts(oc), kind: 'oficial', unit: oc.unit },
          { name: 'Horas efectivas semanales por ocupado', points: pts(hr), kind: 'oficial', unit: hr.unit },
        ],
        period: last,
      };
    },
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
    'salarios-inflacion': ['sueldo-mediano', 'mediana-real', 'inflacion-armonizada'],
    'ocupacion-horas': ['ocupacion-trimestral', 'horas-efectivas'],
    'paro-europa': ['paro-anual', 'paro-trimestral', 'paro-joven'],
    'educacion-europa': ['abandono-educativo'],
    'sanidad-resultados': ['gasto-sanidad', 'espera-medica', 'consulta-no-atendida'],
  };
  const seen = new Set<string>();
  return (ids[a.id] ?? []).flatMap((id) => ref(serie(d, id))).filter((s) => !seen.has(s.url) && !!seen.add(s.url));
}
