import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ObsQuestions } from '../core/questions';
import { CaBarChart, CaCheckbox, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { COMPROMISOS_POR_GOBIERNO, corte, GOBIERNOS, ventana } from '../core/gobiernos';
import { statusClass } from '../core/refs';
import * as modelo from '../core/modelos';
import { useData } from '../core/use-data';

@Component({
  selector: 'ca-politicas',
  imports: [CaBarChart, ObsQuestions, CaPageHeader, CaNotice, CaSelect, CaCheckbox, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Gobierno y elecciones"
      title="¿Qué se prometió y qué se ha cumplido?"
      intro="Promesas y pactos documentados, programas del 29-N y verificaciones del debate. No orientamos el voto ni comparamos partidos por recuentos."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <section class="ca-card ca-infographic">
        <header class="ca-infographic-head"><span class="ca-eyebrow">Promesas y pactos</span><span class="ca-eyebrow">Muestra documentada</span></header>
        <h3 class="ca-infographic-title">¿En qué estado están los compromisos documentados?</h3>
        <div class="ca-hero">
          <div class="ca-hero-value">{{ cumplidos() }} de {{ totalCompromisos() }}</div>
          <div>
            <p class="ca-hero-label">compromisos de la muestra constan como cumplidos</p>
            <span class="ca-tag ca-kind">Cálculo propio reproducible</span>
          </div>
        </div>
        <ca-bar-chart
          title="Compromisos documentados por estado"
          unit="Número de compromisos de la muestra"
          [digits]="0"
          [items]="porEstado()"
          [compact]="true"
        />
        <div class="ca-notes">
          <h3>Matices para interpretarlo</h3>
          <ol>
            <li>Es una muestra de compromisos auditados de distintas administraciones y partidos, no el total de lo prometido.</li>
            <li>El recuento no sirve para clasificar partidos: cada compromiso tiene alcance, plazo y competencias distintas.</li>
          </ol>
        </div>
        <footer class="ca-infographic-foot">
          <span class="ca-muted">Cada estado se apoya en documentos fechados.</span><a routerLink="/pactos">Ver los compromisos y sus pruebas →</a>
        </footer>
      </section>
      <div class="ca-grid" style="margin-top:1rem">
        <a class="ca-card" routerLink="/programas"
          ><strong>Programas del 29-N</strong>
          <p class="ca-muted">Compara propuestas de las cuatro candidaturas, su coste y su ejecución, y busca en los programas completos.</p></a
        >
        <a class="ca-card" routerLink="/debate"
          ><strong>Verificaciones del debate</strong>
          <p class="ca-muted">Afirmaciones contrastadas con datos y fuentes.</p></a
        >
        <a class="ca-card" routerLink="/pactos"
          ><strong>Promesas y pactos</strong>
          <p class="ca-muted">Origen, plazo, hitos y resultado de cada compromiso.</p></a
        >
        <a class="ca-card" routerLink="/cuaderno"
          ><strong>Mi cuaderno</strong>
          <p class="ca-muted">Guarda afirmaciones o compromisos que quieras seguir.</p></a
        >
      </div>
      <h2>Detalle y origen de los datos</h2>
      <details class="ca-card">
        <summary>Indicadores por presidencia</summary>
        <div role="group" aria-label="Presidencia" style="display:flex;gap:.5rem;flex-wrap:wrap">
          @for (g of gobiernos; track g[0]) {
            <button type="button" class="ca-button" [class.secondary]="g[0] !== actual()[0]" [attr.aria-pressed]="g[0] === actual()[0]" (click)="elegir(g[0])">
              {{ g[0] }}
            </button>
          }
        </div>
        <p>
          <strong>{{ actual()[0] }}</strong> · {{ actual()[1] }} — {{ actual()[2] }}{{ actual()[0] === 'Sánchez' ? ' (corte de la edición)' : '' }}
        </p>
        <div class="ca-grid">
          <ca-select label="Ámbito" [options]="temas()" [(value)]="tema" />
          <ca-checkbox label="Comparar ventanas de cuatro años completos" [(value)]="cuatro" />
        </div>
        <h3>Resultados observados · {{ actual()[3] }}–{{ hasta() }}</h3>
        <p class="ca-muted">
          {{
            cuatro()
              ? 'Ventanas de cuatro ejercicios naturales completos dentro de cada presidencia, excluidos los años de relevo.'
              : 'Ejercicios completos con cobertura histórica (desde 2000), excluidos los años de relevo.'
          }}
          La disponibilidad de cada serie puede acortar la comparación. No atribuimos automáticamente los resultados al Gobierno.
        </p>
        <details>
          <summary>Ver indicadores del periodo ({{ filas().length }})</summary>
          <div class="ca-scroll">
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Indicador</th>
                  <th class="num">Primer dato</th>
                  <th class="num">Último dato</th>
                  <th>Unidad</th>
                </tr>
              </thead>
              <tbody>
                @for (f of filas(); track f.id) {
                  <tr>
                    <td>
                      <a routerLink="/datos" [queryParams]="{ id: f.id }">{{ f.name }}</a>
                    </td>
                    <td class="num">{{ f.a }}</td>
                    <td class="num">{{ f.b }}</td>
                    <td>{{ f.unit }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </details>
        <h3>Medidas y compromisos documentados</h3>
        @if (compromisos().length) {
          <ul>
            @for (c of compromisos(); track c.title) {
              <li>
                <a routerLink="/pactos">{{ c.title }}</a> <span [class]="cls(c.status)">{{ c.status }}</span> <span class="ca-muted">{{ c.topic }}</span>
              </li>
            }
          </ul>
        } @else {
          <p class="ca-muted">No hay compromisos estatales auditados para esta selección en la colección actual. No significa que no existieran medidas.</p>
        }
      </details>
      <p class="ca-muted" style="margin-top:1rem">
        A fecha de corte quedan por documentar las proclamaciones definitivas, la investidura y los pactos posteriores al 29-N.
      </p>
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
  protected readonly temas = computed<Option<string>[]>(() => ['Todos', ...modelo.temas(this.data.value())].map((t) => ({ value: t, label: t })));
  protected readonly filas = computed(() =>
    modelo
      .series(this.data.value())
      .filter((s) => this.tema() === 'Todos' || s.topic === this.tema())
      .map((s) => {
        const v = ventana(s.labels, s.values, this.actual()[3], this.hasta());
        const f = (p: typeof v.primero) => (p ? formatNumber(p.value, 2) + ' · ' + p.label : 'Sin dato');
        return { id: s.id, name: s.name, unit: s.unit, a: f(v.primero), b: f(v.ultimo) };
      }),
  );
  protected readonly compromisos = computed(() => {
    const rec = modelo.compromisos(this.data.value());
    return (COMPROMISOS_POR_GOBIERNO[this.actual()[0]] ?? []).map((i) => rec[i]).filter((r) => r && (this.tema() === 'Todos' || r.topic === this.tema()));
  });
  protected readonly todasSeries = computed(() => modelo.series(this.data.value()));
  private readonly registros = computed(() => modelo.compromisos(this.data.value()));
  protected readonly totalCompromisos = computed(() => this.registros().length);
  protected readonly cumplidos = computed(() => this.registros().filter((r) => r.status === 'Cumplido').length);
  protected readonly porEstado = computed(() => {
    const c: Record<string, number> = {};
    for (const r of this.registros()) c[r.status] = (c[r.status] ?? 0) + 1;
    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, kind: 'calculo' as const }));
  });
  protected cls = statusClass;
  protected elegir(g: string): void {
    this.router.navigate([], { queryParams: { gobierno: g } });
  }
}
