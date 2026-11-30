import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaPageHeader, CaSelect, Option } from '@ca/ui';
import { VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';
import { ANALYSES, DATOS_ANALISIS } from '@ca/observatorio';
import { useData } from '../core/use-data';

@Component({
  selector: 'ca-galeria',
  imports: [CaPageHeader, CaSelect, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Situación de España"
      title="Galería de análisis"
      intro="Todos los análisis, con filtros por temática, periodo y tipo de información."
    />
    <div class="ca-grid">
      <ca-select label="Temática" [options]="categorias" [(value)]="categoria" />
      <ca-select label="Tipo de información" [options]="tipos" [(value)]="tipo" />
      <ca-select label="Estado" [options]="estados" [(value)]="estado" />
    </div>
    <p class="ca-muted" aria-live="polite">{{ lista().length }} análisis</p>
    <ul class="ca-grid" style="list-style:none;padding:0;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))">
      @for (a of lista(); track a.id) {
        <li>
          <a class="ca-card" [routerLink]="['/analisis', a.id]" style="height:100%">
            <span class="ca-eyebrow">{{ a.category }}</span>
            <strong style="display:block;margin:.3rem 0">{{ a.question }}</strong>
            @if (a.result; as r) {
              <span class="ca-metric" style="font-size:1.4rem">{{ r.headline.value }}</span>
              <p class="ca-muted" style="margin:.2rem 0">{{ r.headline.label }}</p>
              <span class="ca-tag">{{ kindLabel[r.headline.kind] }}</span> <span class="ca-muted">· {{ r.period }}</span>
            } @else {
              <span class="ca-tag warn">Pendiente de datos oficiales</span>
            }
          </a>
        </li>
      }
    </ul>
  `,
})
export class GaleriaPage {
  protected readonly data = useData(DATOS_ANALISIS);
  protected readonly categoria = signal('todas');
  protected readonly tipo = signal<'todos' | ValueKind>('todos');
  protected readonly estado = signal<'todos' | 'publicado' | 'pendiente'>('todos');
  protected readonly kindLabel = VALUE_KIND_LABEL;
  protected readonly categorias: Option<string>[] = [
    { value: 'todas', label: 'Todas' },
    ...[...new Set(ANALYSES.map((a) => a.category))].map((c) => ({ value: c, label: c })),
  ];
  protected readonly tipos: Option<'todos' | ValueKind>[] = [
    { value: 'todos', label: 'Todos' },
    ...(Object.entries(VALUE_KIND_LABEL) as [ValueKind, string][]).map(([value, label]) => ({ value, label })),
  ];
  protected readonly estados: Option<'todos' | 'publicado' | 'pendiente'>[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'publicado', label: 'Publicados' },
    { value: 'pendiente', label: 'Pendientes de datos' },
  ];
  private readonly todos = computed(() => {
    const d = this.data.value();
    return ANALYSES.map((a) => ({ ...a, result: d && a.compute ? a.compute(d) : null }));
  });
  protected readonly lista = computed(() =>
    this.todos()
      .filter((a) => this.categoria() === 'todas' || a.category === this.categoria())
      .filter((a) => this.estado() === 'todos' || a.status === this.estado())
      .filter((a) => this.tipo() === 'todos' || a.result?.headline.kind === this.tipo())
      .sort((a, b) => (b.result?.period ?? '').localeCompare(a.result?.period ?? '')),
  );
}
