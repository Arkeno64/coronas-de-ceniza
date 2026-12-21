# Empaqueta los sprites que usa el mapa (alto máx 320 px, webp) en sprites/spr.json para build3d.py
import os, json, base64, io
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
USE = ['01-mina-oro-aldric-1', '02-aserradero-aldric-1', '03-mina-hierro-aldric-1', '04-cantera-aldric-1', '05-granja-aldric-1',
       '14-praderas-caballos-3', '15-santuario-3', '16-puerto-natural-3', '17-bandidos-3', '18-casas-0', '18-casas-2', '18-casas-3', '19-palacio-3',
       '20-mercado-1', '20-mercado-2', '22-cuartel-2', '23-establos-2', '24-almacenes-1', '26-hospital-1', '27-atalaya-3', '28-talleres-1',
       '30-supercuartel-3', '34-coloso-bronce-3', '36-catedral-3', '01-mina-oro-aldric-2', '05-granja-aldric-2', '46-lanceros-0', '46-lanceros-1', '46-lanceros-2']
out = {}
for k in USE:
    im = Image.open(H + '/png/' + k + '.png'); s = min(1, 320 / im.size[1]); im = im.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=90); out[k] = ['data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), im.size[0], im.size[1]]
json.dump(out, open(H + '/spr.json', 'w')); print(len(out), sum(len(v[0]) for v in out.values()))
