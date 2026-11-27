"""Actualiza el catálogo publicado usando el acceso de servicio de su propietario."""
import concurrent.futures
import getpass
import json
import sys
import urllib.request

ORIGIN = "https://observatorio-espana.candysiren2.chatgpt.site"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None
client = urllib.request.build_opener(NoRedirect)
token = getpass.getpass("Acceso de servicio: ")
def request(path, method="GET"):
    req = urllib.request.Request(ORIGIN + path, method=method, headers={"OAI-Sites-Authorization":"Bearer " + token})
    with client.open(req, timeout=55) as result:
        return json.load(result)
def refresh(key):
    path = "/api/serie/" + key
    try:
        updated = request(path, "POST")
        result = request(path)
        return key, bool(updated["checked"] == result["checked"] and len(result["values"]) == updated["observations"])
    except Exception as error:
        return key, str(error)
keys=request("/api/catalogo")
selected=[key for key in keys if not sys.argv[1:] or key in sys.argv[1:]]
if not selected:
    raise SystemExit("Sin series seleccionadas")
with concurrent.futures.ThreadPoolExecutor(3) as pool:
    for item in pool.map(refresh, selected):
        print(*item)
