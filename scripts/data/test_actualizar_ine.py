"""Pruebas de actualizar-ine.py con respuestas de ejemplo con el formato de la API del INE (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("ine", Path(__file__).with_name("actualizar-ine.py"))
ine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ine)


def respuesta(obs):
    return {"COD": "EPA", "Nombre": "ejemplo", "Data": [{"Anyo": a, "FK_Periodo": 18 + t, "Valor": v} for a, t, v in obs]}


def calidad():
    base = lambda i: {"id": i, "name": i, "unit": "u", "labels": ["2025 T4"], "values": [1.0], "updated": "2026-11-27", "note": "n"}
    return {"series": [base(i) for i in ine.SERIES] + [{"id": "otra", "labels": ["x"], "values": [9]}]}


class Pruebas(unittest.TestCase):
    def test_convierte_trimestres_y_ordena(self):
        e, v = ine.a_serie(respuesta([(2026, 1, 3.0), (2025, 4, 2.0), (2026, 2, None)]))
        self.assertEqual(e, ["2025 T4", "2026 T1", "2026 T2"])
        self.assertEqual(v, [2.0, 3.0, None])

    def test_actualiza_solo_las_series_previstas_y_conserva_metadatos(self):
        r = ine.actualizar(calidad(), lambda c: respuesta([(2025, 4, 1.0), (2026, 1, 5.0)]), "2026-12-01")
        s = {x["id"]: x for x in r["series"]}
        self.assertEqual(s["paro-trimestral"]["values"], [1.0, 5.0])
        self.assertEqual(s["paro-trimestral"]["updated"], "2026-12-01")
        self.assertEqual(s["paro-trimestral"]["note"], "n")
        self.assertEqual(s["otra"]["values"], [9])

    def test_rechaza_respuestas_sospechosas(self):
        with self.assertRaises(ValueError):
            ine.a_serie({"Data": []})
        with self.assertRaises(ValueError):
            ine.a_serie(respuesta([(2026, 7, 1.0)]))
        with self.assertRaises(ValueError):
            ine.actualizar(calidad(), lambda c: respuesta([(2024, 1, 1.0)]), "2026-12-01")

    def test_no_marca_fecha_si_no_hay_cambios(self):
        r = ine.actualizar(calidad(), lambda c: respuesta([(2025, 4, 1.0)]), "2026-12-01")
        self.assertEqual(r["series"][0]["updated"], "2026-11-27")


if __name__ == "__main__":
    unittest.main()
