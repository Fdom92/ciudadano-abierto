import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Origen de los datos: una carpeta local (por defecto, `data/` del repositorio) o la URL de la carpeta `datos/`
 * del sitio publicado, indicada con la variable de entorno CA_DATOS.
 */
export function origenDatos(): string {
  if (process.env['CA_DATOS']) return process.env['CA_DATOS'];
  // Tanto desde apps/mcp/src (desarrollo) como desde dist/apps/mcp (build), la raíz del repositorio está tres niveles arriba.
  return resolve(dirname(fileURLToPath(import.meta.url)), '../../../data');
}

export type Cargador = (nombre: string) => Promise<unknown>;

/** Carga un fichero de datos por nombre, desde disco o por HTTP, y lo guarda en memoria. */
export function crearCargador(origen = origenDatos()): Cargador {
  const cache = new Map<string, Promise<unknown>>();
  const leer = async (nombre: string): Promise<unknown> => {
    if (!/^[a-z0-9-]+$/.test(nombre)) throw new Error(`Nombre de conjunto de datos no válido: ${nombre}`);
    if (/^https?:\/\//.test(origen)) {
      const r = await fetch(new URL(`${nombre}.json`, origen.endsWith('/') ? origen : origen + '/'));
      if (!r.ok) throw new Error(`No se pudo descargar ${nombre}.json (${r.status})`);
      return r.json();
    }
    return JSON.parse(await readFile(join(origen, `${nombre}.json`), 'utf8'));
  };
  return (nombre) => {
    let p = cache.get(nombre);
    if (!p) {
      p = leer(nombre);
      p.catch(() => cache.delete(nombre));
      cache.set(nombre, p);
    }
    return p;
  };
}
