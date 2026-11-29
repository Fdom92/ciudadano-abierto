import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalysisCategory } from '@ca/analysis';
import { CaNotice, CaPageHeader } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, sourcesFor } from '../core/analyses';
import { AnalysisCard } from '../core/analysis-view';
import { Serie } from '../core/data';
import { useData } from '../core/use-data';

const KPI = ['crecimiento-real', 'paro-trimestral', 'sueldo-mediano', 'viv-terminadas', 'inflacion-armonizada', 'deuda-pib'];

@Component({
  selector: 'ca-inicio',
  imports: [CaPageHeader, CaNotice, RouterLink, AnalysisCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Panorama nacional" title="Situación de España"
      intro="Análisis que relacionan varios indicadores oficiales para responder preguntas concretas. Cada uno muestra su método, sus limitaciones y los datos originales." />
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

      <details class="ca-card" style="margin-top:1.5rem">
        <summary>Indicadores individuales · último dato de cada serie</summary>
        <div class="ca-grid" style="margin-top:1rem">
          @for (s of kpis(); track s.id) {
            <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }">
              <span class="ca-muted">{{ s.name }}</span>
              <div class="ca-metric">{{ ultimo(s) }}</div>
              <small class="ca-muted">{{ s.unit }} · {{ s.labels.at(-1) }}</small>
            </a>
          }
        </div>
        <p><a routerLink="/datos">Ver los {{ total() }} indicadores históricos</a></p>
      </details>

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
  protected readonly kpis = computed(() => KPI.map((id) => (this.data.value()?.['all'] as Serie[] | undefined)?.find((s) => s.id === id)).filter((s): s is Serie => !!s));
  protected readonly total = computed(() => (this.data.value()?.['all'] as Serie[] | undefined)?.length ?? 0);
  protected readonly temas = computed(() => (this.data.value()?.['topics'] as string[] | undefined) ?? []);
  protected ultimo = (s: Serie) => formatNumber(s.values.at(-1) ?? NaN, 1);
}
