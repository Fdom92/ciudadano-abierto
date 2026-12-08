import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { searchItems } from '@ca/search';
import { CaSources } from '@ca/ui';
import { DERECHOS } from '@ca/data-access';

@Component({
  selector: 'ca-home',
  imports: [CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ca-tool-head">
      <h1>¿Qué dice la ley sobre mi trabajo, mi alquiler y mis compras?</h1>
      <p class="ca-muted">Respuestas cortas, con el artículo exacto de la ley para comprobarlo.</p>
    </header>
    <label class="ca-field" style="max-width:36rem">
      <span>Busca por tu necesidad</span>
      <input type="search" placeholder="Ej.: vacaciones, me suben el alquiler, devolver una compra" [value]="q()" (input)="q.set($any($event.target).value)" />
    </label>

    <p class="ca-muted" aria-live="polite">{{ lista().length }} {{ lista().length === 1 ? 'respuesta' : 'respuestas' }}</p>
    @for (tema of temas(); track tema) {
      <details class="ca-tema" [open]="q().trim().length > 1">
        <summary>
          <span class="ca-tema-nombre">{{ tema }}</span> <span class="ca-muted">{{ porTema(tema).length }}</span>
        </summary>
        @for (d of porTema(tema); track d.id) {
          <article class="ca-card ca-derecho">
            <h3>{{ d.pregunta }}</h3>
            <p class="ca-derecho-corta">{{ d.respuesta[0] }}</p>
            <details>
              <summary>Detalle y artículo</summary>
              @for (p of d.respuesta.slice(1); track $index) {
                <p>{{ p }}</p>
              }
              <p class="ca-muted">
                <a [href]="d.url" target="_blank" rel="noopener">{{ d.norma }}, {{ d.articulo }}</a>
              </p>
            </details>
          </article>
        }
      </details>
    }
    <p class="ca-tool-nota">
      Información general, no asesoramiento jurídico: tu convenio o tu contrato pueden mejorar estos mínimos. Ante un caso concreto, un sindicato, una asesoría
      o una oficina de consumo.
    </p>
    <ca-sources [sources]="fuentes" updated="2026-12-07" />
  `,
})
export class HomePage {
  protected readonly fuentes = [
    { label: 'BOE · Estatuto de los Trabajadores', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
    { label: 'BOE · Ley de Arrendamientos Urbanos', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003' },
    { label: 'BOE · Ley General para la Defensa de los Consumidores y Usuarios', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555' },
    { label: 'BOE · Ley General de la Seguridad Social', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724' },
  ];
  protected readonly q = signal('');
  protected readonly lista = computed(() => {
    const q = this.q().trim();
    if (!q) return DERECHOS;
    return searchItems(
      DERECHOS.map((d) => ({ ...d, title: d.pregunta, keywords: d.palabras })),
      q,
      20,
    ).map((h) => h.item);
  });
  protected readonly temas = computed(() => [...new Set(this.lista().map((d) => d.tema))]);
  protected porTema = (t: string) => this.lista().filter((d) => d.tema === t);
}
