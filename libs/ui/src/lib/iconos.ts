/**
 * Iconos de línea (24 × 24) de Ciudadano Abierto y de cada herramienta del catálogo, dibujados para el proyecto y sin
 * dependencias. Cada entrada es el contenido de un <svg viewBox="0 0 24 24">. Los usan la cabecera (CaShell), el portal,
 * el icono de cada app (scripts/build-pages.mjs) y las imágenes de vista previa (scripts/og/generar-og.mjs).
 */

/** Logo de Ciudadano Abierto: monograma «ca» dentro de un círculo, con la «a» abierta. */
export const LOGO = '<circle cx="12" cy="12" r="9"/><path d="M11 9.6a2.8 2.8 0 1 0 0 4.8"/><path d="M16.6 9.6v4.8"/><path d="M16.6 12a2.4 2.4 0 1 1-2.4-2.4"/>';

export const ICONOS: Record<string, string> = {
  // Gráfica de barras con eje.
  'observatorio-espana': '<path d="M4 20h16"/><path d="M7 16v-5"/><path d="M12 16V6"/><path d="M17 16v-8"/>',
  // Ayuntamiento: frontón, columnas y escalón.
  'observatorio-municipal': '<path d="M3 9l9-5 9 5"/><path d="M5 9h14"/><path d="M6 9v8M10 9v8M14 9v8M18 9v8"/><path d="M4 20h16"/>',
  // Nómina: hoja con líneas y un importe.
  'mi-nomina': '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 14h7M9 17h4"/>',
  // Casa con un porcentaje.
  'mi-hipoteca':
    '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 17l4-4"/><circle cx="10" cy="13.2" r=".6"/><circle cx="14" cy="16.8" r=".6"/>',
  // Cesta de la compra.
  'mi-poder-adquisitivo': '<path d="M4 9h16l-1.6 10H5.6z"/><path d="M8 9l3-5M16 9l-3-5"/><path d="M9 13v3M12 13v3M15 13v3"/>',
  // Cartera.
  'economia-familiar': '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4z"/><path d="M4 7l11-3v3"/><path d="M15 12h5v4h-5a2 2 0 0 1 0-4z"/>',
  // Maletín.
  'mi-autonomo': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/><path d="M11 12v2h2v-2"/>',
  // Hucha.
  'ahorrar-con-cabeza':
    '<path d="M5 11a7 6 0 0 1 13-3h1.5v3l1.5 1v3l-2 .5-1.5 3.5H15v-2h-5v2H7.5L6 16a6 6 0 0 1-1-5z"/><path d="M10 7.5h3.5"/><circle cx="15.5" cy="11" r=".5"/>',
  // Botiquín.
  'hogar-preparado': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M12 10.5v6M9 13.5h6"/>',
  // Rayo.
  'mi-luz': '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  // Salvavidas.
  'ayudas-a-mi-alcance':
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M14.5 14.5L18 18M18 6l-3.5 3.5M9.5 14.5L6 18"/>',
  // Balanza.
  'conoce-tus-derechos': '<path d="M12 4v16M8 20h8"/><path d="M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/><path d="M19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  // Carpeta de trámites con marca de hecho.
  'tramites-facil': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 13l2.5 2.5 4.5-5"/>',
};
