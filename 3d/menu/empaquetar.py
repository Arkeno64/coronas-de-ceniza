# Pasa lo renderizado a la web: img/menu/<raza>-*.webp con huella en el nombre, y anota los nombres en img/menu/ciudad.js
# uso: python empaquetar.py <carpeta con c_<raza>/, g_<raza>.png y a_<raza>.png>
import sys, os, re, json, hashlib, glob, io; from PIL import Image
O = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)) + '/../../img/menu/'; L = {}; [os.remove(f) for f in glob.glob(D + '*.webp') + glob.glob(D + '*.json')]
def g(n, dat, ext): f = '%s-%s.%s' % (n, hashlib.sha1(dat).hexdigest()[:8], ext); open(D + f, 'wb').write(dat); print(f, len(dat) // 1024, 'KB'); return f
def w(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **k); return b.getvalue()
def tela(r):      # bandera que flamea: 512x256 para que el navegador la achique bien, con el borde apenas gastado y dos ataduras al mástil
    import numpy as np; b = Image.open(os.path.dirname(os.path.abspath(__file__)) + '/telas/bandera_%s.jpg' % r).convert('RGB').resize((492, 250), Image.LANCZOS); t = Image.new('RGBA', (512, 256), (92, 70, 44, 0)); R = np.random.default_rng(5); y = np.arange(250); x = np.arange(492)
    n = lambda k, m: np.convolve(R.random(k + 12), np.ones(7) / 7, 'same')[6:-6] * m; a = np.minimum.outer(np.full(250, 9e9), np.full(492, 9e9)); a = np.clip(np.minimum(np.minimum(y[:, None] - n(492, 3)[None], 249 - y[:, None] - n(492, 5)[None]), 491 - x[None] - n(250, 9)[:, None]) + .5, 0, 1)
    b = np.asarray(b).astype('f4'); bo = np.clip(np.minimum(np.minimum(y[:, None], 249 - y[:, None]), np.minimum(x[None], 491 - x[None])) / 5, 0, 1)[..., None]; b = b * (.55 + .45 * bo); 
    d = np.minimum(np.minimum(y[:, None], 249 - y[:, None]), np.minimum(x[None], 491 - x[None])); g = (np.clip((d - 5) / 3, 0, 1) * np.clip((27 - d) / 3, 0, 1) * .42)[..., None]; b = b * (1 - g) + np.array([246, 186, 74]) * (.45 + b.mean(2, keepdims=True) / 200) * g; b = np.clip(b, 0, 255)     # la guarda dorada no se apaga al verse chica
    t.paste(Image.fromarray(np.dstack([b, a * 255]).astype('u1'), 'RGBA'), (17, 3))
    for q in (8, 236): t.paste((92, 70, 44, 255), (0, q, 24, q + 9))
    return t
for r in ('humanos', 'elfos', 'gnomos', 'enanos'):
    if not os.path.exists(O + '/c_%s/color.png' % r): continue
    c = Image.open(O + '/c_%s/color.png' % r).convert('RGB'); d = Image.open(O + '/c_%s/datos.png' % r).convert('RGB'); q = Image.open(O + '/g_%s.png' % r).convert('RGBA'); q = Image.composite(q, Image.new('RGBA', q.size, (0, 0, 0, 0)), q.split()[3].point(lambda v: 255 if v > 3 else 0))     # sin restos invisibles, pesa la mitad
    R, G, B = d.resize((1280, 720), Image.BOX).split(); G = G.point(lambda v: v // 32 * 36 if v < 250 else 255); B = B.point(lambda v: v // 16 * 17); d = Image.merge('RGB', (R, G, B))
    L[r] = dict(img=g(r, w(c, quality=80), 'webp'), chica=g(r + '-m', w(c.resize((1600, 900), Image.LANCZOS), quality=74), 'webp'), datos=g(r + '-d', w(d, lossless=True), 'webp'), gente=g(r + '-g', w(q, quality=72, alpha_quality=60), 'webp'), aves=g(r + '-a', w(Image.open(O + '/a_%s.png' % r), quality=84, alpha_quality=90), 'webp'), tela=g(r + '-b', w(tela(r), quality=84), 'webp'), escena=g(r, open(O + '/c_%s/escena.json' % r, 'rb').read(), 'json'))
p = D + 'ciudad.js'; t = open(p).read(); t = re.sub(r'/\*datos\*/.*?/\*fin\*/', lambda m: '/*datos*/' + json.dumps(L) + '/*fin*/', t, flags=re.S); open(p, 'w').write(t)
