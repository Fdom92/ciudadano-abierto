import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { VERSION, VERSION_CORTA } from './version';

describe('versión del proyecto', () => {
  it('coincide con package.json', () => {
    const pkg = JSON.parse(readFileSync(join(import.meta.dirname, '../../../../package.json'), 'utf8'));
    expect(VERSION).toBe(pkg.version);
  });
  it('tiene una forma corta para mostrar', () => {
    expect(VERSION_CORTA).toBe('1.0');
  });
});
