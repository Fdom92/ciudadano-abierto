import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { simularJubilacion } from '@ca/calculators';
import { CaLineChart, CaMethod, CaNotice, CaNumber, CaPageHeader, CaResultHero } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaLineChart, CaResultHero, CaMethod],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Simulador"
      title="¿Cuánto puedo ahorrar para la jubilación?"
      intro="Simula tu ahorro a largo plazo con tres escenarios de rentabilidad que eliges tú. No es una previsión: es un «qué pasaría si»."
    />
    <ca-notice kind="aviso"
      ><p>
        <strong>Ninguna rentabilidad futura está garantizada.</strong> Los valores por defecto son solo ejemplos para empezar; cámbialos. Esta herramienta no
        calcula la pensión pública ni recomienda productos financieros.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Datos">
        <ca-number label="Edad actual" unit="años" [min]="16" [max]="90" [(value)]="edad" />
        <ca-number label="Edad objetivo" unit="años" [min]="17" [max]="100" [(value)]="edadObjetivo" />
        <ca-number label="Ahorro inicial" unit="€" [min]="0" [(value)]="inicial" />
        <ca-number label="Aportación mensual" unit="€" [min]="0" [(value)]="mensual" />
        <details class="ca-more">
          <summary>Supuestos: inflación y rentabilidades ({{ r1() }} %, {{ r2() }} % y {{ r3() }} %)</summary>
          <ca-number label="Inflación anual supuesta" unit="%" [min]="-5" [max]="30" [(value)]="inflacion" help="Para expresar el resultado en euros de hoy." />
          <ca-number label="Rentabilidad anual · escenario prudente" unit="%" [min]="-20" [max]="30" [(value)]="r1" />
          <ca-number label="Rentabilidad anual · escenario intermedio" unit="%" [min]="-20" [max]="30" [(value)]="r2" />
          <ca-number label="Rentabilidad anual · escenario optimista" unit="%" [min]="-20" [max]="30" [(value)]="r3" />
          <p class="ca-muted">Rentabilidad neta de comisiones e impuestos, capitalizada mensualmente.</p>
        </details>
      </section>
      <section aria-live="polite">
        @if (intermedio(); as e) {
          <ca-result-hero
            [value]="eur(e.capitalFinalReal)"
            [label]="'en euros de hoy a los ' + edadObjetivo() + ' años, con una rentabilidad del ' + e.rentabilidadAnual + ' % anual'"
            [note]="
              'Habrás aportado ' +
              eur(e.totalAportado) +
              '. Entre ' +
              eur(prudente()?.capitalFinalReal ?? 0) +
              ' y ' +
              eur(optimista()?.capitalFinalReal ?? 0) +
              ' según el escenario.'
            "
            kind="simulacion"
          />
        }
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
        <h2>Evolución del capital (euros de hoy)</h2>
        <ca-line-chart
          title="Capital acumulado por escenario, en euros de hoy"
          unit="Euros de hoy · simulación"
          [digits]="0"
          [includeZero]="true"
          [series]="series()"
        />
      </section>
    </div>
    <ca-method [sources]="fuentes">
      <p>
        Cada mes se suma la aportación y el capital crece con la rentabilidad anual dividida entre 12 (interés compuesto con capitalización mensual). Los «euros
        de hoy» descuentan la inflación supuesta: capital final ÷ (1 + inflación)<sup>años</sup>.
      </p>
      <p>
        No incluye la pensión pública. Para ver cómo evolucionan la pensión media y los salarios, consulta el
        <a href="../observatorio-espana/#/pensiones">pilar de Pensiones del Observatorio España</a>.
      </p>
    </ca-method>
  `,
})
export class HomePage {
  protected readonly edad = signal(35);
  protected readonly edadObjetivo = signal(67);
  protected readonly inicial = signal(5000);
  protected readonly mensual = signal(150);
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
