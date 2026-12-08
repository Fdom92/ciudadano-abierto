import catalogo from '@ca/datos/catalogo-series.json';

/**
 * Metadatos de cada serie de `historico.json` y `calidad.json` (`data/catalogo-series.json`).
 * Dicen qué mide cada serie para combinarlas sin errores: no se deflacta una tasa ni se divide un porcentaje entre euros.
 */
export type Medida = 'nivel' | 'tasa' | 'indice' | 'porcentaje' | 'recuento';

export interface MetaSerie {
  /** nivel: magnitud (euros, años…); tasa: variación anual en %; indice: número índice; porcentaje: proporción; recuento: personas, hogares… */
  medida: Medida;
  /** Solo en niveles en euros: corrientes (sin descontar la inflación) o constantes (de un año base). */
  precios: 'corrientes' | 'constantes' | null;
  frecuencia: 'anual' | 'trimestral';
  /** Año base de un índice o de unos euros constantes. */
  base?: string;
  /** Agrupa medidas alternativas de lo mismo (precios, salario, pension, renta, pobreza…). */
  familia: string;
}

export const CATALOGO_SERIES = catalogo as Record<string, MetaSerie>;

export function metaSerie(id: string): MetaSerie | undefined {
  return CATALOGO_SERIES[id];
}

/** Ids de las series de una familia, en el orden del catálogo. */
export function seriesDeFamilia(familia: string): string[] {
  return Object.keys(CATALOGO_SERIES).filter((id) => CATALOGO_SERIES[id].familia === familia);
}
