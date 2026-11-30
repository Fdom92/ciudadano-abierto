"""Lectura mínima de hojas .xlsx con la biblioteca estándar (sin dependencias), compartida por los scripts de datos.

Rechaza cualquier XML con DOCTYPE o entidades (un .xlsx válido nunca los lleva).
"""
import io
import re
import xml.etree.ElementTree as ET
import zipfile

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def columna(ref):
    """«C12» → 2 (índice desde 0)."""
    n = 0
    for ch in re.match(r"[A-Z]+", ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1


def xml(datos):
    """Analiza un XML del .xlsx. Un .xlsx válido nunca declara DOCTYPE: si aparece, se rechaza (evita entidades externas
    y expansiones de entidades)."""
    if b"<!DOCTYPE" in datos[:4096].upper() or b"<!ENTITY" in datos.upper():
        raise ValueError("XML con DOCTYPE o entidades: fichero rechazado")
    return ET.fromstring(datos)


def leer_hoja(xlsx_bytes, nombre):
    """Filas de una hoja como listas de valores (texto o número), leyendo el XML del .xlsx."""
    z = zipfile.ZipFile(io.BytesIO(xlsx_bytes))
    compartidas = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in xml(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            compartidas.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    libro = xml(z.read("xl/workbook.xml"))
    rid = next((s.get(REL) for s in libro.find("m:sheets", NS) if s.get("name") == nombre), None)
    if not rid:
        raise ValueError(f"No existe la hoja {nombre}")
    rels = xml(z.read("xl/_rels/workbook.xml.rels"))
    destino = next(r.get("Target") for r in rels if r.get("Id") == rid)
    ruta = destino.lstrip("/") if destino.startswith("/") else "xl/" + destino
    filas = []
    for fila in xml(z.read(ruta)).iter("{%s}row" % NS["m"]):
        valores = {}
        for c in fila.findall("m:c", NS):
            v = c.find("m:v", NS)
            t = c.get("t")
            if t == "inlineStr":
                texto = "".join(x.text or "" for x in c.iter("{%s}t" % NS["m"]))
            elif v is None:
                continue
            elif t == "s":
                texto = compartidas[int(v.text)]
            elif t in ("str", "b", "e"):
                texto = v.text
            else:
                texto = float(v.text)
            valores[columna(c.get("r"))] = texto
        filas.append([valores.get(i) for i in range(max(valores, default=-1) + 1)])
    return filas
