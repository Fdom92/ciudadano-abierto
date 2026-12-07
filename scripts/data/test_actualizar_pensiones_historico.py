"""Pruebas de actualizar-pensiones-historico.py con filas de los dos formatos de hoja del histórico (sin red)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("hist", Path(__file__).with_name("actualizar-pensiones-historico.py"))
hist = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hist)

SUBCAB = [None] + ["Número", "P.media"] * 6
ANTIGUO = [  # formato hasta 2019: la columna de total va al final (CA2(122009).xlsx)
    ["PENSIONES EN VIGOR A 1 DE DICIEMBRE DE 2009"], ["TOTAL SISTEMA"],
    ["COMUNIDAD AUTÓNOMA", "INCAPACIDAD PERMANENTE", None, "JUBILACIÓN", None, "VIUDEDAD", None, "ORFANDAD", None,
     "FAVOR DE FAMILIARES", None, "TOTAL PENSIONES"], SUBCAB,
    ["ANDALUCÍA", 207626.0, 782.07, 728868.0, 788.87, 370291.0, 532.13, 54753.0, 323.13, 7522.0, 430.94, 1369060.0, 697.8],
    ["TOTAL", 930881.0, 835.84, 5087586.0, 861.49, 2281270.0, 556.28, 266546.0, 341.2, 37836.0, 449.41, 8604119.0, 759.86],
]
NUEVO = [  # formato desde 2020: la columna de total va primero (CA202212.xlsx)
    ["INSTITUTO NACIONAL DE LA SEGURIDAD SOCIAL"], ["PENSIONES EN VIGOR A 1 DE DICIEMBRE DE 2022\n según comunidad autónoma"], ["TOTAL SISTEMA"],
    ["COMUNIDAD AUTÓNOMA \nY PROVINCIA", "TOTAL PENSIONES", None, "INCAPACIDAD PERMANENTE", None, "JUBILACIÓN", None, "VIUDEDAD"], SUBCAB,
    ["TOTAL", 9994836.0, 1094.8650683122764, 949781.0, 1034.523412144484, 6302297.0, 1259.7914754287208, 2356613.0, 781.67],
]

DESDE_2024 = [  # formato desde 2024: tres columnas por clase y fila «Total sistema» (CA202412.xlsx)
    [None, None, "INSTITUTO NACIONAL DE LA SEGURIDAD SOCIAL"], [], ["Pensiones contributivas del Sistema de la Seguridad Social en vigor a 1 de diciembre de 2024"],
    ["TOTAL SISTEMA"], [None, "Total pensiones", None, None, "Incapacidad Permanente", None, None, "Jubilación"],
    [None, "Número", "Importe\n(€)", "P. media\n(€/mes)", "Número", "Importe\n(€)", "P. media\n(€/mes)", "Número", "Importe\n(€)", "P. media\n(€/mes)"],
    ["Total sistema", 10281477.0, 12974211473.19, 1261.90152185235, 995503.0, 1160752505.86, 1165.99598982624, 6546721.0, 9491844496.62, 1449.86238097209],
]


class Pruebas(unittest.TestCase):
    def test_formato_antiguo(self):
        self.assertEqual(hist.medias_total(ANTIGUO, 2009), {"pension-media-1dic": 759.86, "pension-media-jubilacion-1dic": 861.49})

    def test_formato_nuevo(self):
        self.assertEqual(hist.medias_total(NUEVO, 2022), {"pension-media-1dic": 1094.87, "pension-media-jubilacion-1dic": 1259.79})

    def test_formato_desde_2024(self):
        self.assertEqual(hist.medias_total(DESDE_2024, 2024), {"pension-media-1dic": 1261.9, "pension-media-jubilacion-1dic": 1449.86})

    def test_rechaza_otra_fecha_o_valores_absurdos(self):
        with self.assertRaises(ValueError):
            hist.medias_total(ANTIGUO, 2010)
        roto = [f[:] for f in NUEVO]
        roto[-1][2] = 12.0
        with self.assertRaises(ValueError):
            hist.medias_total(roto, 2022)


if __name__ == "__main__":
    unittest.main()
