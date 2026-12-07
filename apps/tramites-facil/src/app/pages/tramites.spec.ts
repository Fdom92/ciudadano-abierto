import { searchItems } from '@ca/search';
import { tramitePorId as porId, TRAMITES } from '@ca/data-access';

describe('guías de trámites', () => {
  it('tienen id único, pasos, fuentes oficiales y fecha de revisión', () => {
    expect(new Set(TRAMITES.map((t) => t.id)).size).toBe(TRAMITES.length);
    for (const t of TRAMITES) {
      expect(t.pasos.length).toBeGreaterThan(1);
      expect(t.fuentes.length).toBeGreaterThan(0);
      for (const f of [...t.fuentes, ...t.enlaces]) expect(f.url).toMatch(/^https:\/\//);
      expect(t.revisado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it('encuentra cada guía por su necesidad', () => {
    const buscar = (q: string) =>
      searchItems(
        TRAMITES.map((t) => ({ ...t, title: t.titulo, keywords: t.palabras })),
        q,
        3,
      )[0]?.item.id;
    expect(buscar('renovar dni')).toBe('renovar-dni');
    expect(buscar('dias cotizados')).toBe('vida-laboral');
    expect(buscar('firma electronica')).toBe('certificado-digital');
    expect(buscar('clave pin')).toBe('clave');
    expect(buscar('renovar pasaporte')).toBe('renovar-pasaporte');
    expect(buscar('certificado movil')).toBe('certificado-digital-movil');
    expect(buscar('puntos del carne')).toBe('carpeta-ciudadana');
    expect(buscar('certificado de penales')).toBe('antecedentes-penales');
    expect(buscar('empadronarme')).toBe('empadronamiento');
    expect(buscar('tarjeta sanitaria')).toBe('tarjeta-sanitaria');
  });
  it('porId', () => {
    expect(porId('clave')?.titulo).toBe('Registrarse en Cl@ve');
    expect(porId('nada')).toBeUndefined();
  });
});
