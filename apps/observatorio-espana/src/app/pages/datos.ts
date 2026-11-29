import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { CaLineChart, CaNotice, CaPageHeader, CaSelect, CaSources, Option } from '@ca/ui';
import { formatDate } from '@ca/utilities';
import { Serie } from '../core/data';
import { useData } from '../core/use-data';

const FLAGS: Record<string, string> = { p: 'provisional', e: 'estimado', b: 'ruptura de serie', d: 'definición distinta', u: 'poco fiable' };

@Component({
  selector: 'ca-datos',
  imports: [CaPageHeader, CaNotice, CaSelect, CaLineChart, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Situación de España" title="Indicadores históricos" intro="Series oficiales de España y, cuando existe, de la UE-27, con su fuente, unidad y notas." />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        <ca-select label="Tema" [options]="temas()" [value]="tema() ?? 'todos'" (valueChange)="ir({ tema: $event === 'todos' ? null : $event, id: null })" />
        <ca-select label="Indicador" [options]="opciones()" [value]="actual()?.id ?? ''" (valueChange)="ir({ id: $event })" />
      </div>
      @if (actual(); as s) {
        <section class="ca-card">
          <span class="ca-eyebrow">{{ s.topic }}</span>
          <h2 style="margin-top:.2rem">{{ s.name }}</h2>
          <ca-line-chart [title]="s.name" [unit]="s.unit" [series]="series()" [digits]="2" [footer]="'Fuente: ' + s.sourceLabel + ' · Observatorio España'" />
          @if (s.note) {
            <p>{{ s.note }}</p>
          }
          @if (marcas().length) {
            <p class="ca-muted">Marcas de la fuente: {{ marcas().join('; ') }}.</p>
          }
          <ca-sources [sources]="fuentes()" [updated]="s.updated" updatedLabel="Actualizado" />
          @if (s.confidence) {
            <p class="ca-muted">Confianza en la comparación: {{ s.confidence }}{{ s.method ? ' · ' + s.method : '' }}.</p>
          }
        </section>
      }
      <p class="ca-muted">Datos recuperados el {{ fecha(retrieved()) }}. Las series tienen distintas fechas de cierre, periodos y definiciones.</p>
    } @else {
      <p role="status">Cargando indicadores…</p>
    }
  `,
})
export class DatosPage {
  readonly id = input<string>();
  readonly tema = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  private readonly all = computed(() => (this.data.value()?.['all'] as Serie[] | undefined) ?? []);
  protected readonly temas = computed<Option<string>[]>(() => [{ value: 'todos', label: 'Todos los temas' }, ...[...new Set(this.all().map((s) => s.topic))].sort().map((t) => ({ value: t, label: t }))]);
  private readonly filtradas = computed(() => this.all().filter((s) => !this.tema() || s.topic === this.tema()));
  protected readonly opciones = computed<Option<string>[]>(() => this.filtradas().map((s) => ({ value: s.id, label: s.name })));
  protected readonly actual = computed(() => this.all().find((s) => s.id === this.id()) ?? this.filtradas()[0]);
  protected readonly series = computed(() => {
    const s = this.actual();
    if (!s) return [];
    const out = [{ name: 'España', kind: 'oficial' as const, points: s.labels.map((label, i) => ({ label, value: s.values[i] ?? null })) }];
    if (s.euValues?.some((v) => v !== null)) out.push({ name: 'UE-27', kind: 'oficial', points: s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null })) });
    return out;
  });
  protected readonly marcas = computed(() => Object.entries(this.actual()?.flags ?? {}).map(([y, f]) => `${y}: ${f.split('').map((c) => FLAGS[c] ?? c).join(', ')}`));
  protected readonly fuentes = computed(() => {
    const s = this.actual();
    if (!s) return [];
    const extra = Array.isArray(s.sources) ? (s.sources as { label: string; url: string }[]) : [];
    return [{ label: s.sourceLabel, url: s.sourceUrl }, ...extra];
  });
  protected readonly retrieved = computed(() => (this.data.value()?.['historico']?.retrieved as string) ?? '');
  protected fecha = formatDate;
  protected ir(q: Record<string, string | null>): void {
    this.router.navigate([], { queryParams: q, queryParamsHandling: 'merge' });
  }
}
