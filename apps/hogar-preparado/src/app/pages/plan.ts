import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { readLocal, writeLocal } from '@ca/storage';
import { CaNotice, CaPageHeader } from '@ca/ui';

interface Contacto {
  nombre: string;
  relacion: string;
  telefono: string;
}
interface Plan {
  contactos: Contacto[];
  puntoEncuentro: string;
  contactoFuera: string;
  notas: string;
}
const VACIO: Plan = { contactos: [], puntoEncuentro: '', contactoFuera: '', notas: '' };
const isPlan = (v: unknown): v is Plan =>
  !!v && typeof v === 'object' && Array.isArray((v as Plan).contactos) && typeof (v as Plan).puntoEncuentro === 'string';

@Component({
  selector: 'ca-plan',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Preparación"
      title="Plan familiar de contacto"
      intro="Acordad cómo localizaros si no hay cobertura o no podéis volver a casa. Imprímelo y guárdalo con el kit."
    />
    <ca-notice><p>Se guarda solo en este navegador. Nadie más puede verlo. Puedes borrarlo cuando quieras.</p></ca-notice>
    <section class="ca-card ca-form">
      <h2 style="margin:0">Contactos</h2>
      @for (c of plan().contactos; track $index; let i = $index) {
        <div class="ca-grid" style="margin:0">
          <label class="ca-field"><span>Nombre</span><input [value]="c.nombre" (change)="editar(i, 'nombre', $any($event.target).value)" /></label>
          <label class="ca-field"><span>Relación</span><input [value]="c.relacion" (change)="editar(i, 'relacion', $any($event.target).value)" /></label>
          <label class="ca-field"
            ><span>Teléfono</span><input type="tel" [value]="c.telefono" (change)="editar(i, 'telefono', $any($event.target).value)"
          /></label>
          <button type="button" class="ca-button secondary" (click)="quitar(i)" [attr.aria-label]="'Quitar a ' + (c.nombre || 'este contacto')">Quitar</button>
        </div>
      }
      <p><button type="button" class="ca-button secondary" (click)="anadir()">Añadir contacto</button></p>
      <label class="ca-field"
        ><span>Punto de encuentro si no podéis volver a casa</span
        ><input [value]="plan().puntoEncuentro" (change)="campo('puntoEncuentro', $any($event.target).value)"
      /></label>
      <label class="ca-field"
        ><span>Contacto fuera de la zona (para avisar de que estáis bien)</span
        ><input [value]="plan().contactoFuera" (change)="campo('contactoFuera', $any($event.target).value)"
      /></label>
      <label class="ca-field"
        ><span>Notas (medicación, mascotas, quién recoge a los menores…)</span
        ><textarea rows="4" [value]="plan().notas" (change)="campo('notas', $any($event.target).value)"></textarea>
      </label>
      <p style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="button" class="ca-button" (click)="imprimir()">Imprimir</button>
        <button type="button" class="ca-button danger" (click)="borrar()">Borrar el plan</button>
      </p>
    </section>
  `,
})
export class PlanPage {
  protected readonly plan = signal<Plan>(readLocal('hogar:plan', isPlan, VACIO));
  constructor() {
    effect(() => writeLocal('hogar:plan', this.plan()));
  }
  protected anadir(): void {
    this.plan.update((p) => ({ ...p, contactos: [...p.contactos, { nombre: '', relacion: '', telefono: '' }] }));
  }
  protected quitar(i: number): void {
    this.plan.update((p) => ({ ...p, contactos: p.contactos.filter((_, k) => k !== i) }));
  }
  protected editar(i: number, k: keyof Contacto, v: string): void {
    this.plan.update((p) => ({ ...p, contactos: p.contactos.map((c, j) => (j === i ? { ...c, [k]: v } : c)) }));
  }
  protected campo(k: 'puntoEncuentro' | 'contactoFuera' | 'notas', v: string): void {
    this.plan.update((p) => ({ ...p, [k]: v }));
  }
  protected imprimir(): void {
    window.print();
  }
  protected borrar(): void {
    if (confirm('¿Borrar el plan familiar de este navegador?')) this.plan.set(VACIO);
  }
}
