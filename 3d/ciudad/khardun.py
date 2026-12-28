# Khar-Dun: clanes de montaña. Casas de troncos sobre piedra gris, techos de paja con varas cruzadas y manchones de nieve, empalizadas
# con torres de fuego y, por palacio, el gran salón de tres cuerpos sobre la roca. Comparte la armazón de aldric.py.
import aldric, saltmar, edificios
from aldric import *
import numpy as np, flora
CX = Matrix.Translation
def materiales_r():
    aldric.materiales_r(); m = material; T = material_tex
    MT.update(piedra=T('piedra_k', 'sillar_gemini.webp', 2.4, (.72, .74, .78), suciedad=.35, isla=.25), sillar=T('sillar_k', 'sillar_gemini.webp', 3.4, (.74, .75, .78), suciedad=.45, isla=.2), mamp=T('mamp_k', 'mamposteria_gemini.webp', 3.0, (.72, .75, .8), suciedad=.45, bump=1),
        losa=T('losa_k', 'losas_gemini.webp', 3.2, (.72, .73, .76), suciedad=0), roca=m('roca_k', ['#6f6a62', '#7d776d', '#5e5a54', '#8a8478'], rug=.95, esc=2.4, bump=2.4, suciedad=.35, variar=.5, nieve=True), tronco=m('tronco_k', ['#5d3f28', '#704e33', '#4a3120', '#82603f'], esc=7, bump=1.1, suciedad=.45, variar=.4), punta=m('punta_k', ['#a27c52', '#b58e60', '#8e6a44'], esc=18, bump=.4, suciedad=0, variar=.3),
        paja_t=m('paja_t', ['#a58648', '#b89857', '#8f713a'], rug=1, suciedad=0, bump=.5, esc=9, variar=.35), hebra1=m('hebra1', ['#c0a05c', '#cdb06c', '#ab8a49', '#d8be7e'], bump=0, suciedad=0, variar=.25), hebra2=m('hebra2', ['#93753e', '#a5864a', '#7f6433', '#6f5a3a'], bump=0, suciedad=0, variar=.25),
        nieve=m('nieve_k', ['#b9c6d8', '#c9d3e0', '#aab9cd'], rug=.8, esc=2.2, bump=.9, suciedad=0, variar=.1), menhir=m('menhir', ['#6f6c66', '#7f7b73', '#5f5c57'], rug=.95, esc=3, bump=1.4, suciedad=.5, variar=.3), tejuela=m('tejuela_k', ['#5f452e', '#725539', '#4f3825', '#84664a'], rug=.95, suciedad=.1, variar=.45, bump=.5), hueso=m('hueso', ['#ddd3b8', '#cfc3a4'], rug=.6, suciedad=.2, bump=.2), piel=m('piel_k', ['#7a5a3c', '#8d6b4a', '#5f4530'], rug=1, esc=16, bump=.8, suciedad=0), rojo=m('rojo_k', ['#8a3a28', '#9c4630'], suciedad=.1),
        realce=m('marco_k', ['#4a3020', '#5a3c28', '#3c2718'], esc=9, bump=.4, suciedad=.2), tela=m('tela_k', ['#9a5426'], bump=.1, suciedad=0, trans=.15), tela2=m('tela_k2', ['#6e5a48'], bump=.1, suciedad=0, trans=.15), brasa=m('brasa', ['#ff5a04', '#ff8c0c', '#ff3c02'], bump=0, emite=.85, suciedad=0, mascara=(0, 0, 1), variar=.2))
    MT['paja'] = MT['teja'] = MT['azul'] = MT['verde'] = MT['paja_t']; MT['gris'] = MT['teja2'] = MT['teja_b'] = MT['teja_c'] = MT['tejuela']; MT['dorado'] = MT['tejuela']
    MT['revoques'] = [T('rev_k%d' % i, 'tablones_gemini.webp', 3.0, c, suciedad=.5, isla=.2) for i, c in enumerate([(.72, .56, .42), (.64, .5, .38), (.8, .64, .48), (.58, .45, .34), (.7, .54, .4)])]; MT['pared'] = MT['revoques'][0]
    MT['estandarte'] = material_tela('estandarte_k', AQUI + '/telas/estandarte_enanos.jpg'); MT['bandera_t'] = material_tela('bandera_k', AQUI + '/telas/bandera_enanos.jpg')
class Ek(Es):
    tj = 'paja_t'
    def nube_v(s, V, mat):      # cuadriláteros sueltos (n,4,3)
        M = np.array(s.M); n = len(V); V = V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; b = len(s.v); k = s.m(MT[mat]); s.v += V.tolist(); s.f += (np.arange(4 * n).reshape(-1, 4) + b).tolist(); s.mi += [k] * n; s.sm += [False] * n
    def paja(s, f, area, abajo, dens=150):      # hebras largas en capas, peinadas hacia el alero
        g = np.random.default_rng(s.R.randrange(1 << 30)); n = int(area * dens); u, t = g.uniform(0, 1, n), g.uniform(0, 1, n); P, N = f(u, t); D = abajo(u, t); D = D + g.normal(0, .13, (n, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; W = np.cross(D, N); W /= np.linalg.norm(W, axis=1)[:, None] + 1e-9; l = g.uniform(.28, .6, n)[:, None]; w = g.uniform(.012, .026, n)[:, None]; h = g.uniform(.01, .09, n)[:, None]
        A = P + N * h; B = P + D * l + N * (h * .4 + .05); V = np.stack([A - W * w, A + W * w, B + W * w, B - W * w], 1); c = g.uniform(0, 1, n) + .25 * np.sin(P[:, 0] * 1.1 + P[:, 1] * .7) < .62; s.nube_v(V[c], 'hebra1'); s.nube_v(V[~c], 'hebra2')
    def nevada(s, P, N, K, L, cant=.5, alto=.16):      # manchones de nieve: malla con bordes que se afinan; P(u,t)
        g = np.random.default_rng(s.R.randrange(1 << 30)); uu, tt = np.meshgrid(np.linspace(0, 1, L + 1), np.linspace(0, 1, K + 1)); Q = P(uu, tt); f = g.uniform(0, 6.3, 6); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; r = np.sin(x * .9 + f[0]) + np.sin(y * .8 + z * .9 + f[1]) + .6 * np.sin(x * 2.3 + z * 1.7 + f[2]) + .5 * np.sin(y * 2.7 - x * .6 + f[3]) + .3 * np.sin(x * 5 + y * 4 + f[4]) + g.normal(0, .32, x.shape) + .3 * np.sin(x * 9 + f[5]) * np.sin(y * 8 + z * 6); r = r + (tt - .45) * 1.9 - (1.55 - cant * 2); e = np.clip(r / .7, -.4, 1); e = np.where(e > 0, np.sqrt(np.maximum(e, 0)), e); V = Q + N * (.03 + alto * e * (1 + .35 * np.sin(x * 3.1 + f[1]) * np.sin(y * 2.7 + z * 2 + f[2])))[..., None]; n = L + 1; F = []
        for j in range(K):
            for i in range(L):
                a = j * n + i
                if max(e.flat[a], e.flat[a + 1], e.flat[a + n], e.flat[a + n + 1]) > 0: F.append((a, a + 1, a + n + 1, a + n))
        F and s.pol([tuple(q) for q in V.reshape(-1, 3)], F, MT['nieve'], True)
    def faldon(s, e0, e1, c0, c1, mat, tw=.34, tl=.5, g=.05, comba=0, base=None, nieve=.5):
        a0, a1, b0, b1 = [np.array(V3(q)) for q in (e0, e1, c0, c1)]; N = np.cross(a1 - a0, (b0 + b1 - a0 - a1)); N = N / (np.linalg.norm(N) + 1e-9); N = N if N[2] > 0 else -N; w0, w1, alto = np.linalg.norm(a1 - a0), np.linalg.norm(b1 - b0), np.linalg.norm((b0 + b1 - a0 - a1) / 2)
        def P(u, t): u = np.asarray(u, float)[..., None]; t = np.asarray(t, float)[..., None]; a = a0 + (b0 - a0) * t; b = a1 + (b1 - a1) * t; p = a + (b - a) * u; p[..., 2] -= (comba * np.sin(np.pi * t))[..., 0]; return p
        if mat is MT['paja_t']:
            q = .3; A = [tuple(p) for p in (a0, a1, b1, b0)]; s.pol(A + [tuple(np.array(p) + N * q) for p in A], s.CJ, MT['paja_t'])
            def f(u, t): t = 1 - np.sqrt(1 - t * (1 - (w1 / w0) ** 2)) if w0 - w1 > .5 else t; t = np.clip(t / max(1 - w1 / w0, .01), 0, 1) if w0 - w1 > .5 else t; return P(u, t) + N * q, np.tile(N, (len(u), 1))
            ab = (a0 + a1 - b0 - b1) / 2; ab = ab / (np.linalg.norm(ab) + 1e-9); s.paja(f, (w0 + w1) / 2 * alto, lambda u, t: np.tile(ab, (len(u), 1))); s.paja(lambda u, t: (P(u, t * .02) + N * (t * q)[:, None], np.tile(N, (len(u), 1))), w0 * .8, lambda u, t: np.tile(ab * .7 - [0, 0, .5], (len(u), 1)), 170); N_ = N * 1.0; PP = lambda u, t: P(u, t) + N * (q + .06)
        else: super().faldon(e0, e1, c0, c1, mat, tw, tl, g, comba, base); PP = lambda u, t: P(u, t) + N * .1
        if w0 * alto > 5 and nieve: s.nevada(PP, N, max(4, int(alto / .16)), max(4, int(w0 / .18)), nieve)
    def capucha(s, perfil, mat, tw=.34, tl=.42, g=.05, c=(0, 0), base=None, n0=5):
        Pp = np.array(perfil, float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Pp, axis=0).T))]); ar = np.concatenate([[0], np.cumsum(np.diff(d) * (Pp[1:, 0] + Pp[:-1, 0]) * np.pi)])
        def en(q, a, e=0): r = np.interp(q, d, Pp[:, 0]); z = np.interp(q, d, Pp[:, 1]); i = np.clip(np.searchsorted(d, q) - 1, 0, len(d) - 2); dr, dz = np.diff(Pp[:, 0])[i], np.diff(Pp[:, 1])[i]; l = np.hypot(dr, dz) + 1e-6; N = np.stack([dz / l * np.cos(a), dz / l * np.sin(a), -dr / l], -1); return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), z], -1) + N * e, N, np.stack([-dr / l * np.cos(a), -dr / l * np.sin(a), -dz / l], -1)
        if mat is MT['paja_t']:
            s.torno([(r + .12, z + .12) for r, z in perfil], mat, 30, c); f = lambda u, t: en(np.interp(t * ar[-1], ar, d), 2 * np.pi * u, .16)[:2]; s.paja(f, ar[-1], lambda u, t: en(np.interp(t * ar[-1], ar, d), 2 * np.pi * u)[2]); e = .22
        else: super().capucha(perfil, mat, tw, tl, g, c, base, n0); e = .08
        if ar[-1] > 6: uu, tt = np.meshgrid(np.linspace(0, 2 * np.pi, 41), np.linspace(0, d[-1] * .97, max(5, int(d[-1] / .25)))); Q, N, _ = en(tt, uu, e); s.nevada(lambda u, t: Q, N, Q.shape[0] - 1, 40, .5) if 0 else s._nev(Q, N)
    def _nev(s, Q, N):
        g = np.random.default_rng(s.R.randrange(1 << 30)); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; f = g.uniform(0, 6.3, 4); r = np.sin(x * 1.2 + f[0]) + np.sin(y * 1.1 + z * .9 + f[1]) + .6 * np.sin(x * 2.3 + z * 1.7 + f[2]) + .4 * np.sin(y * 4 - x + f[3]) + g.normal(0, .25, x.shape) - .75 + np.linspace(-.6, .9, len(x))[:, None]; e = np.clip(r / .7, -.4, 1); e = np.where(e > 0, np.sqrt(np.maximum(e, 0)), e); V = Q + N * (.02 + .15 * e)[..., None]; K, n = Q.shape[0] - 1, Q.shape[1]; F = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(K) for i in range(n - 1) if max(e[j, i], e[j, i + 1], e[j + 1, i], e[j + 1, i + 1]) > 0]; F and s.pol([tuple(q) for q in V.reshape(-1, 3)], F, MT['nieve'], True)
    def tejado(s, x0, x1, y0, y1, z, tipo='x', p=.36, T=None, ov=.45, tw=.27, tl=.42, base=True, cuernos=True):
        T = T or s.tj
        if tipo not in ('x', 'y'): return super().tejado(x0, x1, y0, y1, z, tipo, max(p, .7), T, max(ov, .6), .34, .5, base)
        ov = max(ov, .7); p = max(p, .95); M0 = s.M
        if tipo == 'y': s.M = M0 @ CX(((x0 + x1) / 2, (y0 + y1) / 2, 0)) @ Matrix.Rotation(H_, 4, 'Z'); w, d = y1 - y0, x1 - x0
        else: s.M = M0 @ CX(((x0 + x1) / 2, (y0 + y1) / 2, 0)); w, d = x1 - x0, y1 - y0
        X, Y = w / 2 + ov, d / 2 + ov; ze = z - ov * .6; h = z + d / 2 * p; g = .34 if MT[T] is MT['paja_t'] else .1
        for q in (-1, 1): s.faldon((-X * q, -Y * q, ze), (X * q, -Y * q, ze), (-X * q, 0, h), (X * q, 0, h), MT[T], .34, .5)
        k = (h - ze) / Y; s.viga((-X - .1, 0, h + g * 1.15), (X + .1, 0, h + g * 1.15), .3, MT['tronco'], .26)
        if MT[T] is MT['paja_t']:      # varas cruzadas que aprietan la cumbrera
            n = max(3, int(w / 1.5))
            for i in range(n):
                x = -X + .5 + (2 * X - 1) * i / (n - 1)
                for q in (-1, 1): s.palo((x + q * .09, q * 1.35, h - 1.35 * k + g * 1.45), (x + q * .09, -q * .5, h + .5 * k * .8 + g * 1.5), .07, .055, MT['tronco'], 6)
        for x in (-X, X):      # tablas del hastial que se cruzan y terminan en cabeza de bestia
            for q in (-1, 1):
                e = V3((0, -q * .75, .75 * k)); a = V3((x + .05 * q, q * (Y + .15), ze - .1 * k + g * .5)); b = V3((x + .05 * q, 0, h + g * .5)); s.viga(a, b + e, .13, MT['realce'], .36)
                if cuernos and w > 5: c = b + e; s.palo(c, c + V3((0, -q * .15, .5)), .17, .13, MT['realce'], 7); s.palo(c + V3((0, -q * .15, .42)), c + V3((0, -q * .75, .5)), .14, .05, MT['realce'], 7); s.palo(c + V3((0, -q * .1, .5)), c + V3((0, q * .15, .85)), .06, .02, MT['realce'], 5)
        s.M = M0; return h
    def hastial(s, x0, x1, y0, y1, z, tipo, h, mat): super().hastial(x0, x1, y0, y1, z, tipo, h - .1, MT['pared'])
    def troncos(s, x0, x1, y0, y1, z0, z1, huecos=()):      # muros de troncos trabados en las esquinas; huecos por cara: {cara: [(u0,u1,z0,z1)]}
        r = .19; n = max(1, round((z1 - z0) / (2 * r * .96))); dz = (z1 - z0) / n; s.cubo(x0 + .12, x1 - .12, y0 + .12, y1 - .12, z0, z1, MT['madera'])
        for ki, (o, U, N, l) in enumerate(s.caras(x0, x1, y0, y1)):
            for i in range(n):
                z = z0 + (i + .5) * dz + (dz / 2 if ki % 2 else 0)
                if z > z1: continue
                tr = [(-.38 - s.R.random() * .12, l + .38 + s.R.random() * .12)]
                for h0, h1, a, b in dict(huecos).get(ki, ()):
                    if a < z < b: tr = [q for u, v in tr for q in ((u, h0), (h1, v)) if q[1] - q[0] > .1]
                for u, v in tr:
                    rr = r * s.R.uniform(.92, 1.08); A, B = o + U * u + Z_ * z, o + U * v + Z_ * z; s.palo(A, B, rr, rr * s.R.uniform(.92, 1.05), MT['tronco'], 9)
                    for p, e, q in ((A, -U, u), (B, U, v)):
                        if q < 0 or q > l: s.palo(p, p + e * .015, rr * .9, rr * .88, MT['punta'], 9)
    def escudo(s, c, N, r=.5, mat='rojo'):
        c = V3(c); N = V3(N).normalized(); U = N.cross(Z_).normalized(); W = Z_; n = 18; p = lambda a, q, e: c + (U * math.cos(a) + W * math.sin(a)) * q + N * e; s.pol([p(2 * math.pi * i / n, r, .1) for i in range(n)], [tuple(range(n))], MT[mat])
        for i in range(n): s.viga(p(2 * math.pi * i / n, r, .1), p(2 * math.pi * (i + 1.05) / n, r, .1), .09, MT['hierro'], .06)
        s.pol(*esfera(c + N * .12, (r * .24, r * .24, r * .24), 8, 6), MT['hierro'], True); [s.viga(p(a, r * .2, .13), p(a, r * .95, .11), .06, MT['punta'], .02) for a in (0, 1.57, 3.14, 4.71)]
    def craneo(s, c, N, e=1):      # cráneo con cuernos sobre la puerta
        c = V3(c); N = V3(N); U = N.cross(Z_).normalized(); s.pol(*esfera(c + N * .1 * e, (.28 * e, .28 * e, .34 * e), 9, 7), MT['hueso'], True); s.palo(c + N * .15 * e, c + N * .3 * e - Z_ * .75 * e, .2 * e, .12 * e, MT['hueso'], 8); [s.pol(*esfera(c + N * .3 * e + U * q * .13 * e, (.07 * e,) * 3, 6, 5), MT['oscuro'], True) for q in (-1, 1)]
        for q in (-1, 1): P = [c + Z_ * .1 * e, c + U * q * .5 * e + Z_ * .12 * e, c + U * q * .95 * e + Z_ * .35 * e + N * .1, c + U * q * 1.05 * e + Z_ * .85 * e + N * .15]; [s.palo(a, b, r0 * e, r1 * e, MT['hueso'], 8) for a, b, r0, r1 in zip(P, P[1:], (.13, .11, .07), (.11, .07, .01))]
    def cuero(s, x, y, rot=0):      # piel estirada en un bastidor
        M0 = s.M; s.M = M0 @ CX((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); [s.palo((q, 0, 0), (q * .9, 0, 2.1), .06, .05, MT['tronco'], 6) for q in (-.9, .9)]; [s.palo((-1.05, 0, z), (1.05, 0, z), .05, .05, MT['tronco'], 6) for z in (.45, 1.95)]; P = [(0, 1.8), (.35, 1.65), (.75, 1.8), (.55, 1.3), (.5, .95), (.75, .6), (.3, .72), (0, .6), (-.3, .72), (-.75, .6), (-.5, .95), (-.55, 1.3), (-.75, 1.8), (-.35, 1.65)]; s.pol([(u, .02 + .05 * math.sin(v * 3), v) for u, v in P], [tuple(range(len(P)))], MT['piel']); s.M = M0
for q in (aldric, saltmar): q.Es = Ek
edificios.Ed = Ek; Es = Ek
def grada(s, w, y0, y1, z0, z1, n, mat, paso):      # escalones hacia el frente, sin caras que coincidan
    for i in range(n): e = .015 * (n - i); s.cubo(-w - e, w + e, y0 - (n - i) * paso, y1 - e, z0, z0 + (z1 - z0) * (i + .5) / n, MT[mat])
def monton(s, x, y, r, h=.35): g = s.R; n = 28; r *= .8; s.pol([(x, y, h)] + [(x + math.cos(2 * math.pi * i / n) * r * k * (1 + .2 * math.sin(i * 1.7)), y + math.sin(2 * math.pi * i / n) * r * k * (1 + .2 * math.sin(i * 1.7)), z) for k, z in ((.55, h * .75), (1, .01)) for i in range(n)], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + i, 1 + n + i, 1 + n + (i + 1) % n, 1 + (i + 1) % n) for i in range(n)], MT['nieve'], True)
def casa(seed, w=7.4, d=6, alto=True, techo='teja', frente='alero', rev=0, taller=False, torreta=False, zocalo=.7, puerta=True, **k):
    s = Ek(seed); R = s.R; X, Y = w / 2, d / 2; b = zocalo; h = b + (4.1 if alto else 2.5); tipo = 'x' if frente == 'alero' else 'y'; T = 'tejuela' if seed % 5 == 2 else 'paja_t'; C = s.caras(-X, X, -Y, Y); H = {}; pu = [w * q for q in (.3, .5, .68)][seed % 3] if tipo == 'x' else w / 2
    s.cubo(-X - .25, X + .25, -Y - .25, Y + .25, -.2, b, MT['mortero']); [s.bloques(o + (U + N) * .25 - U * .5, U, N, l + .5, 0, b, MT['mamp'], .8, .35, .1) for o, U, N, l in s.caras(-X, X, -Y, Y)]
    H[0] = [(pu - .62, pu + .62, 0, b + 2.05)] if puerta else []; V = []
    for ki, l in ((0, w), (1, d)):
        for z in ((b + 1.0, b + 2.75) if alto else (b + 1.0,)):
            for u in ([l * .16, l * .84] if l < 9 else [l * q for q in (.12, .3, .7, .88)]) if ki == 0 else ([l * .28, l * .72] if l > 5 else [l / 2]):
                if ki == 0 and z < b + 2 and puerta and abs(u - pu) < 1.4: continue
                H.setdefault(ki, []).append((u - .36, u + .36, z - .02, z + .8)); V.append((ki, u, z))
    s.troncos(-X, X, -Y, Y, b, h, H)
    for ki, u, z in V: o, U, N, l = C[ki]; s.ventana(o + N * .1, U, N, u, z, .6, .72, False, luz=R.random() < .6); [s.caja(o + N * .2 + U * (u + q * .56) + Z_ * (z + .36), U * .17, N * .03, Z_ * .38, MT['tabla']) for q in (-1, 1)]
    if puerta: s.puerta(C[0][0] + Y_ * -.1, X_, -Y_, pu, 1.1, 1.95, False, b, 0); [s.cubo(-X + pu - .8, -X + pu + .8, -Y - .5 - j * .34, -Y - .16 - j * .34, 0, b - j * .24, MT['tabla']) for j in range(3)]
    zt = s.tejado(-X, X, -Y, Y, h, tipo, 1.0, T, .75); s.hastial(-X, X, -Y, Y, h, tipo, zt, MT['pared'])
    o, U, N, l = C[1 if tipo == 'x' else 0]; c = o + U * l / 2 + N * .1; s.viga(o + N * .12 + Z_ * h, o + U * l + N * .12 + Z_ * h, .3, MT['tronco']); s.viga(c + Z_ * h, c + Z_ * (zt - .2), .22, MT['realce']); [s.viga(c + U * q * l * .38 + Z_ * (h + .1), c + Z_ * (h + (zt - h) * .55), .18, MT['realce']) for q in (-1, 1)]
    if zt - h > 2.6: s.ventana(o + N * .1, U, N, l / 2 - .7, h + .45, .5, .6, luz=True)
    if seed % 2: s.craneo(c + Z_ * (h + (zt - h) * .62), N, .8)
    if alto: [s.escudo(c + U * q * l * .3 + Z_ * (h - .7), N, .42, ('rojo', 'tela', 'tabla')[(seed + i) % 3]) for i, q in enumerate((-1, 1))] if seed % 3 else None
    s.chimenea(X * .5 if tipo == 'x' else X * .4, Y * .5, h - .5, zt + .7, .42, MT['mamp']); s.lenia(X + 1.1, .2, 5, 1.6, H_); s.barril(-X - .8, -Y * .3); s.cajon(-X - .8, Y * .2, .65); monton(s, X + .8, -Y - .2, 1.0); monton(s, -X * .6, -Y - .9 if tipo == 'x' and pu > w * .4 else -Y - .6, .8, .25)
    if seed % 3 == 1: s.cuero(-X + .9 if pu > w * .4 else X - .9, -Y - 1.4, .15)
    if taller: s.toldo((-X, -Y, 0), X_, -Y_, w * .8, 2.6, 2.4, 1.5, 'tela2'); s.cubo(X * .3, X * .3 + 1.5, -Y - 1.4, -Y - .8, .75, .87, MT['tabla'])
    return s
def torre_f(s, x, y, r, h, llama=True, mat='mamp', bandera=None):      # torre redonda de piedra con parapeto de troncos y brasero
    s.torno([(r + .7, -3), (r + .5, 0), (r + .02, 3)], MT['mamp'], 28, (x, y)); s.torno([(r - .05, 0), (r - .05, h)], MT['mortero'], 28, (x, y)); s.anillo(r, .2, h, MT['sillar'], 1.0, .5, .1, (x, y)); R = r + .75
    for i in range(14): a = 2 * math.pi * i / 14; d = V3((math.cos(a), math.sin(a), 0)); o = V3((x, y, 0)); s.palo(o + d * (r - .1) + Z_ * (h - 1.1), o + d * R + Z_ * (h + .05), .13, .13, MT['tronco'], 7)
    s.torno([(R + .05, h), (R + .05, h + .18)], MT['tabla'], 28, (x, y)); n = int(2 * math.pi * R / .42)
    for i in range(n): a = 2 * math.pi * i / n; c = V3((x + math.cos(a) * R, y + math.sin(a) * R, h - .1)); e = 1.35 if i % 6 < 4 else .75; s.palo(c, c + Z_ * e, .2, .18, MT['tronco'], 7); s.palo(c + Z_ * e, c + Z_ * (e + .35), .18, .02, MT['punta'], 7)
    for z in np.arange(4, h - 2, 4): [s.caja(V3((x + math.cos(a) * (r + .03), y + math.sin(a) * (r + .03), z)), V3((-math.sin(a), math.cos(a), 0)) * .14, V3((math.cos(a), math.sin(a), 0)) * .08, Z_ * .6, MT['oscuro']) for a in (-2.4, -1.5, -.6)]
    if llama: s.torno([(.5, h), (.4, h + .9)], MT['piedra'], 10, (x, y)); fuego(s, x, y, h + .9, 1.25)
    if bandera: bandera_s(s, x + r * .6, y + r * .6, h, bandera, bandera * .8)
    monton(s, x + r * .3, y + r * .2, r * .5, h + .35) if 0 else None
def estacas(s, a, b, h, z0=0, r=.24):      # empalizada de troncos con punta
    a = V3((*a, 0)); b = V3((*b, 0)); L = (b - a).length; n = max(1, round(L / (r * 1.95)))
    for i in range(n): p = a.lerp(b, (i + .5) / n); e = h + s.R.uniform(-.15, .15); q = r * s.R.uniform(.92, 1.06); s.palo(p + Z_ * z0, p + Z_ * e, q, q * .95, MT['tronco'], 8); s.palo(p + Z_ * e, p + Z_ * (e + .55), q * .95, .02, MT['punta'], 8)
    U = (b - a).normalized(); N = V3((U.y, -U.x, 0)); [s.viga(a + Z_ * z + N * k * r, b + Z_ * z + N * k * r, .2, MT['realce']) for z in (z0 + (h - z0) * .3, z0 + (h - z0) * .78) for k in (-1.1, 1.1)]
# ---------- centros de las ciudades que no son capital, en el orden del mapa
def salon(seed, w=17, d=9, alto=False, base=.7, craneo=False):
    s = casa(seed, w, d, alto, 'teja', 'alero', 0, zocalo=base); X = w / 2; [s.palo((-X + w * (i + .5) / 6, -d / 2 - 1.7, 0), (-X + w * (i + .5) / 6, -d / 2 - .1, base + 1.9), .13, .11, MT['tronco'], 7) for i in (0, 1, 4, 5)]; return s
def v_salon(): s = salon(240, 18, 9.5); s.humo.append((0, 0, 9)); return s
def v_totem():
    s = Ek(41); s.torno([(8.4, -.1), (8.2, .1)], MT['losa'], 40); H = 13; T = MT['tronco']; s.torno([(1.9, 0), (1.45, 1), (1.3, 3), (1.45, 3.3), (1.25, 5.8), (1.4, 6.2), (1.2, 8.6), (1.35, 8.9), (1.25, 10)], T, 18)
    for z in (3.2, 6.1, 8.8): s.torno([(1.5, z - .14), (1.62, z), (1.5, z + .14)], MT['punta'], 18, tapa=False)
    el = lambda c, r, mt='tronco': s.pol(*esfera(c, r, 14, 9), MT[mt], True); el((0, 0, 11.3), (1.5, 1.45, 1.5)); el((.0, -1.35, 10.9), (.75, .95, .6)); el((0, -2.2, 11.05), (.26, .2, .2), 'oscuro'); [el((q * 1.0, .1, 12.7), (.5, .3, .5)) for q in (-1, 1)]; [el((q * .55, -1.25, 11.8), (.17, .14, .17), 'brasa') for q in (-1, 1)]; [s.palo((q * .3, -2.0, 10.6), (q * .3, -2.05, 10.25), .07, .01, MT['hueso'], 6) for q in (-1, 1)]
    for q in (-1, 1): s.palo((q * 1, 0, 9.3), (q * 3.4, -.6, 9.7), .5, .34, T, 9); el((q * 3.5, -.65, 9.75), (.5, .5, .42)); [s.palo((q * 3.6 + k * .2, -.9, 9.7), (q * 3.7 + k * .25, -1.35, 9.45), .06, .01, MT['hueso'], 5) for k in (-1, 0, 1)]; s.pol([(q * 1.3, -.35, 9), (q * 3.3, -.8, 9.3), (q * 3.1, -.75, 7.3), (q * 2.5, -.6, 7.9), (q * 2.0, -.6, 6.7), (q * 1.5, -.4, 7.6)], [(0, 1, 2, 3, 4, 5)], MT['piel'])
    for z, k in ((2, 0), (4.6, 1), (7.4, 0)):
        for a in np.linspace(-2.6, -.5, 5): N = V3((math.cos(a), math.sin(a), 0)); c = N * 1.36 + Z_ * z; U = V3((-N.y, N.x, 0)); [s.viga(c + U * .3 * p + Z_ * .5 * r_, c + U * .3 * p2 + Z_ * .5 * r2, .1, MT['punta'], .08) for p, r_, p2, r2 in (((-1, -1, 0, 1), (0, 1, 1, -1)) if k else ((-1, 0, 0, 1), (0, 1, 1, 0), (1, 0, 0, -1), (0, -1, -1, 0)))]
    for i in range(10): a = i * .628 + .2; h = 1.9 + .9 * (i % 3) / 2; M0 = s.M; s.M = CX((math.cos(a) * 6, math.sin(a) * 6, 0)) @ Matrix.Diagonal((.55, .45, 1.6, 1)); penasco(s, 0, 0, h * .3, h * .62, 'menhir'); s.M = M0; monton(s, math.cos(a) * 6.2, math.sin(a) * 6.2 - .5, .9, .25)
    [fuego(s, q * 3.6, -4.4, .1, .9) for q in (-1, 1)]; return s
def v_craneo():
    s = Ek(42); s.cubo(-9, 9, -6.5, 6.5, 0, 2.2, MT['mortero']); [s.bloques(o, U, N, l, 0, 2.2, MT['sillar'], 1.1, .55, .1) for o, U, N, l in s.caras(-9, 9, -6.5, 6.5)]; s.losas(-9, 9, -6.5, 6.5, MT['losa'], 1.1, 2.25); juntar(s, casa(245, 13.5, 9, False, 'teja', 'frente', 0), 0, .8, 0, 2.2); grada(s, 1.8, -6.6, -6.3, 0, 2.2, 7, 'tabla', .5); s.craneo((0, -4.6, 9.2), -Y_, 3.0); [fuego(s, q * 6.8, -5, 2.2, 1) for q in (-1, 1)]; [monton(s, x, -7.2, 1.3) for x in (-6.5, 5)]; return s
def v_atalaya():
    s = Ek(43); q = 4.2; H = 11
    for x in (-1, 1):
        for y in (-1, 1): s.palo((x * q, y * q, 0), (x * q * .72, y * q * .72, H), .32, .26, MT['tronco'], 9); s.palo((x * q * .72, y * q * .72, H), (x * q * .72, y * q * .72, H + 4.4), .24, .2, MT['tronco'], 9); s.bloques((x * q - .6, y * q - .6, 0), X_, -Y_, 1.2, 0, .6, MT['mamp'])
    for z0, z1 in ((.6, 4), (4, 7.4), (7.4, 10.8)):
        a, b = [q * (1 - .28 * z / H) for z in (z0, z1)]
        for (u, v) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): s.palo((u[0] * a, u[1] * a, z0), (v[0] * b, v[1] * b, z1), .15, .14, MT['tronco'], 7); s.palo((v[0] * a, v[1] * a, z0), (u[0] * b, u[1] * b, z1), .15, .14, MT['tronco'], 7); s.palo((u[0] * b, u[1] * b, z1), (v[0] * b, v[1] * b, z1), .18, .18, MT['tronco'], 7)
    p = 4.3; s.cubo(-p, p, -p, p, H, H + .25, MT['tabla']); [estacas(s, a, b, H + 1.5, H, .17) for a, b in (((-p, -p), (p, -p)), ((p, -p), (p, p)), ((p, p), (-p, p)), ((-p, p), (-p, -p)))]; s.tejado(-3.4, 3.4, -3.4, 3.4, H + 4.3, '4', 1.0, 'paja_t', 1.2); fuego(s, 0, 0, H + .3, 1.2); [s.viga((-.5 + u * 1, -q - .1, 0), (-.5 + u * 1, -3.3, H), .12, MT['tronco']) for u in (0, 1)]; [s.viga((-.5, -q - .1 + (q - 3.2) * i / 24, H * i / 24), (.5, -q - .1 + (q - 3.2) * i / 24, H * i / 24), .1, MT['tabla']) for i in range(24)]; monton(s, 3, -5.4, 1.4); monton(s, -5, 1, 1.2); return s
def v_hoguera():
    s = Ek(44); s.torno([(8.6, -.1), (8.4, .12)], MT['losa'], 40); [s.pol(*esfera((math.cos(a) * 2.7, math.sin(a) * 2.7, .35), (.55, .5, .45), 8, 6), MT['roca'], True) for a in np.linspace(0, 6.28, 16, False)]; fuego(s, 0, 0, .1, 2.4)
    for i in range(6): a = i * 1.05; s.palo((math.cos(a) * 1.9, math.sin(a) * 1.9, .2), (math.cos(a) * .2, math.sin(a) * .2, 1.6), .2, .16, MT['tronco'], 7)
    for x in (-5.6, 5.6):
        for y in (-4.4, 4.4): s.palo((x, y, 0), (x, y, 5), .32, .27, MT['tronco'], 9); s.palo((x, y, 3.4), (x * .72, y, 5), .16, .14, MT['tronco'], 7)
    for y in (-4.4, 4.4): s.palo((-6, y, 5), (6, y, 5), .27, .27, MT['tronco'], 9)
    for x in (-5.6, 0, 5.6): s.palo((x, -4.4, 5), (x, 0, 9.2), .2, .18, MT['tronco'], 7); s.palo((x, 4.4, 5), (x, 0, 9.2), .2, .18, MT['tronco'], 7)
    X, Y = 6.6, 5.2; h = 9.4      # el techo queda abierto en la cumbrera, por donde sale el humo
    s.faldon((X, Y, 4.6), (-X, Y, 4.6), (X, 1.0, 8.6), (-X, 1.0, 8.6), MT['paja_t']); s.faldon((-X, -Y, 4.6), (-2.2, -Y, 4.6), (-X, -1.0, 8.6), (-2.2, -1.0, 8.6), MT['paja_t']); s.faldon((4.4, -Y, 4.6), (X, -Y, 4.6), (4.4, -1.0, 8.6), (X, -1.0, 8.6), MT['paja_t'])
    for x in np.linspace(-X, X, 9): s.palo((x, -Y, 4.7), (x, .5, 9.6), .1, .09, MT['tronco'], 6); s.palo((x, Y, 4.7), (x, -.5, 9.6), .1, .09, MT['tronco'], 6)
    s.palo((-X - .3, 0, 9.3), (X + .3, 0, 9.3), .22, .22, MT['tronco'], 8); [s.palo((math.cos(a) * 5 - math.sin(a) * 1.1, math.sin(a) * 4 + math.cos(a) * 1.1, .4), (math.cos(a) * 5 + math.sin(a) * 1.1, math.sin(a) * 4 - math.cos(a) * 1.1, .4), .3, .3, MT['tronco'], 9) for a in (-2.2, -.9, .3, 2.6)]; return s
def v_granero():
    s = Ek(45); r = 5.4; H = 5.4; s.torno([(r + .5, 0), (r, 1.6)], MT['mamp'], 32); s.torno([(r - .05, 0), (r - .05, H)], MT['mortero'], 32); s.anillo(r, .2, H, MT['sillar'], .9, .45, .12); s.torno([(r + .1, H - .4), (r + .35, H - .2), (r + .1, H)], MT['tronco'], 32); s.capucha([(r + 1.5, H - .7), (r * .72, H + 2.6), (r * .36, H + 4.8), (.9, H + 6.2)], MT['paja_t']); s.capucha([(1.6, H + 6), (.9, H + 6.8), (.05, H + 7.6)], MT['paja_t'])
    for a in (-2.4, -.75, 0): N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * (r + .1), (-N.y, N.x, 0), N, 0, 2.6, .7, .8, luz=True)
    s.puerta((0, -r - .12, 0), X_, -Y_, 0, 1.6, 2.5, True, 0, 1); s.chimenea(-3.2, 2.2, H, H + 5.4, .55, MT['mamp']); s.faldon((r - .3, -4.6, 2.6), (r - .3 + 4, -4.6, 2.6), (r - .3, 1, 3.9), (r + 3.7, 1, 3.9), MT['tejuela'], .3, .45, base=MT['madera']); [s.palo((x, y, 0), (x, y, 2.7 + (y + 4.6) * .2), .16, .14, MT['tronco'], 7) for x in (r + .2, r + 3.5) for y in (-4.3, .7)]; [s.barril(r + .9 + i % 3 * .9, -3 + i // 3 * 1.1, .42, 1.1) for i in range(6)]; s.lenia(2.6, -r - 1.6, 5, 2); [s.saco(-2.6 - i * .6, -r - .8) for i in range(3)]; monton(s, -4.6, -4.6, 1.5); return s
def v_martillo():
    s = Ek(46); [s.cubo(-w, w, -d, d, i * .7, i * .7 + .7, MT['sillar']) for i, (w, d) in enumerate(((7, 6), (5.6, 4.6), (4.2, 3.4)))]; [[s.bloques(o, U, N, l, i * .7, i * .7 + .7, MT['sillar'], 1.2, .7, .06) for o, U, N, l in s.caras(-w, w, -d, d)] for i, (w, d) in enumerate(((7, 6), (5.6, 4.6), (4.2, 3.4)))]; grada(s, 1.8, -6.1, -3.1, .005, 2.15, 7, 'losa', .45)
    z = 2.1; M0 = s.M; s.cubo(-2.6, 2.6, -2, 2, z, z + 3.2, MT['sillar']); s.cubo(-2.9, 2.9, -2.3, 2.3, z + 3.2, z + 3.7, MT['piedra']); s.M = CX((-.6, 0, z + 3.7)) @ Matrix.Rotation(-.32, 4, 'Y'); B = MT['roca']; s.cubo(-1.7, 1.7, -1.5, 1.5, .2, 4.6, B); [s.cubo(-2, 2, -1.8, 1.8, a, b, MT['piedra']) for a, b in ((0, .9), (3.9, 4.9))]; [s.cubo(-1.78, 1.78, -1.58, 1.58, q, q + .16, MT['hierro']) for q in (1.4, 3.2)]; s.palo((1.5, 0, 2.4), (9.4, 0, 2.4), .42, .36, MT['tronco'], 12); [s.torno([(.01, 0)], MT['oro'], 4, (0, 0)) if 0 else s.palo((x, 0, 2.4), (x + .5, 0, 2.4), .5, .5, MT['hierro'], 12) for x in (3, 5.6, 8.8)]; s.M = M0
    [s.viga((u * .9, -2.1, z + 1 + v), (u2 * .9, -2.1, z + 1 + v2), .16, MT['brasa'], .1) for u, v, u2, v2 in ((-1, 0, 0, 1.4), (0, 1.4, 1, 0), (0, 1.4, 0, -.2))]; [s.palo((x, y, 0), (x, y, 2.4), .24, .2, MT['tronco'], 8) for x in (-8, 8) for y in (-6.8, 0, 6)]; [s.viga((x, -6.8, 1.8), (x, 6, 1.8), .1, MT['cuero']) for x in (-8, 8)]; s.cuero(-5, -7.4, 0); s.cuero(5.4, -7.2, .2); [monton(s, x, y, 1.4) for x, y in ((-6.6, 3), (7.6, -5))]; return s
def v_costillas():
    s = Ek(47); juntar(s, casa(249, 15, 9.5, False, 'teja', 'frente', 0), 0, 2.4); M0 = s.M
    for i in range(5):      # costillas de ballena a la entrada
        y = -4.4 - i * 1.5; k = 1 - i * .09
        for q in (-1, 1): P = [V3((q * 3.1 * k * math.cos(t), y - .5 * math.sin(t), 5.2 * k * math.sin(t))) for t in np.linspace(-.05, 1.38, 9)]; [s.palo(a, b, .27 * (1 - j * .08), .27 * (1 - (j + 1) * .08), MT['hueso'], 8) for j, (a, b) in enumerate(zip(P, P[1:]))]
    s.craneo((0, -3.2, 7.2), -Y_, 2.2); [s.pol([(x, -4.4 + y0 * 2 - .0, 0), (x, 0, 0)], [], MT['piel']) for x in ()for y0 in ()]; [fuego(s, q * 5.4, -6, 0, 1) for q in (-1, 1)]; s.cuero(6.8, -4.6, .3); s.cuero(-7.2, -4.4, -.3); monton(s, 3.8, -9.6, 1.3); return s
def cuartel_k(fuerte=False):
    s = Ek(48); a = 9 if fuerte else 8; Q = [(-a, -a), (a, -a), (a, a), (-a, a)]
    for i in range(4):
        p, q = Q[i], Q[(i + 1) % 4]
        if i == 0: estacas(s, p, (-2, -a), 4.8); estacas(s, (2, -a), q, 4.8)
        else: estacas(s, p, q, 4.8)
    for x, y in Q: torre_f(s, x, y, 1.8, 8 if fuerte else 7, True)
    [s.palo((q * 2.1, -a, 0), (q * 2.1, -a, 6.8), .36, .32, MT['tronco'], 9) for q in (-1, 1)]; s.palo((-3, -a, 6.3), (3, -a, 6.3), .32, .32, MT['tronco'], 9); s.craneo((0, -a - .3, 6.5), -Y_, 1.6); s.puerta((0, -a + .1, 0), X_, -Y_, 0, 3.6, 4.4, False, 0, 0); juntar(s, casa(261 if fuerte else 262, 12 if fuerte else 11, 6.6 if fuerte else 5, fuerte, 'teja', 'alero', 1), 0, a - 4.6)
    for q in (0, 2.0): s.palo((3.4 + q, -3.4, 0), (3.4 + q, -3.4, 1.9), .08, .07, MT['madera']); s.viga((2.8 + q, -3.4, 1.4), (4 + q, -3.4, 1.4), .1, MT['madera']); s.torno([(.28, .75), (.34, 1.1), (.26, 1.6)], MT['heno'], 10, (3.4 + q, -3.4))
    s.lenia(-5, -4, 5, 2); bandera_s(s, a, a, 9.5, 4, 3.4); [s.estandarte((q * 4.8, -a - .4, 4.4), X_, -Y_, 1.4, 3.2) for q in (-1, 1)]; monton(s, -3.5, -2, 1.3); return s
def pieza(k, v):
    if k == 'villa': return (v_salon, v_totem, v_craneo, v_atalaya, v_hoguera, v_granero, v_martillo, v_costillas)[v]()
    if k == 'cuartel': return cuartel_k()
    if k == 'fortin': return cuartel_k(True)
    if k == 'torre': s = Ek(12); torre_f(s, 0, 0, 2.7, 14, True, bandera=4.5); s.puerta((0, -3.2, 0), X_, -Y_, 0, 1.2, 2.1, True, 0, 1); return s
    if k in ('templo',): return v_totem()
    if k == 'capilla': s = Ek(49); s.torno([(4.6, -.1), (4.4, .1)], MT['losa'], 28); [(setattr(s, 'M', CX((math.cos(a) * 3.4, math.sin(a) * 3.4, 0)) @ Matrix.Diagonal((.5, .4, 1.6, 1))), penasco(s, 0, 0, .8, 1.3, 'menhir'), setattr(s, 'M', Matrix())) for a in np.linspace(.3, 6.58, 8, False)]; s.cubo(-1.1, 1.1, -.7, .7, 0, 1, MT['sillar']); fuego(s, 0, 0, 1, 1.1); return s
    if k == 'albergue': return salon(271, 17, 7.4)
    if k == 'academia': s = salon(273, 19, 9, True); torre_f(s, 10.4, -3, 2.2, 10, True); return s
    if k == 'gremio': s = salon(274, 14, 8.4, True); s.estandarte((5, -4.6, 4.4), X_, -Y_, 1.3, 2.8); return s
    if k == 'espias': s = Ek(77); juntar(s, casa(222, 6.4, 5.6, True, 'teja', 'frente', 1)); return s
    if k in ('almacen', 'granero'): s = casa(276 if k == 'almacen' else 275, 15 if k == 'almacen' else 11.5, 8 if k == 'almacen' else 7, True, 'teja', 'alero', 1); [(s.barril if i % 3 else s.cajon)(9 + (i // 3) * .8 if k == 'almacen' else 7.6 + (i // 3) * .8, -3 + (i % 3) * .9) for i in range(9)]; s.carro(2, -7, .2); return s
    if k == 'plaza': s = Ek(50); s.losas(-7, 7, -6, 6, MT['losa'], 1.1); [s.pol(*esfera((math.cos(a) * 1.9, math.sin(a) * 1.9, .3), (.5, .45, .4), 8, 6), MT['roca'], True) for a in np.linspace(0, 6.28, 12, False)]; fuego(s, 0, 0, .1, 1.6); [s.palo((math.cos(a) * 4.2 - math.sin(a) * 1.3, math.sin(a) * 4 + math.cos(a) * 1.3, .4), (math.cos(a) * 4.2 + math.sin(a) * 1.3, math.sin(a) * 4 - math.cos(a) * 1.3, .4), .3, .3, MT['tronco'], 9) for a in (-2.2, -.8, .5, 2.4)]; [monton(s, x, y, 1.2) for x, y in ((-5.6, 4.4), (5.8, -4))]; return s
    return aldric.pieza(k, v)
aldric.casa = casa
aldric.ele = lambda seed, w=8, d=6.4, w2=7, techo='teja', alto=True, rev=0: juntar(casa(seed, w, d, alto, techo, 'alero', rev), casa(seed + 50, d, w2 + 1, alto, techo, 'frente', rev), w / 2 - d / 2 + .02, -w2 / 2 - d / 2 + 2.0)
# ---------- murallas: zócalo de piedra gris y empalizada con camino de ronda
def lienzo(a, b, h=8.5, g=3):
    s = Ek(int(a.x * 50 + a.y * 31) % 997 + int(h)); a = V3((a.x, a.y, 0)); b = V3((b.x, b.y, 0)); U = (b - a).normalized(); L = (b - a).length; s.M = CX(a) @ Matrix((U, V3((-U.y, U.x, 0)), Z_)).transposed().to_4x4(); k = h * .5
    s.cubo(0, L, -g / 2 + .1, g / 2 - .1, -3, k, MT['mortero']); [s.bloques((0 if q < 0 else L, q * g / 2, 0), X_ * -q, Y_ * q, L, -.1, k, MT['sillar'], 1.1, .52, .1) for q in (-1, 1)]; [s.pol([(0, q * (g / 2 + .9), -.2), (L, q * (g / 2 + .9), -.2), (L, q * g / 2, 1.8), (0, q * g / 2, 1.8)], [(0, 1, 2, 3)[::q]], MT['mamp']) for q in (-1, 1)]
    n = round(L / .45); r = L / n / 2
    for i in range(n): x = (i + .5) * 2 * r; e = h + 1.2 + s.R.uniform(-.15, .15); s.palo((x, -g / 2 + .3, k - .2), (x, -g / 2 + .3, e), r * 1.03, r * 1.0, MT['tronco'], 8); s.palo((x, -g / 2 + .3, e), (x, -g / 2 + .3, e + .6), r, .02, MT['punta'], 8)
    s.cubo(0, L, -g / 2 + .5, g / 2, h - .25, h - .05, MT['tabla']); [s.cubo(L * i / 9 + .02, L * (i + 1) / 9 - .02, -g / 2 + .5, g / 2 + .12, h - .05, h + .04, MT['muelle']) for i in range(9)]; [s.viga((0, y, z), (L, y, z), .22, MT['realce']) for y, z in ((-g / 2 + .02, h - .9), (-g / 2 + .02, k + 1), (g / 2 - .1, h - .35), (g / 2 - .1, h + 1))]
    for x in (L * .25, L * .75): s.palo((x, g / 2 - .2, k), (x, g / 2 - .2, h + 1), .17, .14, MT['tronco'], 7); s.palo((x, g / 2 - .2, h - 1.6), (x + .8, g / 2 - .2, h - .3), .1, .1, MT['tronco'], 6)
    s.pol([(0, -g / 2 - .35, k + .02), (L, -g / 2 - .35, k + .02), (L, -g / 2 + .12, k + .12), (0, -g / 2 + .12, k + .12)], [(0, 1, 2, 3)], MT['nieve']); return s
def torre_m(seed, r=3.6, h=14, bandera=False): s = Ek(seed); torre_f(s, 0, 0, r * .92, h * .9, True, bandera=5 if bandera else None); return s
def puerta_r():
    s = Ek(5); H = 11
    for q in (-1, 1): torre_f(s, q * 4.9, 0, 2.9, H, True)
    s.cubo(-3, 3, -1.6, 1.6, 6.2, 8.6, MT['tabla']); [s.palo((-3, y, z), (3, y, z), .34, .34, MT['tronco'], 9) for y in (-1.6, 1.6) for z in (6.2, 8.6)]; [s.palo((-2.4 + i * .8, -1.62, 6.2), (-2.4 + i * .8, -1.62, 10), .2, .19, MT['tronco'], 8) for i in range(7)]; [s.palo((-2.4 + i * .8, -1.62, 10), (-2.4 + i * .8, -1.62, 10.5), .19, .02, MT['punta'], 8) for i in range(7)]; s.craneo((0, -2.1, 7.7), -Y_, 2.2)
    for q in (-1, 1): s.palo((q * 2.8, -1.5, 0), (q * 2.8, -1.5, 6.4), .36, .33, MT['tronco'], 9); s.M = CX((q * 2.7, -1.4, 0)) @ Matrix.Rotation(q * 1.45, 4, 'Z'); s.cubo(*sorted((0, -q * 2.6)), -.12, .12, 0, 5.4, MT['muelle']); [s.cubo(*sorted((0, -q * 2.6)), -.17, .17, z, z + .18, MT['hierro']) for z in (1, 2.8, 4.6)]; s.M = Matrix(); s.estandarte((q * 4.9, -3.2, 9.4), X_, -Y_, 1.7, 4.8)
    return s
# ---------- el gran salón de los clanes
def palacio(L=44):
    s = Ek(1); R = random.Random(4); g = np.random.default_rng(2); n = 150; z = 4.2; P = []; an = 2 * np.pi * np.arange(n) / n; K = 9      # promontorio de roca
    f1 = lambda k: np.abs(np.sin(an * 7 + k * .25)) * .5 + np.abs(np.sin(an * 13 + 1.7 - k * .3)) * .35 + np.abs(np.sin(an * 29 + k * .9)) * .2
    for k in range(K):
        u = k / (K - 1); q = 27.4 - 3.0 * u + (f1(k) - .5) * 1.5 * (1 - u) ** .6 * (k < K - 1) + g.normal(0, .16, n) * (0 < k < K - 1); zz = -.8 + (z + .8) * u ** .75 + g.normal(0, .16, n) * (0 < k < K - 1); P += list(zip(q * np.cos(an), q * np.sin(an), zz))
    P += [(.1 * math.cos(a), .1 * math.sin(a), z) for a in an]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(K) for i in range(n)]; s.pol(P, F[:(K - 1) * n], MT['roca']); s.pol(P, F[(K - 1) * n:], MT['losa'])
    for i in range(120):
        a = R.uniform(0, 6.283); q = R.uniform(25.2, 27.4)
        if abs(a - 4.712) > .16: penasco(s, q * math.cos(a), q * math.sin(a), max(-.1, (27 - q) * 1.6) + R.uniform(-.3, .3), R.uniform(.6, 1.7))
    uu, tt = np.meshgrid(np.linspace(0, 1, 70), np.linspace(0, 1, 60)); s.nevada(lambda u, t: np.stack([(u - .5) * 44, (t - .5) * 44, 0 * u + z - .02 - 9 * (np.hypot(u - .5, t - .5) > .5)], -1), np.array([0, 0, 1.]), 90, 90, .42, .2)
    Q = [2 * math.pi * i / 9 - math.pi / 2 + math.pi / 9 for i in range(9)]; r = 23.2; pt = lambda a, q=r: (math.cos(a) * q, math.sin(a) * q)      # empalizada y torres de fuego
    for i, a in enumerate(Q):
        x, y = pt(a); s.M = CX((0, 0, z - 1)); torre_f(s, x, y, 2.5, 12.5, True, bandera=6 if i in (2, 5) else None); s.M = Matrix(); b = Q[(i + 1) % 9]
        if i == 8: continue
        p0, p1 = V3((*pt(a), 0)), V3((*pt(b), 0)); U = (p1 - p0).normalized(); estacas(s, (p0 + U * 2.4).xy, (p1 - U * 2.4).xy, z + 6.4, z - .5, .3); m = (p0 + p1) / 2; N = V3((U.y, -U.x, 0)); s.viga(p0 - N * 1 + Z_ * (z + 4.6), p1 - N * 1 + Z_ * (z + 4.6), 1.5, MT['tabla'], .16)
    a0, a1 = pt(Q[8]), pt(Q[0]); y = a0[1]; [s.palo((q * 2.8, y, z - 3), (q * 2.8, y, z + 8.6), .5, .44, MT['tronco'], 10) for q in (-1, 1)]; s.palo((-4.4, y, z + 7.6), (4.4, y, z + 7.6), .44, .44, MT['tronco'], 10); s.tejado(-4.6, 4.6, y - 1.2, y + 1.2, z + 8.4, 'x', 1.0, 'tejuela'); s.craneo((0, y - .5, z + 7.4), -Y_, 2.6); [estacas(s, (q * 3.2, y), (q * 5.4, y), z + 6.4, z - 3, .3) for q in (-1, 1)]; s.puerta((0, y, 0), X_, -Y_, 0, 5, 6.2, False, z, 0)
    grada(s, 2.8, y - 1.2, y, 0, z, 15, 'losa', .52)
    for q in (-1, 1): s.cubo(*sorted((q * 3, q * 4)), y - 9, y, -1, z * .55, MT['sillar']); fuego(s, q * 3.5, y - 8, z * .55, 1.3)
    b = z; s.cubo(-10, 10, -9.5, 15, b, b + 2, MT['mortero']); [s.bloques(o, U, N, l, b, b + 2, MT['sillar'], 1.2, .55, .12) for o, U, N, l in s.caras(-10, 10, -9.5, 15)]; b += 2      # el salón: tres cuerpos escalonados
    H1 = b + 6.6; s.troncos(-9, 9, -8.5, 14, b, H1, {0: [(7.2, 10.8, 0, b + 4.4)], 1: [(q - .6, q + .6, b + 2.6, b + 4.8) for q in (3, 7, 11, 15, 19)]}); [s.ventana((9.15, -8.5, 0), Y_, X_, q, b + 2.7, 1.1, 2, luz=True) for q in (3, 7, 11, 15, 19)]
    for q in (-1, 1): [s.palo((q * 11.6, -8.5 + i * 3.75, z + .2), (q * 9.1, -8.5 + i * 3.75, H1 - .6), .3, .26, MT['tronco'], 8) for i in range(7)]
    h1 = s.tejado(-9, 9, -8.5, 14, H1, 'y', 1.15, 'paja_t', 1.7); s.M = Matrix(); s.cubo(-5, 5, -5.2, 10.6, H1, h1 - .5, MT['tabla']); H2 = h1 + 1.2; s.troncos(-5, 5, -5.2, 10.6, h1 - 4.6, H2, {}); [s.ventana((5.15, -5.2, 0), Y_, X_, q, H2 - 2.1, .9, 1.3, luz=True) for q in (2, 5, 8, 11, 14)]; [s.ventana((-5, -5.35, 0), X_, -Y_, q, H2 - 2.1, .9, 1.3, luz=True) for q in (3, 7)]
    h2 = s.tejado(-5, 5, -5.2, 10.6, H2, 'y', 1.2, 'tejuela', 1.4); s.troncos(-2.3, 2.3, .2, 5.2, h2 - 2.6, h2 + 2.6, {}); [s.ventana((2.42, .2, 0), Y_, X_, q, h2 + .9, .8, 1.1, luz=True) for q in (1.4, 3.6)]; s.ventana((-2.3, .08, 0), X_, -Y_, 2.3, h2 + .9, .8, 1.1, luz=True); h3 = s.tejado(-2.3, 2.3, .2, 5.2, h2 + 2.6, 'y', 1.5, 'tejuela', 1.0); bandera_s(s, 0, 2.7, h3, 7, 6)
    # fachada: pórtico, cráneo y braseros
    y = -8.5; [s.palo((x, y - 4.4, z), (x, y - 4.4, b + 5), .42, .36, MT['tronco'], 10) for x in (-4.4, -1.9, 1.9, 4.4)]; h = s.tejado(-5, 5, y - 5, y, b + 5, 'y', 1.1, 'paja_t', .8); s.pol([(-5, y - 4.4, b + 5), (5, y - 4.4, b + 5), (0, y - 4.4, h - .2)], [(0, 1, 2)], MT['tabla']); s.craneo((0, y - 5, b + 7.4), -Y_, 3.4); s.puerta((0, y - .1, 0), X_, -Y_, 0, 3.4, 4.2, False, b, 0); grada(s, 4.6, y - 5.2, y, z, z + 2.1, 6, 'tabla', .42); [fuego(s, q * 6.6, y - 4.4, z, 1.6) for q in (-1, 1)]; [s.estandarte((q * 6.8, y - .3, H1 - .6), X_, -Y_, 2, 5.4) for q in (-1, 1)]; [s.escudo((q, y - .3, H1 + 1.6), -Y_, .9, m) for q, m in ((-5.6, 'rojo'), (5.6, 'tela'), (-3.7, 'tabla'), (3.7, 'rojo'))]
    # patio: casas, hoguera, leña
    juntar(s, casa(311, 8, 6, False, 'teja', 'frente', 0), -15.4, -3, .5, z); juntar(s, casa(313, 8, 6, False, 'teja', 'alero', 0), 16, -3.5, .9, z); juntar(s, casa(316, 7, 5.6, False, 'teja', 'alero', 0), 15.6, 8, H_, z); s.M = CX((-8.4, -15, z)); [s.pol(*esfera((math.cos(a) * 1.8, math.sin(a) * 1.8, .3), (.5, .45, .4), 8, 6), MT['roca'], True) for a in np.linspace(0, 6.28, 12, False)]; fuego(s, 0, 0, .1, 1.7); s.M = CX((9, -15.4, z)); s.lenia(0, 0, 6, 2.4); s.barril(2, .6); s.barril(2.8, .2); s.cuero(-2.6, 1, .4); s.M = Matrix(); return s
VILLAS = 8; NEVADO = True; PROPIAS = ('arbusto', 'roca', 'frondoso'); HOJAS = ['#7a6a3a', '#8f7a40', '#665a34', '#a08a4c']      # pinos nevados, matas secas
