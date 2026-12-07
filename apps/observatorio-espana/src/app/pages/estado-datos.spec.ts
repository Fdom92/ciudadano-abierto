import { CifraNormativa } from '@ca/calculators';
import { filasCifras } from './estado-datos';

/** Cifras inventadas: los tests no deben depender de las de `data/normativa/`, que cambian cada año. */
const cifra = (id: string, periodo: Partial<CifraNormativa['periodo']>): CifraNormativa => ({
  id,
  titulo: `Tema ${id}`,
  periodo: { fuente: { titulo: `Fuente ${id}`, consultado: '2026-11-30' }, ...periodo },
});
const CIFRAS = [
  cifra('sin-fecha', {}),
  cifra('anual-2026', { ejercicio: 2026 }),
  cifra('anual-2027', { ejercicio: 2027 }),
  cifra('hasta-junio', { vigencia: { hasta: '2026-06-30' } }),
  cifra('hasta-diciembre', { ejercicio: 2026, vigencia: { hasta: '2026-12-20' } }),
];
const ids = (hoy: Date, solo = false) => filasCifras(CIFRAS, hoy, solo).map((f) => `${f.c.id}:${f.k.estado}`);

describe('Estado de los datos: cifras de la ley', () => {
  it('ordena por urgencia y, dentro de cada estado, por la fecha en que acaban', () => {
    expect(ids(new Date(2026, 11, 7))).toEqual([
      'hasta-junio:caducada',
      'hasta-diciembre:caduca-pronto',
      'anual-2026:caduca-pronto',
      'anual-2027:vigente',
      'sin-fecha:vigente',
    ]);
  });

  it('con «solo lo que hay que revisar» oculta las vigentes', () => {
    expect(ids(new Date(2026, 11, 7), true)).toEqual(['hasta-junio:caducada', 'hasta-diciembre:caduca-pronto', 'anual-2026:caduca-pronto']);
  });

  it('una norma sin fecha de fin pide revisión al año de consultarla', () => {
    expect(ids(new Date(2027, 11, 1), true)).toContain('sin-fecha:revisar');
  });
});
