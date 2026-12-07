import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalysisResult, ChartSpec, ContrastTable } from '@ca/analysis';
import { CaBarChart, CaLineChart } from '@ca/ui';
import { VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';

/** Una gráfica de un análisis, según su tipo. */
@Component({
  selector: 'ca-analysis-chart',
  imports: [CaLineChart, CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = chart();
    @if (c.bars) {
      <ca-bar-chart
        [title]="c.title"
        [unit]="c.unit"
        [items]="c.bars"
        [digits]="c.digits ?? 1"
        [suffix]="c.suffix ?? ''"
        [footer]="footer()"
        [compact]="simple()"
      />
    } @else if (c.series) {
      <ca-line-chart
        [title]="c.title"
        [unit]="c.unit"
        [series]="c.series"
        [includeZero]="c.includeZero ?? false"
        [digits]="c.digits ?? 1"
        [gap]="c.gap ?? false"
        [markers]="simple() ? [] : (c.markers ?? [])"
        [footer]="footer()"
        [compact]="simple()"
      />
    }
  `,
})
export class AnalysisChart {
  readonly chart = input.required<ChartSpec>();
  readonly footer = input('');
  /** En el resumen se omiten los hitos para simplificar. */
  readonly simple = input(false);
}

/** Etiqueta de la clase de valor, con color neutro según sea dato o modelo. */
@Component({
  selector: 'ca-kind',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ca-tag ca-kind" [class.warn]="kind() !== 'oficial' && kind() !== 'calculo'">{{ label() }}</span>`,
})
export class KindTag {
  readonly kind = input.required<ValueKind>();
  protected readonly label = computed(() => VALUE_KIND_LABEL[this.kind()]);
}

/** Cabecera de infografía: cifra destacada y frase que la explica. */
@Component({
  selector: 'ca-analysis-hero',
  imports: [KindTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ca-hero">
      <div class="ca-hero-value">{{ r().headline.value }}</div>
      <div>
        <p class="ca-hero-label">{{ r().headline.label }}</p>
        <ca-kind [kind]="r().headline.kind" />
      </div>
    </div>
  `,
})
export class AnalysisHero {
  readonly r = input.required<AnalysisResult>();
}

/** Contraste con otras fuentes: cada fila enlaza a su origen. */
@Component({
  selector: 'ca-contrast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = table();
    <section class="ca-contrast">
      <h3>{{ t.title }}</h3>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              @for (c of t.columns; track $index) {
                <th [class.num]="$index > 0">{{ c }}</th>
              }
              @if (conFuente()) {
                <th>Fuente</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (r of t.rows; track $index) {
              <tr>
                <th scope="row" style="background:none">{{ r.label }}</th>
                @for (v of r.values; track $index) {
                  <td class="num">{{ v }}</td>
                }
                @if (conFuente()) {
                  <td>
                    @if (r.source) {
                      <a [href]="r.source.url" target="_blank" rel="noopener">{{ r.source.label }}</a>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (t.note) {
        <p class="ca-muted">{{ t.note }}</p>
      }
    </section>
  `,
})
export class ContrastView {
  readonly table = input.required<ContrastTable>();
  /** La columna de fuente solo aparece si alguna fila cita una. */
  protected readonly conFuente = computed(() => this.table().rows.some((r) => r.source));
}

/** Matices numerados para interpretar bien el resultado. */
@Component({
  selector: 'ca-notes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ca-notes">
      <h3>Matices para interpretarlo</h3>
      <ol>
        @for (n of notes(); track $index) {
          <li>{{ n }}</li>
        }
      </ol>
    </section>
  `,
})
export class NotesView {
  readonly notes = input.required<string[]>();
}

/** Nivel 1: pregunta, cifra destacada, gráfica simplificada e interpretación breve, con las fuentes al pie. */
@Component({
  selector: 'ca-analysis-card',
  imports: [RouterLink, AnalysisChart, AnalysisHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="ca-card ca-infographic">
      <header class="ca-infographic-head">
        <span class="ca-eyebrow">{{ category() }}</span>
        @if (result(); as r) {
          <span class="ca-eyebrow">{{ r.period }}</span>
        }
      </header>
      <h3 class="ca-infographic-title">{{ question() }}</h3>
      @if (result(); as r) {
        <ca-analysis-hero [r]="r" />
        @if (showChart()) {
          <ca-analysis-chart [chart]="r.charts[0]" [simple]="true" />
        }
        <p>{{ r.summary }}</p>
      } @else {
        <p class="ca-muted">Sin datos suficientes para calcularlo.</p>
      }
      <footer class="ca-infographic-foot">
        <span class="ca-muted">Fuentes: {{ sources() }}</span>
        <a [routerLink]="['/analisis', id()]">Contraste, matices y datos de origen →</a>
      </footer>
    </article>
  `,
})
export class AnalysisCard {
  readonly id = input.required<string>();
  readonly question = input.required<string>();
  readonly category = input('');
  readonly result = input<AnalysisResult | null>(null);
  readonly showChart = input(true);
  readonly sources = input('');
}
