/**
 * Frescura de una serie: compara su último periodo con la fecha actual y el retraso habitual de publicación.
 * Anual: el dato de un año suele publicarse entre uno y dos años después. Trimestral: uno o dos trimestres después.
 * Mensual («AAAA-MM»): uno o dos meses después.
 */
export type EstadoFrescura = 'al-dia' | 'revisar' | 'antigua' | 'sin-dato';

export interface Frescura {
  ultimo: string | null;
  frecuencia: 'anual' | 'trimestral' | 'mensual' | 'otra';
  /** Periodos (años, trimestres o meses) entre el último dato y la fecha actual. */
  retraso: number | null;
  estado: EstadoFrescura;
}

export const ESTADO_FRESCURA: Record<EstadoFrescura, string> = {
  'al-dia': 'Al día',
  revisar: 'Revisar',
  antigua: 'Desactualizada',
  'sin-dato': 'Sin dato',
};

/** Umbrales [al día hasta, revisar hasta] en periodos de retraso. */
const UMBRAL = { anual: [2, 3], trimestral: [2, 4], mensual: [2, 4] } as const;

export function frescura(labels: string[], values: (number | null | undefined)[], hoy: Date = new Date()): Frescura {
  let i = values.length - 1;
  while (i >= 0 && (values[i] === null || values[i] === undefined)) i--;
  if (i < 0) return { ultimo: null, frecuencia: 'otra', retraso: null, estado: 'sin-dato' };
  const ultimo = labels[i];
  const anio = hoy.getUTCFullYear();
  const trimestre = Math.floor(hoy.getUTCMonth() / 3) + 1;
  let m = /^(\d{4})$/.exec(ultimo);
  if (m) {
    const retraso = anio - Number(m[1]);
    return { ultimo, frecuencia: 'anual', retraso, estado: clasificar(retraso, UMBRAL.anual) };
  }
  m = /^(\d{4}) T([1-4])$/.exec(ultimo);
  if (m) {
    const retraso = (anio - Number(m[1])) * 4 + (trimestre - Number(m[2]));
    return { ultimo, frecuencia: 'trimestral', retraso, estado: clasificar(retraso, UMBRAL.trimestral) };
  }
  m = /^(\d{4})-(\d{2})$/.exec(ultimo);
  if (m) {
    const retraso = (anio - Number(m[1])) * 12 + (hoy.getUTCMonth() + 1 - Number(m[2]));
    return { ultimo, frecuencia: 'mensual', retraso, estado: clasificar(retraso, UMBRAL.mensual) };
  }
  return { ultimo, frecuencia: 'otra', retraso: null, estado: 'revisar' };
}

function clasificar(retraso: number, [ok, revisar]: readonly [number, number]): EstadoFrescura {
  return retraso <= ok ? 'al-dia' : retraso <= revisar ? 'revisar' : 'antigua';
}
