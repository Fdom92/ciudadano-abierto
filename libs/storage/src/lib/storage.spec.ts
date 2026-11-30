import { clearLocal, exportLocal, importLocal, readLocal, writeLocal } from './storage';

class MemoryStorage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}

const isNumber = (v: unknown): v is number => typeof v === 'number';

describe('storage', () => {
  beforeEach(() => {
    (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
  });

  it('guarda y valida', () => {
    writeLocal('a:x', 3);
    expect(readLocal('a:x', isNumber, 0)).toBe(3);
    writeLocal('a:y', 'texto');
    expect(readLocal('a:y', isNumber, 0)).toBe(0);
  });

  it('devuelve el valor por defecto si el JSON está corrupto', () => {
    localStorage.setItem('ca:a:z', '{roto');
    expect(readLocal('a:z', isNumber, 7)).toBe(7);
  });

  it('exporta, importa y borra por ámbito', () => {
    writeLocal('a:1', 1);
    writeLocal('b:1', 2);
    const backup = exportLocal('a:');
    expect(backup).toEqual({ 'a:1': 1 });
    expect(clearLocal('a:')).toBe(1);
    expect(readLocal('b:1', isNumber, 0)).toBe(2);
    expect(importLocal(backup, 'a:', (_k, v) => isNumber(v))).toEqual(['a:1']);
    expect(readLocal('a:1', isNumber, 0)).toBe(1);
  });

  it('rechaza copias con claves ajenas o valores inválidos', () => {
    expect(() => importLocal({ 'b:1': 1 }, 'a:', () => true)).toThrow();
    expect(() => importLocal({ 'a:1': 'x' }, 'a:', (_k, v) => isNumber(v))).toThrow();
    expect(() => importLocal([], 'a:', () => true)).toThrow();
  });
});
