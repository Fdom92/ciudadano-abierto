import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { resolveRefs, statusClass } from '../core/refs';
import * as modelo from '../core/modelos';
import type { Verificacion } from '../core/modelos';
import { useData } from '../core/use-data';

/** Candidaturas del debate y sus portavoces (observatorio.js, `partyNames`). */
export const CANDIDATOS: Record<string, string> = { PSOE: 'Pedro Sánchez', PP: 'Alberto Núñez Feijóo', Vox: 'Santiago Abascal', 'Frente Amplio': 'Ada Colau' };

/** Fragmentos del pódcast que contienen todos los términos como prefijo (observatorio.js, `bindDebate`). */
export function buscarFragmentos(podcast: [string, string[]][], q: string): string[] {
  const terms = fold(q)
    .trim()
    .split(/\s+/)
    .filter((x) => x.length > 1);
  if (!terms.length) return [];
  return podcast.filter(([, words]) => terms.every((t) => words.some((w) => w.startsWith(t)))).map(([min]) => min);
}

@Component({
  selector: 'ca-debate',
  imports: [CaPageHeader, CaNotice, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Elecciones"
      title="Especial debate · Verificaciones"
      intro="Afirmaciones del debate electoral contrastadas con datos y fuentes. La valoración se refiere a la afirmación, no a la persona ni al partido."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <p>
        @if (debateUrl(); as u) {
          <a [href]="u" target="_blank" rel="noopener">Ver el debate íntegro</a> ·
        }
        Los minutos corresponden al pódcast aportado, que comienza antes de la emisión. Los enunciados son paráfrasis.
      </p>
      <div class="ca-grid">
        <label class="ca-field"
          ><span>Palabra o nombre</span><input type="search" placeholder="Ej.: alquiler, pensiones, Feijóo" (input)="q.set($any($event.target).value)"
        /></label>
        <ca-select label="Candidatura" [options]="candidaturas" [value]="partidoActual()" (valueChange)="partidoSel.set($event)" />
        <ca-select label="Área" [options]="temas()" [value]="temaActual()" (valueChange)="temaSel.set($event)" />
        <ca-select label="Evaluación" [options]="estados()" [(value)]="estado" />
      </div>
      <details class="ca-card" style="margin:1rem 0">
        <summary>Cobertura de la auditoría por candidatura</summary>
        <p>
          Las cantidades describen las afirmaciones seleccionadas. Una afirmación compuesta puede generar varias fichas. La selección actual no permite comparar
          la veracidad global de las candidaturas.
        </p>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Candidatura</th>
              <th class="num">Fichas</th>
              <th>Desglose de la muestra</th>
            </tr>
          </thead>
          <tbody>
            @for (c of cobertura(); track c.p) {
              <tr>
                <td>{{ c.p }}</td>
                <td class="num">{{ c.n }}</td>
                <td>{{ c.desglose }}</td>
              </tr>
            }
          </tbody>
        </table>
      </details>
      <details class="ca-card" style="margin-bottom:1rem" (toggle)="transcripcion.set($any($event.target).open)">
        <summary>Localizar una intervención en toda la transcripción</summary>
        <p>
          Busca términos en los fragmentos temporales del pódcast. La retransmisión alterna candidatos, moderación y comentarios: cada coincidencia sin ficha
          necesita identificar la voz y contrastarla con el vídeo.
        </p>
        <label class="ca-field"
          ><span>Palabras del fragmento</span><input type="search" placeholder="Ej.: cotizaciones" (input)="qPod.set($any($event.target).value)"
        /></label>
        @if (podcast.hasValue()) {
          <p class="ca-muted" aria-live="polite">
            {{ fragmentos().length }} coincidencias en {{ podcast.value()!.length }} fragmentos
            @if (fragmentos().length) {
              · {{ fragmentos().slice(0, 100).join(' · ') }}
            }
          </p>
        } @else if (transcripcion()) {
          <p role="status">Cargando la transcripción…</p>
        }
      </details>
      <p class="ca-muted">{{ lista().length }} fichas en la selección</p>
      <div class="ca-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        @for (v of lista(); track v.id) {
          <article class="ca-card">
            <span class="ca-eyebrow">{{ v.party }} · {{ v.topic }} · minuto {{ v.minute }}</span>
            <h3 style="margin-top:.4rem">«{{ v.claim }}»</h3>
            <p>
              <span [class]="cls(v.status)">{{ v.status }}</span>
            </p>
            <details>
              <summary>Consultar análisis y fuentes</summary>
              <p>{{ v.detail }}</p>
              <p class="ca-sources-row">
                @for (s of refs(v); track s.url) {
                  <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
                }
              </p>
              <p class="ca-muted">{{ candidatos[v.party] }} · {{ v.id }} · Revisado el {{ v.checked }}</p>
            </details>
          </article>
        } @empty {
          <p class="ca-muted">Sin fichas en esta selección.</p>
        }
      </div>
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class DebatePage {
  readonly partido = input<string>();
  readonly tema = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData();
  protected readonly candidatos = CANDIDATOS;
  private readonly todos = computed(() => modelo.auditoria(this.data.value()));
  private readonly fuentes = computed(() => modelo.fuentesContraste(this.data.value()));
  protected readonly debateUrl = computed(() => this.fuentes()?.['debate']?.[1]);
  protected readonly q = signal('');
  protected readonly estado = signal('todas');
  protected readonly partidoSel = signal<string | null>(null);
  protected readonly temaSel = signal<string | null>(null);
  protected readonly partidoActual = computed(
    () => this.partidoSel() ?? (this.partido() && CANDIDATOS[this.partido() as string] ? (this.partido() as string) : 'todas'),
  );
  protected readonly temaActual = computed(() => this.temaSel() ?? this.tema() ?? 'todas');
  protected readonly candidaturas: Option<string>[] = [{ value: 'todas', label: 'Todas' }, ...Object.keys(CANDIDATOS).map((p) => ({ value: p, label: p }))];
  private opts = (vals: string[]): Option<string>[] => [{ value: 'todas', label: 'Todas' }, ...[...new Set(vals)].map((v) => ({ value: v, label: v }))];
  protected readonly temas = computed(() => this.opts(modelo.temas(this.data.value())));
  protected readonly estados = computed(() => this.opts(this.todos().map((v) => v.status)));
  protected readonly lista = computed(() =>
    this.todos().filter(
      (c) =>
        (this.partidoActual() === 'todas' || c.party === this.partidoActual()) &&
        (this.temaActual() === 'todas' || c.topic === this.temaActual()) &&
        (this.estado() === 'todas' || c.status === this.estado()) &&
        fold([c.claim, c.detail, c.topic, CANDIDATOS[c.party], c.party].join(' ')).includes(fold(this.q())),
    ),
  );
  protected readonly cobertura = computed(() =>
    Object.keys(CANDIDATOS).map((p) => {
      const items = this.todos().filter((c) => c.party === p);
      const counts: Record<string, number> = {};
      for (const c of items) counts[c.status] = (counts[c.status] ?? 0) + 1;
      return {
        p,
        n: items.length,
        desglose: Object.entries(counts)
          .map(([s, n]) => `${s} (${n})`)
          .join(' · '),
      };
    }),
  );
  protected readonly transcripcion = signal(false);
  protected readonly qPod = signal('');
  protected readonly podcast = resource({
    params: () => (this.transcripcion() ? true : undefined),
    loader: () => this.store.load<[string, string[]][]>('podcast'),
  });
  protected readonly fragmentos = computed(() => buscarFragmentos(this.podcast.value() ?? [], this.qPod()));
  protected refs = (v: Verificacion) => resolveRefs(v.refs, this.fuentes());
  protected cls = statusClass;
}
