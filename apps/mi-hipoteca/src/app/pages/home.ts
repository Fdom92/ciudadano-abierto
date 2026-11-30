import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar, efectoAportaciones, resumenAnual } from '@ca/calculators';
import { CaEspera, CaLineChart, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Option, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaSources, CaNumber, CaSelect, CaLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me costará la hipoteca?"
      intro="Para una hipoteca nueva o la que ya tienes: escribe lo que te queda por pagar, el interés y los años."
      afinar="Simular: ¿y si adelanto dinero?"
      detalle="Cuadro de amortización y cómo se calcula"
      [nota]="listo() ? 'Con tipo fijo. Sin comisiones, seguros ni gastos de compraventa.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Lo que te prestan o te queda por pagar" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 150000" [(value)]="capital" />
        <ca-number label="Tipo de interés anual" unit="%" [min]="0" [max]="30" [(value)]="tipo" />
        <ca-number label="Años que quedan" [min]="1" [max]="50" [(value)]="anios" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Dinero extra que adelantas" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 100" [(value)]="extra" />
        <ca-select label="¿Cada cuánto?" [options]="frecuencias" [(value)]="frecuencia" />
        @if (frecuencia() === 'una') {
          <ca-number label="Año en que lo adelantas" [min]="1" [max]="anios()" [(value)]="anioUnaVez" />
        }
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe el importe del préstamo y aquí verás tu cuota mensual y cuánto pagarás en intereses.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(sinAnticipo().cuota)"
            label="de cuota al mes"
            [note]="
              'En ' +
              sinAnticipo().meses +
              ' cuotas pagarás ' +
              eur(sinAnticipo().totalPagado) +
              ', de ellos ' +
              eur(sinAnticipo().totalIntereses) +
              ' en intereses.'
            "
            kind="calculo"
          />
          @if (ef(); as e) {
            <div class="ca-opciones">
              <article class="ca-card">
                <h3>Si reduces plazo</h3>
                <p class="ca-opcion-cifra">{{ tiempo(e.plazo.mesesAhorrados) }} antes</p>
                <p class="ca-muted">Mantienes la cuota de {{ eur(e.sin.cuota) }} y te ahorras {{ eur(e.plazo.interesesAhorrados) }} de intereses.</p>
              </article>
              <article class="ca-card">
                <h3>Si reduces cuota</h3>
                <p class="ca-opcion-cifra">{{ eur(e.cuota.cuotaTras12) }} al mes</p>
                <p class="ca-muted">
                  {{ frecuencia() === 'una' ? 'Tras el adelanto' : 'Tras el primer año' }}; sigue bajando con cada adelanto. Te ahorras
                  {{ eur(e.cuota.interesesAhorrados) }} de intereses.
                </p>
              </article>
            </div>
            <p class="ca-tool-nota">Reducir plazo ahorra más intereses; reducir cuota te deja más dinero cada mes. Pregunta a tu banco si cobra comisión.</p>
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
  protected readonly extra = signal(0);
  protected readonly frecuencia = signal<'una' | 'mes' | 'anio'>('anio');
  protected readonly anioUnaVez = signal(5);
  protected readonly frecuencias: Option<'una' | 'mes' | 'anio'>[] = [
    { value: 'anio', label: 'Cada año' },
    { value: 'mes', label: 'Cada mes' },
    { value: 'una', label: 'Una sola vez' },
  ];
  private readonly entrada = computed(() => ({ capital: this.capital(), tipoAnual: this.tipo(), plazoMeses: Math.round(this.anios() * 12) }));
  protected readonly sinAnticipo = computed(() => amortizar(this.entrada()));
  /** Efecto de adelantar dinero, en las dos modalidades. */
  protected readonly ef = computed(() => {
    const e = this.entrada();
    if (!this.listo() || this.extra() <= 0) return null;
    if (this.frecuencia() !== 'una') return efectoAportaciones(e, this.extra(), this.frecuencia() === 'mes' ? 1 : 12);
    const mes = Math.round(this.anioUnaVez()) * 12;
    const sin = this.sinAnticipo();
    const p = amortizar(e, [{ mes, importe: this.extra(), modo: 'plazo' }]);
    const c = amortizar(e, [{ mes, importe: this.extra(), modo: 'cuota' }]);
    return {
      sin,
      plazo: { ...p, mesesAhorrados: sin.meses - p.meses, interesesAhorrados: sin.totalIntereses - p.totalIntereses },
      cuota: { ...c, cuotaTras12: c.tabla.find((f) => f.mes === mes + 1)?.cuota ?? c.cuota, interesesAhorrados: sin.totalIntereses - c.totalIntereses },
    };
  });
  /** Para el cuadro y la gráfica: con adelantos reduciendo plazo, si los hay. */
  protected readonly r = computed(() => this.ef()?.plazo ?? this.sinAnticipo());
  protected readonly anual = computed(() => resumenAnual(this.r().tabla));
  protected readonly serie = computed(() => {
    const s = [
      {
        name: this.ef() ? 'Adelantando y reduciendo plazo' : 'Lo que queda por pagar',
        kind: 'calculo' as const,
        points: this.anual().map((a) => ({ label: String(a.anio), value: a.pendiente })),
      },
    ];
    if (this.ef())
      s.push({
        name: 'Sin adelantar',
        kind: 'calculo',
        points: resumenAnual(this.sinAnticipo().tabla).map((a) => ({ label: String(a.anio), value: a.pendiente })),
      });
    return s;
  });
  protected eur = (v: number) => formatEur(v);
  protected tiempo(meses: number): string {
    const a = Math.floor(meses / 12);
    const m = meses % 12;
    const partes = [a ? a + (a === 1 ? ' año' : ' años') : '', m ? m + (m === 1 ? ' mes' : ' meses') : ''].filter(Boolean);
    return partes.join(' y ') || 'Ningún mes';
  }
}
