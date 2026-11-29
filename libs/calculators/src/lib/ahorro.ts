import { round2 } from '@ca/utilities';

/**
 * Simulaciones de ahorro. Las rentabilidades son supuestos que introduce la persona usuaria,
 * no previsiones: ninguna rentabilidad futura está garantizada.
 */
export interface EntradaAhorro {
  capitalInicial: number;
  aportacionMensual: number;
  /** Rentabilidad anual nominal supuesta, en %. Se capitaliza mensualmente. */
  rentabilidadAnual: number;
  anios: number;
  /** Inflación anual supuesta, en %, para expresar el resultado en euros de hoy. */
  inflacionAnual?: number;
}

export interface PuntoAhorro {
  anio: number;
  aportado: number;
  capital: number;
  /** Capital en euros de hoy (descontada la inflación supuesta). */
  capitalReal: number;
}

export interface ResultadoAhorro {
  capitalFinal: number;
  capitalFinalReal: number;
  totalAportado: number;
  rendimientos: number;
  evolucion: PuntoAhorro[];
}

export function simularAhorro(e: EntradaAhorro): ResultadoAhorro {
  const meses = Math.max(0, Math.round(e.anios * 12));
  const i = e.rentabilidadAnual / 100 / 12;
  const infl = (e.inflacionAnual ?? 0) / 100;
  let capital = Math.max(0, e.capitalInicial);
  let aportado = capital;
  const evolucion: PuntoAhorro[] = [{ anio: 0, aportado: round2(aportado), capital: round2(capital), capitalReal: round2(capital) }];
  for (let m = 1; m <= meses; m++) {
    capital = capital * (1 + i) + Math.max(0, e.aportacionMensual);
    aportado += Math.max(0, e.aportacionMensual);
    if (m % 12 === 0 || m === meses) {
      const anio = m / 12;
      evolucion.push({ anio: round2(anio), aportado: round2(aportado), capital: round2(capital), capitalReal: round2(capital / Math.pow(1 + infl, anio)) });
    }
  }
  const final = evolucion[evolucion.length - 1];
  return {
    capitalFinal: final.capital,
    capitalFinalReal: final.capitalReal,
    totalAportado: final.aportado,
    rendimientos: round2(final.capital - final.aportado),
    evolucion,
  };
}

export interface Escenario {
  nombre: string;
  rentabilidadAnual: number;
}

/** Ejecuta la misma simulación con varias rentabilidades supuestas (p. ej., prudente, intermedio y optimista). */
export function simularEscenarios(e: Omit<EntradaAhorro, 'rentabilidadAnual'>, escenarios: Escenario[]): (Escenario & ResultadoAhorro)[] {
  return escenarios.map((s) => ({ ...s, ...simularAhorro({ ...e, rentabilidadAnual: s.rentabilidadAnual }) }));
}

/** Simulación de jubilación a partir de edades. */
export function simularJubilacion(
  e: Omit<EntradaAhorro, 'anios' | 'rentabilidadAnual'> & { edadActual: number; edadObjetivo: number },
  escenarios: Escenario[],
): (Escenario & ResultadoAhorro)[] {
  const anios = Math.max(0, e.edadObjetivo - e.edadActual);
  return simularEscenarios({ capitalInicial: e.capitalInicial, aportacionMensual: e.aportacionMensual, inflacionAnual: e.inflacionAnual, anios }, escenarios);
}

/** Fondo de emergencia: meses de gastos esenciales que se quieren cubrir y tiempo para reunirlo. */
export function fondoEmergencia(gastosMensuales: number, meses: number, ahorroActual = 0, ahorroMensual = 0) {
  const objetivo = round2(Math.max(0, gastosMensuales) * Math.max(0, meses));
  const falta = round2(Math.max(0, objetivo - Math.max(0, ahorroActual)));
  const mesesParaReunirlo = falta === 0 ? 0 : ahorroMensual > 0 ? Math.ceil(falta / ahorroMensual) : null;
  return { objetivo, falta, mesesParaReunirlo };
}
