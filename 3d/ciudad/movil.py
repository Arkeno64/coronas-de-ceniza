# Hojas para el teléfono: el mismo grupo -c pero con los relieves a la mitad (igual que los achicaba ciudad3.js al subirlos), para bajar menos.
# uso: python movil.py            (después de atlas.py; hace <reino>-mc.bin y anota J.f['-mc'])
import json, io, glob, os, numpy as np; from PIL import Image
O = os.path.dirname(os.path.abspath(__file__)) + '/../../img/ciudad3/'
for f in sorted(glob.glob(O + '*-c.bin')):
    r = f[:-6]; J = json.load(open(r + '.json')); b = open(f, 'rb').read(); L = J['f']['-c']; o, F = b'', []
    for i, (a, n) in enumerate(L):
        q = b[a:a + n]
        if i < len(L) - 2: im = np.array(Image.open(io.BytesIO(q)).convert('RGB')); m = io.BytesIO(); Image.fromarray(im[1::2, 1::2]).save(m, 'webp', lossless=True, method=6, quality=100); q = m.getvalue()
        F.append([len(o), len(q)]); o += q
    J['f']['-mc'] = F; open(r + '-mc.bin', 'wb').write(o); json.dump(J, open(r + '.json', 'w'), separators=(',', ':')); print(os.path.basename(r), len(b) // 1024, len(o) // 1024)
