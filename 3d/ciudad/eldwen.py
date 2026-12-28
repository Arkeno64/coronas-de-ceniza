# Eldwen: la ciudad de los sauces. Casas de revoque claro con esquinas de tronco y techos curvos de musgo, piedra blanca con hiedra
# y un árbol gigante por palacio. Comparte la armazón de aldric.py: cambia los materiales, las casas y los edificios propios.
import aldric, saltmar, edificios, flora, pueblos
from aldric import *
import numpy as np
CX = Matrix.Translation; SE, CE = math.sin(math.radians(38.3)), math.cos(math.radians(38.3))
def materiales_r():
    aldric.materiales_r(); m = material; T = material_tex
    MT.update(piedra=T('piedra_e', 'sillar_gemini.webp', 2.4, (1.22, 1.2, 1.1), suciedad=.3, isla=.2), sillar=T('sillar_e', 'sillar_gemini.webp', 3.4, (1.3, 1.29, 1.2), suciedad=.4), mamp=T('mamp_e', 'mamposteria_gemini.webp', 3.0, (1.0, 1.02, .94), suciedad=.5, bump=.9),
        losa=T('losa_e', 'losas_gemini.webp', 3.2, (1.0, 1.0, .9), suciedad=0), musgo=m('musgo', ['#4a5c2a', '#566930', '#3f4f25', '#6b7638'], rug=1, suciedad=0, variar=.45, bump=.4, esc=3), briz1=m('briz1', ['#5d7030', '#6b7d38', '#4f6129', '#838a48'], bump=0, suciedad=0, trans=.3, variar=.35), briz2=m('briz2', ['#46592a', '#536630', '#3b4b24'], bump=0, suciedad=0, trans=.3, variar=.35),
        tejuela=m('tejuela', ['#7a5a38', '#8d6b45', '#694c2e', '#9d7c52'], rug=.95, suciedad=.2, variar=.45, bump=.4), tronco=m('tronco', ['#4a3829', '#6b5440', '#3a2b1f', '#8a7258'], esc=3.2, bump=1.6, suciedad=.5, variar=.5), realce=m('marco_e', ['#6a4a2c', '#7a5834', '#5a3e24'], esc=9, bump=.3, suciedad=.2),
        copa1=m('copa1', ['#4d6b26', '#5f7f2e', '#3f5a20', '#7b9640'], bump=0, suciedad=0, trans=.4, variar=.3), copa2=m('copa2', ['#6d8432', '#86993e', '#5b722a', '#a0a84e'], bump=0, suciedad=0, trans=.4, variar=.3), sauce=m('sauce', ['#7f9a44', '#93ad52', '#6b8538', '#aabb66'], bump=0, suciedad=0, trans=.45, variar=.3),
        teja_t=m('teja_t', ['#3f7a74', '#4d8b84', '#33655f', '#669e95'], rug=.6, suciedad=0, variar=.3), runa=m('runa', ['#8fe6dc', '#a8f0e6'], rug=.4, bump=0, emite=1.1, suciedad=0, mascara=(0, 0, 1), variar=.1), cristal=m('cristal', ['#dfe9e6', '#cfdeda', '#edf3ef'], rug=.25, bump=.1, suciedad=.1),
        tela=m('tela_e', ['#2b7a72'], bump=.1, suciedad=0, trans=.2), tela2=m('tela_e2', ['#c7a24a'], bump=.1, suciedad=0, trans=.2), postigo=m('postigo_e', ['#5f7f4a', '#6e8f56'], suciedad=0), dorado=m('dorado_e', ['#c9a14a', '#d8b35c'], rug=.4, metal=.8, suciedad=0))
    MT['hoja'] = MT['copa1']; MT['teja'] = MT['azul'] = MT['musgo']; MT['gris'] = MT['tejuela']; MT['verde'] = MT['musgo']; MT['teja2'] = MT['teja_b'] = MT['teja_c'] = MT['tejuela']
    MT['revoques'] = [T('rev_e%d' % i, 'revoque.webp', 3.6, c, bump=.5, suciedad=.6, mancha=.2) for i, c in enumerate([(1.28, 1.24, 1.1), (1.22, 1.17, .98), (1.3, 1.28, 1.18), (1.16, 1.12, .92), (1.24, 1.14, .92)])]; MT['pared'] = MT['revoques'][0]
    MT['estandarte'] = material_tela('estandarte_e', AQUI + '/telas/estandarte_eldwen.jpg'); MT['bandera_t'] = material_tela('bandera_e', AQUI + '/telas/bandera_eldwen.jpg')
class Ee(Es):
    def nube(s, P, D, r, mat, corr=.55):      # hojas o briznas de una sola vez
        V, F = flora.hojas(s.R.randrange(1 << 30), np.asarray(P, float), np.asarray(D, float), r, None, corr); M = np.array(s.M); V = V @ M[:3, :3].T + M[:3, 3]; n = len(s.v); k = s.m(MT[mat] if isinstance(mat, str) else mat); s.v += V.tolist(); s.f += (F + n).tolist(); s.mi += [k] * len(F); s.sm += [False] * len(F)
    def pasto(s, f, area, dens=150, r=.062):      # musgo mullido sobre una superficie f(u,t) -> puntos, normales
        g = np.random.default_rng(s.R.randrange(1 << 30)); n = int(area * dens); u, t = g.uniform(0, 1, n), g.uniform(0, 1, n); P, N = f(u, t); q = np.sin(P[:, 0] * .9 + s.R.random() * 6) + np.sin(P[:, 1] * 1.1 + 2) + g.normal(0, .5, n) > .2; P = P + N * g.uniform(.0, .12, n)[:, None]
        for c, mt in ((q, 'briz1'), (~q, 'briz2')): s.nube(P[c], N[c] + [0, 0, .3], r, mt, .7)
        c = g.uniform(0, 1, n) < .006; c.any() and s.nube(P[c] + N[c] * .08, N[c], .1, 'lona', .5)
    def faldon(s, e0, e1, c0, c1, mat, tw=.34, tl=.5, g=.05, comba=0, base=None):
        if mat is not MT['musgo']: return super().faldon(e0, e1, c0, c1, mat, tw, tl, g, comba, base)
        e0, e1, c0, c1 = [np.array(V3(q)) for q in (e0, e1, c0, c1)]
        def P(u, t): u = np.asarray(u, float)[..., None]; t = np.asarray(t, float)[..., None]; a = e0 + (c0 - e0) * t; b = e1 + (c1 - e1) * t; p = a + (b - a) * u; p[..., 2] -= (comba * np.sin(np.pi * t) * (1 - .25 * t))[..., 0]; return p
        K, L = 8, 6; uu, tt = np.meshgrid(np.linspace(0, 1, L + 1), np.linspace(0, 1, K + 1)); Q = P(uu, tt).reshape(-1, 3); N = np.cross(P(1, .5) - P(0, .5) + 1e-9, P(.5, .6) - P(.5, .4)); N = N / (np.linalg.norm(N) + 1e-9); N = N if N[2] > 0 else -N; n = len(Q); up = Q + N * .16; F = []
        for j in range(K):
            for i in range(L): a = j * (L + 1) + i; F.append((a, a + 1, a + L + 2, a + L + 1))
        s.pol([tuple(q) for q in up], F, MT['musgo'], True); s.pol([tuple(q) for q in Q], F, MT['madera']); s.pol([tuple(q) for q in Q[:L + 1]] + [tuple(q) for q in up[:L + 1]], [(i, i + 1, L + 2 + i, L + 1 + i) for i in range(L)], MT['musgo'])
        for c in (0, L): I = [j * (L + 1) + c for j in range(K + 1)]; s.pol([tuple(Q[i]) for i in I] + [tuple(up[i]) for i in I], [(j, j + 1, K + 2 + j, K + 1 + j) for j in range(K)], MT['tabla'])
        w0, w1 = np.linalg.norm(e1 - e0), np.linalg.norm(c1 - c0); alto = np.linalg.norm((c0 + c1 - e0 - e1) / 2); ar = (w0 + w1) / 2 * alto
        def f(u, t): t = 1 - np.sqrt(np.clip(1 - t * (1 - (w1 / max(w0, .01)) ** 2), 0, 1)) if w0 - w1 > .5 else t; t = t / max(1 - w1 / w0, .01) if w0 - w1 > .5 else t; t = np.clip(t, 0, 1); return P(u, t) + N * .16, np.tile(N, (len(u), 1))
        s.pasto(f, ar); g = np.random.default_rng(3); n = int(w0 * 170); u = g.uniform(0, 1, n); s.nube(P(u, 0 * u) + N * .1 + np.stack([0 * u, 0 * u, -g.uniform(0, .28, n)], 1), np.tile(N * [1, 1, 0] + [0, 0, -.4], (n, 1)), .075, 'briz2', .5)
    def capucha(s, perfil, mat, tw=.34, tl=.42, g=.05, c=(0, 0), base=None, n0=5):
        if mat is not MT['musgo']: return super().capucha(perfil, mat, tw, tl, g, c, base, n0)
        s.torno([(r, z) for r, z in perfil], mat, 28, c); Pp = np.array(perfil, float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Pp, axis=0).T))]); ar = np.concatenate([[0], np.cumsum(np.diff(d) * (Pp[1:, 0] + Pp[:-1, 0]) * np.pi)])
        def f(u, t): q = np.interp(np.interp(t * ar[-1], ar, d), d, np.arange(len(d))); r = np.interp(q, np.arange(len(d)), Pp[:, 0]); z = np.interp(q, np.arange(len(d)), Pp[:, 1]); i = np.clip(q.astype(int), 0, len(d) - 2); dr, dz = np.diff(Pp[:, 0])[i], np.diff(Pp[:, 1])[i]; l = np.hypot(dr, dz) + 1e-6; a = 2 * np.pi * u; return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), z], 1), np.stack([dz / l * np.cos(a), dz / l * np.sin(a), -dr / l], 1)
        s.pasto(f, ar[-1]); n = int(Pp[0, 0] * 2 * np.pi * 130); a = np.random.default_rng(1).uniform(0, 6.3, n); s.nube(np.stack([c[0] + Pp[0, 0] * np.cos(a), c[1] + Pp[0, 0] * np.sin(a), Pp[0, 1] - np.random.default_rng(2).uniform(0, .3, n)], 1), np.stack([np.cos(a), np.sin(a), 0 * a - .4], 1), .075, 'briz2', .5)
    def tejado(s, x0, x1, y0, y1, z, tipo='x', p=.36, T=None, ov=.45, tw=.27, tl=.42, base=True):
        T = T or s.tj
        if tipo not in ('x', 'y') or MT[T] is not MT['musgo']: return super().tejado(x0, x1, y0, y1, z, tipo, p, T, ov, tw, tl, base)
        ov = max(ov, .6); p = max(p, .85); M0 = s.M      # dos aguas curvas, con la cumbrera de tronco que se riza en las puntas
        if tipo == 'y': s.M = M0 @ CX(((x0 + x1) / 2, (y0 + y1) / 2, 0)) @ Matrix.Rotation(H_, 4, 'Z'); w, d = y1 - y0, x1 - x0
        else: s.M = M0 @ CX(((x0 + x1) / 2, (y0 + y1) / 2, 0)); w, d = x1 - x0, y1 - y0
        X, Y = w / 2 + ov, d / 2 + ov; ze = z - ov * .55; h = z + d / 2 * p; k = min(.5, d * .07)
        for q in (-1, 1): s.faldon((-X * q, -Y * q, ze), (X * q, -Y * q, ze), (-X * q * 1.03, 0, h), (X * q * 1.03, 0, h), MT[T], comba=k)
        s.rama([(-X * 1.02 + 2.04 * X * i / 12, 0, h + .02) for i in range(13)], [.24] * 13, 'musgo', 8); g = np.random.default_rng(7); n = int(X * 420); a = g.uniform(-.3, 3.44, n); s.nube(np.stack([g.uniform(-X, X, n), np.cos(a) * .25, h + .02 + np.sin(a) * .25], 1), np.stack([0 * a, np.cos(a), np.sin(a)], 1), .065, 'briz1', .6)
        for q in (-1, 1): s.palo((q * (X - .4), 0, h + .14), (q * (X + .5), 0, h + .5), .15, .09, MT['tronco']); s.palo((q * (X + .5), 0, h + .5), (q * (X + .72), 0, h + 1.05), .09, .02, MT['tronco'])
        s.M = M0; return h
    def hastial(s, x0, x1, y0, y1, z, tipo, h, mat): super().hastial(x0, x1, y0, y1, z, tipo, h - .25, mat)
    def lampara(s, x, y, z, l=.8, e=1): s.viga((x, y, z), (x, y, z - l), .03 * e, MT['hierro']); s.torno([(.05 * e, z - l), (.2 * e, z - l - .1 * e), (.17 * e, z - l - .5 * e), (.03 * e, z - l - .6 * e)], MT['vidrio'], 8, (x, y)); s.torno([(.24 * e, z - l - .06 * e), (.04 * e, z - l + .14 * e)], MT['realce'], 8, (x, y))
    def rama(s, P, R, mat='tronco', n=9, arr=.0):
        if mat == 'tronco' and max(R) > .3: n = max(n, 22)      # tubo que sigue una curva, con el grosor de cada punto y la corteza rugosa
        P = [V3(p) for p in P]; V = []; up = V3((.3, .2, 1)).normalized(); f = s.R.uniform(0, 6)
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); X = d.cross(up if abs(d.dot(up)) < .97 else V3((1, 0, 0))).normalized(); Y = d.cross(X)
            for j in range(n): a = 2 * math.pi * j / n; q = R[i] * (1 + .13 * math.sin(3 * a + f + i * .5) + (.075 * math.sin(8 * a + f + i * .8) + .045 * math.sin(13 * a + i * .4) if n > 12 else 0) + s.R.uniform(-.035, .035)); V.append(p + (X * math.cos(a) + Y * math.sin(a)) * q)
        s.pol(V, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(P) - 1) for j in range(n)], MT[mat], True)
        if mat == 'tronco' and max(R) > .3:      # musgo en lo que mira hacia arriba y vetas de corteza
            g = np.random.default_rng(s.R.randrange(1 << 30)); L = sum((b - a).length for a, b in zip(P, P[1:])); m = int(L * max(R) * 260); i = g.integers(0, len(P) - 1, m); u = g.uniform(0, 1, m)[:, None]; A = np.array([tuple(p) for p in P]); Q = A[i] * (1 - u) + A[i + 1] * u; q = (np.array(R)[i] * (1 - u[:, 0]) + np.array(R)[i + 1] * u[:, 0]); d = A[i + 1] - A[i]; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; N = g.normal(0, 1, (m, 3)); N -= (N * d).sum(1)[:, None] * d; N /= np.linalg.norm(N, axis=1)[:, None]; K = Q + N * (q * 1.06)[:, None]; v = (N[:, 2] > .25) & (np.sin(K[:, 0] * 1.3 + f) + np.sin(K[:, 1] * 1.1) + np.sin(K[:, 2] * .8) + g.normal(0, .4, m) > .7)
            v.any() and s.nube(K[v], N[v], .085, 'briz2', .6)
    def copa(s, C, dens=16, r=.2, mats=('copa1', 'copa2')):      # follaje: montones de hojas en cáscara alrededor de cada centro (c, radio)
        g = np.random.default_rng(s.R.randrange(1 << 30)); cs = np.array([tuple(c) for c, _ in C]); rs = np.array([q for _, q in C])
        for i, (c, q) in enumerate(C):
            m = int(q * q * 9 * dens * .16 / max(r, .05) ** 1); d = g.normal(0, 1, (m, 3)); d[:, 2] = np.where(d[:, 2] < -.35, -d[:, 2], d[:, 2]); d /= np.linalg.norm(d, axis=1)[:, None]; b = 1 + .16 * np.sin(d[:, 0] * 7 + i) * np.sin(d[:, 1] * 6 + d[:, 2] * 5); P = np.array(tuple(c)) + d * (q * g.uniform(.62, 1.03, m) * b)[:, None] * [1.12, 1.12, .72]
            v = np.ones(m, bool)
            for j in range(len(C)):      # lo que queda adentro de otro montón no se ve
                if j != i: e = (P - cs[j]) / (rs[j] * .62) / [1.12, 1.12, .72]; v &= (e * e).sum(1) > 1
            alt = P[v][:, 2] > c[2] + q * .15 * math.sin(i * 2.3)
            for z, mt in ((alt, mats[1 if i % 3 == 0 else 0]), (~alt, mats[0])): s.nube(P[v][z], d[v][z] + [0, 0, .4], r, mt)
for q in (aldric, saltmar): q.Es = Ee
edificios.Ed = Ee; pueblos.Ed = Ee
Es = Ee
def esquinero(s, x, y, h, r=.2, raices=3):      # tronco vivo en una esquina
    a0 = math.atan2(y, x); s.rama([(x + math.cos(a0) * .12, y + math.sin(a0) * .12, 0), (x, y, h * .3), (x + s.R.uniform(-.06, .06), y + s.R.uniform(-.06, .06), h * .7), (x, y, h + .25)], [r * 1.7, r * 1.1, r, r * .85])
    for i in range(raices): a = a0 + (i - (raices - 1) / 2) * .8; s.rama([(x, y, .55), (x + math.cos(a) * .4, y + math.sin(a) * .4, .22), (x + math.cos(a) * .95, y + math.sin(a) * .95, -.05)], [r * .9, r * .7, r * .25], n=6)
def casa(seed, w=7.4, d=6, alto=True, techo='teja', frente='alero', rev=0, taller=False, torreta=False, **k):
    s = Ee(seed); R = s.R; X, Y = w / 2, d / 2; h = 4.9 if alto else 2.8; T = 'tejuela' if (seed % 4 == 1 and techo != 'paja') else 'musgo'; s.tj = T; P = MT['revoques'][rev % 5]; tipo = 'x' if frente == 'alero' else 'y'
    s.cubo(-X, X, -Y, Y, 0, h, P); s.cubo(-X - .1, X + .1, -Y - .1, Y + .1, -.2, .7, MT['mamp']); p = 1.0 if d < 6.5 else .9; H = s.tejado(-X, X, -Y, Y, h, tipo, p, T, .75, .3, .45); s.hastial(-X, X, -Y, Y, h, tipo, H, P)
    for x in (-X, X):
        for y in (-Y, Y): esquinero(s, x, y, h, .2)
    C = s.caras(-X, X, -Y, Y)
    for ki, (o, U, N, l) in enumerate(C[:2]):
        n = max(2, int(l / 2.3)); pu = (seed % n) if ki == 0 else -1
        if alto:      # cuerda de madera entre los pisos, un poco arqueada
            B = [o + U * l * i / 6 + N * .1 + Z_ * (2.62 + .1 * math.sin(math.pi * i / 6)) for i in range(7)]; s.rama(B, [.11] * 7, 'realce', 6)
        for i in range(n):
            u = l * (i + .5) / n
            if i == pu:
                s.puerta(o, U, N, u, 1.1, 2.1, True, 0, 1); c = o + U * u + N * .1; s.faldon(c - U * 1.1 + N * 1.1 + Z_ * 2.45, c + U * 1.1 + N * 1.1 + Z_ * 2.45, c - U * .95 + Z_ * 3.05, c + U * .95 + Z_ * 3.05, MT[T], comba=.08); [s.rama([c + U * q + N * .95, c + U * q * 1.02 + N * .98 + Z_ * 1.3, c + U * q * .95 + N * 1.0 + Z_ * 2.45], [.1, .07, .08], n=6) for q in (-1, 1)]
                f = c + U * 1.35 + N * .55; s.lampara(f.x, f.y, 2.6, .25, .8)
            else: s.ventana(o, U, N, u, 1.0, .85, 1.15, True, luz=R.random() < .5); s.mata(o + U * u + N * .28 + Z_ * .95, .2, 'rosa' if (i + ki) % 2 else 'parra', 46, (2.2, 2.2, .7) if 0 else (1.8, 1.8, .7))
            if alto: s.ventana(o, U, N, u, 3.15, .8, 1.1, True, luz=R.random() < .45)
        gable = (tipo == 'x' and ki == 1) or (tipo == 'y' and ki == 0)
        if gable: s.ventana(o, U, N, l / 2, h + .35, .75, .95, True, luz=True); A = o + U * l / 2 + N * .08; [s.rama([o + U * (l / 2 + q * l * .46) + N * .1 + Z_ * h, o + U * (l / 2 + q * l * .3) + N * .12 + Z_ * (h + (H - h) * .42), A + Z_ * (H - .3)], [.13, .12, .09], 'realce', 6) for q in (-1, 1)]
    if alto or w > 7:      # buhardillas de ojo
        for q in ((-.24, .26) if w > 7 else (.05,)):
            if tipo == 'x': s.M = CX((q * w, -Y * .52, h + (H - h) * .36)); s.cubo(-.62, .62, -.35, 1.4, -.5, .75, P); hh = s.tejado(-.62, .62, -.35, 1.7, .75, 'y', .85, T, .3); s.hastial(-.62, .62, -.35, 1.7, .75, 'y', hh, P); s.ventana((-.62, -.36, 0), X_, -Y_, .62, -.15, .62, .85, True, luz=True); s.M = Matrix()
    cx, cy = (X * .55, Y * .45) if tipo == 'x' else (X * .45, Y * .5); s.chimenea(cx, cy, h, H + 1.1, .42, MT['mamp']); s.barril(-X - .6, -Y * .2); s.maceta(X + .5, -Y * .5, 0, 'rosa'); s.mata((-X * .7, -Y - .45, .3), .38, 'parra', 90); s.mata((X + .35, Y * .5, .4), .5, 'copa1', 130)
    if seed % 3 == 0: n = 500; g = np.random.default_rng(seed); u, z = g.uniform(-Y, Y * .5, n), g.beta(1, 1.6, n) * h; s.nube(np.stack([np.full(n, X + .1), u * (.3 + .7 * z / h), z], 1), np.tile([1., 0, .2], (n, 1)), .12, 'briz2')      # hiedra
    if taller: s.toldo((-X, -Y, 0), X_, -Y_, w * .3, 2.6, 2.6, 1.4, 'tela'); s.cajon(-X + 1, -Y - 1.2, .7, 0, .2, True); s.lenia(X + 1.3, .4, 4, 1.4)
    if torreta: torrecilla(s, X - .4, -Y + .4, 1.5, h + 2.4)
    return s
def torrecilla(s, x, y, r, h, T='musgo', luz=True, esbelta=1):      # torre blanca redonda con capuchón de musgo
    s.torno([(r + .35, -.1), (r + .04, 1.4)], MT['mamp'], 28, (x, y)); s.torno([(r - .05, 0), (r - .05, h)], MT['mortero'], 28, (x, y)); s.anillo(r, .9, h, MT['sillar'], .8, .42, .05, (x, y)); s.torno([(r + .05, h - .5), (r + .35, h - .1), (r + .35, h + .1)], MT['piedra'], 28, (x, y))
    for z in np.arange(2.6, h - 1.6, 3.1):
        for a in (-2.2, -1.2, -.2): N = V3((math.cos(a + z), math.sin(a + z), 0)) if 0 else V3((math.cos(a), math.sin(a), 0)); s.ventana(V3((x, y, 0)) + N * (r + .02), (-N.y, N.x, 0), N, 0, z, .5 + r * .08, 1.25, True, luz=s.R.random() < .5)
    e = r + .55; H = r * 2.7 * esbelta; s.capucha([(e, h - .1), (e * .7, h + H * .22), (e * .42, h + H * .47), (e * .2, h + H * .72), (.04, h + H)], MT[T], .3, .4, c=(x, y), base=MT['madera']); s.torno([(.05, h + H - .2), (.2, h + H + .1), (.04, h + H + .4), (.02, h + H + 1.4)], MT['oro'], 8, (x, y)); return h + H
def arbolon(s, h=20, r=1.6, copa=8, seed=1, x=0, y=0, dens=16, hoja=.24, giro_=1.2, base=.36, n=8, raiz=2.6, ventana=None, motas=0):
    """árbol viejo: hebras de tronco que se retuercen, raíces que salen del suelo y copa en montones. Devuelve los centros de la copa"""
    R = random.Random(seed); o = V3((x, y, 0)); C = []; hb = h * .52      # donde se abren las ramas
    s.rama([o + Z_ * -.3, o + Z_ * hb * .35, o + Z_ * hb * .75, o + Z_ * hb * 1.05], [r * 1.05, r * .82, r * .72, r * .5], n=14)
    for i in range(n):
        a = 2 * math.pi * i / n + R.uniform(-.2, .2); e = lambda t, q, z: o + V3((math.cos(t) * q, math.sin(t) * q, z)); P = [e(a - .5, r * raiz * R.uniform(.8, 1.25), -.2), e(a - .22, r * raiz * .74, r * .1), e(a - .12, r * raiz * .5, r * .42), e(a, r * 1.02, r * 1.2)]; G = [r * .04, r * .13, r * .24, r * .34]
        for k in range(1, 6): t = k / 5; P.append(e(a + giro_ * t, r * (.92 - .28 * t), r * 1.15 + (hb - r * 1.15) * t)); G.append(r * (.36 - .12 * t))
        b = a + giro_ + R.uniform(-.2, .2); L = copa * R.uniform(.5, .8); zt = h * (.66 + .16 * (i % 3) / 2); P += [e(b, L * .45, hb + (zt - hb) * .42), e(b + .12, L * .8, hb + (zt - hb) * .8), e(b + .2, L, zt)]; G += [r * .22, r * .15, r * .07]; C.append((P[-1], copa * R.uniform(.34, .44))); corta = ventana and ventana(*C[-1]); s.rama(P[:-3] + [e(b, r * .3, hb * 1.08)] if corta else P, G[:-3] + [r * .1] if corta else G, n=8); c = P[-2].lerp(P[-3], .4)
        for q in (-1, 1): d = b + q * R.uniform(.35, .6); m = e(d, L * R.uniform(.95, 1.25), zt - copa * R.uniform(.02, .22)); C.append((m, copa * R.uniform(.24, .32))); corta or ventana and ventana(*C[-1]) or s.rama([c, c.lerp(m, .5) + Z_ * copa * .06, m], [r * .13, r * .08, r * .03], n=6)
    for i in range(int(n * 1.6)): a = 2 * math.pi * (i + .5) / (n * 1.6) + R.uniform(-.2, .2); e = lambda t, q, z: o + V3((math.cos(t) * q, math.sin(t) * q, z)); k = R.uniform(.7, 1.35); b = R.choice((-1, 1)) * .3; s.rama([e(a + b, r * raiz * k, -.12), e(a + b * .3, r * raiz * k * .72, r * .1), e(a, r * 1.35, r * .3), e(a, r * .95, r * 1.0), e(a + .25, r * .82, r * 2.2)], [r * .03, r * .09, r * .15, r * .15, r * .06], n=8)
    for i in range(5): a = i * 2.51 + .4; C.append((o + V3((math.cos(a) * copa * .3, math.sin(a) * copa * .3, h * .86)), copa * .38))
    C.append((o + Z_ * h * .95, copa * .36))
    if motas: D = []; [D.append((c + V3((math.cos(t) * q * .85, math.sin(t) * q * .85, q * R.uniform(-.25, .45))), q * R.uniform(.38, .55))) for c, q in C for t in [R.uniform(0, 6.3) + k * 6.283 / motas for k in range(motas)]]; C = [(c, q * .82) for c, q in C] + D
    if ventana: C = [(c, q) for c, q in C if not ventana(c, q)]
    s.copa(C, dens, hoja); return C
def anillo_t(s, r0, r1, z, n=30, x=0, y=0, bar=True, a0=0, a1=2 * math.pi, e=.1):      # plataforma de tablas con baranda
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n; d = V3((math.cos(a), math.sin(a), 0)); t = V3((-d.y, d.x, 0)); w = (a1 - a0) * r1 / n / 2 * .94; w0 = w * r0 / r1; c = V3((x, y, z)); s.pol([c + d * r0 - t * w0, c + d * r1 - t * w, c + d * r1 + t * w, c + d * r0 + t * w0] + [p - Z_ * e * 1.5 for p in (c + d * r0 - t * w0, c + d * r1 - t * w, c + d * r1 + t * w, c + d * r0 + t * w0)], [(0, 1, 2, 3), (7, 6, 5, 4), (1, 5, 6, 2), (0, 4, 5, 1), (2, 6, 7, 3)], MT['tabla'])
    if bar:
        m = max(6, int((a1 - a0) * r1 / .9)); Q = [V3((x + math.cos(a0 + (a1 - a0) * i / m) * (r1 - .12), y + math.sin(a0 + (a1 - a0) * i / m) * (r1 - .12), z)) for i in range(m + 1)]
        for p, q in zip(Q, Q[1:]): s.viga(p, p + Z_ * 1.05, .09, MT['realce']); [s.viga(p + Z_ * k, q + Z_ * k, .08, MT['realce']) for k in (.55, 1.02)]
def cabana(s, x, y, z, r, h=2.6, T='musgo', pico=1.5):      # casita redonda sobre una plataforma
    s.torno([(r, z), (r, z + h)], MT['revoques'][0], 24, (x, y))
    for i in range(8): a = 2 * math.pi * i / 8 + .2; d = V3((math.cos(a), math.sin(a), 0)); s.palo(V3((x, y, z)) + d * (r + .04), V3((x, y, z + h)) + d * (r + .04), .1, .09, MT['tronco'])
    for i, a in enumerate((-2.35, -1.57, -.78, 0)): N = V3((math.cos(a), math.sin(a), 0)); o = V3((x, y, 0)) + N * (r + .02); s.puerta(o, (-N.y, N.x, 0), N, 0, 1, 1.9, True, z, 0) if i == 1 else s.ventana(o, (-N.y, N.x, 0), N, 0, z + .9, .7, 1.05, True, luz=True)
    e = r + .8; H = r * pico; s.capucha([(e, z + h - .35), (e * .72, z + h + H * .28), (e * .4, z + h + H * .6), (e * .15, z + h + H * .85), (.05, z + h + H)], MT[T], .3, .4, c=(x, y), base=MT['madera']); s.torno([(.04, z + h + H - .1), (.16, z + h + H + .15), (.03, z + h + H + .9)], MT['oro'], 8, (x, y))
def escalera(s, r, z0, z1, a0, vueltas, w=1.4, x=0, y=0, paso=.24, rf=None):      # escalera de caracol alrededor de un tronco
    n = int((z1 - z0) / paso); Q = []
    for i in range(n):
        a = a0 + 2 * math.pi * vueltas * i / n; z = z0 + (z1 - z0) * i / n; q = rf(z) if rf else r; d = V3((math.cos(a), math.sin(a), 0)); t = V3((-d.y, d.x, 0)); w_ = max(.22, abs(2 * math.pi * vueltas) * (q + w) / n * .56); s.caja(V3((x, y, z)) + d * (q + w / 2), d * w / 2, t * w_, Z_ * .06, MT['tabla'])
        if i % 4 == 0: p = V3((x, y, z)) + d * (q + w - .05); s.viga(p, p + Z_ * 1, .07, MT['realce']); Q.append(p + Z_ * 1); s.palo(V3((x, y, z - .1)) + d * (q + w * .8), V3((x, y, z - .9)) + d * (q - .2), .06, .08, MT['tronco'])
    for p, q in zip(Q, Q[1:]): s.viga(p, q, .08, MT['realce'])
def arco_vivo(s, a, b, h, r=.35, mat='tronco', n=2):      # dos troncos que se cruzan en lo alto
    a = V3(a); b = V3(b)
    for q in range(n): f = lambda t: a.lerp(b, t) + Z_ * h * math.sin(math.pi * min(max(t, 0), 1)) ** .75 + V3((0, .28 * math.sin(t * 9 + q * 3), 0)); s.rama([f(i / 12) for i in range(13)], [r * (1.25 - .7 * math.sin(math.pi * i / 12)) for i in range(13)], mat, 8)
def arqueria(s, P, h=6, w=.9, mat='sillar', techo=False):      # arcos blancos de punto en punto
    for a, b in zip(P, P[1:]):
        s.arcos = getattr(s, 'arcos', 0) + 1; a, b = V3((*a, 0)), V3((*b, 0)); U = (b - a).normalized(); N = V3((U.y, -U.x, 0)); L = (b - a).length; g = .55; m = L / 2; r_ = m - g; K = 10
        s.caja(a + Z_ * (h - 1) / 2, U * g, N * w / 2, Z_ * (h - 1) / 2, MT[mat]); s.caja(a + Z_ * .4, U * (g + .15), N * (w / 2 + .15), Z_ * .4, MT['mamp']); f = lambda t: (m - math.cos(t) * r_, h - 1.4 - r_ * .95 + math.sin(t) ** .8 * r_ * 1.05)
        for q in (-1, 1):
            for j in range(K): (ua, za), (ub, zb) = f(math.pi * j / K), f(math.pi * (j + 1) / K); s.pol([a + U * ua + Z_ * za + N * q * w / 2, a + U * ub + Z_ * zb + N * q * w / 2, a + U * ub + Z_ * (h - .9) + N * q * w / 2, a + U * ua + Z_ * (h - .9) + N * q * w / 2], [(0, 1, 2, 3)[::q]], MT[mat])
        for j in range(K): (ua, za), (ub, zb) = f(math.pi * j / K), f(math.pi * (j + 1) / K); s.pol([a + U * ua + Z_ * za - N * w / 2, a + U * ub + Z_ * zb - N * w / 2, a + U * ub + Z_ * zb + N * w / 2, a + U * ua + Z_ * za + N * w / 2], [(0, 1, 2, 3)], MT['piedra'])
        s.caja((a + b) / 2 + Z_ * (h - .7 + .012 * (s.arcos % 3)), U * (m + g * .62), N * (w / 2 + .12), Z_ * .22, MT['piedra']); g_ = np.random.default_rng(int(a.x * 9 + 500)); n = int(L * 40); u, z = g_.uniform(0, L, n), h - .45 - g_.exponential(.55, n); lado = np.where(g_.uniform(0, 1, n) < .5, 1, -1); A, UU, NN = np.array(a), np.array(U), np.array(N); s.nube(A + UU * u[:, None] + NN * (lado * (w / 2 + .1))[:, None] + np.stack([0 * u, 0 * u, z], 1), NN * lado[:, None] + [0, 0, .3], .13, 'briz1')
def estanque(s, r, z=.12): s.torno([(r, z - .1), (r, z)], MT['agua'], 40); [s.pol(*esfera((math.cos(a) * r * 1.03, math.sin(a) * r * 1.03, .1), (s.R.uniform(.35, .75), s.R.uniform(.3, .6), s.R.uniform(.25, .5)), 9, 6), MT['piedra' if i % 3 else 'mamp'], True) for i, a in enumerate(np.linspace(0, 6.28, int(r * 6), False))]
def sauce_l(s, x, y, h, R_, seed=3, n=130):      # sauce llorón: arco de ramas y cortina de hojas
    R = random.Random(seed); o = V3((x, y, 0)); s.rama([o + V3((.3, 0, -.2)), o + V3((-.1, .1, h * .2)), o + V3((.25, 0, h * .42)), o + V3((0, 0, h * .62))], [h * .085, h * .062, h * .055, h * .045], n=10); P = []; D = []; g = np.random.default_rng(seed)
    for i in range(6): a = i * 1.05; s.rama([o + Z_ * h * .1, o + V3((math.cos(a), math.sin(a), 0)) * h * .08 + Z_ * .3, o + V3((math.cos(a), math.sin(a), 0)) * h * .16 - Z_ * .1], [h * .04, h * .03, h * .01], n=6)
    for i in range(11): a = i * 2.4; q = R_ * R.uniform(.4, .75); s.rama([o + Z_ * h * .55, o + V3((math.cos(a) * q * .5, math.sin(a) * q * .5, h * .84)), o + V3((math.cos(a) * q, math.sin(a) * q, h * R.uniform(.84, .93)))], [h * .03, h * .018, h * .008], n=6)
    for i in range(int(n * R_)):      # cada cortina cae desde la cúpula
        a = R.uniform(0, 6.283); q = R_ * math.sqrt(R.random()); f = q / R_; z = h * (1 - .28 * f * f) * R.uniform(.95, 1.02); L = h * (.16 + .5 * f ** 1.5) * R.uniform(.6, 1.05); m = int(L * 16); t = np.linspace(0, 1, m); b = a + .1 * np.sin(t * 5 + i); w = q + .25 * np.sqrt(t) * R_ * .25; P.append(np.stack([x + np.cos(b) * w, y + np.sin(b) * w, np.maximum(z - L * t, .5)], 1) + g.normal(0, .05, (m, 3))); D.append(np.stack([np.cos(b), np.sin(b), 0 * b + .2], 1))
    P = np.concatenate(P); D = np.concatenate(D); c = P[:, 2] > h * .72; s.nube(P[c], D[c], .15, 'sauce'); s.nube(P[~c], D[~c], .15, 'briz1' if 0 else 'sauce')
def salon(seed, w=16, d=8, H=4.6, dorm=4):      # nave larga con pórtico de troncos
    s = casa(seed, w, d, H > 4, 'teja', 'alero', 1); X, Y = w / 2, d / 2; n = int(w / 2.6)
    s.faldon((-X, -Y - 2.6, 2.7), (X, -Y - 2.6, 2.7), (-X, -Y - .1, 3.5), (X, -Y - .1, 3.5), MT['tejuela'], .3, .45, base=MT['madera'])
    for i in range(n + 1): x = -X + w * i / n; s.rama([(x, -Y - 2.4, 0), (x + .08, -Y - 2.35, 1.4), (x, -Y - 2.4, 2.75)], [.2, .13, .15], n=7); i < n and i % 2 == 0 and s.lampara(x + w / n / 2, -Y - 2.4, 2.6, .2, .8)
    s.losas(-X - .4, X + .4, -Y - 3, -Y, MT['losa'], 1, .1); return s
# ---------- centros de las ciudades que no son capital, en el orden del mapa
def villa_arbol():
    s = Ee(31); C = arbolon(s, 29, 2.5, 10.5, 4, dens=15, hoja=.27, raiz=3.2); z = 7.8; anillo_t(s, 2.2, 6.4, z, 40); cabana(s, 0, 0, z, 4.1, 2.8, 'musgo', 1.0); [s.palo((math.cos(a) * 1.9, math.sin(a) * 1.9, z - 3.6), (math.cos(a) * 5.8, math.sin(a) * 5.8, z - .1), .2, .16, MT['tronco']) for a in np.linspace(0, 6.28, 10, False)]
    escalera(s, 3.0, .3, z, -2.4, .8, 1.5); [s.lampara(math.cos(a) * 6.3, math.sin(a) * 6.3, z + 3.2, 1.1, 1.5) for a in (-2.7, -1.9, -1.1, -.3)]; [s.viga((math.cos(a) * 6.3, math.sin(a) * 6.3, z), (math.cos(a) * 6.3, math.sin(a) * 6.3, z + 3.3), .12, MT['realce']) for a in (-2.7, -1.9, -1.1, -.3)]; bandera_s(s, 0, 0, 27.4, 5, 4.2); return s
def villa_cupula():
    s = Ee(32); r = 8.6; H = 4.6; s.torno([(r + 2, -.1), (r + 2, .1)], MT['losa'], 40); s.torno([(r, 0), (r, H)], MT['revoques'][0], 40); n = 14; P = [(r + 1.4, H - .5)] + [((r + 1.1) * math.cos(t), H + (r * .52) * math.sin(t)) for t in np.linspace(.12, 1.5, 9)] + [(.05, H + r * .53)]; s.capucha(P, MT['musgo'], base=MT['madera'])
    for i in range(n):
        a = 2 * math.pi * i / n; d = V3((math.cos(a), math.sin(a), 0)); f = a + .45; Q = [d * (r + 3) - Z_ * .2, d * (r + 1.7) + Z_ * .8, d * (r + .7) + Z_ * H * .7, d * (r + 1.3) + Z_ * (H + .1)] + [V3((math.cos(a + .35 * t) * (r + 1.2) * math.cos(1.5 * t), math.sin(a + .35 * t) * (r + 1.2) * math.cos(1.5 * t), H + .25 + (r * .53) * math.sin(1.5 * t))) for t in ((.25, .5, .75, .98) if i % 3 == 0 else (.18, .36, .55) if i % 3 == 1 else (.12, .22, .3))]; s.rama(Q, [.05, .3, .28, .25, .19, .13, .09, .05][:len(Q)], n=8); s.rama([d * (r + 2.6) + V3((-d.y, d.x, 0)) * .9 - Z_ * .15, d * (r + 1.4) + V3((-d.y, d.x, 0)) * .3 + Z_ * .7, d * (r + .75) + Z_ * H * .6], [.05, .2, .16], n=7)
        b = a + math.pi / n; N = V3((math.cos(b), math.sin(b), 0)); s.puerta(N * (r + .02), (-N.y, N.x, 0), N, 0, 2.2, 3, True, 0, 0) if abs(b + math.pi / 2 - 2 * math.pi) < .3 or abs(b - 1.5 * math.pi) < .25 else s.ventana(N * (r + .02), (-N.y, N.x, 0), N, 0, 1.3, 1.3, 1.9, True, luz=True)
    [s.lampara(math.cos(a) * (r + 1.5), math.sin(a) * (r + 1.5), H - .2, .4, 1.3) for a in (-2.3, -1.9, -1.24, -.8)]; return s
def villa_sauce():
    s = Ee(33); estanque(s, 7.6); s.pol(*esfera((0, 0, -.6), (3.6, 3.4, 1.4), 20, 10), MT['musgo'], True); s.M = CX((0, 0, .5)); sauce_l(s, 0, 0, 17, 8.4, 5, 150); s.M = Matrix()
    for a in (-2.6, -.6, -1.57): x, y = math.cos(a) * 9, math.sin(a) * 9; s.rama([(x, y, 0), (x + .1, y, 1.6), (x, y, 2.9)], [.24, .15, .12], n=6); s.viga((x, y, 2.8), (x + .7, y, 3), .1, MT['tronco']); s.lampara(x + .65, y, 3, .3, 1.4)
    return s
def villa_torre():
    s = Ee(34); C = arbolon(s, 30, 2.8, 7.4, 9, dens=15, hoja=.26, giro_=3.4, raiz=2.7); rf = lambda z: 3.3 - .05 * z; escalera(s, 0, .4, 12.4, -2.0, 1.55, 1.5, rf=lambda z: 3.35 - .09 * z); anillo_t(s, 1.8, 4.6, 12.4, 28)
    for a, z in ((-1.9, 4.2), (-.9, 7), (-1.6, 9.6), (-.3, 3.4)): N = V3((math.cos(a), math.sin(a), 0)); o = N * (3.15 - .07 * z); s.ventana(o, (-N.y, N.x, 0), N, 0, z, 1, 1.6, True, luz=True)
    s.puerta((0, -4.1, 0), X_, -Y_, 0, 1.7, 2.8, True, 0, 2); [s.lampara(math.cos(a) * 4.5, math.sin(a) * 4.5, 12.4, .5, 1.5) for a in (-2.6, -1.7, -.8, 0)]; bandera_s(s, 0, 0, 28, 5, 4); return s
def villa_arcos():
    s = Ee(35); s.torno([(11, -.1), (11, .1)], MT['losa'], 48); n = 12; Q = [(math.cos(2 * math.pi * i / n + .26) * 9.4, math.sin(2 * math.pi * i / n + .26) * 9.4) for i in range(n + 1)]; arqueria(s, Q, 7.4, 1.1); s.torno([(3, 0), (3, .5), (2.7, .5), (2.7, .35)], MT['piedra'], 28, tapa=False); s.torno([(2.7, .3), (2.7, .38)], MT['musgo'], 28); arbolon(s, 10, .55, 3.6, 5, dens=17, hoja=.2, n=6, raiz=2.2)
    for i in range(6): a = i * 1.05 + .3; s.cubo(math.cos(a) * 5.4 - .8, math.cos(a) * 5.4 + .8, math.sin(a) * 5.4 - .25, math.sin(a) * 5.4 + .25, .1, .55, MT['piedra'])
    return s
def villa_casona():
    s = casa(243, 15, 10, True, 'teja', 'alero', 0); juntar(s, casa(246, 7, 6, False, 'teja', 'frente', 0), -5.2, -7); s.faldon((-1, -7.7, 2.7), (7.8, -7.7, 2.7), (-1, -5.1, 3.6), (7.8, -5.1, 3.6), MT['musgo'], comba=.1); s.cubo(-1, 7.7, -7.7, -5, 0, .6, MT['tabla'])
    for i in range(5): x = -.8 + i * 2.1; s.rama([(x, -7.5, 0), (x + .06, -7.5, 1.5), (x, -7.5, 2.8)], [.2, .13, .15], n=7); i < 4 and s.viga((x, -7.5, 1.5), (x + 2.1, -7.5, 1.5), .1, MT['realce'])
    for i in range(4): s.cubo(2.4, 4.6, -7.9 - i * .35, -7.5 - i * .35, 0, .5 - i * .13, MT['tabla'])
    s.lampara(8, -7.6, 3.4, .4, 1.5); s.estandarte((7.6, 0, 4.9), Y_, X_, 1.5, 3.4); bandera_s(s, 0, 0, 9.6, 4, 3.4); return s
def villa_menhir():
    s = Ee(37); [s.torno([(7.6 - k * 1.1, k * .34 - .1), (7.6 - k * 1.1, k * .34 + .25)], MT['losa' if k else 'musgo'], 36, suave=False) for k in range(4)]; z = 1.2; H = 7.6; P = [(1.7, z - .3), (1.95, z + 1.5), (1.75, z + 4.4), (1.2, z + 6.4), (.45, z + H), (.05, z + H + .2)]; M0 = s.M; s.M = Matrix.Diagonal((1, .62, 1, 1)); s.torno(P, MT['cristal'], 11, suave=False); s.M = M0
    Q = [(.95 * math.cos(t * 2.1) * (1 - t / 4.6), t) for t in np.linspace(0, 3.2, 22)]; rr = lambda zz: np.interp(zz, [q[1] for q in P], [q[0] for q in P]) * .62      # runa en espiral
    for e in (1, -1): p = [V3((x * e * .9, -rr(z + 3.6 + e * y_ * .9) - .06, z + 3.6 + e * y_ * .9)) for x, y_ in Q]; [s.viga(a, b, .16, MT['runa'], .1) for a, b in zip(p, p[1:])]
    for i in range(7): a = i * .9 + .4; q = 3.7; s.pol(*esfera((math.cos(a) * q, math.sin(a) * q, z + .5), (.42, .35, .95 + .4 * (i % 2)), 8, 6), MT['piedra'])
    arco_vivo(s, (-6.6, 1.2, -.2), (6.6, 1.2, -.2), 11.5, .5, n=4); [s.rama([(q * 6.6 + math.cos(a) * 2.3, 1.2 + math.sin(a) * 2, -.15), (q * 6.6 + math.cos(a) * 1.2, 1.2 + math.sin(a) * 1.1, .35), (q * 6.6 + math.cos(a) * .3, 1.2 + math.sin(a) * .3, 1.6)], [.06, .22, .3], n=8) for q in (-1, 1) for a in np.linspace(0, 6.28, 8, False)]; g = random.Random(2); C = [(V3((math.cos(t) * 6.6, 1.2 + g.uniform(-1, 1), 11.3 * math.sin(t) ** .75 + g.uniform(.2, 1))), g.uniform(1.9, 2.7)) for t in np.linspace(.5, 2.64, 11)]; s.copa(C, 16, .24); [s.lampara(x, .6, q, .8, 1.5) for x, q in ((-3.6, 9.4), (3.4, 9.6), (-5, 7.4), (4.9, 7.6))]; return s
def villa_puente():
    s = Ee(38); z = 8.6; A = (-7.4, -2.2), (7.6, 2.6)
    for (x, y), sd in zip(A, (3, 11)): arbolon(s, 25, 1.7, 7, sd, x, y, 15, .25, raiz=2.8, n=7); anillo_t(s, 1.4, 3.9, z, 26, x, y); cabana(s, x, y, z, 2.5, 2.4, 'musgo', 1.0); [s.palo((x + math.cos(a) * 1.3, y + math.sin(a) * 1.3, z - 2.4), (x + math.cos(a) * 3.5, y + math.sin(a) * 3.5, z - .1), .14, .11, MT['tronco']) for a in np.linspace(0, 6.28, 7, False)]; s.lampara(x + 2.6, y - 2.6, z, .4, 1.4)
    a, b = [V3((*q, z)) for q in A]; U = (b - a).normalized(); a, b = a + U * 3.8, b - U * 3.8; N = V3((-U.y, U.x, 0)); n = 26; f = lambda t: a.lerp(b, t) - Z_ * 1.1 * math.sin(math.pi * t)
    for i in range(n): s.caja(f((i + .5) / n), U * ((b - a).length / n * .42), N * .8, Z_ * .05, MT['tabla'])
    for q in (-.8, .8): [(s.viga(f(i / n) + N * q + Z_ * 1, f((i + 1) / n) + N * q + Z_ * 1, .08, MT['realce']), s.viga(f(i / n) + N * q, f(i / n) + N * q + Z_ * 1, .05, MT['realce'])) for i in range(n)]
    escalera(s, 2.0, .3, z, -2.4, .9, 1.3, *A[0]); return s
def pabellon():       # templo abierto de columnas blancas
    s = pueblos.templo_e(5); return s
def mercado_e():
    s = Ee(41); s.losas(-8, 8, -5.5, 5.5, MT['losa'], 1.2); [s.puesto(-5.7 + i * 3.9, 2.6, 2.7, 1.8, 'tela' if i % 2 else 'tela2') for i in range(4)]; [s.puesto(-5.7 + i * 3.9, -2.8, 2.7, 1.8, 'tela2' if i % 3 == 0 else 'tela') for i in range(4)]
    for x in (-7.4, 7.4): arco_vivo(s, (x, -4.6, 0), (x, 4.6, 0), 5.2, .24); s.copa([(V3((x, math.cos(t) * 4.6, 5.2 * math.sin(t) ** .75 + .3)), 1.0) for t in np.linspace(.6, 2.5, 6)], 17, .19); s.lampara(x, 0, 5.1, .7, 1.2)
    s.carro(10.4, 0, 1.4); return s
def cuartel_e(fuerte=False):
    s = Ee(42); a = 9 if fuerte else 8; h = 5.4; ho = []; s.losas(-a, a, -a, a, MT['losa'], 1.2, .05)
    for k, (o, U, N, l) in enumerate(s.caras(-a, a, -a, a)):
        if k == 0: q = [(0, l / 2 - 2), (l / 2 + 2, l)]
        else: q = [(0, l)]
        for u0, u1 in q: s.caja(o + U * (u0 + u1) / 2 + Z_ * h / 2 - N * .45, U * (u1 - u0) / 2, N * .45, Z_ * h / 2, MT['mortero']); s.bloques(o + U * u0, U, N, u1 - u0, 0, h, MT['sillar'], 1, .5, .06); s.caja(o + U * (u0 + u1) / 2 + Z_ * (h + .12) - N * .45, U * (u1 - u0) / 2, N * .6, Z_ * .14, MT['piedra'])
    for x, y in ((-a, -a), (a, -a), (-a, a), (a, a)): torrecilla(s, x, y, 1.9, 9)
    arco_vivo(s, (-2.6, -a - .3, 0), (2.6, -a - .3, 0), 6.6, .36); s.copa([(V3((math.cos(t) * 2.7, -a - .3, 6.7 * math.sin(t) ** .75 + .4)), .95) for t in np.linspace(.5, 2.64, 7)], 17, .19); s.puerta((0, -a + .1, 0), X_, -Y_, 0, 3.2, 3.6, True, 0, 0)
    if fuerte: torrecilla(s, 0, 2.2, 3.9, 14, esbelta=.8); bandera_s(s, 0, 2.2, 21.6, 4.4, 3.6)
    else: juntar(s, casa(262, 11.5, 5, False, 'teja', 'alero', 1), .3, a - 3.6); bandera_s(s, a, a, 14.2, 4, 3.4)
    for i in range(3): x = -4.6 + i * 1.9; s.torno([(.62, 0), (.62, .16)], MT['heno'], 14, (0, 0)) if 0 else None; c = V3((x, -2.4 if not fuerte else -4.4, 1.25)); [s.pol([c + (X_ * math.cos(t) + Z_ * math.sin(t)) * r_ - Y_ * e for t in np.linspace(0, 6.28, 18, False)], [tuple(range(18))], MT[m]) for r_, e, m in ((.72, .06, 'heno'), (.5, .08, 'tela2'), (.28, .1, 'lona'), (.12, .12, 'tela'))]; [s.palo(c + X_ * q * .5 + Z_ * .5, c + X_ * q * .7 - Z_ * 1.25 + Y_ * .2, .06, .05, MT['madera']) for q in (-1, 1)]      # blancos de arquería
    for q in (-1, 1): s.estandarte((q * 5, -a - .1, h - .3), X_, -Y_, 1.4, 3.8)
    s.estandarte((a + .1, 0, h - .3), Y_, X_, 1.4, 3.8); return s
def pieza(k, v):
    if k == 'villa': return (villa_arbol, villa_cupula, villa_sauce, villa_torre, villa_arcos, villa_casona, villa_menhir, villa_puente)[v]()
    if k == 'templo': return pabellon()
    if k == 'mercado': return mercado_e()
    if k == 'cuartel': return cuartel_e()
    if k == 'fortin': return cuartel_e(True)
    if k == 'torre': s = Ee(12); torrecilla(s, 0, 0, 2.6, 15); anillo_t(s, 2.6, 4.2, 10.6, 26); s.puerta((0, -2.8, 0), X_, -Y_, 0, 1.2, 2.2, True, 0, 1); escalera(s, 2.75, .3, 10.6, -1.2, 1.2, 1.1); bandera_s(s, 0, 0, 22, 4, 3.2); return s
    if k == 'espias': s = Ee(77); arbolon(s, 11, .95, 4.4, 8, dens=16, hoja=.21, raiz=2.6, n=6); anillo_t(s, .8, 2.7, 4.4, 20); cabana(s, 0, 0, 4.4, 1.7, 2.1, 'tejuela', 1.1); escalera(s, 1.3, .2, 4.4, -2.2, .7, 1.1); return s
    if k == 'albergue': return salon(271, 17, 7.4)
    if k == 'academia': s = salon(272, 18, 8.4); torrecilla(s, 9.4, -3.4, 2.4, 12); torrecilla(s, -9.6, 3, 2, 10); return s
    if k == 'capilla': s = Ee(43); s.torno([(5, -.1), (5, .15)], MT['losa'], 30); arqueria(s, [(math.cos(2 * math.pi * i / 8 + .39) * 3.6, math.sin(2 * math.pi * i / 8 + .39) * 3.6) for i in range(9)], 5, .7); s.capucha([(4.5, 4.4), (3.2, 5.7), (1.8, 7.3), (.8, 9), (.05, 11.4)], MT['musgo'], base=MT['madera']); s.torno([(.05, 11.2), (.24, 11.6), (.04, 12), (.02, 13.2)], MT['oro'], 8); s.torno([(.8, .1), (.7, 1), (.95, 1.15)], MT['piedra'], 16); s.torno([(.3, 1.1), (.4, 1.8), (.05, 2.7)], MT['runa'], 8); return s
    if k == 'gremio': s = salon(273, 14, 8.4); s.estandarte((4.9, -4.4, 5), X_, -Y_, 1.3, 2.2); torrecilla(s, -7, -4.2, 1.9, 9.6); return s
    if k in ('casagremio',): s = casa(210, 9, 6.6, True, 'teja', 'frente', 1); torrecilla(s, 4.5, 2, 1.5, 8); return s
    s = aldric.pieza(k, v); return s
aldric.casa = casa
aldric.ele = lambda seed, w=8, d=6.4, w2=7, techo='teja', alto=True, rev=0: juntar(casa(seed, w, d, alto, techo, 'alero', rev), casa(seed + 50, d, w2, alto, techo, 'frente', rev), w / 2 - d / 2 + .02, -w2 / 2 - d / 2 + 2.4)
# ---------- murallas blancas con hiedra
def hiedra(s, L, h, g, seed):
    q = np.random.default_rng(seed); n = 900; u = np.concatenate([q.normal(c, .35 + .3 * q.random(), n // 3) for c in q.uniform(.2, L - .2, 3)]); z = h + .6 - q.exponential(h * .22, len(u)); c = (u > 0) & (u < L) & (z > .3); u, z = u[c], z[c]
    for y, N in ((-g / 2 - .28, -1.), (g / 2 + .12, 1.)): s.nube(np.stack([u, np.full(len(u), y), z], 1), np.tile([0, N, .3], (len(u), 1)), .17, 'briz2' if N < 0 else 'briz1')
def lienzo(a, b, h=8.5, g=3): s = saltmar.lienzo(a, b, h, g); hiedra(s, (V3((b.x, b.y, 0)) - V3((a.x, a.y, 0))).length, h, g, int(a.x * 50 + a.y * 31) % 997 + int(h)); return s
def torre_m(seed, r=3.6, h=14, bandera=False):
    s = Ee(seed); s.torno([(r + 1, -3), (r + 1, 0)], MT['mamp'], 32); t = torrecilla(s, 0, 0, r, h, esbelta=.85); g = np.random.default_rng(seed); n = 1500; a = g.normal(-1.0, .5, n) + (g.integers(0, 2, n) * 1.9); z = g.beta(1, 2, n) * h; s.nube(np.stack([np.cos(a) * (r + .12), np.sin(a) * (r + .12), z], 1), np.stack([np.cos(a), np.sin(a), 0 * a + .3], 1), .17, 'briz2')
    if bandera: bandera_s(s, 0, 0, t - .2, 4)
    return s
def puerta_r():
    s = puerta_m(False); s.mastil = []; [torrecilla(s, q * 4.8, 0, 3.1, 14, esbelta=.95) for q in (-1, 1)]; arco_vivo(s, (-3.2, -3.6, -.1), (3.2, -3.6, -.1), 8.6, .4); s.copa([(V3((math.cos(t) * 3.1, -3.6, 8.6 * math.sin(t) ** .75 + .3)), 1.15) for t in np.linspace(.75, 2.4, 6)], 16, .2); return s
# ---------- el Gran Sauce: palacio en un árbol de sesenta metros
def palacio(L=44):
    s = Ee(1); R = random.Random(8); s.torno([(26.9, -.02), (26.3, .06), (24, .35), (12, 1.6), (.1, 2.2)], MT['musgo'], 64); g = np.random.default_rng(4); n = 26000; q = 26.8 * np.sqrt(g.uniform(.12, 1, n)); a = g.uniform(0, 6.283, n); z = np.interp(q, [0, 12, 24, 26.5], [2.2, 1.6, .35, .0]); P = np.stack([q * np.cos(a), q * np.sin(a), z + .05], 1); c = np.sin(P[:, 0] * .4) + np.sin(P[:, 1] * .5) > 0; s.nube(P[c], np.tile([0, 0, 1.], (c.sum(), 1)), .16, 'briz1', .9); s.nube(P[~c], np.tile([0, 0, 1.], ((~c).sum(), 1)), .16, 'briz2', .9)
    # tronco y ramas maestras
    H = 58; r = 5.6; k_ = math.sqrt(.5); libre = lambda c, q: (lambda a, b: b < 6 and abs(a) < 12.5 + q * .8 and 12 - q * .8 < b * SE + c.z * CE < 31 + q * .75)((c.x + c.y) * k_, (c.y - c.x) * k_)      # la copa se abre adelante para que se vean los salones
    C = arbolon(s, H, r, 26, 21, dens=17, hoja=.27, giro_=1.5, n=11, raiz=3.4, ventana=libre, motas=3); hb = H * .52
    for i in range(9): a = i * .7 + .3; e = lambda t, q, z: V3((math.cos(t) * q, math.sin(t) * q, z)); s.rama([e(a, 4.6, 9), e(a + .15, 7.4, 4.4), e(a + .1, 11.5, 2.4 + 1.2 * (i % 2)), e(a + .3, 16, 1.4), e(a + .2, 21 + i % 3, -.3)], [1.3, 1.2, .9, .6, .2], n=9)
    # anillo de arcos blancos con torres
    n = 26; hueco_ = lambda t: abs((t + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < .2; Q = [(math.cos(2 * math.pi * i / n) * 24.2, math.sin(2 * math.pi * i / n) * 24.2) for i in range(n + 1)]
    for p, q in zip(Q, Q[1:]):
        t = math.atan2(p[1] + q[1], p[0] + q[0])
        if not hueco_(t): arqueria(s, [p, q], 8.2, 1.3)
    for t in (-2.75, -2.05, -1.09, -.35, .5, 1.3, 2.2): torrecilla(s, math.cos(t) * 24.2, math.sin(t) * 24.2, 2, 12.5, esbelta=1.2)
    # portal: arco blanco apuntado con luz de runa
    o = V3((0, -24.6, 0)); [s.cubo(q * 3.3 - .9, q * 3.3 + .9, -25.8, -23.4, -.5, 8, MT['sillar']) for q in (-1, 1)]; K = 9
    for q in (-1, 1):
        A = [V3((q * 3.3 * math.cos(t) ** .8, -24.6, 7.6 + 5.6 * math.sin(t))) for t in np.linspace(0, 1.55, K)]; [s.viga(a, b, 2.2, MT['sillar'], 1.1) for a, b in zip(A, A[1:])]; B = [V3((q * 2.5 * math.cos(t) ** .8, -25.8, 7.0 + 4.6 * math.sin(t))) for t in np.linspace(0, 1.55, K)]; [s.viga(a, b, .22, MT['runa'], .3) for a, b in zip([V3((q * 2.5, -25.8, .5))] + B, B)]; chapitel(s, q * 3.3, -24.6, .9, 8, 5.4, 'teja_t', .25)
    s.torno([(.1, 12.9), (.5, 13.5), (.05, 14.2), (.02, 16)], MT['oro'], 10, (0, -24.6)); [s.cubo(-2.6, 2.6, -28.2 + i * .5, -24, 0, .08 + i * .05, MT['losa']) for i in range(8)]
    for i in range(14): y = -23.4 + i * 1.0; s.cubo(-1.9 + .2 * math.sin(i), 1.9 + .2 * math.sin(i * 2), y, y + .92, -.2, .55 + i * .115, MT['losa'])
    s.puerta((0, -9.3, 0), X_, -Y_, 0, 3, 4.6, True, 1.9, 2); juntar(s, casa(300, 6.4, 5, False, 'teja', 'frente', 0), 8.4, -11.6, .5, 1.4)
    # escalera grande, plataformas y salones en las ramas
    rf = lambda z: np.interp(z, [0, 4, 8, 14, 24, 32], [9.6, 8.2, 6.6, 5.7, 4.9, 4.4]); escalera(s, 0, 2, 22, -1.9, 1.35, 2.6, paso=.3, rf=rf); z = 22; anillo_t(s, 3.6, 12.2, z, 72, e=.16); [s.rama([(math.cos(a) * 4.6, math.sin(a) * 4.6, z - 7), (math.cos(a) * 8, math.sin(a) * 8, z - 3), (math.cos(a) * 11.6, math.sin(a) * 11.6, z - .2)], [.55, .42, .34], n=8) for a in np.linspace(0, 6.283, 16, False)]
    for a, k, w in ((-2.45, 301, 8), (-1.35, 303, 9), (-.35, 304, 7.4)): juntar(s, casa(k, w, 5.6, True, 'teja', 'alero', 0), math.cos(a) * 8.6, math.sin(a) * 8.6, a + H_, z)
    for a in (.9, 2.1): cabana(s, math.cos(a) * 8.6, math.sin(a) * 8.6, z, 2.8, 3, 'musgo', 1.2)
    z2 = 31; anillo_t(s, 2.4, 8, z2, 46, x=1.4, e=.14); cabana(s, 1.4, -4.4, z2, 2.7, 3.2, 'musgo', 1.4); s.M = CX((-4.6, -2.6, z2 - 1.4))      # aguja de cristal
    for i in range(7): a = 2 * math.pi * i / 7; d = V3((math.cos(a), math.sin(a), 0)); s.pol([d * 2.5 + V3((-d.y, d.x, 0)) * .95, d * 2.5 - V3((-d.y, d.x, 0)) * .95, d * 1.6 - V3((-d.y, d.x, 0)) * .6 + Z_ * 10, d * 1.6 + V3((-d.y, d.x, 0)) * .6 + Z_ * 10, d * .1 + Z_ * (25 if i % 2 else 21)], [(1, 0, 3, 2), (2, 3, 4)], MT['cristal'])
    s.torno([(2.5, 0), (1.55, 10), (.05, 24.5)], MT['cristal'], 9, suave=False); [s.ventana(V3((math.cos(a), math.sin(a), 0)) * 2.3, (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, 2, 1, 3.6, True, luz=True) for a in (-2.3, -1.4, -.5)]; s.M = Matrix()
    [s.lampara(math.cos(a) * q, math.sin(a) * q, z_, l, 3.2) for a, q, z_, l in ((-2.8, 13.5, 24, 3), (-2.0, 15, 25, 5), (-1.0, 15, 25, 4), (-.3, 14, 25, 6), (-1.55, 12.6, 22, 1.5), (.3, 15, 26, 4))]
    g = np.random.default_rng(9); m = 420      # lianas que cuelgan de la copa
    PP = []
    for i in range(m): c, q = C[g.integers(len(C))]; a = g.uniform(0, 6.283); p = np.array(tuple(c)) + [math.cos(a) * q * .95, math.sin(a) * q * .95, -q * .2]; l = g.uniform(2, 7.5); k = int(l * 6); t = np.linspace(0, 1, k); PP.append(p + np.stack([.2 * np.sin(t * 4 + i), .2 * np.cos(t * 3 + i), -l * t], 1))
    PP = np.concatenate(PP); s.nube(PP, np.tile([0, -.5, .3], (len(PP), 1)), .3, 'sauce'); bandera_s(s, 2, 0, H - 2, 9, 7.5); return s
VILLAS = 8
