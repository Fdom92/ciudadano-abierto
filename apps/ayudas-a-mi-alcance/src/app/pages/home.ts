import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaAvisoCaducidad, CaCheckbox, CaEspera, CaNumber, CaSelect, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';
import {
  BONO_SOCIAL,
  CAPI,
  COMUNIDADES,
  COMUNIDADES_REVISADAS,
  evaluar,
  FUENTES,
  IMV,
  IPREM,
  limiteRentasSubsidio,
  MATERNIDAD,
  NACIMIENTO,
  NACIMIENTO_ANDALUCIA,
  NACIMIENTO_CATALUNA,
  NACIMIENTO_VALENCIANA,
  NATALIDAD_MADRID,
  PARO,
  PNC,
  SMI,
  Situacion,
  SUBSIDIO,
} from './ayudas';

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
  comunidad: '',
  madre: false,
  bebe: false,
  residenciaMadrid5de10: false,
  altaOParo: false,
};

const ETIQUETA = { podria: 'Podría corresponderte', revisar: 'Revisa los requisitos', no: 'No parece corresponderte' } as const;
const CLASE = { podria: 'ok', revisar: 'warn', no: 'bad' } as const;

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaTool, CaEspera, CaSiguiente, CaNumber, CaCheckbox, CaSelect, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué ayudas públicas podrían corresponderme?"
      intro="Responde lo básico y verás qué ayudas del Estado y de tu comunidad podrían corresponderte y cuánto serían."
      afinar="Más preguntas: patrimonio, residencia, trabajo, maternidad…"
      detalle="Cómo lo calculamos y fuentes"
      [nota]="tocado() ? 'Orientación, no una resolución: el organismo comprueba más requisitos.' : ''"
    >
      <ng-container caCampos>
        <ca-select
          label="Dónde vives"
          [options]="comunidades"
          [value]="s().comunidad"
          (valueChange)="set('comunidad', $event)"
          help="Para añadir las ayudas de tu comunidad autónoma, si ya las tenemos revisadas."
        />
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
        <ca-checkbox label="Soy la madre" [value]="s().madre" (valueChange)="set('madre', $event)" />
        @if (s().madre) {
          <ca-checkbox
            label="Estoy embarazada (desde la semana 21), tengo un bebé de menos de 2 años o he adoptado"
            [value]="s().bebe"
            (valueChange)="set('bebe', $event)"
          />
          <ca-checkbox
            label="Trabajo de alta (o lo he hecho al menos 30 días tras el nacimiento), o cobraba el paro cuando nació"
            [value]="s().altaOParo"
            (valueChange)="set('altaOParo', $event)"
          />
          @if (s().comunidad === 'madrid') {
            <ca-checkbox
              label="He vivido en la Comunidad de Madrid al menos 5 de los últimos 10 años"
              [value]="s().residenciaMadrid5de10"
              (valueChange)="set('residenciaMadrid5de10', $event)"
            />
          }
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
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (!tocado()) {
          <ca-espera><p>Escribe tus datos y aquí verás qué ayudas podrían corresponderte.</p></ca-espera>
        } @else {
          <p style="margin:0">
            <strong>{{ posibles() }} de {{ resultados().length }}</strong> {{ posibles() === 1 ? 'podría corresponderte' : 'podrían corresponderte' }} con lo
            que has contestado.
          </p>
          @if (sinRevisar(); as c) {
            <p class="ca-muted" style="margin:0">
              Todavía no hemos revisado las ayudas de {{ c }}: aquí ves solo las estatales. Consulta también la web de tu comunidad.
            </p>
          }
          @for (r of resultados(); track r.id) {
            <article class="ca-card ca-ayuda" [class.ca-ayuda-no]="r.estado === 'no'">
              <span style="display: flex; flex-wrap: wrap; gap: 0.4rem">
                <span class="ca-tag" [class]="'ca-tag ' + clase[r.estado]">{{ etiqueta[r.estado] }}</span>
                <span class="ca-tag">{{ r.ambito }}</span>
              </span>
              <h3>{{ r.nombre }}</h3>
              @if (r.estado !== 'no') {
                <p class="ca-ayuda-cuantia">{{ r.cuantia }}</p>
              }
              <details>
                <summary>{{ r.estado === 'no' ? 'Por qué no' : 'Por qué y qué tener en cuenta' }}</summary>
                <ul>
                  @for (m of r.motivos; track $index) {
                    <li>{{ m }}</li>
                  }
                </ul>
                <p>
                  <a [href]="r.fuente.url" target="_blank" rel="noopener">Requisitos completos: {{ r.fuente.label }}</a>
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
          <li>
            <strong>Subsidio por desempleo:</strong> con al menos {{ subsidio.diasCotizadosMinimos }} días cotizados sin llegar a la prestación (o tras
            agotarla), si tus rentas no pasan de {{ eur(limiteSubsidio) }} al mes ({{ subsidio.rentasPctSmi }} % del salario mínimo sin pagas extra). Se cobra
            un porcentaje del IPREM ({{ eur(iprem.mensual) }} al mes): {{ subsidio.porcentajesIprem.join(', ') }} % según el tramo. Solo evaluamos el acceso por
            cotización insuficiente.
          </li>
          <li>
            <strong>Pensión no contributiva de jubilación:</strong> desde los {{ pnc.edadMinima }} años, con {{ pnc.aniosResidencia }} años de residencia legal
            e ingresos por debajo de {{ eur(pnc.importeAnual) }} al año (más un {{ pnc.porcentajeConviviente }} % por cada conviviente). Cuantía de hasta
            {{ eur(pnc.importeAnual) }} al año.
          </li>
          <li>
            <strong>Bono social eléctrico:</strong> {{ bonoSocial.descuento }} % de descuento en la luz ({{ bonoSocial.descuentoSevero }} % para el vulnerable
            severo) con tarifa regulada (PVPC). El límite de renta del hogar va en veces el IPREM de 14 pagas ({{ eur(iprem.anual14) }} al año):
            {{ num(bonoSocial.multiplicadorBase) }} viviendo solo, más {{ num(bonoSocial.porAdulto) }} por adulto y {{ num(bonoSocial.porMenor) }} por menor.
          </li>
          <li>
            <strong>Deducción por maternidad (Estado):</strong> {{ eur(maternidad.importeMensual) }} al mes por hijo menor de 3 años, más hasta
            {{ eur(maternidad.guarderiaAnual) }} al año con gastos de guardería, para madres que trabajan de alta o cobraban el paro al nacer el hijo.
          </li>
          <li>
            <strong>Ayuda a la natalidad (Comunidad de Madrid):</strong> {{ eur(natalidadMadrid.importeMensual) }} al mes por hijo hasta los
            {{ natalidadMadrid.mesesHasta }} meses, para madres de {{ natalidadMadrid.edadMaxima }} años o menos con {{ natalidadMadrid.aniosResidencia }} de
            los últimos {{ natalidadMadrid.aniosVentana }} años en la Comunidad de Madrid e ingresos inferiores a
            {{ eur(natalidadMadrid.rentaIndividual) }} (individual) o {{ eur(natalidadMadrid.rentaConjunta) }} (conjunta).
          </li>
          <li>
            <strong>Deducción por nacimiento o adopción (Andalucía):</strong> {{ eur(andalucia.importe) }} por hijo en el IRPF del año en que nace ({{
              eur(andalucia.importeDespoblacion)
            }}
            en municipios con problemas de despoblación).
          </li>
          <li>
            <strong>Deducción por nacimiento o adopción (Comunitat Valenciana):</strong> {{ eur(valenciana.importes[0]) }}, {{ eur(valenciana.importes[1]) }} o
            {{ eur(valenciana.importes[2]) }} según sea el primer, el segundo o el tercer hijo, el año del nacimiento y los
            {{ valenciana.aniosSiguientes }} siguientes, con base liquidable de hasta {{ eur(valenciana.limiteIndividual) }} (individual) o
            {{ eur(valenciana.limiteConjunta) }} (conjunta). Tomamos como orden del hijo el número de menores del hogar.
          </li>
          <li>
            <strong>Deducción por nacimiento o adopción (Cataluña):</strong> {{ eur(cataluna.individual) }} en la declaración de cada progenitor,
            {{ eur(cataluna.conjunta) }} en la conjunta o {{ eur(cataluna.monoparental) }} en familias monoparentales, el año del nacimiento.
          </li>
        </ul>
        <p class="ca-muted">
          Más adelante: el subsidio para mayores de 52 años, la pensión no contributiva de invalidez y las ayudas de las demás comunidades, cuando sus
          requisitos estén comprobados.
        </p>
        <ca-sources [sources]="fuentes" updated="2026-12-07" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [
    IMV,
    NACIMIENTO,
    PARO,
    SUBSIDIO,
    SMI,
    IPREM,
    PNC,
    BONO_SOCIAL,
    MATERNIDAD,
    NATALIDAD_MADRID,
    NACIMIENTO_ANDALUCIA,
    NACIMIENTO_VALENCIANA,
    NACIMIENTO_CATALUNA,
  ];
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
  protected readonly fuentes = [
    FUENTES.imv,
    FUENTES.nacimiento,
    FUENTES.paro,
    FUENTES.subsidio,
    FUENTES.iprem,
    FUENTES.pnc,
    FUENTES.bonoSocial,
    FUENTES.maternidad,
    FUENTES.natalidadMadrid,
    FUENTES.nacimientoAndalucia,
    FUENTES.nacimientoValenciana,
    FUENTES.nacimientoCataluna,
  ];
  protected readonly comunidades = COMUNIDADES;
  protected readonly maternidad = MATERNIDAD;
  protected readonly natalidadMadrid = NATALIDAD_MADRID;
  protected readonly andalucia = NACIMIENTO_ANDALUCIA;
  protected readonly valenciana = NACIMIENTO_VALENCIANA;
  protected readonly cataluna = NACIMIENTO_CATALUNA;
  /** Nombre de la comunidad elegida si aún no tenemos sus ayudas revisadas. */
  protected readonly sinRevisar = computed(() => {
    const c = this.s().comunidad;
    return c && !COMUNIDADES_REVISADAS.includes(c) ? COMUNIDADES.find((x) => x.value === c)?.label : null;
  });
  /** Cifras de la capa de datos para el texto del método. */
  protected readonly imv = IMV;
  protected readonly capi = CAPI;
  protected readonly nacimiento = NACIMIENTO;
  protected readonly paro = PARO;
  protected readonly subsidio = SUBSIDIO;
  protected readonly iprem = IPREM;
  protected readonly limiteSubsidio = limiteRentasSubsidio();
  protected readonly pnc = PNC;
  protected readonly bonoSocial = BONO_SOCIAL;
  /** Importe en euros, sin «,00» cuando es redondo («115 €», «80,50 €»). */
  protected eur = (v: number) => formatEur(v, Number.isInteger(v) ? 0 : 2);
  /** Un número con coma decimal («1,5»). */
  protected num = (v: number) => v.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  /** Un múltiplo (0,3 = 30 %; 3 = 300 %) escrito como porcentaje. */
  protected pct = (m: number) => `${Math.round(m * 100)} %`;
  protected set<K extends keyof Situacion>(k: K, v: Situacion[K]): void {
    this.tocado.set(true);
    this.s.update((s) => ({ ...s, [k]: typeof v === 'number' ? Math.round(v * 100) / 100 : v }));
  }
}
