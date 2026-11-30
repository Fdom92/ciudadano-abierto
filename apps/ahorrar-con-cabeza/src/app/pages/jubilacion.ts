import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { simularJubilacion } from '@ca/calculators';
import { CaEspera, CaLineChart, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-jubilacion',
  imports: [CaTool, CaEspera, CaSiguiente, CaSources, CaNumber, CaLineChart, CaResultHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto puedo ahorrar para la jubilación?"
      intro="Escribe tu edad y lo que podrías apartar cada mes. Tu pensión pública se calcula en el simulador de la Seguridad Social."
      afinar="Afinar: edad de jubilación, ahorro actual y rentabilidad"
      detalle="Escenarios, evolución y cómo se calcula"
      [nota]="listo() ? 'Simulación: ninguna rentabilidad futura está garantizada.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Tu edad" unit="años" [min]="16" [max]="90" [(value)]="edad" />
        <ca-number label="Lo que apartas cada mes" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 100" [(value)]="mensual" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Edad a la que quieres jubilarte" unit="años" [min]="17" [max]="100" [(value)]="edadObjetivo" />
        <ca-number label="Lo que ya tienes ahorrado" unit="€" [min]="0" [(value)]="inicial" />
        <ca-number label="Inflación anual supuesta" unit="%" [min]="-5" [max]="30" [(value)]="inflacion" help="Para dar el resultado en euros de hoy." />
        <ca-number label="Rentabilidad prudente" unit="% al año" [min]="-20" [max]="30" [(value)]="r1" />
        <ca-number label="Rentabilidad intermedia" unit="% al año" [min]="-20" [max]="30" [(value)]="r2" />
        <ca-number label="Rentabilidad optimista" unit="% al año" [min]="-20" [max]="30" [(value)]="r3" />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe lo que podrías apartar cada mes y aquí verás cuánto tendrías al jubilarte.</p></ca-espera>
        } @else if (intermedio(); as e) {
          <ca-result-hero
            [value]="eur(e.capitalFinalReal)"
            [label]="'en euros de hoy a los ' + edadObjetivo() + ' años'"
            [note]="
              'Habrás aportado ' +
              eur(e.totalAportado) +
              '. Según la rentabilidad, entre ' +
              eur(prudente()?.capitalFinalReal ?? 0) +
              ' y ' +
              eur(optimista()?.capitalFinalReal ?? 0) +
              '.'
            "
            kind="simulacion"
          />
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <div class="ca-scroll">
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Escenario</th>
                  <th class="num">Capital final</th>
                  <th class="num">En euros de hoy</th>
                  <th class="num">Aportado</th>
                  <th class="num">Rendimientos</th>
                </tr>
              </thead>
              <tbody>
                @for (e of escenarios(); track e.nombre) {
                  <tr>
                    <td>{{ e.nombre }} ({{ e.rentabilidadAnual }} %)</td>
                    <td class="num">{{ eur(e.capitalFinal) }}</td>
                    <td class="num">{{ eur(e.capitalFinalReal) }}</td>
                    <td class="num">{{ eur(e.totalAportado) }}</td>
                    <td class="num">{{ eur(e.rendimientos) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <ca-line-chart
            title="Capital acumulado por escenario, en euros de hoy"
            unit="Euros de hoy · simulación"
            [digits]="0"
            [includeZero]="true"
            [series]="series()"
          />
        }
        <p class="ca-muted">
          Cada mes se suma la aportación y el capital crece con la rentabilidad anual ÷ 12 (interés compuesto). Los euros de hoy descuentan la inflación
          supuesta. Rentabilidad neta de comisiones e impuestos. No recomienda productos financieros.
        </p>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class JubilacionPage {
  protected readonly edad = signal(35);
  protected readonly edadObjetivo = signal(67);
  protected readonly inicial = signal(0);
  protected readonly mensual = signal(0);
  protected readonly listo = computed(() => this.mensual() > 0 || this.inicial() > 0);
  protected readonly siguiente: Paso[] = [
    { texto: 'Simular tu pensión pública (Seguridad Social)', href: 'https://prestaciones.seg-social.es/simulador-servicio/simulador-pension-jubilacion.html' },
    { texto: 'Pensiones en España', href: '../observatorio-espana/#/pensiones' },
  ];
  protected readonly inflacion = signal(2);
  protected readonly r1 = signal(1);
  protected readonly r2 = signal(3);
  protected readonly r3 = signal(5);
  protected readonly escenarios = computed(() =>
    simularJubilacion(
      {
        capitalInicial: this.inicial(),
        aportacionMensual: this.mensual(),
        inflacionAnual: this.inflacion(),
        edadActual: this.edad(),
        edadObjetivo: this.edadObjetivo(),
      },
      [
        { nombre: 'Prudente', rentabilidadAnual: this.r1() },
        { nombre: 'Intermedio', rentabilidadAnual: this.r2() },
        { nombre: 'Optimista', rentabilidadAnual: this.r3() },
      ],
    ),
  );
  protected readonly series = computed(() =>
    this.escenarios().map((e) => ({
      name: e.nombre,
      kind: 'simulacion' as const,
      points: e.evolucion.map((p) => ({ label: String(Math.round(this.edad() + p.anio)), value: p.capitalReal })),
    })),
  );
  protected readonly prudente = computed(() => this.escenarios()[0]);
  protected readonly intermedio = computed(() => this.escenarios()[1]);
  protected readonly optimista = computed(() => this.escenarios()[2]);
  protected readonly fuentes = [{ label: 'Cálculo propio de interés compuesto (código abierto en libs/calculators)' }];
  protected eur = (v: number) => formatEur(v, 0);
}
