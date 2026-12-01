import { round2 } from '@ca/utilities';

/**
 * Cálculos de poder adquisitivo a partir de una serie de inflación anual (en %), por ejemplo
 * la serie `inflacion-armonizada` del Observatorio. No rellena años sin dato: si falta alguno, devuelve `null`.
 */
export type SerieAnual = Record<string, number | null | undefined>;

/**
 * Factor de precios entre el año `desde` y el año `hasta`: producto de (1 + tasa) de los años `desde + 1` a `hasta`.
 * Es decir, compara niveles medios de precios de ambos años.
 *
 * Las tasas oficiales se publican redondeadas (Eurostat: un decimal) y al encadenarlas el redondeo se acumula, así que el resultado
 * puede diferir en alguna centésima del cociente directo de los índices de precios.
 */
export function factorPrecios(tasas: SerieAnual, desde: number, hasta: number): number | null {
  if (desde === hasta) return 1;
  const [a, b] = desde < hasta ? [desde, hasta] : [hasta, desde];
  let f = 1;
  for (let y = a + 1; y <= b; y++) {
    const t = tasas[String(y)];
    if (typeof t !== 'number' || !Number.isFinite(t)) return null;
    f *= 1 + t / 100;
  }
  return desde < hasta ? f : 1 / f;
}

export interface ResultadoPoderAdquisitivo {
  /** Inflación acumulada entre los dos años, en %. */
  inflacionAcumulada: number;
  /** Importe de `hasta` con el mismo poder de compra que `importe` en `desde`. */
  equivalente: number;
  /** Si se indica `importeFinal`: variación real del poder adquisitivo, en %. */
  variacionReal: number | null;
  /** Subida nominal necesaria, en %, para mantener el poder adquisitivo. */
  subidaNecesaria: number;
}

export function poderAdquisitivo(tasas: SerieAnual, importe: number, desde: number, hasta: number, importeFinal?: number): ResultadoPoderAdquisitivo | null {
  const f = factorPrecios(tasas, desde, hasta);
  if (f === null) return null;
  return {
    inflacionAcumulada: round2((f - 1) * 100),
    equivalente: round2(importe * f),
    variacionReal: importeFinal === undefined || importe <= 0 ? null : round2((importeFinal / (importe * f) - 1) * 100),
    subidaNecesaria: round2((f - 1) * 100),
  };
}

/** Años consecutivos para los que hay tasa, empezando en el primero disponible. */
export function aniosDisponibles(tasas: SerieAnual): number[] {
  return Object.keys(tasas)
    .filter((k) => /^\d{4}$/.test(k) && typeof tasas[k] === 'number')
    .map(Number)
    .sort((a, b) => a - b);
}
