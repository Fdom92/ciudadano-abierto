import { round2 } from '@ca/utilities';

/** Préstamo con cuota constante (sistema francés), como la mayoría de hipotecas y préstamos personales. */
export interface EntradaPrestamo {
  capital: number;
  /** Tipo de interés nominal anual, en %. */
  tipoAnual: number;
  plazoMeses: number;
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

/** Cuadro de amortización completo, con amortizaciones anticipadas opcionales. */
export function amortizar(e: EntradaPrestamo, anticipadas: AmortizacionAnticipada[] = []): ResultadoPrestamo {
  const tipo = Math.max(0, e.tipoAnual);
  const i = tipo / 100 / 12;
  const plazo = Math.max(0, Math.round(e.plazoMeses));
  let pendiente = Math.max(0, e.capital);
  let cuota = cuotaMensual(pendiente, tipo, plazo);
  const cuotaInicial = cuota;
  const tabla: FilaAmortizacion[] = [];
  let sumaIntereses = 0;
  let sumaPagado = 0;
  for (let mes = 1; mes <= plazo && pendiente > 0.005; mes++) {
    const intereses = pendiente * i;
    let amortizacion = Math.min(cuota - intereses, pendiente);
    pendiente -= amortizacion;
    let anticipada = 0;
    for (const a of anticipadas.filter((x) => x.mes === mes)) {
      const importe = Math.min(Math.max(0, a.importe), pendiente);
      pendiente -= importe;
      anticipada += importe;
      if (a.modo === 'cuota') cuota = cuotaMensual(pendiente, tipo, plazo - mes);
    }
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
  return { cuota: round2(cuotaInicial), totalPagado: round2(sumaPagado), totalIntereses: round2(sumaIntereses), meses: tabla.length, tabla };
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
