import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { simularEscenarios } from '@ca/calculators';
import { CaLineChart, CaMethod, CaNotice, CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, CaLineChart, CaMethod],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Aprende"
      title="Interés compuesto: los intereses también generan intereses"
      intro="Si reinviertes lo que ganas, cada año ganas sobre una cantidad mayor. Por eso el tiempo pesa tanto como la rentabilidad."
    />
    <ca-notice
      ><p>
        Ejemplo educativo con rentabilidades supuestas. No recomendamos ningún producto financiero: ahorrar en una cuenta e invertir tienen riesgos y costes
        distintos.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form">
        <ca-number label="Cantidad inicial" unit="€" [min]="0" [(value)]="inicial" />
        <ca-number label="Aportación mensual" unit="€" [min]="0" [(value)]="mensual" />
        <ca-number label="Años" [min]="1" [max]="60" [(value)]="anios" />
        <ca-number label="Rentabilidad A (por ejemplo, una cuenta)" unit="% anual" [min]="-20" [max]="30" [(value)]="ra" />
        <ca-number label="Rentabilidad B (por ejemplo, una inversión)" unit="% anual" [min]="-20" [max]="30" [(value)]="rb" />
      </section>
      <section aria-live="polite">
        <div class="ca-grid">
          <ca-stat label="Total aportado" [value]="eur(res()[0].totalAportado)" />
          <ca-stat [label]="'Capital final al ' + ra() + ' %'" [value]="eur(res()[0].capitalFinal)" kind="simulacion" />
          <ca-stat [label]="'Capital final al ' + rb() + ' %'" [value]="eur(res()[1].capitalFinal)" kind="simulacion" />
        </div>
        <ca-line-chart title="Capital acumulado con cada rentabilidad" unit="Euros · simulación" [digits]="0" [includeZero]="true" [series]="series()" />
      </section>
    </div>
    <h2>Cómo se calcula</h2>
    <p>
      Cada mes, el capital crece en la rentabilidad anual dividida entre 12 y se suma la aportación. Con una rentabilidad <em>r</em> constante, un capital
      <em>C</em> se convierte en <em>C</em> × (1 + <em>r</em>/12)<sup>12·años</sup>.
    </p>
    <ca-method [sources]="fuentes">
      <p>
        Interés compuesto con capitalización mensual: cada mes, el capital crece con la rentabilidad anual ÷ 12 y se suma la aportación. Los intereses de cada
        mes se calculan sobre el capital acumulado, incluidos los intereses anteriores. Rentabilidad neta: descuenta tú comisiones e impuestos.
      </p>
    </ca-method>
  `,
})
export class HomePage {
  protected readonly fuentes = [{ label: 'Cálculo propio con fórmulas financieras estándar (código abierto en libs/calculators)' }];
  protected readonly inicial = signal(1000);
  protected readonly mensual = signal(100);
  protected readonly anios = signal(20);
  protected readonly ra = signal(1);
  protected readonly rb = signal(4);
  protected readonly res = computed(() =>
    simularEscenarios({ capitalInicial: this.inicial(), aportacionMensual: this.mensual(), anios: this.anios() }, [
      { nombre: 'A', rentabilidadAnual: this.ra() },
      { nombre: 'B', rentabilidadAnual: this.rb() },
    ]),
  );
  protected readonly series = computed(() => [
    { name: 'Aportado', kind: 'calculo' as const, points: this.res()[0].evolucion.map((p) => ({ label: String(p.anio), value: p.aportado })) },
    ...this.res().map((r) => ({
      name: 'Rentabilidad ' + r.nombre + ' (' + r.rentabilidadAnual + ' %)',
      kind: 'simulacion' as const,
      points: r.evolucion.map((p) => ({ label: String(p.anio), value: p.capital })),
    })),
  ]);
  protected eur = (v: number) => formatEur(v, 0);
}
