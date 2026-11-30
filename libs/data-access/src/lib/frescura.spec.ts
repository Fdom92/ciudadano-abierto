import { frescura } from './frescura';

const hoy = new Date(Date.UTC(2026, 10, 30)); // 30/11/2026, cuarto trimestre

describe('frescura de las series', () => {
  it('series anuales según el retraso habitual', () => {
    expect(frescura(['2024', '2025'], [1, 2], hoy)).toMatchObject({ ultimo: '2025', frecuencia: 'anual', retraso: 1, estado: 'al-dia' });
    expect(frescura(['2024'], [1], hoy).estado).toBe('al-dia');
    expect(frescura(['2023'], [1], hoy).estado).toBe('revisar');
    expect(frescura(['2021'], [1], hoy).estado).toBe('antigua');
  });
  it('series trimestrales', () => {
    expect(frescura(['2026 T3'], [1], hoy)).toMatchObject({ frecuencia: 'trimestral', retraso: 1, estado: 'al-dia' });
    expect(frescura(['2025 T4'], [1], hoy).estado).toBe('revisar');
    expect(frescura(['2025 T3'], [1], hoy).estado).toBe('antigua');
  });
  it('series mensuales', () => {
    expect(frescura(['2026-11'], [1], hoy)).toMatchObject({ frecuencia: 'mensual', retraso: 0, estado: 'al-dia' });
    expect(frescura(['2026-08'], [1], hoy).estado).toBe('revisar');
    expect(frescura(['2026-05'], [1], hoy).estado).toBe('antigua');
  });
  it('ignora huecos finales y reconoce series sin dato o con periodos especiales', () => {
    expect(frescura(['2025', '2026'], [1, null], hoy).ultimo).toBe('2025');
    expect(frescura(['2025'], [null], hoy).estado).toBe('sin-dato');
    expect(frescura(['2025-P'], [1], hoy)).toMatchObject({ frecuencia: 'otra', estado: 'revisar' });
  });
});
