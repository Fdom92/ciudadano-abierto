import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalysisResult, ChartSpec } from '@ca/analysis';
import { CaBarChart, CaLineChart } from '@ca/ui';
import { VALUE_KIND_LABEL } from '@ca/utilities';

/** Una gráfica de un análisis, según su tipo. */
@Component({
  selector: 'ca-analysis-chart',
  imports: [CaLineChart, CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = chart();
    @if (c.bars) {
      <ca-bar-chart [title]="c.title" [unit]="c.unit" [items]="c.bars" [digits]="c.digits ?? 1" [footer]="footer()" />
    } @else if (c.series) {
      <ca-line-chart [title]="c.title" [unit]="c.unit" [series]="c.series" [includeZero]="c.includeZero ?? false" [digits]="c.digits ?? 1" [footer]="footer()" />
    }
  `,
})
export class AnalysisChart {
  readonly chart = input.required<ChartSpec>();
  readonly footer = input('');
}

/** Nivel 1: pregunta, cifra destacada, gráfica simplificada e interpretación breve. */
@Component({
  selector: 'ca-analysis-card',
  imports: [RouterLink, AnalysisChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="ca-card" style="height:100%">
      <span class="ca-eyebrow">{{ category() }}</span>
      <h3 style="margin-top:.3rem">{{ question() }}</h3>
      @if (result(); as r) {
        <div class="ca-metric">{{ r.headline.value }}</div>
        <p class="ca-muted" style="margin-top:0">{{ r.headline.label }} <span class="ca-tag ca-kind" [class.warn]="r.headline.kind !== 'oficial' && r.headline.kind !== 'calculo'">{{ kind() }}</span></p>
        <p>{{ r.summary }}</p>
        @if (showChart()) {
          <ca-analysis-chart [chart]="r.charts[0]" />
        }
      } @else {
        <p class="ca-muted">Sin datos suficientes para calcularlo.</p>
      }
      <p><a [routerLink]="['/analisis', id()]">Ver el análisis completo, las fuentes y los datos</a></p>
    </article>
  `,
})
export class AnalysisCard {
  readonly id = input.required<string>();
  readonly question = input.required<string>();
  readonly category = input('');
  readonly result = input<AnalysisResult | null>(null);
  readonly showChart = input(true);
  protected readonly kind = computed(() => {
    const r = this.result();
    return r ? VALUE_KIND_LABEL[r.headline.kind] : '';
  });
}
