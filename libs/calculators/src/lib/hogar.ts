import { round2 } from '@ca/utilities';
import { AGUA_EMERGENCIA } from './params-2026';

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

/** Reserva mínima de agua para beber en una emergencia. */
export function reservaAgua(e: EntradaAgua): ResultadoAgua {
  const personas = Math.max(0, Math.floor(e.adultos)) + Math.max(0, Math.floor(e.ninos));
  const dias = Math.max(0, e.dias ?? AGUA_EMERGENCIA.diasAutosuficienciaUE);
  const litrosPersonaDia = Math.max(0, e.litrosPersonaDia ?? AGUA_EMERGENCIA.litrosPersonaDiaMinimo);
  const litrosTotales = round2(personas * dias * litrosPersonaDia);
  const envases = e.litrosEnvase && e.litrosEnvase > 0 ? Math.ceil(litrosTotales / e.litrosEnvase - 1e-9) : null;
  return { personas, dias, litrosPersonaDia, litrosTotales, envases };
}
