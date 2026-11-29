import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalysisCategory } from '@ca/analysis';
import { CaNotice, CaPageHeader, CaSparkCard } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, sourcesFor } from '../core/analyses';
import { AnalysisCard } from '../core/analysis-view';
import { Serie, ultimoIndice } from '../core/data';
import { GRUPOS } from '../core/preguntas';
import { ObsQuestions } from '../core/questions';
import { useData } from '../core/use-data';


@Component({
  selector: 'ca-inicio',
  imports: [CaPageHeader, CaNotice, RouterLink, AnalysisCard, CaSparkCard, ObsQuestions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Panorama nacional" title="Situación de España"
      intro="Análisis que relacionan varios indicadores oficiales para responder preguntas concretas. Cada uno muestra su método, sus limitaciones y los datos originales." />
    <ca-obs-questions section="inicio" [all]="todas()" />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos. Comprueba la conexión y recarga la página.</p></ca-notice>
    } @else if (!data.hasValue()) {
      <p role="status">Cargando los datos del observatorio…</p>
    } @else {
      @for (g of grupos(); track g.categoria) {
        <h2>{{ g.categoria }}</h2>
        <div class="ca-grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">
          @for (a of g.destacados; track a.id) {
            <ca-analysis-card [id]="a.id" [question]="a.question" [category]="a.category" [result]="a.result" [sources]="a.fuentes" />
          }
        </div>
        @if (g.resto.length) {
          <details style="margin-bottom:1rem">
            <summary>Más análisis de {{ g.categoria.toLowerCase() }} ({{ g.resto.length }})</summary>
            <ul>
              @for (a of g.resto; track a.id) {
                <li><a [routerLink]="['/analisis', a.id]">{{ a.question }}</a>{{ a.status === 'pendiente' ? ' — pendiente de datos oficiales' : '' }}</li>
              }
            </ul>
          </details>
        }
      }
      <p><a class="ca-button" routerLink="/analisis">Galería de todos los análisis</a></p>

      <h2>Indicadores individuales</h2>
      <p class="ca-muted">Último dato de cada serie oficial. Pulsa una cifra para ver su evolución, su fuente y compararla con la UE.</p>
      @for (g of panel(); track g.titulo) {
        <details class="ca-card" style="margin-bottom:.6rem">
          <summary>{{ g.titulo }} ({{ g.destacados.length + g.resto.length }} indicadores)</summary>
          <div class="ca-grid" style="margin-top:.8rem">
            @for (s of g.destacados; track s.id) {
              <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }"><ca-spark-card [label]="s.name" [value]="ultimo(s)" [note]="s.unit + ' · ' + periodo(s)" [values]="s.values" /></a>
            }
          </div>
          @if (g.resto.length) {
            <details>
              <summary>Ver más ({{ g.resto.length }} indicadores)</summary>
              <div class="ca-grid" style="margin-top:.8rem">
                @for (s of g.resto; track s.id) {
                  <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }"><ca-spark-card [label]="s.name" [value]="ultimo(s)" [note]="s.unit + ' · ' + periodo(s)" [values]="s.values" /></a>
                }
              </div>
            </details>
          }
        </details>
      }
      <p><a routerLink="/datos">Todos los indicadores históricos ({{ total() }})</a></p>

      <h2>Explorar por tema</h2>
      <div class="ca-grid">
        @for (t of temas(); track t) {
          <a class="ca-card" routerLink="/contraste" [queryParams]="{ tema: t }"><strong>{{ t }}</strong></a>
        }
      </div>
    }
  `,
})
export class InicioPage {
  protected readonly data = useData(['cuentas']);
  private readonly resultados = computed(() => {
    const d = this.data.value();
    return d ? ANALYSES.map((a) => ({ ...a, result: a.status === 'publicado' ? (a.compute?.(d) ?? null) : null, fuentes: sourcesFor(a, d).map((f) => f.label).join(' · ') })) : [];
  });
  protected readonly grupos = computed(() => {
    const cats = [...new Set(this.resultados().map((a) => a.category))] as AnalysisCategory[];
    return cats.map((categoria) => {
      const todos = this.resultados().filter((a) => a.category === categoria);
      const destacados = todos.filter((a) => a.featured && a.result);
      return { categoria, destacados, resto: todos.filter((a) => !destacados.includes(a)) };
    });
  });
  protected readonly todas = computed(() => (this.data.value()?.['all'] as Serie[] | undefined) ?? []);
  protected readonly total = computed(() => this.todas().length);
  /** Panel de indicadores de la V10: destacados y «ver más» por grupo, sin repetir series. */
  protected readonly panel = computed(() => {
    const all = this.todas();
    const byId = (ids: string[]) => ids.map((id) => all.find((s) => s.id === id)).filter((s): s is Serie => !!s);
    const asignadas = new Set(GRUPOS.flatMap(([, ids, , extra]) => [...ids, ...(extra ?? [])]));
    return GRUPOS.map(([titulo, ids, temas, extra]) => ({
      titulo,
      destacados: byId(ids),
      resto: [...byId(extra ?? []), ...all.filter((s) => temas.includes(s.topic) && !asignadas.has(s.id))],
    }));
  });
  protected periodo(s: Serie): string {
    const i = ultimoIndice(s.values);
    return i < 0 ? '' : s.labels[i];
  }
  protected readonly temas = computed(() => (this.data.value()?.['topics'] as string[] | undefined) ?? []);
  protected ultimo(s: Serie): string {
    const i = ultimoIndice(s.values);
    return i < 0 ? 'Sin dato' : formatNumber(s.values[i] as number, 2);
  }
}
