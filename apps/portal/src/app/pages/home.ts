import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, CATEGORY_LABEL, searchTools, Tool, TOOLS } from '@ca/search';
import { CaPageHeader } from '@ca/ui';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Ciudadano Abierto"
      title="Herramientas públicas para entender tu dinero, tus derechos y tu país"
      intro="Quince herramientas gratuitas y de código abierto. Sin cuentas, sin publicidad y sin seguimiento: los cálculos se hacen en tu navegador y los datos proceden de fuentes oficiales."
    />
    <section class="ca-card" style="margin-bottom:1.5rem">
      <label class="ca-field">
        <span>¿Qué necesitas?</span>
        <input
          type="search"
          autocomplete="off"
          placeholder="Ej.: cuánto voy a cobrar al mes, quiero comprar una casa, qué necesito si hay un apagón"
          [value]="q()"
          (input)="q.set($any($event.target).value)"
        />
      </label>
      @if (q().trim()) {
        <div aria-live="polite" style="margin-top:.8rem">
          @if (hits().length) {
            <ul class="ca-grid" style="list-style:none;padding:0;margin:0">
              @for (h of hits(); track h.item.id) {
                <li>
                  <a class="ca-card" [href]="href(h.item.tool)"
                    ><strong>{{ h.item.tool.name }}</strong
                    ><br /><span class="ca-muted">{{ h.item.tool.problem }}</span></a
                  >
                </li>
              }
            </ul>
          } @else {
            <p class="ca-muted">No hemos encontrado una herramienta para eso. Prueba con otras palabras o revisa el catálogo.</p>
          }
        </div>
      }
    </section>
    @for (c of categorias; track c) {
      <h2>{{ etiqueta[c] }}</h2>
      <ul class="ca-grid" style="list-style:none;padding:0">
        @for (t of porCategoria(c); track t.id) {
          <li>
            <a class="ca-card" [href]="href(t)" style="height:100%">
              <strong>{{ t.name }}</strong>
              <p class="ca-muted" style="margin:.4rem 0">{{ t.problem }}</p>
              <span class="ca-tag" [class.ok]="t.status === 'disponible'" [class.warn]="t.status !== 'disponible'">{{ ESTADO[t.status] }}</span>
              <span class="ca-muted"> · v{{ t.version }}</span>
            </a>
          </li>
        }
      </ul>
    }
    <p>
      <a routerLink="/acerca">Acerca del proyecto, privacidad y principios</a> ·
      <a href="https://github.com/Fdom92/ciudadano-abierto" rel="noopener" target="_blank">Código en GitHub</a>
    </p>
  `,
})
export class HomePage {
  protected readonly ESTADO = { disponible: 'Disponible', 'en-construccion': 'En construcción', proximamente: 'Próximamente' } as const;
  protected readonly q = signal('');
  protected readonly hits = computed(() => searchTools(this.q()));
  protected readonly categorias: Category[] = ['transparencia', 'economia', 'hogar', 'derechos'];
  protected readonly etiqueta = CATEGORY_LABEL;
  /** Las herramientas «Próximamente» van al final de su categoría. */
  protected porCategoria = (c: Category) =>
    TOOLS.filter((t) => t.category === c).sort((a, b) => Number(a.status === 'proximamente') - Number(b.status === 'proximamente'));
  /** Las herramientas se publican como carpetas hermanas del portal. */
  protected href = (t: Tool) => `../${t.id}/`;
}
