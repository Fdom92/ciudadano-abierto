/**
 * Carga de datasets estáticos publicados en `<raíz del sitio>/datos/`.
 * No hay servidor propio: los JSON se sirven desde GitHub Pages y el service worker
 * conserva la última copia válida para uso sin conexión.
 */
export class DatasetError extends Error {
  constructor(
    public readonly dataset: string,
    message: string,
  ) {
    super(message);
  }
}

export async function fetchDataset<T>(name: string, baseUrl: string, fetcher: typeof fetch = fetch): Promise<T> {
  // Un nivel de carpeta como mucho (p. ej., «municipios/pr-28»): nunca «..» ni rutas absolutas.
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(name)) throw new DatasetError(name, 'Nombre de dataset no válido');
  let response: Response;
  try {
    response = await fetcher(new URL(`${name}.json`, baseUrl).toString());
  } catch {
    throw new DatasetError(name, 'Sin conexión y sin copia local de los datos');
  }
  if (!response.ok) throw new DatasetError(name, `No se pudo cargar ${name} (${response.status})`);
  return (await response.json()) as T;
}
