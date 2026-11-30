"""Actualiza las series anuales de pensiones contributivas en data/calidad.json desde la Seguridad Social.

Fuente: libro «Evolución mensual de las pensiones» (INSS), hoja S_Total, valores a 31 de diciembre de cada año.
La página enlaza cada mes un .xlsx nuevo; el script localiza el enlace vigente, lo descarga y lo lee con la
biblioteca estándar (sin dependencias).

Uso:
  python scripts/data/actualizar-pensiones.py data/calidad.json
  python scripts/data/actualizar-pensiones.py data/calidad.json --entrada libro.xlsx   # sin red

Si la descarga o la validación fallan, no modifica el fichero y termina con error.
"""
import argparse
import datetime
import html
import io
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

WEB = "https://www.seg-social.es"
PAGINA = WEB + "/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/Estadisticas/EST23/e558ff85-1ef3-4c85-b609-8ffb8567c923"
HOJA = "S_Total"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}

# id de la serie → (columna de la hoja S_Total, nombre, unidad, nota)
SERIES = {
    "pension-media": (4, "Pensión contributiva media", "€/mes",
                      "Importe medio mensual de todas las pensiones contributivas en vigor a 31 de diciembre "
                      "(jubilación, incapacidad, viudedad, orfandad y favor de familiares). Se cobra en 14 pagas."),
    "pension-media-jubilacion": (10, "Pensión media de jubilación", "€/mes",
                                 "Importe medio mensual de las pensiones contributivas de jubilación en vigor a 31 de diciembre. "
                                 "Se cobra en 14 pagas."),
    "numero-pensiones": (2, "Pensiones contributivas en vigor", "pensiones",
                         "Número de pensiones contributivas en vigor a 31 de diciembre. Una persona puede cobrar más de una."),
}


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


def filas_a_series(filas):
    """Valores a 31 de diciembre de cada año: {id: [(año, valor), ...]}. Ignora meses sueltos y filas de variación."""
    out = {k: [] for k in SERIES}
    vistos = set()
    for f in filas:
        if len(f) < 11 or not isinstance(f[0], (int, float)) or "diciembre" not in str(f[1] or ""):
            continue
        anio = str(int(f[0]))
        if anio in vistos:  # el segundo bloque de la hoja son variaciones porcentuales
            continue
        vistos.add(anio)
        for k, (col, *_rest) in SERIES.items():
            v = f[col]
            if isinstance(v, (int, float)):
                out[k].append((anio, round(v, 2)))
    return out


def validar(series):
    for k, pares in series.items():
        if len(pares) < 3:
            raise ValueError(f"{k}: menos de tres años")
        anios = [int(a) for a, _ in pares]
        if anios != sorted(anios):
            raise ValueError(f"{k}: años desordenados")
    for a, v in series["pension-media"]:
        if not 500 < v < 5000:
            raise ValueError(f"pension-media {a}: valor fuera de rango ({v})")


def enlace_libro(pagina_html):
    m = re.search(r'href="([^"]+LIBRO[^"]+\.xlsx[^"]*)"', pagina_html)
    if not m:
        raise ValueError("No se encontró el enlace al libro de pensiones")
    return urljoin(WEB, html.unescape(m.group(1)))


def descargar(url):
    with urlopen(Request(url, headers=UA), timeout=120) as r:
        return r.read()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("--entrada")
    a = ap.parse_args()
    if a.entrada:
        xlsx, url = Path(a.entrada).read_bytes(), PAGINA
    else:
        url = enlace_libro(descargar(PAGINA).decode("utf-8", "ignore"))
        xlsx = descargar(url)
    series = filas_a_series(leer_hoja(xlsx, HOJA))
    validar(series)
    ruta = Path(a.destino)
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    hoy = datetime.date.today().isoformat()
    for k, (_c, nombre, unidad, nota) in SERIES.items():
        nueva = {
            "id": k,
            "name": nombre,
            "values": [v for _, v in series[k]],
            "labels": [a for a, _ in series[k]],
            "unit": unidad,
            "sourceUrl": PAGINA,
            "sourceLabel": "Seguridad Social · Evolución mensual de las pensiones",
            "note": nota,
            "topic": "Pensiones",
            "updated": hoy,
        }
        i = next((j for j, s in enumerate(datos["series"]) if s["id"] == k), None)
        if i is None:
            datos["series"].append(nueva)
        else:
            datos["series"][i] = nueva
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Pensiones actualizadas:", ", ".join(f"{k} {series[k][0][0]}–{series[k][-1][0]}" for k in SERIES))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
