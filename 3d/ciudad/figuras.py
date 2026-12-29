# Junta las láminas de bichos.py y vecinos.py en una hoja para ciudad3.js (webp + json con dónde está cada cuadro).
# uso: python figuras.py bichos <carpeta>      (corral.png, carga.png, carros.png  ->  img/ciudad3/bichos.*)
#      python figuras.py tropa-<reino> <carpeta>     (tropas.py: <reino>-marcha.png, -quieto.png y sus -monta.png  ->  img/ciudad3/tropa-<reino>.*)
#      python figuras.py <reino> <carpeta>     (<reino>-pasean.png, -hablan.png, -quietos.png  ->  img/ciudad3/fig-<reino>.*)
import sys, os, json, math, numpy as np; from PIL import Image; Image.MAX_IMAGE_PIXELS = None
A_ = os.path.dirname(os.path.abspath(__file__)); O = A_ + '/../../img/ciudad3/'; NA, NP, AMP = 8, 6, 22
TALLA = dict(troll=2.16, gigante=2.75, centauro=2.15, khardun=1.32, durnhal=1.32, gnomo=1.06, hada=1.5, umbral=1.88, eldwen=1.86, thalyr=1.86, triton=1.82); GRUESO = dict(troll=.56, gigante=.68, centauro=.95, gnomo=.36)      # alto de los grandes de cada pueblo y lugar que ocupan
BI = dict(oveja=(.44, .30, .95), vaca=(.83, .30, 1.5), caballo=(.96, .34, 1.9)); CA = dict(mula=.96, burro=.81, carguero=.96, tiro=.96, buey=.83)
PASEAN = dict(aldeana=.62, criada=.62, labriego=1, changarin=.85, viajero=1, mercader=.85, viejo=.6, chico=1.05, guardia=.9, pescador=1); QUIETOS = {'q.pesca': 4, 'q.sentado': 4, 'q.siembra': 8}      # amplitud del paso y cuadros, como en vecinos.py
def tiras(f, cel, pie, filas, ppm):      # filas: [(nombre, [(sufijo, cuadros)])]; cada una en ocho rumbos, dos por renglón
    A = np.array(Image.open(f)); W, H = cel; n = sum(q for _, q in filas[0][1]); o = []; assert A.shape[:2] == (H * 4 * len(filas), W * n * 2), (f, A.shape)
    for t, (k, L) in enumerate(filas):
        for d in range(8):
            c0 = d % 2 * n; r = t * 4 + d // 2
            for su, q in L:
                C = [A[r * H:(r + 1) * H, (c0 + i) * W:(c0 + i + 1) * W] for i in range(q)]; c0 += q; m = np.max([x[..., 3] for x in C], 0) > 6; ys, xs = np.where(m); x0, x1, y0, y1 = max(0, xs.min() - 1), min(W, xs.max() + 2), max(0, ys.min() - 1), min(H, ys.max() + 2)
                o.append((k + su, d, x1 - x0, y1 - y0, pie[0] * W - x0, (1 - pie[1]) * H - y0, [x[y0:y1, x0:x1] for x in C], ppm))
    return o
if __name__ == '__main__':
    re, D = sys.argv[1:3]; paso = {}
    if re == 'bichos':
        sal = O + 'bichos'; T = tiras(D + '/corral.png', (168, 136), (.5, .27), [(k, [('', NA), ('.p', NP)]) for k in BI], 44) + tiras(D + '/carga.png', (168, 140), (.5, .29), [(k, [('', NA)]) for k in CA], 44) + tiras(D + '/carros.png', (320, 250), (.5, .46), [(k, [('', 6)]) for k in ('barriles', 'verduras', 'toldo')], 44)
        paso = {k: 4 * l * math.sin(a) for k, (l, a, _) in BI.items()}; paso.update({k: 4 * l * math.sin(.30 if k == 'buey' else .34) for k, l in CA.items()}); paso.update({k: 6 * .62 * math.pi / 6 for k in ('barriles', 'verduras', 'toldo')})
    elif re.startswith('tropa-'):
        r = re[6:]; pt = dict(gigante=46, troll=60, centauro=60).get(r, 72); pc = 38 if r == 'gigante' else pt; sal = O + re; T = []; te = TALLA.get(r, 1.76) / 1.76; PI, MO = [('lancero', 1), ('arquero', 1), ('guardia', 1)], [('caballero', 1)]
        for q, su, n in (('marcha', '', 10), ('quieto', '.q', 1)):
            for f, L, c, pie in (('', PI, (176, 244), (.5, .22)), ('-monta', MO, (272, 336), (.5, .27))): T += tiras(f'{D}/{r}-{q}{f}.png', c, pie, [(k + su, [('', n)]) for k, _ in L], pc if f else pt)
        for f, L, c in (('', PI, (320, 316)), ('-monta', MO, (360, 356))):      # .a = ataque (impulso y golpe), .x = caído
            if os.path.exists(f'{D}/{r}-pelea{f}.png'): T += tiras(f'{D}/{r}-pelea{f}.png', c, (.5, .36), [(k, [('.a', 2), ('.x', 1)]) for k, _ in L], pc if f else pt)
        paso = {k: 4 * te * .86 * math.sin(math.radians(AMP * .95)) for k, _ in PI}; paso['caballero'] = 4 * dict(gigante=1.86 * math.sin(.22), troll=.96 * math.sin(.34), hada=.93 * math.sin(.36), gnomo=.53 * math.sin(.34), centauro=.77 * math.sin(.34)).get(r, .96 * math.sin(.34))
    else:
        sal = O + 'fig-' + re; C = ((240, 264) if re in ('troll', 'gigante', 'centauro') else (168, 184), (.5, .24)); te = TALLA.get(re, 1.76) / 1.76; T = tiras(f'{D}/{re}-pasean.png', *C, [(k, [('', 10)]) for k in PASEAN], 54) + tiras(f'{D}/{re}-hablan.png', *C, [(k + '.h', [('', 8)]) for k in PASEAN], 54) + [(*q[:6], q[6][:QUIETOS[q[0]]], q[7]) for q in tiras(f'{D}/{re}-quietos.png', *C, [(k, [('', 8)]) for k in QUIETOS], 54)]; paso = {k: (4 * .77 * math.sin(.34) if re == 'centauro' else 4 * te * .86 * math.sin(math.radians(AMP * a))) * (.68 if k == 'chico' else 1) for k, a in PASEAN.items()}
    kg = 1 if re.startswith('tropa') else dict(gigante=.63, troll=.78, centauro=.75).get(re, 1)      # las hojas de los grandes, más chicas: arriba de 8192 de alto la placa las rechaza y el teléfono se queda sin memoria
    if kg < 1:
        def achica(c): n = (max(1, round(c.shape[1] * kg)), max(1, round(c.shape[0] * kg))); return np.array(Image.fromarray(c).convert('RGBa').resize(n, Image.LANCZOS).convert('RGBA'))
        T = [(k, d, max(1, round(a * kg)), max(1, round(b * kg)), ax * kg, ay * kg, [achica(c) for c in C], ppm * kg) for k, d, a, b, ax, ay, C, ppm in T]
    P = sorted([(q[3], q[2], i, j) for i, q in enumerate(T) for j in range(len(q[6]))], reverse=True); W = 3072; x = y = h = 0; pos = {}
    for b, a, i, j in P:
        if x + a > W: x = 0; y += h + 2; h = 0
        pos[i, j] = (int(x), int(y)); x += a + 2; h = max(h, b)
    H = int(y + h); S = np.zeros((H, W, 4), 'u1'); J = {}
    for i, (k, d, a, b, ax, ay, C, ppm) in enumerate(T):
        J.setdefault(k, dict(ppm=ppm, v=[None] * 8, **({'paso': round(paso[k], 3)} if k in paso else {}), **({'alto': BI[k][2]} if k in BI else {})))['v'][d] = dict(w=int(a), h=int(b), ax=round(float(ax), 1), ay=round(float(ay), 1), f=[list(pos[i, j]) for j in range(len(C))])
        for j, c in enumerate(C): u, v = pos[i, j]; S[v:v + b, u:u + a] = c
    if re.startswith('tropa'): x = S[..., :3] / 255.; S[..., :3] = (255 * np.clip(x ** .86 * 1.14, 0, 1)).astype('u1')      # el acero y las telas, claros para que se lean de lejos
    S[S[..., 3] < 6] = 0; Image.fromarray(S).save(sal + '.webp', quality=82, method=5, alpha_quality=85); json.dump(dict(w=W, h=H, **({} if re == 'bichos' or re.startswith('tropa') else dict(talla=round(TALLA.get(re, 1.76), 2), grueso=GRUESO.get(re, .42))), p=J), open(sal + '.json', 'w'), separators=(',', ':')); print(W, H, os.path.getsize(sal + '.webp') // 1024, 'KB')
