import { ITINERARIOS } from '@ca/data-access';
import { searchItems } from '@ca/search';
import { SITUACIONES } from './home';
import { resolverItinerario, resolverPaso } from './itinerarios';

describe('itinerarios «¿Qué hago si…?» (data/contenido/itinerarios.json)', () => {
  it('son los tres de la 1.5, con id único', () => {
    expect(ITINERARIOS.map((i) => i.id)).toEqual(['tengo-un-hijo', 'me-quedo-en-paro', 'me-independizo']);
  });
  it('la portada enlaza los mismos, con su título', () => {
    expect(SITUACIONES).toEqual(ITINERARIOS.map((i) => ({ id: i.id, titulo: i.titulo, palabras: i.palabras })));
  });
  it('cada paso remite a un derecho, un trámite o una herramienta que existen', () => {
    for (const i of ITINERARIOS) for (const f of i.fases) for (const p of f.pasos) expect(resolverPaso(p), `${i.id}: ${p.tipo} ${p.ref}`).toBeDefined();
  });
  it('los pasos de trámites y herramientas dicen qué hacer; los derechos traen su artículo', () => {
    const fases = resolverItinerario(ITINERARIOS[0]);
    const trabajo = fases[0].pasos[0];
    expect(trabajo.tipo).toBe('derecho');
    expect(trabajo.fuente?.url).toMatch(/^https:\/\/www\.boe\.es\//);
    const papeles = fases[2].pasos[0];
    expect(papeles.enlace.url).toBe('../tramites-facil/#/empadronamiento');
  });
  it('un paso con una ficha que no existe no se resuelve', () => {
    expect(resolverPaso({ tipo: 'tramite', ref: 'no-existe' })).toBeUndefined();
    expect(resolverPaso({ tipo: 'herramienta', ref: 'no-existe' })).toBeUndefined();
  });
  it('se encuentran por la situación', () => {
    // La misma búsqueda que hace la portada sobre SITUACIONES.
    const buscar = (q: string) =>
      searchItems(
        SITUACIONES.map((i) => ({ ...i, title: i.titulo, keywords: i.palabras })),
        q,
        1,
      )[0]?.item.id;
    expect(buscar('me han despedido')).toBe('me-quedo-en-paro');
    expect(buscar('vamos a tener un bebe')).toBe('tengo-un-hijo');
    expect(buscar('me voy de alquiler')).toBe('me-independizo');
  });
});
