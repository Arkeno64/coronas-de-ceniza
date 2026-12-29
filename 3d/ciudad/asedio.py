# Máquinas de asedio a escala real para el mapa vivo: catapulta (carga, tiro y vuelta), ariete techado (golpe) y torre (cerrada, abriendo, abierta).
# uso: python asedio.py catapulta|ariete|torre|escombro <carpeta>      después: python asedio.py hoja <carpeta>  -> img/ciudad3/tropa-asedio.webp y .json (la lee hojaTropa de ciudad3.js)
import sys, os, json, math; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_]
PPM = 34;      # la cámara da 54 píxeles por metro del modelo: la lámina se achica a 34
ESC = 34 / 54; TAN = dict(catapulta=(8, (350, 330), (.5, .38)), ariete=(6, (580, 420), (.5, .32)), torre=(3, (560, 740), (.5, .17)))      # cuadros, celda y pie
def hoja(D):
    import numpy as np; from PIL import Image
    T = []
    for k, (n, (W, H), pie) in TAN.items():
        A = Image.open(f'{D}/{k}.png'); W, H = round(W * ESC), round(H * ESC); A = np.array(A.resize((W * n, H * 8), Image.LANCZOS))
        for d in range(8):
            C = [A[d * H:(d + 1) * H, i * W:(i + 1) * W] for i in range(n)]; m = np.max([c[..., 3] for c in C], 0) > 6; ys, xs = np.where(m); assert xs.min() > 0 and xs.max() < W - 1 and ys.min() > 0 and ys.max() < H - 1, (k, d, 'se sale de la celda')
            x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; T.append((k, d, x1 - x0, y1 - y0, pie[0] * W - x0, (1 - pie[1]) * H - y0, [c[y0:y1, x0:x1] for c in C]))
    P = sorted([(q[3], q[2], i, j) for i, q in enumerate(T) for j in range(len(q[6]))], reverse=True); W = 2560; x = y = h = 0; pos = {}
    for b, a, i, j in P:
        if x + a > W: x = 0; y += h + 2; h = 0
        pos[i, j] = (int(x), int(y)); x += a + 2; h = max(h, b)
    H = int(y + h); S_ = np.zeros((H, W, 4), 'u1'); J = {}
    for i, (k, d, a, b, ax, ay, C) in enumerate(T):
        J.setdefault(k, dict(ppm=34, v=[None] * 8))['v'][d] = dict(w=int(a), h=int(b), ax=round(float(ax), 1), ay=round(float(ay), 1), f=[list(pos[i, j]) for j in range(len(C))])
        for j, c in enumerate(C): u, v = pos[i, j]; S_[v:v + b, u:u + a] = c
    S_[S_[..., 3] < 6] = 0; O = A_ + '/../../img/ciudad3/tropa-asedio'; Image.fromarray(S_).save(O + '.webp', quality=82, method=5, alpha_quality=85); json.dump(dict(w=W, h=H, p=J), open(O + '.json', 'w'), separators=(',', ':')); print(W, H, os.path.getsize(O + '.webp') // 1024, 'KB')
if __name__ == '__main__' and sys.argv[1] == 'hoja': hoja(sys.argv[2]); sys.exit()
import random, bichos as B; from bichos import *

def mats():
    global ma, mo, hi, so, cu, pi; ma = mt('mad_a', '#6b4a2c', bump=.9, esc=16, variar=.3); mo = mt('mad_b', '#4a3220', bump=.9, esc=18, variar=.3); hi = mt('hierro_a', '#3c3d42', rug=.45, bump=.3); so = tela('#a8946a', fibra=50); cu = mt('cuero_a', '#7d5a3a', rug=.75, bump=.7, esc=9, variar=.45); pi = mt('bala', '#7f7a70', bump=1, esc=10)
def rueda(M, x, y, r, g=.16):      # rueda maciza con llanta y cubo; eje en X
    n = 20
    for q in (-1, 1): M.pol([(x + q * g / 2, y, r)] + [(x + q * g / 2, y + r * math.cos(2 * math.pi * i / n), r + r * math.sin(2 * math.pi * i / n)) for i in range(n)], [((0, 1 + i, 1 + (i + 1) % n) if q > 0 else (0, 1 + (i + 1) % n, 1 + i)) for i in range(n)], ma)
    p = [(x + q * g * .62, y + r * 1.03 * math.cos(2 * math.pi * i / n), r + r * 1.03 * math.sin(2 * math.pi * i / n)) for i in range(n) for q in (-1, 1)]; M.pol(p, [(2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1) for i in range(n)], hi)
    M.palo((x - g, y, r), (x + g, y, r), r * .2, r * .2, hi, 10); [M.viga((x + q * g * .55, y - r * .85, r + z), (x + q * g * .55, y + r * .85, r + z), .07, mo) for q in (-1, 1) for z in (-r * .4, r * .4)]
def catapulta(i):      # brazo: -8° cargada, 78° suelta; el frente es -Y
    s = Bicho(); M = s.M; a = math.radians((-6, 30, 72, 84, 80, 55, 26, 2)[i])
    for q in (-1, 1):
        M.viga((q * .95, -2.3, .62), (q * .95, 2.3, .62), .30, ma); [rueda(M, q * 1.28, y, .55) for y in (-1.6, 1.6)]
        M.viga((q * .95, -.9, .7), (q * .95, -.9, 2.75), .26, ma); M.viga((q * .95, .9, .75), (q * .95, -.75, 2.45), .18, mo); M.viga((q * .95, -2.1, .75), (q * .95, -1.0, 2.35), .18, mo); M.palo((q * .95, -.25, .9), (q * 1.22, -.25, .9), .30, .30, so, 12)
    for y in (-2.1, -.7, .8, 2.1): M.viga((-1.05, y, .62), (1.05, y, .62), .22, mo)
    M.viga((-1.1, -.9, 2.75), (1.1, -.9, 2.75), .34, ma); M.palo((-.8, -.98, 2.72), (.8, -.98, 2.72), .24, .24, cu, 12); M.palo((-.95, -.25, .9), (.95, -.25, .9), .26, .26, so, 12); M.palo((-1.2, 1.9, .95), (1.2, 1.9, .95), .12, .12, mo, 10)
    for q in (-1, 1): [M.palo((q * 1.2, 1.9 - .42 * math.cos(t), .95 - .42 * math.sin(t)), (q * 1.2, 1.9 + .42 * math.cos(t), .95 + .42 * math.sin(t)), .035, .035, mo, 6) for t in (.3, 1.87)]
    P = V3((0, -.25, .9)); d = V3((0, math.cos(a), math.sin(a))); n = V3((0, -math.sin(a), math.cos(a))); e = P + d * 2.75; M.viga(P - d * .3, e, .24, ma, .17); M.palo(e - n * .02, e + n * .22, .20, .42, mo, 14); [M.palo(P + d * t - n * .13, P + d * t + n * .13, .15, .15, so, 8) for t in (.9, 1.5)]
    if i in (0, 1): s.bola(e + n * .36, (.30, .30, .30), pi, 12, 9)
    if i in (0, 6, 7): M.palo(P + d * 2.3, (0, 1.9, 1.0), .03, .03, so, 6)
    for j, (x, y) in enumerate(((1.95, .9), (2.35, 1.35), (2.05, 1.75), (2.15, 1.3))): s.bola((x, y, .27 if j < 3 else .70), (.28, .28, .27), pi, 10, 8)
    return s
def ariete(i):      # tronco con cabeza de hierro colgado de sogas, bajo un techo de cuero
    s = Bicho(); M = s.M; o = (.75, .35, -.25, -1.05, -.45, .25)[i]
    for q in (-1, 1):
        M.viga((q * 1.15, -2.9, .7), (q * 1.15, 2.9, .7), .28, ma); [rueda(M, q * 1.45, y, .6) for y in (-2.0, 0, 2.0)]
        for y in (-2.6, 0, 2.6): M.viga((q * 1.15, y, .7), (q * 1.15, y, 2.3), .22, ma); M.viga((q * 1.5, y, 2.1), (0, y, 3.35), .18, mo)
        M.viga((q * 1.15, -2.8, 2.3), (q * 1.15, 2.8, 2.3), .2, ma); R = random.Random(3 + q)
        for j in range(4):      # cueros crudos, por hilada
            t0, t1 = j / 4, (j + 1.2) / 4; f = lambda t: (q * 1.72 * (1 - t), 1.98 + 1.45 * t)
            for k in range(6): y = -3.05 + k * 1.02; (x0, z0), (x1, z1) = f(t0), f(min(1, t1)); w = R.uniform(.02, .10); M.pol([(x0, y, z0 + .09 + w), (x0, y + 1.08, z0 + .09), (x1, y + 1.05, z1 + .06), (x1, y + .03, z1 + .06 + w * .4)], [(0, 1, 2, 3)] if q > 0 else [(3, 2, 1, 0)], cu)
        M.pol([(q * 1.7, -3.0, 1.98), (q * 1.7, 3.05, 1.98), (0, 3.05, 3.42), (0, -3.0, 3.42)], [(0, 1, 2, 3)], mo)
    for y in (-2.6, 0, 2.6): M.viga((-1.25, y, .7), (1.25, y, .7), .2, mo)
    M.palo((0, -3.1, 3.5), (0, 3.1, 3.5), .10, .10, ma, 8); z = 1.45 + .10 * abs(o)
    M.palo((0, 2.6 + o, z), (0, -3.1 + o, z), .30, .32, ma, 14); M.palo((0, -3.0 + o, z), (0, -3.75 + o, z), .36, .22, hi, 14); s.bola((0, -3.75 + o, z), (.24, .2, .24), hi, 10, 8)
    for y in (-2.2, -.6, 1.2, 2.2): M.palo((0, y + o, z), (0, y + o + .22, z), .345, .345, hi, 14)
    for y in (-1.5, 1.6): [M.palo((q * .1, y, 3.3), (q * .3, y + o, z), .035, .035, so, 6) for q in (-1, 1)]
    return s
def torre(i):      # cuatro pisos que se angostan, cueros mojados al frente y a los lados, puente que cae sobre la muralla
    s = Bicho(); M = s.M; H = 10.6; w = lambda z: 2.15 - .055 * z; R = random.Random(5)
    for q in (-1, 1): [rueda(M, q * 2.45, y, .75, .24) for y in (-1.5, 1.5)]
    for x in (-1, 1):
        for y in (-1, 1): M.viga((x * w(.7), y * w(.7), .7), (x * w(H), y * w(H), H), .30, ma)
    zs = (.8, 3.3, 5.8, 8.3)
    for z in zs:
        k = w(z)
        for q in (-1, 1): M.viga((-k, q * k, z), (k, q * k, z), .24, ma); M.viga((q * k, -k, z), (q * k, k, z), .24, ma)
        M.pol([(-k, -k, z + .1), (k, -k, z + .1), (k, k, z + .1), (-k, k, z + .1)], [(0, 1, 2, 3)], mo)
    for j, z in enumerate(zs[:3]):      # tablas y cueros por fuera; atrás quedan a la vista las escaleras
        k0, k1 = w(z) + .16, w(z + 2.5) + .16
        for l in range(3):
            if l == 0 and False: continue
            for e in range(6):
                t0, t1 = -1 + e / 3, -1 + (e + .94) / 3; a = R.uniform(-.05, .10); c = cu if (e + l + j) % 5 else ma; p = {0: lambda t, k, z: (t * k, -k, z), 1: lambda t, k, z: (k, t * k, z), 2: lambda t, k, z: (-k, -t * k, z)}[l]
                M.pol([p(t0, k0 + a, z - a), p(t1, k0 + a, z), p(t1, k1, z + 2.55), p(t0, k1, z + 2.55)], [(0, 1, 2, 3)], c)
        [M.viga((x, w(z) - .1, z), (x + .0, w(z + 2.5) - .1, z + 2.6), .08, ma) for x in (-.4, .4)]; [M.viga((-.4, w(z) - .12, z + .3 + r * .4), (.4, w(z) - .12, z + .3 + r * .4), .06, ma) for r in range(6)]
        for q in (-1, 1): M.viga((q * w(z), w(z), z), (-q * w(z + 2.5), w(z + 2.5), z + 2.5), .13, mo)
    k = w(8.3)
    for q in (-1, 1):      # parapeto de arriba
        for e in range(6): t = -1 + (e + .5) / 3; M.viga((q * (k + .1), t * k, 8.3), (q * (k + .1), t * k, 9.9 + .3 * (e % 2)), .12, ma, .5)
        M.viga((q * w(H), -w(H), H), (q * w(H), w(H), H), .2, ma); M.viga((-w(H), q * w(H), H), (w(H), q * w(H), H), .2, ma)
    a = math.radians((90, 42, -4)[i]); L = 3.1; o = V3((0, -k - .15, 8.45)); d = V3((0, -math.cos(a), math.sin(a)))      # puente levadizo
    for e in range(6): x = (-1 + (e + .5) / 3) * k * .92; M.viga(o + V3((x, 0, 0)), o + V3((x, 0, 0)) + d * L, .14, ma, .5)
    for t in (.5, 1.6, 2.7): M.viga(o + V3((-k * .9, 0, .0)) + d * t, o + V3((k * .9, 0, 0)) + d * t, .2, hi)
    for q in (-1, 1): M.palo(o + V3((q * k * .9, 0, 0)) + d * L, (q * w(H), -w(H), H), .035, .035, so, 6)
    M.palo((0, w(H), H), (0, w(H), H + 1.9), .06, .04, mo, 7); return s
if __name__ == '__main__':
    k, D = sys.argv[1:3]; n, cel, pie = TAN[k]; s = escena(int(os.environ.get("MU", 20))); mats(); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    W_, H_ = cel[0] * n, cel[1] * 8; cw, ch = cel[0] / PPM, cel[1] / PPM
    for i in range(n):
        me = globals()[k](i).M.fin(f'{k}{i}')
        for d in range(8): poner(s, me, S((i + pie[0]) * cw - W_ / PPM / 2, (H_ / PPM / 2 - (d + 1 - pie[1]) * ch) / SE), giro(d))
    camara(s, 0, 0, max(W_, H_) / PPM, W_, H_); s.render.filepath = f'{D}/{k}.png'; bpy.ops.render.render(write_still=True)
