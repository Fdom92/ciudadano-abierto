"""Pruebas de actualizar-euribor.py con un cubo de ejemplo (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("euribor", Path(__file__).with_name("actualizar-euribor.py"))
euribor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(euribor)


def cubo(n=14, valores=None):
    meses = [f"2025-{m:02d}" for m in range(1, 13)] + [f"2026-{m:02d}" for m in range(1, n - 11)]
    return {
        "class": "dataset",
        "id": ["freq", "int_rt", "geo", "time"],
        "size": [1, 1, 1, len(meses)],
        "updated": "2026-11-12T11:00:00+0100",
        "dimension": {"time": {"category": {"index": {m: i for i, m in enumerate(meses)}}}},
        "value": valores if valores is not None else {str(i): 2 + i / 100 for i in range(len(meses))},
    }


class Pruebas(unittest.TestCase):
    def test_serie_ordenada(self):
        s = euribor.serie(cubo(), "url")
        self.assertEqual(s["id"], "euribor-12m")
        self.assertEqual(s["labels"][0], "2025-01")
        self.assertEqual(s["labels"][-1], "2026-02")
        self.assertEqual(s["values"][-1], 2.13)
        self.assertEqual(s["updated"], "2026-11-12")

    def test_descarta_huecos(self):
        valores = {str(i): 2.0 for i in range(14) if i != 3}
        s = euribor.serie(cubo(valores=valores), "url")
        self.assertNotIn("2025-04", s["labels"])

    def test_rechaza_filtro_incompleto_o_serie_corta(self):
        c = cubo()
        c["size"][2] = 2
        with self.assertRaises(ValueError):
            euribor.serie(c, "url")
        with self.assertRaises(ValueError):
            euribor.serie(cubo(valores={"0": 2.0}), "url")


if __name__ == "__main__":
    unittest.main()
