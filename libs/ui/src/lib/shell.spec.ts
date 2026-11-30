import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CaStat } from './blocks';
import { CaLineChart } from './charts';
import { CaShell } from './shell';

@Component({
  imports: [CaShell, CaStat, CaLineChart],
  template: `
    <ca-shell appName="Mi Prueba" [links]="[{ path: '/', label: 'Inicio', exact: true }]">
      <ca-stat label="Neto" value="1.000 €" kind="simulacion" />
      <ca-line-chart
        title="Serie"
        [series]="[
          {
            name: 'A',
            points: [
              { label: '2020', value: 1 },
              { label: '2021', value: null },
            ],
          },
        ]"
      />
    </ca-shell>
  `,
})
class Host {}

describe('componentes compartidos', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Host], providers: [provideRouter([])] }));

  it('renderiza la estructura, la clase de valor y la tabla accesible de la gráfica', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.ca-brand')?.textContent).toContain('Mi Prueba');
    expect(el.querySelector('nav a')?.textContent).toContain('Inicio');
    expect(el.querySelector('.ca-kind')?.textContent).toContain('Simulación');
    expect(el.querySelector('svg[role="img"]')).toBeTruthy();
    expect(el.querySelector('details table')?.textContent).toContain('Sin dato');
  });

  it('cambia de tema y lo recuerda', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const before = document.documentElement.dataset['theme'];
    (f.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.ca-theme')?.click();
    expect(document.documentElement.dataset['theme']).not.toBe(before);
    expect(localStorage.getItem('ca:tema')).toContain(document.documentElement.dataset['theme']);
  });
});

import { signal } from '@angular/core';
import { CaNumber } from './fields';

@Component({
  imports: [CaNumber],
  template: `<ca-number label="Importe" [(value)]="v" [min]="0" />`,
})
class NumberHost {
  v = signal(10);
}

describe('campo numérico', () => {
  it('acepta coma decimal, separador de miles y respeta el mínimo', async () => {
    TestBed.configureTestingModule({ imports: [NumberHost] });
    const f = TestBed.createComponent(NumberHost);
    await f.whenStable();
    const input = (f.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    const set = (s: string) => {
      input.value = s;
      input.dispatchEvent(new Event('change'));
    };
    set('1.234,5');
    expect(f.componentInstance.v()).toBe(1234.5);
    set('-3');
    expect(f.componentInstance.v()).toBe(0);
    set('abc');
    expect(f.componentInstance.v()).toBe(0);
  });
});
