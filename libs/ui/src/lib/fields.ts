import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injectable,
  input,
  model,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';

let uid = 0;

/**
 * Estado de edición compartido por los campos de una herramienta (lo provee `ca-tool`). Permite que el resultado se
 * actualice al escribir sin presentar como actual un resultado anterior cuando un dato está a medias o fuera de rango,
 * y sin que los lectores de pantalla anuncien el resultado en cada tecla.
 */
@Injectable()
export class CaEdicion {
  private readonly incompletos = signal<ReadonlySet<string>>(new Set());
  private readonly activos = signal<ReadonlySet<string>>(new Set());
  /** Algún campo tiene un dato incompleto o fuera de rango: el resultado visible no corresponde a lo escrito. */
  readonly pendiente = computed(() => this.incompletos().size > 0);
  /** Alguien está escribiendo en un campo. */
  readonly escribiendo = computed(() => this.activos().size > 0);
  /** Aumenta cada vez que un campo se confirma (al salir de él). */
  readonly confirmaciones = signal(0);

  marcar(id: string, escribiendo: boolean, incompleto: boolean): void {
    const poner = (s: ReadonlySet<string>, on: boolean) => {
      if (s.has(id) === on) return s;
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    };
    this.activos.update((s) => poner(s, escribiendo));
    this.incompletos.update((s) => poner(s, incompleto));
  }

  confirmar(id: string): void {
    this.marcar(id, false, false);
    this.confirmaciones.update((n) => n + 1);
  }
}

type Lectura = { estado: 'vacio' | 'invalido' } | { estado: 'ok' | 'fuera'; v: number };

/**
 * Campo numérico con etiqueta, unidad y ayuda. Admite coma decimal.
 * Mientras se escribe, emite cada valor válido y dentro de los límites, sin reescribir lo tecleado («12,» se queda así).
 * Al salir del campo, aplica los límites y normaliza el texto; si lo escrito no es un número, recupera el último valor válido.
 */
@Component({
  selector: 'ca-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ca-field" [for]="id">
      <span>{{ label() }}{{ unit() ? ' (' + unit() + ')' : '' }}</span>
      <input
        #campo
        [id]="id"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        [attr.placeholder]="placeholder() || null"
        [attr.aria-invalid]="incompleto() ? 'true' : null"
        (input)="escribir($any($event.target).value)"
        (change)="confirmar()"
        (blur)="confirmar()"
        [attr.aria-describedby]="help() || incompleto() ? id + '-h' : null"
      />
      @if (incompleto() && rango()) {
        <small class="ca-field-aviso" [id]="id + '-h'">{{ rango() }}</small>
      } @else if (help()) {
        <small [id]="id + '-h'">{{ help() }}</small>
      }
    </label>
  `,
})
export class CaNumber implements OnDestroy {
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
  /** `false`: el valor solo se emite al salir del campo (para datos que se guardan, como en Economía Familiar). */
  readonly inmediato = input(true);
  protected readonly id = `ca-n-${++uid}`;
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');
  private readonly edicion = inject(CaEdicion, { optional: true });
  /** El campo tiene el foco y lo tecleado aún no se ha confirmado: no se reescribe. */
  private readonly editando = signal(false);
  /** Lo tecleado no es un número completo o está fuera de los límites. */
  protected readonly incompleto = signal(false);
  protected readonly shown = computed(() => (this.vacio() && this.value() === 0 ? '' : String(this.value()).replace('.', ',')));
  protected readonly rango = computed(() => {
    const lo = this.min();
    const hi = this.max();
    const n = (v: number) => String(v).replace('.', ',');
    if (lo !== null && hi !== null) return `Escribe un número entre ${n(lo)} y ${n(hi)}.`;
    if (lo !== null) return `Escribe un número de ${n(lo)} o más.`;
    if (hi !== null) return `Escribe un número de ${n(hi)} o menos.`;
    return 'Escribe un número.';
  });

  constructor() {
    // El texto del campo refleja el valor salvo mientras la persona escribe (así no salta el cursor ni se pierde una coma).
    effect(() => {
      const texto = this.shown();
      if (this.editando()) return;
      const el = this.campo().nativeElement;
      if (el.value !== texto) el.value = texto;
    });
  }

  private leer(raw: string): Lectura {
    if (raw.trim() === '') return { estado: 'vacio' };
    const limpio = raw
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/[^\d.-]/g, '');
    if (!/\d/.test(limpio)) return { estado: 'invalido' };
    const v = Number(limpio);
    if (!Number.isFinite(v)) return { estado: 'invalido' };
    const lo = this.min();
    const hi = this.max();
    return { estado: (lo !== null && v < lo) || (hi !== null && v > hi) ? 'fuera' : 'ok', v };
  }

  protected escribir(raw: string): void {
    this.editando.set(true);
    const r = this.leer(raw);
    let incompleto = true;
    if (r.estado === 'vacio' && this.vacio()) {
      incompleto = false;
      if (this.inmediato()) this.value.set(0);
    } else if (r.estado === 'ok') {
      incompleto = false;
      if (this.inmediato()) this.value.set(r.v);
    }
    this.incompleto.set(incompleto);
    if (this.inmediato()) this.edicion?.marcar(this.id, true, incompleto);
  }

  protected confirmar(): void {
    const habiaEdicion = this.editando();
    const r = this.leer(this.campo().nativeElement.value);
    if (r.estado === 'vacio' && this.vacio()) this.value.set(0);
    else if (r.estado === 'ok' || r.estado === 'fuera') this.value.set(Math.min(this.max() ?? Infinity, Math.max(this.min() ?? -Infinity, r.v)));
    this.incompleto.set(false);
    this.editando.set(false);
    // Normaliza el texto aunque el valor no haya cambiado (p. ej., «12,50» → «12,5»).
    this.campo().nativeElement.value = this.shown();
    if (habiaEdicion && this.inmediato()) this.edicion?.confirmar(this.id);
  }

  ngOnDestroy(): void {
    this.edicion?.marcar(this.id, false, false);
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
