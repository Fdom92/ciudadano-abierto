import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Marco común de una herramienta en tres niveles (docs/ROADMAP.md, «Regla de diseño común»):
 * 1. Inmediato: la pregunta, los datos esenciales (`[caCampos]`) y la respuesta (`[caResultado]`).
 * 2. Personalizado: «Afinar» (`[caAfinar]`), plegado bajo los campos.
 * 3. Detallado: método, desglose y fuentes (`[caDetalle]`), plegado al final.
 * Debajo, el siguiente paso (`[caSiguiente]`). En el móvil los campos van primero: nunca un resultado de ejemplo antes que tus datos.
 */
@Component({
  selector: 'ca-tool',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ca-tool-head">
      <h1>{{ titulo() }}</h1>
      @if (intro()) {
        <p class="ca-muted">{{ intro() }}</p>
      }
    </header>
    <div class="ca-tool-main">
      <section class="ca-tool-campos" aria-label="Tus datos">
        <ng-content select="[caCampos]" />
        @if (afinar()) {
          <details class="ca-tool-afinar">
            <summary>{{ afinar() }}</summary>
            <div class="ca-tool-afinar-body"><ng-content select="[caAfinar]" /></div>
          </details>
        }
      </section>
      <section class="ca-tool-resultado" aria-live="polite" aria-label="Resultado">
        <ng-content select="[caResultado]" />
        @if (nota()) {
          <p class="ca-tool-nota">{{ nota() }}</p>
        }
      </section>
    </div>
    @if (detalle()) {
      <details class="ca-tool-detalle">
        <summary>{{ detalle() }}</summary>
        <div class="ca-tool-detalle-body"><ng-content select="[caDetalle]" /></div>
      </details>
    }
    <ng-content select="[caSiguiente]" />
  `,
})
export class CaTool {
  /** La pregunta que responde la herramienta. */
  readonly titulo = input.required<string>();
  /** Una línea como mucho. */
  readonly intro = input('');
  /** El matiz imprescindible, en una línea, bajo el resultado. El resto va en el detalle. */
  readonly nota = input('');
  /** Texto del desplegable «Afinar»; vacío = sin nivel personalizado. */
  readonly afinar = input('');
  /** Texto del desplegable de detalle; vacío = sin nivel detallado. */
  readonly detalle = input('Cómo lo calculamos y fuentes');
}

/** Lo que se ve en lugar del resultado mientras faltan tus datos: qué escribir y qué obtendrás. */
@Component({
  selector: 'ca-espera',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="ca-espera"><ng-content /></div>`,
})
export class CaEspera {}

export interface Paso {
  texto: string;
  href: string;
}

/** «Siguiente paso»: una o dos herramientas o páginas que siguen de forma natural a esta respuesta. */
@Component({
  selector: 'ca-siguiente',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pasos().length) {
      <nav class="ca-siguiente" aria-label="También te puede servir">
        <p>También te puede servir</p>
        <ul>
          @for (p of pasos(); track p.href) {
            <li>
              <a [href]="p.href">{{ p.texto }}</a>
            </li>
          }
        </ul>
      </nav>
    }
  `,
})
export class CaSiguiente {
  readonly pasos = input<Paso[]>([]);
}
