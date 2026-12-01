import { searchItems } from '@ca/search';
import { DERECHOS } from '@ca/data-access';

const buscar = (q: string) =>
  searchItems(
    DERECHOS.map((d) => ({ ...d, title: d.pregunta, keywords: d.palabras })),
    q,
    5,
  ).map((h) => h.item.id);

describe('derechos', () => {
  it('cada respuesta tiene un identificador único y enlaza a su texto consolidado en el BOE', () => {
    expect(new Set(DERECHOS.map((d) => d.id)).size).toBe(DERECHOS.length);
    for (const d of DERECHOS) {
      expect(d.url).toMatch(/^https:\/\/www\.boe\.es\/buscar\/act\.php\?id=BOE-A-/);
      expect(d.respuesta.length).toBeGreaterThan(0);
      expect(d.pregunta.endsWith('?')).toBe(true);
    }
  });
  it('el buscador encuentra los temas de trabajo, alquiler y compras', () => {
    expect(buscar('vacaciones')[0]).toBe('vacaciones');
    expect(buscar('me suben el alquiler')).toContain('alquiler-subida');
    expect(buscar('devolver una compra por internet')).toContain('devolucion-online');
    expect(buscar('fianza')[0]).toBe('alquiler-fianza');
  });
});
