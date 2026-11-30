import { legacyLink } from './data';

describe('enlaces de la V10', () => {
  it('traduce rutas con parámetros', () => {
    expect(legacyLink('#datos?id=paro-anual&tema=Empleo')).toEqual({ path: '/datos', query: { id: 'paro-anual', tema: 'Empleo' } });
    expect(legacyLink('#inicio')).toEqual({ path: '/', query: {} });
    expect(legacyLink('#/cuentas')).toEqual({ path: '/cuentas', query: {} });
  });
});
