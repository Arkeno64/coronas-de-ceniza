# Elfos, gnomos y enanos
from edificios import *
Zz = V3((0, 0, 1))
def _lados(X, Y): return [((-X, -Y, 0), (1, 0, 0), (0, -1, 0), 2 * X), ((X, -Y, 0), (0, 1, 0), (1, 0, 0), 2 * Y), ((X, Y, 0), (-1, 0, 0), (0, 1, 0), 2 * X), ((-X, Y, 0), (0, -1, 0), (-1, 0, 0), 2 * Y)]
def aguja(s, x, y, z, r, h, T, base='madera', n0=7):      # techo élfico: campana que termina en punta
    P = [(r * 1.28, z - .25), (r * 1.02, z + h * .08), (r * .8, z + h * .2), (r * .55, z + h * .36), (r * .3, z + h * .56), (r * .13, z + h * .78), (.03, z + h)]
    s.capucha(P, T, .3, .36, .05, (x, y), MT[base], n0); s.torno([(.04, z + h - .15), (.17, z + h + .1), (.05, z + h + .3), (.02, z + h + 1.2)], MT['oro'], 9, (x, y))
    s.torno([(r * 1.3, z - .34), (r * 1.33, z - .22), (r * 1.26, z - .16)], MT['oro'], 28, (x, y), tapa=False)
def cuerpo_r(s, x, y, r, z0, z1, n, huecos_z, sill=True, base=1.1, ang0=0):     # torre redonda clara con pilares y ventanas altas
    s.torno([(r, z0), (r, z1)], MT['pared'], 32, (x, y))
    if z0 < .1: s.anillo(r + .06, 0, base, MT['piedra'], .6, .32, .07, (x, y))
    for i in range(n):
        a = 2 * math.pi * (i + .5) / n + ang0; d = V3((math.cos(a), math.sin(a), 0)); s.palo(V3((x, y, z0)) + d * (r + .05), V3((x, y, z1)) + d * (r + .05), .13, .1, MT['piedra'])
        b = 2 * math.pi * i / n + ang0; e = V3((math.cos(b), math.sin(b), 0))
        for z, w, h in huecos_z:
            if e.dot(V3((.7, -.7, 0))) > -.35: s.ventana(V3((x, y, 0)) + e * (r + .0), (-e.y, e.x, 0), e, 0, z, w, h, True)
    for z in (z0 + (base if z0 < .1 else 0), z1 - .12): s.torno([(r + .06, z), (r + .2, z + .08), (r + .06, z + .18)], MT['piedra'], 32, (x, y), tapa=False)
def casa_e(seed, r=3, dos=False, ala=True):
    s = Ed(seed); R = s.R; h = 3.4; cuerpo_r(s, 0, 0, r, 0, h, 10, [(1.35, .62, 1.05)])
    a = -math.pi / 2 - .1; N = V3((math.cos(a), math.sin(a), 0)); s.puerta(N * (r + .08), (-N.y, N.x, 0), N, 0, 1.15, 2.1, True)
    T = MT[R.choice(['teja', 'teja', 'teja2'])]
    if dos: aguja(s, 0, 0, h, r, 3.6, T); cuerpo_r(s, 0, 0, r * .5, h + 1.2, h + 4.3, 6, [(h + 2.4, .5, 1.0)], base=0); aguja(s, 0, 0, h + 4.3, r * .52, 4.2, T)
    else: aguja(s, 0, 0, h, r, 5.4, T)
    if ala:       # ala con techo curvo
        s.M = Matrix.Translation((r + 1.4, .9, 0)); X, Y = 2.7, 2.1; s.cubo(-X, X, -Y, Y, 0, 2.7, MT['pared']); 
        for o, U, N, l in _lados(X, Y)[:2]:
            s.bloques(o, U, N, l, 0, .8, MT['piedra'], .6, .3, .07)
            for i in range(2): s.ventana(o, U, N, l * (.32 + .42 * i) if l > 4.5 else l * (.3 + .4 * i), 1.15, .6, .95, True)
            for q in (0, 1): s.palo(V3(o) + V3(U) * l * q, V3(o) + V3(U) * l * q + Zz * 2.7, .14, .12, MT['piedra'])
        for q in (-1, 1): s.faldon((-X - .6, q * (Y + .75), 2.35), (X + .7, q * (Y + .75), 2.35), (-X - .6, 0, 5.1), (X + .9, 0, 5.1), T, .28, .36, .05, .42, MT['madera'])
        s.pol([(X, -Y, 2.7), (X, Y, 2.7), (X, 0, 4.7)], [(0, 1, 2)], MT['pared']); s.ventana((X, -Y, 0), (0, 1, 0), (1, 0, 0), Y, 3.0, .5, .6, True)
        for i in range(int(2 * X / .4) + 4): s.viga((-X - .6 + i * .4, 0, 5.16), (-X - .2 + i * .4, 0, 5.16), .16, MT['oro'] if i % 3 == 0 else T)
        s.palo((X + .9, 0, 5.1), (X + 1.5, 0, 5.7), .09, .02, MT['oro']); s.M = Matrix()
    for i in range(5): aa = -2.5 + i * .33; maceta(s, math.cos(aa) * (r + 1), math.sin(aa) * (r + 1))
    return s
def maceta(s, x, y):
    s.torno([(.16, 0), (.26, .38)], MT['barro'], 9, (x, y)); mt = MT['hoja'] if 'hoja' in MT else MT['verdura']
    for i in range(26): a = s.R.uniform(0, 6.3); q = s.R.uniform(0, .3); z = .4 + s.R.uniform(0, .5); d = V3((math.cos(a), math.sin(a), s.R.uniform(-.5, 1))) * .1; p = V3((x + math.cos(a) * q, y + math.sin(a) * q, z)); e = V3((-d.y, d.x, .03)); s.pol([p - d, p + e, p + d, p - e], [(0, 1, 2, 3)], mt if i % 4 else MT['flor'])
def templo_e(seed):       # pabellón abierto con cúpula, sobre gradas
    s = Ed(seed); 
    for k in range(4): s.torno([(7.4 - k * .55, k * .26 - .05), (7.4 - k * .55, k * .26 + .24)], MT['piedra'], 40, suave=False)
    z = 1.02; r = 4.7; n = 10; s.torno([(1.6, z), (1.6, z + .5), (1.2, z + .6)], MT['piedra'], 24); s.torno([(1.15, z + .55), (1.15, z + .57)], MT['agua'], 24); s.torno([(.25, z + .5), (.18, z + 1.4), (.6, z + 1.6), (.12, z + 1.7), (.1, z + 2.2), (.3, z + 2.3), (.05, z + 2.4)], MT['oro'], 14)
    for i in range(n):
        a = 2 * math.pi * i / n; d = V3((math.cos(a), math.sin(a), 0)) * r; b = 2 * math.pi * (i + 1) / n; e = V3((math.cos(b), math.sin(b), 0)) * r
        s.torno([(.36, z), (.36, z + .2), (.24, z + .32), (.2, z + 4.3), (.36, z + 4.6), (.36, z + 4.8)], MT['piedra'], 12, d.xy)
        K = 7
        for k in range(K): p = lambda t: d.lerp(e, t) + Zz * (z + 3.7 + 1.0 * math.sin(math.pi * t) ** .6); s.viga(p(k / K), p((k + 1) / K), .16, MT['oro'], .16)
    s.torno([(r + .5, z + 4.8), (r + .5, z + 5.3)], MT['piedra'], 40, suave=False); s.torno([(r + .55, z + 5.3), (r + .65, z + 5.4), (r + .55, z + 5.5)], MT['oro'], 40, tapa=False)
    s.capucha([(r + .8, z + 5.4), (r + .2, z + 6.4), (r - .5, z + 7.6), (r - 1.7, z + 8.9), (r - 3.2, z + 10), (.8, z + 11), (.4, z + 12.4), (.05, z + 14.6)], MT['teja'], .42, .5, .06, base=MT['madera']); s.torno([(.05, z + 14.4), (.3, z + 14.9), (.06, z + 15.3), (.03, z + 17)], MT['oro'], 10)
    for q in (-1, 1): s.banderin(q * 5.6 - 1.6, -5.2, 0, 5.5, 'realce')
    return s
def torre_e(seed):
    s = Ed(seed); T = MT['teja']; cuerpo_r(s, 0, 0, 3.1, 0, 7, 10, [(1.6, .6, 1.2), (4.5, .6, 1.3)], base=1.5); a = -math.pi / 2; N = V3((0, -1, 0)); s.puerta(N * 3.15, (1, 0, 0), N, 0, 1.4, 2.4, True, 0, 4)
    s.torno([(3.2, 6.9), (4.2, 7.5), (4.2, 7.75)], MT['piedra'], 32); s.anillo(4.1, 7.75, 8.6, MT['piedra'], .5, .28, .04); cuerpo_r(s, 0, 0, 2.3, 7.7, 14, 8, [(9.2, .55, 1.3), (11.6, .55, 1.2)], base=0)
    s.torno([(2.4, 13.9), (3, 14.3), (3, 14.5)], MT['piedra'], 32); cuerpo_r(s, 0, 0, 1.6, 14.4, 17.5, 6, [(15.2, .6, 1.4)], base=0); aguja(s, 0, 0, 17.5, 1.75, 8, T)
    for a in (-2.3, -.1, 1.6): x, y = math.cos(a) * 3.6, math.sin(a) * 3.6; cuerpo_r(s, x, y, 1.05, 0, 9.4, 6, [(5.4, .4, .9), (7.7, .4, .9)]); aguja(s, x, y, 9.4, 1.1, 4.6, T)
    s.banderin(-3.6, -3.2, 0, 6, 'realce'); s.banderin(3.4, -3.6, 0, 6, 'realce'); return s
def casa_arbol(seed): 
    s = Ed(seed); R = s.R; s.palo((0, 0, 0), (0, 0, 9), 1.5, .8, MT['corteza'], 14)
    for i in range(9): a = i * .7; d = V3((math.cos(a), math.sin(a), 0)); s.palo(d * 2.7, d * .8 + Zz * 2.2, .32, .5, MT['corteza'], 7); s.palo(d * .7 + Zz * 3.2, d * 3.1 + Zz * 4.6, .22, .14, MT['corteza'], 7)
    for i in range(34): a = 2 * math.pi * i / 34; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * 2.4 + Zz * 4.75, d * 1.3, V3((-d.y, d.x, 0)) * .29, Zz * .05, MT['tabla'])
    for i in range(20):
        a = 2 * math.pi * i / 20; d = V3((math.cos(a), math.sin(a), 0)) * 3.55; b = 2 * math.pi * (i + 1) / 20; e = V3((math.cos(b), math.sin(b), 0)) * 3.55; s.palo(d + Zz * 4.7, d + Zz * 5.75, .05, .04, MT['realce']); s.viga(d + Zz * 5.7, e + Zz * 5.7, .08, MT['realce']); s.viga(d + Zz * 5.25, e + Zz * 5.25, .04, MT['realce'])
    cuerpo_r(s, 0, 0, 1.9, 4.8, 7.5, 8, [(5.7, .5, .9)], base=0); aguja(s, 0, 0, 7.5, 2.05, 3.4, MT['teja2'])
    for i in range(24): a = -2.4 + i * .17; z = 4.7 * i / 24; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * 4.2 + Zz * z, d * .7, V3((-d.y, d.x, 0)) * .3, Zz * .05, MT['tabla']); s.palo(d * 4.8 + Zz * z, d * 4.8 + Zz * (z + 1), .035, .03, MT['realce'])
    return s
def pergola(seed):
    s = Ed(seed); s.losas(-3.4, 3.4, -2, 2)
    for x in (-3, -1, 1, 3):
        for y in (-1.6, 1.6): s.torno([(.24, 0), (.24, .2), (.15, .3), (.13, 2.5), (.24, 2.7)], MT['piedra'], 10, (x, y))
        s.viga((x, -2.2, 2.85), (x, 2.2, 2.85), .14, MT['realce'], .22)
    for y in (-1.6, 1.6): s.viga((-3.5, y, 2.72), (3.5, y, 2.72), .16, MT['realce'], .2)
    for i in range(1500): x, y = s.R.uniform(-3.5, 3.5), s.R.uniform(-2.2, 2.2); z = 2.95 + s.R.uniform(-.15, .3) - (s.R.random() ** 3) * (1.2 if abs(y) > 1.5 else .2); hojita(s, V3((x, y, z)), .11, MT['flor'] if s.R.random() < .22 else MT['hoja'])
    s.cubo(-1.6, 1.6, -.25, .25, .45, .55, MT['tabla']); s.cubo(-1.5, -1.3, -.2, .2, 0, .45, MT['piedra']); s.cubo(1.3, 1.5, -.2, .2, 0, .45, MT['piedra']); return s
def hojita(s, p, r, mt):
    R = s.R; d = V3((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .7))).normalized(); e = d.orthogonal().normalized(); e = (Matrix.Rotation(R.uniform(0, 6.3), 3, d) @ e); d *= r * R.uniform(.7, 1.3); e *= r * .55; s.pol([p - d, p + e, p + d, p - e], [(0, 1, 2, 3)], mt)

# ================= GNOMOS
def engranaje(s, o, U, N, r, mt='realce', dientes=12, vivo=False):
    o = V3(o); U = V3(U).normalized(); N = V3(N).normalized(); W = N.cross(U)
    if vivo: s.rueda.append((tuple(s.M @ o), tuple(U), tuple(W), r)); s.palo(o - N * .3, o + N * .06, .12, .12, MT['hierro']); return
    n = 24; p = lambda a, q: o + (U * math.cos(a) + W * math.sin(a)) * q
    for i in range(n): a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; s.viga(p(a, r * .82), p(b, r * .82), .12, MT[mt], r * .2)
    for i in range(dientes): a = 2 * math.pi * i / dientes; s.viga(p(a, r * .85), p(a, r * 1.08), r * .2, MT[mt], .12)
    for i in range(5): a = 2 * math.pi * i / 5; s.viga(o, p(a, r * .8), r * .12, MT[mt], .08)
    s.palo(o - N * .08, o + N * .12, r * .2, r * .17, MT['hierro'], 10)
def ojo(s, o, U, N, r=.42, luz=None):       # ventana redonda
    o = V3(o) + V3(N) * .07; U = V3(U).normalized(); N = V3(N).normalized(); W = N.cross(U); n = 18; p = lambda a, q, e: o + (U * math.cos(a) + W * math.sin(a)) * q + N * e; on = s.R.random() < .8 if luz is None else luz
    s.pol([p(2 * math.pi * i / n, r, .04) for i in range(n)], [tuple(range(n))], MT['vidrio'] if on else MT['oscuro'])
    for i in range(n): s.viga(p(2 * math.pi * i / n, r * 1.1, .07), p(2 * math.pi * (i + 1.05) / n, r * 1.1, .07), .16, MT['realce'], r * .3)
    s.viga(p(0, r, .07), p(math.pi, r, .07), .05, MT['realce']); s.viga(p(math.pi / 2, r, .07), p(-math.pi / 2, r, .07), .05, MT['realce'])
def cupula(s, x, y, z, r, k, T, tw=.4, tl=.42):
    P = [(r * 1.12, z - .15)] + [(r * 1.04 * math.cos(t), z + .1 + r * k * math.sin(t)) for t in [i * math.pi / 2 / 9 for i in range(9)]] + [(.12, z + .1 + r * k)]
    s.capucha(P, T, tw, tl, .045, (x, y), MT['madera'], 6); s.torno([(r * 1.12, z - .3), (r * 1.18, z - .2), (r * 1.12, z - .1)], MT['realce'], 30, (x, y), tapa=False); s.torno([(.25, z + r * k), (.3, z + r * k + .3), (.12, z + r * k + .45), (.05, z + r * k + 1)], MT['realce'], 10, (x, y))
def tubo(s, P, r=.13, mt='teja'):
    for a, b in zip(P, P[1:]): s.palo(a, b, r, r, MT[mt], 9)
    for p in P[1:-1]: s.torno([(.02, p[2] - r * 1.4), (r * 1.4, p[2] - .3 * r), (r * 1.4, p[2] + .3 * r), (.02, p[2] + r * 1.4)], MT['realce'], 9, p[:2])
def casa_g(seed, r=2.9, dos=False, ala=True):
    s = Ed(seed); R = s.R; h = 2.9 if not dos else 5.2; T = MT[R.choice(['teja', 'teja', 'teja2'])]; T2 = MT['teja2'] if T is MT['teja'] else MT['teja']
    s.torno([(r - .06, 0), (r - .06, h)], MT['mortero'], 30); hu = [(-math.pi / 2, .7, 0, 2.2)]; s.anillo(r + .05, 0, .75, MT['piedra'], .5, .28, .1, huecos=hu); s.anillo(r, .75, h, MT['ladrillo'], .36, .17, .05, huecos=hu)
    N = V3((0, -1, 0)); s.puerta(N * (r + .02), (1, 0, 0), N, 0, 1.05, 1.75, True)
    for z in ([1.65] if not dos else [1.65, 3.9]):
        for a in (-1.05, -.45, .15, -2.15): 
            if z > 3 or a != -2.15 or True: N = V3((math.cos(a), math.sin(a), 0)); ojo(s, N * (r + .03) + Zz * z, (-N.y, N.x, 0), N, .4)
    if dos: s.torno([(r + .02, 2.9), (r + .2, 3), (r + .02, 3.1)], MT['realce'], 30, tapa=False)
    cupula(s, 0, 0, h, r, .85, T)
    cx, cy = -r * .45, r * .35; s.torno([(.34, h + r * .4), (.3, h + r * .85 + 1.8), (.46, h + r * .85 + 1.9), (.46, h + r * .85 + 2.2), (.3, h + r * .85 + 2.25)], MT['ladrillo'], 12, (cx, cy)); s.humo.append((cx, cy, h + r * .85 + 2.4))
    a = -.75; N = V3((math.cos(a), math.sin(a), 0)); engranaje(s, N * (r + .3) + Zz * (h * .5 + 1.5 if dos else 2.55), (-N.y, N.x, 0), N, .62)
    if ala:
        s.M = Matrix.Translation((r + 1.1, .9, 0)); q = 1.9; s.torno([(q - .05, 0), (q - .05, 2.1)], MT['mortero'], 24); s.anillo(q, 0, 2.1, MT['ladrillo'], .36, .17, .05)
        for a in (-1.4, -.6, .2): N = V3((math.cos(a), math.sin(a), 0)); ojo(s, N * (q + .03) + Zz * 1.25, (-N.y, N.x, 0), N, .34)
        cupula(s, 0, 0, 2.1, q, .8, T2, .34, .36); s.M = Matrix(); tubo(s, [(r * .75, -r * .75, h * .8), (r * .75 + .7, -r * .75 - .5, h * .8), (r + 1.6, -1.2, h * .8), (r + 1.6, -1.2, .1)], .1)
    s.barril(-r - .5, -.9); s.barril(-r - .7, -.1, .28, .7); s.cajon(-r - .2, -1.9, .6, 0, .4); return s
def taller_g(seed):      # nave larga de ladrillo con chimeneas altas y engranaje que gira
    s = Ed(seed); w, d, h = 12, 7.5, 4.3; X, Y = w / 2, d / 2; s.cubo(-X + .06, X - .06, -Y + .06, Y - .06, 0, h, MT['mortero'])
    for k, (o, U, N, l) in enumerate(_lados(X, Y)):
        H = [(l / 2 - 1.5, l / 2 + 1.5, 0, 3)] if k == 0 else []; s.bloques(o, U, N, l, 0, .9, MT['piedra'], .6, .3, .12, H); s.bloques(o, U, N, l, .9, h, MT['ladrillo'], .4, .18, .05, H)
        for q in range(int(l / 2.4) + 1): u = l * q / int(l / 2.4); s.caja(V3(o) + V3(U) * min(max(u, .25), l - .25) + V3(N) * .1 + Zz * h / 2, V3(U) * .25, V3(N) * .16, Zz * h / 2, MT['piedra']) if not (H and abs(u - l / 2) < 1.6) else None
        if k < 2:
            for u in ([1.25, 3.5, w - 3.5, w - 1.25] if k == 0 else [l * .19, l * .5, l * .81]): ojo(s, V3(o) + V3(U) * u + Zz * 2.4, U, N, .6, True)
    s.puerta((-X, -Y, 0), (1, 0, 0), (0, -1, 0), X, 2.6, 2.5, True, 0, 1)
    m = 7; Yy = Y + .5       # techo de bóveda en cobre
    for i in range(m):
        a, b = math.pi * i / m, math.pi * (i + 1) / m; p = lambda t: (-math.cos(t) * Yy, h - .1 + math.sin(t) * 2.9)
        A, B = p(a), p(b); (A, B) = (A, B) if A[1] <= B[1] else (B, A); s.faldon((-X - .5, A[0], A[1]), (X + .5, A[0], A[1]), (-X - .5, B[0], B[1]), (X + .5, B[0], B[1]), MT['teja'], .55, .6, .045, 0, MT['madera'])
    for q in (-1, 1): s.pol([(q * X, -math.cos(math.pi * i / 12) * Y, h - .1 + math.sin(math.pi * i / 12) * 2.7) for i in range(13)], [tuple(range(13))], MT['ladrillo'])
    for x in (-3.8, 0, 3.8): s.torno([(.62, h), (.5, h + 6), (.72, h + 6.1), (.72, h + 6.5), (.5, h + 6.6)], MT['ladrillo'], 14, (x, 1.9)); s.torno([(.6, h + 4), (.66, h + 4.1), (.6, h + 4.2)], MT['realce'], 14, (x, 1.9), tapa=False); s.humo.append((x, 1.9, h + 6.8))
    engranaje(s, (X + .55, .3, h + 1.0), (0, 1, 0), (1, 0, 0), 1.45, vivo=True); engranaje(s, (X + .6, -1.75, h - .1), (0, 1, 0), (1, 0, 0), .85, vivo=True)
    tubo(s, [(X + .4, -Y + 1, .1), (X + .4, -Y + 1, 3.4), (X + .4, Y - 1, 3.4), (X + .4, Y - 1, .1)], .16); s.lenia(X + 1.8, 0, 4, 2); s.cajon(-X - .8, -1, 1, 0, .2, True); s.barril(-X - .8, .6); return s
def reloj_g(seed):       # torre del reloj
    s = Ed(seed); r = 2.4; H = 12; s.cubo(-r + .06, r - .06, -r + .06, r - .06, 0, H, MT['mortero'])
    for k, (o, U, N, l) in enumerate(_lados(r, r)):
        A = [(r - .7, r + .7, 0, 2.6)] if k == 0 else []; s.bloques(o, U, N, l, 0, 1.6, MT['piedra'], .6, .32, .16, A); s.bloques(o, U, N, l, 1.6, H, MT['ladrillo'], .4, .18, .05, A)
        for q in (.15, l - .15): s.bloques(V3(o) + V3(U) * (q - .3) + V3(N) * .06, U, N, .6, 0, H, MT['piedra'], .5, .34, .07)
        for z in (5.4, H - .1): s.caja(V3(o) + V3(U) * r + V3(N) * .14 + Zz * z, V3(U) * (r + .38), V3(N) * .24, Zz * (.14 + k % 2 * .012), MT['realce'])
        if k < 2:
            c = V3(o) + V3(U) * r + V3(N) * .1; ojo(s, c + Zz * 3.9, U, N, .5, True); ojo(s, c + Zz * 6.7, U, N, .5, True); C = c + Zz * 9.7; W = V3(N).cross(V3(U)); n = 28
            s.pol([C + (V3(U) * math.cos(2 * math.pi * i / n) + W * math.sin(2 * math.pi * i / n)) * 1.55 + V3(N) * .1 for i in range(n)], [tuple(range(n))], MT['esfera'])
            for i in range(n): p = lambda a, q=1.62: C + (V3(U) * math.cos(a) + W * math.sin(a)) * q + V3(N) * .12; s.viga(p(2 * math.pi * i / n), p(2 * math.pi * (i + 1.05) / n), .25, MT['realce'], .24)
            for i in range(12): a = math.pi * i / 6; s.viga(p(a, 1.15), p(a, 1.42), .1, MT['hierro'], .05)
            s.viga(C + V3(N) * .2, C + V3(N) * .2 + (V3(U) * .3 + Zz * .95), .1, MT['hierro']); s.viga(C + V3(N) * .2, C + V3(N) * .2 + (V3(U) * -.75 + Zz * .2), .13, MT['hierro'])
    s.puerta((-r, -r, 0), (1, 0, 0), (0, -1, 0), r, 1.2, 2.1, True); cupula(s, 0, 0, H + .1, r * 1.2, .8, MT['teja2']); s.torno([(1.0, H + 2.3), (1.0, H + 4)], MT['realce'], 8); s.capucha([(1.4, H + 3.9), (.8, H + 4.7), (.3, H + 5.6), (.03, H + 7)], MT['teja'], .3, .34); s.banderin(0, 0, H + 6.8, 2.2, 'hierro', 1.2)
    engranaje(s, (r + .45, -.9, 6.9 - 1.7), (0, 1, 0), (1, 0, 0), .8, vivo=True); return s
def deposito_g(seed):     # tanque de agua sobre patas y caño
    s = Ed(seed); 
    for i in range(6): a = math.pi * i / 3; d = V3((math.cos(a), math.sin(a), 0)); s.palo(d * 1.9, d * 1.45 + Zz * 4, .13, .11, MT['madera']); e = V3((math.cos(a + math.pi / 3), math.sin(a + math.pi / 3), 0)); s.viga(d * 1.8 + Zz * .9, e * 1.55 + Zz * 3.2, .08, MT['madera'])
    s.torno([(1.9, 4), (1.9, 4.15)], MT['tabla'], 20, suave=False)
    for i in range(26): a = 2 * math.pi * i / 26; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * 1.7 + Zz * 5.4, d * .05, V3((-d.y, d.x, 0)) * .195, Zz * 1.3, MT['tabla'])
    for z in (4.5, 5.4, 6.3): s.torno([(1.76, z), (1.8, z + .06), (1.76, z + .12)], MT['realce'], 26, tapa=False)
    s.capucha([(2.1, 6.6), (1.2, 7.4), (.05, 8.1)], MT['teja'], .4, .42, base=MT['madera']); tubo(s, [(0, 0, 4), (0, 0, 1), (2.6, -1, 1), (2.6, -1, 0)], .14); return s

# ================= ENANOS
def casa_d(seed, w=8, d=7, dos=False, forja=False):
    s = Ed(seed); R = s.R; h = 2.5 + (2.2 if dos else 0); X, Y = w / 2, d / 2; s.cubo(-X + .1, X - .1, -Y + .1, Y - .1, 0, h, MT['mortero']); pu = w * R.choice([.35, .5, .65])
    for k, (o, U, N, l) in enumerate(_lados(X, Y)):
        H = []
        if k == 0: H.append((pu - .65, pu + .65, 0, 2.2))
        if k < 2:
            for u in (l * .16, l * .84) if k == 0 else (l * .3, l * .7):
                if all(abs(u - (a[0] + a[1]) / 2) > 1.3 for a in H): H.append((u - .4, u + .4, 1.05, 1.9))
            if dos: H += [(l * q - .38, l * q + .38, 3.25, 4.15) for q in (.25, .5, .75)]
        s.bloques(o, U, N, l, 0, h, MT['piedra'], .85, .42, .14, H); s.bloques(o, U, N, l, 0, .6, MT['piedra'], .9, .5, .35, H[:1] if k == 0 else [])
        for q in (.35, l - .35): s.bloques(V3(o) + V3(U) * (q - .45) + V3(N) * .1, U, N, .9, 0, h, MT['piedra'], .8, .5, .12)
        for a in H: s.puerta(o, U, N, (a[0] + a[1]) / 2, 1.15, 1.75, True, 0, 1) if a[2] == 0 else s.ventana(o, U, N, (a[0] + a[1]) / 2, a[2], .68, .8, luz=R.random() < .88)
        s.viga(V3(o) + V3(N) * .15 + Zz * h, V3(o) + V3(U) * l + V3(N) * .15 + Zz * h, .4, MT['madera'], .35)
    rh = d * .5; ov = .8
    for q in (-1, 1): s.faldon((-X - ov, q * (Y + ov), h - .55), (X + ov, q * (Y + ov), h - .55), (-X - ov, 0, h + rh), (X + ov, 0, h + rh), MT['teja'], .55, .62, .1, 0, MT['madera'])
    for q in (-1, 1):
        x = q * X; s.pol([(x, -Y, h), (x, Y, h), (x, 0, h + rh)], [(0, 1, 2)], MT['tabla']); N = V3((q, 0, 0))
        for e in (-1, 1): s.viga((x + q * (ov + .05), e * (Y + ov + .5), h - .9), (x + q * (ov + .05), -e * .7, h + rh + .75), .16, MT['madera'], .34)
        s.viga((x + q * .1, -Y * .55, h + rh * .42), (x + q * .1, Y * .55, h + rh * .42), .24, MT['madera']); s.viga((x + q * .1, 0, h), (x + q * .1, 0, h + rh), .24, MT['madera'])
    s.ventana((X, -Y, 0), (0, 1, 0), (1, 0, 0), Y + .75, h + rh * .15, .55, .6, luz=True); s.viga((-X - ov, 0, h + rh + .1), (X + ov, 0, h + rh + .1), .35, MT['madera'], .22); s.chimenea(X * R.choice([-.5, .5]), Y * .4, h, h + rh + 1.2, .55)
    if forja: s.M = Matrix.Translation((X + .4, 0, 0)); s.losas(0, 4.6, -3, 2.5); s.murete([(0, -3), (1.4, -3)]); s.murete([(3, -3), (4.6, -3), (4.6, 2.5)]); s.chimenea(1.3, 1.6, 0, 5.2, .85); s.cubo(.75, 1.85, .62, .8, .5, 1.5, MT['vidrio']); s.cubo(2.4, 3.2, -1.2, -.85, .55, .85, MT['hierro']); s.torno([(.34, 0), (.3, .55)], MT['tabla'], 10, (2.8, -1)); s.barril(3.9, 1.7); s.barril(3.9, .9); s.lenia(3.6, -2 + 1.3, 3, 1.2); s.M = Matrix()
    s.barril(-X - .7, -Y + 1); s.barril(-X - .7, -Y + 1.8); s.lenia(X * (.62 if pu < w / 2 else -.62), -Y - .75, 4, 1.1, math.pi / 2); return s
def salon_d(seed):       # gran salón con torres y brasero
    s = Ed(seed); w, d, h = 11, 11.5, 6; X, Y = w / 2, d / 2; s.cubo(-X + .1, X - .1, -Y + .1, Y - .1, 0, h, MT['mortero'])
    for k, (o, U, N, l) in enumerate(_lados(X, Y)):
        H = [(l / 2 - 1.7, l / 2 + 1.7, 0, 4.2)] if k == 0 else [(l * q - .5, l * q + .5, 2, 4.4) for q in (.2, .4, .6, .8)] if k == 1 else []
        s.bloques(o, U, N, l, 0, h, MT['piedra'], 1.05, .5, .16, H); s.bloques(o, U, N, l, 0, 1, MT['piedra'], 1.1, .5, .45, H[:1] if k == 0 else [])
        if k == 1:
            for a in H: s.ventana(o, U, N, (a[0] + a[1]) / 2, 2.1, .85, 1.8, True, luz=True)
            for q in (.1, .3, .5, .7, .9): s.bloques(V3(o) + V3(U) * (l * q - .5) + V3(N) * .35, U, N, 1, 0, h, MT['piedra'], .8, .5, .15); s.cubo(X, X + .4, -Y + l * q - .48, -Y + l * q + .48, 0, h, MT['mortero'])
    s.puerta((-X, -Y, 0), (1, 0, 0), (0, -1, 0), X, 3, 3, True, 0, 3); rh = 6
    for q in (-1, 1): s.faldon((q * (X + 1), -Y - 1.1, h - .9), (q * (X + 1), Y + .8, h - .9), (0, -Y - 1.1, h + rh), (0, Y + .8, h + rh), MT['teja'], .7, .75, .12, 0, MT['madera'])
    s.pol([(-X, -Y, h), (X, -Y, h), (0, -Y, h + rh)], [(0, 1, 2)], MT['tabla'])
    for q in (-1, 1): s.viga((q * (X + 1.5), -Y - 1.15 - q * .03, h - 1.35), (-q * 1.1, -Y - 1.15 - q * .03, h + rh + 1.1), .25, MT['madera'], .5)
    for q in (.2, .55): s.viga((-X * (1 - q), -Y - .15, h + rh * q), (X * (1 - q), -Y - .15, h + rh * q), .4, MT['madera'])
    s.viga((0, -Y - .2, h), (0, -Y - .2, h + rh), .4, MT['madera']); s.viga((0, -Y - 1.1, h + rh + .1), (0, Y + .8, h + rh + .1), .5, MT['madera'], .3)
    for q in (-1, 1): s.ventana((-X, -Y - .05, 0), (1, 0, 0), (0, -1, 0), X + q * 1.6, h + .5, .9, 1.1, True, luz=True)
    for q in (-1, 1):
        s.M = Matrix.Translation((q * (X - .2), -Y + .4, 0)); r = 2; H = 9; s.cubo(-r + .1, r - .1, -r + .1, r - .1, 0, H, MT['mortero'])
        for k, (o, U, N, l) in enumerate(_lados(r, r)):
            s.bloques(o, U, N, l, 0, H, MT['piedra'], .9, .45, .14); s.caja(V3(o) + V3(U) * r + V3(N) * .2 + Zz * H, V3(U) * (r - .15 if k % 2 else r + .55), V3(N) * .35, Zz * .25, MT['piedra'])
            for j in range(3): s.caja(V3(o) + V3(U) * (l * (j + .5) / 3) + V3(N) * .1 + Zz * (H + .75), V3(U) * .42, V3(N) * .4, Zz * .5, MT['piedra'])
            if k < 2: s.ventana(o, U, N, r, 6, .6, 1.2, True, luz=True); c = V3(o) + V3(U) * r + V3(N) * .24; s.pol([c + V3(U) * a + Zz * b for a, b in ((-.6, 5.4), (.6, 5.4), (.6, 3.2), (0, 2.6), (-.6, 3.2))], [(0, 4, 3, 2, 1)], MT['tela'])
        s.banderin(0, 0, H, 3.6, esc=1.3); s.M = Matrix()
        s.torno([(.5, 0), (.35, .4), (.3, 1), (.75, 1.5), (.8, 1.7)], MT['piedra'], 12, (q * 3.4, -Y - 3)); s.torno([(.6, 1.6), (.3, 2.1), (.03, 2.6)], MT['vidrio'], 10, (q * 3.4, -Y - 3)); s.humo.append((q * 3.4, -Y - 3, 2.7))
    s.chimenea(0, 3, h + 3, h + rh + 2.4, .8); return s
def torre_d(seed): return torre_h(seed, 2.7, 9.5)
