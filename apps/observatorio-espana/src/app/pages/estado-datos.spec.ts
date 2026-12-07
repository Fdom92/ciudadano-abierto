import { CIFRAS_NORMATIVA } from '@ca/calculators';
import { filasCifras } from './estado-datos';

describe('Estado de los datos: cifras de la ley', () => {
  const hoy = new Date(2026, 11, 7);

  it('pone primero las que caducan pronto, por fecha de fin, y luego el resto', () => {
    const filas = filasCifras(CIFRAS_NORMATIVA, hoy, false);
    expect(filas).toHaveLength(CIFRAS_NORMATIVA.length);
    const estados = filas.map((f) => f.k.estado);
    expect(estados.filter((e) => e === 'caduca-pronto')).toHaveLength(10);
    expect(estados.indexOf('vigente')).toBeGreaterThan(estados.lastIndexOf('caduca-pronto'));
  });

  it('con «solo lo que hay que revisar» oculta las vigentes', () => {
    expect(filasCifras(CIFRAS_NORMATIVA, hoy, true).every((f) => f.k.estado !== 'vigente')).toBe(true);
  });

  it('en enero de 2027 las diez del año 2026 aparecen caducadas', () => {
    expect(filasCifras(CIFRAS_NORMATIVA, new Date(2027, 0, 2), true).filter((f) => f.k.estado === 'caducada')).toHaveLength(10);
  });
});
