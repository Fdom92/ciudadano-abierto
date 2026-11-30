import { formatNumber } from '@ca/utilities';
import { Serie, ultimoIndice } from './data';

/** Último valor con dato, con formato español («Sin dato» si no hay). */
export function ultimoValor(s: Serie, digitos = 2): string {
  const i = ultimoIndice(s.values);
  return i < 0 ? 'Sin dato' : formatNumber(s.values[i] as number, digitos);
}

/** Periodo del último valor con dato. */
export function ultimoPeriodo(s: Serie): string {
  const i = ultimoIndice(s.values);
  return i < 0 ? '' : s.labels[i];
}

/** Serie como puntos para las gráficas (España o UE-27), sin rellenar huecos. */
export function puntosSerie(s: Serie, ue = false): { label: string; value: number | null }[] {
  return s.labels.map((label, i) => ({ label, value: (ue ? s.euValues?.[i] : s.values[i]) ?? null }));
}
