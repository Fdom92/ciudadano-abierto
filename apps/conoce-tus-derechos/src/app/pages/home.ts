import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { searchItems } from '@ca/search';
import { CaNotice, CaPageHeader, CaSources } from '@ca/ui';
import { DERECHOS } from './derechos';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Derechos laborales"
      title="¿Qué dice la ley sobre mi trabajo, mi alquiler y mis compras?"
      intro="Respuestas breves con el artículo exacto de la ley (Estatuto de los Trabajadores, Ley de Arrendamientos Urbanos y Ley de Consumidores) para que puedas comprobarlo."
    />
    <ca-notice kind="aviso"
      ><p>
        <strong>Información general, no asesoramiento jurídico.</strong> En el trabajo, tu convenio colectivo o tu contrato pueden mejorar estos mínimos, y en
        el alquiler el contrato puede tener cláusulas propias. Ante un caso concreto, consulta con un sindicato o una asesoría laboral, la Inspección de Trabajo
        o una oficina de información al consumidor.
      </p></ca-notice
    >
    <label class="ca-field" style="max-width:36rem">
      <span>Busca por tu necesidad</span>
      <input type="search" placeholder="Ej.: vacaciones, me suben el alquiler, devolver una compra" [value]="q()" (input)="q.set($any($event.target).value)" />
    </label>
    <p class="ca-muted" aria-live="polite">{{ lista().length }} {{ lista().length === 1 ? 'respuesta' : 'respuestas' }}</p>
    @for (tema of temas(); track tema) {
      <h2>{{ tema }}</h2>
      @for (d of porTema(tema); track d.id) {
        <details class="ca-card" style="margin-bottom:.6rem" [open]="q().length > 2">
          <summary>{{ d.pregunta }}</summary>
          @for (p of d.respuesta; track $index) {
            <p>{{ p }}</p>
          }
          <p class="ca-muted">
            <a [href]="d.url" target="_blank" rel="noopener">{{ d.norma }}, {{ d.articulo }}</a>
          </p>
        </details>
      }
    }
    <h2>En preparación</h2>
    <p class="ca-muted">
      Otros permisos, derechos en el trabajo a distancia y en la vivienda en propiedad se publicarán cuando su texto se haya comprobado en el BOE.
    </p>
    <ca-sources [sources]="fuentes" updated="2026-11-30" />
  `,
})
export class HomePage {
  protected readonly fuentes = [
    { label: 'BOE · Estatuto de los Trabajadores', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
    { label: 'BOE · Ley de Arrendamientos Urbanos', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003' },
    { label: 'BOE · Ley General para la Defensa de los Consumidores y Usuarios', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555' },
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
