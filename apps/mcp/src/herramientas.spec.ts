import { resolve } from 'node:path';
import { crearCargador } from './datos';
import * as h from './herramientas';

const datos = crearCargador(resolve(__dirname, '../../../data'));

describe('herramientas del MCP', () => {
  it('busca herramientas por necesidad', () => {
    expect(h.buscarHerramienta('cuánto voy a cobrar al mes').resultados[0].id).toBe('mi-nomina');
  });
  it('lista y consulta indicadores con fuente y frescura', async () => {
    const l = await h.listarIndicadores(datos, 'Empleo');
    expect(l.indicadores.length).toBeGreaterThan(5);
    expect(l.indicadores.every((i) => i.tema === 'Empleo')).toBe(true);
    const r = await h.consultarIndicador(datos, 'paro-anual', '2020');
    if ('error' in r) throw new Error(r.error);
    expect(r.observaciones[0].periodo).toBe('2020');
    expect(r.fuente.url).toMatch(/^https:\/\//);
    expect(r.frescura.estado).toBeDefined();
    expect('error' in (await h.consultarIndicador(datos, 'no-existe'))).toBe(true);
  });
  it('lista análisis por pilar y devuelve uno completo con contraste y matices', async () => {
    expect(h.listarAnalisis('vivienda').analisis.map((a) => a.id)).toContain('vivienda-renta');
    const a = await h.obtenerAnalisis(datos, 'salarios-inflacion');
    if (!('cifra' in a)) throw new Error('sin cifra');
    expect(a.cifra.clase_de_dato).toBe('Cálculo propio reproducible');
    expect(a.fuentes.length).toBeGreaterThan(0);
    expect(a.contraste_con_otras_fuentes.length).toBeGreaterThan(0);
    expect((await h.obtenerAnalisis(datos, 'irpf-salario-real')).estado).toBe('pendiente');
  });
  it('responde preguntas con el buscador del Observatorio', async () => {
    const r = await h.responderPregunta(datos, '¿Cuánto debe mi ayuntamiento de Torrejón de Ardoz?');
    expect(r.titulo).toContain('Torrejón');
  });
  it('calcula nómina, hipoteca y poder adquisitivo con sus avisos', async () => {
    const n = h.calcularNominaMcp({ bruto_anual: 30000 });
    expect(n.neto_anual).toBe(23124);
    expect(n.aviso).toContain('Estimación');
    expect(h.calcularHipotecaMcp(150000, 3, 30).cuota_mensual).toBeCloseTo(632.41, 2);
    const p = await h.poderAdquisitivoMcp(datos, 1000, 2015, 2025);
    expect('equivalente' in p && p.equivalente).toBeGreaterThan(1000);
  });
  it('consulta municipios y el estado de los datos', async () => {
    const m = await h.consultarMunicipio(datos, 'Talavera de la Reina');
    expect(m).toMatchObject({ municipio: 'Talavera de la Reina', provincia: 'Toledo' });
    const e = await h.estadoDatos(datos);
    expect(Object.values(e.resumen).reduce((a, b) => a + b, 0)).toBeGreaterThan(50);
  });
});
