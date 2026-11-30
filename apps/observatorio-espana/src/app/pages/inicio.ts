import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaNotice, CaPageHeader } from '@ca/ui';
import { VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';
import { candidatos, DATOS_ANALISIS, PILARES, Sentido } from '@ca/observatorio';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';
import { PercepcionView } from '../core/percepcion-view';

interface Resumen {
  id: string;
  ruta: string;
  nombre: string;
  pregunta: string;
  valor: string;
  etiqueta: string;
  kind?: ValueKind;
  frase: string;
  sentido?: Sentido;
}

/** Portada: una cifra y una frase por pilar, con acceso directo a cada pestaña. */
@Component({
  selector: 'ca-inicio',
  imports: [CaPageHeader, CaNotice, RouterLink, PercepcionView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Observatorio España"
      title="España en datos, explicada"
      intro="Elige lo que te preocupa. Cada pestaña empieza por lo más relevante de sus datos, ya interpretado, y deja el detalle de los indicadores y sus fuentes para quien quiera profundizar."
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
            @if (r.valor) {
              <span class="ca-pillar-value">{{ r.valor }}</span>
              <span class="ca-muted">{{ r.etiqueta }}</span>
            } @else {
              <span>{{ r.etiqueta }}</span>
            }
            @if (r.sentido && r.sentido !== 'neutro') {
              <span class="ca-tag" [class.ok]="r.sentido === 'mejora'" [class.warn]="r.sentido === 'empeora'" style="justify-self:start">{{
                r.sentido === 'mejora' ? 'Mejora' : 'Empeora'
              }}</span>
            }
            @if (r.kind) {
              <span class="ca-tag ca-kind" [class.warn]="r.kind !== 'oficial' && r.kind !== 'calculo'" style="justify-self:start">{{ kindLabel[r.kind] }}</span>
            }
            <span class="ca-pillar-go">Ver {{ r.nombre.toLowerCase() }} →</span>
          </a>
        }
        <a class="ca-card ca-pillar" href="../observatorio-municipal/">
          <span class="ca-eyebrow">Tu municipio</span>
          <strong class="ca-pillar-q">¿Cómo está mi municipio?</strong>
          <span class="ca-muted">Población, paro, renta y deuda del ayuntamiento de cualquier municipio, en el Observatorio Municipal.</span>
          <span class="ca-pillar-go">Abrir el Observatorio Municipal →</span>
        </a>
      </div>
      <div style="margin-top:1.2rem"><ca-percepcion [portada]="true" /></div>
      <p class="ca-sources-row" style="margin-top:1.2rem">
        <a routerLink="/analisis">Galería de todos los análisis</a> <a routerLink="/datos">Todos los indicadores</a>
        <a routerLink="/metodo">Fuentes y cobertura</a> <a routerLink="/estado-datos">Estado de los datos</a> <a routerLink="/cuaderno">Mi cuaderno</a>
      </p>
    }
  `,
})
export class InicioPage {
  protected readonly data = useData(DATOS_ANALISIS);
  protected readonly kindLabel = VALUE_KIND_LABEL;
  protected readonly resumen = computed<Resumen[]>(() => {
    const d = this.data.value();
    if (!d) return [];
    return PILARES.map((p) => {
      const base = { id: p.id, ruta: p.ruta, nombre: p.nombre, pregunta: p.pregunta };
      if (p.id !== 'gobierno') {
        // El hallazgo más relevante del pilar (el mismo que encabeza su pestaña).
        const h = candidatos(p, d)[0];
        if (h?.analisis) {
          const r = h.analisis.result;
          return { ...base, valor: r.headline.value, etiqueta: r.headline.label, kind: r.headline.kind, frase: r.summary };
        }
        if (h) return { ...base, valor: '', etiqueta: h.titulo, kind: 'oficial' as ValueKind, frase: '', sentido: h.sentido };
      } else {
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
}
