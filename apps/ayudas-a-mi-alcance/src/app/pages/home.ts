import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaCheckbox, CaEspera, CaNumber, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';
import { CAPI, evaluar, FUENTES, IMV, NACIMIENTO, PARO, Situacion } from './ayudas';

const INICIAL: Situacion = {
  edad: 35,
  adultos: 1,
  menores0a2: 0,
  menores3a5: 0,
  menores6a17: 0,
  monoparental: false,
  ingresosMes: 1200,
  patrimonio: 0,
  residenciaUnAnio: true,
  nacimiento: false,
  diasCotizados7: 0,
  diasCotizadosVida: 0,
  sinEmpleo: false,
  diasCotizadosParo6: 0,
};

const ETIQUETA = { podria: 'Podría corresponderte', revisar: 'Revisa los requisitos', no: 'No parece corresponderte' } as const;
const CLASE = { podria: 'ok', revisar: 'warn', no: 'bad' } as const;

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaNumber, CaCheckbox, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué ayudas públicas podrían corresponderme?"
      intro="Responde lo básico y verás, para cuatro ayudas estatales, si podrían corresponderte y cuánto serían."
      afinar="Más preguntas: patrimonio, residencia, trabajo, un bebé…"
      detalle="Cómo lo calculamos y fuentes"
      [nota]="tocado() ? 'Orientación, no una resolución: el organismo comprueba más requisitos.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Tu edad" unit="años" [min]="16" [max]="100" [value]="s().edad" (valueChange)="set('edad', $event)" />
        <ca-number label="Adultos en casa, contándote" [min]="1" [max]="10" [value]="s().adultos" (valueChange)="set('adultos', $event)" />
        <fieldset class="ca-ayudas-menores">
          <legend>Menores en casa, por edad</legend>
          <ca-number label="0 a 2 años" [min]="0" [max]="10" [value]="s().menores0a2" (valueChange)="set('menores0a2', $event)" />
          <ca-number label="3 a 5" [min]="0" [max]="10" [value]="s().menores3a5" (valueChange)="set('menores3a5', $event)" />
          <ca-number label="6 a 17" [min]="0" [max]="10" [value]="s().menores6a17" (valueChange)="set('menores6a17', $event)" />
        </fieldset>
        <ca-number
          label="Ingresos de toda la casa al mes"
          unit="€"
          [min]="0"
          [value]="s().ingresosMes"
          (valueChange)="set('ingresosMes', $event)"
          help="Media del año pasado: salarios, pensiones, prestaciones…"
        />
      </ng-container>
      <ng-container caAfinar>
        <ca-checkbox label="Familia monoparental (un solo adulto con los menores)" [value]="s().monoparental" (valueChange)="set('monoparental', $event)" />
        <ca-checkbox
          label="Vivo en España legalmente desde hace al menos un año"
          [value]="s().residenciaUnAnio"
          (valueChange)="set('residenciaUnAnio', $event)"
        />
        <ca-number
          label="Ahorros y bienes de la casa, sin contar la vivienda"
          unit="€"
          [min]="0"
          [value]="s().patrimonio"
          (valueChange)="set('patrimonio', $event)"
          help="Cuentas, otras viviendas, acciones… menos las deudas."
        />
        <ca-checkbox label="He perdido mi empleo (despido, fin de contrato…)" [value]="s().sinEmpleo" (valueChange)="set('sinEmpleo', $event)" />
        @if (s().sinEmpleo) {
          <ca-number
            label="Días cotizados por desempleo en los últimos 6 años"
            [min]="0"
            [max]="2190"
            [value]="s().diasCotizadosParo6"
            (valueChange)="set('diasCotizadosParo6', $event)"
            help="Vienen en tu informe de vida laboral. Un año a jornada completa son 365 días."
          />
        }
        <ca-checkbox
          label="Trabajo de alta y voy a tener (o acabo de tener) un hijo, o adoptar o acoger"
          [value]="s().nacimiento"
          (valueChange)="set('nacimiento', $event)"
        />
        @if (s().nacimiento) {
          <ca-number label="Días cotizados en los últimos 7 años" [min]="0" [value]="s().diasCotizados7" (valueChange)="set('diasCotizados7', $event)" />
          <ca-number
            label="Días cotizados en toda tu vida laboral"
            [min]="0"
            [value]="s().diasCotizadosVida"
            (valueChange)="set('diasCotizadosVida', $event)"
          />
        }
      </ng-container>
      <ng-container caResultado>
        @if (!tocado()) {
          <ca-espera><p>Escribe tus datos y aquí verás qué ayudas podrían corresponderte.</p></ca-espera>
        } @else {
          <p style="margin:0">
            <strong>{{ posibles() }} de 4</strong> {{ posibles() === 1 ? 'podría corresponderte' : 'podrían corresponderte' }} con lo que has contestado.
          </p>
          @for (r of resultados(); track r.id) {
            <article class="ca-card ca-ayuda" [class.ca-ayuda-no]="r.estado === 'no'">
              <span class="ca-tag" [class]="'ca-tag ' + clase[r.estado]">{{ etiqueta[r.estado] }}</span>
              <h3>{{ r.nombre }}</h3>
              @if (r.estado !== 'no') {
                <p class="ca-ayuda-cuantia">{{ r.cuantia }}</p>
              }
              <details>
                <summary>{{ r.estado === 'no' ? 'Por qué no' : 'Por qué y cómo pedirla' }}</summary>
                <ul>
                  @for (m of r.motivos; track $index) {
                    <li>{{ m }}</li>
                  }
                </ul>
                <p>
                  <a [href]="r.fuente.url" target="_blank" rel="noopener">Requisitos completos ({{ r.organismo }})</a>
                  @if (r.solicitud && r.estado !== 'no') {
                    · <a [href]="r.solicitud" target="_blank" rel="noopener">Cómo solicitarla</a>
                  }
                </p>
              </details>
            </article>
          }
        }
      </ng-container>
      <div caDetalle>
        <ul>
          <li>
            <strong>Ingreso Mínimo Vital:</strong> la renta garantizada de {{ imv.ejercicio }} es de {{ eur(imv.individual) }} al mes para una persona sola y
            sube un {{ pct(imv.incrementoMiembro) }} por cada miembro más (hasta el {{ pct(imv.maximo) }}), con un {{ pct(imv.monoparental) }} extra en familias
            monoparentales. Te correspondería la diferencia entre esa cantidad y los ingresos de la casa, si es de al menos {{ eur(imv.margen) }}.
          </li>
          <li>
            <strong>Complemento de Ayuda para la Infancia:</strong> {{ eur(capi.menor3) }} al mes por menor de 3 años, {{ eur(capi.de3a6) }} de 3 a 5 y
            {{ eur(capi.de6a18) }} de 6 a 17, si los ingresos no llegan al {{ pct(capi.ingresos) }} de la renta garantizada del IMV y el patrimonio al
            {{ pct(capi.patrimonio) }} de su límite.
          </li>
          <li>
            <strong>Nacimiento y cuidado de menor:</strong> el {{ nacimiento.porcentajeBaseReguladora }} % de la base reguladora durante
            {{ nacimiento.semanas }} semanas ({{ nacimiento.semanasMonoparental }} en familias monoparentales), con una cotización mínima que depende de la
            edad.
          </li>
          <li>
            <strong>Paro:</strong> hacen falta {{ paro.diasCotizados6 }} días cotizados por desempleo en los últimos 6 años. Se cobra el
            {{ paro.porcentajePrimeros }} % de la base reguladora los primeros {{ paro.diasPrimerTramo }} días y el {{ paro.porcentajeResto }} % después. No
            calculamos la duración ni los topes.
          </li>
        </ul>
        <p class="ca-muted">Subsidios por desempleo, bono social y pensiones no contributivas, cuando sus requisitos estén comprobados.</p>
        <ca-sources [sources]="fuentes" updated="2026-11-30" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly s = signal<Situacion>(INICIAL);
  /** No hay resultado hasta que la persona cambia algún dato: nada de resultados de ejemplo. */
  protected readonly tocado = signal(false);
  protected readonly siguiente: Paso[] = [
    { texto: 'Cómo pedirlas por internet: Cl@ve', href: '../tramites-facil/#/clave' },
    { texto: 'Tus derechos en el trabajo y el alquiler', href: '../conoce-tus-derechos/' },
  ];
  protected readonly resultados = computed(() => evaluar(this.s()));
  protected readonly posibles = computed(() => this.resultados().filter((r) => r.estado !== 'no').length);
  protected readonly etiqueta = ETIQUETA;
  protected readonly clase = CLASE;
  protected readonly fuentes = [FUENTES.imv, FUENTES.nacimiento, FUENTES.paro];
  /** Cifras de la capa de datos para el texto del método. */
  protected readonly imv = IMV;
  protected readonly capi = CAPI;
  protected readonly nacimiento = NACIMIENTO;
  protected readonly paro = PARO;
  /** Importe en euros, sin «,00» cuando es redondo («115 €», «80,50 €»). */
  protected eur = (v: number) => formatEur(v, Number.isInteger(v) ? 0 : 2);
  /** Un múltiplo (0,3 = 30 %; 3 = 300 %) escrito como porcentaje. */
  protected pct = (m: number) => `${Math.round(m * 100)} %`;
  protected set<K extends keyof Situacion>(k: K, v: Situacion[K]): void {
    this.tocado.set(true);
    this.s.update((s) => ({ ...s, [k]: typeof v === 'number' ? Math.round(v * 100) / 100 : v }));
  }
}
