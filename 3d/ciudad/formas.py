# Formas que comparten varios reinos.
from aldric import *
import numpy as np
TAU = 2 * math.pi
def cristales(s, c, L, mat='cristal'):      # racimo de prismas
    c = V3(c)
    for d, l, q in L: d = V3(d).normalized(); U = d.cross(Z_ if abs(d.z) < .9 else X_).normalized(); W = d.cross(U); P = [c + d * l * t + (U * math.cos(TAU * j / 6) + W * math.sin(TAU * j / 6)) * q * e for t, e in ((0, .7), (.35, 1), (.75, .82)) for j in range(6)] + [c + d * l]; s.pol(P, [(b * 6 + j, b * 6 + (j + 1) % 6, (b + 1) * 6 + (j + 1) % 6, (b + 1) * 6 + j) for b in range(2) for j in range(6)] + [(12 + j, 12 + (j + 1) % 6, 18) for j in range(6)], MT[mat])
def tubo(s, P, r, mat, n=12, m=5):      # carne: tubo suave por puntos
    P = [V3(p) for p in P]; C = lambda i: P[max(0, min(len(P) - 1, i))]; L = []; Q = []
    for i in range(len(P) - 1):
        for k in range(m): t = k / m; a, b, c, d = C(i - 1), C(i), C(i + 1), C(i + 2); L.append(b * 1. + ((c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5); u = t * t * (3 - 2 * t); Q.append(r[i] * (1 - u) + r[i + 1] * u)
    L.append(P[-1]); Q.append(r[-1]); V = []; U = None
    for i, p in enumerate(L):
        d = (L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]).normalized(); U = (d.cross(Y_ if abs(d.y) < .9 else X_)).normalized() if U is None else (U - d * U.dot(d)).normalized(); W = d.cross(U); V += [p + (U * math.cos(TAU * j / n) + W * math.sin(TAU * j / n)) * Q[i] for j in range(n)]
    K = len(L); s.pol(V + [L[0], L[-1]], [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(K - 1) for j in range(n)] + [(j, K * n, (j + 1) % n) for j in range(n)] + [((K - 1) * n + j, (K - 1) * n + (j + 1) % n, K * n + 1) for j in range(n)], MT[mat], True)
def loma(s, P, n=300, seed=3, mat='musgo'):      # lomada de pasto: el borde sale mordido, para que se pierda en los adoquines y no se vea un disco. P: [(radio, alto)] de afuera hacia adentro
    R = np.random.default_rng(seed); a = np.arange(n) * TAU / n; o = sum(c * np.sin(q * a + R.random() * TAU) for q, c in ((3, .035), (5, .03), (9, .022), (17, .014), (41, .008))) + R.normal(0, .009, n); V = [(math.cos(t) * q * (1 + o[i] * (1, .8, .3)[min(j, 2)]), math.sin(t) * q * (1 + o[i] * (1, .8, .3)[min(j, 2)]), z) for j, (q, z) in enumerate(P) for i, t in enumerate(a)]
    s.pol(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(P) - 1) for i in range(n)] + [tuple((len(P) - 1) * n + i for i in range(n))], MT[mat], True)
