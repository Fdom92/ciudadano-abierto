import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { resolveRefs, SourceMap, statusClass } from '../core/refs';
import { useData } from '../core/use-data';

interface Verificacion {
  id: string;
  party: string;
  topic: string;
  minute: string;
  claim: string;
  status: string;
  detail: string;
  refs: string[];
  checked: string;
}

@Component({
  selector: 'ca-debate',
  imports: [CaPageHeader, CaNotice, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Elecciones" title="Especial debate · Verificaciones"
      intro="Afirmaciones del debate electoral contrastadas con datos y fuentes. La valoración se refiere a la afirmación, no a la persona ni al partido." />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        <ca-select label="Tema" [options]="temas()" [(value)]="tema" />
        <ca-select label="Valoración" [options]="estados()" [(value)]="estado" />
      </div>
      <p class="ca-muted">{{ lista().length }} afirmaciones</p>
      @for (v of lista(); track v.id) {
        <article class="ca-card" style="margin-bottom:.8rem">
          <span class="ca-eyebrow">{{ v.topic }} · minuto {{ v.minute }} · {{ v.party }}</span>
          <p style="font-size:1.1rem;margin-top:.4rem">«{{ v.claim }}»</p>
          <p><span [class]="cls(v.status)">{{ v.status }}</span></p>
          <p>{{ v.detail }}</p>
          <p class="ca-muted">
            @for (s of refs(v); track s.url) {
              <a [href]="s.url" target="_blank" rel="noopener" style="margin-right:.8rem">{{ s.label }}</a>
            }
            · Revisado: {{ v.checked }}
          </p>
        </article>
      }
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class DebatePage {
  protected readonly data = useData();
  private readonly todos = computed(() => (this.data.value()?.['auditoria'] as Verificacion[] | undefined) ?? []);
  protected readonly tema = signal('todos');
  protected readonly estado = signal('todos');
  private opts = (vals: string[], todos: string): Option<string>[] => [{ value: 'todos', label: todos }, ...[...new Set(vals)].map((v) => ({ value: v, label: v }))];
  protected readonly temas = computed(() => this.opts(this.todos().map((v) => v.topic), 'Todos los temas'));
  protected readonly estados = computed(() => this.opts(this.todos().map((v) => v.status), 'Todas'));
  protected readonly lista = computed(() => this.todos().filter((v) => (this.tema() === 'todos' || v.topic === this.tema()) && (this.estado() === 'todos' || v.status === this.estado())));
  protected refs = (v: Verificacion) => resolveRefs(v.refs, this.data.value()?.['contrastes']?.sources as SourceMap);
  protected cls = statusClass;
}
