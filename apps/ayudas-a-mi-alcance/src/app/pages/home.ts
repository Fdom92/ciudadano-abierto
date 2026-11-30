import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaCheckbox, CaNotice, CaNumber, CaPageHeader, CaSources } from '@ca/ui';
import { evaluar, FUENTES, Situacion } from './ayudas';

const INICIAL: Situacion = {
  edad: 35,
  adultos: 1,
  menores0a2: 0,
  menores3a5: 0,
  menores6a17: 0,
  monoparental: false,
  ingresosMes: 600,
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
  imports: [CaPageHeader, CaNotice, CaNumber, CaCheckbox, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Ayudas estatales"
      title="¿Qué ayudas públicas podrían corresponderme?"
      intro="Responde unas preguntas y te decimos, para cuatro ayudas estatales, si podrían corresponderte, por qué y cuánto serían aproximadamente, con el enlace oficial."
    />
    <ca-notice kind="estimacion"
      ><p>
        <strong>Orientación, no una resolución.</strong> El organismo comprueba muchos más requisitos (ingresos de cada miembro, tipo de convivencia, otras
        prestaciones…). Que aquí salga «podría corresponderte» no garantiza la concesión, y que salga «no» tampoco te impide pedirla. Tus respuestas no salen de
        tu navegador.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <div class="ca-form">
        <h2>Tu situación</h2>
        <ca-number label="Tu edad" unit="años" [min]="16" [max]="100" [value]="s().edad" (valueChange)="set('edad', $event)" />
        <ca-number label="Adultos en el hogar (contándote)" [min]="1" [max]="10" [value]="s().adultos" (valueChange)="set('adultos', $event)" />
        <ca-number label="Menores de 0 a 2 años" [min]="0" [max]="10" [value]="s().menores0a2" (valueChange)="set('menores0a2', $event)" />
        <ca-number label="Menores de 3 a 5 años" [min]="0" [max]="10" [value]="s().menores3a5" (valueChange)="set('menores3a5', $event)" />
        <ca-number label="Menores de 6 a 17 años" [min]="0" [max]="10" [value]="s().menores6a17" (valueChange)="set('menores6a17', $event)" />
        <ca-checkbox label="Familia monoparental (un solo adulto con los menores)" [value]="s().monoparental" (valueChange)="set('monoparental', $event)" />
        <ca-checkbox
          label="Vivo en España legalmente desde hace al menos un año"
          [value]="s().residenciaUnAnio"
          (valueChange)="set('residenciaUnAnio', $event)"
        />
        <ca-number
          label="Ingresos del hogar al mes"
          unit="€"
          [min]="0"
          [value]="s().ingresosMes"
          (valueChange)="set('ingresosMes', $event)"
          help="Media mensual del año pasado de todos los que viven contigo: salarios, pensiones, prestaciones…"
        />
        <ca-number
          label="Patrimonio del hogar sin la vivienda habitual"
          unit="€"
          [min]="0"
          [value]="s().patrimonio"
          (valueChange)="set('patrimonio', $event)"
          help="Ahorros, otras viviendas, acciones… menos las deudas."
        />
        <h2>Trabajo</h2>
        <ca-checkbox label="He perdido mi empleo (despido, fin de contrato…)" [value]="s().sinEmpleo" (valueChange)="set('sinEmpleo', $event)" />
        @if (s().sinEmpleo) {
          <ca-number
            label="Días cotizados por desempleo en los últimos 6 años"
            [min]="0"
            [max]="2190"
            [value]="s().diasCotizadosParo6"
            (valueChange)="set('diasCotizadosParo6', $event)"
            help="Aparecen en tu informe de vida laboral. Un año a jornada completa son 365 días."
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
      </div>
      <div>
        <h2>Resultado</h2>
        <p class="ca-muted" aria-live="polite">
          {{ posibles() }} de 4 ayudas {{ posibles() === 1 ? 'podría corresponderte' : 'podrían corresponderte' }} según tus respuestas.
        </p>
        @for (r of resultados(); track r.id) {
          <article class="ca-card" style="margin-bottom:.8rem">
            <p style="margin:0">
              <span class="ca-tag" [class]="'ca-tag ' + clase[r.estado]">{{ etiqueta[r.estado] }}</span>
              <span class="ca-muted"> · {{ r.organismo }}</span>
            </p>
            <h3 style="margin:.4rem 0">{{ r.nombre }}</h3>
            <p>
              <strong>{{ r.cuantia }}</strong>
            </p>
            <ul>
              @for (m of r.motivos; track $index) {
                <li>{{ m }}</li>
              }
            </ul>
            <p class="ca-muted">
              <a [href]="r.fuente.url" target="_blank" rel="noopener">Requisitos completos ({{ r.fuente.label }})</a>
              @if (r.solicitud && r.estado !== 'no') {
                · <a [href]="r.solicitud" target="_blank" rel="noopener">Cómo solicitarla</a>
              }
            </p>
          </article>
        }
      </div>
    </div>
    <h2>Cómo lo calculamos</h2>
    <ul>
      <li>
        <strong>Ingreso Mínimo Vital:</strong> la renta garantizada de 2026 es de 733,60 € al mes para una persona sola y sube un 30 % por cada miembro más
        (hasta el 220 %), con un 22 % extra en familias monoparentales. Te correspondería la diferencia entre esa cantidad y los ingresos del hogar, si es de al
        menos 10 €.
      </li>
      <li>
        <strong>Complemento de Ayuda para la Infancia:</strong> 115 € al mes por menor de 3 años, 80,50 € de 3 a 5 y 57,50 € de 6 a 17, si los ingresos no
        llegan al 300 % de la renta garantizada del IMV y el patrimonio al 150 % de su límite.
      </li>
      <li>
        <strong>Nacimiento y cuidado de menor:</strong> el 100 % de la base reguladora durante 20 semanas (34 en familias monoparentales), con una cotización
        mínima que depende de la edad.
      </li>
      <li>
        <strong>Paro:</strong> hacen falta 360 días cotizados por desempleo en los últimos 6 años. Se cobra el 70 % de la base reguladora los primeros 180 días
        y el 60 % después. No calculamos la duración ni los topes.
      </li>
    </ul>
    <p class="ca-muted">Los subsidios por desempleo, el bono social y las pensiones no contributivas se añadirán cuando sus requisitos estén comprobados.</p>
    <ca-sources [sources]="fuentes" updated="2026-11-30" />
  `,
})
export class HomePage {
  protected readonly s = signal<Situacion>(INICIAL);
  protected readonly resultados = computed(() => evaluar(this.s()));
  protected readonly posibles = computed(() => this.resultados().filter((r) => r.estado !== 'no').length);
  protected readonly etiqueta = ETIQUETA;
  protected readonly clase = CLASE;
  protected readonly fuentes = [FUENTES.imv, FUENTES.nacimiento, FUENTES.paro];
  protected set<K extends keyof Situacion>(k: K, v: Situacion[K]): void {
    this.s.update((s) => ({ ...s, [k]: typeof v === 'number' ? Math.round(v * 100) / 100 : v }));
  }
}
