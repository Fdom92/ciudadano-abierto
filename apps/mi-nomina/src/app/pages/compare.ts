import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';
import { calcular } from './home';
import { Persona, PERSONA_INICIAL } from './person';
import { PersonForm } from './person-form';

@Component({
  selector: 'ca-compare',
  imports: [CaPageHeader, CaNotice, CaStat, PersonForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Ejercicio 2026" title="Comparar dos salarios" intro="¿Cuánto de una subida o de una oferta llega a tu bolsillo?" />
    <ca-notice kind="estimacion"><p>Estimación con los parámetros de 2026. La retención no es el impuesto final.</p></ca-notice>
    @if (comparacion(); as c) {
      <div class="ca-grid" aria-live="polite">
        <ca-stat label="Diferencia bruta anual" [value]="eur(c.bruta)" />
        <ca-stat label="Diferencia neta anual" [value]="eur(c.neta)" kind="simulacion" />
        <ca-stat label="Parte de la diferencia que llega al neto" [value]="c.porcentaje === null ? '—' : pct(c.porcentaje)" kind="calculo" />
      </div>
    } @else {
      <ca-notice kind="aviso"><p>Revisa los datos: alguna de las dos situaciones no es válida.</p></ca-notice>
    }
    <div class="ca-split" style="grid-template-columns:1fr 1fr">
      <section class="ca-card">
        <h2 style="margin-top:0">Salario A</h2>
        <ca-person-form [(p)]="a" />
        @if (neto(a()); as n) {
          <p>
            <strong>Neto anual: {{ n }}</strong>
          </p>
        }
      </section>
      <section class="ca-card">
        <h2 style="margin-top:0">Salario B</h2>
        <ca-person-form [(p)]="b" />
        @if (neto(b()); as n) {
          <p>
            <strong>Neto anual: {{ n }}</strong>
          </p>
        }
      </section>
    </div>
  `,
})
export class ComparePage {
  protected readonly a = signal<Persona>(PERSONA_INICIAL);
  protected readonly b = signal<Persona>({ ...PERSONA_INICIAL, brutoAnual: 33000 });
  protected readonly comparacion = computed(() => {
    const ra = calcular(this.a());
    const rb = calcular(this.b());
    if (!('ok' in ra) || !('ok' in rb)) return null;
    const bruta = rb.ok.brutoAnual - ra.ok.brutoAnual;
    const neta = rb.ok.netoAnual - ra.ok.netoAnual;
    return { bruta, neta, porcentaje: bruta === 0 ? null : (neta / bruta) * 100 };
  });
  protected neto(p: Persona): string | null {
    const r = calcular(p);
    return 'ok' in r ? formatEur(r.ok.netoAnual) : null;
  }
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number) => formatPct(v);
}
