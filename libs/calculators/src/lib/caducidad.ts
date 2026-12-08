/**
 * Caducidad de las cifras de la ley (`data/normativa/`): si el periodo vigente de un fichero sigue siendo el del momento actual.
 *
 * Una sola regla para todos los sitios que avisan: «Estado de los datos», las calculadoras y el workflow semanal de GitHub
 * (`scripts/data/cifras-por-revisar.mts`). Por eso este fichero no importa nada: Node lo ejecuta tal cual, sin compilar.
 *
 * Regla, para el periodo vigente y la fecha de hoy:
 * - `caducada`: su `vigencia.hasta` ya pasó o su `ejercicio` es anterior al año actual (si hay `hasta`, manda sobre `ejercicio`).
 * - `caduca-pronto`: quedan `DIAS_AVISO` días o menos hasta su fin (el día `hasta`, o el 31/12 de su ejercicio, aún es vigente).
 * - `revisar`: no tiene año ni fecha de fin y su fuente se consultó hace más de `MESES_REVISION` meses.
 * - `vigente`: en otro caso.
 */

export type EstadoCaducidad = 'caducada' | 'caduca-pronto' | 'revisar' | 'vigente';

/** Días de antelación con los que se avisa de que una cifra va a caducar. */
export const DIAS_AVISO = 45;
/** Meses tras los que conviene volver a leer en su fuente una norma sin fecha de fin. */
export const MESES_REVISION = 12;

export const ETIQUETA_CADUCIDAD: Record<EstadoCaducidad, string> = {
  caducada: 'Caducada',
  'caduca-pronto': 'Caduca pronto',
  revisar: 'Revisar en la fuente',
  vigente: 'Vigente',
};

/** Orden de presentación: primero lo más urgente. */
export const ORDEN_CADUCIDAD: EstadoCaducidad[] = ['caducada', 'caduca-pronto', 'revisar', 'vigente'];

/** Lo que la regla necesita de un periodo de `data/normativa/`. */
export interface PeriodoFechado {
  ejercicio?: number;
  vigencia?: { desde?: string; hasta?: string };
  fuente: { consultado: string };
}

export interface Caducidad {
  estado: EstadoCaducidad;
  /** Último día vigente (ISO), si el periodo tiene año o fecha de fin. */
  fin?: string;
  /** Días que quedan hasta `fin`: 0 el último día, negativo si ya pasó. */
  dias?: number;
}

/** Una cifra de la ley con su tema, para listarla. */
export interface CifraNormativa {
  id: string;
  titulo: string;
  periodo: PeriodoFechado & { fuente: { titulo: string; url?: string; consultado: string } };
}

const DIA = 86_400_000;
const dos = (n: number) => String(n).padStart(2, '0');
/** Fecha ISO de un instante, según el calendario local (sin horas ni zona). */
const isoLocal = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
/** Días entre dos fechas ISO. */
const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA);
/** dd/mm/aaaa a partir de una fecha ISO. */
export const fechaEs = (iso: string) => iso.split('-').reverse().join('/');

/** Fecha ISO en que empieza un periodo: su `vigencia.desde` o el 1 de enero de su ejercicio (`undefined` si no consta). */
const inicio = (p: PeriodoFechado) => p.vigencia?.desde ?? (p.ejercicio ? `${p.ejercicio}-01-01` : undefined);

/**
 * Periodo en vigor hoy: el último de la lista que ya ha empezado (o que no dice cuándo empieza). Así, un periodo añadido por adelantado
 * (el SMI del año que viene) no se aplica antes de tiempo. Si ninguno ha empezado aún, el primero.
 */
export function periodoEnVigor<P extends PeriodoFechado>(periodos: P[], hoy: Date): P | undefined {
  const hoyIso = isoLocal(hoy);
  for (let i = periodos.length - 1; i >= 0; i--) if ((inicio(periodos[i]) ?? '') <= hoyIso) return periodos[i];
  return periodos[0];
}

export function caducidad(p: PeriodoFechado, hoy: Date): Caducidad {
  const fin = p.vigencia?.hasta ?? (p.ejercicio !== undefined ? `${p.ejercicio}-12-31` : undefined);
  const hoyIso = isoLocal(hoy);
  if (fin === undefined) {
    const limite = new Date(Date.parse(p.fuente.consultado));
    limite.setUTCMonth(limite.getUTCMonth() + MESES_REVISION);
    return { estado: limite.toISOString().slice(0, 10) < hoyIso ? 'revisar' : 'vigente' };
  }
  const dias = diasEntre(hoyIso, fin);
  const estado: EstadoCaducidad = dias < 0 ? 'caducada' : dias <= DIAS_AVISO ? 'caduca-pronto' : 'vigente';
  return { estado, fin, dias };
}

/** Texto para la persona usuaria si alguna de las cifras que usa una herramienta ha caducado; `null` si no. */
export function avisoCaducidad(cifras: PeriodoFechado[], hoy: Date): string | null {
  // Se cita la que acabó antes: por su año si acabó con él, por su fecha de fin si la tiene.
  const primera = cifras
    .map((c) => ({ c, k: caducidad(c, hoy) }))
    .filter(({ k }) => k.estado === 'caducada')
    .sort((a, b) => (a.k.fin as string).localeCompare(b.k.fin as string))[0];
  if (!primera) return null;
  if (primera.c.vigencia?.hasta === undefined && primera.c.ejercicio !== undefined) {
    return `Calculado con las cifras de ${primera.c.ejercicio}; las de ${hoy.getFullYear()} aún no están incorporadas.`;
  }
  return `Calculado con cifras vigentes hasta el ${fechaEs(primera.k.fin as string)}; las nuevas aún no están incorporadas.`;
}

/** Lista en Markdown de las cifras caducadas o que caducan pronto (vacía si no hay ninguna), para GitHub. */
export function informeCaducidad(cifras: CifraNormativa[], hoy: Date): string {
  return cifras
    .map((c) => ({ c, k: caducidad(c.periodo, hoy) }))
    .filter(({ k }) => k.estado === 'caducada' || k.estado === 'caduca-pronto')
    .sort((a, b) => ORDEN_CADUCIDAD.indexOf(a.k.estado) - ORDEN_CADUCIDAD.indexOf(b.k.estado) || (a.k.fin ?? '').localeCompare(b.k.fin ?? ''))
    .map(({ c, k }) => {
      const f = c.periodo.fuente;
      const fuente = f.url ? `[${f.titulo}](${f.url})` : f.titulo;
      return `- **${c.titulo}**: ${ETIQUETA_CADUCIDAD[k.estado]} (${fechaEs(k.fin as string)}) · ${fuente}`;
    })
    .join('\n');
}
