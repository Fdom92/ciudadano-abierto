import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { simularJubilacion } from '@ca/calculators';
import { CaLineChart, CaNotice, CaNumber, CaPageHeader } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaLineChart],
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
  protected eur = (v: number) => formatEur(v, 0);
}
