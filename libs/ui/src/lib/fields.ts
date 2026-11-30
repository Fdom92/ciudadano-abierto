import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let uid = 0;

/** Campo numérico con etiqueta, unidad y ayuda. Admite coma decimal. Valores no válidos se ignoran. */
@Component({
  selector: 'ca-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ca-field" [for]="id">
      <span>{{ label() }}{{ unit() ? ' (' + unit() + ')' : '' }}</span>
      <input
        [id]="id"
        type="text"
        inputmode="decimal"
        [value]="shown()"
        [attr.placeholder]="placeholder() || null"
        (change)="parse($any($event.target).value)"
        [attr.aria-describedby]="help() ? id + '-h' : null"
      />
      @if (help()) {
        <small [id]="id + '-h'">{{ help() }}</small>
      }
    </label>
  `,
})
export class CaNumber {
  readonly value = model.required<number>();
  readonly label = input.required<string>();
  readonly unit = input('');
  readonly help = input('');
  readonly min = input<number | null>(null);
  readonly max = input<number | null>(null);
  /** Texto de ejemplo dentro del campo vacío. */
  readonly placeholder = input('');
  /** El 0 se muestra como campo vacío y vaciar el campo vuelve a 0: para datos que la persona aún no ha escrito. */
  readonly vacio = input(false);
  protected readonly id = `ca-n-${++uid}`;
  protected shown = () => (this.vacio() && this.value() === 0 ? '' : String(this.value()).replace('.', ','));
  protected parse(raw: string): void {
    if (this.vacio() && raw.trim() === '') {
      this.value.set(0);
      return;
    }
    const v = Number(
      raw
        .replace(/\./g, '')
        .replace(',', '.')
        .replace(/[^\d.-]/g, ''),
    );
    if (!Number.isFinite(v) || raw.trim() === '') return;
    const lo = this.min();
    const hi = this.max();
    this.value.set(Math.min(hi ?? Infinity, Math.max(lo ?? -Infinity, v)));
  }
}

export interface Option<T extends string | number> {
  value: T;
  label: string;
}

/** Selector con etiqueta. */
@Component({
  selector: 'ca-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ca-field" [for]="id">
      <span>{{ label() }}</span>
      <select [id]="id" (change)="pick($any($event.target).selectedIndex)">
        @for (o of options(); track o.value) {
          <option [selected]="o.value === value()">{{ o.label }}</option>
        }
      </select>
      @if (help()) {
        <small>{{ help() }}</small>
      }
    </label>
  `,
})
export class CaSelect<T extends string | number> {
  readonly value = model.required<T>();
  readonly label = input.required<string>();
  readonly options = input.required<Option<T>[]>();
  readonly help = input('');
  protected readonly id = `ca-s-${++uid}`;
  protected pick(i: number): void {
    const o = this.options()[i];
    if (o) this.value.set(o.value);
  }
}

/** Casilla de verificación con etiqueta. */
@Component({
  selector: 'ca-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ca-check"
      ><input type="checkbox" [checked]="value()" (change)="value.set($any($event.target).checked)" /> <span>{{ label() }}</span></label
    >
  `,
})
export class CaCheckbox {
  readonly value = model.required<boolean>();
  readonly label = input.required<string>();
}
