import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
// Solo la regla (sin dependencias): importar @ca/calculators metería las cifras de la ley en todas las apps.
import { avisoCaducidad, PeriodoFechado } from '@ca/calculators/caducidad';
import { formatDate, SourceRef, VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';

/** Encabezado de página: título y entradilla (como el marco común `ca-tool`). `eyebrow` se acepta para no romper usos existentes, pero no se muestra. */
@Component({
  selector: 'ca-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ca-tool-head">
      <h1>{{ title() }}</h1>
      @if (intro()) {
        <p class="ca-muted">{{ intro() }}</p>
      }
    </header>
  `,
})
export class CaPageHeader {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly intro = input('');
}

/** Aviso destacado. `estimacion` para resultados orientativos; `aviso` para advertencias. */
@Component({
  selector: 'ca-notice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="ca-notice" [class]="'ca-notice ' + kind()" [attr.role]="kind() === 'aviso' ? 'alert' : 'note'"><ng-content /></div>`,
})
export class CaNotice {
  readonly kind = input<'info' | 'estimacion' | 'aviso'>('info');
}

/**
 * Aviso de que una herramienta calcula con cifras de la ley caducadas (regla en `@ca/calculators`). No pinta nada si todas siguen vigentes.
 * Con aspecto de aviso pero `role="note"`: está en la página desde que se abre, no es una alerta que haya que anunciar al momento.
 */
@Component({
  selector: 'ca-aviso-caducidad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (texto(); as t) {
      <div class="ca-notice aviso" role="note">
        <p>{{ t }}</p>
      </div>
    }
  `,
})
export class CaAvisoCaducidad {
  readonly cifras = input.required<PeriodoFechado[]>();
  readonly hoy = input(new Date());
  protected readonly texto = computed(() => avisoCaducidad(this.cifras(), this.hoy()));
}

/** Cifra destacada con etiqueta, nota y clase de valor. */
@Component({
  selector: 'ca-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ca-card">
      <div class="ca-muted">{{ label() }}</div>
      <div class="ca-metric">{{ value() }}</div>
      @if (note()) {
        <div class="ca-muted">{{ note() }}</div>
      }
      @if (kind()) {
        <span class="ca-tag ca-kind" [class.warn]="kind() !== 'oficial' && kind() !== 'calculo'">{{ kindLabel[kind()!] }}</span>
      }
    </div>
  `,
})
export class CaStat {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly note = input('');
  readonly kind = input<ValueKind | undefined>(undefined);
  protected readonly kindLabel = VALUE_KIND_LABEL;
}

/** Fuentes oficiales y fecha de revisión o actualización. */
@Component({
  selector: 'ca-sources',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ca-muted" aria-label="Fuentes">
      <strong>Fuentes:</strong>{{ ' ' }}
      @for (s of sources(); track s.label; let last = $last) {
        @if (s.url) {
          <a [href]="s.url" rel="noopener" target="_blank">{{ s.label }}</a>
        } @else {
          <span>{{ s.label }}</span>
        }
        {{ last ? '.' : ' · ' }}
      }
      @if (updated()) {
        <span> {{ updatedLabel() }}: {{ date(updated()) }}.</span>
      }
    </section>
  `,
})
export class CaSources {
  readonly sources = input<(Omit<SourceRef, 'url'> & { url?: string })[]>([]);
  readonly updated = input('');
  readonly updatedLabel = input('Revisado');
  protected readonly date = formatDate;
}

/**
 * Resultado principal de una herramienta: una sola cifra grande con la frase que la explica.
 * Va lo primero en la columna de resultados para que se vea sin desplazarse.
 */
@Component({
  selector: 'ca-result-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ca-hero" role="status">
      <div class="ca-hero-value">{{ value() }}</div>
      <div>
        <p class="ca-hero-label">{{ label() }}</p>
        @if (note()) {
          <p class="ca-muted" style="margin:0">{{ note() }}</p>
        }
        @if (kind()) {
          <span class="ca-tag ca-kind" [class.warn]="kind() !== 'oficial' && kind() !== 'calculo'">{{ kindLabel[kind()!] }}</span>
        }
      </div>
    </div>
  `,
})
export class CaResultHero {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly note = input('');
  readonly kind = input<ValueKind | undefined>(undefined);
  protected readonly kindLabel = VALUE_KIND_LABEL;
}

/** «Cómo se calcula»: método en un bloque plegable, seguido de las fuentes. El contenido se proyecta. */
@Component({
  selector: 'ca-method',
  imports: [CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <details class="ca-card ca-method">
      <summary><strong>Cómo se calcula y de dónde salen los datos</strong></summary>
      <ng-content />
      <ca-sources [sources]="sources()" [updated]="updated()" />
    </details>
  `,
})
export class CaMethod {
  readonly sources = input<(Omit<SourceRef, 'url'> & { url?: string })[]>([]);
  readonly updated = input('');
}

/** Tarjeta de indicador con minigráfica de los últimos datos (V10, `card`). */
@Component({
  selector: 'ca-spark-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ca-muted">{{ label() }}</span>
    <div class="ca-metric">{{ value() }}</div>
    <small class="ca-muted">{{ note() }}</small>
    @if (path()) {
      <svg viewBox="0 0 180 42" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:42px;display:block;margin-top:.4rem">
        <polyline fill="none" stroke="var(--ca-s1)" stroke-width="2.4" stroke-linejoin="round" [attr.points]="path()" />
      </svg>
    }
  `,
})
export class CaSparkCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly note = input('');
  /** Valores recientes (se usan los 12 últimos con dato). */
  readonly values = input<(number | null)[]>([]);
  protected path(): string {
    const v = this.values()
      .filter((x): x is number => typeof x === 'number' && Number.isFinite(x))
      .slice(-12);
    if (v.length < 2) return '';
    const lo = Math.min(...v);
    const hi = Math.max(...v);
    return v.map((n, j) => `${(3 + (j * 174) / (v.length - 1)).toFixed(1)},${(38 - ((n - lo) / (hi - lo || 1)) * 32).toFixed(1)}`).join(' ');
  }
}
