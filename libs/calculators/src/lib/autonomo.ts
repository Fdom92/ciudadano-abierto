import { round2 } from '@ca/utilities';
import { calcularNomina, EntradaNomina } from './nomina';
import { COTIZACION_GENERAL_2026, IVA_2026, RETA_2026, RETA_GASTOS_GENERICOS } from './params-2026';

/**
 * Estimación orientativa de los ingresos de una persona autónoma en estimación directa.
 * Distingue IVA (no es ingreso: se cobra y se ingresa a Hacienda), cotización (RETA), provisión para IRPF y beneficio.
 *
 * El rendimiento para elegir tramo es facturación menos gastos, sin la cuota de autónomo (equivale a casilla 0224 + 0186),
 * menos la deducción por gastos genéricos del 7 % (3 % para societarios) de la LGSS, art. 308.1.c), regla 2.ª. Esa deducción solo
 * sirve para elegir el tramo: el beneficio se calcula con el rendimiento real. No se aplican tarifa plana ni bonificaciones. La provisión de IRPF es un porcentaje elegido por la persona usuaria,
 * no la cuota real del impuesto.
 */
export interface TramoReta {
  /** La Orden de cotización numera por separado la tabla reducida (tramos 1 a 3) y la general (tramos 1 a 12). */
  tabla: 'reducida' | 'general';
  numero: number;
  /** Rendimiento neto mensual del tramo: más de `desde` (o desde 0 en el primero) y hasta `hasta`. */
  desde: number;
  hasta: number;
  baseMinima: number;
  baseMaxima: number;
}

/** Tramo del RETA 2026 según el rendimiento neto mensual. */
export function tramoReta(rendimientoNetoMensual: number): TramoReta {
  const r = Math.round(rendimientoNetoMensual * 100) / 100;
  const i = RETA_2026.tramos.findIndex(([hasta]) => r <= hasta);
  const [hasta, baseMinima, baseMaxima] = RETA_2026.tramos[i];
  const reducida = i < RETA_2026.tramosTablaReducida;
  // El tercer tramo reducido acaba en «menos de 1.166,70»: el primero de la general empieza en 1.166,70.
  const desde = i === 0 ? 0 : i === RETA_2026.tramosTablaReducida ? 1166.7 : RETA_2026.tramos[i - 1][0];
  return { tabla: reducida ? 'reducida' : 'general', numero: reducida ? i + 1 : i + 1 - RETA_2026.tramosTablaReducida, desde, hasta, baseMinima, baseMaxima };
}

/**
 * Cuota mensual del RETA para una base dada (se ajusta a los límites del tramo).
 * `baseMinimaLegal`: suelo que impone la ley a algunos colectivos (societarios: base mínima del grupo 7 del Régimen General).
 */
export function cuotaReta(rendimientoNetoMensual: number, base?: number, baseMinimaLegal = 0): { tramo: TramoReta; base: number; cuota: number } {
  const tramo = tramoReta(rendimientoNetoMensual);
  const minima = Math.max(tramo.baseMinima, baseMinimaLegal);
  const b = Math.max(Math.min(Math.max(base ?? minima, minima), tramo.baseMaxima), minima);
  return { tramo, base: b, cuota: round2(b * (RETA_2026.tipoTotal / 100)) };
}

export interface EntradaAutonomo {
  /** Facturación mensual sin IVA. */
  facturacionMensual: number;
  /** Gastos deducibles de la actividad, mensuales y sin IVA. */
  gastosMensuales: number;
  /** IVA soportado deducible en los gastos, mensual. */
  ivaSoportadoMensual?: number;
  /** Tipo de IVA repercutido. Por defecto, el general (21 %). Usa 0 si la actividad está exenta. */
  ivaPct?: number;
  /** Base de cotización elegida; si se omite, la mínima del tramo. */
  baseCotizacion?: number;
  /** Porcentaje del beneficio que se reserva para el IRPF (supuesto de la persona usuaria). */
  provisionIrpfPct: number;
  /** Deducción por gastos genéricos para elegir el tramo: 7 % (general, por defecto) o 3 % (societarios, art. 305.2 b y e LGSS). */
  deduccionGastosGenericosPct?: 7 | 3;
}

export interface ResultadoAutonomo {
  facturacion: number;
  ivaRepercutido: number;
  ivaSoportado: number;
  /** IVA que habrá que ingresar (o compensar si es negativo). No es ingreso propio. */
  ivaAIngresar: number;
  gastos: number;
  /** Facturación menos gastos (sin la cuota). */
  rendimientoNeto: number;
  deduccionGastosGenericosPct: number;
  /** Rendimiento neto menos la deducción por gastos genéricos: es el que decide el tramo. */
  rendimientoComputable: number;
  tramo: TramoReta;
  baseCotizacion: number;
  cuotaAutonomo: number;
  beneficio: number;
  provisionIrpf: number;
  netoMensual: number;
  netoAnual: number;
}

export function calcularAutonomo(e: EntradaAutonomo): ResultadoAutonomo {
  const fact = Math.max(0, e.facturacionMensual);
  const gastos = Math.max(0, e.gastosMensuales);
  const ivaRep = fact * ((e.ivaPct ?? IVA_2026.general) / 100);
  const ivaSop = Math.max(0, e.ivaSoportadoMensual ?? 0);
  const rendimiento = fact - gastos;
  const deduccion = e.deduccionGastosGenericosPct ?? RETA_GASTOS_GENERICOS.general;
  const computable = rendimiento > 0 ? rendimiento * (1 - deduccion / 100) : rendimiento;
  const societario = deduccion === RETA_GASTOS_GENERICOS.societario;
  const { tramo, base, cuota } = cuotaReta(computable, e.baseCotizacion, societario ? COTIZACION_GENERAL_2026.baseMinimaGrupo7 : 0);
  const beneficio = rendimiento - cuota;
  const provision = Math.max(0, beneficio) * (Math.max(0, e.provisionIrpfPct) / 100);
  const neto = beneficio - provision;
  return {
    facturacion: round2(fact),
    ivaRepercutido: round2(ivaRep),
    ivaSoportado: round2(ivaSop),
    ivaAIngresar: round2(ivaRep - ivaSop),
    gastos: round2(gastos),
    rendimientoNeto: round2(rendimiento),
    deduccionGastosGenericosPct: deduccion,
    rendimientoComputable: round2(computable),
    tramo,
    baseCotizacion: base,
    cuotaAutonomo: cuota,
    beneficio: round2(beneficio),
    provisionIrpf: round2(provision),
    netoMensual: round2(neto),
    netoAnual: round2(neto * 12),
  };
}

/**
 * Tarifa por hora necesaria para obtener un neto mensual, dados gastos, provisión y horas facturables al mes. `null` si no es alcanzable.
 * El neto crece con la facturación dentro de cada tramo, pero baja de golpe al pasar al siguiente (sube la cuota). Por eso se busca
 * tramo a tramo, de menor a mayor facturación, y se devuelve la primera que alcanza el objetivo.
 */
export function tarifaHoraria(
  netoMensualObjetivo: number,
  gastosMensuales: number,
  provisionIrpfPct: number,
  horasFacturablesMes: number,
  deduccionGastosGenericosPct: 7 | 3 = RETA_GASTOS_GENERICOS.general,
): number | null {
  if (horasFacturablesMes <= 0 || provisionIrpfPct >= 100) return null;
  const neto = (f: number) => calcularAutonomo({ facturacionMensual: f, gastosMensuales, provisionIrpfPct, deduccionGastosGenericosPct }).netoMensual;
  const gastos = Math.max(0, gastosMensuales);
  // Facturación a la que el rendimiento computable llega al límite de cada tramo (el último tramo no tiene límite).
  const fronteras = RETA_2026.tramos
    .map(([hasta]) => hasta)
    .filter(Number.isFinite)
    .map((hasta) => gastos + hasta / (1 - deduccionGastosGenericosPct / 100));
  const limites = [...fronteras, Math.max(gastos + 1e6, (netoMensualObjetivo + gastos) * 4)];
  let desde = 0;
  for (const hasta of limites) {
    if (hasta > desde && neto(hasta) >= netoMensualObjetivo) {
      let lo = desde;
      let hi = hasta;
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (neto(mid) >= netoMensualObjetivo) hi = mid;
        else lo = mid;
      }
      return Math.ceil((hi / horasFacturablesMes) * 100) / 100;
    }
    desde = hasta;
  }
  return null;
}

/**
 * Salario bruto anual por cuenta ajena con el mismo neto anual. Comparación orientativa:
 * el neto del autónomo depende de la provisión elegida y no incluye vacaciones, bajas ni indemnizaciones.
 */
export function salarioEquivalente(netoAnual: number, persona: Omit<EntradaNomina, 'brutoAnual'>): number | null {
  if (netoAnual <= 0) return 0;
  let lo = 0;
  let hi = 10_000_000;
  if (calcularNomina({ ...persona, brutoAnual: hi }).netoAnual < netoAnual) return null;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (calcularNomina({ ...persona, brutoAnual: mid }).netoAnual >= netoAnual) hi = mid;
    else lo = mid;
  }
  return Math.round(hi);
}
