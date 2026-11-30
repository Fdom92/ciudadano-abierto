/**
 * Lo que preocupa a los españoles según el barómetro mensual del CIS (`percepcion.json`, scripts/data/actualizar-cis.py),
 * para ponerlo al lado de lo que dicen los datos de cada pilar. Es una encuesta de opinión, no una medición de la situación.
 */
export interface ProblemaCIS {
  nombre: string;
  /** % que lo cita como el principal problema. */
  primero: number;
  /** % que lo cita entre los tres principales. */
  total: number;
}

export interface Percepcion {
  actualizado: string;
  fuente: { nombre: string; web: string };
  pregunta: string;
  nota: string;
  /** `muestra`: personas entrevistadas. */
  barometros: { estudio: string; titulo: string; mes: string; url: string; muestra?: number | null; problemas: ProblemaCIS[] }[];
}

/** Problemas del CIS (nombre literal) que corresponden a cada pilar. */
export const PROBLEMAS_POR_PILAR: Record<string, string[]> = {
  bolsillo: [
    'La crisis económica, los problemas de índole económica',
    'La subida de tarifas energéticas, crisis energética',
    'Las desigualdades, incluida la de género, diferencias de clases, la pobreza',
  ],
  trabajo: ['Los problemas relacionados con la calidad del empleo', 'El paro', 'Los problemas relacionados con los/as autónomos/as'],
  vivienda: ['La vivienda', 'La ocupación de viviendas'],
  pensiones: ['Las pensiones'],
  servicios: ['La sanidad', 'La inmigración', 'La educación', 'El funcionamiento de los servicios públicos'],
  dinero: ['La subida de los impuestos'],
  gobierno: [
    'La corrupción y el fraude',
    'Los problemas políticos en general',
    'El Gobierno y partidos o políticos/as concretos/as',
    'El funcionamiento de la democracia',
  ],
};

export interface Preocupacion extends ProblemaCIS {
  /** Puesto entre todos los problemas del último barómetro (1 = el más citado). */
  puesto: number;
  /** Total de problemas citados en el último barómetro. */
  de: number;
  /** % entre los tres principales en cada barómetro guardado. */
  evolucion: { mes: string; total: number }[];
}

/** Problemas de un pilar en el último barómetro, de más a menos citado, con su evolución. */
export function preocupaciones(p: Percepcion | undefined, pilar: string): Preocupacion[] {
  const ultimo = p?.barometros.at(-1);
  if (!p || !ultimo) return [];
  const orden = [...ultimo.problemas].sort((a, b) => b.total - a.total);
  return (PROBLEMAS_POR_PILAR[pilar] ?? [])
    .map((nombre) => orden.find((x) => x.nombre === nombre))
    .filter((x): x is ProblemaCIS => !!x)
    .map((x) => ({
      ...x,
      puesto: orden.indexOf(x) + 1,
      de: orden.length,
      evolucion: p.barometros.flatMap((b) => {
        const v = b.problemas.find((y) => y.nombre === x.nombre);
        return v ? [{ mes: b.mes, total: v.total }] : [];
      }),
    }))
    .sort((a, b) => b.total - a.total);
}

/** Los `n` problemas más citados en el último barómetro. */
export function principalesProblemas(p: Percepcion | undefined, n = 6): ProblemaCIS[] {
  return [...(p?.barometros.at(-1)?.problemas ?? [])].sort((a, b) => b.total - a.total).slice(0, n);
}
