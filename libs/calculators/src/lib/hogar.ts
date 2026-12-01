import { round2 } from '@ca/utilities';
import { AGUA_EMERGENCIA } from './parametros';

export interface EntradaAgua {
  adultos: number;
  ninos: number;
  /** Días de autonomía. Por defecto, 3 (objetivo de 72 horas de la UE). */
  dias?: number;
  /** Litros por persona y día. Por defecto, el mínimo de 1,5 l de la fuente verificada. */
  litrosPersonaDia?: number;
  /** Capacidad de cada envase, en litros, para calcular cuántos hacen falta. */
  litrosEnvase?: number;
}

export interface ResultadoAgua {
  personas: number;
  dias: number;
  litrosPersonaDia: number;
  litrosTotales: number;
  envases: number | null;
}

/**
 * Reserva de comida: cuántos días de comida hay que cubrir (personas × días). Las fuentes oficiales no dan cantidades por persona, solo el
 * tipo de alimentos (no perecederos y que no necesiten cocinarse), así que no se calculan gramos ni calorías.
 */
export function reservaComida(e: Pick<EntradaAgua, 'adultos' | 'ninos' | 'dias'>): { personas: number; dias: number; diasPersona: number } {
  const personas = Math.max(0, Math.floor(e.adultos)) + Math.max(0, Math.floor(e.ninos));
  const dias = Math.max(0, e.dias ?? AGUA_EMERGENCIA.diasAutosuficienciaUE);
  return { personas, dias, diasPersona: personas * dias };
}

/** Reserva mínima de agua para beber en una emergencia. */
export function reservaAgua(e: EntradaAgua): ResultadoAgua {
  const personas = Math.max(0, Math.floor(e.adultos)) + Math.max(0, Math.floor(e.ninos));
  const dias = Math.max(0, e.dias ?? AGUA_EMERGENCIA.diasAutosuficienciaUE);
  const litrosPersonaDia = Math.max(0, e.litrosPersonaDia ?? AGUA_EMERGENCIA.litrosPersonaDiaMinimo);
  const litrosTotales = round2(personas * dias * litrosPersonaDia);
  const envases = e.litrosEnvase && e.litrosEnvase > 0 ? Math.ceil(litrosTotales / e.litrosEnvase - 1e-9) : null;
  return { personas, dias, litrosPersonaDia, litrosTotales, envases };
}
