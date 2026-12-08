import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { generarPartes } from './partes';
import { DeudaMunicipal, deudaPorHabitante, municipiosDe, ParoMunicipal, rentaMedia, RentaMunicipal, Territorio } from './municipios';

const T: Territorio[] = [
  { key: 'ES', name: 'España', parent: '', level: 'Estado', population: { '2025': 1000 } },
  { key: 'CA-13', name: 'Comunidad de Madrid', parent: 'ES', level: 'Comunidad o ciudad autónoma', population: {} },
  { key: 'CA-07', name: 'Castilla y León', parent: 'ES', level: 'Comunidad o ciudad autónoma', population: {} },
  { key: 'PR-28', name: 'Madrid', parent: 'CA-13', level: 'Ámbito provincial', population: {} },
  { key: 'PR-09', name: 'Burgos', parent: 'CA-07', level: 'Ámbito provincial', population: {} },
  { key: 'MU-28079', name: 'Madrid', parent: 'PR-28', level: 'Municipio', population: { '2024': 300, '2025': 310 } },
  { key: 'MU-28092', name: 'Móstoles', parent: 'PR-28', level: 'Municipio', population: { '2024': 100, '2025': 90 } },
  { key: 'MU-09059', name: 'Burgos', parent: 'PR-09', level: 'Municipio', population: { '2024': 600, '2025': 600 } },
];
const PARO: ParoMunicipal = { sources: {}, values: { 'MU-28079': { '2025': 20 }, 'MU-09059': { '2025': '<5' } } };
const DEUDA: DeudaMunicipal = { years: [2024], sources: {}, values: { 'MU-28079': { '2024': 3100 }, 'MU-09059': { '2024': 1200 } } };
const RENTA: RentaMunicipal = { '28079': { '2024': 20000 }, '28092': { '2024': 10000 }, '09059': { '2024': 15000 } };

describe('datos municipales por partes', () => {
  const p = generarPartes(T, PARO, DEUDA, RENTA);

  it('el índice lleva código, nombre, provincia y última población, y los nombres de provincia y comunidad', () => {
    expect(p.indice.municipios).toEqual([
      ['28079', 'Madrid', '28', 310],
      ['28092', 'Móstoles', '28', 90],
      ['09059', 'Burgos', '09', 600],
    ]);
    expect(p.indice.provincias).toEqual({ '28': ['Madrid', 'Comunidad de Madrid'], '09': ['Burgos', 'Castilla y León'] });
  });

  it('cada provincia lleva solo sus municipios, con población, paro, deuda y renta', () => {
    expect(Object.keys(p.provincias).sort()).toEqual(['09', '28']);
    expect(p.provincias['28'].municipios['MU-28079']).toEqual({
      name: 'Madrid',
      population: { '2024': 300, '2025': 310 },
      paro: { '2025': 20 },
      deuda: { '2024': 3100 },
      renta: { '2024': 20000 },
    });
    expect(p.provincias['28'].municipios['MU-28092']).toEqual({ name: 'Móstoles', population: { '2024': 100, '2025': 90 }, renta: { '2024': 10000 } });
    expect(p.provincias['09'].municipios['MU-09059'].paro).toEqual({ '2025': '<5' });
  });

  it('las medias son las mismas que calcula la ficha, redondeadas a céntimos', () => {
    const r28 = rentaMedia(municipiosDe(T, 'PR-28'), RENTA, '2024') as number;
    const rEs = rentaMedia(municipiosDe(T, 'ES'), RENTA, '2024') as number;
    const dEs = deudaPorHabitante(municipiosDe(T, 'ES'), DEUDA, '2024') as number;
    expect(p.medias.renta['28']['2024']).toBe(Math.round(r28 * 100) / 100);
    expect(p.medias.renta['ES']['2024']).toBe(Math.round(rEs * 100) / 100);
    expect(p.medias.deudaHab['ES']['2024']).toBe(Math.round(dEs * 100) / 100);
    expect(p.medias.deudaHab['28']['2024']).toBe(10);
  });
});

describe('ficheros de data/municipios/', () => {
  const DATA = join(import.meta.dirname, '../../../../../data');
  const leer = <T>(f: string): T => JSON.parse(readFileSync(join(DATA, f), 'utf8'));
  const p = generarPartes(
    leer<Territorio[]>('territorios.json'),
    leer<ParoMunicipal>('paro-municipal.json'),
    leer<DeudaMunicipal>('deuda-municipal.json'),
    leer<RentaMunicipal>('renta-municipal.json'),
  );
  const aviso = 'desincronizados: ejecuta «node scripts/data/municipios-por-partes.mts»';

  it(`índice y medias al día con sus fuentes (si falla, están ${aviso})`, () => {
    expect(leer('municipios/indice.json'), aviso).toEqual(p.indice);
    expect(leer('municipios/medias.json'), aviso).toEqual(p.medias);
  });

  it(`una parte por provincia, al día (si falla, están ${aviso})`, () => {
    for (const [cod, parte] of Object.entries(p.provincias)) expect(leer(`municipios/pr-${cod}.json`), `pr-${cod}: ${aviso}`).toEqual(parte);
  });
});
