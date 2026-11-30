import { fetchDataset, DatasetError } from './fetch';
import { DATASETS } from './datasets';

describe('fetchDataset', () => {
  it('resuelve la URL relativa a la base de datos', async () => {
    const calls: string[] = [];
    const fake = (async (url: string) => {
      calls.push(url);
      return new Response('{"ok":1}');
    }) as unknown as typeof fetch;
    await expect(fetchDataset('historico', 'https://x.github.io/repo/datos/', fake)).resolves.toEqual({ ok: 1 });
    expect(calls[0]).toBe('https://x.github.io/repo/datos/historico.json');
  });
  it('rechaza nombres no válidos y errores HTTP', async () => {
    await expect(fetchDataset('../x', 'https://a/')).rejects.toBeInstanceOf(DatasetError);
    const notFound = (async () => new Response('', { status: 404 })) as unknown as typeof fetch;
    await expect(fetchDataset('x', 'https://a/', notFound)).rejects.toThrow('404');
  });
  it('documenta todos los campos obligatorios de cada dataset', () => {
    for (const d of Object.values(DATASETS)) {
      expect(d.sources.length).toBeGreaterThan(0);
      for (const k of ['title', 'publisher', 'updated', 'period', 'unit', 'method', 'limitations'] as const) expect(d[k]).toBeTruthy();
      expect(d.schemaVersion).toBeGreaterThan(0);
    }
  });
});
