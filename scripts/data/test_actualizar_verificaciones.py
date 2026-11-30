"""Pruebas de actualizar-verificaciones.py con feeds RSS de ejemplo (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("verif", Path(__file__).with_name("actualizar-verificaciones.py"))
verif = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verif)


def rss(*items):
    cuerpo = "".join(f"<item><title>{t}</title><link>{u}</link><pubDate>{f}</pubDate></item>" for t, u, f in items)
    return f'<?xml version="1.0"?><rss version="2.0"><channel>{cuerpo}</channel></rss>'.encode()


class Pruebas(unittest.TestCase):
    def test_extrae_titulo_fecha_y_enlace(self):
        e = verif.analizar(rss(("La tasa de paro &amp; la EPA", "https://www.newtral.es/a/", "Mon, 30 Nov 2026 08:00:00 +0000")))
        self.assertEqual(e, [{"titulo": "La tasa de paro & la EPA", "fecha": "2026-11-30", "url": "https://www.newtral.es/a/"}])

    def test_agrupa_por_pilar_sin_duplicados_y_por_fecha(self):
        feeds = {
            "vivienda": rss(("A", "https://x/a", "Mon, 02 Nov 2026 08:00:00 +0000"), ("B", "https://x/b", "Mon, 30 Nov 2026 08:00:00 +0000")),
            "alquiler": rss(("B", "https://x/b", "Mon, 30 Nov 2026 08:00:00 +0000")),
        }
        p = verif.reunir(lambda fuente, etiqueta: feeds.get(etiqueta))
        self.assertEqual([e["titulo"] for e in p["vivienda"]], ["B", "A"])
        self.assertEqual(p["trabajo"], [])

    def test_rechaza_xml_con_entidades(self):
        with self.assertRaises(ValueError):
            verif.analizar(b'<?xml version="1.0"?><!DOCTYPE r [<!ENTITY a "b">]><rss></rss>')


if __name__ == "__main__":
    unittest.main()
