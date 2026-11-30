/** Fuentes citadas por clave en `contrastes.sources`: [etiqueta, url, descripción]. */
import type { SourceMap } from '@ca/observatorio';
export type { SourceMap };

export function resolveRefs(ids: string[] | undefined, map: SourceMap | undefined): { label: string; url: string }[] {
  return (ids ?? []).flatMap((id) => {
    const s = map?.[id];
    return s && /^https?:\/\//.test(s[1]) ? [{ label: s[0], url: s[1] }] : [];
  });
}

/** Clase de etiqueta neutra según el estado (nunca colores de partido). */
export function statusClass(status: string): string {
  if (/^(Cumplido|Mayormente verdadera)$/.test(status)) return 'ca-tag ok';
  if (/^(Incumplido|Incorrecta)$/.test(status)) return 'ca-tag bad';
  return 'ca-tag warn';
}
