import { ChangeDetectionStrategy, Component, computed, resource, signal } from '@angular/core';
import {
  calcularNomina,
  COTIZACION_GENERAL,
  EJERCICIO,
  IRPF_RETENCIONES,
  parametrosCotizacion,
  parametrosRetencion,
  referenciaFuente,
  ResultadoNomina,
  RETRIBUCION_FLEXIBLE,
} from '@ca/calculators';
import { dataBaseUrl, fetchDataset, Historico, serieComoMapa } from '@ca/data-access';
import { CaAvisoCaducidad, CaBarChart, CaCheckbox, CaEspera, CaNotice, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';
import { CaFlexible, resumenFlexible } from './flexible';
import { ANIO_COMPARACION, igualSalarioReal } from './salario-real';
import { aEntrada, DISCAPACIDAD, DURACION, PAGAS, Persona, PERSONA_INICIAL, SITUACION } from './person';

export function calcular(p: Persona): { ok: ResultadoNomina } | { error: string } {
  try {
    return { ok: calcularNomina(aEntrada(p)) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'No se pudo calcular' };
  }
}

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaTool, CaEspera, CaSiguiente, CaResultHero, CaSources, CaBarChart, CaNumber, CaSelect, CaCheckbox, CaFlexible, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto voy a cobrar al mes?"
      intro="Escribe tu salario bruto anual: lo encontrarás en tu contrato."
      afinar="Afinar: hijos, edad, contrato, retribución flexible…"
      detalle="Desglose y fuentes"
      [nota]="listo() ? 'Estimación: la renta puede salir a pagar o a devolver.' : ''"
    >
      <ng-container caCampos>
        <ca-number
          label="Salario bruto anual"
          unit="€"
          [min]="0"
          [vacio]="true"
          placeholder="Por ejemplo, 24000"
          [value]="p().brutoAnual"
          (valueChange)="set('brutoAnual', $event)"
        />
        <ca-select label="Número de pagas" [options]="pagas" [value]="p().pagas" (valueChange)="set('pagas', $event)" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Hijos menores de 25 años" [min]="0" [max]="16" [value]="p().hijos" (valueChange)="set('hijos', $event)" />
        @if (p().hijos > 0) {
          <ca-number label="De ellos, menores de 3 años" [min]="0" [max]="16" [value]="p().hijosMenores3" (valueChange)="set('hijosMenores3', $event)" />
          <ca-checkbox
            label="Los hijos se cuentan a medias con el otro progenitor"
            [value]="p().hijosCompartidos"
            (valueChange)="set('hijosCompartidos', $event)"
          />
        }
        <ca-number label="Año de nacimiento" [min]="1906" [max]="2026" [value]="p().anioNacimiento" (valueChange)="set('anioNacimiento', $event)" />
        <ca-select label="Tipo de contrato" [options]="duracion" [value]="p().duracion" (valueChange)="set('duracion', $event)" />
        <ca-select
          label="Situación familiar"
          [options]="situacion"
          [value]="p().situacionFamiliar"
          (valueChange)="set('situacionFamiliar', $event)"
          help="La que indicaste a tu empresa (modelo 145). Si no lo sabes, deja «Otras situaciones»."
        />
        <ca-select label="Discapacidad" [options]="discapacidad" [value]="p().discapacidad" (valueChange)="set('discapacidad', $event)" />
        <ca-checkbox
          label="He aceptado un empleo que me obliga a cambiar de residencia"
          [value]="p().movilidadGeografica"
          (valueChange)="set('movilidadGeografica', $event)"
        />
        <details [open]="(resultadoOk()?.flexible?.total ?? 0) > 0">
          <summary>Retribución flexible: comida, transporte, seguro médico…</summary>
          <p class="ca-muted">Parte de tu bruto que la empresa paga en especie. Escribe solo lo que tengas.</p>
          <ca-flexible [valor]="p().flexible" (valorChange)="set('flexible', $event)" />
        </details>
      </ng-container>
      <ng-container caResultado>
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (!listo()) {
          <ca-espera><p>Escribe tu salario bruto anual y aquí verás cuánto te llega cada mes.</p></ca-espera>
        } @else if (resultado(); as r) {
          @if ('ok' in r) {
            <ca-result-hero
              [value]="eur(r.ok.netoPagaOrdinaria)"
              [label]="(r.ok.flexible.total > 0 ? 'netos al mes en dinero, en ' : 'netos al mes, en ') + p().pagas + ' pagas'"
              [note]="
                (r.ok.netoPagaExtra !== null ? 'Cada paga extra: ' + eur(r.ok.netoPagaExtra) + '. ' : '') +
                (r.ok.flexible.total > 0 ? 'Al año en dinero: ' + eur(r.ok.netoDinerarioAnual) + '.' : 'Al año: ' + eur(r.ok.netoAnual) + '.')
              "
              kind="simulacion"
            />
            <p style="margin:0">
              De cada 100 € brutos te llegan <strong>{{ num((r.ok.netoAnual / r.ok.brutoAnual) * 100) }} €</strong>. Retención de IRPF:
              {{ pct(r.ok.retencion.tipo) }}.
            </p>
            @if (r.ok.flexible.total > 0) {
              <p style="margin:0">
                Con retribución flexible: {{ resumenFlexible(r.ok.flexible) }}. En dinero cobras {{ eur(r.ok.netoDinerarioAnual) }} al año; con lo que recibes
                en especie, {{ eur(r.ok.netoAnual) }}.
              </p>
              @if (r.ok.flexible.superaTope) {
                <ca-notice kind="aviso"
                  ><p>
                    Lo que cobras en especie pasa del {{ topeEspecie }} % de tu salario, el máximo que permite el Estatuto de los Trabajadores (art. 26.1).
                  </p></ca-notice
                >
              }
            }
          } @else {
            <ca-espera
              ><p>{{ r.error }}</p></ca-espera
            >
          }
        }
      </ng-container>
      <div caDetalle>
        @if (listo() && resultado(); as r) {
          @if ('ok' in r) {
            <ca-bar-chart title="Reparto del salario bruto anual" unit="Euros al año" [digits]="0" [items]="reparto()" />
            <div class="ca-scroll">
              <table class="ca-table">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th class="num">Tipo</th>
                    <th class="num">Al año</th>
                    <th class="num">Al mes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Salario bruto</td>
                    <td></td>
                    <td class="num">{{ eur(r.ok.brutoAnual) }}</td>
                    <td class="num">{{ eur(r.ok.brutoAnual / 12) }}</td>
                  </tr>
                  @for (c of r.ok.desglose; track c.concepto) {
                    <tr>
                      <td>− {{ c.concepto }}</td>
                      <td class="num">{{ c.tipo !== undefined ? pct(c.tipo, 2) : '' }}</td>
                      <td class="num">{{ eur(c.anual) }}</td>
                      <td class="num">{{ eur(c.anual / 12) }}</td>
                    </tr>
                  }
                  @if (r.ok.flexible.total > 0) {
                    <tr>
                      <td>− Cobrado en especie (retribución flexible)</td>
                      <td></td>
                      <td class="num">{{ eur(r.ok.flexible.total) }}</td>
                      <td class="num">{{ eur(r.ok.flexible.total / 12) }}</td>
                    </tr>
                    <tr>
                      <th scope="row" colspan="2">Neto en dinero</th>
                      <th class="num">{{ eur(r.ok.netoDinerarioAnual) }}</th>
                      <th class="num">{{ eur(r.ok.netoDinerarioAnual / 12) }}</th>
                    </tr>
                  }
                  <tr>
                    <th scope="row" colspan="2">{{ r.ok.flexible.total > 0 ? 'Neto total (dinero y especie)' : 'Salario neto' }}</th>
                    <th class="num">{{ eur(r.ok.netoAnual) }}</th>
                    <th class="num">{{ eur(r.ok.netoMensualMedio) }}</th>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="ca-muted">
              Base de cotización mensual: {{ eur(r.ok.baseCotizacionMensual) }} (pagas extra prorrateadas). Mínimo personal y familiar:
              {{ eur(r.ok.retencion.minimoPersonalFamiliar) }}.
            </p>
            @if (salarioReal(); as s) {
              <h2>Con el mismo sueldo real en {{ anioComparacion }}</h2>
              <p>
                Tu sueldo equivale a {{ eur(s.brutoAntes) }} brutos de {{ anioComparacion }}: los precios han subido un {{ pct((s.factor - 1) * 100, 1) }} hasta
                {{ s.hasta }}. Cotizaciones y retención de IRPF se llevaban el {{ pct(s.descuentosAntes, 1) }} de ese sueldo con las reglas de
                {{ anioComparacion }}, y hoy el {{ pct(s.descuentosAhora, 1) }}. En euros de hoy, te llegan
                <strong>{{ eur(abs(s.diferenciaNeto)) }} {{ s.diferenciaNeto < 0 ? 'menos' : 'más' }} al año</strong> que entonces.
              </p>
              <div class="ca-scroll">
                <table class="ca-table">
                  <caption class="ca-sr">
                    El mismo sueldo real con las reglas de
                    {{
                      anioComparacion
                    }}
                    y con las de
                    {{
                      ejercicio
                    }}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Concepto</th>
                      <th scope="col" class="num">Reglas de {{ anioComparacion }}</th>
                      <th scope="col" class="num">Reglas de {{ ejercicio }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Salario bruto (euros de cada año)</td>
                      <td class="num">{{ eur(s.brutoAntes) }}</td>
                      <td class="num">{{ eur(r.ok.brutoAnual) }}</td>
                    </tr>
                    <tr>
                      <td>Cotizaciones</td>
                      <td class="num">{{ pct((s.antes.cotizacionAnual / s.antes.brutoAnual) * 100) }}</td>
                      <td class="num">{{ pct((r.ok.cotizacionAnual / r.ok.brutoAnual) * 100) }}</td>
                    </tr>
                    <tr>
                      <td>Retención de IRPF</td>
                      <td class="num">{{ pct(s.antes.retencion.tipo) }}</td>
                      <td class="num">{{ pct(r.ok.retencion.tipo) }}</td>
                    </tr>
                    <tr>
                      <td>Salario neto al año, en euros de hoy</td>
                      <td class="num">{{ eur(s.netoAntesHoy) }}</td>
                      <td class="num">{{ eur(r.ok.netoAnual) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p class="ca-muted">
                Misma edad y misma familia en los dos años. La inflación (IPCA de Eurostat) llega hasta {{ s.hasta }} y las reglas actuales son de
                {{ ejercicio }}. {{ anioComparacion }} es el único año anterior con las cifras de IRPF y cotización comprobadas en el BOE. Más salarios en
                <a href="../observatorio-espana/#/analisis/irpf-salario-real">IRPF a igual salario real</a>.
              </p>
            } @else if (r.ok.flexible.total > 0) {
              <p class="ca-muted">La comparación con {{ anioComparacion }} no incluye la retribución flexible: sus límites de ese año no están comprobados.</p>
            }
          }
        }
        <p class="ca-muted">
          Cotizaciones y retención de IRPF con el algoritmo oficial de la Agencia Tributaria. No incluye horas extra, pluses ni regularizaciones. La retribución
          flexible cotiza como el resto del sueldo (salvo la formación exigida por el puesto) y no tributa en IRPF hasta sus límites; la diferencia frente a
          cobrarlo todo en dinero es solo de IRPF.
        </p>
        <ca-sources [sources]="fuentes()" updated="2026-12-07" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [IRPF_RETENCIONES, COTIZACION_GENERAL, RETRIBUCION_FLEXIBLE];
  protected readonly p = signal<Persona>({ ...PERSONA_INICIAL, brutoAnual: 0 });
  protected readonly listo = computed(() => this.p().brutoAnual > 0);
  protected readonly resultado = computed(() => calcular(this.p()));
  protected readonly pagas = PAGAS;
  protected readonly duracion = DURACION;
  protected readonly situacion = SITUACION;
  protected readonly discapacidad = DISCAPACIDAD;
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar dos salarios', href: '#/comparar' },
    { texto: '¿Te han subido el sueldo de verdad?', href: '../mi-poder-adquisitivo/' },
    { texto: '¿Te corresponde alguna ayuda?', href: '../ayudas-a-mi-alcance/' },
  ];
  protected readonly reparto = computed(() => {
    const r = this.resultado();
    if (!('ok' in r)) return [];
    return [
      ...(r.ok.flexible.total > 0
        ? [
            { label: 'Neto en dinero', value: r.ok.netoDinerarioAnual },
            { label: 'En especie', value: r.ok.flexible.total },
          ]
        : [{ label: 'Salario neto', value: r.ok.netoAnual }]),
      { label: 'Cotizaciones', value: r.ok.cotizacionAnual },
      { label: 'Retención de IRPF', value: r.ok.retencion.importe },
    ];
  });
  private readonly datos = resource({
    params: () => (this.listo() ? true : undefined),
    loader: () => fetchDataset<Historico>('historico', dataBaseUrl()),
  });
  private readonly ipca = computed(() => this.datos.value()?.series.find((s) => s.id === 'inflacion-armonizada'));
  protected readonly salarioReal = computed(() => {
    const r = this.resultadoOk();
    const s = this.ipca();
    return r && s ? igualSalarioReal(this.p(), r, serieComoMapa(s)) : null;
  });
  protected readonly anioComparacion = ANIO_COMPARACION;
  protected readonly ejercicio = EJERCICIO;
  private readonly fuentesLey = [IRPF_RETENCIONES.fuente, COTIZACION_GENERAL.fuente, RETRIBUCION_FLEXIBLE.fuente].map(referenciaFuente);
  protected readonly fuentes = computed(() => {
    const s = this.ipca();
    if (!this.salarioReal() || !s) return this.fuentesLey;
    return [
      ...this.fuentesLey,
      referenciaFuente(parametrosRetencion(ANIO_COMPARACION).fuente),
      referenciaFuente(parametrosCotizacion(ANIO_COMPARACION).fuente),
      { label: 'Eurostat · ' + s.name, url: s.sourceUrl },
    ];
  });
  protected readonly resultadoOk = computed(() => {
    const r = this.resultado();
    return 'ok' in r ? r.ok : null;
  });
  protected readonly resumenFlexible = resumenFlexible;
  protected readonly topeEspecie = RETRIBUCION_FLEXIBLE.especieMaximoPct;
  protected set<K extends keyof Persona>(k: K, v: Persona[K]): void {
    this.p.update((p) => ({ ...p, [k]: k === 'hijos' || k === 'hijosMenores3' ? Math.round(v as number) : v }));
  }
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number, d = 2) => formatPct(v, d);
  protected num = (v: number) => formatNumber(v, 0);
  protected abs = Math.abs;
}
