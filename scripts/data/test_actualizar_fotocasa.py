"""Pruebas de actualizar-fotocasa.py con una página de ejemplo (sin red)."""
import importlib.util
import json
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("foto", Path(__file__).with_name("actualizar-fotocasa.py"))
foto = importlib.util.module_from_spec(spec)
spec.loader.exec_module(foto)


def pagina(meses=30):
    periodos = [f"{2024 + i // 12}{i % 12 + 1:02d}01" for i in range(meses)]
    datos = {
        "provinces": [],
        "country": {
            "priceEvolution": {
                "sale": [{"period": p, "meanPriceSqm": 1500 + i} for i, p in enumerate(periodos)],
                "rent": [{"period": p, "meanPriceSqm": 10 + i / 10} for i, p in enumerate(periodos)],
            }
        },
    }
    return f"<html><script>var x=1;</script><script>{json.dumps(datos)}</script></html>"


class Pruebas(unittest.TestCase):
    def test_extrae_la_evolucion_mensual_de_espana(self):
        d = foto.extraer(pagina())
        self.assertEqual(d["sale"][0], ("2024-01", 1500.0))
        self.assertEqual(d["rent"][-1][0], "2026-06")
        foto.validar(d)

    def test_rechaza_series_cortas_o_fuera_de_rango(self):
        with self.assertRaises(ValueError):
            foto.validar(foto.extraer(pagina(10)))
        d = foto.extraer(pagina())
        d["rent"][3] = ("2024-04", 999.0)
        with self.assertRaises(ValueError):
            foto.validar(d)

    def test_falla_si_la_pagina_cambia(self):
        with self.assertRaises(ValueError):
            foto.extraer("<html><script>{}</script></html>")


if __name__ == "__main__":
    unittest.main()
