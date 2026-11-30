import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader, CaSelect, CaSparkCard, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { Serie, ultimoIndice } from '../core/data';
import { OCDE, PRIORIDAD } from '@ca/observatorio';
import { ContrastView } from '../core/analysis-view';
import * as modelo from '@ca/observatorio';
import type { Contraste } from '@ca/observatorio';
import { useData } from '../core/use-data';
import { ultimoValor } from '../core/series';

@Component({
  selector: 'ca-contraste',
  imports: [CaPageHeader, CaNotice, CaSelect, CaSparkCard, ContrastView, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Gestión de gobiernos"
      title="Resultados por tema"
      intro="Qué dicen los datos, con qué otras fuentes se contrastan y cómo comprobar una afirmación."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <ca-select label="Área de política pública" [options]="temas()" [value]="temaActual()" (valueChange)="ir($event)" />
      <section class="ca-card" style="margin:1rem 0">
        <h2 style="margin-top:0">Cómo va este ámbito</h2>
        <p class="ca-muted">
          Indicadores complementarios: cada serie tiene su frecuencia y periodo. No sumamos indicadores ni atribuimos automáticamente variaciones a un gobierno.
        </p>
        <div class="ca-grid">
          @for (s of indicadores().slice(0, 4); track s.id) {
            <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }"
              ><ca-spark-card [label]="s.name" [value]="ult(s)" [note]="s.unit + ' · ' + previo(s)" [values]="s.values"
            /></a>
          }
        </div>
        @if (indicadores().length > 4) {
          <details>
            <summary>Todos los indicadores de {{ temaActual().toLowerCase() }} ({{ indicadores().length }})</summary>
            <ul>
              @for (s of indicadores().slice(4); track s.id) {
                <li>
                  <a routerLink="/datos" [queryParams]="{ id: s.id }">{{ s.name }}</a>: {{ ult(s) }} {{ s.unit }}
                </li>
              }
            </ul>
          </details>
        }
        @if (ocde(); as o) {
          <ca-contrast [table]="o" />
        }
      </section>
      <p class="ca-muted">{{ lista().length }} análisis · revisados el {{ revisado() }}</p>
      @for (c of lista(); track c.title) {
        <article class="ca-card" style="margin-bottom:.8rem">
          <span class="ca-eyebrow">{{ c.topic }}</span>
          <h2 style="margin-top:.2rem">{{ c.title }}</h2>
          <p><strong>Qué dicen los datos.</strong> {{ c.finding }}</p>
          <h3>Qué cambia al contrastarlo</h3>
          <p>{{ c.contrast }}</p>
          <div class="ca-notes">
            <h3>Qué falta para atribuir el resultado</h3>
            <p style="margin:0">{{ c.test }}</p>
          </div>
          <details open>
            <summary>Procedencia de la evidencia</summary>
            <ul>
              @for (s of refs(c); track s.url) {
                <li>
                  <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a> <span class="ca-muted">{{ s.origen }}</span>
                </li>
              }
            </ul>
          </details>
        </article>
      }
      <section class="ca-card">
        <h3 style="margin-top:0">Seguir investigando</h3>
        <p class="ca-sources-row">
          <a routerLink="/datos" [queryParams]="{ tema: temaActual() }">Indicadores de {{ temaActual().toLowerCase() }}</a>
          <a routerLink="/debate" [queryParams]="{ tema: temaActual() }">Declaraciones sobre {{ temaActual().toLowerCase() }}</a>
          <a routerLink="/programas" [queryParams]="{ tema: temaActual() }">Propuestas electorales</a>
          <a routerLink="/pactos" [queryParams]="{ tema: temaActual() }">Compromisos documentados</a>
        </p>
      </section>
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class ContrastePage {
  readonly tema = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  private readonly todos = computed(() => modelo.contrastes(this.data.value()));
  protected readonly revisado = computed(() => modelo.revisionContrastes(this.data.value()));
  private readonly listaTemas = computed(() => modelo.temas(this.data.value()));
  protected readonly temas = computed<Option<string>[]>(() => this.listaTemas().map((t) => ({ value: t, label: t })));
  /** Como en la V10, «Empleo» si no se indica un tema válido. */
  protected readonly temaActual = computed(() => (this.listaTemas().includes(this.tema() ?? '') ? (this.tema() as string) : 'Empleo'));
  protected readonly lista = computed(() => this.todos().filter((c) => c.topic === this.temaActual()));
  protected readonly indicadores = computed(() => {
    const pr = PRIORIDAD[this.temaActual()] ?? [];
    const rank = (s: Serie) => (pr.includes(s.id) ? pr.indexOf(s.id) : pr.length);
    return modelo
      .series(this.data.value())
      .filter((s) => s.topic === this.temaActual() && ultimoIndice(s.values) >= 0)
      .sort((a, b) => rank(a) - rank(b));
  });
  protected readonly ocde = computed(() => {
    const o = OCDE[this.temaActual()];
    return o
      ? {
          title: o.title + ' · comparativa OCDE',
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: o.rows.map(([l, es, oc, u]) => ({ label: l, values: [formatNumber(es, 1), formatNumber(oc, 1), u], source: { label: o.date, url: o.source } })),
          note: o.note,
        }
      : null;
  });
  protected refs = (c: Contraste) => {
    const map = modelo.fuentesContraste(this.data.value());
    return (c.refs ?? []).flatMap((id) => {
      const x = map?.[id];
      return x && /^https?:\/\//.test(x[1]) ? [{ label: x[0], url: x[1], origen: x[2] ?? '' }] : [];
    });
  };
  protected ult = ultimoValor;
  protected previo(s: Serie): string {
    const i = ultimoIndice(s.values);
    const j = ultimoIndice(s.values.slice(0, i));
    return s.labels[i] + (j >= 0 ? ` · anterior: ${formatNumber(s.values[j] as number, 2)} (${s.labels[j]})` : '');
  }
  protected ir(t: string): void {
    this.router.navigate([], { queryParams: { tema: t } });
  }
}
