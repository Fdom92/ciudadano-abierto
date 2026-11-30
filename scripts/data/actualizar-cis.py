"""Actualiza data/percepcion.json con los principales problemas de España según el barómetro mensual del CIS.

Fuente: «avance de resultados» de los barómetros mensuales enlazados en el listado del CIS y su fichero de respuesta múltiple
(hoja «Resultados», pregunta «¿Cuál es, a su juicio, el principal problema que existe actualmente en España? ¿Y el segundo? ¿Y el
tercero?»). Se guarda, por barómetro, el porcentaje que cita cada problema como primero y entre los tres principales. Los
barómetros ya guardados no se vuelven a descargar; los que falten del listado se añaden, para ver la evolución.

Uso:
  python scripts/data/actualizar-cis.py data/percepcion.json
  python scripts/data/actualizar-cis.py data/percepcion.json --avance URL   # un barómetro concreto (su página de avance)
  python scripts/data/actualizar-cis.py data/percepcion.json --entrada multi.xlsx --estudio 3587 --titulo "Barómetro de noviembre 2026" --url URL
"""
import argparse
import datetime
import html
import json
import re
import sys
import time
import unicodedata
from pathlib import Path
from urllib.error import URLError
from urllib.parse import unquote, urljoin
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).parent))
from hojas import leer_hoja  # noqa: E402  (lector .xlsx compartido)

WEB = "https://www.cis.es"
LISTADO = WEB + "/es/avance-de-resultados"
UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}
PREGUNTA = "principal problema que existe actualmente en España"
# Filas que no son problemas: respuestas residuales y el tamaño de la muestra «(N)».
NO_PROBLEMAS = ("Ninguno", "N.S.", "N.C.", "Otras respuestas", "(N)")
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]


def descargar(url, intentos=3):
    """Descarga con pausa; el servidor del CIS corta a veces la conexión, así que se reintenta con espera creciente."""
    for i in range(intentos):
        time.sleep(1 + 4 * i)
        try:
            with urlopen(Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except (URLError, ConnectionError) as e:
            if i == intentos - 1:
                raise
            print(f"Aviso: {url}: {e}; reintento", file=sys.stderr)


def plano(t):
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if not unicodedata.combining(c))


MES_RE = r"bar[^-]*metro-de-(" + "|".join(MESES) + r")-(\d{4})"


def avances_mensuales(listado):
    """[(estudio, url)] de los barómetros mensuales del listado, del más antiguo al más reciente (no los temáticos ni los preelectorales)."""
    enlaces = re.findall(r'href="(https://www\.cis\.es/es/w/avance-de-resultados-del-estudio-(\d+)-[^"]+)"', listado)
    vistos = {}
    for u, n in enlaces:
        if re.search(MES_RE + r"-?$", plano(unquote(u))):
            vistos[n] = u
    if not vistos:
        raise ValueError("No se encontró ningún barómetro mensual en el listado del CIS")
    return sorted(vistos.items(), key=lambda x: int(x[0]))


def datos_del_avance(pagina, url):
    """(estudio, título, mes «AAAA-MM», url del Excel de respuesta múltiple) a partir de la página de avance."""
    estudio = re.search(r"estudio-(\d+)-", url).group(1)
    m = re.search(MES_RE, plano(unquote(url)))
    mes = f"{m.group(2)}-{MESES.index(m.group(1)) + 1:02d}" if m else ""
    titulo = f"Barómetro de {m.group(1)} de {m.group(2)}" if m else f"Estudio {estudio}"
    xlsx = re.search(r'href="(/documents/d/guest/' + estudio + r'-multi[^"]*)"', pagina)
    if not xlsx:
        raise ValueError(f"El avance del estudio {estudio} no enlaza el fichero de respuesta múltiple")
    return estudio, titulo, mes, urljoin(WEB, html.unescape(xlsx.group(1)))


def muestra(filas):
    """Tamaño de la muestra («(N)») de la pregunta de problemas, si la tabla lo incluye."""
    inicio = next((i for i, f in enumerate(filas) if any(isinstance(c, str) and PREGUNTA in c for c in f)), None)
    for f in filas[inicio + 1 : inicio + 80] if inicio is not None else []:
        if f and isinstance(f[0], str) and f[0].strip() == "(N)":
            n = next((c for c in f[1:] if isinstance(c, (int, float))), None)
            return int(n) if n else None
        if f and any(isinstance(c, str) and c.strip() == "(N)" for c in f[:1]):
            return None
    return None


def problemas(filas):
    """[{nombre, primero, total}] de la pregunta de los tres principales problemas, en el orden del CIS (de más a menos citado)."""
    inicio = next((i for i, f in enumerate(filas) if any(isinstance(c, str) and PREGUNTA in c for c in f)), None)
    if inicio is None:
        raise ValueError("No se encontró la pregunta de los principales problemas")
    out = []
    for f in filas[inicio + 1 :]:
        vals = [c for c in f if c not in (None, "")]
        if not vals:
            if out:
                break
            continue
        if isinstance(vals[0], str) and any(isinstance(v, str) and PREGUNTA in v for v in vals[1:]):
            break
        if isinstance(vals[0], str) and len(vals) >= 5 and all(isinstance(v, (int, float)) for v in vals[1:5]):
            nombre = vals[0].strip()
            if nombre in NO_PROBLEMAS or vals[4] > 100:
                continue
            if nombre in ("Primer problema", "Segundo problema", "Tercer problema", "Total"):
                # Es la variante traspuesta: se lee por columnas.
                out = []
                break
            out.append({"nombre": nombre, "primero": round(vals[1], 1), "total": round(vals[4], 1)})
        elif out:
            break
    if not out:
        out = problemas_en_columnas(filas[inicio + 1 : inicio + 12])
    if len(out) < 10 or not any(p["total"] > 10 for p in out):
        raise ValueError("La tabla de problemas no tiene el formato esperado")
    return out


def problemas_en_columnas(filas):
    """Variante traspuesta (algunos barómetros): una fila con los problemas y filas «Primer problema»… «Total» con los porcentajes."""
    cabecera = next((f for f in filas if sum(isinstance(c, str) for c in f) >= 5), None)
    fila = {str(f[0] if f and f[0] is not None else next((c for c in f if c is not None), "")).strip(): f for f in filas if f}
    primero, total = fila.get("Primer problema"), fila.get("Total")
    if not cabecera or not primero or not total:
        return []
    out = []
    for j, nombre in enumerate(cabecera):
        if not isinstance(nombre, str) or nombre.strip() in NO_PROBLEMAS:
            continue
        p = primero[j] if j < len(primero) else None
        t = total[j] if j < len(total) else None
        if isinstance(p, (int, float)) and isinstance(t, (int, float)) and t <= 100:
            out.append({"nombre": nombre.strip(), "primero": round(p, 1), "total": round(t, 1)})
    return sorted(out, key=lambda x: x["total"], reverse=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("--avance")
    ap.add_argument("--entrada")
    ap.add_argument("--estudio")
    ap.add_argument("--titulo")
    ap.add_argument("--mes", default="")
    ap.add_argument("--url")
    a = ap.parse_args()
    ruta = Path(a.destino)
    datos = json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {"barometros": []}
    guardados = {b["estudio"] for b in datos["barometros"]}
    nuevos = []
    if a.entrada:
        filas = leer_hoja(Path(a.entrada).read_bytes(), "Resultados")
        nuevos.append({"estudio": a.estudio, "titulo": a.titulo, "mes": a.mes, "url": a.url, "muestra": muestra(filas), "problemas": problemas(filas)})
    else:
        if a.avance:
            candidatos = [(re.search(r"estudio-(\d+)-", a.avance).group(1), a.avance)]
        else:
            candidatos = avances_mensuales(descargar(LISTADO).decode("utf-8", "ignore"))
        for _, avance in [(e, u) for e, u in candidatos if e not in guardados]:
            estudio, titulo, mes, xurl = datos_del_avance(descargar(avance).decode("utf-8", "ignore"), avance)
            filas = leer_hoja(descargar(xurl), "Resultados")
            nuevos.append({"estudio": estudio, "titulo": titulo, "mes": mes, "url": avance, "muestra": muestra(filas), "problemas": problemas(filas)})
    barometros = [b for b in datos["barometros"] if b["estudio"] not in {n["estudio"] for n in nuevos}] + nuevos
    salida = {
        "actualizado": datetime.date.today().isoformat(),
        "fuente": {"nombre": "CIS · Barómetro mensual", "web": WEB + "/"},
        "pregunta": "¿Cuál es, a su juicio, el principal problema que existe actualmente en España? ¿Y el segundo? ¿Y el tercero? (respuesta espontánea)",
        "nota": "Porcentaje de personas entrevistadas que menciona cada problema: como el primero y entre los tres principales. Es una encuesta de opinión, no una medición de la situación.",
        "barometros": sorted(barometros, key=lambda b: (b["mes"], b["estudio"])),
    }
    ruta.write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    ultimo = salida["barometros"][-1]
    print(f"CIS: {len(nuevos)} barómetros nuevos, {len(barometros)} en total; último: {ultimo['titulo']}, primero {ultimo['problemas'][0]['nombre']} ({ultimo['problemas'][0]['total']} %)")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
