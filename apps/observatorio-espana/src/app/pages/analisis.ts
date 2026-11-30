import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaLineChart, CaNotice, CaPageHeader, CaSources } from '@ca/ui';
import { formatDate, VALUE_KIND_LABEL } from '@ca/utilities';
import { ANALYSES, DATOS_ANALISIS, sourcesFor } from '@ca/observatorio';
import { AnalysisChart, AnalysisHero, ContrastView, NotesView } from '../core/analysis-view';
import { useData } from '../core/use-data';

@Component({
  selector: 'ca-analisis',
  imports: [CaPageHeader, CaNotice, CaSources, CaLineChart, RouterLink, AnalysisChart, AnalysisHero, ContrastView, NotesView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (def(); as a) {
      <p><a routerLink="/analisis">← Galería de análisis</a></p>
      <ca-page-header [eyebrow]="a.category" [title]="a.question" [intro]="a.description" />
      @if (a.status === 'pendiente') {
        <ca-notice kind="estimacion"
          ><p><strong>Pendiente de datos oficiales.</strong> Falta: {{ a.dependency }} No publicamos el análisis hasta poder verificar esa serie.</p></ca-notice
        >
      } @else if (data.error()) {
        <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
      } @else if (resultado(); as r) {
        <section aria-labelledby="n1">
          <h2 id="n1" class="ca-sr">Resumen</h2>
          <ca-analysis-hero [r]="r" />
          <p style="font-size:1.1rem">{{ r.summary }}</p>
        </section>
        <section aria-labelledby="n2">
          <h2 id="n2">Análisis completo</h2>
          @for (c of r.charts; track c.title) {
            <div class="ca-card" style="margin-bottom:1rem">
              <h3>{{ c.title }}</h3>
              <ca-analysis-chart [chart]="c" [footer]="pie()" />
            </div>
          }
          @for (t of r.contrasts ?? []; track t.title) {
            <ca-contrast [table]="t" />
          }
          @if (r.notes?.length) {
            <ca-notes [notes]="r.notes!" />
          }
          <details class="ca-card" style="margin-top:1rem">
            <summary>Cómo se calcula y limitaciones</summary>
            <h3 style="margin-top:.8rem">Cómo se calcula</h3>
            <p>{{ a.method }}</p>
            <h3>Limitaciones</h3>
            <ul>
              @for (l of a.limitations; track l) {
                <li>{{ l }}</li>
              }
            </ul>
            <p class="ca-muted">
              Mostrar dos indicadores juntos no implica que uno cause el otro. Los cambios de un indicador no se atribuyen automáticamente al gobierno de cada
              momento.
            </p>
          </details>
        </section>
        <section aria-labelledby="n3">
          <h2 id="n3">Datos de origen</h2>
          @if (r.evidence.length) {
            @for (e of r.evidence; track e.name) {
              <details class="ca-card" style="margin-bottom:.6rem">
                <summary>{{ e.name }} · {{ e.unit }} · {{ kindLabel[e.kind] }}</summary>
                <ca-line-chart [title]="e.name" [unit]="e.unit" [series]="[{ name: e.name, points: e.points, kind: e.kind }]" [digits]="2" />
              </details>
            }
          } @else {
            <p class="ca-muted">Los valores exactos están en la tabla de cada gráfica.</p>
          }
          <ca-sources [sources]="fuentes()" [updated]="a.updated" updatedLabel="Datos incorporados" />
          <p class="ca-muted">Último periodo con dato: {{ r.period }}. Revisión del análisis: {{ fecha(a.updated) }}.</p>
        </section>
      } @else if (data.hasValue()) {
        <ca-notice kind="aviso"><p>No hay datos suficientes para calcular este análisis.</p></ca-notice>
      } @else {
        <p role="status">Cargando…</p>
      }
    } @else {
      <ca-notice kind="aviso"
        ><p>No existe ese análisis. <a routerLink="/analisis">Ver la galería</a>.</p></ca-notice
      >
    }
  `,
})
export class AnalisisPage {
  readonly id = input<string>();
  protected readonly data = useData(DATOS_ANALISIS);
  protected readonly def = computed(() => ANALYSES.find((a) => a.id === this.id()));
  protected readonly resultado = computed(() => {
    const d = this.data.value();
    const a = this.def();
    return d && a?.compute ? a.compute(d) : null;
  });
  protected readonly fuentes = computed(() => {
    const d = this.data.value();
    const a = this.def();
    return d && a ? sourcesFor(a, d) : [];
  });
  protected readonly pie = computed(
    () =>
      'Observatorio España · Ciudadano Abierto · Fuentes: ' +
      this.fuentes()
        .map((f) => f.label)
        .join('; '),
  );
  protected readonly kindLabel = VALUE_KIND_LABEL;
  protected fecha = formatDate;
}
