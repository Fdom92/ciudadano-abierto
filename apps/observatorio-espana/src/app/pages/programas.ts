import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { CaCheckbox, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { useData } from '../core/use-data';

interface Propuesta {
  topic: string;
  title: string;
  reference: string;
  evidence: string;
  feasibility: string;
  cost: string;
  source?: string;
}
interface Programa {
  party: string;
  actor: string;
  url: string;
  document: string;
  scope: string;
  proposals: Propuesta[];
}
/** Copias alternativas de los documentos (V10, politicas.js). */
const ALTERNATE: Record<string, string> = {
  PSOE: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_psoe_29n.pdf',
  PP: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_pp_29n.pdf',
};

/** Páginas de un programa que contienen todos los términos (igual que la V10: término exacto o prefijo). */
export function paginasCon(pages: string[][], query: string): number[] {
  const terms = fold(query).match(/[a-z0-9]{2,}/g) ?? [];
  if (!terms.length) return [];
  return pages.flatMap((tokens, i) => (terms.every((t) => tokens.some((s) => s === t || s.startsWith(t))) ? [i + 1] : []));
}

@Component({
  selector: 'ca-programas',
  imports: [CaPageHeader, CaNotice, CaSelect, CaCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Elecciones" title="Programas electorales" intro="Compara propuestas de las candidaturas por tema, con sus condiciones de ejecución y coste, y busca en los programas completos." />
    <ca-notice><p>No valoramos qué propuesta es mejor ni recomendamos el voto. Los análisis de ejecución y coste son editoriales y enlazan al documento original.</p></ca-notice>
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        @for (p of programas(); track p.party) {
          <div class="ca-card">
            <span class="ca-eyebrow">{{ p.party }}</span>
            <h3 style="margin-top:.2rem">{{ p.actor }}</h3>
            <p class="ca-muted">{{ p.document }}</p>
            <a [href]="p.url" target="_blank" rel="noopener">Programa original</a>
            @if (alternate[p.party]) {
              · <a [href]="alternate[p.party]" target="_blank" rel="noopener">Copia del documento</a>
            }
          </div>
        }
      </div>
      <h2>Comparar propuestas</h2>
      <div class="ca-grid">
        <ca-select label="Tema" [options]="temas()" [(value)]="tema" />
        <fieldset class="ca-card" style="margin:0"><legend>Candidaturas</legend>
          @for (p of programas(); track p.party) {
            <ca-checkbox [label]="p.party" [value]="!ocultas().includes(p.party)" (valueChange)="alternar(p.party)" />
          }
        </fieldset>
      </div>
      <p class="ca-muted">{{ propuestas().length }} propuestas</p>
      <div class="ca-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        @for (x of propuestas(); track x.party + x.p.title) {
          <article class="ca-card">
            <span class="ca-tag">{{ x.party }}</span> <span class="ca-muted">{{ x.p.topic }} · {{ x.p.reference }}</span>
            <h3 style="margin-top:.5rem">{{ x.p.title }}</h3>
            <p>{{ x.p.evidence }}</p>
            <details>
              <summary>Viabilidad y coste</summary>
              <p><strong>Condiciones de ejecución.</strong> {{ x.p.feasibility }}</p>
              <p><strong>Coste y financiación.</strong> {{ x.p.cost }}</p>
              <a [href]="x.p.source || x.url" target="_blank" rel="noopener">Consultar la propuesta original</a>
            </details>
          </article>
        }
      </div>
      <h2>Buscar en los programas completos</h2>
      <p>Localiza las páginas que contienen todos los términos y abre el PDF en esa página.</p>
      <label class="ca-field" style="max-width:30rem"><span>Palabras</span>
        <input type="search" placeholder="Ej.: vivienda protegida" [value]="palabras()" (input)="palabras.set($any($event.target).value)" />
      </label>
      @if (palabras().trim().length > 1) {
        @if (paginas.hasValue()) {
          @for (r of resultados(); track r.party) {
            <p><strong>{{ r.party }}</strong> · {{ r.pages.length }} páginas<br />
              @for (n of r.pages; track n) {
                <a [href]="r.url + '#page=' + n" target="_blank" rel="noopener" style="margin-right:.5rem">p. {{ n }}</a>
              }
            </p>
          }
        } @else {
          <p role="status">Cargando el texto de los programas…</p>
        }
      }
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class ProgramasPage {
  readonly partido = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData();
  protected readonly alternate = ALTERNATE;
  protected readonly programas = computed(() => (this.data.value()?.['programas']?.parties as Programa[] | undefined) ?? []);
  protected readonly tema = signal('todos');
  protected readonly ocultasSel = signal<string[] | null>(null);
  protected readonly ocultas = computed(() => this.ocultasSel() ?? (this.partido() ? this.programas().map((p) => p.party).filter((p) => p !== this.partido()) : []));
  protected readonly temas = computed<Option<string>[]>(() => [{ value: 'todos', label: 'Todos' }, ...[...new Set(this.programas().flatMap((p) => p.proposals.map((x) => x.topic)))].map((t) => ({ value: t, label: t }))]);
  protected readonly propuestas = computed(() =>
    this.programas()
      .filter((p) => !this.ocultas().includes(p.party))
      .flatMap((p) => p.proposals.filter((x) => this.tema() === 'todos' || x.topic === this.tema()).map((x) => ({ party: p.party, url: p.url, p: x }))),
  );
  protected readonly palabras = signal('');
  protected readonly paginas = resource({
    params: () => (this.palabras().trim().length > 1 ? true : undefined),
    loader: () => this.store.load<{ party: string; pages: string[][] }[]>('paginas'),
  });
  protected readonly resultados = computed(() =>
    (this.paginas.value() ?? []).map((doc) => {
      const p = this.programas().find((x) => x.party === doc.party);
      return { party: doc.party, url: ALTERNATE[doc.party] ?? p?.url ?? '', pages: paginasCon(doc.pages, this.palabras()) };
    }),
  );
  protected alternar(party: string): void {
    const o = this.ocultas();
    this.ocultasSel.set(o.includes(party) ? o.filter((x) => x !== party) : [...o, party]);
  }
}
