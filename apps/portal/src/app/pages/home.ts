import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CATEGORIES, Category, CATEGORY_DESC, CATEGORY_LABEL, searchTools, Tool, TOOLS } from '@ca/search';
import { ICONOS } from './iconos';

/** Color de cada categoría (paleta categórica del tema): el color del icono dice a qué grupo pertenece la herramienta. */
const COLOR: Record<Category, string> = {
  dinero: 'var(--ca-s2)',
  casa: 'var(--ca-s3)',
  vida: 'var(--ca-s4)',
  pais: 'var(--ca-s1)',
};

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

    @if (q().trim()) {
      <section aria-live="polite" aria-label="Resultados de la búsqueda">
        @if (hits().length) {
          <ul class="pt-mosaico">
            @for (h of hits(); track h.item.id) {
              <li>
                <ca-herramienta [t]="h.item.tool" />
              </li>
            }
          </ul>
        } @else {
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
  protected readonly categorias = CATEGORIES;
  protected readonly descripcion = CATEGORY_DESC;
  protected readonly atajos = ATAJOS;
  protected readonly etiqueta = CATEGORY_LABEL;
  /** Las herramientas «Próximamente» van al final de su categoría. */
  protected porCategoria = (c: Category) =>
    TOOLS.filter((t) => t.category === c).sort((a, b) => Number(a.status === 'proximamente') - Number(b.status === 'proximamente'));
}
