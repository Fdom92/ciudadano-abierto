import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader } from '@ca/ui';
import { VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';
import { ANALYSES } from '@ca/observatorio';
import { PILARES } from '@ca/observatorio';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

interface Resumen {
  id: string;
  ruta: string;
  nombre: string;
  pregunta: string;
  valor: string;
  etiqueta: string;
  kind?: ValueKind;
  frase: string;
}

/** Portada: una cifra y una frase por pilar, con acceso directo a cada pestaña. */
@Component({
  selector: 'ca-inicio',
  imports: [CaPageHeader, CaNotice, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Observatorio España"
      title="España en datos, explicada"
      intro="Elige lo que te preocupa. Cada pestaña empieza por las gráficas clave y deja el detalle de los indicadores y sus fuentes para quien quiera profundizar."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos. Comprueba la conexión y recarga la página.</p></ca-notice>
    } @else if (!data.hasValue()) {
      <p role="status">Cargando los datos del observatorio…</p>
    } @else {
      <div class="ca-pillars">
        @for (r of resumen(); track r.id) {
          <a class="ca-card ca-pillar" [routerLink]="r.ruta">
            <span class="ca-eyebrow">{{ r.nombre }}</span>
            <strong class="ca-pillar-q">{{ r.pregunta }}</strong>
            <span class="ca-pillar-value">{{ r.valor }}</span>
            <span class="ca-muted">{{ r.etiqueta }}</span>
            @if (r.kind) {
              <span class="ca-tag ca-kind" [class.warn]="r.kind !== 'oficial' && r.kind !== 'calculo'" style="justify-self:start">{{ kindLabel[r.kind] }}</span>
            }
            <span class="ca-pillar-go">Ver {{ r.nombre.toLowerCase() }} →</span>
          </a>
        }
        <form class="ca-card ca-pillar" (submit)="$event.preventDefault(); buscarTerritorio()">
          <span class="ca-eyebrow">Tu territorio</span>
          <strong class="ca-pillar-q">¿Cómo está mi comunidad o mi municipio?</strong>
          <label class="ca-field"
            ><span>Municipio, provincia o comunidad</span
            ><input type="search" placeholder="Ej.: Talavera de la Reina" [value]="lugar()" (input)="lugar.set($any($event.target).value)"
          /></label>
          <button class="ca-button" style="justify-self:start">Buscar</button>
        </form>
      </div>
      <p class="ca-sources-row" style="margin-top:1.2rem">
        <a routerLink="/analisis">Galería de todos los análisis</a> <a routerLink="/datos">Todos los indicadores</a>
        <a routerLink="/metodo">Fuentes y cobertura</a> <a routerLink="/estado-datos">Estado de los datos</a> <a routerLink="/cuaderno">Mi cuaderno</a>
      </p>
    }
  `,
})
export class InicioPage {
  private readonly router = inject(Router);
  protected readonly data = useData(['cuentas']);
  protected readonly kindLabel = VALUE_KIND_LABEL;
  protected readonly lugar = signal('');
  protected readonly resumen = computed<Resumen[]>(() => {
    const d = this.data.value();
    if (!d) return [];
    return PILARES.filter((p) => p.id !== 'territorio').map((p) => {
      const base = { id: p.id, ruta: p.ruta, nombre: p.nombre, pregunta: p.pregunta };
      for (const id of p.analisis) {
        const a = ANALYSES.find((x) => x.id === id);
        const r = a?.compute?.(d);
        if (r) return { ...base, valor: r.headline.value, etiqueta: r.headline.label, kind: r.headline.kind, frase: r.summary };
      }
      if (p.id === 'gobierno') {
        const rec = modelo.compromisos(d);
        const cumplidos = rec.filter((r) => r.status === 'Cumplido').length;
        return {
          ...base,
          valor: `${cumplidos} de ${rec.length}`,
          etiqueta: 'compromisos documentados constan como cumplidos (muestra parcial)',
          kind: 'calculo' as ValueKind,
          frase: '',
        };
      }
      return { ...base, valor: '', etiqueta: p.intro, frase: '' };
    });
  });
  protected buscarTerritorio(): void {
    this.router.navigate(['/territorios'], { queryParams: { q: this.lugar() || null } });
  }
}
