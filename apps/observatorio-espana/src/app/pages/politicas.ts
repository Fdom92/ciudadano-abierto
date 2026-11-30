import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ObsQuestions } from '../core/questions';
import { CaBarChart, CaCheckbox, CaNotice, CaSelect, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { COMPROMISOS_POR_GOBIERNO, corte, GOBIERNOS, ventana } from '../core/gobiernos';
import { statusClass } from '../core/refs';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';
import { HallazgosView, VistazoView } from '../core/hallazgos-view';
import { VerificacionesView } from '../core/verificaciones-view';
import { PercepcionView } from '../core/percepcion-view';

@Component({
  selector: 'ca-politicas',
  imports: [VistazoView, CaBarChart, ObsQuestions, CaNotice, CaSelect, CaCheckbox, RouterLink, HallazgosView, VerificacionesView, PercepcionView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './politicas.html',
})
export class PoliticasPage {
  /** `?vista=fondo` muestra todo; sin él, el vistazo de una pantalla. */
  readonly vista = input<string>();
  protected readonly aFondo = computed(() => this.vista() === 'fondo');
  readonly gobierno = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  protected readonly pilarDef = computed(() => modelo.pilar('gobierno'));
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
