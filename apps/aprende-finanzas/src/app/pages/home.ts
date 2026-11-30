import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { simularEscenarios } from '@ca/calculators';
import { CaLineChart, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaSiguiente, CaSources, CaResultHero, CaNumber, CaLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto crece mi dinero con el interés compuesto?"
      intro="Los intereses también generan intereses. Prueba con este ejemplo o pon tus números."
      afinar="Afinar: compara dos rentabilidades"
      detalle="Evolución y cómo se calcula"
      nota="Ejemplo educativo: no recomendamos ningún producto financiero."
    >
      <ng-container caCampos>
        <ca-number label="Lo que tienes hoy" unit="€" [min]="0" [(value)]="inicial" />
        <ca-number label="Lo que añades cada mes" unit="€" [min]="0" [(value)]="mensual" />
        <ca-number label="Años" [min]="1" [max]="60" [(value)]="anios" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Rentabilidad A (por ejemplo, una cuenta)" unit="% al año" [min]="-20" [max]="30" [(value)]="ra" />
        <ca-number label="Rentabilidad B (por ejemplo, una inversión)" unit="% al año" [min]="-20" [max]="30" [(value)]="rb" />
      </ng-container>
      <ng-container caResultado>
        <ca-result-hero
          [value]="eur(res()[1].capitalFinal)"
          [label]="'en ' + anios() + ' años al ' + rb() + ' % anual'"
          [note]="'Habrás puesto ' + eur(res()[0].totalAportado) + '. Al ' + ra() + ' % tendrías ' + eur(res()[0].capitalFinal) + '.'"
          kind="simulacion"
        />
        <ca-line-chart title="Capital acumulado con cada rentabilidad" unit="Euros · simulación" [digits]="0" [includeZero]="true" [series]="series()" />
      </ng-container>
      <div caDetalle>
        <p class="ca-muted">
          Cada mes el capital crece con la rentabilidad anual ÷ 12 y se suma la aportación; los intereses se calculan sobre todo lo acumulado. Rentabilidad
          neta: descuenta tú comisiones e impuestos. Ahorrar en una cuenta e invertir tienen riesgos y costes distintos.
        </p>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly fuentes = [{ label: 'Cálculo propio con fórmulas financieras estándar (código abierto en libs/calculators)' }];
  protected readonly siguiente: Paso[] = [
    { texto: 'Mi fondo de emergencia', href: '#/fondo-emergencia' },
    { texto: 'Ahorrar para la jubilación', href: '../mi-jubilacion/' },
  ];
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
