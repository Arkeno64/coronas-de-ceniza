# Mueve las figuras de las láminas de Gemini: corta cada una en piezas (muslo, pierna, pie, brazo...), las gira por las articulaciones y arma la hoja de cuadros.
# uso: python gente.py <carpeta con pk pb pa pc pj ya recortadas> <salida sin extensión>    (las carpetas salen de recorta.py)
import sys, json, math, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
EN, SAL = sys.argv[1:3]; PPM = 48; NF = 12; V = lambda *a: np.array(a, 'f8'); SE, CE = math.sin(math.radians(38.3)), math.cos(math.radians(38.3))
def abrir(f, pad): return np.pad(np.asarray(Image.open(f)).astype('f4'), ((pad, pad), (pad, pad), (0, 0)))
def dist(P, A, B): d = B - A; k = np.clip(((P - A) @ d) / max(d @ d, 1e-6), 0, 1); return np.linalg.norm(P - A - k[..., None] * d, axis=-1), k
def pieza(I, m, extra):      # recorta m y pinta "extra" con el color propio más cercano
    l, n = nd.label(nd.binary_dilation(m & (I[..., 3] > 8), iterations=2))
    if n > 1: z = np.bincount(l.ravel()); z[0] = 0; m = m & (z > z.max() * .2)[l]
    a = I[..., 3] * m; ok = a > 170
    if not ok.any(): return None
    q = nd.binary_erosion(ok, iterations=5) & (I[..., :3].sum(-1) > 90); base = I; ok = q if q.sum() > 60 else ok      # sin el contorno negro
    i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); o = np.where((I[..., 3:] * m[..., None] > 60), I, I[i[0], i[1]]); o[..., 3] = np.maximum(a, np.clip(extra, 0, 1) * 255); y, x = np.where(o[..., 3] > 2); s = (max(y.min() - 2, 0), y.max() + 3, max(x.min() - 2, 0), x.max() + 3); return o[s[0]:s[1], s[2]:s[3]], V(s[2], s[0])
def pegar(T, pz, A):      # A: matriz 2x3 que lleva la figura original a la nueva pose; compone con el alfa ya multiplicado
    if pz is None: return
    im, o = pz; M = np.vstack([A, [0, 0, 1]]); c = [(M @ V(x + o[0], y + o[1], 1))[:2] for x in (0, im.shape[1]) for y in (0, im.shape[0])]; lo = np.floor(np.min(c, 0)).astype(int); hi = np.ceil(np.max(c, 0)).astype(int); H, W = T.shape[:2]; lo = np.maximum(lo, 0); hi = np.minimum(hi, [W, H]); w, h = hi - lo
    if w < 1 or h < 1: return
    N = np.linalg.inv(M) @ np.array([[1, 0, lo[0]], [0, 1, lo[1]], [0, 0, 1.]]); N[:2, 2] -= o; p = im.copy(); p[..., :3] *= p[..., 3:] / 255; q = np.dstack([np.asarray(Image.fromarray(p[..., k]).transform((w, h), Image.AFFINE, tuple(N[:2].ravel()), Image.BILINEAR)) for k in range(4)]); s = T[lo[1]:hi[1], lo[0]:hi[0]]; s *= 1 - q[..., 3:] / 255; s += q
def hueso(a0, b0, a1, b1):      # afín que lleva el hueso a0-b0 a a1-b1: gira y estira a lo largo
    d0, d1 = b0 - a0, b1 - a1; l0, l1 = np.hypot(*d0), np.hypot(*d1); u0, u1 = d0 / l0, d1 / l1; n0, n1 = V(-u0[1], u0[0]), V(-u1[1], u1[0]); R = np.outer(u1, u0) * l1 / l0 + np.outer(n1, n0); return np.hstack([R, (a1 - R @ a0)[:, None]])
def rodilla(H, A, l1, l2, lado):
    d = A - H; D = np.hypot(*d); k = max(1, D / (l1 + l2) * 1.002); l1 *= k; l2 *= k; x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); y = math.sqrt(max(l1 * l1 - x * x, 0)); u = d / D; n = V(-u[1], u[0]); n = n if n[0] * lado > 0 else -n; return H + u * x + n * y
class Miembro:      # tres huesos: j = 4 puntos, r = radios en los 3 primeros
    def __init__(s, I, P, j, r, m, tapa=True):
        s.j = j = [V(*q) for q in j]; s.p = []
        for k in range(3):
            a, b = j[k], j[k + 1]; d, t = dist(P, a, b); ra, rb = r[k], r[min(k + 1, 2)]; g = lambda q, w: np.clip(w - np.linalg.norm(P - q, axis=-1) + .5, 0, 1)
            def corte(q, n): return (P - q) @ n
            n1 = (b - a) / np.linalg.norm(b - a); n0 = n1 if k == 0 else (n1 + (a - j[k - 1]) / np.linalg.norm(a - j[k - 1])); n2 = n1 if k == 2 else n1 + (j[k + 2] - b) / np.linalg.norm(j[k + 2] - b); z = np.ones(P.shape[:2], bool) if k == 0 else corte(a, n0) > 0; z = z & ((corte(b, n2) <= 0) if k < 2 else True); disc = (np.linalg.norm(P - a, axis=-1) < ra) & (k > 0) | (np.linalg.norm(P - b, axis=-1) < rb) & (k < 2)
            ex = np.clip((ra + (rb - ra) * t) - d + .5, 0, 1) * (z | disc) if tapa and k < 2 else 0 * d; mm = m & (z | disc); q = pieza(I, mm, ex) if (mm & (I[..., 3] > 170)).sum() > 260 * r[1] / 27 or not tapa else pieza(np.dstack([I[..., :3], np.where(m, I[..., 3], 0)]), m, ex); s.p.append(q)
        s.l = [np.linalg.norm(j[k + 1] - j[k]) for k in range(3)]
    def pintar(s, T, q):
        for k in (2, 1, 0): pegar(T, s.p[k], hueso(s.j[k], s.j[k + 1], q[k], q[k + 1]))
def giro(p, c, g): g = math.radians(g); r = p - c; return c + V(r[0] * math.cos(g) - r[1] * math.sin(g), r[0] * math.sin(g) + r[1] * math.cos(g))
def ciclo(f):      # posición a lo largo del paso (+.5 adelante, -.5 atrás), altura y cabeceo del pie
    f %= 1
    if f < .56: return .5 - f / .56, 0, 0
    u = (f - .56) / .44; return -.5 + (u * u * (3 - 2 * u)), math.sin(math.pi * u), math.sin(math.pi * min(1, u * 1.5)) * (1 - u)
HF = [(378, 378), (506, 532), (345, 345), (432, 406), (425, 440), (382, 382), (508, 540), (402, 402), (348, 348), (438, 438)]      # dobladillo en x=90 y x=190
HB = [(342, 342), (468, 482), (306, 308), (408, 420), (392, 392), (347, 347), (480, 486), (356, 362), (300, 300), (384, 386)]
FALDA = {(1, 0): [(50, 470), (90, 512), (112, 530), (150, 536), (190, 538), (232, 502)], (6, 0): [(45, 472), (62, 504), (110, 524), (180, 547), (232, 512)], (1, 1): [(20, 446), (60, 470), (100, 485), (140, 483), (182, 448)], (6, 1): [(20, 450), (60, 474), (100, 491), (150, 484), (192, 444)]}
def persona(n, atras):
    pad = 60; I = abrir(f"{EN}/{'pb' if atras else 'pk'}/{n:02d}.png", pad); h = I.shape[0] - 2 * pad; e = h / (566 if atras else 636); Y, X = np.indices(I.shape[:2]).astype('f4'); P = np.stack([X, Y], -1); q = lambda *l: [V(*p) * e + pad for p in l]; al = I[..., 3] > 0
    if atras: CE_, LE = q((112, 335), (98, 438), (68, 525), (108, 550)), q((138, 335), (148, 425), (148, 478), (195, 482)); BC, BL = q((168, 135), (196, 215), (232, 285), (241, 325)), q((52, 135), (26, 212), (19, 285), (18, 328)); D = V(112, -62) * e; lin = q((150, 100), (158, 260)), q((62, 100), (50, 260))
    else: CE_, LE = q((160, 360), (172, 470), (192, 582), (240, 616)), q((138, 360), (120, 445), (70, 520), (118, 560)); BC, BL = q((76, 150), (46, 235), (26, 318), (20, 372)), q((222, 150), (256, 218), (298, 288), (314, 330)); D = V(123, 62) * e; lin = q((92, 130), (88, 260)), q((222, 130), (218, 260))
    hy = (HB if atras else HF)[n]; esc = 1 if n == 8 or h > 0 else 1; dob = pad + (np.interp(X - pad, *zip(*FALDA[n, atras])) if (n, atras) in FALDA else hy[0] + (hy[1] - hy[0]) * (X - pad - 90) / 100); bajo = Y > dob
    D = D * .62 if n in (1, 6) else D; Dr = D
    r1, r2 = (36 * e, 31 * e, 19 * e), (32 * e, 27 * e, 18 * e); f = lambda j, r: np.min([dist(P, j[k], j[k + 1])[0] - (r[k] + r[min(k + 1, 2)]) / 2 for k in range(3)], 0); d1, d2 = f(CE_, r1), f(LE, r2); cerca = bajo & al & (d1 <= d2); lejos = bajo & al & ~cerca
    xb = lambda l: l[0][0] + (Y - l[0][1]) / (l[1][1] - l[0][1]) * (l[1][0] - l[0][0]); capa = n == 3
    s = 1 if atras else -1; mc = al & ((X - xb(lin[0])) * s > 0) & (Y > BC[0][1] - 45 * e) & (f(BC, (36 * e, 27 * e, 24 * e)) < 12 * e) & ~cerca & ~lejos; ml = al & ((X - xb(lin[1])) * s < 0) & (Y > BL[0][1] - 45 * e) & (f(BL, (32 * e, 26 * e, 24 * e)) < 12 * e) & ~cerca & ~lejos
    if capa and atras: ml = ml & (X < 0)
    if capa and not atras: mc = mc & ((Y > pad + 190 * e)) & (f(BC, (30 * e, 24 * e, 24 * e)) < 4 * e); ml = ml & (Y > pad + 185 * e)
    fino = n in (1, 6); rr = lambda r: (r[0] * .7, 17 * e, 13 * e) if fino else r
    pc, pl = Miembro(I, P, CE_, rr(r1), cerca), Miembro(I, P, LE, rr(r2), lejos); bc, bl = Miembro(I, P, BC, (30 * e, 20 * e, 14 * e), mc, False), Miembro(I, P, BL, (26 * e, 20 * e, 14 * e), ml, False) if ml.any() else None
    hom = (np.linalg.norm(P - BC[0], axis=-1) < 34 * e) | (np.linalg.norm(P - BL[0], axis=-1) < 30 * e); cu = pieza(I, ~(cerca | lejos) & ~((mc | ml) & ~hom), 0 * X); R = []
    for i in range(NF):
        T = np.zeros(I.shape, 'f4'); F = i / NF; sube = -abs(math.sin(2 * math.pi * F)) * 7 * e
        for m, g, a0 in ((pl, F + .5, -.5 if not atras else .5), (pc, F, .5 if not atras else -.5)):
            k, z, pi = ciclo(g); H = m.j[0] + V(0, sube); A = m.j[2] + D * (k - a0) - V(0, z * 34 * e); ab = lambda j: (np.linalg.norm(j[1] - j[0]), np.linalg.norm(j[2] - j[1])); u, w = ab(CE_), ab(LE); t = k + .5 if not atras else .5 - k; la = [w[x] + (u[x] - w[x]) * t for x in (0, 1)]; K = rodilla(H, A, *la, 1); pie = m.j[3] - m.j[2]; m.pintar(T, [H, K, A, A + giro(pie, V(0, 0), pi * 38 * (1 if not atras else 1))])
        def brazo(m, g, amp):      # g=0 pose de la lámina, 1 la contraria
            if m is None: return
            a = amp * g; S = m.j[0] + V(0, sube); E = S + giro(m.j[1] - m.j[0], V(0, 0), a); W = E + giro(m.j[2] - m.j[1], V(0, 0), a * 1.25); return S, E, W, W + giro(m.j[3] - m.j[2], V(0, 0), a * 1.25)
        g = (1 - math.cos(2 * math.pi * F)) / 2; c = np.eye(3)[:2]; c[1, 2] = sube
        if bl: bl.pintar(T, brazo(bl, g, 30 if not atras else -22))
        if fino: base = pad + h * .92; c[0, 1] = math.sin(2 * math.pi * F) * .025; c[0, 2] = -c[0, 1] * (pad + h * .42)
        pegar(T, cu, c); bc.pintar(T, brazo(bc, g, -24 if not atras else 30)); R.append(T)
    an = (CE_[2] + LE[2]) / 2 + V(10, 22) * e; ppm = (636 if not atras else 566) / 1.6; return R, an, ppm, 2 * np.hypot(D[0], D[1] / SE) / ppm / 1.12
ANI = dict(mula=(0, [[(60, 215), (38, 270), (38, 315), (50, 333)], [(135, 215), (150, 285), (165, 315), (172, 333)], [(262, 250), (255, 330), (255, 385), (265, 418)], [(330, 240), (350, 305), (320, 355), (312, 378)]], [[(140, 345), (120, 420), (145, 480), (160, 508)], [(60, 340), (45, 410), (32, 470), (38, 508)], [(340, 305), (362, 350), (340, 400), (325, 430)], [(255, 325), (255, 380), (255, 425), (262, 440)]], 280),
    burro=(1, [[(45, 195), (28, 270), (32, 310), (38, 330)], [(125, 238), (135, 285), (150, 315), (160, 333)], [(245, 250), (248, 330), (248, 385), (258, 415)], [(315, 245), (335, 300), (305, 350), (298, 375)]], [[(130, 335), (118, 415), (140, 480), (155, 508)], [(50, 330), (30, 410), (25, 470), (30, 505)], [(312, 325), (338, 360), (325, 400), (312, 425)], [(235, 335), (232, 380), (240, 415), (248, 435)]], 310),
    buey=(2, [[(75, 215), (55, 270), (55, 315), (65, 335)], [(170, 235), (180, 285), (190, 310), (200, 335)], [(300, 285), (300, 345), (300, 400), (315, 435)], [(390, 290), (400, 330), (375, 375), (365, 400)]], [[(180, 355), (165, 420), (185, 480), (210, 515)], [(80, 335), (65, 410), (60, 480), (70, 510)], [(400, 315), (425, 360), (405, 395), (395, 425)], [(325, 338), (320, 380), (328, 405), (340, 420)]], 290),
    caballo=(3, [[(75, 190), (50, 240), (50, 305), (55, 332)], [(165, 205), (170, 270), (190, 315), (200, 340)], [(290, 255), (288, 330), (290, 385), (300, 428)], [(375, 245), (405, 300), (380, 360), (368, 390)]], [[(185, 355), (160, 430), (175, 500), (198, 545)], [(75, 365), (55, 430), (50, 500), (60, 540)], [(390, 315), (420, 360), (410, 420), (385, 455)], [(305, 340), (298, 390), (295, 440), (305, 465)]], 285))      # patas: trasera cercana, trasera lejana, delantera cercana, delantera lejana
FASE = (0, .5, .25, .75); DONDE = ((-.5, .4, -.1, .1), (.4, -.5, .1, -.1))
def animal(k, atras):
    i, jf, jb, ppm = ANI[k]; J = jb if atras else jf; pad = 50; I = abrir(f"{EN}/{'pc' if atras else 'pa'}/{i:02d}.png", pad); Y, X = np.indices(I.shape[:2]).astype('f4'); P = np.stack([X, Y], -1); al = I[..., 3] > 0; J = [[V(*p) + pad for p in j] for j in J]; D = V(104, -58 if atras else 58); r = (27, 17, 12); gd = [np.min([dist(P, j[q], j[q + 1])[0] - ((27, 17, 12, 14)[q] + (27, 17, 12, 14)[q + 1]) / 2 for q in range(3)], 0) for j in J]; ce = np.argmin(gd, 0); Ms = []; todo = np.zeros(al.shape, bool)
    for q, j in enumerate(J):
        n = V(0, 1); m = al & (ce == q) & (gd[q] < 11) & (Y > j[0][1]); todo |= m & (Y > j[0][1] + 8); Ms.append(Miembro(I, P, j, r, m, True))
    cu = pieza(I, ~todo, 0 * X); R = []; largo = [np.linalg.norm(j[1] - j[0]) for j in J]
    for f in range(NF):
        T = np.zeros(I.shape, 'f4'); F = f / NF; sube = math.sin(4 * math.pi * F) * 2.5; c = np.eye(3)[:2]; c[1, 2] = sube
        def pata(q):
            m = Ms[q]; k, z, pi = ciclo(F + FASE[q]); alza = 34 if q == (2 if atras else 3) else 0; A = m.j[2] + D * (k - DONDE[atras][q]) + V(0, alza) - V(0, z * 30); H = m.j[0] + V(0, sube) + D * k * .12; K = rodilla(H, A, m.l[0], m.l[1], 1 if q > 1 else -1); m.pintar(T, [H, K, A, A + giro(m.j[3] - m.j[2], V(0, 0), pi * 45)])
        for q in (1, 3): pata(q)
        pegar(T, cu, c)
        for q in (0, 2): pata(q)
        R.append(T)
    an = np.mean([j[3] - D * o for j, o in zip(J, DONDE[atras])], 0) + V(0, 12 + 8); return R, an, ppm, np.hypot(D[0], D[1] / SE) / ppm / .56
CAR = dict(barriles=(4, 165, .6, [(100, 284)], [(293, 282)]), verduras=(5, 165, .6, [(120, 271)], [(285, 277)]), toldo=(6, 150, .5, [(85, 382), (245, 472)], [(398, 357), (228, 440)]))
def rueda(esc, g, esp):
    I = np.asarray(Image.open(f'{EN}/pa/07.png')).astype('f4'); C = V(112, 164); M = np.array([[108, 0], [58, -145.]]); a = math.radians(g); R = M @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]) @ np.linalg.inv(M); Y, X = np.indices(I.shape[:2]); q = np.linalg.norm((np.stack([X, Y], -1) - C) @ np.linalg.inv(M).T, axis=-1); gi = I.copy(); T = np.zeros(I.shape, 'f4'); fijo = np.clip((q - .8) * 40, 0, 1) + np.clip((.27 - q) * 40, 0, 1); b = I.copy(); b[..., 3] *= fijo; gi[..., 3] *= np.clip((.85 - q) * 40, 0, 1); pegar(T, (gi, V(0, 0)), np.hstack([R, (C - R @ C)[:, None]])); pegar(T, (b, V(0, 0)), np.eye(3)[:2])
    if esp: T = T[:, ::-1]; C = V(T.shape[1] - C[0], C[1])
    T = T.copy(); T[..., :3] = np.where(T[..., 3:] > 0, T[..., :3] * 255 / np.maximum(T[..., 3:], 1), 0); return T, C
def carro(k, atras):
    i, ppm, rad, ef, eb = CAR[k]; pad = 70; I = abrir(f"{EN}/{'pc' if atras else 'pa'}/{i:02d}.png", pad); ej = [V(*p) + pad for p in (eb if atras else ef)]; e = rad * ppm * CE / 145; an = 1.42 * ppm; L = V(-an * .707, -an * .707 * SE) if atras else V(an * .707, -an * .707 * SE); R = []; cu = (I, V(0, 0)); n = 6
    for f in range(n):
        T = np.zeros(I.shape, 'f4'); W, C = rueda(e, f * 30 / n, atras); os_ = W.copy(); os_[..., :3] *= .55
        for p in ej: pegar(T, (os_, V(0, 0)), np.array([[e, 0, 0], [0, e, 0.]]) + np.hstack([np.zeros((2, 2)), (p + L - C * e)[:, None]]))
        pegar(T, cu, np.eye(3)[:2])
        for p in ej: pegar(T, (W, V(0, 0)), np.array([[e, 0, 0], [0, e, 0.]]) + np.hstack([np.zeros((2, 2)), (p - C * e)[:, None]]))
        R.append(T)
    return R, np.mean(ej, 0) + L / 2 + V(0, rad * ppm * CE), ppm, rad * math.radians(30)
def achicar(R, an, ppm):      # todos los cuadros con el mismo recorte, en pasos exactos
    k = PPM / ppm; al = np.max([r[..., 3] for r in R], 0) > 8; y, x = np.where(al); x0, x1, y0, y1 = x.min(), x.max() + 1, y.min(), y.max() + 1; w, h = math.ceil((x1 - x0) * k) + 2, math.ceil((y1 - y0) * k) + 2; o = []
    for r in R: b = (x0 - 1 / k, y0 - 1 / k, x0 + (w - 1) / k, y0 + (h - 1) / k); q = np.dstack([np.asarray(Image.fromarray(r[..., c]).transform((w * 3, h * 3), Image.EXTENT, b, Image.BILINEAR).resize((w, h), Image.BOX)) for c in range(4)]); a = q[..., 3:]; q[..., :3] = np.where(a > 1, q[..., :3] * 255 / np.maximum(a, 1), 0); o.append(np.clip(q + .5, 0, 255).astype('u1'))
    return o, [(an[0] - x0) * k + 1, (an[1] - y0) * k + 1]
if __name__ == '__main__':
    N = ['pescador', 'criada', 'changarin', 'viajero', 'mercader', 'labriego', 'aldeana', 'viejo', 'chico', 'guardia']; S = {}; solo = sys.argv[3:]
    for a in (0, 1):
        for n, k in enumerate(N): S[f'{k}.{a}'] = lambda n=n, a=a: persona(n, a)
        for k in ANI: S[f'{k}.{a}'] = lambda k=k, a=a: animal(k, a)
        for k in CAR: S[f'{k}.{a}'] = lambda k=k, a=a: carro(k, a)
    if solo: S = {k: v for k, v in S.items() if any(k.startswith(q) for q in solo)}
    from concurrent.futures import ProcessPoolExecutor
    import multiprocessing as mp
    def uno(k): R, an, ppm, paso = S[k](); f, o = achicar(R, an, ppm); return k, f, o, float(paso)
    globals()['uno'] = uno
    with mp.get_context('fork').Pool(3) as p: L = p.map(uno, list(S), 1)
    if not solo:
        import os
        for f in sorted(os.listdir(EN + '/pj')):
            if f[0] == '_' : continue
            I = np.asarray(Image.open(f'{EN}/pj/{f}')).astype('f4'); I = I.copy(); I[..., :3] *= I[..., 3:] / 255; f_, o = achicar([I], V(I.shape[1] / 2, I.shape[0] - 14), PJ_PPM := 200); L.append(('o' + f[:2].lstrip('0').rjust(1, '0'), f_, o, 0))
    W = 2048; x = y = fi = 0; J = {}; C = []
    for k, f, o, paso in sorted(L, key=lambda t: -t[1][0].shape[0]):
        h, w = f[0].shape[:2]; J[k] = dict(w=w, h=h, ax=round(o[0], 1), ay=round(o[1], 1), paso=round(paso, 3), f=[])
        for q in f:
            if x + w > W: x = 0; y += fi; fi = 0
            C.append((q, x, y)); J[k]['f'].append([x, y]); x += w + 2; fi = max(fi, h + 2)
    H = math.ceil((y + fi) / 8) * 8; T = np.zeros((H, W, 4), 'u1')
    for q, x, y in C: T[y:y + q.shape[0], x:x + q.shape[1]] = q
    Image.fromarray(T).save(SAL + '.webp', quality=84, method=4, alpha_quality=90); json.dump(dict(w=W, h=H, ppm=PPM, p=J), open(SAL + '.json', 'w'), separators=(',', ':')); print(H, len(C))
