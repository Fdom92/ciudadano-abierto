import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { statusClass } from '../core/refs';
import { useData } from '../core/use-data';

interface Compromiso {
  territory: string;
  party: string;
  topic: string;
  title: string;
  origin: string;
  target: string;
  deadline: string;
  status: string;
  milestones: { date: string; text: string; url: string }[];
  result: string;
  nextCheck?: string;
}

@Component({
  selector: 'ca-pactos',
  imports: [CaPageHeader, CaNotice, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Gestión de gobiernos" title="Promesas y pactos" intro="Compromisos públicos con su origen, plazo, hitos documentados y resultado. El estado se apoya en documentos enlazados." />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        <ca-select label="Ámbito" [options]="territorios()" [(value)]="territorio" />
        <ca-select label="Estado" [options]="estados()" [(value)]="estado" />
        <ca-select label="Tema" [options]="temas()" [value]="temaActual()" (valueChange)="temaSel.set($event)" />
      </div>
      <p class="ca-muted">{{ lista().length }} de {{ todos().length }} compromisos. La auditoría de compromisos es parcial.</p>
      @for (c of lista(); track c.title) {
        <article class="ca-card" style="margin-bottom:.8rem">
          <span class="ca-eyebrow">{{ c.territory }} · {{ c.topic }}</span>
          <h2 style="margin-top:.2rem">{{ c.title }}</h2>
          <p><span [class]="cls(c.status)">{{ c.status }}</span> <span class="ca-muted">· {{ c.party }} · {{ c.origin }}</span></p>
          <p><strong>Objetivo.</strong> {{ c.target }}</p>
          <p><strong>Plazo.</strong> {{ c.deadline }}</p>
          <p><strong>Resultado.</strong> {{ c.result }}</p>
          <details>
            <summary>Hitos documentados ({{ c.milestones.length }})</summary>
            <ol>
              @for (m of c.milestones; track $index) {
                <li><strong>{{ m.date }}</strong>: {{ m.text }} <a [href]="m.url" target="_blank" rel="noopener">Fuente</a></li>
              }
            </ol>
          </details>
          @if (c.nextCheck) {
            <p class="ca-muted">Próxima revisión: {{ c.nextCheck }}</p>
          }
        </article>
      }
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class PactosPage {
  readonly tema = input<string>();
  protected readonly temaSel = signal<string | null>(null);
  protected readonly temaActual = computed(() => this.temaSel() ?? this.tema() ?? 'todos');
  protected readonly temas = computed(() => this.opts(this.todos().map((c) => c.topic), 'Todos los temas'));
  protected readonly data = useData();
  protected readonly todos = computed(() => (this.data.value()?.['compromisos']?.records as Compromiso[] | undefined) ?? []);
  protected readonly territorio = signal('todos');
  protected readonly estado = signal('todos');
  private opts = (vals: string[], todos: string): Option<string>[] => [{ value: 'todos', label: todos }, ...[...new Set(vals)].map((v) => ({ value: v, label: v }))];
  protected readonly territorios = computed(() => this.opts(this.todos().map((c) => c.territory), 'Todos los ámbitos'));
  protected readonly estados = computed(() => this.opts(this.todos().map((c) => c.status), 'Todos los estados'));
  protected readonly lista = computed(() => this.todos().filter((c) => (this.territorio() === 'todos' || c.territory === this.territorio()) && (this.estado() === 'todos' || c.status === this.estado()) && (this.temaActual() === 'todos' || c.topic === this.temaActual())));
  protected cls = statusClass;
}
