import { describe, expect, it } from 'vitest';
import calidad from '@ca/datos/calidad.json';
import historico from '@ca/datos/historico.json';
import { CATALOGO_SERIES, metaSerie, seriesDeFamilia } from './catalogo-series';

describe('catálogo de series', () => {
  const ids = [...historico.series, ...calidad.series].map((s) => s.id);

  it('cada serie publicada tiene metadatos y no sobra ninguna entrada', () => {
    expect(ids.filter((id) => !metaSerie(id))).toEqual([]);
    expect(Object.keys(CATALOGO_SERIES).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('las entradas son coherentes', () => {
    for (const [id, m] of Object.entries(CATALOGO_SERIES)) {
      expect(['nivel', 'tasa', 'indice', 'porcentaje', 'recuento'], id).toContain(m.medida);
      if (m.precios) expect(m.medida, id).toBe('nivel');
      if (m.precios === 'constantes' || m.medida === 'indice') expect(m.base, id).toMatch(/^\d{4}$/);
      expect(m.familia, id).toBeTruthy();
    }
  });

  it('clasifica precios, salarios y pensiones', () => {
    expect(metaSerie('inflacion-armonizada')).toMatchObject({ medida: 'tasa', precios: null, familia: 'precios' });
    expect(metaSerie('sueldo-medio')).toMatchObject({ medida: 'nivel', precios: 'corrientes', familia: 'salario' });
    expect(metaSerie('mediana-real')).toMatchObject({ precios: 'constantes', base: '2025' });
    expect(seriesDeFamilia('pension')).toContain('pension-media-jubilacion');
  });
});
