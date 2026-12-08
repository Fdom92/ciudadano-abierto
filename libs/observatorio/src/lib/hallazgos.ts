import type { AnalysisDefinition, AnalysisResult, Point } from '@ca/analysis';
import { frescura } from '@ca/data-access';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, SERIES_DE_ANALISIS, sourcesFor } from './analisis';
import type { D } from './analisis/comun';
import { series } from './modelos';
import { Pilar } from './pilares';
import { Serie } from './serie';

/**
 * Hallazgos del Observatorio: de todos los datos de un pilar se generan las interpretaciones posibles y se ordenan por relevancia
 * para el ciudadano. Solo las más relevantes se muestran primero (docs/OBSERVATORIO-RELEVANCIA.md).
 *
 * Candidatos:
 * - cada análisis que cruza varias fuentes;
 * - por cada indicador, su lectura más relevante entre: cambio en cinco años, comparación con la UE-27, récord de la serie y,
 *   para tasas de variación, comparación con su media histórica.
 *
 * Puntuación (0–10) = impacto (0–3) + magnitud (0–3) + cruce de fuentes (0–2) + actualidad (0–2).
 */

/** Sentido en que un indicador mejora para el ciudadano; `null` si no hay un sentido claramente mejor (p. ej. gasto en % del PIB). */
type Mejor = 'sube' | 'baja' | null;

/**
 * Para cada indicador: en qué sentido es mejor y su impacto directo en la vida de las personas
 * (3: bolsillo, empleo, vivienda o salud; 2: servicios y protección; 1: macroeconomía y cuentas públicas).
 */
export const INDICADORES: Record<string, [Mejor, 1 | 2 | 3]> = {
  // Tu bolsillo
  'mediana-real': ['sube', 3],
  'sueldo-mediano': ['sube', 3],
  'sueldo-medio': ['sube', 2],
  'smi-anual': ['sube', 2],
  'inflacion-armonizada': ['baja', 3],
  'precios-alimentos': ['baja', 3],
  'precios-energia': ['baja', 3],
  'tasa-ahorro-hogares': ['sube', 2],
  'productividad-hora': ['sube', 1],
  'remuneracion-hora': ['sube', 2],
  'pib-real-habitante': ['sube', 2],
  'crecimiento-real': ['sube', 1],
  'riesgo-pobreza': ['baja', 3],
  'temperatura-vivienda': ['baja', 3],
  // Trabajo
  'paro-trimestral': ['baja', 3],
  'ocupacion-trimestral': ['sube', 2],
  'horas-efectivas': [null, 1],
  'paro-anual': ['baja', 3],
  'paro-joven': ['baja', 3],
  'paro-larga-duracion': ['baja', 3],
  'empleo-2064': ['sube', 2],
  'temporalidad-asalariada': ['baja', 3],
  temporalidad: ['baja', 3],
  parcialidad: [null, 1],
  'parcialidad-involuntaria': ['baja', 2],
  'parcial-invol': ['baja', 2],
  'fd-actividad': [null, 1],
  'fd-inactividad': ['baja', 2],
  'sin-empleo-formacion': ['baja', 3],
  // Vivienda
  'bde-anos-renta': ['baja', 3],
  'bde-esfuerzo': ['baja', 3],
  'precio-vivienda': ['baja', 3],
  'fotocasa-venta': ['baja', 3],
  'fotocasa-alquiler': ['baja', 3],
  'ipv-nacional': ['baja', 3],
  'ipv-nueva': ['baja', 2],
  'ipv-usada': ['baja', 2],
  'alquileres-ipca': ['baja', 3],
  'ine-ipva-tasa': ['baja', 3],
  'sobrecarga-alquiler-mercado': ['baja', 3],
  'sobrecarga-vivienda': ['baja', 3],
  'atrasos-vivienda': ['baja', 3],
  hacinamiento: ['baja', 2],
  hogares: [null, 1],
  'edad-emancipacion': ['baja', 3],
  'viv-terminadas': ['sube', 2],
  'viv-terminadas-trim': ['sube', 1],
  'viv-iniciadas': ['sube', 2],
  'viv-libres-fin': ['sube', 1],
  'viv-protegidas-fin': ['sube', 2],
  'viv-libres-ini': ['sube', 1],
  'viv-protegidas-ini': ['sube', 1],
  'bde-tipo': ['baja', 2],
  'bde-plazo': [null, 1],
  'ecv-renta-hogar': ['sube', 3],
  'serpavi-madrid': ['baja', 2],
  'serpavi-cataluna': ['baja', 2],
  'serpavi-extremadura': ['baja', 2],
  // Pensiones
  'pension-media-jubilacion': ['sube', 3],
  'pension-media': ['sube', 2],
  'numero-pensiones': [null, 1],
  'ss-cobertura': ['sube', 2],
  'ss-cotizaciones': [null, 1],
  'ss-contributivas': [null, 1],
  'gasto-vejez': [null, 1],
  'deuda-pib': ['baja', 1],
  // Servicios públicos
  'espera-medica': ['baja', 3],
  'consulta-no-atendida': ['baja', 3],
  'gasto-sanidad': [null, 1],
  'camas-hospitalarias': ['sube', 2],
  'esperanza-vida': ['sube', 2],
  'gasto-bolsillo': ['baja', 2],
  'abandono-educativo': ['baja', 2],
  'gasto-educacion': [null, 1],
  'educacion-superior-joven': ['sube', 2],
  'formacion-adultos': ['sube', 1],
  'gasto-familia': [null, 1],
  'pobreza-infantil': ['baja', 3],
  'pobreza-antes-transferencias': [null, 1],
  'pobreza-despues-transferencias': ['baja', 3],
  fecundidad: [null, 1],
  'poblacion-residente': [null, 1],
  'saldo-migratorio': [null, 1],
  nacimientos: [null, 1],
  defunciones: [null, 1],
  inmigracion: [null, 1],
  emigracion: [null, 1],
  homicidio: ['baja', 2],
  'muertos-carretera': ['baja', 2],
  'gasto-transporte': [null, 1],
  renovables: ['sube', 1],
  'dependencia-energetica': ['baja', 1],
  // Dinero público y gobierno
  'presion-fiscal': [null, 1],
  'recaudacion-renta-hogares': [null, 1],
  'recaudacion-sociedades': [null, 1],
  iva: [null, 1],
  'cotizaciones-sociales': [null, 1],
  'gasto-publico': [null, 1],
  'deuda-euros': ['baja', 1],
  'saldo-publico': ['sube', 1],
  'gasto-defensa': [null, 1],
  'gasto-tribunales': [null, 1],
  'percepcion-corrupcion': ['sube', 2],
};

/** Impacto directo de cada análisis en la vida de las personas (por defecto, 2). */
const IMPACTO_ANALISIS: Record<string, 1 | 2 | 3> = {
  'salarios-inflacion': 3,
  'coste-vida': 3,
  // Simulación del sistema fiscal: explica la nómina, pero no dice cómo evoluciona la situación.
  'bruto-neto': 2,
  'vivienda-renta': 3,
  'portales-oficiales': 3,
  'hogares-viviendas': 3,
  emancipacion: 3,
  'pensiones-salarios': 3,
  'poder-adquisitivo-medidas': 3,
  'pobreza-transferencias': 3,
  'sanidad-resultados': 3,
  'paro-europa': 3,
  'temporalidad-parcialidad': 3,
  'ahorro-hogares': 3,
  'pib-por-habitante': 2,
  'productividad-salarios': 2,
  'poblacion-servicios': 2,
  'recaudacion-servicios': 2,
  'cada-100-euros': 2,
  'gasto-real-habitante': 2,
  'deuda-intereses': 1,
  'presupuesto-ejecucion': 1,
  'recaudacion-impuestos': 1,
  'crecimiento-poblacion': 1,
  'vivienda-protegida': 1,
  'cotizaciones-pensiones': 2,
};

export type TipoHallazgo = 'analisis' | 'cambio' | 'europa' | 'record' | 'media';
export type Sentido = 'mejora' | 'empeora' | 'neutro';

export interface Puntuacion {
  impacto: number;
  magnitud: number;
  cruce: number;
  actualidad: number;
  total: number;
}

export interface Hallazgo {
  id: string;
  tipo: TipoHallazgo;
  /** Interpretación en una frase. */
  titulo: string;
  sentido: Sentido;
  /** En qué se basa «mejora» o «empeora», en palabras sencillas. */
  porQue?: string;
  puntuacion: Puntuacion;
  /** Último periodo con dato. */
  periodo: string;
  fuentes: { label: string; url: string }[];
  /** Análisis de origen (tipo `analisis`). */
  analisis?: { def: AnalysisDefinition<D>; result: AnalysisResult };
  /** Serie de origen (resto de tipos). */
  serie?: Serie;
}

/** Umbral, mínimo y máximo de hallazgos destacados por pilar. */
export const SELECCION = { umbral: 6, minimo: 4, maximo: 8 } as const;

const esPorcentaje = (unit: string) => unit.trim().startsWith('%');
/** Series que expresan una tasa de variación: se comparan con su media, no consigo mismas hace cinco años. */
const esTasa = (s: Serie) => /^% anual$/.test(s.unit.trim()) || ['ipv-nacional', 'ipv-nueva', 'ipv-usada', 'ine-ipva-tasa', 'crecimiento-real'].includes(s.id);

/** Magnitud 0–3 de una diferencia: en puntos si la unidad es un porcentaje, en términos relativos si no. */
export function magnitud(a: number, b: number, porcentaje: boolean): number {
  if (porcentaje) {
    const pp = Math.abs(b - a);
    return pp >= 5 ? 3 : pp >= 2 ? 2 : pp >= 0.8 ? 1 : 0;
  }
  const base = Math.abs(a) || Math.abs(b);
  if (!base) return 0;
  const rel = Math.abs(b - a) / base;
  return rel >= 0.2 ? 3 : rel >= 0.1 ? 2 : rel >= 0.04 ? 1 : 0;
}

function actualidadSerie(s: Serie, hoy: Date): number {
  const e = frescura(s.labels, s.values, hoy).estado;
  return e === 'al-dia' ? 2 : e === 'revisar' ? 1 : 0;
}

function actualidadPeriodo(periodo: string, hoy: Date): number {
  const anio = Number(/(\d{4})/.exec(periodo)?.[1]);
  if (!anio) return 1;
  const r = hoy.getUTCFullYear() - anio;
  return r <= 1 ? 2 : r === 2 ? 1 : 0;
}

const total = (p: Omit<Puntuacion, 'total'>): Puntuacion => ({ ...p, total: p.impacto + p.magnitud + p.cruce + p.actualidad });

const fmt = (v: number, unit: string) => {
  const d = Math.abs(v) >= 100 ? 0 : 1;
  return esPorcentaje(unit) ? `${formatNumber(v, d)} %` : `${formatNumber(v, d)} ${unit}`;
};

const sentidoDe = (mejor: Mejor, delta: number): Sentido => (!mejor || delta === 0 ? 'neutro' : delta > 0 === (mejor === 'sube') ? 'mejora' : 'empeora');

function puntos(s: Serie): { label: string; value: number }[] {
  return s.labels.flatMap((label, i) => {
    const v = s.values[i];
    return typeof v === 'number' && Number.isFinite(v) ? [{ label, value: v }] : [];
  });
}

/** Periodo equivalente cinco años antes («2025» → «2020», «2026 T3» → «2021 T3»). */
const cincoAntes = (label: string) => label.replace(/^(\d{4})/, (y) => String(Number(y) - 5));

/** Lecturas posibles de un indicador (cambio, Europa, récord, media), cada una puntuada. */
export function lecturasSerie(s: Serie, hoy = new Date()): Hallazgo[] {
  const [mejor, impacto] = INDICADORES[s.id] ?? [null, 1];
  const p = puntos(s);
  const ult = p.at(-1);
  if (!ult || p.length < 3) return [];
  const pct = esPorcentaje(s.unit);
  const actualidad = actualidadSerie(s, hoy);
  const fuentes = [{ label: s.sourceLabel, url: s.sourceUrl }];
  const base = { serie: s, periodo: ult.label, fuentes };
  const out: Hallazgo[] = [];

  if (esTasa(s)) {
    const media = p.reduce((acc, x) => acc + x.value, 0) / p.length;
    const delta = ult.value - media;
    out.push({
      ...base,
      id: `${s.id}:media`,
      tipo: 'media',
      titulo: `${s.name}: ${fmt(ult.value, s.unit)} en ${ult.label}, ${delta > 0 ? 'por encima' : 'por debajo'} de su media desde ${p[0].label} (${fmt(media, s.unit)}).`,
      sentido: sentidoDe(mejor, delta),
      puntuacion: total({ impacto, magnitud: magnitud(media, ult.value, true), cruce: 0, actualidad }),
    });
  } else {
    const prev = p.find((x) => x.label === cincoAntes(ult.label));
    if (prev) {
      const delta = ult.value - prev.value;
      out.push({
        ...base,
        id: `${s.id}:cambio`,
        tipo: 'cambio',
        titulo: `${s.name}: ${delta === 0 ? 'sin cambios' : delta > 0 ? 'sube' : 'baja'} de ${fmt(prev.value, s.unit)} a ${fmt(ult.value, s.unit)} entre ${prev.label} y ${ult.label}.`,
        sentido: sentidoDe(mejor, delta),
        puntuacion: total({ impacto, magnitud: magnitud(prev.value, ult.value, pct), cruce: 0, actualidad }),
      });
    }
    if (p.length >= 10) {
      const max = Math.max(...p.map((x) => x.value));
      const min = Math.min(...p.map((x) => x.value));
      if (ult.value === max || ult.value === min) {
        const esMax = ult.value === max;
        out.push({
          ...base,
          id: `${s.id}:record`,
          tipo: 'record',
          titulo: `${s.name}: ${fmt(ult.value, s.unit)} en ${ult.label}, el valor más ${esMax ? 'alto' : 'bajo'} desde ${p[0].label}.`,
          sentido: sentidoDe(mejor, esMax ? 1 : -1),
          puntuacion: total({ impacto, magnitud: 2, cruce: 0, actualidad }),
        });
      }
    }
  }

  const i = s.labels.indexOf(ult.label);
  const ue = s.euValues?.[i];
  if (typeof ue === 'number' && Number.isFinite(ue)) {
    const delta = ult.value - ue;
    out.push({
      ...base,
      id: `${s.id}:europa`,
      tipo: 'europa',
      titulo: `${s.name}: ${fmt(ult.value, s.unit)} en España frente a ${fmt(ue, s.unit)} en la UE-27 (${ult.label}).`,
      sentido: sentidoDe(mejor, delta),
      puntuacion: total({ impacto, magnitud: magnitud(ue, ult.value, pct), cruce: 1, actualidad }),
    });
  }
  return out;
}

/** Magnitud de un análisis: distancia final entre las dos primeras series de su gráfica principal, o cambio de la serie si solo hay una. */
function magnitudAnalisis(r: AnalysisResult): number {
  const c = r.charts[0];
  const val = (pts: Point[]) => pts.filter((x): x is { label: string; value: number } => x.value !== null);
  if (c?.series && c.series.length >= 2) {
    const a = val(c.series[0].points);
    const b = val(c.series[1].points);
    const comun = a.map((x) => x.label).filter((l) => b.some((y) => y.label === l));
    const l = comun.at(-1);
    if (l) {
      const va = a.find((x) => x.label === l)?.value ?? 0;
      const vb = b.find((x) => x.label === l)?.value ?? 0;
      return magnitud(va, vb, esPorcentaje(c.series[0].unit));
    }
  }
  if (c?.series?.length === 1) {
    const a = val(c.series[0].points);
    if (a.length >= 2) return magnitud(a[0].value, a[a.length - 1].value, esPorcentaje(c.series[0].unit));
  }
  return 2;
}

type Puntos = { label: string; value: number | null }[];
const conDato = (pts: Puntos) => pts.filter((x): x is { label: string; value: number } => typeof x.value === 'number');

/** Tendencia de una serie de la gráfica: último dato frente al de cinco datos antes (o el primero). */
function tendencia(r: AnalysisResult, i: number, mejor: 'sube' | 'baja'): { sentido: Sentido; porQue: string } | null {
  const s = r.charts[0]?.series?.[i];
  const pts = s ? conDato(s.points) : [];
  if (!s || pts.length < 2) return null;
  const a = pts[Math.max(0, pts.length - 6)];
  const b = pts[pts.length - 1];
  const rel = Math.abs(b.value - a.value) / (Math.abs(a.value) || 1);
  const sentido: Sentido = rel < 0.01 ? 'neutro' : sentidoDe(mejor, b.value - a.value);
  return { sentido, porQue: `${s.name}: ${fmt(a.value, s.unit ?? '')} en ${a.label} y ${fmt(b.value, s.unit ?? '')} en ${b.label}` };
}

/** Cuál de dos series de la gráfica ha crecido más al final (índices con la misma base). */
function carrera(r: AnalysisResult, bueno: number, malo: number): { sentido: Sentido; porQue: string } | null {
  const sb = r.charts[0]?.series?.[bueno];
  const sm = r.charts[0]?.series?.[malo];
  const b = sb ? conDato(sb.points).at(-1) : undefined;
  const m = sm ? conDato(sm.points).at(-1) : undefined;
  if (!sb || !sm || !b || !m) return null;
  const sentido: Sentido = Math.abs(b.value - m.value) / m.value < 0.002 ? 'neutro' : b.value > m.value ? 'mejora' : 'empeora';
  return { sentido, porQue: `${sb.name} ${b.value > m.value ? 'ha crecido más' : 'ha crecido menos'} que ${sm.name.toLowerCase()}` };
}

/**
 * Sentido de los análisis en los que está claro qué es mejor para el ciudadano. El resto queda como contexto:
 * por ejemplo, cuánto se ahorra o cuánto gasta el Estado no es bueno ni malo por sí solo.
 */
const SENTIDO_ANALISIS: Record<string, (r: AnalysisResult) => { sentido: Sentido; porQue: string } | null> = {
  'salarios-inflacion': (r) => carrera(r, 0, 1),
  'coste-vida': (r) => carrera(r, 0, 1),
  'paro-europa': (r) => tendencia(r, 0, 'baja'),
  'educacion-europa': (r) => tendencia(r, 0, 'baja'),
  'temporalidad-parcialidad': (r) => tendencia(r, 0, 'baja'),
  'pobreza-transferencias': (r) => tendencia(r, 1, 'baja'),
  emancipacion: (r) => tendencia(r, 0, 'baja'),
  'corrupcion-percepcion': (r) => tendencia(r, 0, 'sube'),
  'deuda-intereses': (r) => tendencia(r, 0, 'baja'),
};

/** Todos los candidatos de un pilar, puntuados y ordenados de más a menos relevante. */
export function candidatos(p: Pilar, d: D, hoy = new Date()): Hallazgo[] {
  const lista: Hallazgo[] = [];
  const cubiertas = new Set<string>();
  for (const id of p.analisis) {
    const def = ANALYSES.find((a) => a.id === id);
    if (!def || def.status !== 'publicado' || !def.compute) continue;
    const result = def.compute(d);
    if (!result) continue;
    const fuentes = sourcesFor(def, d);
    const tipos = new Set(fuentes.map((f) => f.label.split('·')[0].trim()));
    for (const s of SERIES_DE_ANALISIS[id] ?? []) cubiertas.add(s);
    lista.push({
      id,
      tipo: 'analisis',
      titulo: def.question,
      ...(SENTIDO_ANALISIS[id]?.(result) ?? { sentido: 'neutro' as Sentido }),
      periodo: result.period,
      fuentes,
      analisis: { def, result },
      puntuacion: total({
        impacto: IMPACTO_ANALISIS[id] ?? 2,
        magnitud: magnitudAnalisis(result),
        cruce: tipos.size >= 3 ? 2 : tipos.size === 2 ? 1 : 0,
        actualidad: actualidadPeriodo(result.period, hoy),
      }),
    });
  }
  const todas = series(d);
  for (const id of p.series) {
    // Un indicador que ya explica un análisis del pilar no se repite como hallazgo suelto.
    if (cubiertas.has(id)) continue;
    const s = todas.find((x) => x.id === id);
    if (!s) continue;
    const mejor = lecturasSerie(s, hoy).sort((a, b) => b.puntuacion.total - a.puntuacion.total)[0];
    if (mejor) lista.push(mejor);
  }
  return lista.sort((a, b) => b.puntuacion.total - a.puntuacion.total || (a.tipo === 'analisis' ? -1 : 1));
}

/** Destacados (los que superan el umbral, entre el mínimo y el máximo) y el resto. */
export function seleccionar(lista: Hallazgo[]): { destacados: Hallazgo[]; otros: Hallazgo[] } {
  const sobre = lista.filter((h) => h.puntuacion.total >= SELECCION.umbral).length;
  const n = Math.min(SELECCION.maximo, Math.max(SELECCION.minimo, sobre));
  return { destacados: lista.slice(0, n), otros: lista.slice(n) };
}

/** Lecturas del vistazo de un pilar: su análisis principal primero (si existe y se puede calcular) y después los destacados por relevancia. */
export function vistazo(p: Pilar, d: D, hoy = new Date(), n = 4): Hallazgo[] {
  const lista = candidatos(p, d, hoy);
  const principal = p.principal ? lista.find((h) => h.id === p.principal) : undefined;
  const destacados = seleccionar(lista).destacados.filter((h) => h !== principal);
  return (principal ? [principal, ...destacados] : destacados).slice(0, n);
}
