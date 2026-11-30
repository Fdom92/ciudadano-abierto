import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { resolveRefs, statusClass } from '../core/refs';
import * as modelo from '@ca/observatorio';
import type { Verificacion } from '@ca/observatorio';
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
  templateUrl: './debate.html',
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
