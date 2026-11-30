import { ChangeDetectionStrategy, Component, computed, inject, input, resource } from '@angular/core';
import { Percepcion, preocupaciones, principalesProblemas } from '@ca/observatorio';
import { CaBarChart } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ObservatorioStore } from './data';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mes = (m: string) => (m ? `${MESES[Number(m.slice(5, 7)) - 1]} de ${m.slice(0, 4)}` : '');

/**
 * Lo que preocupa a los españoles (barómetro del CIS). En un pilar: los problemas de su tema, con su puesto y su evolución.
 * En la portada (`portada`): los más citados. Se presenta como opinión, al lado de lo que miden los datos.
 */
@Component({
  selector: 'ca-percepcion',
  imports: [CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (datos.value(); as p) {
      @if (portada()) {
        <section class="ca-card" style="margin-bottom: 1rem">
          <h2 style="margin-top: 0">Lo que más preocupa a los españoles</h2>
          <ca-bar-chart
            title="Principales problemas de España"
            [unit]="'% que lo cita entre los tres principales · ' + fuente()"
            [items]="principales()"
            suffix=" %"
          />
          <p class="ca-muted" style="margin-bottom: 0">{{ p.nota }} Cada pestaña compara esta preocupación con lo que dicen los datos.</p>
        </section>
      } @else if (lista().length) {
        <section class="ca-card ca-percepcion" style="margin-bottom: 1rem">
          <h2 style="margin-top: 0">Lo que preocupa a los españoles</h2>
          <ul>
            @for (x of lista(); track x.nombre) {
              <li>
                <strong>{{ x.nombre }}</strong>: la cita el {{ n(x.total) }} % entre los tres principales problemas de España ({{ x.puesto }}.º de {{ x.de }}){{
                  desde(x)
                }}.
              </li>
            }
          </ul>
          <p class="ca-muted" style="margin-bottom: 0">
            {{ fuente() }}. Encuesta de opinión: lo que sigue en esta pestaña muestra lo que miden los datos.
            <a [href]="ultimo()?.url" target="_blank" rel="noopener">Resultados del CIS</a>
          </p>
        </section>
      }
    }
  `,
})
export class PercepcionView {
  /** Identificador del pilar; vacío en la portada. */
  readonly pilar = input('');
  readonly portada = input(false);
  private readonly store = inject(ObservatorioStore);
  protected readonly datos = resource({ loader: () => this.store.load<Percepcion>('percepcion') });
  protected readonly ultimo = computed(() => this.datos.value()?.barometros.at(-1));
  protected readonly fuente = computed(() => {
    const u = this.ultimo();
    return u ? `CIS, ${u.titulo.toLowerCase()}${u.muestra ? ` (${formatNumber(u.muestra, 0)} entrevistas)` : ''}` : 'CIS';
  });
  protected readonly lista = computed(() => preocupaciones(this.datos.value(), this.pilar()).slice(0, 3));
  protected readonly principales = computed(() =>
    principalesProblemas(this.datos.value(), 6).map((x) => ({ label: x.nombre, value: x.total, kind: 'oficial' as const })),
  );
  protected n = (v: number) => formatNumber(v, 1);
  /** «; en mayo de 2026, el 48,8 %» cuando hay barómetros anteriores. */
  protected desde(x: { evolucion: { mes: string; total: number }[] }): string {
    const e = x.evolucion;
    return e.length >= 2 ? `; en ${mes(e[0].mes)}, el ${formatNumber(e[0].total, 1)} %` : '';
  }
}
