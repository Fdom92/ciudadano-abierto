import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { RETRIBUCION_FLEXIBLE as F, RetribucionFlexible } from '@ca/calculators';
import { CaNumber } from '@ca/ui';
import { formatEur } from '@ca/utilities';

const eur = (v: number) => formatEur(v, Number.isInteger(v) ? 0 : 2);

/** Ayudas de cada campo con los límites de la capa de datos (data/normativa/retribucion-flexible.json). */
const AYUDA = {
  comida: `Exenta de IRPF hasta ${eur(F.comidaDiariaExenta)} por día de trabajo; lo que pase, tributa. Cotiza a la Seguridad Social.`,
  transporte: `Transporte público: exento hasta ${eur(F.transporteMensualExento)} al mes y ${eur(F.transporteAnualExento)} al año. Cotiza.`,
  seguro: `Exento hasta ${eur(F.seguroPersonaExento)} al año por persona cubierta (${eur(F.seguroDiscapacidadExento)} con discapacidad). Cotiza.`,
  guarderia: 'Primer ciclo de educación infantil (0 a 3 años) en un centro autorizado: exenta de IRPF. Cotiza.',
  formacion: 'Solo la que exige tu puesto: no tributa ni cotiza.',
};

/** Campos de la retribución flexible: la parte del bruto que se cobra en especie. */
@Component({
  selector: 'ca-flexible',
  imports: [CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let f = valor();
    <ca-number
      label="Tarjeta comida, al día"
      unit="€"
      [min]="0"
      [value]="f.comidaDiaria ?? 0"
      (valueChange)="set('comidaDiaria', $event)"
      [help]="ayuda.comida"
    />
    @if ((f.comidaDiaria ?? 0) > 0) {
      <ca-number label="Días al año con tarjeta comida" [min]="0" [max]="366" [value]="f.diasComida ?? 0" (valueChange)="set('diasComida', $event)" />
    }
    <ca-number
      label="Tarjeta transporte, al mes"
      unit="€"
      [min]="0"
      [value]="f.transporteMensual ?? 0"
      (valueChange)="set('transporteMensual', $event)"
      [help]="ayuda.transporte"
    />
    @if ((f.transporteMensual ?? 0) > 0) {
      <ca-number
        label="Meses al año con tarjeta transporte"
        [min]="0"
        [max]="12"
        [value]="f.mesesTransporte ?? 0"
        (valueChange)="set('mesesTransporte', $event)"
      />
    }
    <ca-number label="Seguro médico, al año" unit="€" [min]="0" [value]="f.seguroAnual ?? 0" (valueChange)="set('seguroAnual', $event)" [help]="ayuda.seguro" />
    @if ((f.seguroAnual ?? 0) > 0) {
      <ca-number label="Personas que cubre" [min]="1" [max]="15" [value]="f.personasSeguro ?? 1" (valueChange)="set('personasSeguro', $event)" />
      <ca-number
        label="De ellas, con discapacidad"
        [min]="0"
        [max]="15"
        [value]="f.personasSeguroDiscapacidad ?? 0"
        (valueChange)="set('personasSeguroDiscapacidad', $event)"
      />
    }
    <ca-number
      label="Guardería, al año"
      unit="€"
      [min]="0"
      [value]="f.guarderiaAnual ?? 0"
      (valueChange)="set('guarderiaAnual', $event)"
      [help]="ayuda.guarderia"
    />
    <ca-number
      label="Formación, al año"
      unit="€"
      [min]="0"
      [value]="f.formacionAnual ?? 0"
      (valueChange)="set('formacionAnual', $event)"
      [help]="ayuda.formacion"
    />
  `,
})
export class CaFlexible {
  readonly valor = model.required<RetribucionFlexible>();
  protected readonly ayuda = AYUDA;
  protected set<K extends keyof RetribucionFlexible>(k: K, v: number): void {
    this.valor.update((f) => {
      const n = { ...f, [k]: v };
      // Valores de partida al empezar a rellenar un concepto: todos los meses o una persona; los días los escribe la persona.
      if (k === 'transporteMensual' && v > 0 && !f.mesesTransporte) n.mesesTransporte = 12;
      if (k === 'seguroAnual' && v > 0 && !f.personasSeguro) n.personasSeguro = 1;
      return n;
    });
  }
}

/** Texto breve de lo que supone la retribución flexible en el resultado. */
export function resumenFlexible(r: { total: number; ahorroIrpf: number; sujeto: number }): string {
  if (r.total <= 0) return '';
  const partes = [`${formatEur(r.total)} al año en especie`];
  partes.push(r.ahorroIrpf > 0 ? `${formatEur(r.ahorroIrpf)} menos de IRPF` : 'sin ahorro de IRPF');
  if (r.sujeto > 0) partes.push(`${formatEur(r.sujeto)} pasan de los límites y tributan`);
  return partes.join(' · ');
}
