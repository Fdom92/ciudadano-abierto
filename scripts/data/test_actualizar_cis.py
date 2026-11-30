"""Pruebas de actualizar-cis.py con tablas y páginas de ejemplo (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("cis", Path(__file__).with_name("actualizar-cis.py"))
cis = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cis)

PREGUNTA = ["¿Cuál es, a su juicio, el principal problema que existe actualmente en España? ¿Y el segundo? ¿Y el tercero?"]
NOMBRES = [f"Problema {i}" for i in range(12)]


class Pruebas(unittest.TestCase):
    def test_tabla_por_filas(self):
        filas = [PREGUNTA, ["Primer problema", "Segundo problema", "Tercer problema", "Total"]]
        filas += [[n, 30.0 - i, 5.0, 2.0, 40.0 - i] for i, n in enumerate(NOMBRES)]
        filas += [["Ninguno", 0.0, 1.0, 2.0, 0.0], ["(N)", 4016.0, 4016.0, 4016.0, 4016.0], ["Pregunta 14R"], ["¿Y cuál le afecta personalmente?"]]
        p = cis.problemas(filas)
        self.assertEqual(len(p), 12)
        self.assertNotIn("(N)", [x["nombre"] for x in p])
        self.assertEqual(cis.muestra(filas), 4016)
        self.assertEqual(p[0], {"nombre": "Problema 0", "primero": 30.0, "total": 40.0})

    def test_tabla_traspuesta(self):
        filas = [
            PREGUNTA,
            [None, *NOMBRES, "Ninguno"],
            ["Primer problema", *[1.0 + i for i in range(12)], 0.0],
            ["Segundo problema", *[1.0] * 12, 0.0],
            ["Tercer problema", *[1.0] * 12, 0.0],
            ["Total", *[10.0 + i for i in range(12)], 0.0],
            ["Pregunta 14R"],
        ]
        p = cis.problemas(filas)
        self.assertEqual(p[0], {"nombre": "Problema 11", "primero": 12.0, "total": 21.0})
        self.assertNotIn("Ninguno", [x["nombre"] for x in p])

    def test_solo_barometros_mensuales(self):
        listado = "".join(
            f'<a href="https://www.cis.es/es/w/avance-de-resultados-del-estudio-{n}-{s}">'
            for n, s in [
                ("3532", "bar%C3%B3metro-de-vivienda-2026-"),
                ("3584", "preelectoral-elecciones-generales-2026-"),
                ("3587", "bar%C3%B3metro-de-noviembre-2026-"),
                ("3582", "bar%C3%B3metro-de-octubre-2026-"),
            ]
        )
        self.assertEqual([e for e, _ in cis.avances_mensuales(listado)], ["3582", "3587"])

    def test_datos_del_avance(self):
        url = "https://www.cis.es/es/w/avance-de-resultados-del-estudio-3587-bar%C3%B3metro-de-noviembre-2026-"
        e = cis.datos_del_avance('<a href="/documents/d/guest/3587-multi_a-xlsx">', url)
        self.assertEqual(e, ("3587", "Barómetro de noviembre de 2026", "2026-11", "https://www.cis.es/documents/d/guest/3587-multi_a-xlsx"))


if __name__ == "__main__":
    unittest.main()
