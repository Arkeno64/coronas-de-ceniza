# Árboles y plantas hechos hoja por hoja
from base import *
import numpy as np
def hojas(seed, P, D, r, mt, corr=.55):
    """nube de hojas (rombos): P centros, D normal preferida"""
    g = np.random.default_rng(seed); n = len(P); N = D + g.normal(0, corr, (n, 3)); N /= np.linalg.norm(N, axis=1)[:, None]; A = g.normal(0, 1, (n, 3)); A -= (A * N).sum(1)[:, None] * N; A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(N, A); q = r * g.uniform(.65, 1.35, n)[:, None]
    V = np.stack([P - A * q, P + B * q * .55, P + A * q, P - B * q * .55], 1).reshape(-1, 3); return V, np.arange(4 * n).reshape(-1, 4)
def junta(nombre, M, V, F, mt):
    n = len(M.v); M.v += [tuple(v) for v in V.tolist()]; k = M.m(mt); M.f += [[a + n for a in f] for f in F.tolist()]; M.mi += [k] * len(F); M.sm += [False] * len(F); return M.fin(nombre)
def frondoso(seed, h=8, hoja=None, corteza=None, n=9000, r=.17, ancho=.36, flor=None):
    R = random.Random(seed); g = np.random.default_rng(seed); M = Malla(seed); base = V3((0, 0, 0)); top = V3((R.uniform(-.4, .4), R.uniform(-.4, .4), h * .5)); M.palo(base, top * .5, h * .045, h * .035, corteza); M.palo(top * .5, top, h * .035, h * .024, corteza); C = []
    for i in range(13): a = i * 2.4 + R.uniform(-.3, .3); t = R.uniform(0, 1); q = h * ancho * math.sin(math.pi * (.28 + .6 * t)) * R.uniform(.55, .9); c = V3((math.cos(a) * q, math.sin(a) * q, h * (.42 + .42 * t))); M.palo(top * R.uniform(.55, 1), c, h * .016, h * .006, corteza, 5); C.append((c, h * R.uniform(.13, .19)))
    C.append((V3((0, 0, h * .86)), h * .15)); P = []; D = []
    for c, q in C: m = n // len(C); d = g.normal(0, 1, (m, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; k = q * g.uniform(.45, 1.05, m)[:, None] ** .6; P.append(np.array(c) + d * k * np.array([1.1, 1.1, .8]) * (q ** .4)); D.append(d + np.array([0, 0, .35]))
    P = np.concatenate(P); D = np.concatenate(D); V, F = hojas(seed, P, D, r, hoja)
    return junta('arbol', M, V, F, hoja)
V3 = Vector
def pino(seed, h=9, hoja=None, corteza=None, w=.2):
    R = random.Random(seed); g = np.random.default_rng(seed); M = Malla(seed); M.palo((0, 0, 0), (0, 0, h), h * .025, .02, corteza); P = []; D = []; T = int(h * 2.6)
    for k in range(T):
        t = k / T; z = h * (.1 + .9 * t); L = h * w * (1 - t) ** .8 * R.uniform(.85, 1.1) + .12; nb = max(5, int(11 * (1 - t) + 4)); f = R.uniform(0, 6)
        for i in range(nb):
            a = f + 2 * math.pi * i / nb + R.uniform(-.15, .15); d = np.array([math.cos(a), math.sin(a), 0]); l = L * R.uniform(.75, 1.15); m = max(5, int(l * 26)); q = np.sqrt(g.uniform(0.02, 1, m))[:, None]; lat = np.array([-d[1], d[0], 0])
            P.append(np.array([0, 0, z]) + d * q * l + lat * g.normal(0, .16, m)[:, None] * l * (1.25 - q) + np.array([0, 0, 1]) * (-.42 * l * q ** 1.6 + g.normal(0, .04, m)[:, None])); D.append(np.tile(d * .35 + np.array([0, 0, .9]), (m, 1)))
    P = np.concatenate(P); D = np.concatenate(D); V, F = hojas(seed, P, D, .16, hoja, .3); return junta('pino', M, V, F, hoja)
def arbusto(seed, r=.7, hoja=None, n=700):
    g = np.random.default_rng(seed); d = g.normal(0, 1, (n, 3)); d[:, 2] = abs(d[:, 2]); d /= np.linalg.norm(d, axis=1)[:, None]; P = d * r * g.uniform(.6, 1.05, n)[:, None] * np.array([1, 1, .75]) * (1 + .25 * np.sin(5 * np.arctan2(d[:, 1], d[:, 0]) + seed))[:, None]; V, F = hojas(seed, P, d + [0, 0, .3], .11, hoja); return junta('arbusto', Malla(), V, F, hoja)
def pastos(seed, mt, n=130, r=1.1, h=.32, a=.028):
    g = np.random.default_rng(seed); q = r * np.sqrt(g.uniform(0, 1, n)); t = g.uniform(0, 6.3, n); P = np.stack([q * np.cos(t), q * np.sin(t), 0 * q], 1); u = g.uniform(0, 6.3, n); A = np.stack([np.cos(u), np.sin(u), 0 * u], 1) * a; H = h * g.uniform(.5, 1.3, n)[:, None] * (1.15 - (q / r)[:, None] * .5); tip = P + np.concatenate([g.normal(0, .4, (n, 2)), np.ones((n, 1))], 1) * H
    V = np.stack([P - A, P + A, tip], 1).reshape(-1, 3); return junta('pasto', Malla(), V, np.arange(3 * n).reshape(-1, 3), mt)
def roca(seed, r=.6, mt=None):
    R = random.Random(seed); M = Malla(); P = []; F = []; n = 8
    for j in range(5):
        t = math.pi * j / 4 * .62
        for i in range(n): a = 2 * math.pi * i / n; q = r * R.uniform(.78, 1.15); P.append((q * math.sin(t + .02) * math.cos(a) * 1.2, q * math.sin(t + .02) * math.sin(a), q * math.cos(t) * .75 if j < 4 else -.1))
    for j in range(4):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    M.pol(P, F, mt); return M.fin('roca')
