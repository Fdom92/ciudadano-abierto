/**
 * Herramientas del servidor MCP de Ciudadano Abierto, como funciones puras: reciben argumentos y un cargador de datos
 * y devuelven un objeto serializable. Todas incluyen fuentes y avisos para que el asistente no presente
 * estimaciones como datos oficiales.
 */
import {
  amortizar,
  avisoCaducidad,
  calcularNomina,
  COTIZACION_GENERAL,
  IRPF_RETENCIONES,
  poderAdquisitivo,
  referenciaFuente,
  SituacionFamiliar,
} from '@ca/calculators';
import { frescura } from '@ca/data-access';
import { ANALYSES, PILARES, Serie, series, sourcesFor, ultimoIndice } from '@ca/observatorio';
import { findAnswer, ObservatorioData, searchNeeds, searchTools, TOOLS } from '@ca/search';
import { fold, VALUE_KIND_LABEL } from '@ca/utilities';
import type { Cargador } from './datos';

/** Colecciones que el Observatorio carga siempre. */
const BASE = ['historico', 'vivienda', 'calidad', 'contrastes', 'auditoria', 'programas', 'compromisos', 'cuentas'];
const AVISO_GENERAL = 'Información general basada en fuentes oficiales; no sustituye el asesoramiento profesional ni a la administración.';

async function cargar(c: Cargador, nombres: string[]): Promise<ObservatorioData> {
  const d: ObservatorioData = {};
  await Promise.all(nombres.map(async (n) => (d[n] = await c(n))));
  d['all'] = ['historico', 'vivienda', 'calidad'].flatMap((n) => (d[n]?.series as Serie[] | undefined) ?? []);
  if (d['contrastes']) d['topics'] = [...new Set((d['contrastes'].files as { topic: string }[]).map((f) => f.topic))];
  return d;
}

const URL_HERRAMIENTA = (id: string) => `../${id}/`;

export function buscarHerramienta(consulta: string) {
  const hits = searchTools(consulta);
  return {
    resultados: hits.map((h) => ({
      id: h.item.tool.id,
      nombre: h.item.tool.name,
      problema: h.item.tool.problem,
      estado: h.item.tool.status,
      ruta: URL_HERRAMIENTA(h.item.tool.id),
    })),
    total_herramientas: TOOLS.length,
  };
}

export async function listarIndicadores(c: Cargador, tema?: string) {
  const d = await cargar(c, ['historico', 'vivienda', 'calidad']);
  const lista = series(d).filter((s) => !tema || fold(s.topic) === fold(tema));
  return {
    temas: [...new Set(series(d).map((s) => s.topic))].sort(),
    indicadores: lista.map((s) => {
      const i = ultimoIndice(s.values);
      return {
        id: s.id,
        nombre: s.name,
        tema: s.topic,
        unidad: s.unit,
        ultimo_valor: i < 0 ? null : s.values[i],
        periodo: i < 0 ? null : s.labels[i],
        fuente: s.sourceLabel,
      };
    }),
  };
}

export async function consultarIndicador(c: Cargador, id: string, desde?: string, hasta?: string) {
  const d = await cargar(c, ['historico', 'vivienda', 'calidad']);
  const s = series(d).find((x) => x.id === id);
  if (!s) return { error: `No existe el indicador «${id}». Usa listar_indicadores para ver los disponibles.` };
  const enRango = (l: string) => (!desde || l.slice(0, 4) >= desde) && (!hasta || l.slice(0, 4) <= hasta);
  return {
    id: s.id,
    nombre: s.name,
    tema: s.topic,
    unidad: s.unit,
    nota: s.note ?? null,
    observaciones: s.labels
      .map((periodo, i) => ({ periodo, espana: s.values[i] ?? null, ue27: s.euValues?.[i] ?? null, marca: s.flags?.[periodo] ?? null }))
      .filter((o) => enRango(o.periodo)),
    fuente: { etiqueta: s.sourceLabel, url: s.sourceUrl },
    actualizado: s.updated,
    frescura: frescura(s.labels, s.values),
    clase_de_dato: VALUE_KIND_LABEL.oficial,
  };
}

export function listarAnalisis(pilar?: string) {
  const p = pilar ? PILARES.find((x) => x.id === pilar || fold(x.nombre) === fold(pilar)) : undefined;
  const ids = p ? new Set(p.analisis) : null;
  return {
    pilares: PILARES.map((x) => ({ id: x.id, nombre: x.nombre, pregunta: x.pregunta })),
    analisis: ANALYSES.filter((a) => !ids || ids.has(a.id)).map((a) => ({
      id: a.id,
      pregunta: a.question,
      categoria: a.category,
      estado: a.status,
      dependencia: a.dependency ?? null,
    })),
  };
}

export async function obtenerAnalisis(c: Cargador, id: string) {
  const a = ANALYSES.find((x) => x.id === id);
  if (!a) return { error: `No existe el análisis «${id}». Usa listar_analisis para ver los disponibles.` };
  if (a.status === 'pendiente' || !a.compute) return { id, pregunta: a.question, estado: 'pendiente', falta: a.dependency };
  const d = await cargar(c, [...new Set([...BASE, ...a.datasets])]);
  const r = a.compute(d);
  if (!r) return { id, pregunta: a.question, error: 'No hay datos suficientes para calcularlo.' };
  return {
    id,
    pregunta: a.question,
    cifra: { valor: r.headline.value, explicacion: r.headline.label, clase_de_dato: VALUE_KIND_LABEL[r.headline.kind] },
    interpretacion: r.summary,
    periodo: r.period,
    graficas: r.charts.map((g) => ({
      titulo: g.title,
      unidad: g.unit,
      series: g.series?.map((s) => ({ nombre: s.name, clase_de_dato: VALUE_KIND_LABEL[s.kind], puntos: s.points })),
      barras: g.bars,
    })),
    contraste_con_otras_fuentes: r.contrasts ?? [],
    matices: r.notes ?? [],
    metodo: a.method,
    limitaciones: a.limitations,
    fuentes: sourcesFor(a, d),
    aviso: 'Mostrar indicadores juntos no implica que uno cause el otro; los cambios no se atribuyen automáticamente al gobierno de turno.',
  };
}

export async function responderPregunta(c: Cargador, pregunta: string) {
  const d = await cargar(c, [...new Set([...BASE, ...searchNeeds(pregunta)])]);
  const r = findAnswer(pregunta, d);
  return { titulo: r.title, resumen: r.summary, nota: r.note ?? null, resultados: r.items, fuentes: r.sources ?? [], aviso: AVISO_GENERAL };
}

export interface ArgsNomina {
  bruto_anual: number;
  pagas?: 12 | 14;
  contrato?: 'indefinido' | 'temporal';
  anio_nacimiento?: number;
  situacion_familiar?: SituacionFamiliar;
  hijos_menores_25?: number;
}

export function calcularNominaMcp(a: ArgsNomina) {
  const hijos = Math.max(0, Math.round(a.hijos_menores_25 ?? 0));
  const r = calcularNomina({
    brutoAnual: a.bruto_anual,
    pagas: a.pagas ?? 14,
    duracion: a.contrato ?? 'indefinido',
    anioNacimiento: a.anio_nacimiento ?? 1990,
    situacionFamiliar: a.situacion_familiar ?? 3,
    descendientes: Array.from({ length: hijos }, () => ({ anioNacimiento: 2016, porEntero: true })),
  });
  return {
    neto_anual: r.netoAnual,
    neto_paga_ordinaria: r.netoPagaOrdinaria,
    neto_paga_extra: r.netoPagaExtra,
    tipo_retencion_irpf: r.retencion.tipo,
    retencion_anual: r.retencion.importe,
    cotizaciones_anuales: r.cotizacionAnual,
    desglose: r.desglose,
    clase_de_dato: VALUE_KIND_LABEL.simulacion,
    fuentes: [IRPF_RETENCIONES.fuente, COTIZACION_GENERAL.fuente].map(referenciaFuente),
    aviso: [
      avisoCaducidad([IRPF_RETENCIONES, COTIZACION_GENERAL], new Date()),
      `Estimación con los parámetros de ${IRPF_RETENCIONES.ejercicio ?? 'la fuente indicada'}. La retención es un pago a cuenta, no el impuesto final.`,
    ]
      .filter(Boolean)
      .join(' '),
  };
}

export function calcularHipotecaMcp(capital: number, tipoAnual: number, plazoAnios: number) {
  const r = amortizar({ capital, tipoAnual, plazoMeses: Math.round(plazoAnios * 12) });
  return {
    cuota_mensual: r.cuota,
    intereses_totales: r.totalIntereses,
    total_pagado: r.totalPagado,
    numero_cuotas: r.meses,
    clase_de_dato: VALUE_KIND_LABEL.calculo,
    aviso: 'Préstamo de cuota constante con tipo fijo; no incluye comisiones, seguros ni gastos.',
  };
}

export async function poderAdquisitivoMcp(c: Cargador, importe: number, desde: number, hasta: number, importeFinal?: number) {
  const d = await cargar(c, ['historico']);
  const s = series(d).find((x) => x.id === 'inflacion-armonizada');
  if (!s) return { error: 'No se encontró la serie de inflación.' };
  const tasas = Object.fromEntries(s.labels.map((l, i) => [l, s.values[i] ?? null]));
  const r = poderAdquisitivo(tasas, importe, desde, hasta, importeFinal);
  if (!r) return { error: `Falta algún año de inflación entre ${desde} y ${hasta}; no se rellenan datos.` };
  return {
    ...r,
    clase_de_dato: VALUE_KIND_LABEL.calculo,
    fuente: { etiqueta: s.sourceLabel, url: s.sourceUrl },
    aviso: 'Inflación media de toda la cesta (IPCA anual).',
  };
}

interface Territorio {
  key: string;
  name: string;
  parent: string;
  level: string;
  population: Record<string, number>;
}

export async function consultarMunicipio(c: Cargador, nombre: string) {
  const territorios = (await c('territorios')) as Territorio[];
  const q = fold(nombre.trim());
  const candidatos = territorios.filter((t) => t.level === 'Municipio' && fold(t.name).includes(q));
  const m = candidatos.find((t) => fold(t.name) === q) ?? candidatos[0];
  if (!m) return { error: `No se encontró ningún municipio con «${nombre}».` };
  const [paro, deuda, renta] = (await Promise.all(['paro-municipal', 'deuda-municipal', 'renta-municipal'].map((n) => c(n)))) as [
    { values: Record<string, Record<string, number | string>> },
    { values: Record<string, Record<string, number>> },
    Record<string, Record<string, number>>,
  ];
  const provincia = territorios.find((t) => t.key === m.parent);
  return {
    municipio: m.name,
    codigo: m.key,
    provincia: provincia?.name ?? null,
    otros_con_ese_nombre: candidatos
      .slice(0, 10)
      .map((t) => t.name)
      .filter((n) => n !== m.name),
    poblacion: m.population,
    paro_registrado_octubre: paro.values[m.key] ?? null,
    deuda_viva_ayuntamiento_euros: deuda.values[m.key] ?? null,
    renta_neta_media_por_habitante: renta[m.key.replace(/^MU-/, '')] ?? null,
    fuentes: [
      'INE · censo anual de población',
      'SEPE · paro registrado por municipios (octubre; «<5» = menos de 5)',
      'Hacienda · deuda viva de los ayuntamientos a 31/12',
      'INE · Atlas de distribución de renta',
    ],
    aviso: 'Paro registrado, no tasa EPA. Deuda financiera municipal, sin diputaciones ni deuda comercial.',
  };
}

export async function estadoDatos(c: Cargador) {
  const d = await cargar(c, ['historico', 'vivienda', 'calidad']);
  const filas = series(d).map((s) => ({ id: s.id, nombre: s.name, ...frescura(s.labels, s.values) }));
  return {
    resumen: Object.fromEntries(['al-dia', 'revisar', 'antigua', 'sin-dato'].map((e) => [e, filas.filter((f) => f.estado === e).length])),
    revisar: filas.filter((f) => f.estado !== 'al-dia'),
  };
}
