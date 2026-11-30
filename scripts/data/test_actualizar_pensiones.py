"""Pruebas de actualizar-pensiones.py con un .xlsx mínimo generado en memoria (sin red)."""
import importlib.util
import io
import unittest
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location("pensiones", Path(__file__).with_name("actualizar-pensiones.py"))
pen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pen)

M = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'


def xlsx(filas, cabecera=""):
    """Libro con una hoja S_Total. Cada fila es una lista de valores (texto en línea o número)."""
    def celda(i, j, v):
        ref = chr(65 + j) + str(i + 1)
        if isinstance(v, str):
            return f'<c r="{ref}" t="inlineStr"><is><t>{v}</t></is></c>'
        return f'<c r="{ref}"><v>{v}</v></c>'
    hoja = cabecera + f'<worksheet {M}><sheetData>' + "".join(
        f'<row r="{i + 1}">' + "".join(celda(i, j, v) for j, v in enumerate(f) if v is not None) + "</row>" for i, f in enumerate(filas)
    ) + "</sheetData></worksheet>"
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        z.writestr("xl/workbook.xml", f'<workbook {M} {R}><sheets><sheet name="S_Total" sheetId="1" r:id="rId1"/></sheets></workbook>')
        z.writestr("xl/_rels/workbook.xml.rels",
                   '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                   '<Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>')
        z.writestr("xl/worksheets/sheet1.xml", hoja)
    return b.getvalue()


def fila(anio, mes, numero, media, num_jub, media_jub):
    return [anio, mes, numero, 0, media, 0, 0, 0, num_jub, 0, media_jub]


FILAS = [
    ["EVOLUCIÓN DE LAS PENSIONES EN VIGOR"],
    fila(2022, " 31 diciembre", 10009149, 1096.37, 6320939, 1261.37),
    fila(2023, " 31 diciembre", 10132479, 1199.8, 6445599, 1379.39),
    fila(2024, " 31 diciembre", 10294786, 1262.96, 6558073, 1450.92),
    [None, "1 noviembre", 10568107, 0, 1379.05, 0, 0, 0, 6787474, 0, 1580.58],
    fila(2022, " 31 diciembre", 0.88, 6.34, 1.51, 5.41),  # bloque de variaciones
]


class Pruebas(unittest.TestCase):
    def test_lee_la_hoja_y_toma_solo_el_31_de_diciembre(self):
        s = pen.filas_a_series(pen.leer_hoja(xlsx(FILAS), "S_Total"))
        self.assertEqual(s["pension-media"], [("2022", 1096.37), ("2023", 1199.8), ("2024", 1262.96)])
        self.assertEqual(s["numero-pensiones"][0], ("2022", 10009149))
        self.assertEqual(s["pension-media-jubilacion"][-1], ("2024", 1450.92))
        pen.validar(s)

    def test_rechaza_valores_fuera_de_rango(self):
        s = pen.filas_a_series(pen.leer_hoja(xlsx(FILAS[:4] + [fila(2025, " 31 diciembre", 1, 9.0, 1, 9.0)]), "S_Total"))
        with self.assertRaises(ValueError):
            pen.validar(s)

    def test_rechaza_xml_con_doctype(self):
        with self.assertRaises(ValueError):
            pen.leer_hoja(xlsx(FILAS, '<!DOCTYPE x [<!ENTITY a "b">]>'), "S_Total")


if __name__ == "__main__":
    unittest.main()
