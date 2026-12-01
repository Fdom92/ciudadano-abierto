import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CaNumber } from './fields';
import { CaTool } from './tool';

@Component({
  imports: [CaNumber, CaTool],
  template: `
    <ca-tool titulo="Prueba">
      <ng-container caCampos>
        <ca-number label="Bruto" [vacio]="true" [min]="0" [(value)]="bruto" />
        <ca-number label="Año" [min]="1906" [max]="2026" [(value)]="anio" />
        <ca-number label="Tipo" unit="%" [min]="0" [max]="30" [(value)]="tipo" />
      </ng-container>
      <p caResultado class="res">Resultado: {{ bruto() }}</p>
    </ca-tool>
    <ca-number label="Objetivo" [min]="0" [inmediato]="false" [(value)]="objetivo" />
  `,
})
class Host {
  readonly bruto = signal(0);
  readonly anio = signal(1990);
  readonly tipo = signal(3);
  readonly objetivo = signal(100);
}

const campos = (f: ComponentFixture<Host>) => Array.from((f.nativeElement as HTMLElement).querySelectorAll('input'));

/** Simula a una persona escribiendo: el texto va creciendo y cada tecla dispara «input». */
async function teclear(f: ComponentFixture<Host>, el: HTMLInputElement, texto: string): Promise<void> {
  el.dispatchEvent(new Event('focus'));
  for (let i = 1; i <= texto.length; i++) {
    el.value = texto.slice(0, i);
    el.dispatchEvent(new Event('input'));
    await f.whenStable();
  }
}

async function salir(f: ComponentFixture<Host>, el: HTMLInputElement): Promise<void> {
  el.dispatchEvent(new Event('change'));
  el.dispatchEvent(new Event('blur'));
  await f.whenStable();
}

describe('ca-number: el resultado se actualiza al escribir', () => {
  let f: ComponentFixture<Host>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    await f.whenStable();
  });

  it('24000 tecla a tecla: el valor llega sin salir del campo', async () => {
    const [bruto] = campos(f);
    await teclear(f, bruto, '24000');
    expect(f.componentInstance.bruto()).toBe(24000);
    expect((f.nativeElement as HTMLElement).querySelector('.res')?.textContent).toContain('24000');
    expect(bruto.value).toBe('24000');
  });

  it('«12,5» con coma decimal, sin reescribir lo que se teclea («12,» se queda como está)', async () => {
    const [, , tipo] = campos(f);
    tipo.value = '';
    await teclear(f, tipo, '12,');
    expect(tipo.value).toBe('12,');
    expect(f.componentInstance.tipo()).toBe(12);
    await teclear(f, tipo, '12,50');
    expect(tipo.value).toBe('12,50');
    expect(f.componentInstance.tipo()).toBe(12.5);
    await salir(f, tipo);
    expect(tipo.value).toBe('12,5');
  });

  it('con min/max: a mitad de escritura no se fuerza el mínimo ni se emite un valor fuera de rango', async () => {
    const [, anio] = campos(f);
    anio.value = '';
    await teclear(f, anio, '19');
    expect(anio.value).toBe('19');
    expect(f.componentInstance.anio()).toBe(1990);
    // Mientras el dato está incompleto, el resultado anterior no se presenta como actual.
    const res = (f.nativeElement as HTMLElement).querySelector('.ca-tool-resultado');
    expect(res?.classList.contains('ca-tool-pendiente')).toBe(true);
    expect(res?.textContent).toContain('Termina de escribir');
    await teclear(f, anio, '1985');
    expect(f.componentInstance.anio()).toBe(1985);
    expect(res?.classList.contains('ca-tool-pendiente')).toBe(false);
  });

  it('los límites se aplican al salir del campo', async () => {
    const [, , tipo] = campos(f);
    tipo.value = '';
    await teclear(f, tipo, '45');
    // «4» es válido y se emite; «45» supera el máximo: no se emite y el resultado queda marcado como pendiente.
    expect(f.componentInstance.tipo()).toBe(4);
    expect((f.nativeElement as HTMLElement).querySelector('.ca-tool-resultado')?.classList.contains('ca-tool-pendiente')).toBe(true);
    await salir(f, tipo);
    expect(f.componentInstance.tipo()).toBe(30);
    expect(tipo.value).toBe('30');
  });

  it('vaciar un campo «vacío» vuelve a 0 y deja el campo en blanco', async () => {
    const [bruto] = campos(f);
    await teclear(f, bruto, '24000');
    bruto.value = '';
    bruto.dispatchEvent(new Event('input'));
    await f.whenStable();
    expect(f.componentInstance.bruto()).toBe(0);
    await salir(f, bruto);
    expect(bruto.value).toBe('');
  });

  it('al salir de un campo con texto no válido, recupera el último valor válido', async () => {
    const [, , tipo] = campos(f);
    tipo.value = '';
    await teclear(f, tipo, '-');
    await salir(f, tipo);
    expect(f.componentInstance.tipo()).toBe(3);
    expect(tipo.value).toBe('3');
  });

  it('con [inmediato]="false" solo se guarda al salir: nada de valores a medias', async () => {
    const objetivo = campos(f)[3];
    objetivo.value = '';
    await teclear(f, objetivo, '1500');
    expect(f.componentInstance.objetivo()).toBe(100);
    await salir(f, objetivo);
    expect(f.componentInstance.objetivo()).toBe(1500);
  });

  it('el resultado no se anuncia en cada tecla: aria-live se apaga mientras se escribe', async () => {
    const [bruto] = campos(f);
    const res = (f.nativeElement as HTMLElement).querySelector('.ca-tool-resultado') as HTMLElement;
    expect(res.getAttribute('aria-live')).toBe('polite');
    await teclear(f, bruto, '240');
    expect(res.getAttribute('aria-live')).toBe('off');
    await salir(f, bruto);
    expect(res.getAttribute('aria-live')).toBe('polite');
  });
});
