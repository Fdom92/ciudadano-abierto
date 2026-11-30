import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaSparkCard } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { Bolsillo } from './bolsillo';
import { ObservatorioStore, Serie } from './data';
import { ENLACES_POR_SECCION, PREGUNTAS, PREGUNTAS_POR_SECCION } from './preguntas';
import { ultimoPeriodo, ultimoValor } from './series';

interface DetalleGasto {
  execution: { source: string; initial: { source: string; values: number[] } };
  cooperation: { source: string; rows: [string, number][] };
}

/** «¿Qué quieres saber?»: preguntas guiadas de cada sección (V10) con su respuesta en la misma página. */
@Component({
  selector: 'ca-obs-questions',
  imports: [RouterLink, CaSparkCard, Bolsillo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (preguntas().length || enlaces().length) {
      <nav class="ca-questions" aria-label="Preguntas frecuentes">
        <span class="ca-eyebrow">¿Qué quieres saber?</span>
        @for (p of preguntas(); track p.i) {
          <button type="button" class="ca-button secondary" [attr.aria-expanded]="abierta() === p.i" (click)="abierta.set(abierta() === p.i ? null : p.i)">
            {{ p.texto }}
          </button>
        }
        @for (e of enlaces(); track e[0]) {
          <a class="ca-button secondary" [routerLink]="e[1]" [queryParams]="e[2] ?? {}">{{ e[0] }}</a>
        }
      </nav>
    }
    @if (actual(); as p) {
      <section class="ca-card" aria-live="polite" style="margin-bottom:1.2rem">
        <h2 style="margin-top:0">{{ p.texto }}</h2>
        <p style="font-size:1.05rem">{{ p.respuesta }}</p>
        @if (tarjetas().length) {
          <div class="ca-grid">
            @for (s of tarjetas(); track s.id) {
              <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }">
                <ca-spark-card [label]="s.name" [value]="ultimo(s)" [note]="s.unit + ' · ' + periodo(s)" [values]="s.values" />
              </a>
            }
          </div>
        }
        @if (p.extra === 'bolsillo') {
          <ca-bolsillo [ipca]="ipca()" />
        } @else if (p.extra && detalle.hasValue()) {
          @let d = detalle.value()!;
          @if (p.extra === 'cooperacion') {
            <h3>Principales receptores bilaterales · 2024</h3>
            <p class="ca-muted">Desembolsos brutos aproximados en millones de USD; no incluye toda la ayuda multilateral.</p>
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Destino</th>
                  <th class="num">M USD</th>
                </tr>
              </thead>
              <tbody>
                @for (r of d.cooperation.rows; track r[0]) {
                  <tr>
                    <td>{{ r[0] }}</td>
                    <td class="num">{{ n(r[1]) }}</td>
                  </tr>
                }
              </tbody>
            </table>
            <p><a [href]="d.cooperation.source" target="_blank" rel="noopener">OCDE · ficha de España</a></p>
          } @else {
            <h3>Ejecución no financiera del Estado · 2025</h3>
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Fase</th>
                  <th class="num">Millones de euros</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Crédito prorrogado</td>
                  <td class="num">{{ n(d.execution.initial.values.at(-1) ?? NaN) }}</td>
                </tr>
                <tr>
                  <td>Crédito definitivo</td>
                  <td class="num">272.500 aprox.</td>
                </tr>
                <tr>
                  <td>Obligaciones</td>
                  <td class="num">263.400 aprox.</td>
                </tr>
                <tr>
                  <td>Pagado</td>
                  <td class="num">257.000 aprox.</td>
                </tr>
              </tbody>
            </table>
            <p>
              <a [href]="d.execution.initial.source" target="_blank" rel="noopener">Presupuesto · SEPG</a> ·
              <a [href]="d.execution.source" target="_blank" rel="noopener">Ejecución · IGAE</a>
            </p>
          }
        }
      </section>
    }
  `,
})
export class ObsQuestions {
  readonly section = input.required<string>();
  readonly all = input<Serie[]>([]);
  private readonly store = inject(ObservatorioStore);
  protected readonly NaN = NaN;
  protected readonly abierta = signal<number | null>(null);
  protected readonly preguntas = computed(() => (PREGUNTAS_POR_SECCION[this.section()] ?? []).map((i) => ({ ...PREGUNTAS[i], i })));
  protected readonly enlaces = computed(() => ENLACES_POR_SECCION[this.section()] ?? []);
  protected readonly actual = computed(() => {
    const i = this.abierta();
    return i === null ? null : PREGUNTAS[i];
  });
  protected readonly tarjetas = computed(() => (this.actual()?.series ?? []).map((id) => this.all().find((s) => s.id === id)).filter((s): s is Serie => !!s));
  protected readonly ipca = computed(() => this.all().find((s) => s.id === 'inflacion-armonizada'));
  protected readonly detalle = resource({
    params: () => (this.actual()?.extra && this.actual()?.extra !== 'bolsillo' ? true : undefined),
    loader: () => this.store.load<DetalleGasto>('detalle-gasto'),
  });
  protected ultimo = ultimoValor;
  protected periodo = ultimoPeriodo;
  protected n = (v: number) => formatNumber(v, 1);
}
