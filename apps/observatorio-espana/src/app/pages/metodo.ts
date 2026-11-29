import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DATASETS } from '@ca/data-access';
import { CaPageHeader } from '@ca/ui';
import { formatDate } from '@ca/utilities';

@Component({
  selector: 'ca-metodo',
  imports: [CaPageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Transparencia" title="Fuentes y cobertura"
      intro="Cada conjunto de datos indica su productor, fuente, periodo, unidad, método y limitaciones. Puedes descargar los ficheros originales." />
    <h2>Principios</h2>
    <ul>
      <li>Las series tienen distintas fechas de cierre, periodos y definiciones; no se suman automáticamente.</li>
      <li>Varias interpretaciones de una misma medición no multiplican las observaciones.</li>
      <li>Los años completos dentro de cada presidencia son una convención para comparar, sin atribución causal automática.</li>
      <li>Se distinguen datos oficiales, cálculos propios, estimaciones, proyecciones y simulaciones.</li>
    </ul>
    <h2>Conjuntos de datos</h2>
    @for (d of datasets; track d.id) {
      <details class="ca-card" style="margin-bottom:.6rem">
        <summary>{{ d.title }} · {{ d.publisher }}</summary>
        <dl>
          <dt><strong>Periodo</strong></dt><dd>{{ d.period }}</dd>
          <dt><strong>Unidad</strong></dt><dd>{{ d.unit }}</dd>
          <dt><strong>Método</strong></dt><dd>{{ d.method }}</dd>
          <dt><strong>Limitaciones</strong></dt><dd>{{ d.limitations }}</dd>
          <dt><strong>Actualización incorporada</strong></dt><dd>{{ fecha(d.updated) }}</dd>
          <dt><strong>Fuentes</strong></dt>
          <dd>
            @for (s of d.sources; track s.url) {
              <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a><br />
            }
          </dd>
        </dl>
        <p><a [href]="'datos/' + d.id + '.json'" download>Descargar {{ d.id }}.json</a></p>
      </details>
    }
  `,
})
export class MetodoPage {
  protected readonly datasets = Object.values(DATASETS);
  protected fecha = formatDate;
}
