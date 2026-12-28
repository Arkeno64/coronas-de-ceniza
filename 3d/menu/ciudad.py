# Arma una ciudad y la renderiza: color, datos por píxel (altura, follaje, ventanas) y un JSON con caminos, humo, banderas y ruedas.
# uso: python ciudad.py <raza> <carpeta> [ancho px] [muestras]
import sys; sys.path[:0] = [__file__.rsplit('/', 1)[0], __file__.rsplit('/', 1)[0] + '/../unidades']
from pueblos import *; import flora, json, numpy as np, time
ANCHO = 84.0; CAM = (0, 0); SE = math.sin(math.radians(EL)); CE = math.cos(math.radians(EL))
CIUDAD = {
 'humanos': dict(sem=11, fijos=[('iglesia_h', '(3)', 3, 22), ('molino_h', '(1)', 34, 17), ('torre_h', '(2)', -9, -14), ('trigal', '(1)', 36, -8), ('trigal', '(2,9,7,.7)', 24, 34), ('corral', '(1)', -12, 13), ('corral', '(5,6)', -26, 22), ('forja_h', '(3)', 26, 14.5), ('mercado', '(1)', 3.5, -9), ('mercado', '(4,("tela2","tela","tela2"))', 17, 7.5)],
   casas=['casa_h(1)', 'casa_h(2,8,6.5,True,"teja","frente")', 'casa_h(3,8.5,6.5,True,"teja","alero",True)', 'casa_h(7,7,6.5,True,"teja","alero",False,True)', 'casa_h(5,7,6,False,"paja")', 'casa_h(9,7.5,6,True,"teja2")', 'casa_h(14,6.5,6,True,"teja","frente")', 'casa_h(21,7,6,False,"paja","frente")'], n=26, arb=(150, 60), rio=True),
 'elfos': dict(sem=5, fijos=[('templo_e', '(1)', 6, 21), ('torre_e', '(1)', 28, 25), ('casa_arbol', '(1)', -13, 11), ('casa_arbol', '(4)', 35, 1), ('pergola', '(1)', 3, -9), ('pergola', '(2)', 19, 8), ('mercado', '(1)', 24, -4), ('torre_e', '(3)', -26, 26)],
   casas=['casa_e(1)', 'casa_e(2,2.7,True)', 'casa_e(3,2.8,False,False)', 'casa_e(6,3.1)', 'casa_e(8,2.6,True,False)'], n=17, arb=(210, 0), rio=True),
 'gnomos': dict(sem=8, fijos=[('taller_g', '(1)', 6, 21), ('reloj_g', '(1)', 22, 13), ('taller_g', '(2)', 35, 27), ('deposito_g', '(1)', -10, 9), ('deposito_g', '(2)', 33, 3), ('mercado', '(1)', 3, -9), ('trigal', '(3,9,7,.3)', 34, -10), ('corral', '(2,5)', -13, -16)],
   casas=['casa_g(1)', 'casa_g(2,2.7,True,False)', 'casa_g(3,2.4,False,False)', 'casa_g(5,3.1)', 'casa_g(6,2.6,True)', 'casa_g(9,2.5,False,False)'], n=30, arb=(150, 20), rio=False),
 'enanos': dict(sem=4, fijos=[('salon_d', '(1)', 8, 21), ('torre_d', '(1)', -9, -13), ('torre_d', '(2)', 34, 14), ('casa_d', '(3,8,7,False,True)', 23, 11), ('mercado', '(1)', 3, -9), ('corral', '(3,6)', -14, 11)],
   casas=['casa_d(1)', 'casa_d(2,8,7,True)', 'casa_d(5,7,6.5)', 'casa_d(7,8.5,7,True)', 'casa_d(8,8,7,False,True)', 'casa_d(12,7,6.5)'], n=24, arb=(20, 190), rio=True)}
CALLES = [[(-62, -15), (-26, -8), (-5, -4), (10, 0), (28, 5), (62, 15)], [(25, -60), (17, -29), (12, -12), (10, 0), (-1, 9), (-13, 25), (-24, 60)], [(-26, -8), (-31, 8), (-13, 25), (14, 35), (31, 22), (28, 5)], [(-26, -8), (-22, -28), (-32, -60)], [(17, -29), (38, -22), (62, -20)][:2] + [(44, -6), (28, 5)]]
RIO = [(66, -20), (46, -31), (24, -33), (6, -44), (-10, -66)]
def dseg(p, a, b): a = np.array(a, float); b = np.array(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - (a + t[..., None] * d), axis=-1)
def curva(P, n=10):     # Catmull-Rom
    Q = [P[0]] + P + [P[-1]]; o = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = map(lambda q: np.array(q, float), Q[i - 1:i + 3])
        for k in range(n): t = k / n; o.append(tuple(.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)))
    return o + [P[-1]]
def dlin(p, P): return np.min([dseg(p, a, b) for a, b in zip(P, P[1:])], axis=0)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def suelo(raza, V, F, M):      # M: por vértice (camino, plaza, huerta, brillo)
    me = bpy.data.meshes.new('suelo'); me.from_pydata(V, [], F); a = me.color_attributes.new('masc', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', M.astype('f4').ravel()); me.polygons.foreach_set('use_smooth', [True] * len(F))
    m = bpy.data.materials.new('suelo'); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = .95; g = N.new('ShaderNodeNewGeometry')
    def tex(n, lado, rot=0):
        im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(n if '/' in n else TEX + n + '.webp'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / lado,) * 3; mp.inputs['Rotation'].default_value = (0, 0, rot); L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], im.inputs[0]); return im.outputs[0]
    def ruido(e, d=5): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = d; L.new(g.outputs['Position'], n.inputs['Vector']); return n.outputs[0]
    def paso(x, a, b, inv=False): r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; L.new(x, r.inputs['Value']); return r.outputs[0]
    def mez(f, a, b):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (tuple, float)): x.inputs[i].default_value = v
            else: L.new(v, x.inputs[i])
        return x.outputs[2]
    def tinte(c, k): x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; L.new(c, x.inputs[0]); x.inputs[1].default_value = k; return x.outputs[0]
    def sumar(a, b, k): x = N.new('ShaderNodeMath'); x.operation = 'MULTIPLY_ADD'; L.new(b, x.inputs[0]); x.inputs[1].default_value = k; L.new(a, x.inputs[2]); return x.outputs[0]
    C = N.new('ShaderNodeSeparateColor'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'masc'; L.new(at.outputs[0], C.inputs[0]); n1, n2, n3 = ruido(.13, 4), ruido(.9, 6), ruido(3.5, 6)
    gem = AQUI + '/../mapa/tex-src/gemini/'
    if raza == 'enanos':
        c = mez(paso(n1, .4, .65), (.72, .78, .88, 1.0), (.84, .88, .95, 1.0)); cam = mez(paso(n2, .38, .6), (.60, .62, .68, 1.0), mez(paso(n3, .35, .7), tinte(tex('19-tierra', 6), (.75, .68, .64)), (.50, .50, .54, 1.0)))
    else:
        T = {'humanos': ((.85, .92, .62), (1, .95, .72)), 'elfos': ((.62, .9, .58), (.85, 1, .66)), 'gnomos': ((1.0, .82, .5), (1.05, .85, .52))}[raza]
        c = mez(paso(n1, .38, .62), tinte(tex('00-pasto_verde', 7), T[0]), tinte(tex('18-pasto_ramitas', 8, .6), T[1])); c = mez(paso(n2, .55, .75), c, tinte(tex('13-pasto_seco', 6, .3), T[1])); cam = mez(paso(n1, .4, .6), tinte(tex('07-tierra_seca', 6), (.95, .86, .72)), tinte(tex('20-tierra_grava', 5, .4), (.95, .88, .76)))
    f = paso(sumar(sumar(C.outputs[0], n2, .55), n3, .25), .72, .98); c = mez(f, c, cam)
    emp = tex(gem + ('losas_gemini' if raza == 'elfos' else 'adoquines_gemini') + '.webp', 4.2 if raza == 'elfos' else 3.2, .4); emp = tinte(emp, {'elfos': (1.05, 1.02, .95), 'enanos': (.8, .82, .88)}.get(raza, (.85, .8, .72))); c = mez(paso(sumar(C.outputs[1], n2, .5), .6, .82), c, emp)
    hue = tinte(tex('12-barro_agrietado', 3), (.6, .5, .42)); c = mez(paso(sumar(C.outputs[2], n2, .3), .5, .75), c, hue)
    v = N.new('ShaderNodeMapRange'); v.inputs['To Min'].default_value = .82; v.inputs['To Max'].default_value = 1.18; v.inputs['From Min'].default_value = .3; v.inputs['From Max'].default_value = .7; L.new(n2, v.inputs['Value']); x = N.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L.new(c, x.inputs[0]); L.new(v.outputs[0], x.inputs['Scale']); L.new(x.outputs[0], P.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .14; h = N.new('ShaderNodeRGBToBW'); L.new(c, h.inputs[0]); L.new(sumar(h.outputs[0], n3, .5), b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal']); aov(m); me.materials.append(m); return me

def main(raza, sal, rx=2560, mu=64):
    t0 = time.time(); D = CIUDAD[raza]; s = escena(mu); materiales(raza); luz(s, *((4.4, (1, .86, .70), (.55, .68, .95), .7) if raza == 'enanos' else (5.6, (1, .83, .62), (.56, .66, .86), .75))); R = random.Random(D['sem']); os.makedirs(sal, exist_ok=True)
    G = globals(); calles = [curva(P) for P in CALLES]; rio = curva(RIO) if D['rio'] else None; ocup = []; J = dict(humo=[], banderas=[], ruedas=[], rutas=[], raza=raza, bandera=MT['bandera'])
    def UV(p): a, b = iS(p); return [round((a - CAM[0]) / ANCHO + .5, 5), round(((b - CAM[1]) * SE + p[2] * CE) / ANCHO, 5), round(b, 2)]     # x en anchos; y hacia arriba desde el centro; b = fondo
    def listo(e): 
        me = e.fin('ed'); v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); q = v[v[:, 2] < 2.6]; return me, e, (q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max()), v[:, 2].max()
    def ajuste(bb, rot): x0, x1, y0, y1 = bb; return bb if rot == 0 else (-y1, -y0, x0, x1)
    def entra(a, b, bb, m=1.0, calle=2.2, alto=0):
        w = S(a, b); r = (w.x + bb[0] - m, w.x + bb[1] + m, w.y + bb[2] - m, w.y + bb[3] + m)
        if any(r[0] < o[1] and r[1] > o[0] and r[2] < o[3] and r[3] > o[2] for o in ocup): return None
        pts = np.array([iS((x, y)) for x in np.linspace(r[0] + m, r[1] - m, 6) for y in np.linspace(r[2] + m, r[3] - m, 6)])
        if min(dlin(pts, c).min() for c in calles) < calle: return None
        if rio and dlin(pts, rio).min() < 5.5: return None
        if (((pts[:, 0] - 10) / 11) ** 2 + (pts[:, 1] / 8) ** 2).min() < 1: return None
        return r
    def coloca(X, a, b, rot):
        me, e, bb, h = X; w = S(a, b); ang = math.pi / 2 * rot; poner(s, me, w, ang); q = Matrix.Translation(w) @ Matrix.Rotation(ang, 4, 'Z'); B = ajuste(bb, rot); ocup.append((w.x + B[0], w.x + B[1], w.y + B[2], w.y + B[3]))
        for p in e.humo: J['humo'].append(UV(q @ V3(p)))
        for p in e.mastil: J['banderas'].append(UV(q @ V3(p[:3])) + [p[3]])
        for r in e.rueda:
            if len(r) == 4 and not isinstance(r[0], tuple): c, U, W, rr = V3(r[:3]), V3((1, 0, 0)), V3((0, .08, 1)).normalized(), r[3]; k = 'aspas'
            else: c, U, W, rr = V3(r[0]), V3(r[1]), V3(r[2]), r[3]; k = 'engranaje'
            o = q @ c; u = UV(q @ (c + U * rr)); v = UV(q @ (c + W * rr)); o2 = UV(o); J['ruedas'].append(dict(k=k, o=o2, u=[round(u[i] - o2[i], 5) for i in (0, 1)], v=[round(v[i] - o2[i], 5) for i in (0, 1)]))
    for n, args, a, b in D['fijos']:
        X = listo(eval(n + args)); ok = False
        for i in range(900):        # el lugar pedido o el libre más cercano
            q = i ** .5 * .55; aa, bb_ = a + q * math.cos(i * 2.4), b + q * math.sin(i * 2.4)
            if entra(aa, bb_, X[2], .6, 1.9): coloca(X, aa, bb_, 0); ok = True; break
        if not ok: print('sin lugar', n)
    print('fijos', round(time.time() - t0, 1)); C = [listo(eval(c)) for c in D['casas']]; n = 0
    for i in range(5000):
        if n >= D['n']: break
        a, b = R.uniform(-46, 46), R.uniform(-46, 54); dc = min(dlin(np.array([[a, b]]), c)[0] for c in calles)
        if dc > 10.5: continue
        if abs(a - 9) < 13 and -19 < b < 0: continue
        X = C[R.randrange(len(C))]; rot = R.choice([0, 0, 1])
        if entra(a, b, ajuste(X[2], rot), 1.3, 2.3): coloca(X, a, b, rot); n += 1
    print('casas', n, round(time.time() - t0, 1))
    if raza != 'elfos': e = Ed(3); e.pozo(0, 0); poner(s, e.fin('pozo'), S(10.5, 3.2)); ocup.append((*[S(10.5, 3.2).x + k for k in (-1.3, 1.3)], *[S(10.5, 3.2).y + k for k in (-1.3, 1.3)]))
    # suelo
    x0, x1, y0, y1, dd = -50, 50, -62, 66, .4; nx, ny = int((x1 - x0) / dd) + 1, int((y1 - y0) / dd) + 1; A, B = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); P = np.stack([A, B], -1); rng = np.random.default_rng(D['sem'])
    cam = np.max([1 - ss(1.2, 3.6, dlin(P, c)) for c in calles], 0); W = np.stack([A * RT.x + B * FW.x, A * RT.y + B * FW.y], -1); patio = np.zeros_like(A)
    for o in ocup: d = np.hypot(np.maximum(np.maximum(o[0] - W[..., 0], W[..., 0] - o[1]), 0), np.maximum(np.maximum(o[2] - W[..., 1], W[..., 1] - o[3]), 0)); patio = np.maximum(patio, {'elfos': .3, 'enanos': .42}.get(raza, .62) * (1 - ss(0, 2.6, d)))
    pl = np.sqrt(((A - 10) / 10.5) ** 2 + (B / 7.6) ** 2); plaza = 1 - ss(.8, 1.05, pl); Z = np.zeros_like(A); hu = np.zeros_like(A)
    if raza in ('gnomos', 'elfos'): plaza = np.maximum(plaza, np.max([1 - ss(1.2, 2.3, dlin(P, c)) for c in calles[:2]], 0))
    if rio: dr = dlin(P, rio); Z = -1.7 * (1 - ss(2.6, 4.6, dr)); hu = np.maximum(hu, .75 * (1 - ss(4.2, 5.4, dr)))
    M = np.stack([np.maximum(cam, patio), plaza, hu, np.ones_like(A)], -1).reshape(-1, 4); V = np.stack([W[..., 0], W[..., 1], Z], -1).reshape(-1, 3).tolist(); I = np.arange(nx * ny).reshape(ny, nx); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4).tolist(); poner(s, suelo(raza, V, F, M), (0, 0, 0))
    occ = np.maximum(cam, np.maximum(plaza, patio * 1.2))
    def tapado(a, b): i = min(ny - 1, max(0, int((b - y0) / dd))); j = min(nx - 1, max(0, int((a - x0) / dd))); return occ[i, j], Z[i, j]
    if rio:
        m = bpy.data.materials.new('agua'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = lin('#2b5a5c' if raza != 'enanos' else '#3d5f74'); p.inputs['Roughness'].default_value = .12; no = m.node_tree.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; bu = m.node_tree.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .18; bu.inputs['Distance'].default_value = .1; m.node_tree.links.new(no.outputs[0], bu.inputs['Height']); m.node_tree.links.new(bu.outputs[0], p.inputs['Normal']); aov(m)
        g = Malla(); L = [np.array(q) for q in rio]; Vv = []
        for i, q in enumerate(L): d = L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]; d /= np.linalg.norm(d); n_ = np.array([-d[1], d[0]]) * 4.4; Vv += [S(*(q - n_), -.62), S(*(q + n_), -.62)]
        g.pol(Vv, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(L) - 1)], m); poner(s, g.fin('agua'), (0, 0, 0))
        c = calles[1]; k = min(range(len(c)), key=lambda i: dlin(np.array([c[i]]), rio)[0]); p = np.array(c[k]); d = np.array(c[k + 1]) - np.array(c[k - 1]); d /= np.linalg.norm(d); e = Ed(1); U = S(*d); N_ = V3((U.y, -U.x, 0)); e.M = Matrix.Translation(S(*p)) @ Matrix((U, -N_, (0, 0, 1))).transposed().to_4x4()     # puente
        e.cubo(-6.2, 6.2, -1.9, 1.9, -.3, .02, MT['mortero']); e.losas(-6.2, 6.2, -1.7, 1.7, a=.6, z=.06); e.murete([(-6.2, -1.95), (6.2, -1.95)], .75, .4); e.murete([(-6.2, 1.95), (6.2, 1.95)], .75, .4)
        for q in (-6.2, 0, 6.2):
            for y in (-1.95, 1.95): e.cubo(q - .35, q + .35, y - .35, y + .35, -1.6, 1.15, MT['piedra']); e.cubo(q - .45, q + .45, y - .45, y + .45, 1.15, 1.3, MT['piedra'])
        poner(s, e.fin('puente'), (0, 0, 0))
    # verde
    hj = {'humanos': [['#4f6428', '#62782f', '#3f5522', '#7a8a3c'], ['#6e7a30', '#87903a', '#5a6a2a', '#a09a48']], 'elfos': [['#5f8a3a', '#78a048', '#4c7432', '#94b45a'], ['#d9a0c0', '#ecc4d8', '#c987ae', '#f3dfe8'], ['#c9a640', '#dcbc58', '#b08f34', '#e8cf7a']], 'gnomos': [['#b5642a', '#c97a34', '#9c5024', '#d89a48'], ['#8a7a30', '#a08c38', '#756828', '#c0a24a'], ['#5d6e2c', '#6f8036', '#4c5c26', '#8a9444']], 'enanos': [['#4d6b26', '#5f7f30']]}[raza]
    HM = [material('hoja%d' % i, c, bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0), variar=.2) for i, c in enumerate(hj)]; PM = material('aguja', ['#2f4a2c', '#3a5834', '#274026', '#48663c'], bump=0, suciedad=0, trans=.15, mascara=(0, 1, 0)); ct = MT['corteza']
    fr = [flora.frondoso(i * 7 + j, R.uniform(6.5, 9.5) * (1.25 if raza == 'elfos' else 1), HM[j], ct) for j in range(len(HM)) for i in range(3)] if raza != 'enanos' else [flora.frondoso(3, 7, HM[0], ct, 14)]; pi = [flora.pino(i, R.uniform(8, 12), PM, ct) for i in range(4)] if D['arb'][1] else []
    ar = 0; puestos = []
    for i in range(9000):
        if ar >= sum(D['arb']): break
        a, b = R.uniform(-48, 48), R.uniform(-52, 62); o, z = tapado(a, b); w = S(a, b); r_ = 1.5
        if o > .06 or z < -.02 or any(q[0] - r_ < w.x < q[1] + r_ and q[2] - r_ < w.y < q[3] + r_ for q in ocup) or any((a - q[0]) ** 2 + (b - q[1]) ** 2 < 2.3 ** 2 for q in puestos): continue
        lejos = math.hypot((a - 8) / 30, (b - 4) / 32); bosque = .5 + .5 * math.sin(a * .13 + D['sem']) * math.cos(b * .11 + 2)
        if R.random() > .05 + .95 * float(ss(.75, 1.25, lejos)) * (.35 + .65 * bosque): continue
        if abs(a - 9) < 14 and -22 < b < 0: continue
        if b < -12 and R.random() < .45 or rio and dlin(np.array([[a, b]]), rio)[0] < 9.5 and R.random() < .85: continue
        es_p = R.random() < D['arb'][1] / sum(D['arb']); L_ = pi if es_p else fr; me = L_[R.choice([0, 1, 2, 0, 1, 2, 3, 4, 5, 6, 7])] if raza == 'elfos' else R.choice(L_); poner(s, me, w, R.uniform(0, 6.3), R.uniform(.75, 1.15)); puestos.append((a, b)); ar += 1
    ab = [flora.arbusto(i, R.uniform(.5, .85), HM[i % len(HM)]) for i in range(5)]; gp = material('pasto', {'humanos': ['#5c6b2c', '#76803a', '#8f9048'], 'elfos': ['#4f7a34', '#669444', '#86a852'], 'gnomos': ['#8c7a34', '#a58c3e', '#6f6a30'], 'enanos': ['#8a7a50', '#a08f60', '#76683f']}[raza], bump=0, suciedad=0, trans=.3, nieve=False); ps = [flora.pastos(i, gp, 150) for i in range(5)]; al = [flora.pastos(9 + i, gp, 60, .6, .75, .035) for i in range(3)]; ro = [flora.roca(i, R.uniform(.3, .7), MT['piedra']) for i in range(4)]; fl = [flora.arbusto(20 + i, .4, MT['flor'], 60) for i in range(2)]
    for i in range({'enanos': 1500}.get(raza, 9000)):
        a, b = R.uniform(-46, 46), R.uniform(-48, 60); o, z = tapado(a, b); w = S(a, b, z)
        if o > .35 or z < -.6: continue
        if any(q[0] < w.x < q[1] and q[2] < w.y < q[3] for q in ocup): continue
        k = R.random(); L_ = ab if k < (.045 if raza != 'enanos' else .06) else ro if k < .06 else al if k < (.1 if z > -.05 else .7) else fl if k < .125 and raza == 'elfos' else ps
        if raza == 'enanos' and L_ is ps: L_ = al if R.random() < .3 else None
        if L_: poner(s, R.choice(L_), w, R.uniform(0, 6.3), R.uniform(.7, 1.2))
    # vecinos quietos, conversando
    import gente; mats = {}; T = gente.ROPA[raza]['trajes']; PQ = [gente.persona(*t_, raza, None, mats) for t_ in T]
    for a, b in ((6.5, -2.2), (14.5, 1.8), (16, -3.5), (3, 3), (-20, -10), (24, 7), (-14, 21), (13.5, -16)):
        n = R.choice([2, 2, 3]); f0 = R.uniform(0, 6)
        for i in range(n): 
            th = f0 + 2 * math.pi * i / n; me, asta = R.choice(PQ); w = S(a + .75 * math.cos(th), b + .75 * math.sin(th)); r_ = gente.giro(math.degrees(th) + 180 + R.uniform(-20, 20)); poner(s, me, w, r_)
            if asta: poner(s, asta, w, r_)
    # rutas para la gente en movimiento
    for i, c in enumerate(calles):
        for d in (-1, 1): 
            q = []; 
            for k in range(len(c)): t_ = np.array(c[min(k + 1, len(c) - 1)]) - np.array(c[max(k - 1, 0)]); t_ /= np.linalg.norm(t_); q.append([round(float(c[k][0] - t_[1] * d * .95), 2), round(float(c[k][1] + t_[0] * d * .95), 2)])
            J['rutas'].append(q if d < 0 else q[::-1])
    if raza == 'humanos' or raza == 'gnomos' or raza == 'elfos': pass
    J.update(ancho=ANCHO, cam=CAM, se=SE, ce=CE, elev=EL); json.dump(J, open(sal + '/escena.json', 'w'), separators=(',', ':'))
    ry = round(rx * 9 / 16); camara(s, 0, 0, ANCHO, rx, ry); vl = s.view_layers[0]; a_ = vl.aovs.add(); a_.name = 'masc'; a_.type = 'COLOR'; s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; s.render.image_settings.color_depth = '16'; s.render.filepath = sal + '/r.exr'
    print('escena', len(s.collection.objects), round(time.time() - t0, 1)); bpy.ops.render.render(write_still=True); print('render', round(time.time() - t0, 1)); revelar(s, sal, .2 if raza == 'enanos' else .5)
def revelar(s, sal, exp=.5):
    import OpenEXR; f = OpenEXR.File(sal + '/r.exr'); ch = {}
    for p in f.parts:
        for k, v in p.channels.items(): ch[(p.name() or '') + '|' + k] = v.pixels
    print([k for k in ch][:20]); pk = lambda q: next(v for k, v in ch.items() if q.lower() in k.lower())
    c = pk('Combined'); c = c[..., :3] if c.ndim == 3 else np.stack([next(v for k, v in ch.items() if 'Combined' in k and k.endswith(x)) for x in 'RGB'], -1); d = pk('masc'); d = d[..., :3] if d.ndim == 3 else np.stack([next(v for k, v in ch.items() if 'masc' in k and k.split('.')[-1] in x) for x in ('RX', 'GY', 'BZ')], -1)
    h, w = c.shape[:2]; im = bpy.data.images.new('c', w, h, float_buffer=True); a = np.ones((h, w, 4), 'f4'); a[..., :3] = c[::-1]; im.pixels.foreach_set(a.ravel()); s.view_settings.exposure = exp; s.render.image_settings.media_type = 'IMAGE'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.image_settings.color_depth = '8'; im.save_render(sal + '/color.png', scene=s)
    from PIL import Image; Image.fromarray((np.clip(d, 0, 1) * 255 + .5).astype('u1')).save(sal + '/datos.png')
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 2560, int(sys.argv[4]) if len(sys.argv) > 4 else 64)
