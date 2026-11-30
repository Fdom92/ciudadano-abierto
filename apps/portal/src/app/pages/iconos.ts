/**
 * Iconos de línea (24 × 24, trazo 1,8) de cada herramienta del catálogo. Dibujados para el portal; sin dependencias.
 * Cada entrada es el contenido de un <svg viewBox="0 0 24 24">.
 */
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
  // Reloj de arena.
  'mi-jubilacion': '<path d="M7 3h10M7 21h10"/><path d="M8 3c0 5 8 5 8 9s-8 4-8 9"/><path d="M16 3c0 5-8 5-8 9s8 4 8 9"/>',
  // Cartera.
  'economia-familiar': '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4z"/><path d="M4 7l11-3v3"/><path d="M15 12h5v4h-5a2 2 0 0 1 0-4z"/>',
  // Maletín.
  'mi-autonomo': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/><path d="M11 12v2h2v-2"/>',
  // Libro abierto.
  'aprende-finanzas': '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5"/><path d="M12 6c2-1.5 5-2 8-1.5V19c-3-.5-6 0-8 1.5"/><path d="M12 6v14.5"/>',
  // Botiquín.
  'hogar-preparado': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M12 10.5v6M9 13.5h6"/>',
  // Sol.
  'mi-energia':
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  // Tique con borde dentado.
  'mi-factura': '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 11.5h6M9 15h3"/>',
  // Salvavidas.
  'ayudas-a-mi-alcance':
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M14.5 14.5L18 18M18 6l-3.5 3.5M9.5 14.5L6 18"/>',
  // Balanza.
  'conoce-tus-derechos': '<path d="M12 4v16M8 20h8"/><path d="M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/><path d="M19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  // Carpeta de trámites con marca de hecho.
  'tramites-facil': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 13l2.5 2.5 4.5-5"/>',
};
