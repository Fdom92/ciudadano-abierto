import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { AGUA_EMERGENCIA, reservaAgua, reservaComida } from '@ca/calculators';
import { readLocal, writeLocal } from '@ca/storage';
import { CaAvisoCaducidad, CaEdicion, CaNumber, CaSources, CaStat } from '@ca/ui';
import { ageInDays, formatDate, formatNumber } from '@ca/utilities';
import { KIT, KIT_FUENTES } from '@ca/data-access';

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isIsoOrEmpty = (v: unknown): v is string => typeof v === 'string' && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v));

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaNumber, CaStat, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CaEdicion],
  template: `
    <header class="ca-tool-head">
      <h1>¿Qué necesito si hay un apagón o una emergencia?</h1>
      <p class="ca-muted">Cuánta agua y comida guardar y una lista para revisar. Funciona sin conexión.</p>
    </header>
    <h2>Reserva de agua y comida</h2>
    <ca-aviso-caducidad [cifras]="cifrasLey" />
    <div class="ca-split">
      <section class="ca-card ca-form">
        <ca-number label="Personas adultas" [min]="0" [max]="30" [(value)]="adultos" />
        <ca-number label="Niñas y niños" [min]="0" [max]="30" [(value)]="ninos" />
        <ca-number
          label="Días de autonomía"
          [min]="1"
          [max]="30"
          [(value)]="dias"
          [help]="'La UE fija como objetivo ' + horasUE + ' horas (' + diasUE + ' días) de autosuficiencia.'"
        />
        <ca-number label="Capacidad de cada garrafa o botella" unit="litros" [min]="0.25" [max]="50" [(value)]="envase" />
      </section>
      <div class="ca-grid" [class.ca-tool-pendiente]="edicion.pendiente()" [attr.aria-live]="edicion.escribiendo() ? 'off' : 'polite'">
        <ca-stat
          label="Agua para beber"
          [value]="num(agua().litrosTotales) + ' litros'"
          [note]="'Mínimo de ' + num(agua().litrosPersonaDia) + ' l por persona y día'"
          kind="calculo"
        />
        <ca-stat label="Envases necesarios" [value]="'' + (agua().envases ?? '—')" [note]="'De ' + num(envase()) + ' litros'" kind="calculo" />
        <ca-stat
          label="Comida"
          [value]="num(comida().diasPersona) + (comida().diasPersona === 1 ? ' día de comida' : ' días de comida')"
          [note]="'Para ' + num(comida().personas) + ' personas y ' + num(comida().dias) + ' días: alimentos no perecederos que no necesiten cocinarse'"
          kind="calculo"
        />
      </div>
    </div>
    <h2>Kit de emergencia</h2>
    <p class="ca-tool-nota">
      Lista de Protecció Civil de la Generalitat de Catalunya, que coincide con el kit básico de 72 horas de Protección Civil estatal. Añade lo que necesiten
      bebés, mayores, mascotas o medicación.
    </p>
    <div class="ca-grid">
      <section class="ca-card">
        <h3>Para quedarse en casa</h3>
        @for (i of casa; track i.id) {
          <label class="ca-check"
            ><input type="checkbox" [checked]="hecho().includes(i.id)" (change)="toggle(i.id)" /> <span>{{ i.texto }}</span></label
          >
        }
      </section>
      <section class="ca-card">
        <h3>Si hay que salir (mochila)</h3>
        @for (i of evacuacion; track i.id) {
          <label class="ca-check"
            ><input type="checkbox" [checked]="hecho().includes(i.id)" (change)="toggle(i.id)" /> <span>{{ i.texto }}</span></label
          >
        }
      </section>
    </div>
    <p aria-live="polite">
      <strong>{{ hecho().length }} de {{ total }}</strong> elementos preparados.
    </p>
    <section class="ca-card">
      <h3>Recordatorio de revisión</h3>
      <p class="ca-muted">Revisa caducidades, pilas y medicación de vez en cuando. Marca la fecha de tu última revisión; se guarda solo en este navegador.</p>
      <p>
        @if (revision()) {
          Última revisión: <strong>{{ fecha(revision()) }}</strong> (hace {{ dias_(revision()) }} días).
        } @else {
          Aún no has registrado ninguna revisión.
        }
      </p>
      <button type="button" class="ca-button" (click)="revisadoHoy()">He revisado el kit hoy</button>
    </section>
    <ca-sources [sources]="kitFuentes" updated="2026-12-01" />
  `,
})
export class HomePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [AGUA_EMERGENCIA];
  /** Estado de edición de los campos: sin anunciar en cada tecla ni dar por bueno un dato a medias. */
  protected readonly edicion = inject(CaEdicion);
  protected readonly diasUE = AGUA_EMERGENCIA.diasAutosuficienciaUE;
  protected readonly horasUE = AGUA_EMERGENCIA.diasAutosuficienciaUE * 24;
  protected readonly adultos = signal(2);
  protected readonly ninos = signal(1);
  protected readonly dias = signal<number>(AGUA_EMERGENCIA.diasAutosuficienciaUE);
  protected readonly envase = signal(5);
  protected readonly comida = computed(() => reservaComida({ adultos: this.adultos(), ninos: this.ninos(), dias: this.dias() }));
  protected readonly agua = computed(() => reservaAgua({ adultos: this.adultos(), ninos: this.ninos(), dias: this.dias(), litrosEnvase: this.envase() }));
  protected readonly casa = KIT.filter((i) => i.grupo === 'casa');
  protected readonly evacuacion = KIT.filter((i) => i.grupo === 'evacuacion');
  protected readonly total = KIT.length;
  protected readonly hecho = signal<string[]>(readLocal('hogar:kit', isStringArray, []));
  protected readonly revision = signal<string>(readLocal('hogar:revision', isIsoOrEmpty, ''));
  protected readonly kitFuentes = KIT_FUENTES;
  constructor() {
    effect(() => writeLocal('hogar:kit', this.hecho()));
    effect(() => writeLocal('hogar:revision', this.revision()));
  }
  protected toggle(id: string): void {
    this.hecho.update((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
  }
  protected revisadoHoy(): void {
    this.revision.set(new Date().toISOString().slice(0, 10));
  }
  protected num = (v: number) => formatNumber(v, 2);
  protected fecha = formatDate;
  protected dias_ = (iso: string) => ageInDays(iso) ?? 0;
}
