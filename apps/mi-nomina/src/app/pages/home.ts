import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularNomina, COTIZACION_GENERAL_2026, IRPF_RETENCIONES_2026, referenciaFuente, ResultadoNomina } from '@ca/calculators';
import { CaBarChart, CaNotice, CaPageHeader, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';
import { aEntrada, Persona, PERSONA_INICIAL } from './person';
import { PersonForm } from './person-form';

export function calcular(p: Persona): { ok: ResultadoNomina } | { error: string } {
  try {
    return { ok: calcularNomina(aEntrada(p)) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'No se pudo calcular' };
  }
}

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaStat, CaSources, CaBarChart, PersonForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Ejercicio 2026"
      title="¿Cuánto voy a cobrar al mes?"
      intro="Introduce tu salario bruto y tu situación. Calculamos las cotizaciones y la retención de IRPF con los parámetros oficiales de 2026."
    />
    <ca-notice kind="estimacion">
      <p>
        <strong>Es una estimación.</strong> La retención es un pago a cuenta del IRPF, no el impuesto final: la declaración de la renta puede salir a pagar o a
        devolver. Las cotizaciones de 2026 están pendientes de recomprobar en el BOE.
      </p>
    </ca-notice>
    <div class="ca-split ca-result-first">
      <section class="ca-card" aria-label="Tus datos"><ca-person-form [(p)]="persona" /></section>
      <section aria-live="polite">
        @if (resultado(); as r) {
          @if ('ok' in r) {
            <div class="ca-grid">
              <ca-stat label="Neto por paga ordinaria" [value]="eur(r.ok.netoPagaOrdinaria)" kind="simulacion" />
              @if (r.ok.netoPagaExtra !== null) {
                <ca-stat label="Neto de cada paga extra" [value]="eur(r.ok.netoPagaExtra)" kind="simulacion" />
              }
              <ca-stat label="Neto anual" [value]="eur(r.ok.netoAnual)" [note]="'Media mensual: ' + eur(r.ok.netoMensualMedio)" kind="simulacion" />
              <ca-stat
                label="Tipo de retención de IRPF"
                [value]="pct(r.ok.retencion.tipo)"
                [note]="r.ok.retencion.exento ? 'Por debajo del límite que obliga a retener' : ''"
                kind="calculo"
              />
            </div>
            <h2>¿A dónde va tu salario bruto?</h2>
            <ca-bar-chart title="Reparto del salario bruto anual" unit="Euros al año" [digits]="0" [items]="reparto()" />
            <h2>Desglose</h2>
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
                    <th>Salario neto</th>
                    <th></th>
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
          } @else {
            <ca-notice kind="aviso"
              ><p>{{ r.error }}</p></ca-notice
            >
          }
        }
      </section>
    </div>
    <h2>Qué no incluye</h2>
    <p class="ca-muted">
      Horas extra, pluses variables, retribución en especie, regularizaciones, pensión compensatoria, anualidades por alimentos ni cuotas sindicales. Las
      comunidades autónomas no influyen en la retención, pero sí en el impuesto final.
    </p>
    <ca-sources [sources]="fuentes" updated="2026-11-27" />
  `,
})
export class HomePage {
  protected readonly persona = signal<Persona>(PERSONA_INICIAL);
  protected readonly resultado = computed(() => calcular(this.persona()));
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
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number, d = 2) => formatPct(v, d);
}
