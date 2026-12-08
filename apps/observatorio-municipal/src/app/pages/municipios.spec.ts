import { buscarMunicipios, comparar, compararMunicipios, deudaPorHabitante, municipiosDe, puntos, rentaMedia, Territorio, ultimo } from './municipios';
import { IndiceMunicipios } from './partes';

const I: IndiceMunicipios = {
  provincias: { '28': ['Madrid', 'Comunidad de Madrid'], '09': ['Burgos', 'Castilla y León'] },
  municipios: [
    ['09999', 'Villamadrid', '09', 100],
    ['28079', 'Madrid', '28', 3500000],
    ['28092', 'Móstoles', '28', 210000],
  ],
};

describe('municipios', () => {
  it('busca sin tildes, solo municipios, y prioriza los que empiezan por el texto', () => {
    expect(buscarMunicipios(I, 'madrid').map((c) => c.key)).toEqual(['MU-28079', 'MU-09999']);
    expect(buscarMunicipios(I, 'mostoles')[0]).toEqual({ key: 'MU-28092', name: 'Móstoles', provincia: 'Madrid' });
    expect(buscarMunicipios(I, 'm')).toEqual([]);
  });
  it('toma el último año con dato y deja huecos para los recuentos ocultos', () => {
    expect(ultimo({ '2024': 1, '2026': 3, '2025': 2 })).toEqual(['2026', 3]);
    expect(ultimo(undefined)).toBeUndefined();
    expect(puntos({ '2024': 8, '2025': '<5' })).toEqual([
      { label: '2024', value: 8 },
      { label: '2025', value: null },
    ]);
  });
});

describe('comparación con la provincia y España', () => {
  const M: Territorio[] = [
    { key: 'MU-1', name: 'A', parent: 'PR-1', level: 'Municipio', population: { '2024': 100, '2025': 100 } },
    { key: 'MU-2', name: 'B', parent: 'PR-1', level: 'Municipio', population: { '2024': 300, '2025': 300 } },
    { key: 'MU-3', name: 'C', parent: 'PR-2', level: 'Municipio', population: { '2024': 600, '2025': 600 } },
  ];
  it('pondera la renta por población y omite municipios sin dato', () => {
    const renta = { '1': { '2024': 10000 }, '2': { '2024': 20000 } };
    expect(rentaMedia(municipiosDe(M, 'PR-1'), renta, '2024')).toBe(17500);
    expect(rentaMedia(municipiosDe(M, 'ES'), renta, '2024')).toBe(17500);
    expect(rentaMedia(municipiosDe(M, 'PR-2'), renta, '2024')).toBeNull();
  });
  it('divide la deuda entre la población del año siguiente', () => {
    const deuda = { years: [2024], sources: {}, values: { 'MU-1': { '2024': 1000 }, 'MU-3': { '2024': 5000 } } };
    expect(deudaPorHabitante(municipiosDe(M, 'ES'), deuda, '2024')).toBe(6000 / 700);
  });
  it('describe la diferencia', () => {
    expect(comparar(112, 100)).toBe('un 12 % más alta que');
    expect(comparar(95, 100)).toBe('un 5 % más baja que');
    expect(comparar(101, 100)).toBe('parecida a');
  });
});

describe('comparar dos municipios', () => {
  const a = {
    name: 'A',
    population: { '2025': 1000, '2026': 1100 },
    paro: { '2026': 50 },
    renta: { '2023': 15000, '2024': 16000 },
    deuda: { '2025': 110000 },
  };
  const b = { name: 'B', population: { '2026': 500 }, paro: { '2026': '<5' }, renta: { '2023': 18000 } };

  it('pone cada cifra con su año, calcula la deuda por habitante y deja «Sin dato» donde falta', () => {
    expect(compararMunicipios(a, b)).toEqual([
      { nombre: 'Población', unidad: 'personas', a: { valor: 1100, anio: '2026' }, b: { valor: 500, anio: '2026' } },
      { nombre: 'Paro registrado (octubre)', unidad: 'personas', a: { valor: 50, anio: '2026' }, b: { valor: 'Menos de 5', anio: '2026' } },
      { nombre: 'Renta neta media por habitante', unidad: 'euros', a: { valor: 16000, anio: '2024' }, b: { valor: 18000, anio: '2023' } },
      { nombre: 'Deuda del ayuntamiento por habitante', unidad: 'euros', a: { valor: 100, anio: '2025' }, b: undefined },
    ]);
  });
});
