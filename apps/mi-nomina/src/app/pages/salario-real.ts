import { aniosDisponibles, calcularNomina, EJERCICIO, factorPrecios, ResultadoNomina, SerieAnual } from '@ca/calculators';
import { aEntrada, Persona } from './person';

/** Año con el que se compara: el único anterior con IRPF y cotización verificados en el BOE. */
export const ANIO_COMPARACION = 2019;

export interface IgualSalarioReal {
  /** Último año con inflación publicada. */
  hasta: number;
  /** Cuánto han subido los precios entre ANIO_COMPARACION y `hasta` (1,2 = +20 %). */
  factor: number;
  /** Sueldo bruto de ANIO_COMPARACION con el mismo poder de compra que el de hoy. */
  brutoAntes: number;
  antes: ResultadoNomina;
  /** Neto de ANIO_COMPARACION pasado a euros de `hasta`. */
  netoAntesHoy: number;
  /** Cotizaciones y retención sobre el bruto, en %. */
  descuentosAntes: number;
  descuentosAhora: number;
  /** Neto de hoy menos neto de entonces en euros de hoy: negativo si hoy se lleva menos a casa. */
  diferenciaNeto: number;
}

const descuentos = (r: ResultadoNomina) => ((r.cotizacionAnual + r.retencion.importe) / r.brutoAnual) * 100;

/**
 * El mismo sueldo real con las reglas de ANIO_COMPARACION: el bruto de hoy se descuenta con la inflación
 * y la persona tiene la misma edad y la misma familia (los años de nacimiento se desplazan).
 * Devuelve null sin inflación suficiente, con retribución flexible (no verificada para ese año) o si el cálculo no es posible.
 */
export function igualSalarioReal(p: Persona, ahora: ResultadoNomina, inflacion: SerieAnual): IgualSalarioReal | null {
  if (p.brutoAnual <= 0 || ahora.flexible.total > 0) return null;
  const hasta = Math.min(EJERCICIO, aniosDisponibles(inflacion).at(-1) ?? 0);
  const factor = hasta > ANIO_COMPARACION ? factorPrecios(inflacion, ANIO_COMPARACION, hasta) : null;
  if (!factor) return null;
  const brutoAntes = Math.round(p.brutoAnual / factor);
  const desfase = EJERCICIO - ANIO_COMPARACION;
  const e = aEntrada({ ...p, brutoAnual: brutoAntes, flexible: {} });
  try {
    const antes = calcularNomina(
      {
        ...e,
        anioNacimiento: e.anioNacimiento - desfase,
        descendientes: e.descendientes?.map((d) => ({ ...d, anioNacimiento: d.anioNacimiento - desfase })),
      },
      ANIO_COMPARACION,
    );
    const netoAntesHoy = antes.netoAnual * factor;
    return {
      hasta,
      factor,
      brutoAntes,
      antes,
      netoAntesHoy,
      descuentosAntes: descuentos(antes),
      descuentosAhora: descuentos(ahora),
      diferenciaNeto: ahora.netoAnual - netoAntesHoy,
    };
  } catch {
    return null;
  }
}
