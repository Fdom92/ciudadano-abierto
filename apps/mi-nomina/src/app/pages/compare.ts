import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RetribucionFlexible } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { CaFlexible, resumenFlexible } from './flexible';
import { calcular } from './home';
import { DISCAPACIDAD, PAGAS, Persona, PERSONA_INICIAL, SITUACION } from './person';

/** ¿Cuánto de una subida o de una oferta llega al bolsillo? La misma persona con dos salarios brutos. */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaSelect, CaFlexible],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto de una subida me llega al bolsillo?"
      intro="Escribe tu salario bruto actual y el nuevo (una subida o una oferta), con su retribución flexible si la tienen."
      afinar="Afinar: pagas, hijos, situación familiar…"
      [detalle]="''"
      [nota]="listo() ? 'Estimación con los parámetros vigentes de retenciones y cotización.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Salario bruto actual, al año" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 24000" [(value)]="brutoA" />
        <details [open]="tieneFlexible(flexA())">
          <summary>Retribución flexible del salario actual</summary>
          <ca-flexible [(valor)]="flexA" />
        </details>
        <ca-number label="Salario bruto nuevo, al año" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 26000" [(value)]="brutoB" />
        <details [open]="tieneFlexible(flexB())">
          <summary>Retribución flexible del salario nuevo</summary>
          <ca-flexible [(valor)]="flexB" />
        </details>
      </ng-container>
      <ng-container caAfinar>
        <ca-select label="Número de pagas" [options]="pagas" [value]="p().pagas" (valueChange)="set('pagas', $event)" />
        <ca-number label="Hijos menores de 25 años" [min]="0" [max]="16" [value]="p().hijos" (valueChange)="set('hijos', $event)" />
        <ca-number label="Año de nacimiento" [min]="1906" [max]="2026" [value]="p().anioNacimiento" (valueChange)="set('anioNacimiento', $event)" />
        <ca-select label="Situación familiar" [options]="situacion" [value]="p().situacionFamiliar" (valueChange)="set('situacionFamiliar', $event)" />
        <ca-select label="Discapacidad" [options]="discapacidad" [value]="p().discapacidad" (valueChange)="set('discapacidad', $event)" />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe los dos salarios y aquí verás cuánto de la diferencia te llega neto.</p></ca-espera>
        } @else if (c(); as c) {
          <ca-result-hero
            [value]="(c.neta >= 0 ? '+' : '') + eur(c.neta)"
            label="netos al año con el salario nuevo"
            [note]="
              'De ' +
              eur(c.bruta) +
              ' brutos de diferencia te llegan ' +
              eur(c.neta) +
              (c.porcentaje === null ? '.' : ' (' + num(c.porcentaje) + ' de cada 100 €).')
            "
            kind="simulacion"
          />
          <p style="margin:0">
            Al mes, en {{ p().pagas }} pagas: <strong>{{ eur(c.mesA) }}</strong> ahora y <strong>{{ eur(c.mesB) }}</strong> con el nuevo{{
              c.hayFlexible ? ', en dinero' : ''
            }}.
          </p>
          @if (c.hayFlexible) {
            @if (c.flexA) {
              <p class="ca-muted" style="margin:0">Actual: {{ c.flexA }}.</p>
            }
            @if (c.flexB) {
              <p class="ca-muted" style="margin:0">Nuevo: {{ c.flexB }}.</p>
            }
            <p class="ca-muted" style="margin:0">
              La diferencia cuenta lo que recibes en especie como parte del neto: solo te compensa si lo usarías igualmente (comida, transporte, seguro…).
            </p>
          }
        } @else {
          <ca-espera><p>Revisa los datos: alguno de los dos salarios no se puede calcular.</p></ca-espera>
        }
      </ng-container>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class ComparePage {
  protected readonly brutoA = signal(0);
  protected readonly brutoB = signal(0);
  protected readonly flexA = signal<RetribucionFlexible>({});
  protected readonly flexB = signal<RetribucionFlexible>({});
  protected readonly p = signal<Persona>(PERSONA_INICIAL);
  protected readonly listo = computed(() => this.brutoA() > 0 && this.brutoB() > 0);
  protected readonly pagas = PAGAS;
  protected readonly situacion = SITUACION;
  protected readonly discapacidad = DISCAPACIDAD;
  protected readonly siguiente: Paso[] = [{ texto: '¿Te han subido el sueldo de verdad?', href: '../mi-poder-adquisitivo/' }];
  protected readonly c = computed(() => {
    const ra = calcular({ ...this.p(), brutoAnual: this.brutoA(), flexible: this.flexA() });
    const rb = calcular({ ...this.p(), brutoAnual: this.brutoB(), flexible: this.flexB() });
    if (!('ok' in ra) || !('ok' in rb)) return null;
    const bruta = rb.ok.brutoAnual - ra.ok.brutoAnual;
    // Neto total: dinero más lo recibido en especie.
    const neta = rb.ok.netoAnual - ra.ok.netoAnual;
    return {
      bruta,
      neta,
      porcentaje: bruta === 0 ? null : (neta / bruta) * 100,
      mesA: ra.ok.netoPagaOrdinaria,
      mesB: rb.ok.netoPagaOrdinaria,
      hayFlexible: ra.ok.flexible.total > 0 || rb.ok.flexible.total > 0,
      flexA: resumenFlexible(ra.ok.flexible),
      flexB: resumenFlexible(rb.ok.flexible),
    };
  });
  protected set<K extends keyof Persona>(k: K, v: Persona[K]): void {
    this.p.update((p) => ({ ...p, [k]: k === 'hijos' ? Math.round(v as number) : v }));
  }
  protected tieneFlexible = (f: RetribucionFlexible) => Object.values(f).some((v) => (v ?? 0) > 0);
  protected eur = (v: number) => formatEur(v);
  protected num = (v: number) => formatNumber(v, 0);
}
