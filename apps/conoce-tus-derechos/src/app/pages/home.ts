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
      title="¿Qué dice la ley sobre mis permisos y un despido?"
      intro="Respuestas breves con el artículo exacto del Estatuto de los Trabajadores para que puedas comprobarlo."
    />
    <ca-notice kind="aviso"
      ><p>
        <strong>Información general, no asesoramiento jurídico.</strong> Tu convenio colectivo o tu contrato pueden mejorar estos mínimos. Ante un caso
        concreto, consulta con un sindicato, una asesoría laboral o la Inspección de Trabajo.
      </p></ca-notice
    >
    <label class="ca-field" style="max-width:36rem">
      <span>Busca por tu necesidad</span>
      <input type="search" placeholder="Ej.: me caso, me han despedido, voy a tener un bebé" [value]="q()" (input)="q.set($any($event.target).value)" />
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
    <p class="ca-muted">Derechos del consumidor, alquiler de vivienda y otros permisos se publicarán cuando su texto se haya comprobado en el BOE.</p>
    <ca-sources
      [sources]="[{ label: 'BOE · Estatuto de los Trabajadores, texto consolidado', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' }]"
      updated="2026-11-27"
    />
  `,
})
export class HomePage {
  protected readonly q = signal('');
  protected readonly lista = computed(() => {
    const q = this.q().trim();
    if (!q) return DERECHOS;
    return searchItems(
      DERECHOS.map((d) => ({ ...d, title: d.pregunta, keywords: [...d.palabras, d.tema] })),
      q,
      20,
    ).map((h) => h.item);
  });
  protected readonly temas = computed(() => [...new Set(this.lista().map((d) => d.tema))]);
  protected porTema = (t: string) => this.lista().filter((d) => d.tema === t);
}
