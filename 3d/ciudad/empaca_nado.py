"""python empaca_nado.py nado.png. Usa el recorte y los anclajes de figuras.py."""
import json
import sys
from pathlib import Path
from PIL import Image
from figuras import tiras

tipos = ['nadador', 'sirena', 'hipocampo', 'pez']
hoja = tiras(sys.argv[1], (208, 208), (.5, .5), [(k, [('', 8)]) for k in tipos], 54)
atlas = Image.new('RGBA', (1536, 4096))
p = {}
x = y = fila = 0
for k, d, w, h, ax, ay, cuadros, ppm in sorted(hoja, key=lambda q: -q[3]):
    q = p.setdefault(k, dict(ppm=ppm, paso=1.8, v=[None]*8))
    f = []
    for cuadro in cuadros:
        if x+w+2 > atlas.width:
            x, y, fila = 0, y+fila+4, 0
        assert y+h < atlas.height
        atlas.paste(Image.fromarray(cuadro), (x, y))
        f.append([x,y])
        fila = max(fila,h)
        x += w+4
    q['v'][d] = dict(w=int(w),h=int(h), ax=float(ax),ay=float(ay), f=f)
destino = Path(__file__).resolve().parents[2]/'img/ciudad3/nado-triton'
atlas = atlas.crop((0,0,atlas.width,int(y+fila)))
atlas.save(destino.with_suffix('.webp'), quality=91, method=5)
destino.with_suffix('.json').write_text(json.dumps(dict(w=atlas.width,h=atlas.height,talla=1.82,grueso=.42,p=p),separators=(',',':'),default=int))
