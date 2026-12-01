import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CondicionesHipoteca, ModalidadHipoteca } from '@ca/calculators';
import { CaNumber, CaSelect, Option } from '@ca/ui';

/** Lo que escribe la persona sobre el tipo de su hipoteca. El Euríbor y el plazo se reciben aparte (son comunes). */
export interface TipoHipoteca {
  modalidad: ModalidadHipoteca;
  /** Fija: el tipo; variable: el tipo inicial; mixta: el tipo de los años fijos. */
  tipo: number;
  /** Variable: meses con el tipo inicial. Mixta: años a tipo fijo. */
  periodoFijo: number;
  diferencial: number;
}

export const TIPO_INICIAL: TipoHipoteca = { modalidad: 'fija', tipo: 3, periodoFijo: 0, diferencial: 0 };

/** Valores de partida al cambiar de modalidad: 12 meses de tipo inicial (variable) o 5 años fijos (mixta), editables. */
const PERIODO_POR_DEFECTO: Record<ModalidadHipoteca, number> = { fija: 0, variable: 12, mixta: 5 };

export const MODALIDADES: Option<ModalidadHipoteca>[] = [
  { value: 'fija', label: 'Fija' },
  { value: 'variable', label: 'Variable' },
  { value: 'mixta', label: 'Mixta' },
];

/** Condiciones para el cálculo a partir de lo escrito, el Euríbor supuesto y el plazo. */
export function aCondiciones(t: TipoHipoteca, euribor: number, plazoMeses: number): CondicionesHipoteca {
  const mesesFijos = t.modalidad === 'mixta' ? Math.round(t.periodoFijo * 12) : Math.round(t.periodoFijo);
  return { modalidad: t.modalidad, tipoFijo: t.tipo, mesesFijos, euribor, diferencial: t.diferencial, plazoMeses };
}

/** Faltan datos para calcular: en variable o mixta hace falta el diferencial que ofrece el banco. */
export const faltaDiferencial = (t: TipoHipoteca) => t.modalidad !== 'fija' && t.diferencial <= 0;

/** Campos del tipo de interés según la modalidad. */
@Component({
  selector: 'ca-condiciones',
  imports: [CaNumber, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = valor();
    <ca-select
      label="Tipo de interés"
      [options]="modalidades"
      [value]="t.modalidad"
      (valueChange)="modalidad($event)"
      help="Fija: el mismo interés siempre. Variable: Euríbor más un diferencial, revisado cada cierto tiempo. Mixta: unos años fija y después variable."
    />
    <ca-number [label]="etiquetaTipo()" unit="%" [min]="0" [max]="30" [value]="t.tipo" (valueChange)="set('tipo', $event)" />
    @if (t.modalidad === 'variable') {
      <ca-number
        label="Meses con el tipo inicial"
        [min]="1"
        [max]="120"
        [value]="t.periodoFijo"
        (valueChange)="set('periodoFijo', $event)"
        help="Lo habitual es que el primer año (o los primeros meses) tenga un tipo fijo; después se revisa con el Euríbor."
      />
    }
    @if (t.modalidad === 'mixta') {
      <ca-number label="Años a tipo fijo" [min]="1" [max]="40" [value]="t.periodoFijo" (valueChange)="set('periodoFijo', $event)" />
    }
    @if (t.modalidad !== 'fija') {
      <ca-number
        label="Diferencial"
        unit="puntos"
        [min]="0"
        [max]="10"
        [vacio]="true"
        placeholder="El que te ofrece el banco"
        [value]="t.diferencial"
        (valueChange)="set('diferencial', $event)"
        help="Lo que se suma al Euríbor en cada revisión. Viene en la oferta del banco."
      />
    }
  `,
})
export class CaCondiciones {
  readonly valor = model.required<TipoHipoteca>();
  protected readonly modalidades = MODALIDADES;
  protected readonly etiquetaTipo = computed(() =>
    this.valor().modalidad === 'fija' ? 'Interés anual' : this.valor().modalidad === 'variable' ? 'Interés inicial' : 'Interés de los años fijos',
  );
  protected modalidad(m: ModalidadHipoteca): void {
    this.valor.update((t) => ({ ...t, modalidad: m, periodoFijo: m === t.modalidad ? t.periodoFijo : PERIODO_POR_DEFECTO[m] }));
  }
  protected set<K extends keyof TipoHipoteca>(k: K, v: TipoHipoteca[K]): void {
    this.valor.update((t) => ({ ...t, [k]: v }));
  }
}

/** Campo del Euríbor supuesto, con el último dato oficial como referencia. */
@Component({
  selector: 'ca-euribor',
  imports: [CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <ca-number label="Euríbor que supones" unit="%" [min]="-5" [max]="20" [(value)]="valor" [help]="ayuda()" /> `,
})
export class CaEuribor {
  readonly valor = model.required<number>();
  /** Último dato oficial: mes («2026-10») y valor. */
  readonly ultimo = input<{ mes: string; valor: number } | null>(null);
  protected readonly ayuda = computed(() => {
    const u = this.ultimo();
    if (!u) return 'Euríbor a 12 meses. Cargando el último dato oficial…';
    const [anio, mes] = u.mes.split('-');
    const nombre = new Date(Number(anio), Number(mes) - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    return `Euríbor a 12 meses: ${u.valor.toLocaleString('es-ES')} % en ${nombre} (media mensual, Eurostat). Cámbialo para ver otros escenarios.`;
  });
}
