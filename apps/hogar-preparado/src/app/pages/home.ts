import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { AGUA_EMERGENCIA, reservaAgua } from '@ca/calculators';
import { readLocal, writeLocal } from '@ca/storage';
import { CaNotice, CaNumber, CaPageHeader, CaSources, CaStat } from '@ca/ui';
import { ageInDays, formatDate, formatNumber } from '@ca/utilities';
import { KIT, KIT_FUENTE } from './kit';

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isIsoOrEmpty = (v: unknown): v is string => typeof v === 'string' && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v));

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Preparación"
      title="¿Qué necesito si hay un apagón o una emergencia?"
      intro="Calcula el agua que necesitas guardar y revisa el kit básico. Funciona sin conexión una vez abierta."
    />
    <h2>Reserva de agua</h2>
    <div class="ca-split">
      <section class="ca-card ca-form">
        <ca-number label="Personas adultas" [min]="0" [max]="30" [(value)]="adultos" />
        <ca-number label="Niñas y niños" [min]="0" [max]="30" [(value)]="ninos" />
        <ca-number label="Días de autonomía" [min]="1" [max]="30" [(value)]="dias" help="La UE fija como objetivo 72 horas (3 días) de autosuficiencia." />
        <ca-number label="Capacidad de cada garrafa o botella" unit="litros" [min]="0.25" [max]="50" [(value)]="envase" />
      </section>
      <div class="ca-grid" aria-live="polite">
        <ca-stat
          label="Agua para beber"
          [value]="num(agua().litrosTotales) + ' litros'"
          [note]="'Mínimo de ' + num(agua().litrosPersonaDia) + ' l por persona y día'"
          kind="calculo"
        />
        <ca-stat label="Envases necesarios" [value]="'' + (agua().envases ?? '—')" [note]="'De ' + num(envase()) + ' litros'" kind="calculo" />
      </div>
    </div>
    <h2>Kit de emergencia</h2>
    <ca-notice
      ><p>
        Lista de Protecció Civil de la Generalitat de Catalunya. Adáptala a tu familia: bebés, personas mayores, mascotas o necesidades médicas.
      </p></ca-notice
    >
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
    <ca-sources [sources]="[kitFuente]" updated="2026-11-27" />
  `,
})
export class HomePage {
  protected readonly adultos = signal(2);
  protected readonly ninos = signal(1);
  protected readonly dias = signal<number>(AGUA_EMERGENCIA.diasAutosuficienciaUE);
  protected readonly envase = signal(5);
  protected readonly agua = computed(() => reservaAgua({ adultos: this.adultos(), ninos: this.ninos(), dias: this.dias(), litrosEnvase: this.envase() }));
  protected readonly casa = KIT.filter((i) => i.grupo === 'casa');
  protected readonly evacuacion = KIT.filter((i) => i.grupo === 'evacuacion');
  protected readonly total = KIT.length;
  protected readonly hecho = signal<string[]>(readLocal('hogar:kit', isStringArray, []));
  protected readonly revision = signal<string>(readLocal('hogar:revision', isIsoOrEmpty, ''));
  protected readonly kitFuente = KIT_FUENTE;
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
