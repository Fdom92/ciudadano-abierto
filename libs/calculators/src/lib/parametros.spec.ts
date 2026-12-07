import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CIFRAS_NORMATIVA, COTIZACION_GENERAL, IRPF_RETENCIONES, RETA, vigente } from './parametros';

/** Raíz de la capa de datos, desde este fichero (libs/calculators/src/lib). */
const DATA = join(import.meta.dirname, '../../../../data');
const leer = (carpeta: string) =>
  readdirSync(join(DATA, carpeta))
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ fichero: `${carpeta}/${f}`, d: JSON.parse(readFileSync(join(DATA, carpeta, f), 'utf8')) }));
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

describe('capa de datos: data/normativa/', () => {
  const ficheros = leer('normativa');
  it('tiene ficheros', () => expect(ficheros.length).toBeGreaterThan(5));
  for (const { fichero, d } of ficheros) {
    it(`${fichero}: id, título, descripción y periodos con fuente verificada`, () => {
      expect(`normativa/${d.id}.json`).toBe(fichero);
      expect(d.titulo).toBeTruthy();
      expect(d.descripcion).toBeTruthy();
      expect(d.periodos.length).toBeGreaterThan(0);
      for (const p of d.periodos) {
        expect(['fuente-leida', 'pendiente-recomprobar']).toContain(p.fuente.estado);
        expect(p.fuente.titulo).toBeTruthy();
        expect(p.fuente.consultado).toMatch(FECHA);
        if (p.vigencia?.desde) expect(p.vigencia.desde).toMatch(FECHA);
        if (p.vigencia?.hasta) expect(p.vigencia.hasta).toMatch(FECHA);
        expect(Object.keys(p.valores).length).toBeGreaterThan(0);
      }
      // Los periodos van en orden: el vigente es el último.
      const ejercicios = d.periodos.map((p: { ejercicio?: number }) => p.ejercicio ?? 0);
      expect([...ejercicios].sort((a, b) => a - b)).toEqual(ejercicios);
      expect(() => vigente(d)).not.toThrow();
    });
  }
  it('convierte «null» en «sin límite» en el último tramo', () => {
    expect(RETA.tramos.at(-1)?.[0]).toBe(Infinity);
    expect(COTIZACION_GENERAL.solidaridad.at(-1)?.[0]).toBe(Infinity);
    expect(IRPF_RETENCIONES.fuente.estado).toBe('fuente-leida');
  });
  it('rechaza un fichero sin periodos o con un estado de fuente desconocido', () => {
    const base = { id: 'x', titulo: 'x', descripcion: 'x' };
    expect(() => vigente({ ...base, periodos: [] })).toThrow();
    expect(() => vigente({ ...base, periodos: [{ fuente: { titulo: 'x', estado: 'quizá', consultado: '2026-01-01' }, valores: {} }] })).toThrow();
  });
});

describe('capa de datos: data/contenido/', () => {
  for (const { fichero, d } of leer('contenido')) {
    it(`${fichero}: id, título, descripción, fecha y elementos con identificador único`, () => {
      expect(`contenido/${d.id}.json`).toBe(fichero);
      expect(d.titulo && d.descripcion).toBeTruthy();
      expect(d.consultado ?? d.fuente?.consultado).toMatch(FECHA);
      const ids = d.elementos.map((e: { id: string }) => e.id);
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }
});

describe('registro de cifras de la ley', () => {
  it('incluye todos los ficheros de data/normativa/ con su periodo vigente', () => {
    const ficheros = leer('normativa');
    expect(CIFRAS_NORMATIVA.map((c) => c.id).sort()).toEqual(ficheros.map(({ d }) => d.id).sort());
    for (const { d } of ficheros) {
      expect(CIFRAS_NORMATIVA.find((c) => c.id === d.id)?.periodo).toEqual(d.periodos.at(-1));
    }
  });
});
