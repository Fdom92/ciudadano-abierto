import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ICONOS } from '@ca/ui';
import { CATEGORIES, Category, CATEGORY_DESC, CATEGORY_LABEL, searchItems, searchTools, Tool, TOOLS } from '@ca/search';

/** Color de cada categoría (paleta categórica del tema): el color del icono dice a qué grupo pertenece la herramienta. */
const COLOR: Record<Category, string> = {
  dinero: 'var(--ca-s2)',
  casa: 'var(--ca-s3)',
  vida: 'var(--ca-s4)',
  pais: 'var(--ca-s1)',
};

/**
 * Itinerarios «¿Qué hago si…?» (los datos y sus pasos están en `data/contenido/itinerarios.json`; la página se carga aparte).
 * Aquí solo el título y las palabras para el buscador, para no meter todo el contenido en la portada; un test comprueba que coinciden.
 */
export const SITUACIONES = [
  {
    id: 'tengo-un-hijo',
    titulo: 'Tengo un hijo',
    palabras: [
      'hijo',
      'bebe',
      'embarazo',
      'nacimiento',
      'maternidad',
      'paternidad',
      'tener un hijo',
      'adopcion',
      'tener un bebe',
      'voy a ser madre',
      'voy a ser padre',
    ],
  },
  {
    id: 'me-quedo-en-paro',
    titulo: 'Me quedo en paro',
    palabras: [
      'paro',
      'despido',
      'desempleo',
      'me despiden',
      'fin de contrato',
      'sin trabajo',
      'subsidio',
      'prestacion',
      'despedido',
      'me han despedido',
      'me echan del trabajo',
    ],
  },
  {
    id: 'me-independizo',
    titulo: 'Me independizo',
    palabras: [
      'independizarse',
      'alquiler',
      'piso',
      'mudanza',
      'irme de casa',
      'vivir solo',
      'emanciparse',
      'contrato de alquiler',
      'irme de alquiler',
      'me voy de alquiler',
      'primer piso',
    ],
  },
];

/** Lo más buscado: accesos directos bajo el buscador. */
const ATAJOS = [
  { texto: 'Mi sueldo neto', href: '../mi-nomina/' },
  { texto: '¿Qué ayudas tengo?', href: '../ayudas-a-mi-alcance/' },
  { texto: 'Renovar el DNI', href: '../tramites-facil/#/renovar-dni' },
  { texto: 'Mi factura de la luz', href: '../mi-luz/' },
  { texto: 'Mi municipio', href: '../observatorio-municipal/' },
];

const ESTADO = { disponible: 'Disponible', 'en-construccion': 'En construcción', proximamente: 'Próximamente' } as const;

/** Mosaico de una herramienta: icono del color de su categoría, nombre y qué resuelve. */
@Component({
  selector: 'ca-herramienta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:flex;flex:1' },
  template: `
    @let h = t();
    <a class="pt-herramienta" [href]="'../' + h.id + '/'" [style.--pt-color]="color[h.category]">
      <svg class="pt-icono" viewBox="0 0 24 24" aria-hidden="true" [innerHTML]="icono()"></svg>
      <span class="pt-nombre">{{ h.name }}</span>
      <span class="pt-frase">{{ h.problem }}</span>
      @if (h.status !== 'disponible') {
        <span class="ca-tag warn">{{ estado[h.status] }}</span>
      }
    </a>
  `,
})
class Herramienta {
  readonly t = input.required<Tool>();
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly color = COLOR;
  protected readonly estado = ESTADO;
  /** Los iconos son constantes del propio código (iconos.ts), no contenido externo. */
  protected readonly icono = computed((): SafeHtml => this.sanitizer.bypassSecurityTrustHtml(ICONOS[this.t().id] ?? ''));
}

@Component({
  selector: 'ca-home',
  imports: [RouterLink, Herramienta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="pt-hero">
      <h1>Herramientas públicas para entender tu dinero, tus derechos y tu país</h1>
      <p class="ca-muted">
        Herramientas gratuitas. Sin cuentas, sin publicidad y sin seguimiento: todo se calcula en tu navegador, con datos de fuentes oficiales.
      </p>
      <label class="pt-buscar">
        <span>¿Qué necesitas resolver?</span>
        <input type="search" autocomplete="off" placeholder="Ej.: mi sueldo neto, renovar el DNI" [value]="q()" (input)="q.set($any($event.target).value)" />
      </label>
      <nav class="pt-atajos" aria-label="Lo más buscado">
        <span class="ca-muted">Lo más buscado:</span>
        @for (a of atajos; track a.href) {
          <a [href]="a.href">{{ a.texto }}</a>
        }
      </nav>
    </header>

    <nav class="pt-situaciones" aria-labelledby="que-hago-si">
      <h2 id="que-hago-si">¿Qué hago si…?</h2>
      <ul>
        @for (s of situaciones; track s.id) {
          <li>
            <a [routerLink]="['/que-hago-si', s.id]">{{ s.titulo }}</a>
          </li>
        }
      </ul>
    </nav>

    @if (q().trim()) {
      <section aria-live="polite" aria-label="Resultados de la búsqueda">
        @if (situacionesHalladas().length) {
          <p class="pt-situacion-hallada">
            @for (h of situacionesHalladas(); track h.item.id) {
              <a [routerLink]="['/que-hago-si', h.item.id]">¿Qué hago si… {{ h.item.titulo.toLowerCase() }}?</a>
            }
          </p>
        }
        @if (hits().length) {
          <ul class="pt-mosaico">
            @for (h of hits(); track h.item.id) {
              <li>
                <ca-herramienta [t]="h.item.tool" />
              </li>
            }
          </ul>
        } @else if (!situacionesHalladas().length) {
          <p>No hemos encontrado una herramienta para eso. Prueba con otras palabras o mira el catálogo de abajo.</p>
        }
      </section>
    }

    @for (c of categorias; track c) {
      <section class="pt-grupo" [attr.aria-labelledby]="'cat-' + c">
        <h2 [id]="'cat-' + c">{{ etiqueta[c] }}</h2>
        <p class="ca-muted pt-grupo-desc">{{ descripcion[c] }}</p>
        <ul class="pt-mosaico">
          @for (t of porCategoria(c); track t.id) {
            <li>
              <ca-herramienta [t]="t" />
            </li>
          }
        </ul>
      </section>
    }

    <p class="pt-pie">
      <a routerLink="/acerca">Acerca del proyecto, privacidad y principios</a>
      <a href="https://github.com/Fdom92/ciudadano-abierto" rel="noopener" target="_blank">Código en GitHub</a>
    </p>
  `,
})
export class HomePage {
  protected readonly q = signal('');
  protected readonly hits = computed(() => searchTools(this.q()));
  protected readonly situacionesHalladas = computed(() =>
    searchItems(
      SITUACIONES.map((x) => ({ ...x, title: x.titulo, keywords: x.palabras })),
      this.q(),
      1,
    ),
  );
  protected readonly categorias = CATEGORIES;
  protected readonly descripcion = CATEGORY_DESC;
  protected readonly atajos = ATAJOS;
  protected readonly situaciones = SITUACIONES;
  protected readonly etiqueta = CATEGORY_LABEL;
  /** Las herramientas «Próximamente» van al final de su categoría. */
  protected porCategoria = (c: Category) =>
    TOOLS.filter((t) => t.category === c).sort((a, b) => Number(a.status === 'proximamente') - Number(b.status === 'proximamente'));
}
