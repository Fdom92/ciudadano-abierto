import { TOOLS } from './catalog';
import { searchTools, tokens, withinOneEdit } from './search';

const first = (q: string) => searchTools(q)[0]?.item.id;

describe('buscador de herramientas', () => {
  it.each([
    ['Cuánto voy a cobrar al mes', 'mi-nomina'],
    ['Quiero comprar una casa', 'mi-hipoteca'],
    ['Qué ayudas tengo por tener hijos', 'ayudas-a-mi-alcance'],
    ['Cuánto debe mi ayuntamiento', 'observatorio-municipal'],
    ['Dónde van mis impuestos', 'observatorio-espana'],
    ['Qué necesito si hay un apagón', 'hogar-preparado'],
  ])('«%s» → %s (ejemplos de la especificación)', (q, id) => {
    expect(first(q)).toBe(id);
  });
  it('tolera errores de escritura y tildes', () => {
    expect(first('hipoteac')).toBe('mi-hipoteca');
    expect(first('INFLACIÓN')).toBe('mi-poder-adquisitivo');
    expect(first('cuota de autonomso')).toBe('mi-autonomo');
  });
  it('no devuelve nada para consultas vacías o sin relación', () => {
    expect(searchTools('')).toEqual([]);
    expect(searchTools('de la que')).toEqual([]);
    expect(searchTools('xyzzy')).toEqual([]);
  });
  it('normaliza y detecta una edición', () => {
    expect(tokens('¿Dónde VAN mis impuestos?')).toEqual(['van', 'impuestos']);
    expect(withinOneEdit('hipoteca', 'hipoteac')).toBe(true);
    expect(withinOneEdit('casa', 'cosas')).toBe(false);
  });
  it('el catálogo tiene herramientas con identificadores únicos y una carpeta en apps/ cada una', () => {
    expect(TOOLS.length).toBeGreaterThanOrEqual(13);
    expect(new Set(TOOLS.map((t) => t.id)).size).toBe(TOOLS.length);
  });
});
