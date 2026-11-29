/**
 * Persistencia local con prefijo común. Nada sale del navegador: no hay servidor.
 * Todas las claves del ecosistema empiezan por `ca:` para poder exportarlas o borrarlas juntas.
 */
export const PREFIX = 'ca:';

export type Validator<T> = (value: unknown) => value is T;

function store(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // Navegación privada o almacenamiento bloqueado.
  }
}

/** Lee y valida un valor; si falta, está corrupto o no pasa la validación, devuelve `fallback`. */
export function readLocal<T>(key: string, validate: Validator<T>, fallback: T): T {
  const raw = store()?.getItem(PREFIX + key);
  if (raw == null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

/** Guarda un valor. Devuelve `false` si el navegador no permite guardar (cuota, modo privado). */
export function writeLocal(key: string, value: unknown): boolean {
  try {
    const s = store();
    if (!s) return false;
    s.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(key: string): void {
  store()?.removeItem(PREFIX + key);
}

function ownKeys(scope = ''): string[] {
  const s = store();
  if (!s) return [];
  const keys: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX + scope)) keys.push(k.slice(PREFIX.length));
  }
  return keys;
}

/** Copia de seguridad de las claves de un ámbito (p. ej. `economia-familiar:`). */
export function exportLocal(scope = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of ownKeys(scope)) {
    try {
      out[key] = JSON.parse(store()?.getItem(PREFIX + key) ?? 'null');
    } catch {
      /* clave corrupta: no se exporta */
    }
  }
  return out;
}

/**
 * Restaura una copia. Solo acepta claves del ámbito indicado y valores que pasen `validate`;
 * devuelve las claves importadas. No borra nada si la copia no es válida.
 */
export function importLocal(
  backup: unknown,
  scope: string,
  validate: (key: string, value: unknown) => boolean,
): string[] {
  if (!backup || typeof backup !== 'object' || Array.isArray(backup)) throw new Error('Copia no válida');
  const entries = Object.entries(backup as Record<string, unknown>);
  if (entries.some(([k, v]) => !k.startsWith(scope) || !validate(k, v))) throw new Error('Copia no válida');
  for (const [k, v] of entries) if (!writeLocal(k, v)) throw new Error('No se pudo guardar la copia');
  return entries.map(([k]) => k);
}

/** Elimina todas las claves de un ámbito (o del ecosistema si `scope` está vacío). */
export function clearLocal(scope = ''): number {
  const keys = ownKeys(scope);
  keys.forEach(removeLocal);
  return keys.length;
}
