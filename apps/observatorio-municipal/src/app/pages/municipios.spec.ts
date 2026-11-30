import { buscarMunicipios, puntos, Territorio, ultimo } from './municipios';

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
