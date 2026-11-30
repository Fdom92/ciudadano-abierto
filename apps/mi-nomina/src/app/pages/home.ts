import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularNomina, COTIZACION_GENERAL_2026, IRPF_RETENCIONES_2026, referenciaFuente, ResultadoNomina } from '@ca/calculators';
import { CaBarChart, CaCheckbox, CaEspera, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';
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
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaSources, CaBarChart, CaNumber, CaSelect, CaCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto voy a cobrar al mes?"
      intro="Escribe tu salario bruto anual (lo dice tu contrato) y verás tu sueldo neto de 2026."
      afinar="Afinar el cálculo: hijos, edad, contrato, discapacidad…"
      detalle="Desglose, cómo lo calculamos y fuentes"
      [nota]="listo() ? 'Es una estimación: la retención es un adelanto del IRPF; la declaración de la renta puede salir a pagar o a devolver.' : ''"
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
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe tu salario bruto anual y aquí verás cuánto te llega cada mes.</p></ca-espera>
        } @else if (resultado(); as r) {
          @if ('ok' in r) {
            <ca-result-hero
              [value]="eur(r.ok.netoPagaOrdinaria)"
              [label]="p().pagas === 14 ? 'netos al mes, en 14 pagas' : 'netos al mes, en 12 pagas'"
              [note]="
                r.ok.netoPagaExtra !== null
                  ? 'Cada paga extra: ' + eur(r.ok.netoPagaExtra) + '. Al año: ' + eur(r.ok.netoAnual) + '.'
                  : 'Al año: ' + eur(r.ok.netoAnual) + '.'
              "
              kind="simulacion"
            />
            <p style="margin:0">
              De cada 100 € brutos te llegan <strong>{{ num((r.ok.netoAnual / r.ok.brutoAnual) * 100) }} €</strong>. El resto son cotizaciones a la Seguridad
              Social y la retención de IRPF ({{ pct(r.ok.retencion.tipo) }}).
            </p>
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
                  <tr>
                    <th scope="row" colspan="2">Salario neto</th>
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
          }
        }
        <p>
          Calculamos las cotizaciones del trabajador y la retención de IRPF con el algoritmo oficial de la Agencia Tributaria para 2026. No incluye horas extra,
          pluses variables, retribución en especie, regularizaciones, pensión compensatoria, anualidades por alimentos ni cuotas sindicales. Tu comunidad
          autónoma no cambia la retención, pero sí el impuesto final.
        </p>
        <ca-sources [sources]="fuentes" updated="2026-11-27" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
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
      { label: 'Salario neto', value: r.ok.netoAnual },
      { label: 'Cotizaciones', value: r.ok.cotizacionAnual },
      { label: 'Retención de IRPF', value: r.ok.retencion.importe },
    ];
  });
  protected readonly fuentes = [IRPF_RETENCIONES_2026.fuente, COTIZACION_GENERAL_2026.fuente].map(referenciaFuente);
  protected set<K extends keyof Persona>(k: K, v: Persona[K]): void {
    this.p.update((p) => ({ ...p, [k]: k === 'hijos' || k === 'hijosMenores3' ? Math.round(v as number) : v }));
  }
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number, d = 2) => formatPct(v, d);
  protected num = (v: number) => formatNumber(v, 0);
}
