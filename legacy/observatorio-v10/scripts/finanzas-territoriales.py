"""Regenera las series locales desde las hojas de Hacienda y las tablas madrileñas.

python scripts/finanzas-territoriales.py [directorio de caché]
Dependencias: openpyxl y lxml. Los importes monetarios se guardan en euros.
"""
import csv
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.request import urlopen

from lxml import html
from openpyxl import load_workbook


DATA = Path(__file__).resolve().parents[1] / "web" / "datos"
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp")
DEBT = "https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells"
MADRID = "https://gestiona.comunidad.madrid/desvan/AccionDatosTemaMunicipal.icm?codTema="


def retrieve(name, url):
    path = CACHE / name
    if not path.exists():
        with urlopen(url, timeout=90) as response:
            contents = response.read()
        path.write_bytes(contents)
    return path


def output(name, data):
    path = DATA / (name + ".json")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


def municipal_debt(territories):
    amounts = defaultdict(dict)
    urls = {}
    for year in range(2021, 2026):
        suffix = "1231" if year == 2021 else "12"
        url = f"{DEBT}/{year}/deuda-viva-ayuntamientos-{year}{suffix}.xlsx"
        urls[year] = url
        book = load_workbook(retrieve(f"oe-deuda-{year}.xlsx", url), read_only=True, data_only=True)
        province_sums = defaultdict(float)
        total = adjustment = 0
        for row in book["Datos"].values:
            if str(row[0]) == str(year):
                prov = f"PR-{row[3]}"
                key = f"MU-{row[3]}{row[5]}"
                assert prov in territories and year not in amounts[key]
                if row[7] is None:
                    continue
                assert isinstance(row[7], (int, float)) and row[7] >= 0
                euros = round(row[7] * 1000, 2)
                amounts[key][year] = euros
                province_sums[prov] += euros
            elif row[6] == "TOTAL":
                total = round(row[7] * 1000, 2)
            elif "Diferencias" in str(row[3]):
                adjustment = round(row[7] * 1000, 2)
        book.close()
        assert total > 1e9 and abs(total - adjustment - sum(province_sums.values())) < 1
        amounts["ES"][year] = total
        region_sums = defaultdict(float)
        for province, total_euros in province_sums.items():
            amounts[province][year] = round(total_euros, 2)
            region_sums[territories[province]["parent"]] += total_euros
        for region, total_euros in region_sums.items():
            amounts[region][year] = round(total_euros, 2)
    assert len([key for key in amounts if key.startswith("MU-") and 2025 in amounts[key]]) >= 8100
    return {"years": list(urls), "sources": urls, "values": dict(amounts)}


def regional_indicators():
    definitions = [
        ("paro", "1902280", "Paro registrado", "personas por 100 habitantes",
         "Personas inscritas como paradas a 31 de marzo por cada 100 residentes a 1 de enero. La EPA utiliza la población activa como denominador."),
        ("salud", "1905546", "Centros de salud", "centros por 10.000 habitantes",
         "Centros de atención primaria por cada 10.000 habitantes. La densidad de centros se interpreta junto con las plantillas, la accesibilidad y las listas de espera."),
    ]
    data = []
    for key, source_id, label, unit, note in definitions:
        url = MADRID + source_id
        doc = html.parse(str(retrieve(f"oe-{key}-madrid.html", url)))
        data_table = next(t for t in doc.xpath("//table") if len(t.xpath("./tr")) > 180)
        rows = data_table.xpath("./tr")
        years = [cell.text_content().strip() for cell in list(rows[0])[1:]]
        assert all(re.fullmatch(r"\d{4}", y) for y in years)
        values = {}
        for row in rows[1:]:
            code = row.xpath("./td/a/@name")
            if not code or not re.fullmatch(r"\d{4}", code[0]):
                continue
            territory = "CA-13" if code[0] == "0000" else "MU-28" + code[0][:3]
            record = {}
            for year, cell in zip(years, list(row)[1:], strict=True):
                text = cell.text_content().strip()
                if re.fullmatch(r"\d+(?:,\d+)?", text):
                    record[year] = float(text.replace(",", "."))
            if record:
                values[territory] = record
        assert len(values) >= 100 and "MU-28148" in values and "CA-13" in values
        values["PR-28"] = values["CA-13"]
        data.append(dict(key=key, name=label, unit=unit, note=note, source=url, values=values))
    return data


def october_unemployment(territories):
    values = defaultdict(dict)
    sources = {}
    base = "https://sede.sepe.gob.es/es/portaltrabaja/resources/sede/datos_abiertos/datos"
    for year in range(2023, 2027):
        source = f"{base}/Paro_por_municipios_{year}_csv.csv"
        sources[year] = source
        path = retrieve(f"oe-paro-esp-{year}.csv", source)
        with path.open(encoding="cp1252", newline="") as file:
            rows = csv.reader(file, delimiter=";")
            next(rows)
            fields = next(rows)
            assert fields[6].strip() == "Codigo Municipio" and fields[8].strip().lower() == "total paro registrado"
            for row in rows:
                if not row or row[0] != f"{year}10":
                    continue
                key = "MU-" + row[6].zfill(5)
                if key not in territories:
                    continue
                count = row[8].strip()
                assert count.isdigit() or count == "<5", (key, count)
                assert year not in values[key]
                values[key][year] = int(count) if count.isdigit() else count
        assert sum(year in series for series in values.values()) > 8100
    return {"sources": sources, "values": dict(values)}


if __name__ == "__main__":
    CACHE.mkdir(parents=True, exist_ok=True)
    directory = {item["key"]: item for item in json.loads((DATA / "territorios.json").read_text())}
    output("deuda-municipal", municipal_debt(directory))
    output("indicadores-madrid", regional_indicators())
    output("paro-municipal", october_unemployment(directory))
