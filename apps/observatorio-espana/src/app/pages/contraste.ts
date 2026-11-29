import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { resolveRefs, SourceMap } from '../core/refs';
import { useData } from '../core/use-data';

interface Contraste {
  topic: string;
  title: string;
  finding: string;
  contrast: string;
  test: string;
  refs: string[];
}

@Component({
  selector: 'ca-contraste',
  imports: [CaPageHeader, CaNotice, CaSelect, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Gestión de gobiernos" title="Resultados por tema" intro="Qué dicen los datos, con qué otras fuentes se contrastan y cómo comprobar una afirmación." />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <ca-select label="Tema" [options]="temas()" [value]="tema() ?? 'todos'" (valueChange)="ir($event)" />
      <p class="ca-muted">{{ lista().length }} análisis · revisados el {{ revisado() }}</p>
      @for (c of lista(); track c.title) {
        <article class="ca-card" style="margin-bottom:.8rem">
          <span class="ca-eyebrow">{{ c.topic }}</span>
          <h2 style="margin-top:.2rem">{{ c.title }}</h2>
          <p><strong>Qué dicen los datos.</strong> {{ c.finding }}</p>
          <p><strong>Contraste.</strong> {{ c.contrast }}</p>
          <p><strong>Cómo comprobarlo.</strong> {{ c.test }}</p>
          <p class="ca-muted">
            @for (s of refs(c); track s.url) {
              <a [href]="s.url" target="_blank" rel="noopener" style="margin-right:.8rem">{{ s.label }}</a>
            }
          </p>
          <p><a routerLink="/datos" [queryParams]="{ tema: c.topic }">Indicadores de {{ c.topic.toLowerCase() }}</a></p>
        </article>
      }
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class ContrastePage {
  readonly tema = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  private readonly todos = computed(() => (this.data.value()?.['contrastes']?.files as Contraste[] | undefined) ?? []);
  protected readonly revisado = computed(() => (this.data.value()?.['contrastes']?.reviewed as string) ?? '');
  protected readonly temas = computed<Option<string>[]>(() => [{ value: 'todos', label: 'Todos los temas' }, ...[...new Set(this.todos().map((c) => c.topic))].map((t) => ({ value: t, label: t }))]);
  protected readonly lista = computed(() => this.todos().filter((c) => !this.tema() || c.topic === this.tema()));
  protected refs = (c: Contraste) => resolveRefs(c.refs, this.data.value()?.['contrastes']?.sources as SourceMap);
  protected ir(t: string): void {
    this.router.navigate([], { queryParams: { tema: t === 'todos' ? null : t } });
  }
}
