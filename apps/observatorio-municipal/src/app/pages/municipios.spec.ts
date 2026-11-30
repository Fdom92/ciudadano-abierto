import { buscarMunicipios, comparar, deudaPorHabitante, municipiosDe, puntos, rentaMedia, Territorio, ultimo } from './municipios';

const T: Territorio[] = [
  { key: 'PR-28', name: 'Madrid', parent: 'CA-13', level: 'Ámbito provincial', population: { '2026': 7000000 } },
  { key: 'MU-28079', name: 'Madrid', parent: 'PR-28', level: 'Municipio', population: { '2025': 3400000, '2026': 3500000 } },
  { key: 'MU-28092', name: 'Móstoles', parent: 'PR-28', level: 'Municipio', population: { '2026': 210000 } },
  { key: 'MU-09999', name: 'Villamadrid', parent: 'PR-09', level: 'Municipio', population: { '2026': 100 } },
];

describe('municipios', () => {
  it('busca sin tildes, solo municipios, y prioriza los que empiezan por el texto', () => {
    expect(buscarMunicipios(T, 'madrid').map((c) => c.t.key)).toEqual(['MU-28079', 'MU-09999']);
    expect(buscarMunicipios(T, 'mostoles')[0].provincia).toBe('Madrid');
    expect(buscarMunicipios(T, 'm')).toEqual([]);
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
