import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader, CaSparkCard } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, sourcesFor } from '@ca/observatorio';
import { AnalysisCard, ContrastView } from '../core/analysis-view';
import { Bolsillo } from '../core/bolsillo';
import { Serie, ultimoIndice } from '../core/data';
import { OCDE, PENSIONES_LARGO_PLAZO } from '@ca/observatorio';
import { DATOS_ANALISIS, pilar } from '@ca/observatorio';
import { ObsQuestions } from '../core/questions';
import * as modelo from '@ca/observatorio';
import type { Contraste } from '@ca/observatorio';
import { useData } from '../core/use-data';
import { ultimoPeriodo, ultimoValor } from '../core/series';

/**
 * Pestaña de un pilar: primero las gráficas clave; después, plegado, el detalle de indicadores,
 * contrastes y comparativas de donde procede la información.
 */
@Component({
  selector: 'ca-pilar',
  imports: [CaPageHeader, CaNotice, CaSparkCard, RouterLink, AnalysisCard, ContrastView, Bolsillo, ObsQuestions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pilar.html',
})
export class PilarPage {
  /** Identificador del pilar (datos de la ruta). */
  readonly pilar = input.required<string>();
  protected readonly data = useData(DATOS_ANALISIS);
  protected readonly pen = PENSIONES_LARGO_PLAZO;
  protected readonly def = computed(() => pilar(this.pilar()));
  protected readonly todas = computed(() => modelo.series(this.data.value()));
  private readonly analisis = computed(() => {
    const d = this.data.value();
    const ids = this.def()?.analisis ?? [];
    return ids
      .map((id) => ANALYSES.find((a) => a.id === id))
      .filter((a) => !!a)
      .map((a) => ({
        ...a,
        result: d && a.compute ? a.compute(d) : null,
        fuentes: d
          ? sourcesFor(a, d)
              .map((f) => f.label)
              .join(' · ')
          : '',
      }));
  });
  protected readonly publicados = computed(() => this.analisis().filter((a) => a.status === 'publicado' && a.result));
  protected readonly pendientes = computed(() => this.analisis().filter((a) => a.status === 'pendiente'));
  protected readonly indicadores = computed(() =>
    (this.def()?.series ?? []).map((id) => this.serie(id)).filter((s): s is Serie => !!s && ultimoIndice(s.values) >= 0),
  );
  protected readonly contrastes = computed(() => modelo.contrastes(this.data.value()).filter((c) => this.def()?.temas.includes(c.topic)));
  protected readonly ocde = computed(() =>
    (this.def()?.temas ?? [])
      .filter((t) => OCDE[t])
      .map((t) => {
        const o = OCDE[t];
        return {
          title: `${o.title} · España frente a la OCDE`,
          columns: ['Indicador', 'España', 'Media OCDE', 'Unidad'],
          rows: o.rows.map(([l, es, oc, u]) => ({ label: l, values: [formatNumber(es, 1), formatNumber(oc, 1), u], source: { label: o.date, url: o.source } })),
          note: o.note,
        };
      }),
  );
  protected serie = (id: string) => this.todas().find((s) => s.id === id);
  protected refs(c: Contraste) {
    const map = modelo.fuentesContraste(this.data.value());
    return (c.refs ?? []).flatMap((id) => {
      const x = map?.[id];
      return x && /^https?:\/\//.test(x[1]) ? [{ label: x[0], url: x[1], origen: x[2] ?? '' }] : [];
    });
  }
  protected ult = ultimoValor;
  protected periodo = ultimoPeriodo;
  protected n = (v: number) => formatNumber(v, 1);
}
