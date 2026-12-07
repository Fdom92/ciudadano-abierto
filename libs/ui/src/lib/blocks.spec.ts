import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CaAvisoCaducidad } from './blocks';

@Component({
  imports: [CaAvisoCaducidad],
  template: `
    <div id="caducada"><ca-aviso-caducidad [cifras]="[{ ejercicio: 2025, fuente: { consultado: '2025-01-01' } }]" [hoy]="hoy" /></div>
    <div id="vigente"><ca-aviso-caducidad [cifras]="[{ ejercicio: 2026, fuente: { consultado: '2026-01-01' } }]" [hoy]="hoy" /></div>
  `,
})
class Host {
  hoy = new Date(2026, 0, 5);
}

describe('ca-aviso-caducidad', () => {
  it('avisa si una cifra ha caducado y no pinta nada si todas siguen vigentes', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('#caducada .ca-notice')?.textContent).toContain(
      'Calculado con las cifras de 2025; las de 2026 aún no están incorporadas.',
    );
    expect(el.querySelector('#vigente .ca-notice')).toBeNull();
  });
});
