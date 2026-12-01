/**
 * Contenido leído en fuentes oficiales (derechos, trámites, kit de emergencia), desde la capa de datos (`data/contenido/`).
 * Es el único punto del código que lee esos ficheros: las apps importan estas constantes, nunca el JSON.
 * Para corregir o añadir una ficha se edita el JSON (ver `data/README.md`).
 */
import derechos from '@ca/datos/contenido/derechos.json';
import kit from '@ca/datos/contenido/kit-emergencia.json';
import tramites from '@ca/datos/contenido/tramites.json';

export interface Enlace {
  label: string;
  url: string;
}

/** Un derecho con el artículo exacto de la ley que lo recoge. */
export interface Derecho {
  id: string;
  tema: 'Permisos' | 'Nacimiento y cuidado' | 'Jornada y vacaciones' | 'Despido' | 'Alquiler de vivienda' | 'Compras';
  pregunta: string;
  respuesta: string[];
  norma: string;
  articulo: string;
  url: string;
  /** Palabras con las que la gente busca este derecho. */
  palabras: string[];
}

/** Guía paso a paso de un trámite. */
export interface Tramite {
  id: string;
  titulo: string;
  /** Una frase: para qué sirve. */
  resumen: string;
  organismo: string;
  queEs: string[];
  quien: string[];
  necesitas: string[];
  pasos: string[];
  aTener: string[];
  enlaces: Enlace[];
  /** Páginas oficiales de las que sale la guía. */
  fuentes: Enlace[];
  revisado: string;
  palabras: string[];
}

/** Elemento del kit de emergencia: para quedarse en casa o para evacuar. */
export interface KitItem {
  id: string;
  texto: string;
  grupo: 'casa' | 'evacuacion';
}

export const DERECHOS = derechos.elementos as Derecho[];
export const TRAMITES: Tramite[] = tramites.elementos;
export const KIT = kit.elementos as KitItem[];
export const KIT_FUENTE: Enlace = { label: kit.fuente.titulo, url: kit.fuente.url };
/** Todas las fuentes del kit: la principal y las que lo contrastan. */
export const KIT_FUENTES: Enlace[] = [KIT_FUENTE, ...kit.fuentesAdicionales.map((f) => ({ label: f.titulo, url: f.url }))];

/** La guía de un trámite por su identificador (el de su dirección, `#/renovar-dni`). */
export const tramitePorId = (id: string | null | undefined): Tramite | undefined => TRAMITES.find((t) => t.id === id);
