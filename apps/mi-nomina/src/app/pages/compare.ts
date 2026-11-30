import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaEspera, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { calcular } from './home';
import { DISCAPACIDAD, PAGAS, Persona, PERSONA_INICIAL, SITUACION } from './person';

/** ¿Cuánto de una subida o de una oferta llega al bolsillo? La misma persona con dos salarios brutos. */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto de una subida me llega al bolsillo?"
      intro="Escribe tu salario bruto actual y el nuevo (una subida o una oferta)."
      afinar="Afinar: pagas, hijos, situación familiar…"
      [detalle]="''"
      [nota]="listo() ? 'Estimación con los parámetros de 2026.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Salario bruto actual, al año" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 24000" [(value)]="brutoA" />
        <ca-number label="Salario bruto nuevo, al año" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 26000" [(value)]="brutoB" />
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
            Al mes, en {{ p().pagas }} pagas: <strong>{{ eur(c.mesA) }}</strong> ahora y <strong>{{ eur(c.mesB) }}</strong> con el nuevo.
          </p>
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
  protected readonly p = signal<Persona>(PERSONA_INICIAL);
  protected readonly listo = computed(() => this.brutoA() > 0 && this.brutoB() > 0);
  protected readonly pagas = PAGAS;
  protected readonly situacion = SITUACION;
  protected readonly discapacidad = DISCAPACIDAD;
  protected readonly siguiente: Paso[] = [{ texto: '¿Te han subido el sueldo de verdad?', href: '../mi-poder-adquisitivo/' }];
  protected readonly c = computed(() => {
    const ra = calcular({ ...this.p(), brutoAnual: this.brutoA() });
    const rb = calcular({ ...this.p(), brutoAnual: this.brutoB() });
    if (!('ok' in ra) || !('ok' in rb)) return null;
    const bruta = rb.ok.brutoAnual - ra.ok.brutoAnual;
    const neta = rb.ok.netoAnual - ra.ok.netoAnual;
    return { bruta, neta, porcentaje: bruta === 0 ? null : (neta / bruta) * 100, mesA: ra.ok.netoPagaOrdinaria, mesB: rb.ok.netoPagaOrdinaria };
  });
  protected set<K extends keyof Persona>(k: K, v: Persona[K]): void {
    this.p.update((p) => ({ ...p, [k]: k === 'hijos' ? Math.round(v as number) : v }));
  }
  protected eur = (v: number) => formatEur(v);
  protected num = (v: number) => formatNumber(v, 0);
}
