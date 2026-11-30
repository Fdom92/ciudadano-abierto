import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar, AmortizacionAnticipada, resumenAnual } from '@ca/calculators';
import { CaCheckbox, CaEspera, CaLineChart, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Option, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaSources, CaNumber, CaSelect, CaCheckbox, CaLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me costará la hipoteca?"
      intro="Escribe cuánto te prestan, el interés y el plazo que te ofrece el banco."
      afinar="Afinar: amortizar antes de tiempo"
      detalle="Cuadro de amortización y cómo se calcula"
      [nota]="listo() ? 'Con tipo fijo. Sin comisiones, seguros ni gastos de compraventa.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Importe del préstamo" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 150000" [(value)]="capital" />
        <ca-number label="Tipo de interés anual" unit="%" [min]="0" [max]="30" [(value)]="tipo" />
        <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="anios" />
      </ng-container>
      <ng-container caAfinar>
        <ca-checkbox label="Simular que adelanto dinero un año" [(value)]="anticipar" />
        @if (anticipar()) {
          <ca-number label="Año en que adelantas" [min]="1" [max]="anios()" [(value)]="anioAnticipo" />
          <ca-number label="Importe que adelantas" unit="€" [min]="0" [(value)]="importeAnticipo" />
          <ca-select label="Qué quieres reducir" [options]="modos" [(value)]="modo" />
        }
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe el importe del préstamo y aquí verás tu cuota mensual y cuánto pagarás en intereses.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(r().cuota)"
            label="de cuota al mes"
            [note]="'En ' + r().meses + ' cuotas pagarás ' + eur(r().totalPagado) + ', de ellos ' + eur(r().totalIntereses) + ' en intereses.'"
            kind="calculo"
          />
          @if (anticipar()) {
            <p style="margin:0">
              Adelantando {{ eur(importeAnticipo()) }} el año {{ anioAnticipo() }} te ahorras
              <strong>{{ eur(sinAnticipo().totalIntereses - r().totalIntereses) }}</strong> en intereses.
            </p>
          }
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <ca-line-chart title="Lo que te queda por pagar al final de cada año" unit="Euros" [digits]="0" [includeZero]="true" [series]="serie()" />
          <h3>Resumen por años</h3>
          <div class="ca-scroll">
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Año</th>
                  <th class="num">Intereses</th>
                  <th class="num">Capital amortizado</th>
                  <th class="num">Pendiente</th>
                </tr>
              </thead>
              <tbody>
                @for (a of anual(); track a.anio) {
                  <tr>
                    <td>{{ a.anio }}</td>
                    <td class="num">{{ eur(a.intereses) }}</td>
                    <td class="num">{{ eur(a.amortizacion) }}</td>
                    <td class="num">{{ eur(a.pendiente) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <details>
            <summary>Ver todas las cuotas, mes a mes</summary>
            <div class="ca-scroll">
              <table class="ca-table">
                <thead>
                  <tr>
                    <th>Mes</th>
                    <th class="num">Cuota</th>
                    <th class="num">Intereses</th>
                    <th class="num">Amortización</th>
                    <th class="num">Anticipada</th>
                    <th class="num">Pendiente</th>
                  </tr>
                </thead>
                <tbody>
                  @for (f of r().tabla; track f.mes) {
                    <tr>
                      <td>{{ f.mes }}</td>
                      <td class="num">{{ eur(f.cuota) }}</td>
                      <td class="num">{{ eur(f.intereses) }}</td>
                      <td class="num">{{ eur(f.amortizacion) }}</td>
                      <td class="num">{{ f.anticipada ? eur(f.anticipada) : '' }}</td>
                      <td class="num">{{ eur(f.pendiente) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </details>
        }
        <p class="ca-muted">
          Préstamo de cuota constante (sistema francés): cuota = C × i ÷ (1 − (1 + i)<sup>−n</sup>), con C el capital, i el interés anual ÷ 12 y n el número de
          cuotas. Al adelantar dinero, o se recalcula la cuota con los meses que quedan o se mantiene la cuota y se acaba antes.
        </p>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly fuentes = [{ label: 'Cálculo propio con fórmulas financieras estándar (código abierto en libs/calculators)' }];
  protected readonly capital = signal(0);
  protected readonly listo = computed(() => this.capital() > 0);
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar dos hipotecas', href: '#/comparar' },
    { texto: '¿Cuánto cobro al mes?', href: '../mi-nomina/' },
  ];
  protected readonly tipo = signal(3);
  protected readonly anios = signal(30);
  protected readonly anticipar = signal(false);
  protected readonly anioAnticipo = signal(5);
  protected readonly importeAnticipo = signal(10000);
  protected readonly modo = signal<'plazo' | 'cuota'>('plazo');
  protected readonly modos: Option<'plazo' | 'cuota'>[] = [
    { value: 'plazo', label: 'El plazo (mantengo la cuota)' },
    { value: 'cuota', label: 'La cuota (mantengo el plazo)' },
  ];
  private readonly entrada = computed(() => ({ capital: this.capital(), tipoAnual: this.tipo(), plazoMeses: Math.round(this.anios() * 12) }));
  protected readonly sinAnticipo = computed(() => amortizar(this.entrada()));
  protected readonly r = computed(() => {
    const ant: AmortizacionAnticipada[] = this.anticipar()
      ? [{ mes: Math.round(this.anioAnticipo()) * 12, importe: this.importeAnticipo(), modo: this.modo() }]
      : [];
    return amortizar(this.entrada(), ant);
  });
  protected readonly anual = computed(() => resumenAnual(this.r().tabla));
  protected readonly serie = computed(() => {
    const s = [
      {
        name: this.anticipar() ? 'Con amortización anticipada' : 'Capital pendiente',
        kind: 'calculo' as const,
        points: this.anual().map((a) => ({ label: String(a.anio), value: a.pendiente })),
      },
    ];
    if (this.anticipar())
      s.push({
        name: 'Sin amortización anticipada',
        kind: 'calculo',
        points: resumenAnual(this.sinAnticipo().tabla).map((a) => ({ label: String(a.anio), value: a.pendiente })),
      });
    return s;
  });
  protected eur = (v: number) => formatEur(v);
}
