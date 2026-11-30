import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { CaCheckbox, CaNumber, CaSelect } from '@ca/ui';
import { DISCAPACIDAD, DURACION, PAGAS, Persona, SITUACION } from './person';

@Component({
  selector: 'ca-person-form',
  imports: [CaNumber, CaSelect, CaCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ca-form">
      <ca-number label="Salario bruto anual" unit="€" [min]="0" [value]="p().brutoAnual" (valueChange)="set('brutoAnual', $event)" />
      <ca-select label="Número de pagas" [options]="pagas" [value]="p().pagas" (valueChange)="set('pagas', $event)" />
      <ca-number label="Hijos menores de 25 años" [min]="0" [max]="16" [value]="p().hijos" (valueChange)="set('hijos', $event)" />
      <details class="ca-more">
        <summary>Más opciones: contrato, edad, situación familiar, discapacidad…</summary>
        <ca-select label="Tipo de contrato" [options]="duracion" [value]="p().duracion" (valueChange)="set('duracion', $event)" />
        <ca-number label="Año de nacimiento" [min]="1906" [max]="2026" [value]="p().anioNacimiento" (valueChange)="set('anioNacimiento', $event)" />
        <ca-select
          label="Situación familiar (modelo 145)"
          [options]="situacion"
          [value]="p().situacionFamiliar"
          (valueChange)="set('situacionFamiliar', $event)"
          help="La situación 2 exige que las rentas del cónyuge no superen el límite legal; la 1, ser monoparental con hijos a cargo."
        />
        <ca-number label="De ellos, menores de 3 años" [min]="0" [max]="16" [value]="p().hijosMenores3" (valueChange)="set('hijosMenores3', $event)" />
        <ca-checkbox
          label="Los hijos se computan a medias con el otro progenitor"
          [value]="p().hijosCompartidos"
          (valueChange)="set('hijosCompartidos', $event)"
        />
        <ca-select label="Discapacidad" [options]="discapacidad" [value]="p().discapacidad" (valueChange)="set('discapacidad', $event)" />
        <ca-checkbox
          label="He aceptado un empleo que me obliga a cambiar de residencia (movilidad geográfica)"
          [value]="p().movilidadGeografica"
          (valueChange)="set('movilidadGeografica', $event)"
        />
      </details>
    </div>
  `,
})
export class PersonForm {
  readonly p = model.required<Persona>();
  protected readonly pagas = PAGAS;
  protected readonly duracion = DURACION;
  protected readonly situacion = SITUACION;
  protected readonly discapacidad = DISCAPACIDAD;
  protected set<K extends keyof Persona>(k: K, v: Persona[K]): void {
    this.p.update((p) => ({ ...p, [k]: k === 'hijos' || k === 'hijosMenores3' ? Math.round(v as number) : v }));
  }
}
