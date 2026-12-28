# Pasa lo renderizado a la web: img/menu/<raza>-*.webp con huella en el nombre, y anota los nombres en img/menu/ciudad.js
# uso: python empaquetar.py <carpeta con c_<raza>/, g_<raza>.png y a_<raza>.png>
import sys, os, re, json, hashlib, glob, io; from PIL import Image; from tela import tela
O = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)) + '/../../img/menu/'; L = {}; [os.remove(f) for f in glob.glob(D + '*.webp') + glob.glob(D + '*.json')]
def g(n, dat, ext): f = '%s-%s.%s' % (n, hashlib.sha1(dat).hexdigest()[:8], ext); open(D + f, 'wb').write(dat); print(f, len(dat) // 1024, 'KB'); return f
def w(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **k); return b.getvalue()
for r in ('humanos', 'elfos', 'gnomos', 'enanos'):
    if not os.path.exists(O + '/c_%s/color.png' % r): continue
    c = Image.open(O + '/c_%s/color.png' % r).convert('RGB'); d = Image.open(O + '/c_%s/datos.png' % r).convert('RGB'); q = Image.open(O + '/g_%s.png' % r).convert('RGBA'); q = Image.composite(q, Image.new('RGBA', q.size, (0, 0, 0, 0)), q.split()[3].point(lambda v: 255 if v > 3 else 0))     # sin restos invisibles, pesa la mitad
    R, G, B = d.resize((1280, 720), Image.BOX).split(); G = G.point(lambda v: v // 32 * 36 if v < 250 else 255); B = B.point(lambda v: v // 16 * 17); d = Image.merge('RGB', (R, G, B))
    L[r] = dict(img=g(r, w(c, quality=80), 'webp'), chica=g(r + '-m', w(c.resize((1600, 900), Image.LANCZOS), quality=74), 'webp'), datos=g(r + '-d', w(d, lossless=True), 'webp'), gente=g(r + '-g', w(q, quality=72, alpha_quality=60), 'webp'), aves=g(r + '-a', w(Image.open(O + '/a_%s.png' % r), quality=84, alpha_quality=90), 'webp'), tela=g(r + '-b', w(tela(r), quality=84), 'webp'), escena=g(r, open(O + '/c_%s/escena.json' % r, 'rb').read(), 'json'))
p = D + 'ciudad.js'; t = open(p).read(); t = re.sub(r'/\*datos\*/.*?/\*fin\*/', lambda m: '/*datos*/' + json.dumps(L) + '/*fin*/', t, flags=re.S); open(p, 'w').write(t)
