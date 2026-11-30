import { ChangeDetectionStrategy, Component, computed, resource, signal } from '@angular/core';
import { aniosDisponibles, poderAdquisitivo } from '@ca/calculators';
import { dataBaseUrl, fetchDataset, Historico, serieComoMapa } from '@ca/data-access';
import { CaNotice, CaNumber, CaPageHeader, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Inflación"
      title="¿Cuánto vale hoy mi dinero de entonces?"
      intro="Compara un importe o un salario entre dos años con la inflación oficial de España."
    />
    @if (datos.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos de inflación. Comprueba la conexión y recarga la página.</p></ca-notice>
    } @else if (serie(); as serie) {
      <div class="ca-split ca-result-first">
        <section class="ca-card ca-form" aria-label="Datos">
          <ca-number label="Importe o salario en el año inicial" unit="€" [min]="0" [(value)]="importe" />
          <ca-number
            label="Año inicial"
            [min]="primerAnio()"
            [max]="ultimoAnio()"
            [(value)]="desde"
            [help]="'Datos disponibles de ' + primerAnio() + ' a ' + ultimoAnio()"
          />
          <ca-number label="Año final" [min]="primerAnio()" [max]="ultimoAnio()" [(value)]="hasta" />
          <ca-number
            label="Importe o salario en el año final (opcional)"
            unit="€"
            [min]="0"
            [(value)]="importeFinal"
            help="Si lo indicas, calculamos si has ganado o perdido poder adquisitivo."
          />
        </section>
        <section aria-live="polite">
          @if (r(); as x) {
            <div class="ca-grid">
              <ca-stat label="Inflación acumulada" [value]="pct(x.inflacionAcumulada)" [note]="'De ' + desde() + ' a ' + hasta()" kind="calculo" />
              <ca-stat [label]="'Equivalente en ' + hasta()" [value]="eur(x.equivalente)" [note]="eur(importe()) + ' de ' + desde()" kind="calculo" />
              @if (x.variacionReal !== null) {
                <ca-stat
                  label="Variación real de tu poder adquisitivo"
                  [value]="pct(x.variacionReal)"
                  [note]="x.variacionReal < 0 ? 'Has perdido poder de compra' : 'Has ganado poder de compra'"
                  kind="calculo"
                />
              }
              <ca-stat label="Subida necesaria para no perder" [value]="pct(x.subidaNecesaria)" kind="calculo" />
            </div>
            <p class="ca-muted">
              Cálculo: se encadenan las tasas medias anuales de {{ desde() + 1 }} a {{ hasta() }}. Compara niveles medios de precios de cada año, no de un mes
              concreto.
            </p>
          } @else {
            <ca-notice kind="aviso"><p>Falta algún año de la serie en ese intervalo. No rellenamos datos que no existen.</p></ca-notice>
          }
        </section>
      </div>
      <p class="ca-muted" style="margin-top:1.2rem">{{ serie.note }} Es la inflación media de toda la cesta: tu inflación personal depende de en qué gastas.</p>
      <ca-sources [sources]="[{ label: serie.sourceLabel + ' · ' + serie.name, url: serie.sourceUrl }]" [updated]="serie.updated" updatedLabel="Actualizado" />
    } @else {
      <p role="status">Cargando la serie de inflación…</p>
    }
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
  protected readonly importe = signal(1000);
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
