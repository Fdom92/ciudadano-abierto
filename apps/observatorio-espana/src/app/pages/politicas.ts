import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ObsQuestions } from '../core/questions';
import { CaCheckbox, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { Serie } from '../core/data';
import { COMPROMISOS_POR_GOBIERNO, corte, GOBIERNOS, ventana } from '../core/gobiernos';
import { statusClass } from '../core/refs';
import { useData } from '../core/use-data';

@Component({
  selector: 'ca-politicas',
  imports: [ObsQuestions, CaPageHeader, CaNotice, CaSelect, CaCheckbox, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Gestión de gobiernos" title="Medidas y resultados" intro="Consulta qué medidas se adoptaron y qué resultados están documentados. Los indicadores de cada periodo son contexto: no miden efectos causales." />
    <ca-obs-questions section="politicas" [all]="todasSeries()" />
    <div class="ca-grid">
      <a class="ca-card" routerLink="/contraste"><strong>Resultados por tema</strong><p class="ca-muted">Vivienda, empleo, sanidad, fiscalidad y los demás ámbitos.</p></a>
      <a class="ca-card" routerLink="/pactos"><strong>Promesas y pactos</strong><p class="ca-muted">Estado, plazos y resultados documentados de cada compromiso.</p></a>
    </div>
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <section class="ca-card">
        <h2 style="margin-top:0">Explorar por presidencia</h2>
        <div role="group" aria-label="Presidencia" style="display:flex;gap:.5rem;flex-wrap:wrap">
          @for (g of gobiernos; track g[0]) {
            <button type="button" class="ca-button" [class.secondary]="g[0] !== actual()[0]" [attr.aria-pressed]="g[0] === actual()[0]" (click)="elegir(g[0])">{{ g[0] }}</button>
          }
        </div>
        <p><strong>{{ actual()[0] }}</strong> · {{ actual()[1] }} — {{ actual()[2] }}{{ actual()[0] === 'Sánchez' ? ' (corte de la edición)' : '' }}</p>
        <div class="ca-grid">
          <ca-select label="Ámbito" [options]="temas()" [(value)]="tema" />
          <ca-checkbox label="Comparar ventanas de cuatro años completos" [(value)]="cuatro" />
        </div>
        <h3>Resultados observados · {{ actual()[3] }}–{{ hasta() }}</h3>
        <p class="ca-muted">{{ cuatro() ? 'Ventanas de cuatro ejercicios naturales completos dentro de cada presidencia, excluidos los años de relevo.' : 'Ejercicios completos con cobertura histórica (desde 2000), excluidos los años de relevo.' }}
          La disponibilidad de cada serie puede acortar la comparación. No atribuimos automáticamente los resultados al Gobierno.</p>
        <details>
          <summary>Ver indicadores del periodo ({{ filas().length }})</summary>
          <div class="ca-scroll">
            <table class="ca-table">
              <thead><tr><th>Indicador</th><th class="num">Primer dato</th><th class="num">Último dato</th><th>Unidad</th></tr></thead>
              <tbody>
                @for (f of filas(); track f.id) {
                  <tr><td><a routerLink="/datos" [queryParams]="{ id: f.id }">{{ f.name }}</a></td><td class="num">{{ f.a }}</td><td class="num">{{ f.b }}</td><td>{{ f.unit }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        </details>
        <h3>Medidas y compromisos documentados</h3>
        @if (compromisos().length) {
          <ul>
            @for (c of compromisos(); track c.title) {
              <li><a routerLink="/pactos">{{ c.title }}</a> <span [class]="cls(c.status)">{{ c.status }}</span> <span class="ca-muted">{{ c.topic }}</span></li>
            }
          </ul>
        } @else {
          <p class="ca-muted">No hay compromisos estatales auditados para esta selección en la colección actual. No significa que no existieran medidas.</p>
        }
      </section>
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class PoliticasPage {
  readonly gobierno = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  protected readonly gobiernos = GOBIERNOS;
  protected readonly tema = signal('Todos');
  protected readonly cuatro = signal(false);
  protected readonly actual = computed(() => GOBIERNOS.find((g) => g[0] === this.gobierno()) ?? GOBIERNOS[GOBIERNOS.length - 1]);
  protected readonly hasta = computed(() => corte(this.actual()[3], this.actual()[4], this.cuatro()));
  protected readonly temas = computed<Option<string>[]>(() => ['Todos', ...((this.data.value()?.['topics'] as string[]) ?? [])].map((t) => ({ value: t, label: t })));
  protected readonly filas = computed(() =>
    ((this.data.value()?.['all'] as Serie[]) ?? [])
      .filter((s) => this.tema() === 'Todos' || s.topic === this.tema())
      .map((s) => {
        const v = ventana(s.labels, s.values, this.actual()[3], this.hasta());
        const f = (p: typeof v.primero) => (p ? formatNumber(p.value, 2) + ' · ' + p.label : 'Sin dato');
        return { id: s.id, name: s.name, unit: s.unit, a: f(v.primero), b: f(v.ultimo) };
      }),
  );
  protected readonly compromisos = computed(() => {
    const rec = (this.data.value()?.['compromisos']?.records ?? []) as { title: string; status: string; topic: string }[];
    return (COMPROMISOS_POR_GOBIERNO[this.actual()[0]] ?? []).map((i) => rec[i]).filter((r) => r && (this.tema() === 'Todos' || r.topic === this.tema()));
  });
  protected readonly todasSeries = computed(() => (this.data.value()?.['all'] as Serie[]) ?? []);
  protected cls = statusClass;
  protected elegir(g: string): void {
    this.router.navigate([], { queryParams: { gobierno: g } });
  }
}
