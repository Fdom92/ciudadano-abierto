import { ChangeDetectionStrategy, Component, computed, linkedSignal, resource, signal } from '@angular/core';
import {
  amortizar,
  amortizarHipoteca,
  efectoAportaciones,
  escenariosEuribor,
  HIPOTECA_TIPO_VARIABLE,
  referenciaFuente,
  resumenAnual,
  tiposHipoteca,
} from '@ca/calculators';
import { dataBaseUrl, fetchDataset, Historico } from '@ca/data-access';
import { CaAvisoCaducidad, CaEspera, CaLineChart, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Option, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aCondiciones, CaCondiciones, CaEuribor, faltaDiferencial, TIPO_INICIAL, TipoHipoteca } from './condiciones';

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaTool, CaEspera, CaSiguiente, CaResultHero, CaSources, CaNumber, CaSelect, CaLineChart, CaCondiciones, CaEuribor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me costará la hipoteca?"
      intro="Para una hipoteca nueva o la que ya tienes: escribe lo que te queda por pagar, el interés y los años."
      afinar="Simular: ¿y si adelanto dinero?"
      detalle="Cuadro de amortización y cómo se calcula"
      [nota]="listo() ? nota() : ''"
    >
      <ng-container caCampos>
        <ca-number label="Lo que te prestan o te queda por pagar" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 150000" [(value)]="capital" />
        <ca-condiciones [(valor)]="tipo" />
        @if (tipo().modalidad !== 'fija') {
          <ca-euribor [(valor)]="euribor" [ultimo]="ultimoEuribor()" />
        }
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
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (!listo()) {
          <ca-espera>
            <p>
              {{
                capital() > 0
                  ? 'Escribe el diferencial que te ofrece el banco y aquí verás tu cuota antes y después de la revisión.'
                  : 'Escribe el importe del préstamo y aquí verás tu cuota mensual y cuánto pagarás en intereses.'
              }}
            </p>
          </ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(sinAnticipo().cuota)"
            [label]="etiquetaCuota()"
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
          @if (revision(); as rv) {
            <p style="margin:0">
              Desde el mes {{ rv.mes }}, con Euríbor {{ pct(euribor()) }} + {{ pct(tipo().diferencial) }} = {{ pct(rv.tipoAnual) }}:
              <strong>{{ eur(rv.cuota) }} al mes</strong>.
            </p>
            @if (escenarios(); as es) {
              <div class="ca-opciones">
                @for (s of es; track s.variacion) {
                  <article class="ca-card">
                    <h3>Si el Euríbor {{ s.variacion > 0 ? 'sube' : 'baja' }} 1 punto</h3>
                    <p class="ca-opcion-cifra">{{ eur(s.cuotaTrasRevision ?? 0) }} al mes</p>
                    <p class="ca-muted">Tipo del {{ pct(s.tipoVariable ?? 0) }}; {{ eur(s.totalIntereses) }} de intereses en total.</p>
                  </article>
                }
              </div>
            }
          }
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
        <p class="ca-muted">
          En una hipoteca variable o mixta, al acabar el periodo a tipo fijo el interés pasa a ser el Euríbor más el diferencial, y la cuota se recalcula con lo
          que queda por pagar. Aquí el Euríbor se mantiene igual hasta el final: es un escenario, no una previsión; en la realidad cambia en cada revisión que
          fije tu contrato. Por ley, el interés no puede ser negativo y no se puede poner un límite a la baja (cláusula suelo).
        </p>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [HIPOTECA_TIPO_VARIABLE];
  protected readonly fuentes = [
    { label: 'Cálculo propio con fórmulas financieras estándar (código abierto en libs/calculators)' },
    referenciaFuente(HIPOTECA_TIPO_VARIABLE.fuente),
    { label: 'Eurostat · irt_st_m (Euríbor a 12 meses)', url: 'https://ec.europa.eu/eurostat/databrowser/view/irt_st_m/default/table' },
  ];
  protected readonly capital = signal(0);
  protected readonly tipo = signal<TipoHipoteca>(TIPO_INICIAL);
  /** Euríbor a 12 meses de la capa de datos (data/tipos-interes.json): el último mes publicado. */
  private readonly datos = resource({ loader: () => fetchDataset<Historico>('tipos-interes', dataBaseUrl()) });
  protected readonly ultimoEuribor = computed(() => {
    const s = this.datos.value()?.series[0];
    const mes = s?.labels.at(-1);
    const valor = s?.values.at(-1);
    return mes && typeof valor === 'number' ? { mes, valor } : null;
  });
  /** El Euríbor que se supone: parte del último dato oficial y se puede cambiar. */
  protected readonly euribor = linkedSignal(() => this.ultimoEuribor()?.valor ?? 0);
  protected readonly listo = computed(() => this.capital() > 0 && !faltaDiferencial(this.tipo()));
  /** En variable o mixta, la cuota del principio solo dura el periodo a tipo fijo. */
  protected readonly etiquetaCuota = computed(() => {
    const rv = this.revision();
    if (!rv) return 'de cuota al mes';
    const meses = rv.mes - 1;
    return meses % 12 === 0 ? `de cuota al mes los primeros ${meses / 12 === 1 ? 'año' : meses / 12 + ' años'}` : `de cuota al mes los primeros ${meses} meses`;
  });
  protected readonly nota = computed(() =>
    this.tipo().modalidad === 'fija'
      ? 'Con tipo fijo. Sin comisiones, seguros ni gastos de compraventa.'
      : 'Supone el mismo Euríbor hasta el final. Sin comisiones, seguros ni gastos de compraventa.',
  );
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar dos hipotecas', href: '#/comparar' },
    { texto: '¿Cuánto cobro al mes?', href: '../mi-nomina/' },
  ];
  protected readonly anios = signal(30);
  protected readonly extra = signal(0);
  protected readonly frecuencia = signal<'una' | 'mes' | 'anio'>('anio');
  protected readonly anioUnaVez = signal(5);
  protected readonly frecuencias: Option<'una' | 'mes' | 'anio'>[] = [
    { value: 'anio', label: 'Cada año' },
    { value: 'mes', label: 'Cada mes' },
    { value: 'una', label: 'Una sola vez' },
  ];
  private readonly condiciones = computed(() => aCondiciones(this.tipo(), this.euribor(), Math.round(this.anios() * 12)));
  private readonly entrada = computed(() => ({ capital: this.capital(), plazoMeses: this.condiciones().plazoMeses, ...tiposHipoteca(this.condiciones()) }));
  protected readonly sinAnticipo = computed(() => amortizarHipoteca(this.capital(), this.condiciones()));
  /** Cambio a Euríbor + diferencial (variable o mixta). */
  protected readonly revision = computed(() => this.sinAnticipo().revisiones[0] ?? null);
  /** Euríbor un punto más bajo y un punto más alto. */
  protected readonly escenarios = computed(() => (this.revision() ? escenariosEuribor(this.capital(), this.condiciones(), [-1, 1]) : null));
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
  protected pct = (v: number) => formatNumber(v, 2) + ' %';
  protected tiempo(meses: number): string {
    const a = Math.floor(meses / 12);
    const m = meses % 12;
    const partes = [a ? a + (a === 1 ? ' año' : ' años') : '', m ? m + (m === 1 ? ' mes' : ' meses') : ''].filter(Boolean);
    return partes.join(' y ') || 'Ningún mes';
  }
}
