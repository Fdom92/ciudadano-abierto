import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalisisEncontrado, buscarAnalisis, DATOS_ANALISIS } from '@ca/observatorio';
import { Answer, findAnswer, searchNeeds } from '@ca/search';
import { BASE, enlaceMunicipal, legacyLink, ObservatorioStore } from './data';

/** Buscador ciudadano de la V10: responde con datos documentados, sin servidor ni IA. */
@Component({
  selector: 'ca-obs-search',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="ca-card" role="search" (submit)="$event.preventDefault(); buscar()" style="margin-bottom:1.2rem">
      <label class="ca-field">
        <span>Busca una respuesta</span>
        <input
          type="search"
          autocomplete="off"
          placeholder="Ej.: ¿Cobro más de verdad? ¿Dónde va el dinero? ¿Cuánto debe mi ayuntamiento de…?"
          [value]="q()"
          (input)="escribir($any($event.target).value)"
        />
      </label>
      @if (estado() === 'cargando') {
        <p role="status" class="ca-muted">Buscando en las colecciones…</p>
      } @else if (estado() === 'error') {
        <p role="status" class="ca-muted">No se pudieron cargar los datos para responder. Comprueba la conexión.</p>
      }
      @if (analisis().length) {
        <section aria-live="polite" style="margin-top:1rem">
          <h2 style="margin:.2rem 0 .6rem;font-size:1.1rem">La respuesta, en un análisis</h2>
          @for (a of analisis(); track a.id) {
            <a class="ca-card ca-respuesta-analisis" [routerLink]="['/analisis', a.id]">
              <span class="ca-muted">{{ a.pregunta }}</span>
              <span class="ca-respuesta-cifra">{{ a.valor }}</span>
              <span>{{ a.etiqueta }}</span>
            </a>
          }
        </section>
      }
      @if (respuesta(); as r) {
        @if (!(analisis().length && sinRespuesta(r))) {
          <section aria-live="polite" style="margin-top:1rem">
            <span class="ca-eyebrow">Resultado de búsqueda</span>
            <h2 style="margin-top:.2rem">{{ r.title }}</h2>
            <p>{{ r.summary }}</p>
            @if (r.note) {
              <p class="ca-muted">{{ r.note }}</p>
            }
            <p>
              @for (a of r.actions ?? []; track a.label) {
                @if (a.href && municipal(a.href); as url) {
                  <a class="ca-button secondary" [href]="url" style="margin:0 .4rem .4rem 0;display:inline-block">{{ a.label }}</a>
                } @else if (a.href) {
                  <a
                    class="ca-button secondary"
                    [routerLink]="link(a.href).path"
                    [queryParams]="link(a.href).query"
                    style="margin:0 .4rem .4rem 0;display:inline-block"
                    >{{ a.label }}</a
                  >
                }
              }
              @for (s of r.sources ?? []; track s.url) {
                <a [href]="s.url" target="_blank" rel="noopener" style="margin-right:.6rem">{{ s.label }}</a>
              }
            </p>
            @for (x of r.items; track $index) {
              <article class="ca-card" style="margin-bottom:.6rem">
                <span class="ca-eyebrow">{{ x.kind }}</span>
                <h3>{{ x.title }}</h3>
                @if (x.summary) {
                  <p>{{ x.summary }}</p>
                }
                @if (x.note) {
                  <p class="ca-muted">{{ x.note }}</p>
                }
                <p>
                  @for (a of x.actions ?? []; track a.label) {
                    @if (a.href && municipal(a.href); as url) {
                      <a [href]="url" style="margin-right:.8rem">{{ a.label }}</a>
                    } @else if (a.href) {
                      <a [routerLink]="link(a.href).path" [queryParams]="link(a.href).query" style="margin-right:.8rem">{{ a.label }}</a>
                    }
                  }
                  @for (s of x.sources ?? []; track s.url) {
                    <a [href]="s.url" target="_blank" rel="noopener" style="margin-right:.6rem">{{ s.label }}</a>
                  }
                </p>
              </article>
            }
          </section>
        }
      }
    </form>
  `,
})
export class ObsSearch {
  private readonly store = inject(ObservatorioStore);
  protected readonly q = signal('');
  protected readonly respuesta = signal<Answer | null>(null);
  /** Análisis interpretativos que responden a la pregunta («¿Cobro más de verdad?»): se muestran primero. */
  protected readonly analisis = signal<AnalisisEncontrado[]>([]);
  /** La V10 responde «Sin respuesta documentada» cuando no encuentra nada en sus colecciones. */
  protected sinRespuesta = (r: Answer) => !r.items?.length && /sin respuesta/i.test(r.title);
  protected readonly estado = signal<'listo' | 'cargando' | 'error'>('listo');
  private timer: ReturnType<typeof setTimeout> | undefined;
  private generation = 0;
  protected link = legacyLink;
  protected municipal = enlaceMunicipal;

  protected escribir(v: string): void {
    this.q.set(v);
    clearTimeout(this.timer);
    this.generation++;
    if (!v.trim()) {
      this.respuesta.set(null);
      this.analisis.set([]);
      return;
    }
    this.timer = setTimeout(() => this.buscar(), 200);
  }

  protected async buscar(): Promise<void> {
    const id = ++this.generation;
    const q = this.q().trim();
    if (!q) return;
    this.estado.set('cargando');
    try {
      const data = await this.store.loadAll([...new Set([...BASE, ...searchNeeds(q), ...DATOS_ANALISIS])]);
      if (id !== this.generation) return;
      this.analisis.set(buscarAnalisis(q, data));
      this.respuesta.set(findAnswer(q, data));
      this.estado.set('listo');
    } catch {
      if (id === this.generation) this.estado.set('error');
    }
  }
}
