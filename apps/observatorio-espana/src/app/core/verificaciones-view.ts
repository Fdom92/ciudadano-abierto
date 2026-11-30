import { ChangeDetectionStrategy, Component, computed, inject, input, resource } from '@angular/core';
import type { Verificaciones } from '@ca/observatorio';
import { formatDate } from '@ca/utilities';
import { ObservatorioStore } from './data';

/**
 * Verificaciones de medios independientes y evaluaciones de la AIReF sobre el tema del pilar: título, fuente, fecha y enlace.
 * Sirven para contrastar el debate público y la gestión con los datos; no se valoran ni se resumen.
 */
@Component({
  selector: 'ca-verificaciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (lista().length) {
      <section class="ca-card" style="margin-bottom: 1rem">
        <h2 style="margin-top: 0">Lo que verifican y evalúan fuentes independientes</h2>
        <p class="ca-muted" style="margin-top: 0">{{ datos.value()?.nota }}</p>
        <ul class="ca-verificaciones">
          @for (v of lista(); track v.url) {
            <li>
              <a [href]="v.url" target="_blank" rel="noopener">{{ v.titulo }}</a>
              <span class="ca-muted"> · {{ fuente(v.fuente) }} ({{ clase(v.fuente) }}), {{ fecha(v.fecha) }}</span>
            </li>
          }
        </ul>
        <p class="ca-muted" style="margin-bottom: 0">
          Medios:
          @for (f of fuentes(); track f.nombre; let last = $last) {
            <a [href]="f.web" target="_blank" rel="noopener">{{ f.nombre }}</a> ({{ f.tipo }}){{ last ? '.' : ' · ' }}
          }
          Actualizado el {{ fecha(datos.value()?.actualizado ?? '') }}.
        </p>
      </section>
    }
  `,
})
export class VerificacionesView {
  /** Identificador del pilar. */
  readonly pilar = input.required<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly datos = resource({ loader: () => this.store.load<Verificaciones>('verificaciones') });
  protected readonly lista = computed(() => this.datos.value()?.pilares[this.pilar()] ?? []);
  protected readonly fuentes = computed(() => Object.values(this.datos.value()?.fuentes ?? {}));
  protected fuente = (id: string) => this.datos.value()?.fuentes[id]?.nombre ?? id;
  protected clase = (id: string) => (this.datos.value()?.fuentes[id]?.clase === 'evaluacion' ? 'evaluación' : 'verificación');
  protected fecha = formatDate;
}
