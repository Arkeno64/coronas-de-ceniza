# Ciudad entera del juego en miniatura, a escala real: toma el plano (saltmar.json, exportado de citySprite) y arma cada pieza en su lugar.
# uso: python mini.py <salida> [ancho px] [muestras] [vista=todo|puerto|mercado|campo ...]
import sys, json, time; sys.path[:0] = [__file__.rsplit('/', 1)[0]]
import base; base.EL = 38.3
from saltmar import *; import flora, numpy as np; from scipy import ndimage as nd
from scipy.spatial import cKDTree
import ciudad as cd; from ciudad import curva, dlin, ss
K = 2.8; PAL = (0.0, 12.5); LP = 44; AGUA = -1.5
VISTAS = dict(todo=(0, 24, 347), puerto=(14, -22, 105), casas=(66, 6, 84), oeste=(-62, -28, 84), campo=(20, 118, 95), palacio=(4, 14, 130), mercado=(28, -58, 84))
PL = json.load(open(AQUI + '/saltmar.json')); m2 = lambda x, y: (x * K, -y * K); MURO = [m2(*p) for p in PL['muro']]; R = random.Random(12); rng = np.random.default_rng(12)
def loc(a, b): w = S(a - PAL[0], b - PAL[1]); return w.x, w.y            # pantalla -> ejes del palacio
def glo(x, y): return S(*PAL) + V3((x, y, 0))
CANAL = [(-.5, -32), (-3, -48), (-7, -62), (-6.5, -75), (-3, -96), (6, -122), (2, -150), (-14, -185)]; LEJ = lambda p: (p[0] * (q := 1 + .12 * float(ss(45, 75, math.hypot(*p)))), p[1] * q)      # el plano creció al pasar a escala real: lo de lejos del palacio se corre con él
CANAL = [LEJ(p) for p in CANAL]; CC = curva(CANAL, 8)
def anchoc(b): return np.interp(-b, [78, 94, 118, 180], [5, 7, 11, 16])      # medio ancho del agua según la profundidad
def dpol(P, Q):       # distancia con signo a un polígono (negativa adentro)
    d = dlin(P, Q + [Q[0]]); x, y = P[..., 0], P[..., 1]; ins = np.zeros(x.shape, bool)
    for (x0, y0), (x1, y1) in zip(Q, Q[1:] + Q[:1]): ins ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-9) + x0)
    return np.where(ins, -d, d)
DARS = [(-20, -25), (-20, -39), (28, -39), (39, -28), (39, 24), (25, 24), (25, -25)]      # dársena en L, en ejes del palacio
def dagua(P):
    W = np.stack([(P[..., 0] - PAL[0]) * RT.x + (P[..., 1] - PAL[1]) * FW.x, (P[..., 0] - PAL[0]) * RT.y + (P[..., 1] - PAL[1]) * FW.y], -1); d1 = dpol(W, DARS); d2 = dlin(P, CC) - anchoc(P[..., 1]); d2 = np.where(P[..., 1] > -32, np.maximum(d2, P[..., 1] + 32), d2); return np.minimum(d1, d2), d1, d2, W
G3 = [m2(*p) for p in PL['puertas']]; c0 = np.mean(MURO, 0)
def adentro(k): return [tuple(c0 + (np.array(p) - c0) * k) for p in MURO]
an = [(-42, 22), (-41, -14), (-14, -41)]; AN = [(-66 + 0, 12), (-52, -12), (-24, -42), (-12, -53)]; ANd = [(5, -54), (28, -46), (62, -8), (64, 14), (46, 38)]
CALLES = [curva([LEJ(p) for p in c], 8) for c in (
    [tuple(np.array(G3[2]) / 1.12), (-72, 6), (-52, -2), (-40, -12)], [tuple(np.array(G3[1]) / 1.12), (-84, -18), (-62, -22), (-36, -26)], [tuple(np.array(G3[0]) / 1.12), (24, -72), (22, -56), (28, -36)],
    AN, ANd, [(-3, -53.5), (-12, -53)], [(-40, -12), (-60, 14), (-42, 38), (-16, 56), (20, 58), (46, 38)], [(46, 38), (60, 58), (72, 66)], [(62, -8), (88, -6), (98, 20), (84, 48), (60, 58), (30, 64)], [(24, -72), (52, -54), (76, -46), (88, -6)], [(-36, -26), (-58, -48), (-82, -52)], [(-58, -48), (-40, -62), (-18, -62)])]
CAM = [curva([m2(*p) for p in c], 2) for c in PL['caminos']]

def relajar(E):
    """E = [a, b, bb, fijo]; separa huellas alineadas a los ejes, las saca del agua, de las calles y las deja dentro del muro"""
    P = np.array([[S(e[0], e[1]).x, S(e[0], e[1]).y] for e in E]); P0 = P.copy(); H = np.array([[(e[2][1] - e[2][0]) / 2, (e[2][3] - e[2][2]) / 2] for e in E]); C = np.array([[(e[2][1] + e[2][0]) / 2, (e[2][3] + e[2][2]) / 2] for e in E]); P = P + C; P0 = P.copy(); den = np.array([e[3] for e in E])
    toW = lambda q: np.stack([(q[..., 0] + q[..., 1]) * RT.x, (q[..., 1] - q[..., 0]) * RT.x], -1)
    toS = lambda q: np.stack([(q[..., 0] - q[..., 1]) * RT.x, (q[..., 0] + q[..., 1]) * RT.x], -1)
    g = np.array([(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)])
    def campo(q): d = dagua(q)[0] - 3.2; 
    for it in range(420):
        f = np.zeros_like(P)
        for i in range(len(P)):
            d = P[i] - P; ov = H[i] + H + .7 - abs(d); ok = (ov > 0).all(1); ok[i] = False
            for j in np.where(ok)[0]: k = 0 if ov[j, 0] < ov[j, 1] else 1; f[i, k] += (ov[j, k] * .5 + .05) * (1 if d[j, k] >= 0 else -1)
        q = toW(P[:, None] + g[None] * H[:, None]); e = .6
        def emp(fn, lim):
            v = fn(q); i = v.argmin(1); r = np.arange(len(P)); p = q[r, i]; vm = v[r, i]; mal = vm < lim
            gx = (fn(p + [e, 0]) - fn(p - [e, 0])) / (2 * e); gy = (fn(p + [0, e]) - fn(p - [0, e])) / (2 * e); G = np.stack([gx, gy], -1); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-6; return toS(G * (lim - vm)[:, None] * .6) * mal[:, None]
        f += emp(lambda z: np.minimum(dagua(z)[0], dpol(dagua(z)[3], [(-28, -28), (28, -28), (28, 28), (-28, 28)])), 3.6) * (2.4 if it < 250 else 5)
        f += emp(lambda z: np.minimum.reduce([dlin(z, c) for c in CALLES]), 2.1) * .8
        f += np.where(den[:, None], emp(lambda z: -dpol(z, MURO), 5.5), emp(lambda z: np.minimum(dpol(z, MURO), np.minimum.reduce([dlin(z, c) for c in CAM])), 6.5))
        f += (P0 - P) * (.015 if it < 250 else .003); P += np.clip(f, -1.5, 1.5)
    ov = 0
    for i in range(len(P)): d = abs(P[i] - P); o = (H[i] + H - d).min(1); o[i] = -9; ov += (o > .3).sum()
    dg = dagua(toW(P[:, None] + g[None] * H[:, None]))[0].min(1); print('en el agua', int((dg < 0).sum()), 'solapes', ov // 2, 'corrimiento medio', round(float(np.linalg.norm(P - P0, axis=1).mean()), 1), 'max', round(float(np.linalg.norm(P - P0, axis=1).max()), 1)); return P - C

def campos(P):
    """mapa de parcelas: grupos de lotes de borde sinuoso, cada uno de tamaño y forma distintos"""
    idm = np.full(P.shape[:2], -1); borde = np.zeros(P.shape[:2]); info = []
    q = np.stack([P[..., 0] + 5 * np.sin(P[..., 1] * .07 + 1) + 3.2 * np.sin(P[..., 0] * .11 + P[..., 1] * .05), P[..., 1] + 5 * np.sin(P[..., 0] * .08) + 3 * np.sin(P[..., 1] * .13 + 2)], -1)
    CENT = [m2(*c) for c in PL['campos']] + [(-112, 88), (128, -98), (-128, -62), (100, 112), (-20, 118), (-150, 128), (150, 168), (60, 172), (-70, 168)]
    for ci, (a, b) in enumerate(CENT):
        n = R.randint(4, 6); r0 = R.uniform(30, 41); se = np.array([(a + r0 * .75 * math.sqrt(R.random()) * math.cos(t), b + r0 * .8 * math.sqrt(R.random()) * math.sin(t)) for t in [R.uniform(0, 6.3) for _ in range(n)]])
        th = np.arctan2(q[..., 1] - b, q[..., 0] - a); rr = r0 * (1 + .2 * np.sin(2 * th + ci) + .13 * np.sin(3 * th + ci * 2) + .07 * np.sin(5 * th)); d = np.hypot(q[..., 0] - a, (q[..., 1] - b) * 1.05); D = np.sort(np.stack([np.hypot(q[..., 0] - s[0], q[..., 1] - s[1]) for s in se], -1), -1); N = np.argmin(np.stack([np.hypot(q[..., 0] - s[0], q[..., 1] - s[1]) for s in se], -1), -1)
        dentro = (d < rr) & (idm < 0); idm = np.where(dentro, N + len(info), idm); borde = np.where(dentro, np.minimum((D[..., 1] - D[..., 0]) / 2, rr - d), borde); cul = R.sample(['trigo', 'trigo', 'trigo', 'cebada', 'cebada', 'arado', 'huerta', 'vid', 'rastrojo', 'olivo'], n)
        for k in range(n): info.append((cul[k], R.uniform(0, math.pi)))
    return idm, borde, info

def suelo(X, Y, Z, M1, M2):
    nx, ny = X.shape[1], X.shape[0]; V = np.stack([X, Y, Z], -1).reshape(-1, 3); I = np.arange(nx * ny).reshape(ny, nx); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
    a, b = (V[:, 0] + V[:, 1]) * RT.x, (V[:, 1] - V[:, 0]) * RT.x; ok = (abs(a) < 185) & (b > -165) & (b < 200); F = F[ok[F].all(1)]; us = np.unique(F); mp = np.zeros(len(V), int); mp[us] = np.arange(len(us)); V = V[us]; F = mp[F]
    me = bpy.data.meshes.new('suelo'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i4').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype='i4')); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    for n, M in (('m1', M1), ('m2', M2)): c = me.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', M.reshape(-1, 4)[us].astype('f4').ravel())
    m = bpy.data.materials.new('suelo'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; Q = N['Principled BSDF']; Q.inputs['Roughness'].default_value = .95; g = N.new('ShaderNodeNewGeometry')
    def tex(n, lado, rot=0, t=(1, 1, 1)):
        im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(n if '/' in n else TEX + n + '.webp', check_existing=True); p = N.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = (1 / lado,) * 3; p.inputs['Rotation'].default_value = (0, 0, rot); L.new(g.outputs['Position'], p.inputs[0]); L.new(p.outputs[0], im.inputs[0]); x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; L.new(im.outputs[0], x.inputs[0]); x.inputs[1].default_value = t; return x.outputs[0]
    def ruido(e, d=5): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = d; L.new(g.outputs['Position'], n.inputs['Vector']); return n.outputs[0]
    def paso(x, a, b): r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; L.new(x, r.inputs['Value']); return r.outputs[0]
    def mez(f, a, b): x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(f, x.inputs[0]); L.new(a, x.inputs[6]); L.new(b, x.inputs[7]); return x.outputs[2]
    def sumar(a, b, k): x = N.new('ShaderNodeMath'); x.operation = 'MULTIPLY_ADD'; L.new(b, x.inputs[0]); x.inputs[1].default_value = k; L.new(a, x.inputs[2]); return x.outputs[0]
    def sep(n): at = N.new('ShaderNodeAttribute'); at.attribute_name = n; c = N.new('ShaderNodeSeparateColor'); L.new(at.outputs[0], c.inputs[0]); return c.outputs
    A, B = sep('m1'), sep('m2'); n0, n1, n2, n3 = ruido(.035, 4), ruido(.13, 4), ruido(.9, 6), ruido(3.5, 6)
    c = mez(paso(n1, .38, .62), tex('00-pasto_verde', 7, 0, (.76, .92, .56)), tex('18-pasto_ramitas', 8, .6, (.84, .93, .56))); c = mez(paso(sumar(n2, n0, .8), 1.0, 1.25), c, tex('13-pasto_seco', 6, .3, (1.05, .95, .7))); tie = mez(paso(n1, .4, .6), tex('07-tierra_seca', 6, 0, (.95, .86, .72)), tex('20-tierra_grava', 5, .4, (.95, .88, .76)))
    bor = lambda m, a=.72, b=.98: paso(sumar(sumar(m, n2, .55), n3, .25), a, b)
    c = mez(bor(A[0]), c, tie); c = mez(paso(sumar(A[2], n2, .3), .5, .75), c, tex('12-barro_agrietado', 3, 0, (.62, .5, .4))); c = mez(paso(sumar(A[2], n2, .12), .9, 1.0), c, tex('12-barro_agrietado', 3, 0, (.36, .27, .2))); c = mez(paso(sumar(B[1], n2, .3), .5, .75), c, tex('14-arena', 5, 0, (1.0, .84, .5))); c = mez(paso(sumar(B[0], n2, .4), .5, .85), c, tex('14-arena', 6, .5, (.82, .74, .6)))
    c = mez(paso(sumar(A[1], n2, .5), .6, .82), c, tex(GEM + 'adoquines_gemini.webp', 3.2, .4, (1.02, .93, .8))); c = mez(paso(B[2], .45, .55), c, tex(GEM + 'losas_gemini.webp', 4.4, 0, (1.02, .95, .83)))
    v = N.new('ShaderNodeMapRange'); v.inputs['To Min'].default_value = .82; v.inputs['To Max'].default_value = 1.18; v.inputs['From Min'].default_value = .3; v.inputs['From Max'].default_value = .7; L.new(n2, v.inputs['Value']); x = N.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L.new(c, x.inputs[0]); L.new(v.outputs[0], x.inputs['Scale']); L.new(x.outputs[0], Q.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .14; h = N.new('ShaderNodeRGBToBW'); L.new(c, h.inputs[0]); L.new(sumar(h.outputs[0], n3, .5), b.inputs['Height']); L.new(b.outputs[0], Q.inputs['Normal']); aov(m); me.materials.append(m); return me

def nube(nombre, V, F, mats, mi=None):
    me = bpy.data.meshes.new(nombre); n = F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i4').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, n, dtype='i4')); [me.materials.append(m) for m in mats]
    if mi is not None: me.polygons.foreach_set('material_index', mi.astype('i4'))
    me.update(); return me
def briznas(P, h, a, incl=.25):     # P (n,3): tallos triangulares
    n = len(P); u = rng.uniform(0, 6.3, n); A = np.stack([np.cos(u), np.sin(u), 0 * u], 1) * a; H = h * rng.uniform(.65, 1.25, n)[:, None]; t = P + np.concatenate([rng.normal(0, incl, (n, 2)), np.ones((n, 1))], 1) * H; return np.stack([P - A, P + A, t], 1).reshape(-1, 3), np.arange(3 * n).reshape(-1, 3)
def matas(P, r, n, alto=1.0):      # hojas alrededor de cada punto
    m = len(P) * n; d = rng.normal(0, 1, (m, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = abs(d[:, 2]); C = np.repeat(P, n, 0) + d * r * rng.uniform(.5, 1.05, m)[:, None] * [1, 1, alto]; V, F = flora.hojas(3, C, d + [0, 0, .3], .13, None); return V, F

def main(sal, rx=1280, mu=16, vistas=('todo',)):
    t0 = time.time(); s = escena(mu); materiales_s(); MT['revoques'][:] = MT['revoques']; luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); os.makedirs(sal, exist_ok=True); T = lambda q: print(q, round(time.time() - t0, 1), flush=True)
    solo = None if 'todo' in vistas else [VISTAS[v] for v in vistas]
    def cerca(a, b, m=30): return solo is None or any(abs(a - v[0]) < v[2] / 2 + m and abs(b - v[1]) < v[2] * .47 + m + 25 for v in solo)
    def huella(me): v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); q = v[v[:, 2] < 2.6]; return q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max()
    # --- edificios
    it = [p for p in PL['piezas'] if p[0] not in ('arbol', 'centro')]; cache = {}; E = []; malla = []
    for i, (k, x, y, w) in enumerate(it):
        v = i % 4 if k in ('casa', 'casa2', 'colonos', 'casataller', 'esquina', 'comercio', 'huerto') else i % 2 if k.startswith(('choza', 'dos', 'mans')) else 0
        if (k, v) not in cache: me = edificio(k, 10 + v).fin(k + str(v)); cache[k, v] = (me, huella(me))
        me, bb = cache[k, v]; rot = 1 if R.random() < .35 and k not in ('mercado', 'plaza', 'molino') else 0; 
        if rot: bb = (-bb[3], -bb[2], bb[0], bb[1])
        a, b = m2(x, y); b += 3; de = dpol(np.array([[a, b]]), MURO)[0] < 0
        if -25 < a < 27 and 34 < b < 62: a += 9 if a > 1 else -9     # detrás de la gran cúpula: se corren a los lados para que se vean
        E.append((a, b, bb, bool(de))); malla.append((me, rot))
    T('mallas'); W = relajar(E); T('acomodados'); ocup = []
    for (me, rot), w, e in zip(malla, W, E):
        poner(s, me, (w[0], w[1], 0), math.pi / 2 * rot); ocup.append((w[0] + e[2][0], w[0] + e[2][1], w[1] + e[2][2], w[1] + e[2][3]))
    poner(s, palacio(LP).fin('palacio'), S(*PAL)); poner(s, faro().fin('faro'), glo(32, 30.5)); T('palacio')
    p = glo(32, 30.5); ocup.append((p.x - 7, p.x + 7, p.y - 7, p.y + 7))
    # --- muralla
    nM = len(MURO); area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(MURO, MURO[1:] + MURO[:1])); ANT = MURO if area > 0 else MURO[::-1]     # antihorario: afuera queda a la derecha
    puertas = [(g, False) for g in G3] + [(CC[int(np.argmin(dlin(np.array(CC), MURO + [MURO[0]])))], True)]; tm = [torre_m(i, 3.6, 14, i == 1).fin('torre%d' % i) for i in range(2)]; pm = {q: puerta_m(q).fin('puerta') for q in (False, True)}
    puesta = set()
    for i in range(nM):
        a = S(*ANT[i]); b = S(*ANT[(i + 1) % nM]); U = (b - a).normalized(); L = (b - a).length; cortes = []
        for (g, ag) in puertas:
            w = S(*g); t = (w - a).dot(U); d = (w - a - U * t).length
            if 0 <= t < L and d < 1.6:
                h = 8.2 if ag else 6.4; cortes.append((t - h, t + h)); (g in puesta) or poner(s, pm[ag], a + U * t, math.atan2(U.y, U.x)); puesta.add(g)
        x = 0
        for c, d in sorted(cortes) + [(L, L)]:
            if c - x > .5: poner(s, lienzo(a + U * x, a + U * c).fin('lienzo'), (0, 0, 0))
            x = d
        if not any((S(*g) - a).length < 9 for g, _ in puertas): poner(s, tm[1 if i % 4 == 0 else 0], a, R.uniform(0, 6))
        if L > 34 and not cortes: poner(s, tm[0], a + U * L / 2)
    T('muralla')
    # --- puerto
    mb = {}
    def bote(L, v, i): return mb.setdefault((L, v), None) or mb.__setitem__((L, v), _b(L, v)) or mb[L, v]
    def _b(L, v): e = Es(3); e.bote(0, 0, 0, L, 0, v); return e.fin('bote')
    mu1, mu2 = muelle(9, 3.4).fin('muelle'), muelle(17, 4.6).fin('muelleg'); gr = grua().fin('grua')
    for x in (-14, 4): poner(s, mu1, glo(x, -25) , math.pi)
    poner(s, mu2, glo(23.5, 0), -math.pi / 2); poner(s, mu1, glo(25, 14), -math.pi / 2); poner(s, gr, glo(-3, -27.4 + 1.2), 0); poner(s, gr, glo(42, -14), -math.pi / 2); poner(s, gr, glo(-18, -41.2), math.pi)
    for x, y, r_, L, v in ((-4.5, -30.5, 1.5, 10, 1), (11, -31.5, .1, 13, 2), (-18, -33, 1.4, 6, 0), (31.5, -9, 1.6, 12, 1), (30, 7.5, 1.5, 9, 1), (31, 18.5, 1.7, 6, 0), (35.5, 9, 1.4, 6, 0), (24, -33, .8, 9, 2)): poner(s, bote(L, v, 0), glo(x, y) + V3((0, 0, AGUA)), r_)
    for a, b, r_, L, v in ((-3, -100, 2.2, 13, 2), (4, -118, 2.4, 8, 1), (-7, -88, 2.4, 6, 0)): poner(s, bote(L, v, 0), S(a, b, AGUA), r_)
    e = Es(9)     # muros de los muelles y barandas de la dársena
    for (x0, y0), (x1, y1) in zip(DARS[1:5], DARS[2:6]): 
        a, b = glo(x0, y0), glo(x1, y1); U = (b - a).normalized(); N_ = V3((-U.y, U.x, 0)); L = (b - a).length; e.caja((a + b) / 2 + Z_ * -2.4 - N_ * .5, U * (L / 2 + .4), N_ * .55, Z_ * 2.4, MT['mamp']); e.caja((a + b) / 2 + Z_ * .16 - N_ * .5, U * (L / 2 + .5), N_ * .75, Z_ * .16, MT['piedra'])
        for i in range(int(L / 5)): q = a + U * (2.5 + i * 5) - N_ * .5; e.torno([(.2, .3), (.17, .8), (.27, .9), (.25, 1.05)], MT['hierro'], 10, (q.x, q.y))
    for q in (-1, 1):
        P = [S(*(np.array(p) + q * (anchoc(p[1]) + .45) * np.array([-d[1], d[0]]) / np.hypot(*d))) for p, d in ((CC[i], np.array(CC[min(i + 1, len(CC) - 1)]) - np.array(CC[max(i - 1, 0)])) for i in range(len(CC))) if -94 < p[1] < -33.5]
        for a, b in zip(P, P[1:]): U = (b - a).normalized(); N_ = V3((-U.y, U.x, 0)); L = (b - a).length; e.caja((a + b) / 2 + Z_ * -2.2, U * (L / 2 + .1), N_ * .45, Z_ * 2.25, MT['mamp']); e.caja((a + b) / 2 + Z_ * .2, U * (L / 2 + .12), N_ * .6, Z_ * .16, MT['piedra'])
    poner(s, e.fin('muelles'), (0, 0, 0)); e = Es(1); c = np.array(CC[int(np.argmin([abs(p[1] + 54) for p in CC]))]); e.M = Matrix.Translation(S(*c)) @ Matrix.Rotation(math.pi / 4, 4, 'Z'); n = 16     # puente de arco
    for i in range(n):
        f = lambda t: 2.1 * (1 - (2 * t - 1) ** 2); t, u = i / n, (i + 1) / n; x0, x1 = -9 + 18 * t, -9 + 18 * u; z0, z1 = f(t) + .1, f(u) + .1; k0, k1 = [(-3 if abs(x) > 5.4 else 1.9 * math.sqrt(max(0, 1 - (x / 5.4) ** 2)) - 1.2) for x in (x0, x1)]
        e.pol([(x0, -2, k0), (x1, -2, k1), (x1, 2, k1), (x0, 2, k0), (x0, -2, z0), (x1, -2, z1), (x1, 2, z1), (x0, 2, z0)], e.CJ, MT['piedra'])
        for y in (-2, 2): e.pol([(x0, y - .22, z0), (x1, y - .22, z1), (x1, y + .22, z1), (x0, y + .22, z0), (x0, y - .22, z0 + .95), (x1, y - .22, z1 + .95), (x1, y + .22, z1 + .95), (x0, y + .22, z0 + .95)], e.CJ, MT['sillar'])
    poner(s, e.fin('puente'), (0, 0, 0)); m = bpy.data.materials.new('agua'); m.use_nodes = True; N = m.node_tree.nodes; q = N['Principled BSDF']; q.inputs['Base Color'].default_value = lin('#1d5058'); q.inputs['Roughness'].default_value = .1; no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .9; no.inputs['Detail'].default_value = 5; bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .22; bu.inputs['Distance'].default_value = .15; m.node_tree.links.new(no.outputs[0], bu.inputs['Height']); m.node_tree.links.new(bu.outputs[0], q.inputs['Normal']); aov(m); g = Malla(); g.pol([S(-60, -190, AGUA), S(70, -190, AGUA), S(70, 60, AGUA), S(-60, 60, AGUA)], [(0, 1, 2, 3)], m); poner(s, g.fin('agua'), (0, 0, 0)); T('puerto')
    # --- suelo
    dd = .7; ax = np.arange(-300, 300, dd); X, Y = np.meshgrid(ax, ax); P = np.stack([(X + Y) * RT.x, (Y - X) * RT.x], -1); dw, d1, d2, WP = dagua(P); dm = dpol(P, MURO); cal = np.min([dlin(P, c) for c in CALLES], 0); cam = np.min([dlin(P, c) for c in CAM], 0); 
    patio = np.zeros_like(X); oc = np.zeros(X.shape, bool)
    for o in ocup:
        i0, i1, j0, j1 = [int((v + 300) / dd) for v in (o[2] - 6, o[3] + 6, o[0] - 6, o[1] + 6)]; q = np.s_[max(0, i0):i1, max(0, j0):j1]; d = np.hypot(np.maximum(np.maximum(o[0] - X[q], X[q] - o[1]), 0), np.maximum(np.maximum(o[2] - Y[q], Y[q] - o[3]), 0)); patio[q] = np.maximum(patio[q], .6 * (1 - ss(0, 3, d))); oc[q] |= d < .4
    idm, borde, info = campos(P); lib = (dm > 9) & (dw > 9) & (cam > 5.5) & (patio < .02)
    for (x, y, r_, k) in PL['corrales']: a, b = m2(x, y); lib &= np.hypot(P[..., 0] - a, P[..., 1] - b) > r_ * K + 3
    val = nd.binary_opening(lib & (idm >= 0), iterations=2); idm = np.where(val, idm, -1); borde = np.minimum(borde, nd.distance_transform_edt(val) * dd); cu = np.array([i[0] for i in info]); ang = np.array([i[1] for i in info]); C_ = np.where(idm >= 0, cu[np.maximum(idm, 0)], ''); th = ang[np.maximum(idm, 0)]; sur = X * np.cos(th) + Y * np.sin(th) + 1.2 * np.sin((X * np.sin(th) - Y * np.cos(th)) * .09)
    enc = (idm >= 0) & (borde > 1.2); Z = np.zeros_like(X) + np.where(dm > 14, .5 * np.sin(X * .035) * np.cos(Y * .04), 0) * ss(14, 40, dm) * ss(8, 25, np.minimum(dw, cam)); Z = np.where(enc & np.isin(C_, ['arado', 'huerta', 'vid']), Z + .3 * np.sin(sur * 2 * math.pi / 2.4), Z)
    rib = 1 - ss(0, 7, d2); fu = P[..., 1] < -94; Z = np.where(fu, np.where(d2 < 7, -4 + (4 + Z) * ss(-5, 6, d2), Z), np.where(dw < .35, -5, Z)); Z = np.where((abs(WP) < 24.6).all(-1), -.4, Z)
    muelleZ = (np.maximum(abs(WP[..., 0]), abs(WP[..., 1])) < 46) & (dw < 7) & (dm < 0); zero = np.zeros_like(X)
    M1 = np.stack([np.maximum.reduce([1 - ss(1.6, 4.2, cal), 1 - ss(2.2, 5, cam), patio, .42 * (1 - ss(-6, 3, dm)), 1 - ss(2, 6, abs(dm)), np.where((idm >= 0) & ~enc, .5, 0)]), 1 - ss(2.0, 3.0, cal), np.where(enc & np.isin(C_, ['arado', 'huerta', 'vid']), .84 - .16 * np.sin(sur * 2 * math.pi / 2.4), 0), zero + 1], -1); M2 = np.stack([np.where(fu, rib, 0), np.where(enc & np.isin(C_, ['trigo', 'rastrojo', 'cebada']), 1, 0), muelleZ * 1., zero + 1], -1); poner(s, suelo(X, Y, Z, M1, M2), (0, 0, 0)); T('suelo')
    def ix(x, y): return np.clip(((np.asarray(y) + 300) / dd).astype(int), 0, len(ax) - 1), np.clip(((np.asarray(x) + 300) / dd).astype(int), 0, len(ax) - 1)
    # --- cultivos
    me_ = material; ct = dict(trigo=me_('trigo', ['#c4a24c', '#d6b863', '#ad8a3c', '#e2ca80'], bump=0, suciedad=0, trans=.3), cebada=me_('cebada', ['#7f9a3a', '#93ad48', '#6c8730', '#a8b858'], bump=0, suciedad=0, trans=.3), rastrojo=me_('rastrojo', ['#cdae68', '#b8964f'], bump=0, suciedad=0))
    U = lambda n: rng.uniform(-260, 260, (n, 2)); den = {'trigo': 26, 'cebada': 26, 'rastrojo': 7}
    vis = lambda x, y: np.ones(len(x), bool) if solo is None else np.any([(abs((x + y) * RT.x - v[0]) < v[2] / 2 + 8) & (abs((y - x) * RT.x - v[1]) < v[2] * .47 + 10) for v in solo], 0)
    fina = 1 if solo is None else 2.2
    for c, D in den.items():
        q = enc & (C_ == c); I, J = np.where(q); 
        if not len(I): continue
        n = int(len(I) * dd * dd * D * fina); k = rng.integers(0, len(I), n); x = ax[J[k]] + rng.uniform(-dd / 2, dd / 2, n); y = ax[I[k]] + rng.uniform(-dd / 2, dd / 2, n); v = vis(x, y); x, y = x[v], y[v]; i, j = ix(x, y); f = sur[i, j]; t = th[i, j]; x += np.cos(t) * (np.round(f / .5) * .5 - f) * .7; y += np.sin(t) * (np.round(f / .5) * .5 - f) * .7
        if len(x): V, F = briznas(np.stack([x, y, Z[i, j] - .05], 1), {'trigo': 1.15, 'cebada': .85, 'rastrojo': .28}[c], .05 if fina == 1 else .034, .14); poner(s, nube(c, V, F, [ct[c]]), (0, 0, 0))
    def surcos(c, dx, dy): q = enc & (C_ == c) & (borde > 2); I, J = np.where(q); u = X * np.sin(th) - Y * np.cos(th); r = q & (abs((sur / dx + .25) % 1 - .5) < dd / dx * .55) & (abs((u / dy) % 1 - .5) < dd / dy * .55); I, J = np.where(r); I, J = I[::1], J[::1]; return np.stack([X[I, J] + rng.uniform(-.2, .2, len(I)), Y[I, J] + rng.uniform(-.2, .2, len(I)), Z[I, J]], 1)
    for c, dx, dy, r_, n, al, mt in (('huerta', 2.4, 1.0, .55, 46, .9, 'parra'), ('vid', 2.4, .9, .55, 75, 1.8, 'parra')):
        p = surcos(c, dx, dy); p = p[vis(p[:, 0], p[:, 1])]
        if len(p): V, F = matas(p + [0, 0, .1 if c == 'huerta' else .35], r_, n, al); poner(s, nube(c, V, F, [MT[mt]]), (0, 0, 0))
    ol = material('olivo', ['#6f7f58', '#83926a', '#5e6e4a', '#98a57e'], bump=0, suciedad=0, trans=.25, mascara=(0, 1, 0)); ols = [flora.frondoso(40 + i, 4.6, ol, MT['corteza'], 3200, .12, .44) for i in range(3)]; p = surcos('olivo', 6.5, 6); usado = []
    for q in p:
        if all((q[0] - u[0]) ** 2 + (q[1] - u[1]) ** 2 > 20 for u in usado): usado.append(q); poner(s, R.choice(ols), q, R.uniform(0, 6), R.uniform(.8, 1.1))
    hz = Es(2); hz.capucha([(1.5, 0), (1.45, .7), (.8, 1.7), (.05, 2.5)], MT['heno'], .16, .55, .12, base=MT['paja']); hz = hz.fin('parva'); I, J = np.where(enc & (C_ == 'rastrojo') & (borde > 3)); 
    for k in rng.integers(0, max(1, len(I)), 26) if len(I) else []: poner(s, hz, (ax[J[k]], ax[I[k]], Z[I[k], J[k]]), 0, R.uniform(.7, 1))
    # setos y piedras en los linderos
    hj = [['#4f6428', '#62782f', '#3f5522', '#7a8a3c'], ['#6e7a30', '#87903a', '#5a6a2a', '#a09a48']]; HM = [material('hoja%d' % i, c, bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0), variar=.2) for i, c in enumerate(hj)]; ab = [flora.arbusto(i, R.uniform(.6, 1), HM[i % 2]) for i in range(5)]; ro = [flora.roca(i, R.uniform(.3, .7), MT['mamp']) for i in range(4)]
    I, J = np.where((idm >= 0) & (borde < .9)); k = rng.permutation(len(I))[:int(len(I) * .2)]
    for i, j in zip(I[k], J[k]): 
        if cerca(P[i, j, 0], P[i, j, 1], 5) and (math.sin(X[i, j] * .1) + math.cos(Y[i, j] * .12) > -.5): poner(s, R.choice(ab if R.random() < .72 else ro), (X[i, j], Y[i, j], Z[i, j]), R.uniform(0, 6), R.uniform(.7, 1.3))
    T('cultivos')
    # --- corrales
    for (x, y, r_, k) in PL['corrales']:
        a, b = m2(x, y); r_ *= K; e = Es(7); n = 18; e.cerca([(r_ * (1 + .07 * math.sin(3 * t)) * math.cos(t), r_ * .85 * (1 + .06 * math.cos(2 * t)) * math.sin(t)) for t in [2 * math.pi * i / n for i in range(n + 1)]], 1.25); e.torno([(1, 0), (1.1, .6), (.8, 1.3), (.05, 1.7)], MT['heno'], 14, (2, 2)); e.cajon(-3, 2, 1.4, 0, .4); poner(s, e.fin('corral'), S(a, b)); l0, c0_ = MT['lana'], MT['cara']
        if k != 'oveja': MT['lana'] = material('pelo_' + k, ['#6b4326', '#7d5230', '#54331d'] if k == 'caballo' else ['#8a5a3a', '#d8cbb6', '#5a3a28'], bump=.1, suciedad=0); MT['cara'] = MT['lana']
        e = Es(3); e.oveja(0, 0, 0, k != 'caballo'); an_ = e.fin(k); MT['lana'], MT['cara'] = l0, c0_
        for i in range(11 if k == 'oveja' else 6): q = r_ * .72 * math.sqrt(R.random()); t = R.uniform(0, 6.3); w = S(a, b); poner(s, an_, (w.x + q * math.cos(t), w.y + q * .8 * math.sin(t), 0), R.uniform(0, 6.3), 1 if k == 'oveja' else (1.75, 1.35, 1.9))
    # --- árboles
    fr = [flora.frondoso(i * 7 + j, R.uniform(8, 11), HM[j], MT['corteza']) for j in (0, 1) for i in range(3)]; pi = [flora.pino(i, R.uniform(9, 12), material('aguja', ['#2f4a2c', '#3a5834', '#274026', '#48663c'], bump=0, suciedad=0, trans=.15, mascara=(0, 1, 0)), MT['corteza']) for i in range(3)]; ci = []
    for i in range(3): e = Es(i); e.ciprescito(0, 0, 7 + i); ci.append(e.fin('cipres'))
    pu = []
    def planta(a, b, L_, sep, k=1, marg=1.2):
        w = S(a, b); i, j = ix(w.x, w.y); i, j = int(i), int(j)
        if dw[i, j] < marg + .8 or patio[i, j] > .52 or cam[i, j] < 5 or cal[i, j] < 2.8 or abs(dm[i, j]) < 6 or idm[i, j] >= 0 or (abs(WP[i, j]) < 29).all() or any((a - q[0]) ** 2 + (b - q[1]) ** 2 < sep * sep for q in pu) or any(math.hypot(a - x * K, b + y * K) < r_ * K + 2.5 for x, y, r_, _ in PL['corrales']): return False
        pu.append((a, b)); 
        if cerca(a, b, 14): poner(s, R.choice(L_), (w.x, w.y, Z[i, j]), R.uniform(0, 6.3), k * R.uniform(.8, 1.15))
        return True
    for k, x, y, w in PL['piezas']:
        if k != 'arbol': continue
        a, b = m2(x, y)
        if abs(a) > 182 or b < -140 or b > 190: continue
        de = dpol(np.array([[a, b]]), MURO)[0] < 0; planta(a, b, fr[:3] if de else fr, 3, w / 4.2)
        if not de: [planta(a + R.gauss(0, 9), b + R.gauss(0, 9), pi if R.random() < .3 else fr, 4.2) for _ in range(4)]
    for i in range(1400): a, b = R.uniform(-107, 110), R.uniform(-88, 88); dpol(np.array([[a, b]]), MURO)[0] < -7 and len(pu) < 900 and planta(a, b, R.choice([ci, ols, ols, fr[:3], fr[3:]]), 5.2, .72)
    T('arboles %d' % len(pu))
    tr = []      # cosas de todos los días entre las casas
    for i in range(8):
        e = Es(60 + i); q = i % 4
        if q == 0: e.lenia(0, 0, 4, 1.7); e.barril(1.4, .2); e.barril(1.5, 1)
        if q == 1: [e.cajon(j % 2 * .8, j // 2 * .8, .7, 0, .1 * j, j % 2 == 0) for j in range(4)]; e.saco(1.7, .3); e.saco(1.8, .9)
        if q == 2:
            for x in (-1.8, 1.8): e.palo((x, 0, 0), (x, 0, 2), .06, .05, MT['madera'])
            e.viga((-1.8, 0, 1.95), (1.8, 0, 1.9), .025, MT['arpillera']); [e.cubo(-1.6 + j * .68, -1.1 + j * .68, -.015, .015, .95 + .1 * (j % 3), 1.93, MT[('lona', 'tela2', 'lona', 'tela', 'lona')[(j + i) % 5]]) for j in range(5)]
        if q == 3: e.pergola(-1.4, 1.4, -1.1, 1.1, 2.3, 'parra' if i > 4 else 'rosa')
        tr.append(e.fin('trasto'))
    hu = []
    for _ in range(2600):
        a, b = R.uniform(-107, 110), R.uniform(-88, 88); w = S(a, b); i, j = map(int, ix(w.x, w.y))
        if dm[i, j] > -7 or patio[i, j] < .12 or patio[i, j] > .5 or cal[i, j] < 2.8 or dw[i, j] < 2 or M2[i, j, 2] > .5 or (abs(WP[i, j]) < 29).all() or not cerca(a, b, 3) or any((a - q[0]) ** 2 + (b - q[1]) ** 2 < 14 for q in hu + pu): continue
        hu.append((a, b)); poner(s, R.choice(tr), w, R.choice([0, 1, 2, 3]) * math.pi / 2)
    n = 260000 if solo is None else 420000; q = U(n); x, y = q[:, 0], q[:, 1]; v = vis(x, y); x, y = x[v], y[v]; i, j = ix(x, y); ok = (idm[i, j] < 0) & (dw[i, j] > .8) & (M1[i, j, 0] + rng.uniform(-.25, .25, len(x)) < .36) & (M2[i, j, 2] < .5) & (np.sin(x * .3) * np.cos(y * .27) + np.sin(x * .07 + 1) > -.5) & ~oc[i, j] & ~(abs(WP[i, j]) < 29).all(-1); x, y, i, j = x[ok], y[ok], i[ok], j[ok]; gp = material('pasto', ['#5c6b2c', '#76803a', '#8f9048', '#a39a52'], bump=0, suciedad=0, trans=.3); rr = 6 if solo is None else 9; x = np.repeat(x, rr) + rng.normal(0, .3, len(x) * rr); y = np.repeat(y, rr) + rng.normal(0, .3, len(y) * rr); V, F = briznas(np.stack([x, y, np.repeat(Z[i, j], rr) - .03], 1), .34, .035, .4); poner(s, nube('pasto', V, F, [gp]), (0, 0, 0))
    for _ in range(1500):
        a, b = R.uniform(-175, 175), R.uniform(-125, 185); w = S(a, b); i, j = map(int, ix(w.x, w.y))
        if not cerca(a, b, 3) or idm[i, j] >= 0 or dw[i, j] < 1.5 or M1[i, j, 0] > .45 or oc[i, j] or M2[i, j, 2] > .5 or (abs(WP[i, j]) < 30).all(): continue
        poner(s, R.choice(ab if R.random() < .75 else ro), (w.x, w.y, Z[i, j]), R.uniform(0, 6), R.uniform(.6, 1.1))
    T('verde'); PL['piezas'] = [p for p in PL['piezas'] if p[0] in ('arbol', 'centro')] + [[p[0], (w[0] + w[1]) * RT.x / K, -(w[1] - w[0]) * RT.x / K, p[3]] for p, w in zip(it, W)]
    gente(s, cal, cam, dw, dm, oc, M2, P, Z, X, Y, idm, C_, enc, cerca); T('gente')
    vl = s.view_layers[0]; s.view_settings.exposure = .5; s.render.image_settings.file_format = 'PNG'
    for v in vistas:
        a, b, w = VISTAS[v]; camara(s, a, b, w, rx, round(rx * 9 / 16)); s.render.filepath = f'{sal}/{v}.png'; bpy.ops.render.render(write_still=True); T(v)

GDIR = os.environ.get('GENTE', AQUI + '/gente-saltmar'); ALTO = [1.76, 1.68, 1.9, 2.15, 1.7, 1.35, 1.6, 1.7, 1.85, 1.75, 1.9, 1.7, 1.68, 1.78, 2.05, 1.95, 1.9, 1.15, 0, 0, 1.76, 1.68, 1.8, 1.85, 1.78, 1.85, 1.68, 1.7, 1.3, 1.85, 1.75, 1.5, 1.75, 2.0, 2.1, 2.1, 3.3]
def gente(s, cal, cam, dw, dm, oc, M2, P, Z, X, Y, idm, C_, enc, cerca):
    """láminas de Gemini paradas en su lugar, a estatura real, con sombra propia"""
    from PIL import Image; figs = []; e = math.radians(base.EL)
    for i, h in enumerate(ALTO):
        f = f'{GDIR}/{i:02d}.png'
        if not h or not os.path.exists(f): continue
        w_, h_ = Image.open(f).size; m = bpy.data.materials.new('p%d' % i); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; q = N['Principled BSDF']; q.inputs['Roughness'].default_value = 1; q.inputs['Specular IOR Level'].default_value = 0; im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f); k = N.new('ShaderNodeVectorMath'); k.operation = 'SCALE'; k.inputs['Scale'].default_value = 1.9; L.new(im.outputs[0], k.inputs[0]); L.new(k.outputs[0], q.inputs['Base Color']); L.new(im.outputs[1], q.inputs['Alpha']); nr = N.new('ShaderNodeCombineXYZ'); d = S(SOL.x, SOL.y, SOL.z).normalized(); [setattr(nr.inputs[j], 'default_value', d[j]) for j in range(3)]; L.new(nr.outputs[0], q.inputs['Normal']); aov(m)
        H = h * (math.cos(e) + .12); W = H * w_ / h_; up = FW * math.sin(e) + Z_ * math.cos(e); sg = Z_ * 1.0; me = []
        for A, B, hh in ((RT, up, H), ((S(SOL.x, SOL.y).cross(Z_)).normalized(), Z_, h)):
            x = bpy.data.meshes.new('f%d' % i); o = -B * hh * .035; x.from_pydata([-A * W / 2 + o, A * W / 2 + o, A * W / 2 + o + B * hh, -A * W / 2 + o + B * hh], [], [(0, 1, 2, 3)]); uv = x.uv_layers.new(); [setattr(uv.data[j], 'uv', c) for j, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; x.materials.append(m); me.append(x)
        figs.append((i, me))
    if not figs: return
    D = dict(figs); n = 0; pu = []
    def pone(i, a, b, z=None):
        nonlocal n
        if i not in D or not cerca(a, b, 2) or any((a - q[0]) ** 2 + (b - q[1]) ** 2 < .8 for q in pu): return
        w = S(a, b); I, J = int((w.y + 300) / .7), int((w.x + 300) / .7)
        if z is None and (dw[I, J] < .9 or oc[I, J]): return
        w.z = (Z[I, J] if z is None else z) + .02; o = poner(s, D[i][0], w); o.visible_shadow = False; o = poner(s, D[i][1], w); o.visible_camera = False; o.visible_diffuse = o.visible_glossy = False; pu.append((a, b)); n += 1
    g = random.Random(5)
    for a, b, car, bes in ((-116, -8, 36, 33), (-150, 4, 34, 32), (-140, -34, 35, 32), (-104, -33, None, 30), (27, -112, 35, 32), (30, -135, 34, 32), (27, -93, None, 31), (-68, -24, 34, 32), (30, -58, 35, 32), (58, -52, None, 30), (-52, -30, None, 31), (70, 6, 34, 32), (-30, 52, None, 33), (20, -47, None, 30)):      # carretas y animales de carga con su arriero
        c = min((q for c_ in CALLES + CAM for q in c_), key=lambda q: math.hypot(q[0] - a, q[1] - b)); a, b = c
        if car: pone(car, a, b, 0.0); pone(bes, a + (3.3 if car == 36 else 2.7), b - (3.2 if car == 36 else 2.6), 0.0)
        else: pone(bes, a, b, 0.0)
        pone(23 if car == 36 or not car else 25, a + (.4 if car else 1.5), b - (3.6 if car else 1.6), 0.0)
    pie = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 17] + [20, 21, 22, 23, 24, 25, 26, 27, 28, 29] * 2
    for c in CALLES:
        L = len(c)
        for _ in range(int(L * .75)): p = c[g.randrange(L)]; pone(g.choice(pie), p[0] + g.uniform(-2, 2), p[1] + g.uniform(-2, 2))
    for c in CAM:
        for _ in range(9): p = c[g.randrange(len(c))]; pone(g.choice([0, 2, 4, 10, 15, 16]), p[0] + g.uniform(-1.5, 1.5), p[1] + g.uniform(-1.5, 1.5))
    for _ in range(90):      # muelles
        x, y = g.choice([(g.uniform(-24, 30), g.uniform(-45, -40)), (g.uniform(40.5, 45), g.uniform(-28, 22)), (g.uniform(-24, 24), g.uniform(-24.6, -23.2) - .2), (g.uniform(23.2, 24.6), g.uniform(-24, 24))]); w = glo(x, y); a, b = iS(w); pone(g.choice([0, 1, 2, 6, 8, 10, 11, 13, 7]), a, b, .1 if max(abs(x), abs(y)) < 26 else None)
    for k, x, y, w in PL['piezas']:
        if k in ('mercado', 'plaza', 'gremio', 'posada'): a, b = m2(x, y); [pone(g.choice([1, 3, 4, 5, 9, 12, 13, 17, 21, 23, 24, 26, 28]), a + g.gauss(0, 5), b + g.gauss(0, 4) + 1, .06 if k in ('mercado', 'plaza') else None) for _ in range(40 if k == 'mercado' else 10)]
    for (a, b) in G3: [pone(14, a + d, b - 7 if b < -50 else b + d * .4 - 1) for d in ((-4.6, 4.6) if b < -50 else (-6,))]
    I, J = np.where(enc & np.isin(C_, ['trigo', 'huerta', 'rastrojo', 'vid'])); 
    for k in rng.integers(0, len(I), 60): a, b = P[I[k], J[k]]; pone(g.choice([15, 16, 15, 1]), a, b)
    print('personas', n)
if __name__ == '__main__': main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1280, int(sys.argv[3]) if len(sys.argv) > 3 else 16, sys.argv[4:] or ('todo',))
