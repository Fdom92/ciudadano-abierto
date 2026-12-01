import { enlaceMunicipal, legacyLink } from './data';

describe('enlaces de la V10', () => {
  it('traduce rutas con parámetros', () => {
    expect(legacyLink('#datos?id=paro-anual&tema=Empleo')).toEqual({ path: '/datos', query: { id: 'paro-anual', tema: 'Empleo' } });
    expect(legacyLink('#inicio')).toEqual({ path: '/', query: {} });
    expect(legacyLink('#/cuentas')).toEqual({ path: '/cuentas', query: {} });
  });
});

describe('enlaceMunicipal', () => {
  it('lleva los territorios de la V10 al Observatorio Municipal', () => {
    expect(enlaceMunicipal('#territorios?id=MU-41091')).toBe('../observatorio-municipal/#/?m=MU-41091');
    expect(enlaceMunicipal('#territorios?id=PR-41')).toBe('../observatorio-municipal/');
    expect(enlaceMunicipal('#territorios')).toBe('../observatorio-municipal/');
    expect(enlaceMunicipal('#datos?id=paro-anual')).toBeNull();
  });
});
