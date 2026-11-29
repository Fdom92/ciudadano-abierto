import { ageInDays, fold, formatDate, formatEur, formatNumber, formatPct, round2 } from './format';

describe('formato español', () => {
  it('agrupa miles y usa coma decimal', () => {
    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(formatNumber(1234567.891, 1)).toBe('1.234.567,9');
  });
  it('formatea euros con dos decimales', () => {
    expect(formatEur(1234.5).replace(/\s/g, ' ')).toBe('1.234,50 €');
  });
  it('formatea porcentajes', () => {
    expect(formatPct(12.345)).toBe('12,3 %');
  });
  it('indica la ausencia de dato', () => {
    expect(formatNumber(NaN)).toBe('Sin dato');
    expect(formatEur(undefined)).toBe('Sin dato');
    expect(formatPct(Infinity)).toBe('Sin dato');
  });
  it('formatea fechas ISO', () => {
    expect(formatDate('2026-11-27')).toBe('27 de noviembre de 2026');
    expect(formatDate('')).toBe('Sin dato');
  });
  it('normaliza tildes', () => {
    expect(fold('Nómina ÁGIL')).toBe('nomina agil');
  });
  it('calcula antigüedad y redondeo', () => {
    expect(ageInDays('2026-11-20', new Date('2026-11-27T12:00:00Z'))).toBe(7);
    expect(round2(1.005)).toBe(1.01);
  });
});
