import { ChangeDetectionStrategy, Component, computed, linkedSignal, resource, signal } from '@angular/core';
import { amortizarHipoteca } from '@ca/calculators';
import { dataBaseUrl, fetchDataset, Historico } from '@ca/data-access';
import { CaEspera, CaNumber, CaResultHero, CaTool } from '@ca/ui';
import { formatEur } from '@ca/utilities';
import { aCondiciones, CaCondiciones, CaEuribor, faltaDiferencial, TIPO_INICIAL, TipoHipoteca } from './condiciones';

/** Dos ofertas por el mismo importe, cada una fija, variable o mixta: cuota y total de intereses de cada una. */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaResultHero, CaNumber, CaCondiciones, CaEuribor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué oferta de hipoteca me sale mejor?"
      intro="Escribe el importe y, de cada banco, el tipo de interés y el plazo."
      [detalle]="''"
      [nota]="listo() ? nota() : ''"
    >
      <ng-container caCampos>
        <ca-number label="Importe del préstamo" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 150000" [(value)]="capital" />
        <fieldset class="ca-par">
          <legend>Oferta A</legend>
          <ca-condiciones [(valor)]="tipoA" />
          <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="aniosA" />
        </fieldset>
        <fieldset class="ca-par">
          <legend>Oferta B</legend>
          <ca-condiciones [(valor)]="tipoB" />
          <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="aniosB" />
        </fieldset>
        @if (hayVariable()) {
          <ca-euribor [(valor)]="euribor" [ultimo]="ultimoEuribor()" />
        }
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera>
            <p>
              {{
                capital() > 0
                  ? 'Escribe el diferencial de las ofertas variables o mixtas y aquí verás la cuota y los intereses de cada una.'
                  : 'Escribe el importe y aquí verás la cuota y los intereses de cada oferta.'
              }}
            </p>
          </ca-espera>
        } @else {
          @let a = r()[0];
          @let b = r()[1];
          @let mejor = a.totalIntereses <= b.totalIntereses ? 'A' : 'B';
          <ca-result-hero
            [value]="eur(diffIntereses())"
            [label]="'menos de intereses con la oferta ' + mejor"
            [note]="'Cuota inicial: ' + eur(a.cuota) + ' con A y ' + eur(b.cuota) + ' con B.'"
            kind="calculo"
          />
          <p style="margin:0">
            Intereses en total: {{ eur(a.totalIntereses) }} con A y {{ eur(b.totalIntereses) }} con B.
            @for (x of revisiones(); track x.oferta) {
              Con la {{ x.oferta }}, desde el mes {{ x.mes }} la cuota pasa a {{ eur(x.cuota) }}.
            }
            Un plazo más largo baja la cuota, pero suele subir los intereses.
          </p>
        }
      </ng-container>
    </ca-tool>
  `,
})
export class ComparePage {
  protected readonly capital = signal(0);
  protected readonly tipoA = signal<TipoHipoteca>(TIPO_INICIAL);
  protected readonly aniosA = signal(25);
  protected readonly tipoB = signal<TipoHipoteca>({ ...TIPO_INICIAL, tipo: 2.8 });
  protected readonly aniosB = signal(30);
  /** Euríbor a 12 meses de la capa de datos (data/tipos-interes.json), común a las dos ofertas. */
  private readonly datos = resource({ loader: () => fetchDataset<Historico>('tipos-interes', dataBaseUrl()) });
  protected readonly ultimoEuribor = computed(() => {
    const s = this.datos.value()?.series[0];
    const mes = s?.labels.at(-1);
    const valor = s?.values.at(-1);
    return mes && typeof valor === 'number' ? { mes, valor } : null;
  });
  protected readonly euribor = linkedSignal(() => this.ultimoEuribor()?.valor ?? 0);
  protected readonly hayVariable = computed(() => this.tipoA().modalidad !== 'fija' || this.tipoB().modalidad !== 'fija');
  protected readonly listo = computed(() => this.capital() > 0 && !faltaDiferencial(this.tipoA()) && !faltaDiferencial(this.tipoB()));
  protected readonly nota = computed(() =>
    this.hayVariable()
      ? 'Con el mismo Euríbor hasta el final para las dos: es un escenario. Revisa también comisiones, seguros y vinculaciones.'
      : 'Solo cuota e intereses: revisa también comisiones, seguros y vinculaciones.',
  );
  protected readonly r = computed(() =>
    [[this.tipoA(), this.aniosA()] as const, [this.tipoB(), this.aniosB()] as const].map(([tipo, anios]) =>
      amortizarHipoteca(this.capital(), aCondiciones(tipo, this.euribor(), Math.round(anios * 12))),
    ),
  );
  /** Cambio de cuota al pasar a Euríbor + diferencial, en las ofertas variables o mixtas. */
  protected readonly revisiones = computed(() =>
    this.r().flatMap((x, i) => (x.revisiones[0] ? [{ oferta: i === 0 ? 'A' : 'B', mes: x.revisiones[0].mes, cuota: x.revisiones[0].cuota }] : [])),
  );
  protected readonly diffIntereses = computed(() => Math.abs(this.r()[0].totalIntereses - this.r()[1].totalIntereses));
  protected eur = (v: number) => formatEur(v);
}
