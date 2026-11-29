"""Transformación cartográfica de las provincias EGRN / SIU."""
import json,sys
from pathlib import Path
data=json.loads(Path(sys.argv[1]).read_text())
result={}
for f in data['features']:
    code=f['properties']['CodINE']
    if code not in [str(i).zfill(2) for i in range(1,53)]: continue
    geom=f['geometry']
    polygons=[geom['coordinates']] if geom['type']=='Polygon' else geom['coordinates']
    def project(lon,lat):
        if code in ('35','38'): return (lon+18.6)*25+15,(29.7-lat)*30+435
        if code in ('51','52'): return (lon+6)*42+260,(36.2-lat)*35+445
        return (lon+9.7)*42+20,(44.1-lat)*50+12
    paths=[]
    for polygon in polygons:
        for ring in polygon:
            pts=[project(*coord[:2]) for coord in ring]
            paths.append('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)+'Z')
    result[code]={'name':f['properties']['NAMEUNIT'],'path':''.join(paths)}
Path('web/datos/mapa-provincias.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
