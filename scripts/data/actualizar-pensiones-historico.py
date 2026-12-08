"""Series largas de pensión media (a 1 de diciembre) desde el «Histórico de estadísticas de pensiones» de la Seguridad Social.

Para cada año desde 2008, busca en el histórico el fichero de diciembre de «Pensiones por CCAA y provincias» (total sistema)
y lee la fila TOTAL: pensión media de todas las clases y de jubilación. El formato de la hoja cambió en 2020; las columnas se
localizan por su cabecera.

Estas cifras son a 1 de diciembre; el libro «Evolución mensual de las pensiones» (actualizar-pensiones.py) da las de 31 de
diciembre desde 2022, que difieren unas décimas. Por eso son series distintas y no se empalman.

Se ejecuta a mano (los años cerrados no cambian):
  python scripts/data/actualizar-pensiones-historico.py data/calidad.json

Si falla un año, no modifica el fichero y termina con error.
"""
import argparse
import datetime
import html
import io
import json
import re
import sys
import zipfile
from pathlib import Path
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).parent))
from hojas import leer_hoja  # noqa: E402

WEB = "https://www.seg-social.es"
HISTORICO = WEB + "/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/Estadisticas/EST23/2575"
UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}
PRIMER_ANIO = 2008
NOTA = ("Importe medio mensual de las pensiones contributivas en vigor a 1 de diciembre de cada año, antes de la revalorización "
        "del año siguiente. Se cobra en 14 pagas. Fichero de diciembre de «Pensiones por CCAA y provincias» del histórico de la "
        "Seguridad Social. Difiere en unas décimas de la cifra a 31 de diciembre del libro de evolución mensual.")
SERIES = {
    "pension-media-1dic": ("TOTAL PENSIONES", "Pensión contributiva media a 1 de diciembre",
                           NOTA + " Incluye jubilación, incapacidad, viudedad, orfandad y favor de familiares."),
    "pension-media-jubilacion-1dic": ("JUBILACI", "Pensión media de jubilación a 1 de diciembre", NOTA),
}


def medias_total(filas, anio):
    """{id: pensión media} de la fila de total de la hoja de diciembre de `anio`. Hay tres formatos (hasta 2019, 2020-2023 y
    desde 2024): cambian el orden de las clases y si cada clase ocupa dos columnas (Número, P. media) o tres (con Importe)."""
    def texto(c):
        return str(c or "").upper()
    if not any(f"1 DE DICIEMBRE DE {anio}" in texto(c) for f in filas[:10] for c in f):
        raise ValueError(f"{anio}: la hoja no es la de 1 de diciembre")
    i = next((i for i, f in enumerate(filas) if any("JUBILACI" in texto(c) for c in f)), None)
    total = next((f for f in filas if f and texto(f[0]).strip() in ("TOTAL", "TOTAL SISTEMA")
                  and len(f) > 2 and isinstance(f[1], (int, float))), None)
    if i is None or i + 1 >= len(filas) or not total:
        raise ValueError(f"{anio}: no se encuentra la cabecera o la fila de total")
    cabecera, subcabecera = filas[i], filas[i + 1]
    out = {}
    for id_, (rotulo, *_r) in SERIES.items():
        col = next(j for j, c in enumerate(cabecera) if rotulo in texto(c))
        media = next(j for j in range(col, len(subcabecera)) if "MEDIA" in texto(subcabecera[j]))
        v = total[media]
        if not isinstance(v, (int, float)) or not 300 < v < 5000:
            raise ValueError(f"{anio}: pensión media fuera de rango ({v})")
        out[id_] = round(v, 2)
    return out


def descargar(url):
    with urlopen(Request(url if url.startswith("http") else WEB + url, headers=UA), timeout=120) as r:
        return r.read()


def enlaces(url):
    h = descargar(url).decode("utf-8", "ignore")
    return [(re.sub(r"<[^>]+>|\s+", " ", t).strip(), html.unescape(u)) for u, t in re.findall(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', h, re.S)]


def ficheros(url, profundidad=0):
    """Enlaces .xlsx bajo una página del histórico, siguiendo solo las secciones de pensiones en vigor por CCAA."""
    base = url.split("?")[0]
    out = []
    for texto, u in enlaces(url):
        ruta = u.split("?")[0]
        if "connect/wss/" in u and ruta.endswith(".xlsx"):
            out.append(u)
        elif (base in u and len(ruta) > len(base) and "!ut" not in u and profundidad < 3 and texto
              and re.search(r"vigor|CCAA|Total sistema", texto, re.I)):
            out.extend(ficheros(u, profundidad + 1))
    return out


def fichero_diciembre(anio, paginas):
    pagina = next((u for t, u in paginas if re.fullmatch(rf"Año\s+{anio}", t)), None)
    if not pagina:
        return None
    patron = re.compile(rf"(%28|\()12{anio}(%29|\))|{anio}12\.xlsx$")
    return next((u for u in ficheros(pagina) if patron.search(u.split("?")[0])), None)


def hoja(xlsx):
    nombres = re.findall(r'<sheet [^>]*name="([^"]+)"', zipfile.ZipFile(io.BytesIO(xlsx)).read("xl/workbook.xml").decode())
    return leer_hoja(xlsx, next((n for n in ("CA2", "CA_Total sistema") if n in nombres), nombres[0]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("destino")
    a = ap.parse_args()
    paginas = enlaces(HISTORICO)
    datos = {k: [] for k in SERIES}
    urls = {}
    for anio in range(PRIMER_ANIO, datetime.date.today().year + 1):
        url = fichero_diciembre(anio, paginas)
        if not url:
            if anio < datetime.date.today().year:
                raise ValueError(f"No se encuentra el fichero de diciembre de {anio}")
            continue  # diciembre del año en curso aún no publicado
        for k, v in medias_total(hoja(descargar(url)), anio).items():
            datos[k].append((str(anio), v))
        urls[str(anio)] = WEB + url.split("?")[0] if url.startswith("/") else url.split("?")[0]
    ruta = Path(a.destino)
    calidad = json.loads(ruta.read_text(encoding="utf-8"))
    hoy = datetime.date.today().isoformat()
    for k, (_r, nombre, nota) in SERIES.items():
        nueva = {"id": k, "name": nombre, "labels": [y for y, _ in datos[k]], "values": [v for _, v in datos[k]], "unit": "€/mes",
                 "sourceUrl": HISTORICO, "sourceLabel": "Seguridad Social · Histórico de estadísticas de pensiones", "note": nota,
                 "topic": "Pensiones", "updated": hoy, "sources": [{"label": f"Diciembre de {y}", "url": u} for y, u in urls.items()]}
        i = next((j for j, s in enumerate(calidad["series"]) if s["id"] == k), None)
        if i is None:
            calidad["series"].append(nueva)
        else:
            calidad["series"][i] = nueva
    ruta.write_text(json.dumps(calidad, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Pensiones a 1 de diciembre:", ", ".join(f"{k} {datos[k][0][0]}–{datos[k][-1][0]}" for k in SERIES))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
