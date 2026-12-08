import { round2 } from '@ca/utilities';
import { HIPOTECA_TIPO_VARIABLE } from './parametros';

/** Préstamo con cuota constante (sistema francés), como la mayoría de hipotecas y préstamos personales. */
export interface EntradaPrestamo {
  capital: number;
  /** Tipo de interés nominal anual, en %, desde el primer mes. */
  tipoAnual: number;
  plazoMeses: number;
  /** Cambios de tipo (hipotecas variables y mixtas): desde ese mes se aplica el nuevo tipo y se recalcula la cuota. */
  tramos?: TramoTipo[];
}

export interface TramoTipo {
  desdeMes: number;
  /** Tipo nominal anual, en %. */
  tipoAnual: number;
}

export interface FilaAmortizacion {
  mes: number;
  cuota: number;
  intereses: number;
  amortizacion: number;
  /** Amortización anticipada aplicada en este mes. */
  anticipada: number;
  pendiente: number;
}

export interface ResultadoPrestamo {
  cuota: number;
  totalPagado: number;
  totalIntereses: number;
  meses: number;
  tabla: FilaAmortizacion[];
  /** Cada cambio de tipo: mes, tipo nuevo y cuota resultante. */
  revisiones: { mes: number; tipoAnual: number; cuota: number }[];
}

/** Cuota mensual constante. Con interés 0, capital / plazo. */
export function cuotaMensual(capital: number, tipoAnual: number, plazoMeses: number): number {
  if (capital <= 0 || plazoMeses <= 0) return 0;
  const i = tipoAnual / 100 / 12;
  if (i === 0) return capital / plazoMeses;
  return (capital * i) / (1 - Math.pow(1 + i, -plazoMeses));
}

export interface AmortizacionAnticipada {
  mes: number;
  importe: number;
  /** `plazo`: se mantiene la cuota y se acorta el plazo; `cuota`: se mantiene el plazo y baja la cuota. */
  modo: 'plazo' | 'cuota';
}

/**
 * Meses que faltan para devolver `pendiente` pagando `cuota` a un tipo dado. Sirve para conservar el plazo acortado por un adelanto
 * cuando después cambia el tipo.
 */
function mesesParaDevolver(pendiente: number, tipoAnual: number, cuota: number): number {
  const i = tipoAnual / 100 / 12;
  if (cuota <= 0) return Infinity;
  if (i === 0) return Math.ceil(pendiente / cuota - 1e-9);
  const x = 1 - (pendiente * i) / cuota;
  return x <= 0 ? Infinity : Math.ceil(-Math.log(x) / Math.log(1 + i) - 1e-9);
}

/**
 * Cuadro de amortización completo, con amortizaciones anticipadas y cambios de tipo opcionales.
 * En cada cambio de tipo la cuota se recalcula con el capital pendiente y los meses que quedan (como en la revisión de una hipoteca
 * variable); si un adelanto ya había acortado el plazo, se conserva ese plazo más corto.
 */
export function amortizar(e: EntradaPrestamo, anticipadas: AmortizacionAnticipada[] = []): ResultadoPrestamo {
  let tipo = Math.max(0, e.tipoAnual);
  let i = tipo / 100 / 12;
  const plazo = Math.max(0, Math.round(e.plazoMeses));
  const cambios = new Map((e.tramos ?? []).filter((t) => t.desdeMes > 1 && t.desdeMes <= plazo).map((t) => [Math.round(t.desdeMes), Math.max(0, t.tipoAnual)]));
  let pendiente = Math.max(0, e.capital);
  let cuota = cuotaMensual(pendiente, tipo, plazo);
  const cuotaInicial = cuota;
  const tabla: FilaAmortizacion[] = [];
  const revisiones: ResultadoPrestamo['revisiones'] = [];
  let sumaIntereses = 0;
  let sumaPagado = 0;
  for (let mes = 1; mes <= plazo && pendiente > 0.005; mes++) {
    const nuevo = cambios.get(mes);
    if (nuevo !== undefined) {
      const quedan = Math.min(plazo - mes + 1, mesesParaDevolver(pendiente, tipo, cuota));
      tipo = nuevo;
      i = tipo / 100 / 12;
      cuota = cuotaMensual(pendiente, tipo, quedan);
      revisiones.push({ mes, tipoAnual: tipo, cuota: round2(cuota) });
    }
    // Como en un recibo: la cuota se cobra al céntimo y los intereses del mes se redondean al céntimo.
    const intereses = round2(pendiente * i);
    let amortizacion = Math.min(round2(cuota) - intereses, pendiente);
    pendiente -= amortizacion;
    let anticipada = 0;
    for (const a of anticipadas.filter((x) => x.mes === mes)) {
      const importe = Math.min(Math.max(0, a.importe), pendiente);
      pendiente -= importe;
      anticipada += importe;
      if (a.modo === 'cuota') cuota = cuotaMensual(pendiente, tipo, plazo - mes);
    }
    pendiente = round2(pendiente);
    if (mes === plazo && pendiente > 0) {
      amortizacion += pendiente;
      pendiente = 0;
    }
    sumaIntereses += intereses;
    sumaPagado += intereses + amortizacion + anticipada;
    tabla.push({
      mes,
      cuota: round2(round2(intereses) + round2(amortizacion)),
      intereses: round2(intereses),
      amortizacion: round2(amortizacion),
      anticipada: round2(anticipada),
      pendiente: round2(Math.max(0, pendiente)),
    });
  }
  return { cuota: round2(cuotaInicial), totalPagado: round2(sumaPagado), totalIntereses: round2(sumaIntereses), meses: tabla.length, tabla, revisiones };
}

export type ModalidadHipoteca = 'fija' | 'variable' | 'mixta';

export interface CondicionesHipoteca {
  modalidad: ModalidadHipoteca;
  /** Fija: el tipo de todo el préstamo. Variable: el tipo inicial. Mixta: el tipo de los años fijos. En %. */
  tipoFijo: number;
  /** Variable o mixta: meses al tipo fijo o inicial antes de pasar a Euríbor + diferencial. */
  mesesFijos?: number;
  /** Euríbor que se supone para el tramo variable, en % (se mantiene constante: es un escenario, no una previsión). */
  euribor?: number;
  /** Diferencial que se suma al Euríbor, en puntos. */
  diferencial?: number;
  plazoMeses: number;
}

/**
 * Tipos de una hipoteca según su modalidad: el tipo de partida y, si es variable o mixta, el cambio a Euríbor + diferencial.
 * El tipo resultante nunca es negativo (Ley 5/2019, art. 21.4), y no se aplica ningún suelo por encima de cero (art. 21.3).
 */
export function tiposHipoteca(c: CondicionesHipoteca): { tipoAnual: number; tramos: TramoTipo[] } {
  const tipoAnual = Math.max(0, c.tipoFijo);
  if (c.modalidad === 'fija') return { tipoAnual, tramos: [] };
  const desdeMes = Math.max(1, Math.round(c.mesesFijos ?? 0)) + 1;
  if (desdeMes > c.plazoMeses) return { tipoAnual, tramos: [] };
  // Redondeo a seis decimales para evitar restos de coma flotante (3,2 + 0,6 = 3,8, no 3,8000000000000003).
  const suma = Math.round(((c.euribor ?? 0) + (c.diferencial ?? 0)) * 1e6) / 1e6;
  const variable = Math.max(HIPOTECA_TIPO_VARIABLE.interesMinimo, suma);
  return { tipoAnual, tramos: [{ desdeMes, tipoAnual: variable }] };
}

/** Totales por año natural del préstamo (año 1 = meses 1 a 12). */
export function resumenAnual(tabla: FilaAmortizacion[]): { anio: number; intereses: number; amortizacion: number; pendiente: number }[] {
  const out: { anio: number; intereses: number; amortizacion: number; pendiente: number }[] = [];
  for (const f of tabla) {
    const anio = Math.ceil(f.mes / 12);
    let fila = out[anio - 1];
    if (!fila) out.push((fila = { anio, intereses: 0, amortizacion: 0, pendiente: 0 }));
    fila.intereses = round2(fila.intereses + f.intereses);
    fila.amortizacion = round2(fila.amortizacion + f.amortizacion + f.anticipada);
    fila.pendiente = f.pendiente;
  }
  return out;
}

/** Porcentaje de los ingresos mensuales netos que se destina a cuotas de deuda. */
export function ratioEndeudamiento(cuotasMensuales: number, ingresosNetosMensuales: number): number | null {
  if (ingresosNetosMensuales <= 0) return null;
  return round2((Math.max(0, cuotasMensuales) / ingresosNetosMensuales) * 100);
}

/** Aportaciones extra repetidas: `importe` cada `cadaMeses` meses (1 = cada mes, 12 = cada año), desde `desdeMes`. */
export function aportacionesPeriodicas(
  plazoMeses: number,
  importe: number,
  cadaMeses: number,
  modo: 'plazo' | 'cuota',
  desdeMes = cadaMeses,
): AmortizacionAnticipada[] {
  if (importe <= 0 || cadaMeses < 1) return [];
  const out: AmortizacionAnticipada[] = [];
  for (let mes = Math.max(1, Math.round(desdeMes)); mes < plazoMeses; mes += Math.round(cadaMeses)) out.push({ mes, importe, modo });
  return out;
}

export interface EfectoAportaciones {
  sin: ResultadoPrestamo;
  /** Manteniendo la cuota: el préstamo acaba antes. */
  plazo: ResultadoPrestamo & { mesesAhorrados: number; interesesAhorrados: number };
  /** Manteniendo el plazo: la cuota baja. `cuotaTras12` es la cuota del mes 13, tras un año de aportaciones. */
  cuota: ResultadoPrestamo & { cuotaTras12: number; interesesAhorrados: number };
}

/** Qué pasa si adelantas dinero de forma periódica: cuánto antes acabas o cuánto baja la cuota, y cuántos intereses te ahorras. */
export function efectoAportaciones(e: EntradaPrestamo, importe: number, cadaMeses: number): EfectoAportaciones {
  const sin = amortizar(e);
  const p = amortizar(e, aportacionesPeriodicas(e.plazoMeses, importe, cadaMeses, 'plazo'));
  const c = amortizar(e, aportacionesPeriodicas(e.plazoMeses, importe, cadaMeses, 'cuota'));
  const fila13 = c.tabla.find((f) => f.mes === 13);
  return {
    sin,
    plazo: { ...p, mesesAhorrados: sin.meses - p.meses, interesesAhorrados: round2(sin.totalIntereses - p.totalIntereses) },
    cuota: { ...c, cuotaTras12: fila13 ? fila13.cuota : c.cuota, interesesAhorrados: round2(sin.totalIntereses - c.totalIntereses) },
  };
}

/** Cuadro de una hipoteca a partir de sus condiciones (fija, variable o mixta), con adelantos opcionales. */
export function amortizarHipoteca(capital: number, c: CondicionesHipoteca, anticipadas: AmortizacionAnticipada[] = []): ResultadoPrestamo {
  return amortizar({ capital, plazoMeses: c.plazoMeses, ...tiposHipoteca(c) }, anticipadas);
}

export interface EscenarioEuribor {
  /** Puntos que se suman al Euríbor supuesto (−1, 0, +1…). */
  variacion: number;
  /** Tipo del tramo variable en ese escenario; `null` si la hipoteca es fija. */
  tipoVariable: number | null;
  /** Cuota tras la primera revisión; `null` si no hay revisión. */
  cuotaTrasRevision: number | null;
  totalIntereses: number;
}

/** Qué pasa con la cuota y los intereses si el Euríbor está unos puntos por encima o por debajo del supuesto. */
export function escenariosEuribor(capital: number, c: CondicionesHipoteca, variaciones: number[]): EscenarioEuribor[] {
  return variaciones.map((variacion) => {
    const cv = { ...c, euribor: (c.euribor ?? 0) + variacion };
    const r = amortizarHipoteca(capital, cv);
    const tramo = tiposHipoteca(cv).tramos[0];
    return { variacion, tipoVariable: tramo?.tipoAnual ?? null, cuotaTrasRevision: r.revisiones[0]?.cuota ?? null, totalIntereses: r.totalIntereses };
  });
}
