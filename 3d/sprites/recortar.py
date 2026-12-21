# Recorta las láminas de Gemini (fondo magenta) en sprites con transparencia: un PNG por figura.
# python3 3d/sprites/recortar.py  -> 3d/sprites/png/<lamina>-<n>.png  + indice.json
import os, glob, json
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H) + '/referencias/'
os.makedirs(H + '/png', exist_ok=True)
idx = {}
for f in sorted(glob.glob(R + '*.png')):
    n = os.path.basename(f)[:-4]
    if n[:2] in ('06', '07', '08', '09', '10', '11', '12', '13') or n[:2] in ('89', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99') or n.startswith(('100', '101', '102')) or 'descartado' in n: continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    al = np.clip(1 - (m - 60) / 100, 0, 1); al[(a[..., 1] > 140)] = 1
    # quitar el tinte magenta de los bordes
    rgb = a.astype(np.float32)
    # despill: donde mín(R,B) supera a G (tinte magenta), bajar R y B; más fuerte cerca del borde
    from PIL import ImageFilter
    edge = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))).astype(np.float32) / 255
    near = 1 - edge
    ex = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, 255) * np.clip(near * 1.5, 0, 1)
    rgb[..., 0] -= ex; rgb[..., 2] -= ex
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(np.float32) / 255   # come 1 px del borde
    solid = al > 0.5
    cols = solid.sum(0) > 2
    # segmentos de columnas con contenido, separados por huecos de >= 8 px
    segs = []; x = 0; W = len(cols)
    while x < W:
        if cols[x]:
            x0 = x; gap = 0
            while x < W and gap < 8:
                gap = 0 if cols[x] else gap + 1; x += 1
            segs.append((x0, x - gap))
        else: x += 1
    if n[:2].isdigit() and 37 <= int(n[:2]) <= 51:              # figuras pegadas: partir los segmentos anchos por la columna más vacía
        sp = []
        for (x0, x1) in segs:
            if x1 - x0 > 450:
                d = solid[:, x0:x1].sum(0).astype(float); w = x1 - x0; lo, hi = int(w * 0.3), int(w * 0.7); c = x0 + lo + int(np.argmin(d[lo:hi]))
                sp += [(x0, c), (c, x1)]
            else: sp.append((x0, x1))
        segs = sp
    out = []
    for (x0, x1) in segs:
        sub = solid[:, x0:x1]; rows = np.where(sub.sum(1) > 0)[0]
        if not len(rows): continue
        y0, y1 = rows[0], rows[-1] + 1; w, h = x1 - x0, y1 - y0
        dens = sub[y0:y1].mean()
        if w < 60 and h < 200: continue                                   # silueta gris de escala o basura
        if w < 70 and np.abs(a[y0:y1, x0:x1, 0] - a[y0:y1, x0:x1, 2]).mean() < 6 and np.abs(a[y0:y1, x0:x1, 1] - a[y0:y1, x0:x1, 0]).mean() < 8: continue
        im = Image.fromarray(np.dstack([np.clip(rgb[y0:y1, x0:x1], 0, 255).astype(np.uint8), (al[y0:y1, x0:x1] * 255).astype(np.uint8)]), 'RGBA')
        p = '%s-%d.png' % (n, len(out)); im.save(H + '/png/' + p); out.append({'f': p, 'w': int(w), 'h': int(h), 'x': int(x0), 'y1': int(y1)})
    idx[n] = out
json.dump(idx, open(H + '/indice.json', 'w'), indent=0)
for k, v in idx.items(): print(k, len(v), [ (o['w'], o['h']) for o in v])
