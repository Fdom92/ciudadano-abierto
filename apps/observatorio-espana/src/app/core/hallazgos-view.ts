import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ObservatorioData } from '@ca/search';
import { candidatos, Hallazgo, Pilar, seleccionar, TipoHallazgo, vistazo } from '@ca/observatorio';
import { CaLineChart } from '@ca/ui';
import { AnalysisChart, AnalysisHero } from './analysis-view';

const TIPO: Record<TipoHallazgo, string> = {
  analisis: 'Cruce de datos',
  cambio: 'Cambio en cinco años',
  europa: 'Frente a Europa',
  record: 'Récord de la serie',
  media: 'Frente a su media',
};
const SENTIDO = { mejora: 'Mejora', empeora: 'Empeora', neutro: 'Contexto' } as const;

/** Un hallazgo: interpretación, gráfica compacta, fuentes y por qué se ha seleccionado. */
@Component({
  selector: 'ca-hallazgo',
  imports: [RouterLink, AnalysisChart, AnalysisHero, CaLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let h = hallazgo();
    <article class="ca-card ca-infographic ca-hallazgo">
      <header class="ca-infographic-head">
        <span class="ca-eyebrow">{{ posicion() }} · {{ tipo[h.tipo] }}</span>
        @if (h.sentido !== 'neutro' || h.tipo !== 'analisis') {
          <span class="ca-tag" [class.ok]="h.sentido === 'mejora'" [class.warn]="h.sentido === 'empeora'">{{ sentido[h.sentido] }}</span>
        }
      </header>
      @if (h.porQue && h.sentido !== 'neutro') {
        <p class="ca-muted" style="margin:.2rem 0 0;font-size:.9rem">{{ sentido[h.sentido] }}: {{ h.porQue }}.</p>
      }
      @if (h.analisis; as a) {
        <h3 class="ca-infographic-title">{{ h.titulo }}</h3>
        <ca-analysis-hero [r]="a.result" />
        <p>{{ a.result.summary }}</p>
        <ca-analysis-chart [chart]="a.result.charts[0]" [simple]="true" />
      } @else if (h.serie; as s) {
        <h3 class="ca-infographic-title">{{ h.titulo }}</h3>
        <ca-line-chart [title]="s.name" [unit]="s.unit + ' · ' + s.sourceLabel" [series]="lineas()" [compact]="true" />
      }
      <footer class="ca-infographic-foot">
        <span class="ca-muted">Fuentes: {{ fuentes() }}</span>
        <span class="ca-muted" [title]="detalle()">{{ motivo() }}</span>
        @if (h.analisis) {
          <a [routerLink]="['/analisis', h.id]">Interpretación completa, contraste y datos →</a>
        } @else if (h.serie; as s) {
          <a routerLink="/datos" [queryParams]="{ id: s.id }">Serie completa y fuente →</a>
        }
      </footer>
    </article>
  `,
})
export class HallazgoCard {
  readonly hallazgo = input.required<Hallazgo>();
  readonly posicion = input(1);
  protected readonly tipo = TIPO;
  protected readonly sentido = SENTIDO;
  protected readonly fuentes = computed(() =>
    this.hallazgo()
      .fuentes.map((f) => f.label)
      .join(' · '),
  );
  /** Por qué se ha elegido, en palabras: lo que más pesa en su puntuación. */
  protected readonly motivo = computed(() => {
    const p = this.hallazgo().puntuacion;
    const razones = [
      p.impacto >= 3 ? 'afecta directamente a tu bolsillo o a tu vida diaria' : '',
      p.magnitud >= 2 ? 'el cambio es grande' : '',
      p.cruce >= 1 ? 'cruza datos de varias fuentes' : '',
      p.actualidad >= 2 ? 'el dato es reciente' : '',
    ].filter(Boolean);
    return razones.length ? `Destacado porque ${razones.join(', ')}.` : '';
  });
  protected readonly detalle = computed(() => {
    const p = this.hallazgo().puntuacion;
    return `Relevancia ${p.total}/10: impacto ${p.impacto}, magnitud ${p.magnitud}, cruce ${p.cruce}, actualidad ${p.actualidad}`;
  });
  protected readonly lineas = computed(() => {
    const s = this.hallazgo().serie;
    if (!s) return [];
    const es = { name: 'España', points: s.labels.map((label, i) => ({ label, value: s.values[i] ?? null })), kind: 'oficial' as const };
    const ue = s.euValues?.some((v) => typeof v === 'number')
      ? [{ name: 'UE-27', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })), kind: 'oficial' as const }]
      : [];
    return [es, ...ue];
  });
}

/**
 * Lo más relevante de un pilar: de todas las interpretaciones posibles con sus datos, las que más puntúan
 * (docs/OBSERVATORIO-RELEVANCIA.md). El resto, plegado.
 */
@Component({
  selector: 'ca-hallazgos',
  imports: [RouterLink, HallazgoCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let s = seleccion();
    <h2 style="margin-bottom:.2rem">Lo más relevante</h2>
    <p class="ca-muted" style="margin-top:0">
      {{ s.destacados.length }} de {{ total() }} interpretaciones posibles con los datos de este pilar, ordenadas por relevancia para el ciudadano.
      <a routerLink="/metodo" fragment="relevancia">Cómo se eligen</a> · <a routerLink="/metodo" fragment="glosario">Qué significa cada término</a>
    </p>
    <section class="ca-card ca-resumen" aria-label="Resumen">
      <h3 style="margin-top:0">En resumen</h3>
      <ol>
        @for (h of s.destacados; track h.id; let i = $index) {
          <li>
            <button type="button" class="ca-link" (click)="ir(i)">{{ frase(h) }}</button>
            @if (h.sentido !== 'neutro') {
              {{ ' '
              }}<span class="ca-tag" [class.ok]="h.sentido === 'mejora'" [class.warn]="h.sentido === 'empeora'">{{
                h.sentido === 'mejora' ? 'Mejora' : 'Empeora'
              }}</span>
            }
          </li>
        }
      </ol>
    </section>
    <ol class="ca-stack" style="list-style:none;padding:0">
      @for (h of s.destacados.slice(0, visibles); track h.id; let i = $index) {
        <li [id]="'hallazgo-' + (i + 1)"><ca-hallazgo [hallazgo]="h" [posicion]="i + 1" /></li>
      }
    </ol>
    @if (s.destacados.length > visibles) {
      <details class="ca-card" style="margin-bottom:1rem" [open]="masAbierto()" (toggle)="masAbierto.set($any($event.target).open)">
        <summary>Ver {{ s.destacados.length - visibles }} hallazgos destacados más</summary>
        <ol class="ca-stack" style="list-style:none;padding:0" [start]="visibles + 1">
          @for (h of s.destacados.slice(visibles); track h.id; let i = $index) {
            <li [id]="'hallazgo-' + (i + visibles + 1)"><ca-hallazgo [hallazgo]="h" [posicion]="i + visibles + 1" /></li>
          }
        </ol>
      </details>
    }
    @if (s.otros.length) {
      <details class="ca-card" style="margin-bottom: 1rem">
        <summary>Otras interpretaciones, menos relevantes ({{ s.otros.length }})</summary>
        <ul>
          @for (h of s.otros; track h.id) {
            <li>
              @if (h.analisis) {
                <a [routerLink]="['/analisis', h.id]">{{ h.titulo }}</a>
              } @else {
                <a routerLink="/datos" [queryParams]="{ id: h.serie?.id }">{{ h.titulo }}</a>
              }
              <span class="ca-muted"> · relevancia {{ h.puntuacion.total }}/10</span>
            </li>
          }
        </ul>
      </details>
    }
  `,
})
export class HallazgosView {
  readonly pilar = input.required<Pilar>();
  readonly data = input.required<ObservatorioData>();
  private readonly lista = computed(() => candidatos(this.pilar(), this.data()));
  protected readonly seleccion = computed(() => seleccionar(this.lista()));
  protected readonly total = computed(() => this.lista().length);
  /** Frase del resumen: la cifra del análisis con su explicación, o la interpretación del indicador. */
  protected frase(h: Hallazgo): string {
    const r = h.analisis?.result;
    return r ? `${r.headline.value} ${r.headline.label}` : h.titulo;
  }
  /** Tarjetas a la vista; el resto de destacados se pliega para que la página no sea interminable. */
  protected readonly visibles = 4;
  protected readonly masAbierto = signal(false);
  protected ir(i: number): void {
    if (i >= this.visibles) this.masAbierto.set(true);
    // Tras abrir el desplegable, espera a que se pinte antes de desplazarse.
    setTimeout(() => document.getElementById('hallazgo-' + (i + 1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}

/**
 * Vistazo de un pilar (una pantalla): las cuatro lecturas más relevantes en una frase, con su mejora o empeora, y la
 * principal con su gráfica. El resto está en «A fondo» (docs/ROADMAP.md, Observatorio en dos niveles).
 */
@Component({
  selector: 'ca-vistazo',
  imports: [HallazgoCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let v = lecturas();
    <div class="ca-vistazo-grid">
      <section class="ca-card ca-resumen ca-vistazo" aria-label="De un vistazo">
        <h2>De un vistazo</h2>
        <ul>
          @for (h of v; track h.id) {
            <li>
              <span>{{ frase(h) }}</span>
              @if (h.sentido !== 'neutro') {
                {{ ' '
                }}<span class="ca-tag" [class.ok]="h.sentido === 'mejora'" [class.warn]="h.sentido === 'empeora'">{{
                  h.sentido === 'mejora' ? 'Mejora' : 'Empeora'
                }}</span>
              }
            </li>
          }
        </ul>
      </section>
      @if (v[0]; as h) {
        <ca-hallazgo [hallazgo]="h" [posicion]="1" />
      }
    </div>
  `,
})
export class VistazoView {
  readonly pilar = input.required<Pilar>();
  readonly data = input.required<ObservatorioData>();
  protected readonly lecturas = computed(() => vistazo(this.pilar(), this.data()));
  protected frase(h: Hallazgo): string {
    const r = h.analisis?.result;
    return r ? `${r.headline.value} ${r.headline.label}` : h.titulo;
  }
}
