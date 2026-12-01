import { Descendiente, Discapacidad, EJERCICIO, EntradaNomina, RetribucionFlexible, SituacionFamiliar } from '@ca/calculators';
import { Option } from '@ca/ui';

/** Datos simplificados del formulario; se traducen a la entrada del algoritmo AEAT. */
export interface Persona {
  brutoAnual: number;
  pagas: 12 | 14;
  duracion: 'indefinido' | 'temporal';
  anioNacimiento: number;
  situacionFamiliar: SituacionFamiliar;
  hijos: number;
  hijosMenores3: number;
  hijosCompartidos: boolean;
  discapacidad: Discapacidad;
  movilidadGeografica: boolean;
  /** Parte del bruto que se cobra en especie (vacío: todo en dinero). */
  flexible: RetribucionFlexible;
}

export const PERSONA_INICIAL: Persona = {
  brutoAnual: 30000,
  pagas: 14,
  duracion: 'indefinido',
  anioNacimiento: 1990,
  situacionFamiliar: 3,
  hijos: 0,
  hijosMenores3: 0,
  hijosCompartidos: false,
  discapacidad: 'ninguna',
  movilidadGeografica: false,
  flexible: {},
};

export const PAGAS: Option<12 | 14>[] = [
  { value: 14, label: '14 pagas (12 + 2 extra)' },
  { value: 12, label: '12 pagas (extras prorrateadas)' },
];
export const DURACION: Option<'indefinido' | 'temporal'>[] = [
  { value: 'indefinido', label: 'Indefinido' },
  { value: 'temporal', label: 'Temporal' },
];
export const SITUACION: Option<SituacionFamiliar>[] = [
  { value: 3, label: 'Otras situaciones (la más habitual)' },
  { value: 2, label: 'Con cónyuge a cargo de rentas bajas' },
  { value: 1, label: 'Monoparental con hijos a cargo' },
];
export const DISCAPACIDAD: Option<Discapacidad>[] = [
  { value: 'ninguna', label: 'Sin discapacidad' },
  { value: '33a65', label: 'Entre el 33 % y el 65 %' },
  { value: 'desde65', label: 'Igual o superior al 65 %' },
];

export function aEntrada(p: Persona): EntradaNomina {
  const menores3 = Math.min(p.hijosMenores3, p.hijos);
  const descendientes: Descendiente[] = Array.from({ length: p.hijos }, (_, i) => ({
    // Año representativo: menor de 3 años o entre 3 y 24 años en el ejercicio.
    anioNacimiento: i < menores3 ? EJERCICIO - 1 : EJERCICIO - 10,
    porEntero: !p.hijosCompartidos,
  }));
  return {
    brutoAnual: p.brutoAnual,
    pagas: p.pagas,
    duracion: p.duracion,
    anioNacimiento: p.anioNacimiento,
    situacionFamiliar: p.situacionFamiliar,
    descendientes,
    discapacidad: p.discapacidad,
    movilidadGeografica: p.movilidadGeografica,
    flexible: p.flexible,
  };
}
