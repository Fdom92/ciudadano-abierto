import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { formatDate, SourceRef, VALUE_KIND_LABEL, ValueKind } from '@ca/utilities';

/** Encabezado de página: antetítulo, título y entradilla. */
@Component({
  selector: 'ca-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      @if (eyebrow()) {
        <span class="ca-eyebrow">{{ eyebrow() }}</span>
      }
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
        }{{ last ? '.' : ' · ' }}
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
