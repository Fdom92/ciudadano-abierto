"""Pruebas de actualizar-verificaciones.py con feeds y listados de ejemplo (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("verif", Path(__file__).with_name("actualizar-verificaciones.py"))
verif = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verif)


def rss(*items):
    """items: (título, url, fecha RFC 822, [categorías])."""
    cuerpo = "".join(
        f"<item><title>{t}</title><link>{u}</link><pubDate>{f}</pubDate>{''.join(f'<category>{c}</category>' for c in cats)}</item>"
        for t, u, f, cats in items
    )
    return f'<?xml version="1.0"?><rss version="2.0"><channel>{cuerpo}</channel></rss>'.encode()


def airef(*items):
    """items: (título, url, «noviembre 13, 2026»)."""
    return "".join(
        f'<article class="elementor-post x"><p class="elementor-post__title"> <a href="{u}" > {t} </a></p>'
        f'<span class="elementor-post-date"> {f} </span></article>'
        for t, u, f in items
    ).encode()


NOV = "Mon, 30 Nov 2026 08:00:00 +0000"
OCT = "Mon, 05 Oct 2026 08:00:00 +0000"


class Pruebas(unittest.TestCase):
    def test_extrae_titulo_fecha_enlace_y_categorias(self):
        e = verif.analizar_rss(rss(("La tasa de paro &amp; la EPA", "https://www.newtral.es/a/", NOV, ["España"])))
        self.assertEqual(e[0]["titulo"], "La tasa de paro & la EPA")
        self.assertEqual(e[0]["fecha"], "2026-11-30")
        self.assertEqual(e[0]["categorias"], ["España"])

    def test_clasifica_por_principio_de_palabra(self):
        self.assertEqual(verif.pilar_de("Sube el precio del alquiler"), "vivienda")
        self.assertEqual(verif.pilar_de("La pensión media de jubilación"), "pensiones")
        self.assertIsNone(verif.pilar_de("Indra solo transmite datos provisionales"))

    def test_lee_listados_de_la_airef(self):
        e = verif.analizar_airef(airef(("Opinión sobre riesgos fiscales", "https://www.airef.es/es/x/", "junio 17, 2026")))
        self.assertEqual(e, [{"titulo": "Opinión sobre riesgos fiscales", "fecha": "2026-06-17", "url": "https://www.airef.es/es/x/"}])

    def test_reune_por_pilar_filtra_y_limita_por_fuente(self):
        datos = {
            ("newtral", "vivienda"): rss(*[(f"V{i}", f"https://n/{i}", NOV, []) for i in range(6)]),
            ("efe", "economia"): rss(
                ("El alquiler sube en Madrid", "https://e/1", OCT, ["España"]),
                ("El alquiler en Bogotá", "https://e/2", OCT, ["Colombia"]),
            ),
            ("airef", "opiniones"): airef(
                ("Opinión sobre la sostenibilidad de las pensiones", "https://www.airef.es/es/p/", "mayo 29, 2026"),
                ("Informe sobre el presupuesto de Asturias", "https://www.airef.es/es/a/", "mayo 29, 2026"),
            ),
        }
        p = verif.reunir(lambda fuente, clave: datos.get((fuente, clave)))
        fuentes = [e["fuente"] for e in p["vivienda"]]
        self.assertEqual(fuentes.count("newtral"), verif.POR_FUENTE)
        self.assertIn("https://e/1", [e["url"] for e in p["vivienda"]])
        self.assertNotIn("https://e/2", [e["url"] for e in p["vivienda"]])
        self.assertEqual([e["url"] for e in p["pensiones"]], ["https://www.airef.es/es/p/"])
        self.assertEqual(p["dinero"], [])
        self.assertNotIn("categorias", p["vivienda"][0])

    def test_rechaza_xml_con_entidades(self):
        with self.assertRaises(ValueError):
            verif.analizar_rss(b'<?xml version="1.0"?><!DOCTYPE r [<!ENTITY a "b">]><rss></rss>')


if __name__ == "__main__":
    unittest.main()
