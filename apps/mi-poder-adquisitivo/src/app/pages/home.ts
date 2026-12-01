import { ChangeDetectionStrategy, Component, computed, resource, signal } from '@angular/core';
import { aniosDisponibles, poderAdquisitivo } from '@ca/calculators';
import { dataBaseUrl, fetchDataset, Historico, serieComoMapa } from '@ca/data-access';
import { CaEspera, CaNotice, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNotice, CaNumber, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (datos.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos de inflación. Comprueba la conexión y recarga la página.</p></ca-notice>
    }
    <ca-tool
      titulo="¿Cuánto vale hoy mi dinero de entonces?"
      intro="Compara un importe o tu sueldo entre dos años con la inflación oficial."
      detalle="Cómo se calcula y fuentes"
      [nota]="r() ? 'Inflación media de toda la cesta: la tuya depende de en qué gastas.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Importe o sueldo de entonces" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 1500" [(value)]="importe" />
        <div class="ca-grid" style="margin:0;grid-template-columns:1fr 1fr">
          <ca-number label="Año de entonces" [min]="primerAnio()" [max]="ultimoAnio()" [(value)]="desde" />
          <ca-number label="Año de ahora" [min]="primerAnio()" [max]="ultimoAnio()" [(value)]="hasta" />
        </div>
        <ca-number
          label="Lo que cobras ahora (opcional)"
          unit="€"
          [min]="0"
          [vacio]="true"
          [(value)]="importeFinal"
          help="Para saber si te han subido el sueldo de verdad."
        />
      </ng-container>
      <ng-container caResultado>
        @if (!serie()) {
          <p role="status">Cargando la serie de inflación…</p>
        } @else if (importe() <= 0) {
          <ca-espera><p>Escribe un importe o lo que cobrabas y el año, y aquí verás cuánto vale hoy.</p></ca-espera>
        } @else if (r(); as x) {
          @if (x.variacionReal !== null) {
            <ca-result-hero
              [value]="pct(x.variacionReal)"
              [label]="x.variacionReal < 0 ? 'de poder de compra perdido' : 'de poder de compra ganado'"
              [note]="'Para no perder, tu sueldo tendría que ser ' + eur(x.equivalente) + ' (subida del ' + pct(x.subidaNecesaria) + ').'"
              kind="calculo"
            />
          } @else {
            <ca-result-hero
              [value]="eur(x.equivalente)"
              [label]="'en ' + hasta() + ' equivalen a ' + eur(importe()) + ' de ' + desde()"
              [note]="'Los precios han subido un ' + pct(x.inflacionAcumulada) + '.'"
              kind="calculo"
            />
          }
        } @else {
          <ca-espera><p>Falta algún año de la serie en ese intervalo. No rellenamos datos que no existen.</p></ca-espera>
        }
      </ng-container>
      <div caDetalle>
        <p class="ca-muted">
          Se encadenan las tasas medias anuales de inflación de cada año del intervalo: compara precios medios del año, no de un mes concreto. Datos de
          {{ primerAnio() }} a {{ ultimoAnio() }}. Eurostat publica esas tasas con un decimal y el redondeo se acumula: si divides directamente sus índices
          puede salir alguna centésima distinta (de 2015 a 2025, 26,65 % con el índice frente a 26,69 % aquí).
        </p>
        @if (serie(); as s) {
          <p class="ca-muted">{{ s.note }}</p>
          <ca-sources [sources]="[{ label: s.sourceLabel + ' · ' + s.name, url: s.sourceUrl }]" [updated]="s.updated" updatedLabel="Actualizado" />
        }
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly datos = resource({ loader: () => fetchDataset<Historico>('historico', dataBaseUrl()) });
  protected readonly serie = computed(() => this.datos.value()?.series.find((s) => s.id === 'inflacion-armonizada'));
  private readonly tasas = computed(() => {
    const s = this.serie();
    return s ? serieComoMapa(s) : {};
  });
  protected readonly primerAnio = computed(() => aniosDisponibles(this.tasas())[0] ?? 2000);
  protected readonly ultimoAnio = computed(() => aniosDisponibles(this.tasas()).at(-1) ?? 2025);
  protected readonly importe = signal(0);
  protected readonly siguiente: Paso[] = [
    { texto: '¿Cuánto cobro neto al mes?', href: '../mi-nomina/' },
    { texto: 'Precios y salarios en España', href: '../observatorio-espana/#/bolsillo' },
  ];
  protected readonly desde = signal(2015);
  protected readonly hasta = signal(2025);
  protected readonly importeFinal = signal(0);
  protected readonly r = computed(() =>
    poderAdquisitivo(
      this.tasas(),
      this.importe(),
      Math.round(this.desde()),
      Math.round(this.hasta()),
      this.importeFinal() > 0 ? this.importeFinal() : undefined,
    ),
  );
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number) => formatPct(v, 2);
}
