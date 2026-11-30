import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader, CaSparkCard } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, sourcesFor } from '../core/analyses';
import { AnalysisCard, ContrastView } from '../core/analysis-view';
import { Bolsillo } from '../core/bolsillo';
import { Serie, ultimoIndice } from '../core/data';
import { OCDE, PENSIONES_LARGO_PLAZO } from '../core/editorial';
import { pilar } from '../core/pilares';
import { ObsQuestions } from '../core/questions';
import * as modelo from '../core/modelos';
import type { Contraste } from '../core/modelos';
import { useData } from '../core/use-data';
import { ultimoPeriodo, ultimoValor } from '../core/series';

/**
 * Pestaña de un pilar: primero las gráficas clave; después, plegado, el detalle de indicadores,
 * contrastes y comparativas de donde procede la información.
 */
@Component({
  selector: 'ca-pilar',
  imports: [CaPageHeader, CaNotice, CaSparkCard, RouterLink, AnalysisCard, ContrastView, Bolsillo, ObsQuestions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (def(); as p) {
      <ca-page-header [eyebrow]="p.nombre" [title]="p.pregunta" [intro]="p.intro" />
      @if (data.error()) {
        <ca-notice kind="aviso"><p>No se pudieron cargar los datos. Comprueba la conexión y recarga la página.</p></ca-notice>
      } @else if (!data.hasValue()) {
        <p role="status">Cargando…</p>
      } @else {
        <div class="ca-stack">
          @for (a of publicados(); track a.id) {
            <ca-analysis-card [id]="a.id" [question]="a.question" [category]="p.nombre" [result]="a.result" [sources]="a.fuentes" />
          }
        </div>
        @for (a of pendientes(); track a.id) {
          <ca-notice kind="estimacion"
            ><p>
              <strong>En preparación: {{ a.question }}</strong> Falta {{ a.dependency }}
            </p></ca-notice
          >
        }

        @if (p.id === 'pensiones') {
          <section class="ca-card ca-infographic">
            <header class="ca-infographic-head"><span class="ca-eyebrow">Pensiones</span><span class="ca-eyebrow">Proyección a 2050</span></header>
            <h3 class="ca-infographic-title">¿Cuánto costarán las pensiones en el futuro?</h3>
            <div class="ca-hero">
              <div class="ca-hero-value">{{ n(pen.gasto2050) }} %</div>
              <div>
                <p class="ca-hero-label">del PIB se destinaría a pensiones en 2050, frente al {{ pen.gasto2025 }} % de 2025</p>
                <span class="ca-tag warn ca-kind">Proyección</span>
              </div>
            </div>
            <p>{{ pen.texto }}</p>
            <div class="ca-notes">
              <h3>Matiz para interpretarlo</h3>
              <p style="margin:0">{{ pen.fedeaTexto }}</p>
            </div>
            <footer class="ca-infographic-foot">
              <span class="ca-muted"
                >Fuentes: <a [href]="pen.airef" target="_blank" rel="noopener">AIReF, mayo de 2026</a> ·
                <a [href]="pen.fedea" target="_blank" rel="noopener">FEDEA, noviembre de 2026</a></span
              >
            </footer>
          </section>
        }

        <ca-obs-questions [section]="p.id" [all]="todas()" />

        @if (p.id === 'bolsillo') {
          <details class="ca-card" style="margin-bottom:1rem">
            <summary>Calcula tu caso: ¿cuánto ha cambiado tu sueldo de verdad?</summary>
            <ca-bolsillo [ipca]="serie('inflacion-armonizada')" />
          </details>
        }

        <h2>Detalle y origen de los datos</h2>
        <details class="ca-card" style="margin-bottom:.6rem">
          <summary>Indicadores de {{ p.nombre.toLowerCase() }} ({{ indicadores().length }})</summary>
          <p class="ca-muted">Último dato de cada serie oficial. Pulsa una para ver su evolución, su fuente y compararla con la UE.</p>
          <div class="ca-grid">
            @for (s of indicadores(); track s.id) {
              <a class="ca-card" routerLink="/datos" [queryParams]="{ id: s.id }"
                ><ca-spark-card [label]="s.name" [value]="ult(s)" [note]="s.unit + ' · ' + periodo(s)" [values]="s.values"
              /></a>
            }
          </div>
        </details>
        @if (contrastes().length) {
          <details class="ca-card" style="margin-bottom:.6rem">
            <summary>Lo que dicen los datos al contrastarlos ({{ contrastes().length }} análisis)</summary>
            @for (c of contrastes(); track c.title) {
              <article style="border-top:1px solid var(--ca-border);padding-top:.6rem;margin-top:.6rem">
                <span class="ca-eyebrow">{{ c.topic }}</span>
                <h3 style="margin-top:.2rem">{{ c.title }}</h3>
                <p>{{ c.finding }}</p>
                <details>
                  <summary>Contraste, límites y fuentes</summary>
                  <p>{{ c.contrast }}</p>
                  <div class="ca-notes">
                    <h3>Qué falta para atribuir el resultado</h3>
                    <p style="margin:0">{{ c.test }}</p>
                  </div>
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
          </details>
        }
        @for (o of ocde(); track o.title) {
          <details class="ca-card" style="margin-bottom:.6rem">
            <summary>{{ o.title }}</summary>
            <ca-contrast [table]="o" />
          </details>
        }
        <p class="ca-sources-row">
          <a routerLink="/datos">Todos los indicadores históricos</a> <a routerLink="/analisis">Galería de análisis</a>
          <a routerLink="/metodo">Fuentes y cobertura</a>
        </p>
      }
    }
  `,
})
export class PilarPage {
  /** Identificador del pilar (datos de la ruta). */
  readonly pilar = input.required<string>();
  protected readonly data = useData(['cuentas']);
  protected readonly pen = PENSIONES_LARGO_PLAZO;
  protected readonly def = computed(() => pilar(this.pilar()));
  protected readonly todas = computed(() => modelo.series(this.data.value()));
  private readonly analisis = computed(() => {
    const d = this.data.value();
    const ids = this.def()?.analisis ?? [];
    return ids
      .map((id) => ANALYSES.find((a) => a.id === id))
      .filter((a) => !!a)
      .map((a) => ({
        ...a,
        result: d && a.compute ? a.compute(d) : null,
        fuentes: d
          ? sourcesFor(a, d)
              .map((f) => f.label)
              .join(' · ')
          : '',
      }));
  });
  protected readonly publicados = computed(() => this.analisis().filter((a) => a.status === 'publicado' && a.result));
  protected readonly pendientes = computed(() => this.analisis().filter((a) => a.status === 'pendiente'));
  protected readonly indicadores = computed(() =>
    (this.def()?.series ?? []).map((id) => this.serie(id)).filter((s): s is Serie => !!s && ultimoIndice(s.values) >= 0),
  );
  protected readonly contrastes = computed(() => modelo.contrastes(this.data.value()).filter((c) => this.def()?.temas.includes(c.topic)));
  protected readonly ocde = computed(() =>
    (this.def()?.temas ?? [])
      .filter((t) => OCDE[t])
      .map((t) => {
        const o = OCDE[t];
        return {
          title: `${o.title} · España frente a la OCDE`,
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: o.rows.map(([l, es, oc, u]) => ({ label: l, values: [formatNumber(es, 1), formatNumber(oc, 1), u], source: { label: o.date, url: o.source } })),
          note: o.note,
        };
      }),
  );
  protected serie = (id: string) => this.todas().find((s) => s.id === id);
  protected refs(c: Contraste) {
    const map = modelo.fuentesContraste(this.data.value());
    return (c.refs ?? []).flatMap((id) => {
      const x = map?.[id];
      return x && /^https?:\/\//.test(x[1]) ? [{ label: x[0], url: x[1], origen: x[2] ?? '' }] : [];
    });
  }
  protected ult = ultimoValor;
  protected periodo = ultimoPeriodo;
  protected n = (v: number) => formatNumber(v, 1);
}
