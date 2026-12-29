# Barcos de cada raza a escala real, con sus soldados a bordo, para el mapa vivo: transporte (tra), galera (gal), carraca (nav) y leviatán (lev).
# Ocho rumbos cada uno, con su sombra sobre el agua. Los dibuja EJER.flota (ejercitos.js).
# uso: python naves.py <reino> <carpeta> [tipos]      después: python naves.py hoja <carpeta>  -> img/ciudad3/nave-<reino>-<tipo>.webp y naves.json
import sys, os, json, math; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_]
PPN = dict(tra=20, gal=18, nav=18, lev=14)      # píxeles por metro
def junta(D, f):      # el barco sobre su sombra
    import numpy as np; from PIL import Image, ImageFilter
    A = np.asarray(Image.open(f'{D}/{f}'), 'f4') / 255; z = np.asarray(Image.open(f'{D}/s-{f}').split()[3].filter(ImageFilter.GaussianBlur(1.1)), 'f4') / 255 * .46; a = A[..., 3]; t = a + z * (1 - a); c = (A[..., :3] * a[..., None] + np.array([.03, .08, .12]) * (z * (1 - a))[..., None]) / np.maximum(t, 1e-4)[..., None]
    return (np.dstack([c, t]) * 255 + .5).clip(0, 255).astype('u1')
def hoja(D):
    import numpy as np; from PIL import Image
    O = A_ + '/../../img/ciudad3/'; J = {}
    for f in sorted(x for x in os.listdir(D) if x.endswith('-0.png') and not x.startswith('s-')):
        r, k, _ = f.split('-'); C = []
        for d in range(8):
            A = junta(D, f'{r}-{k}-{d}.png'); m = A[..., 3] > 8; ys, xs = np.where(m); assert xs.min() > 0 and xs.max() < A.shape[1] - 1 and ys.min() > 0 and ys.max() < A.shape[0] - 1, (r, k, d, 'se sale'); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            A[~m] = 0; C.append((A[y0:y1, x0:x1], A.shape[1] / 2 - x0, A.shape[0] / 2 - y0))
        W = max(c.shape[1] for c, _, _ in C); W = max(W * 3, 1000); x = y = h = 0; P = {}
        for i in sorted(range(8), key=lambda i: -C[i][0].shape[0]):
            b, a = C[i][0].shape[:2]
            if x + a > W: x = 0; y += h + 2; h = 0
            P[i] = (x, y); x += a + 2; h = max(h, b)
        S_ = np.zeros((y + h, W, 4), 'u1')
        for i, (u, v) in P.items(): c = C[i][0]; S_[v:v + c.shape[0], u:u + c.shape[1]] = c
        Image.fromarray(S_).save(f'{O}nave-{r}-{k}.webp', quality=80, method=6, alpha_quality=80); J.setdefault(r, {})[k] = dict(ppm=PPN[k], v=[[int(P[i][0]), int(P[i][1]), int(C[i][0].shape[1]), int(C[i][0].shape[0]), round(C[i][1]), round(C[i][2])] for i in range(8)])
        print(r, k, S_.shape[1], S_.shape[0], os.path.getsize(f'{O}nave-{r}-{k}.webp') // 1024, 'KB')
    f = O + 'naves.json'; T = json.load(open(f)) if os.path.exists(f) else {}
    for r in J: T.setdefault(r, {}).update(J[r])
    json.dump(T, open(f, 'w'), separators=(',', ':'))
if __name__ == '__main__' and sys.argv[1] == 'hoja': hoja(sys.argv[2]); sys.exit()
import tropas as Tr, razas as Rz; from tropas import *; from PIL import Image, ImageDraw, ImageFilter
# casco: dos tonos de madera, faja pintada, borde; vela, listas, dibujo; proa, y detalles
def Q(m1, m2, faja, orla, vela, lista, dib, proa='voluta', **a): return dict(m1=m1, m2=m2, faja=faja, orla=orla, vela=vela, lista=lista, dib=dib, proa=proa, **a)
R_ = dict(
    aldric=Q('#7a5634', '#5f4228', '#34507c', '#c8a04a', '#ece0c4', '#3f5d8c', '#2f4c80'),
    saltmar=Q('#5e3a26', '#452a1c', '#7a2630', '#c79a4a', '#a8413a', '#7c2a2c', '#f0dcae', listas=1),
    eldwen=Q('#c0a070', '#a5855a', '#5f8040', '#e0c060', '#5f8a45', '#4a7236', '#f0e2a0', 'cisne', latina=1),
    thalyr=Q('#a88a5c', '#8a6e46', '#2f5a4a', '#d0c48a', '#b8c8a0', '#8fa87c', '#2f5a3c', 'cisne'),
    khardun=Q('#6a6864', '#54524f', '#3c3e44', '#a88a4c', '#5a6068', '#42474e', '#d8c08a', 'espolon', hierro=1),
    durnhal=Q('#5a3c28', '#40291c', '#38322e', '#c98a3a', '#b0702c', '#7c4a20', '#2a1c12', 'espolon', hierro=1, forja=1),
    varn=Q('#a03a26', '#822c1e', '#d8a850', '#e0b45c', '#b4302a', '#8c211e', '#f2d48a', 'espolon', ojo=1),
    myrr=Q('#c89a5c', '#a87c44', '#5c3a90', '#e0b850', '#f0e4c8', '#6a4498', '#5c3a90'),
    umbral=Q('#2c2826', '#1e1b1a', '#1c3a2c', '#4a6a58', '#2a2e2c', '#1c201e', '#58c884', 'craneo', rota=1),
    neutral=Q('#80684a', '#665238', '#5c564c', '#9a8c6c', '#d0c4a8', '#a8997c', None),
    troll=Q('#6a5236', '#4e3c28', '#5a4a30', '#8a7a5a', '#8a7450', '#6a5638', '#2e2418', 'craneo', balsa=1, esc=1.2, rota=1),
    gnomo=Q('#94623a', '#784c2a', '#3f7a6a', '#d8a048', '#d8b88a', '#b0642c', '#7a3a20', 'voluta', rueda=1, forja=1, esc=.8),
    hada=Q('#dcd4e4', '#c0b4d0', '#8a5aa8', '#f0d890', '#c49ad8', '#a87cc4', '#fff2c8', 'cisne', hoja=1, latina=1, esc=.85),
    centauro=Q('#94542e', '#784022', '#a8321e', '#e0b054', '#ecdcb8', '#a8381e', '#8c2c1c', 'dragon', balsa=1, esc=1.25),
    gigante=Q('#5c4a3c', '#463830', '#4a6a88', '#a8c4d8', '#e4e8ec', '#8ab4d0', '#3c78a8', 'dragon', escudos=1, esc=1.5),
    triton=Q('#d8b8a4', '#c49a88', '#2f8088', '#f0d8b0', '#f0c8c0', '#e0a09c', '#2f7a84', 'cisne', concha=1))
def tinta(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def lona(re, q, dib=True):      # la vela pintada: paños cosidos, listas, el dibujo del reino y manchas de uso
    k = ('d' if dib else 'l'); m = 'vela' + re + k
    if m in mats: return mats[m]
    n = 640; im = Image.new('RGB', (n, n), tinta(q['vela'])); d = ImageDraw.Draw(im); li = tinta(q['lista'])
    if q.get('listas') or not dib:
        for i in range(0, 8, 2): d.rectangle((i * n / 8 + n / 16, 0, (i + 1) * n / 8 + n / 16, n), fill=li)
    else: d.rectangle((0, 0, n, n * .07), fill=li); d.rectangle((0, n * .9, n, n * .96), fill=li)
    if dib and q['dib'] and os.path.exists(f'{A_}/emblemas/{re}.png'): e = Image.open(f'{A_}/emblemas/{re}.png').split()[3].resize((int(n * .66),) * 2, Image.LANCZOS); im.paste(tinta(q['dib']), (int(n * .17), int(n * .17)), e)
    s = np.asarray(im, 'f4'); rn = np.random.default_rng(7); z = np.asarray(Image.fromarray((rn.random((9, 9)) * 255).astype('u1')).resize((n, n), Image.BICUBIC), 'f4') / 255; s = s * (.86 + .22 * z)[..., None]
    for i in range(1, 8): s[:, int(i * n / 8) - 2:int(i * n / 8) + 2] *= .78      # costuras
    for i in (.33, .62): s[int(i * n) - 3:int(i * n) + 3] *= .8
    f = f'/tmp/vela-{re}-{k}.png'; Image.fromarray(np.clip(s, 0, 255).astype('u1')).save(f); mats[m] = material_tela(m, f); return mats[m]
class Barco:
    def __init__(s, re, k):
        s.re = re; s.q = q = R_[re]; s.k = k; s.M = Malla(3); s.g = []; e = s.e = q.get('esc', 1); L, B, H = dict(tra=(20, 6.4, 1.9), gal=(29, 5.4, 1.7), nav=(27, 8.2, 3.1), lev=(43, 11.5, 4.6))[k]; s.L, s.B, s.H = L * e, B * e, H * (e ** .5)
        w = lambda n, c, **a: mt(n + 'n', c, bump=.8, esc=9, variar=.3, **a); s.m1 = w('ma', q['m1']); s.m2 = w('mb', q['m2']); s.mo = w('mo', '#%02x%02x%02x' % tuple(int(v * .62) for v in tinta(q['m2']))); s.fa = mt('faja', q['faja'], rug=.6, bump=.4, esc=10); s.cu = w('cub', '#a08458' if re not in ('umbral', 'khardun') else '#5c5044'); s.or_ = mt('orla', q['orla'], rug=.35, metal=.75); s.so = tela('#b8a47a', fibra=50); s.hi = mt('hie', '#3c3e44', rug=.45, metal=.6); s.pa = mt('palo', '#5a4028', bump=.6)
        if q.get('hierro'): s.m1 = mt('pl1', q['m1'], rug=.5, metal=.55, bump=.5, esc=6); s.m2 = mt('pl2', q['m2'], rug=.5, metal=.55, bump=.5, esc=6)
        s.cp, s.ca = dict(tra=(1.0, .7), gal=(1.0, .9), nav=(.55, .35), lev=(.55, .4))[k]
        getattr(s, k)()
    def an(s, t):      # media manga en t (-1 proa, 1 popa)
        p = 2.4 if t < 0 else (2.6 if s.k in ('tra', 'gal') else 7); return s.B / 2 * max(.03, 1 - abs(t) ** p) ** .75
    def bo(s, t): return s.H * (1 + s.cp * max(0, -t) ** 2.6 + s.ca * max(0, t) ** 2.6)      # borda
    def cz(s, t): return s.H * (.42 + .35 * abs(t) ** 3)      # cubierta
    def pt(s, t, u, q, e=0): w = s.an(t) + e; return (q * w * (.70 + .30 * u ** .55), t * s.L / 2 * (.93 + .07 * u), u * s.bo(t))
    def casco(s, filas=7):
        M = s.M; n = 34; T = [math.sin((i / n - .5) * math.pi) for i in range(n + 1)]
        for q in (-1, 1):
            for j in range(filas):
                u0, u1 = j / filas, (j + 1) / filas; m = s.fa if j == filas - 2 else s.or_ if j == filas - 1 and s.k == 'lev' else (s.m1, s.m2)[j % 2]; P = [s.pt(t, u, q, e) for t in T for u, e in ((u0, .09), (u1, 0))]      # tablas en escalón
                M.pol(P, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], m); I = [s.pt(t, u, q, -.16) for t in T for u in (u0, u1)]; j > 1 and M.pol(I, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], s.mo)
            for i in range(n): M.viga(s.pt(T[i], 1, q, -.06), s.pt(T[i + 1], 1, q, -.06), .30, s.m2 if s.q.get('hierro') else s.mo, .16)
            for i in range(2, n - 1, 2): M.viga(s.pt(T[i], .05, q, .05), s.pt(T[i], 1, q, .04), .13, s.mo, .12)      # cuadernas
            if s.q.get('hierro'): [M.palo(s.pt(T[i], u, q, .02), s.pt(T[i], u, q, .20), .09, .06, s.or_, 6) for i in range(3, n - 2, 2) for u in (.3, .62)]
        D = [(q * (s.an(t) * .95 - .12), t * s.L / 2 * .97, s.cz(t)) for t in T[1:-1] for q in (-1, 1)]; k = len(T) - 3
        M.pol(D, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], s.cu)
        for x in np.arange(-s.B / 2, s.B / 2, .42):      # tablazón de cubierta
            Y = [t for t in T if s.an(t) * .95 - .2 > abs(x)]
            for a, b in zip(Y, Y[1:]): M.viga((x, a * s.L / 2 * .97, s.cz(a) + .012), (x, b * s.L / 2 * .97, s.cz(b) + .012), .05, s.mo, .02)
    def proa(s, gr=1.):
        M = s.M; y0 = -s.L / 2; z0 = s.bo(-1); p = s.q['proa']; h = s.H * gr + .8; R = lambda *P: [V3((0, y0 - a, z0 + b)) for a, b in P]
        C = dict(voluta=R((-.3, -.6), (.5, .5), (1.0, 1.1), (1.1, 1.7), (.7, 2.0), (.4, 1.7), (.6, 1.4)), cisne=R((-.3, -.6), (.5, .4), (.7, 1.3), (.3, 2.2), (.4, 2.9), (.9, 3.1), (1.35, 2.8)), dragon=R((-.3, -.6), (.6, .5), (1.0, 1.4), (.8, 2.3), (.9, 2.9), (1.5, 3.1), (2.1, 2.8)), espolon=R((-.3, -.6), (.2, .6), (.1, 1.3), (-.2, 1.7)), craneo=R((-.3, -.6), (.5, .4), (.9, 1.1), (1., 1.7)))[p]; C = [V3((c.x, y0 + (c.y - y0) * gr, z0 + (c.z - z0) * gr)) for c in C]
        m = s.or_ if s.k in ('nav', 'lev') and p != 'craneo' else s.m1
        for i in range(len(C) - 1): r = lambda j: (.34 - .035 * j) * gr; M.palo(C[i], C[i + 1], r(i), r(i + 1), m, 12); M.torno([(.01, C[i + 1].z - r(i + 1)), (r(i + 1), C[i + 1].z), (.01, C[i + 1].z + r(i + 1))], m, 12, (0, C[i + 1].y))
        e = C[-1]; g = gr
        if p == 'dragon':
            M.palo(e, e + V3((0, -.8, -.15)) * g, .3 * g, .14 * g, m, 10); M.palo(e + V3((0, .1, -.25)) * g, e + V3((0, -.6, -.5)) * g, .14 * g, .06 * g, m, 8); [M.palo(e + V3((q * .15, .2, .2)) * g, e + V3((q * .4, .9, .7)) * g, .1 * g, .01, s.or_, 7) for q in (-1, 1)]; [M.palo(c, c + V3((0, .45, .25)) * g, .13 * g, .01, s.or_, 5) for c in C[2:-1]]
        if p == 'cisne': M.palo(e, e + V3((0, -.55, -.35)) * g, .16 * g, .02, s.or_, 8)
        if p == 'espolon': M.palo((0, y0 + .8, .35), (0, y0 - 2.2 * g, .3), .5 * g, .08, s.or_ if not s.q.get('hierro') else s.hi, 10); [M.palo((0, y0 + .4, .35 + z), (0, y0 - 1.5 * g, .35 + z), .16 * g, .05, s.or_, 7) for z in (.35, -.1)]
        if p == 'craneo':
            b = mt('huesoN', '#d8cdb0', rug=.7); M.torno([(.02, e.z - .3 * g), (.42 * g, e.z - .1 * g), (.5 * g, e.z + .3 * g), (.3 * g, e.z + .62 * g), (.01, e.z + .7 * g)], b, 14, (0, e.y)); [M.palo((q * .4 * g, e.y, e.z + .4 * g), (q * 1.1 * g, e.y - .3 * g, e.z + 1.1 * g), .16 * g, .02, b, 8) for q in (-1, 1)]; [M.palo((q * .18 * g, e.y - .4 * g, e.z + .25 * g), (q * .18 * g, e.y - .52 * g, e.z + .25 * g), .12 * g, .12 * g, mt('neg', '#0c0c0c'), 8) for q in (-1, 1)]
        if s.q.get('ojo'):
            for q in (-1, 1): a = V3(s.pt(-.80, .55, q, .1)); M.palo(a, a + V3((q * .08, 0, 0)), .42, .42, mt('blN', '#f0e8d4'), 14); M.palo(a, a + V3((q * .13, 0, 0)), .18, .18, mt('neg', '#0c0c0c'), 10)
    def popa(s):      # codaste curvo de las naves abiertas
        y0 = s.L / 2; z0 = s.bo(1); C = [V3((0, y0 + a, z0 + b)) for a, b in ((-.3, -.6), (.5, .4), (.8, 1.2), (.5, 2.0), (-.1, 2.4))]; [s.M.palo(C[i], C[i + 1], .3 - .05 * i, .25 - .05 * i, s.m1, 10) for i in range(4)]; s.M.viga((s.an(.8) + .2, y0 * .82, 0), (s.an(.8) + .25, y0 * .84, s.bo(.8) + .3), .4, s.m2, .1)
    def mastil(s, y, alto, ancho, z0, velas=1, dib=True, cofa=False, r=.22):
        M = s.M; q = s.q; M.palo((0, y, z0), (0, y + .02 * alto, alto), r, r * .5, s.pa, 12); tp = V3((0, y + .02 * alto, alto)); hb = (alto - z0) * .92
        for i, (f0, f1, w) in enumerate([(.24, .95, 1.)] if velas == 1 else [(.22, .62, 1.), (.66, .95, .72)]):
            a, b = z0 + hb * f0, z0 + hb * f1; W = ancho * w; d = dib and i == 0
            if q.get('latina') and s.k in ('tra', 'gal'): s.latina(y, a, b + (.12 * hb if velas == 1 else 0), W, d); continue
            M.palo((-W / 2 - .3, y - .3, b), (W / 2 + .3, y - .3, b), .13, .13, s.pa, 8); s.vela(y, a, b, W, d)
            for g in (-1, 1): M.palo((g * W / 2, y - .3, b), tp, .03, .03, s.so, 4); M.palo((g * W * .52, y - .8, a), (g * min(s.an(min(.8, (y + 3) / s.L * 2)), W * .5), y + 3, s.H), .03, .03, s.so, 4)
        t_ = y / s.L * 2
        for g in (-1, 1):
            for j in (-1.1, 0, 1.1): M.palo((g * (s.an(t_) - .05), y + 1.2 + j, s.bo(t_)), (0, y + .02 * alto, z0 + hb * .9), .035, .03, s.so, 4)      # obenques
            for i in range(1, 7): f = i / 10; p = lambda j: V3((g * (s.an(t_) - .05), y + 1.2 + j, s.bo(t_))).lerp(V3((0, y + .02 * alto, z0 + hb * .9)), f); M.palo(p(-1.1), p(1.1), .02, .02, s.so, 3)
        if cofa: z = z0 + hb * .64; M.torno([(.5, z - .5), (.95, z), (1.0, z + .7), (.88, z + .7), (.85, z + .05)], s.m1, 16, (0, y))
        n = 8; La = 2.6 * s.e ** .5; P = [tp + V3((.25 * math.sin(i * 1.1), .1 + La * i / n, g * (.42 * (1 - .8 * i / n)) - .25 - .25 * i / n)) for g in (-1, 1) for i in range(n + 1)]; M.pol(P, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], tela(q['faja'] if s.re != 'umbral' else '#2f8a5a'), True); M.torno([(.01, alto - .1), (.14, alto + .05), (.01, alto + .25)], s.or_, 8, (0, tp.y))
    def vela(s, y, a, b, W, dib):      # cuadra, inflada hacia la proa
        n, m = 14, 12; P = []; uv = []; rn = s.M.R
        for j in range(m + 1):
            v = j / m
            for i in range(n + 1): u = i / n; x = (u - .5) * W * (1 - .10 * math.sin(math.pi * v) + .06 * (1 - v)); c = math.sin(math.pi * u) ** .7 * math.sin(math.pi * min(1, .12 + (1 - v) * .80)); P.append((x, y - .35 - .26 * (b - a) * c, a + (b - a) * v + .10 * (b - a) * math.sin(math.pi * u) * (1 - v))); uv.append((u, v))
        C = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]
        if s.q.get('rota'): C = [c for q_, c in enumerate(C) if not (q_ // n < 3 and rn.random() < .35 - .1 * (q_ // n)) and rn.random() > .02]
        s.M.pol(P, C, lona(s.re, s.q, dib), True, uv)
    def latina(s, y, a, b, W, dib):      # triangular, con la entena inclinada
        n = 12; A, B_, C_ = V3((0, y - W * .52, a + .1)), V3((0, y + W * .30, b + .12 * (b - a))), V3((0, y + W * .62, a)); s.M.palo(A + (A - B_) * .06, B_ + (B_ - A) * .08, .12, .06, s.pa, 8); P = []; uv = []; F = []; ix = {}
        for i in range(n + 1):
            for j in range(n + 1 - i):
                u, v = i / n, j / n; p = A + (C_ - A) * u + (B_ - A) * v; c = 4 * u * (1 - u - v) + 3 * v * u; p = p + V3((.20 * W * c + .02, 0, 0)); ix[i, j] = len(P); P.append(p); uv.append((min(1, .10 + u * .8 + v * .45), min(1, .1 + v * .95)))
        for i in range(n):
            for j in range(n - i):
                F.append((ix[i, j], ix[i + 1, j], ix[i, j + 1])); j < n - i - 1 and F.append((ix[i + 1, j], ix[i + 1, j + 1], ix[i, j + 1]))
        s.M.pol(P, F, lona(s.re, s.q, dib), True, uv)
    def remos(s, y0, y1, n):
        for q in (-1, 1):
            for i in range(n): y = y0 + (y1 - y0) * i / (n - 1); t = y / s.L * 2; a = V3((q * (s.an(t) - .5), y - .3, s.bo(t) * .85)); b = V3((q * (s.an(t) + 3.4 * s.e), y + 1.0, .02)); s.M.palo(a, b, .07, .06, s.m1, 6); u = (b - a).normalized(); s.M.viga(b - u * 1.1, b, .34, s.fa, .06)
    def escudos(s, y0, y1, n, r=.5):
        c2 = mt('escN', s.q['vela'], rug=.6)
        for q in (-1, 1):
            for i in range(n): y = y0 + (y1 - y0) * i / (n - 1); a = V3(s.pt(y / s.L * 2, .86, q, .12)); s.M.palo(a, a + V3((q * .10, 0, 0)), r, r * .92, (s.fa, c2)[i % 2], 16); s.M.palo(a, a + V3((q * .2, 0, 0)), r * .28, r * .16, s.or_, 10)
    def castillo(s, t0, t1, alto, troneras=True):      # castillo de proa o de popa con barandal
        M = s.M; n = 8; T = [t0 + (t1 - t0) * i / n for i in range(n + 1)]; w = lambda t: s.an(t) + .02; z0 = lambda t: s.bo(t) - .05; zt = max(z0(t0), z0(t1)) + alto; Y = lambda t: t * s.L / 2 * 1.0
        for q in (-1, 1):
            for j in range(4):
                P = [(q * (w(t) + .06 * (1 - e)), Y(t), z0(t) + (zt - z0(t)) * (j + e) / 4) for t in T for e in (0, 1)]; M.pol(P, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], s.fa if j == 2 else (s.m1, s.m2)[j % 2])
            for i in range(n + 1): M.viga((q * (w(T[i]) - .05), Y(T[i]), zt), (q * (w(T[i]) - .05), Y(T[i]), zt + .95), .13, s.m2)
            for i in range(n): [M.viga((q * (w(T[i]) - .05), Y(T[i]), zt + h), (q * (w(T[i + 1]) - .05), Y(T[i + 1]), zt + h), g, m) for h, g, m in ((.95, .17, s.or_), (.5, .09, s.m2), (.02, .22, s.mo))]
            if troneras: [(M.viga((q * (w(t) - .1), Y(t), z0(t) + alto * .35), (q * (w(t) + .12), Y(t), z0(t) + alto * .35), .5, s.or_), M.viga((q * w(t), Y(t), z0(t) + alto * .35), (q * (w(t) + .15), Y(t), z0(t) + alto * .35), .36, mt('luzN', '#ffc060' if s.re != 'umbral' else '#60ff90', emite=2.5))) for t in T[2:-1:2]]
        for t, m in ((t0, s.m1), (t1, s.m1)): M.pol([(-w(t), Y(t), s.cz(t)), (w(t), Y(t), s.cz(t)), (w(t), Y(t), zt), (-w(t), Y(t), zt)], [(0, 1, 2, 3)], m); M.viga((-w(t), Y(t), zt + .95), (w(t), Y(t), zt + .95), .16, s.or_); [M.viga((x * w(t), Y(t), zt), (x * w(t), Y(t), zt + .95), .1, s.m2) for x in (-.6, -.2, .2, .6)]
        M.pol([(q * w(t), Y(t), zt) for t in T for q in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], s.cu)
        if t1 > .7:      # espejo de popa: ventanas y farol
            for i in range(-2, 3): x = i * w(t1) * .36; M.viga((x, Y(t1) - .05, zt - alto * .55), (x, Y(t1) + .1, zt - alto * .55), w(t1) * .24, mt('luzN', '#ffc060' if s.re != 'umbral' else '#60ff90', emite=2.5), alto * .4)
            M.viga((-w(t1), Y(t1) + .06, zt - alto * .15), (w(t1), Y(t1) + .06, zt - alto * .15), .2, s.or_); M.palo((0, Y(t1), zt + .9), (0, Y(t1) + .3, zt + 1.8), .06, .05, s.or_, 6); M.torno([(.05, zt + 1.7), (.24, zt + 1.85), (.22, zt + 2.3), (.03, zt + 2.55)], mt('luzN', '#ffc060', emite=2.5), 10, (0, Y(t1) + .3))
        return zt
    def forja(s, y, z):      # chimeneas y caldera
        M = s.M; M.palo((-1.0, y, z + .7), (1.0, y, z + .7), .8, .8, s.or_, 16); [M.palo((x, y - .2, z + .7), (x, y - .2, z + 4.6), .34, .27, s.hi, 12) for x in (-.6, .6)]; [M.torno([(.27, z + 4.4), (.42, z + 4.5), (.42, z + 4.8), (.27, z + 4.9)], s.or_, 12, (x, y - .2)) for x in (-.6, .6)]; M.viga((-.35, y - .8, z + .6), (.35, y - .8, z + .6), .5, mt('brasa', '#ff7a20', emite=6))
    def rueda(s, y, r=2.1):
        for q in (-1, 1):
            x = q * (s.an(y / s.L * 2) + .7); [s.M.palo((x + e, y, r * .55), (x + e + .06, y, r * .55), r * .98, r * .98, s.or_, 26) for e in (-.62, .56)]
            for i in range(12): a = i * math.pi / 6; d = V3((0, math.cos(a), math.sin(a))); c = V3((x, y, r * .55)); s.M.viga(c + d * r * .75 - X_ * .55, c + d * r * .75 + X_ * .55, .62 * r * .5, s.m1, .08) if (c + d * r).z > -.2 else 0
            u = x + q * .64; [s.M.viga((u, y - r * .95 * math.cos(b), r * .55 - r * .95 * math.sin(b)), (u, y + r * .95 * math.cos(b), r * .55 + r * .95 * math.sin(b)), .16, s.mo, .06) for b in (0, .785, 1.571, 2.356)]; s.M.palo((u, y, r * .55), (u + q * .2, y, r * .55), r * .24, r * .18, s.hi, 12)
        return 1
    def gente(s, P):      # P: [(x, y, z)]
        s.g += P
    def filas(s, y0, y1, n, m, salta=()):      # n a lo largo, m a lo ancho, sobre cubierta
        for i in range(n):
            y = y0 + (y1 - y0) * i / max(1, n - 1); t = y / s.L * 2; w = s.an(t) * .95 - .6
            if any(abs(y - c) < .8 for c in salta): continue
            for j in range(m): x = (2 * j / (m - 1) - 1) * w if m > 1 else 0; s.g.append((x * .9, y + .25 * ((i + j) % 2), s.cz(t)))
    def tra(s):
        q = s.q; e = s.e; G = s.re in ('gigante', 'centauro', 'troll'); n = 5 if G else 6
        if q.get('balsa'):      # balsa de troncos atados
            M = s.M; W, L = s.B * 1.15, s.L * .8; k = int(W / .75)
            for i in range(k): x = (i + .5) / k * W - W / 2; j = M.R.uniform(-.5, .5); M.palo((x, -L / 2 + j, .30), (x, L / 2 + j, .32), .40, .37, (s.m1, s.m2)[i % 2], 12)
            [M.viga((-W / 2, y, .78), (W / 2, y, .78), .3, s.mo) for y in (-L * .4, -L * .13, L * .13, L * .4)]; [M.palo((x, y - .25, .75), (x, y + .25, .75), .42, .42, s.so, 10) for y in (-L * .4, L * .4) for x in np.arange(-W / 2 + .4, W / 2, W / k)]
            s.an = lambda t: W / 2; s.cz = lambda t: .74; s.bo = lambda t: .9; s.L = L; s.mastil(-L * .1, 9.5 * e ** .5, W * .85, .7); s.gente([(x, y, .72) for y in (-L * .36, L * .1, L * .36) for x in (-W * .32, 0, W * .32) if x or y > 0]); return
        if q.get('hoja'): s.fa = mt('hojaN', '#8ac04a', rug=.6); s.m1 = mt('hoja1', '#6fa83c', rug=.6, bump=.5); s.m2 = mt('hoja2', '#5c9432', rug=.6, bump=.5)
        s.casco(6); s.proa(); s.popa(); y = -s.L * .06; s.mastil(y, 12.5 * e ** .5, s.B * 1.45, s.cz(0)); q.get('rueda') and (s.rueda(2.), s.forja(s.L * .3, s.cz(.6))); q.get('escudos') and s.escudos(-s.L * .3, s.L * .3, 7, .6)
        s.filas(-s.L * .34, s.L * (.12 if q.get('rueda') else .36), n, 2 if G else 3, (y,))
        for x, y_ in ((.5, s.L * .20), (-.6, s.L * .23)): s.M.viga((x, y_ - .45, s.cz(0) + .4), (x, y_ + .45, s.cz(0) + .4), .8, s.m1) if not G else 0
    def gal(s):
        s.casco(6); s.proa(1.1); s.popa(); e = s.e; s.mastil(-s.L * .08, 12.5 * e ** .5, s.B * 1.75, s.cz(0)); s.q.get('rueda') and s.rueda(2.) or s.remos(-s.L * .28, s.L * .30, 9); s.escudos(-s.L * .30, s.L * .32, 11, .46 * e ** .5); s.q.get('forja') and s.forja(s.L * .22, s.cz(.4))
        s.filas(-s.L * .36, s.L * .36, 6 if e > 1.1 else 7, 2, (-s.L * .08,) + ((s.L * .22,) if s.q.get('forja') else ()))
    def concha(s, y, z, r):      # abanico de valva
        n = 9
        for i in range(n): a = math.pi * (.08 + .84 * i / (n - 1)); s.M.palo((0, y, z), (r * math.cos(a), y + .4, z + r * math.sin(a)), .12, r * .2, (s.m1, s.fa)[i % 2], 8)
    def nav(s):
        s.casco(8); s.proa(1.1); e = s.e; z = s.castillo(.52, .97, 1.7); z1 = s.castillo(-.72, -.42, .9, False); y0 = -s.L / 2; s.M.palo((0, y0 + .6, s.bo(-1) + .3), (0, y0 - 4, s.bo(-1) + 2.4), .16, .09, s.pa, 8)
        a = e ** .5; s.mastil(-s.L * .24, 13.5 * a, s.B * .95, s.cz(-.4), 2, False); s.mastil(s.L * .05, 16.5 * a, s.B * 1.2, s.cz(0), 2, True, True, .28); s.mastil(s.L * .33, 11.5 * a, s.B * .7, z, 1, False)
        s.q.get('rueda') and s.rueda(1.5, 2.6); s.q.get('forja') and s.forja(s.L * .17, s.cz(.3)); s.q.get('escudos') and s.escudos(-s.L * .18, s.L * .22, 7, .6); s.q.get('concha') and s.concha(s.L * .47, z + .5, 2.2)
        s.filas(-s.L * .14, s.L * .2, 3 if e > 1.1 else 4, 2, (s.L * .05,)); w = s.an(.75) * .7; s.gente([(q * w, y, z) for q in (-1, 1) for y in ((s.L * .41,) if e > 1.1 else (s.L * .30, s.L * .43))] + [(q * s.an(-.55) * .6, -s.L * .28, z1) for q in (-1, 1)])
    def lev(s):
        s.casco(10); s.proa(1.7); e = s.e; z = s.castillo(.42, .97, 2.4); z1 = s.castillo(-.76, -.44, 1.6); y0 = -s.L / 2; s.M.palo((0, y0 + .8, s.bo(-1) + .4), (0, y0 - 6, s.bo(-1) + 3.6), .24, .12, s.pa, 8)
        a = e ** .5; s.mastil(-s.L * .30, 19 * a, s.B * 1.0, z1, 2, False, False, .3); s.mastil(-s.L * .06, 24 * a, s.B * 1.25, s.cz(0), 2, True, True, .4); s.mastil(s.L * .16, 21 * a, s.B * 1.05, s.cz(.3), 2, False, True, .34); s.mastil(s.L * .36, 15.5 * a, s.B * .7, z, 1, False, False, .26)
        for q in (-1, 1):      # portas
            for i in range(11): t = -.60 + 1.1 * i / 10; a_, b_ = V3(s.pt(t, .46, q, 0)), V3(s.pt(t, .46, q, .16)); s.M.viga(a_, b_, .8, s.or_); s.M.viga(a_, b_ + V3((q * .05, 0, 0)), .55, mt('neg', '#0c0c0c')); s.M.palo(b_, b_ + V3((q * .5, 0, 0)), .16, .13, s.hi, 8)
        s.q.get('rueda') and s.rueda(3., 3.8); s.q.get('forja') and s.forja(s.L * .06, s.cz(.1)); s.q.get('concha') and s.concha(s.L * .47, z + .5, 3.4); s.q.get('escudos') and s.escudos(-s.L * .2, s.L * .18, 10, .7)
        s.filas(-s.L * .20, s.L * .19, 5, 2, (-s.L * .06,)); w = s.an(.7) * .75; s.gente([(q * w, s.L * y, z) for q in (-1, 1) for y in (.26, .44)] + [(q * s.an(-.6) * .6, y, z1) for q in (-1, 1) for y in (-s.L * .25, -s.L * .34)])
if __name__ == '__main__':
    re, D = sys.argv[1:3]; KS = (sys.argv[3] if len(sys.argv) > 3 else 'tra,gal,nav,lev').split(','); RU = [int(x) for x in os.environ.get('RUMBOS', '0,1,2,3,4,5,6,7').split(',')]; ver = float(os.environ.get('VER', 1)); GR = 'aldric' if re == 'neutral' else re; T = tropa(GR)
    for k in KS:
        mats.clear(); s = escena(int(os.environ.get('MU', 32))); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        b = Barco(re, k); me = b.M.fin(k); o = poner(s, me, (0, 0, 0)); mm = [malla({**T[q], 'vuela': 0}, None).fin(q) for q in ('lancero', 'arquero', 'guardia')]; H = [poner(s, mm[(i * 7 + i // 3) % 3], p, 0) for i, p in enumerate(b.g)]; ps = [tuple(p) for p in b.g]
        z = max(v[2] for v in b.M.v); lado = int((b.L * 1.12 + 7 + z * 1.6) * PPN[k] * ver) // 2 * 2; camara(s, 0, 0, lado / PPN[k] / ver, lado, lado)
        neg = bpy.data.materials.new('som'); neg.use_nodes = True; N = neg.node_tree.nodes; N['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1); u = S(SOL.x, SOL.y, SOL.z); PL = Matrix.Identity(4); PL[0][2] = -u.x / u.z; PL[1][2] = -u.y / u.z; PL[2][2] = .001      # la sombra: todo aplastado sobre el agua, en contra del sol
        vac = bpy.data.objects.new('v', None); s.collection.objects.link(vac)
        for d in RU:
            a = giro(d); o.rotation_euler = (0, 0, a); c_, s_ = math.cos(a), math.sin(a)
            for h, p in zip(H, ps): h.location = (p[0] * c_ - p[1] * s_, p[0] * s_ + p[1] * c_, p[2]); h.rotation_euler = (0, 0, a)
            s.render.filepath = f'{D}/{re}-{k}-{d}.png'; bpy.ops.render.render(write_still=True)
            O = [o] + H
            for x in O: x.parent = vac; x.matrix_parent_inverse = PL      # solo así se conserva el sesgo
            vl = s.view_layers[0]; vl.material_override = neg; c = s.cycles; n_ = c.samples; c.samples = 6; c.use_denoising = False; c.max_bounces = 0; s.render.filepath = f'{D}/s-{re}-{k}-{d}.png'; bpy.ops.render.render(write_still=True); vl.material_override = None; c.samples = n_; c.use_denoising = True; c.max_bounces = 5
            for x in O: x.matrix_parent_inverse = Matrix.Identity(4)
        print(re, k, len(me.vertices), lado, flush=True)
