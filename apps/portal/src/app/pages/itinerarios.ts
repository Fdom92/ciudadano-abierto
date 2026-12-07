import { derechoPorId, Enlace, Itinerario, PasoItinerario, tramitePorId } from '@ca/data-access';
import { TOOLS } from '@ca/search';

/** Un paso ya resuelto: lo que se pinta, sacado de la ficha verificada a la que remite. */
export interface PasoResuelto {
  tipo: PasoItinerario['tipo'];
  titulo: string;
  texto: string;
  /** Adónde seguir: la guía, la herramienta o la página de derechos. */
  enlace: Enlace;
  /** Solo los derechos: el artículo de la ley. */
  fuente?: Enlace;
}

/** Resuelve un paso contra su ficha. Devuelve `undefined` si la ficha no existe (lo vigila el test de los datos). */
export function resolverPaso(p: PasoItinerario): PasoResuelto | undefined {
  if (p.tipo === 'derecho') {
    const d = derechoPorId(p.ref);
    if (!d) return undefined;
    return {
      tipo: 'derecho',
      titulo: d.pregunta,
      texto: p.texto ?? d.respuesta[0],
      enlace: { label: 'Más derechos en Conoce tus Derechos', url: '../conoce-tus-derechos/' },
      fuente: { label: `${d.norma}, ${d.articulo}`, url: d.url },
    };
  }
  if (p.tipo === 'tramite') {
    const t = tramitePorId(p.ref);
    if (!t) return undefined;
    return { tipo: 'tramite', titulo: t.titulo, texto: p.texto ?? t.resumen, enlace: { label: 'Ver la guía paso a paso', url: `../tramites-facil/#/${t.id}` } };
  }
  const h = TOOLS.find((x) => x.id === p.ref);
  if (!h) return undefined;
  return { tipo: 'herramienta', titulo: h.name, texto: p.texto ?? h.problem, enlace: { label: `Abrir ${h.name}`, url: `../${h.id}/` } };
}

/** Las fases de un itinerario con sus pasos resueltos (los que no se resuelven se omiten). */
export function resolverItinerario(i: Itinerario): { titulo: string; pasos: PasoResuelto[] }[] {
  return i.fases.map((f) => ({ titulo: f.titulo, pasos: f.pasos.map(resolverPaso).filter((p): p is PasoResuelto => !!p) }));
}
