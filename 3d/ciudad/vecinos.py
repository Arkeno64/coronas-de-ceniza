# Vecinos en 3D para «Ver ciudad»: cuerpo de MakeHuman (CC0) caminando, vestido con ropa que cae sobre las piernas, visto en ocho rumbos
# con la cámara y el sol de la ciudad.
import sys, os, json, math; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_ + '/../menu', A_ + '/../unidades']
import base; base.EL = 38.3; import numpy as np
from base import *; import mh
V3 = Vector; X_, Y_, Z_ = V3((1, 0, 0)), V3((0, 1, 0)), V3((0, 0, 1)); PPM = 54; NF = 10; CEL = (112, 132); GRANDE = ('troll', 'gigante', 'centauro'); CELG = (176, 200); PIE = (.5, .24)      # celda y dónde pisa (fracción desde abajo a la izquierda)
SE, CE = math.sin(math.radians(38.3)), math.cos(math.radians(38.3)); mats = {}; AMP = 22      # amplitud del paso, en grados
def tela(c, c2=None, fibra=90, rug=.95):      # paño: trama fina, tonos parejos y desgaste
    k = 'tela' + c
    if k in mats: return mats[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = rug; P.inputs['Specular IOR Level'].default_value = .15; P.inputs['Sheen Weight'].default_value = .25
    co = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 8; n.inputs['Roughness'].default_value = .7; L.new(co.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = .72; r.inputs['To Max'].default_value = 1.25; L.new(n.outputs[0], r.inputs['Value'])
    s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs[0].default_value = lin(c)[:3]; L.new(r.outputs[0], s.inputs['Scale']); g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], z.inputs[0]); d = N.new('ShaderNodeMapRange'); d.inputs['From Max'].default_value = .35; d.inputs['To Min'].default_value = .45; d.inputs['To Max'].default_value = 0; L.new(z.outputs[2], d.inputs['Value']); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(d.outputs[0], x.inputs[0]); L.new(s.outputs[0], x.inputs[6]); x.inputs[7].default_value = lin('#5a4630'); L.new(x.outputs[2], P.inputs['Base Color'])
    f = N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = fibra; b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .008; L.new(co.outputs['Object'], f.inputs['Vector']); L.new(f.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal']); mats[k] = m; return m
def mt(n, c, **a):
    if n + c not in mats: a.setdefault('bump', .15); a.setdefault('esc', 30); a.setdefault('variar', .18); mats[n + c] = material(n + c, [c], suciedad=0, **a)
    return mats[n + c]
def piel(c):
    k = 'piel' + c
    if k not in mats: m = mt('piel', c, rug=.55, bump=.05); P = m.node_tree.nodes['Principled BSDF']; P.inputs['Subsurface Weight'].default_value = .15; P.inputs['Subsurface Radius'].default_value = (.03, .012, .008); mats[k] = m
    return mats[k]
CUERPOS = {}
def cuerpo(H, mus, sx, legs, pose, fem): return mh.body(H, mus, sx, sx * 1.02, legs, pose, fem)
def ruido(p, k=1.): return math.sin(p[0] * 31 * k + 1.3 * math.sin(p[2] * 23 * k)) * math.sin(p[1] * 27 * k + 2 * math.sin(p[2] * 17 * k)) 
def gesto(d, i):      # parado: 0 quieto, 1-3 hablando con la mano, 4-7 saludando con el brazo en alto; usa la mano que tiene libre
    lb = any(q in d.get('lleva', ()) for q in ('baston', 'lanza', 'saco', 'cana')); s, h = (1, 'l') if lb else (-1, 'r'); o = 'r' if lb else 'l'; k = -s
    U, F = [((.16, -.05, -1), (0, -.35, -1)), ((.2, -.3, -1), (-.1, -1, -.2)), ((.3, -.45, -1), (.55, -1, .25)), ((.25, -.4, -1), (-.4, -1, .5)), ((.7, -.5, -.3), (.2, -.4, 1)), ((.9, -.35, .15), (.6, -.1, 1)), ((.9, -.35, .15), (.05, -.15, 1)), ((.9, -.35, .15), (-.45, -.15, 1))][i]
    q = {h + 'up': (s * U[0], *U[1:]), h + 'fore': (s * F[0], *F[1:])}
    if d.get('charla2', 1) and not lb and 'cesta' not in d.get('lleva', ()): q.update({o + 'up': (k * .16, -.05 - .08 * (i in (2, 3)), -1), o + 'fore': (0, -.35 - .35 * (i in (2, 3)), -1)})
    return q
class Traje:
    """una persona en una pose: d = lo que lleva puesto (ver GENTE)"""
    def __init__(t, d, fase):
        t.d = d; q = 0 if fase is None else 1; w = 0 if fase is None else fase * 2 * math.pi; t.w = w; t.q = q; fem = d.get('mujer', 0); H = d.get('alto', 1.66 if fem else 1.76); pose = {}; am = d.get('paso', 1)
        for sd, ph, sg in (('r', w, -1), ('l', w + math.pi, 1)):
            th = math.radians(AMP * am) * math.sin(ph) * q; kn = math.radians(5 + 48 * am * max(0, math.cos(ph + .30)) ** 1.6) * q
            pose[sd + 'thigh'] = (sg * .03, -math.sin(th), -math.cos(th)); pose[sd + 'shin'] = (0, -math.sin(th - kn), -math.cos(th - kn))
            ar = -math.radians(26 * am) * math.sin(ph) * q; cd = .28 + .22 * max(0, math.sin(ar)); pose[sd + 'up'] = (sg * .16, -math.sin(ar), -math.cos(ar)); pose[sd + 'fore'] = (sg * .02, -math.sin(ar + cd), -math.cos(ar + cd))
        pose.update(d.get('piernas_p', {}))
        if d.get('vuela'): b_ = .10 * math.sin(w * q + .6); pose.update(rthigh=(-.05, .28 + b_, -1), rshin=(-.02, .95, -1), lthigh=(.05, .05 - b_, -1), lshin=(.02, .70, -1))      # en el aire: piernas recogidas hacia atrás
        for k, v in d.get('brazos', {}).items(): pose[k] = v
        if 'gesto' in d: pose.update(gesto(d, d['gesto']))
        P, F, L, J = cuerpo(H, d.get('mus', .4), d.get('ancho', 1), d.get('piernas', 1), pose, bool(fem)); inc = math.radians(d.get('inclina', 3)); hp = J['pelvis'].z if 'pelvis' in J else H * .53
        # el torso se inclina apenas y los hombros giran contra la cadera
        def tor(p):
            k = max(0, min(1, (p.z - hp) / (.4 * H))); a = .13 * math.sin(w) * q * k; y = p.y; x = p.x * math.cos(a) - y * math.sin(a); y = p.x * math.sin(a) + y * math.cos(a); return V3((x, y - math.tan(inc) * max(0, p.z - hp), p.z))
        P = [tor(p) for p in P]; J = {k: tor(p) for k, p in J.items()}; zm = min(p.z for p in P); t.k = H / 1.75; P = [p - Z_ * zm for p in P]; J = {k: p - Z_ * zm for k, p in J.items()}
        if d.get('cabeza'):      # cabeza más grande (o más chica) que la de una persona
            nk = J['neck'].copy(); cz = lambda p: nk + (p - nk) * d['cabeza']; P = [cz(p) if l == 'head' else p for p, l in zip(P, L)]; J = {k: cz(p) if 'eye' in k else p for k, p in J.items()}
        if d.get('flaco'):      # puro hueso: brazos, piernas y panza se afinan hacia su eje
            fl = d['flaco'] * t.k; nn = [V3() for _ in P]
            for f in F:
                n = (P[f[1]] - P[f[0]]).cross(P[f[2]] - P[f[0]])
                for i in f: nn[i] += n
            P = [p - (n.normalized() * fl * (1 if l in ('upper', 'fore', 'thigh', 'shin') else .8 if l == 'torso' and p.z < J['neck'].z - .3 * t.k else .3 if l in ('hand', 'neck') else 0) if n.length > 1e-9 else V3()) for p, n, l in zip(P, nn, L)]
        t.P, t.F, t.L, t.J, t.H = P, F, L, J, H; t.M = Malla(3); t.top = max(p.z for p in P); t.hp = hp - zm; t.asta = None
        for q in 'lr':      # manos cerradas: los dedos se recogen hacia la palma
            h, e = J[q + '-hand'], J[q + '-elbow']; u = (h - e).normalized()
            for i, l in enumerate(L):
                if l == 'hand' and (P[i] - h).length < .3:
                    x = (P[i] - h).dot(u); m = .075 * t.k
                    if x > m: P[i] = h + u * (m + (x - m) * .28) + ((P[i] - h) - u * x) * .72 + V3((0, 0, -.012 * t.k))
        nr = [V3() for _ in P]
        for f in F:
            n = (P[f[1]] - P[f[0]]).cross(P[f[2]] - P[f[0]])
            for i in f: nr[i] += n
        t.n = [n.normalized() if n.length > 1e-9 else Z_ for n in nr]; t.A = np.array([tuple(p) for p in P]); t.zl = np.array(L); t.hd = V3((0, J['neck'].y - .02 * t.k, 0)); t.vestir()
    def capa(t, cond, m, e=.01, arr=0, fr=1.):      # tela pegada al cuerpo: las caras que cumplen cond, hinchadas e con arrugas arr
        Q = {}; n = len(t.M.v); fs = [f for f in t.F if cond(f)]; k = t.k
        for f in fs:
            for i in f:
                if i not in Q: Q[i] = n + len(Q); g = e(i) if callable(e) else e; t.M.v.append(tuple(t.P[i] + t.n[i] * k * (g + (arr * ruido(t.P[i], fr) if arr else 0))))
        r = t.M.m(m); t.M.f += [[Q[i] for i in f] for f in fs]; t.M.mi += [r] * len(fs); t.M.sm += [True] * len(fs)
    def contorno(t, z, quien, n=48, m=.02, dz=.04):      # radio del cuerpo a esa altura en n rumbos (envolvente, como cae una tela)
        s = t.A[(abs(t.A[:, 2] - z) < dz) & np.isin(t.zl, quien)][:, :2]; a = 2 * np.pi * np.arange(n) / n; D = np.stack([np.cos(a), np.sin(a)], 1)
        if len(s) < 3: return None, None
        c = (s.max(0) + s.min(0)) / 2; h = ((s - c) @ D.T).max(0); r = 1e9 + 0 * a      # envolvente convexa por rectas de apoyo
        for j in range(n): q = np.cos(a - a[j]); r = np.minimum(r, np.where(q > .15, h[j] / np.maximum(q, .15), 1e9))
        return c, r + m
    def falda(t, z0, z1, m, vuelo=.1, pliegues=9, hondo=.035, desde=0, hasta=2 * math.pi, fuera=0, orla=None, grosor=True, filas=14, muerde=0):
        """tela que cuelga de z0 a z1 y envuelve las piernas; desde/hasta en ángulo (0 = izquierda de la persona, -pi/2 = frente)"""
        k = t.k; n = 72; R = []; an = [desde + (hasta - desde) * i / n for i in range(n + 1)]; rn = np.random.default_rng(t.d.get('sem', 1)); fa = rn.uniform(0, 6.3, 4); ant = None
        for j in range(filas + 1):
            u = j / filas; z = z0 + (z1 - z0) * u; c, r = t.contorno(z, ('torso', 'thigh', 'shin', 'foot'), 48, .018 * k + fuera, .035 * k)
            if c is None: c, r = ant
            if u > .35 and ant: r = np.minimum(r, ant[1] * (1.02 + .02 * vuelo * 10)); c = ant[0] * .75 + c * .25
            r = np.maximum(r, (ant[1] if ant else r) * .985); ant = (c, r); fila = []      # la tela no se mete hacia adentro
            for a in an:
                b = a % (2 * math.pi); x = b / (2 * math.pi) * 48; i0 = int(x) % 48; rr = r[i0] * (1 - x % 1) + r[(i0 + 1) % 48] * (x % 1); pl = math.sin(pliegues * a + fa[0] + .5 * math.sin(2 * a + fa[1])) * .7 + .3 * math.sin((pliegues * 2 + 1) * a + fa[2]); rr += k * (vuelo * u ** 1.3 + hondo * u ** .7 * pl + .012 * u * math.sin(3 * a - 2 * t.w * t.q + u * 4))
                fila.append((c[0] + rr * math.cos(a), c[1] + rr * math.sin(a), z + k * (.012 * math.sin(4 * a + fa[3]) * u + muerde * u * (.5 - .5 * math.cos(a * 11 + 3 * math.sin(a * 3))))))
            R.append(fila)
        def banda(j0, j1, mat, f=0):
            Q = [V3(p) + V3((p[0] - .0, p[1], 0)).normalized() * f for fl in R[j0:j1 + 1] for p in fl]; w = n + 1; N = j1 - j0; C = [(j * w + i, (j + 1) * w + i, (j + 1) * w + i + 1, j * w + i + 1) for j in range(N) for i in range(n)]; t.M.pol(Q, C, mat, True)
        banda(0, filas, m)
        if orla: banda(filas - 1, filas, orla, .006)
        return R
    def tubo(t, z, alto, m, fuera=.02, quien=('torso', 'thigh')):      # cinto
        c, r = t.contorno(z, quien, 48, fuera * t.k, .03)
        if c is None: return
        P = []
        for dz, e in ((-alto / 2, 0), (-alto / 2, .012), (alto / 2, .012), (alto / 2, 0)): P += [(c[0] + (r[i] + e * t.k) * math.cos(2 * math.pi * i / 48), c[1] + (r[i] + e * t.k) * math.sin(2 * math.pi * i / 48), z + dz) for i in range(48)]
        t.M.pol(P, [(j * 48 + i, j * 48 + (i + 1) % 48, (j + 1) * 48 + (i + 1) % 48, (j + 1) * 48 + i) for j in range(3) for i in range(48)], m, True)
    def bola(t, c, r, m, n=12, k=8, arr=0):
        P = []; c = V3(c); r = (r,) * 3 if not isinstance(r, tuple) else r
        for j in range(k + 1):
            a = math.pi * j / k
            for i in range(n): b = 2 * math.pi * i / n; d = V3((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), -math.cos(a))); e = 1 + arr * ruido(d, .35); P.append(c + V3((d.x * r[0], d.y * r[1], d.z * r[2])) * e)
        t.M.pol(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)], m, True)
    def torso_banda(t, m, e, zlo, zhi, frente=None, arr=.004):      # prenda sin mangas (chaleco, peto)
        P = t.P; xm = abs(t.J['l-shoulder'].x) * .98; t.capa(lambda f: zlo < sum(P[i].z for i in f) / len(f) < zhi and all(t.L[i] in ('torso', 'neck', 'upper') and abs(P[i].x) < xm for i in f) and (frente is None or all(frente(P[i]) for i in f)), m, e, arr)
    def vestir(t):
        d, P, L, J, k, H, top = t.d, t.P, t.L, t.J, t.k, t.H, t.top; ho = V3((t.hd.x, t.hd.y, 0)); ny, nz = J['neck'].y, J['neck'].z; M = t.M; PI = piel(d.get('piel', '#c08d6a')); PE = mt('pelo', d.get('pelo', '#3d2818'), rug=.7, bump=.8, esc=60); cu = mt('cuero', d.get('cinto', '#4a2f1c')); A = tela(d['a']); B = tela(d.get('b', '#4a4238')); bota = mt('bota', d.get('bota', '#3a2718'), rug=.75)
        ze = [i for i in range(len(P)) if L[i] == 'head']; cy = (min(P[i].y for i in ze) + max(P[i].y for i in ze)) / 2 - .012 * k; cx = sum(P[i].x for i in ze) / len(ze); t.cab = V3((cx, cy, top - .11 * k)); cara = min(P[i].y for i in ze); hh = top - nz; wz = t.hp + .10 * k; t.wz = wz
        t.capa(lambda f: L[f[0]] in ('head', 'neck', 'hand') or (not d.get('manga', 1) and any(L[i] == 'fore' for i in f)) or all(P[i].z > nz - .15 * k and L[i] == 'torso' and abs(P[i].x) < .17 * k for i in f), PI, 0)
        # calzado y piernas
        fa = d.get('falda'); lf = fa if fa else 0
        t.capa(lambda f: L[f[0]] == 'foot' or (L[f[0]] == 'shin' and P[f[0]].z < d.get('cana', .2) * k + .02 and min(P[i].z for i in f) < .5), bota, .016, .004); 
        ds = d.get('desnudas'); t.capa(lambda f: L[f[0]] in ('thigh', 'shin'), PI if ds else B if not fa else A, .002 if ds else .004 if fa else lambda i: .022 + .012 * (L[i] == 'shin'), 0 if fa or ds else .009, .8)
        # camisa: mangas flojas con arrugas en el codo
        man = d.get('manga', 1); dn = d.get('desnudo'); C = PI if dn else tela(d.get('camisa', d['a'])); el = {s: J[s + '-elbow'] for s in 'lr'}
        def eb(i):
            if dn: return .002
            if L[i] == 'torso': return .02
            s = 'l' if P[i].x > 0 else 'r'; q = min(1, (P[i] - el[s]).length / (.2 * k)); return .026 + .016 * (1 - q)
        t.capa(lambda f: all(L[i] in ('upper', 'fore', 'torso') for i in f) and (man or not all(L[i] == 'fore' for i in f)) and all(P[i].z < nz - .012 * k or abs(P[i].x) > .1 * k for i in f), C, eb, 0 if dn else .011, .75)
        if man and not dn:       # puños
            for s in 'lr':
                h, e = J[s + '-hand'], el[s]; u = (h - e).normalized(); c = h - u * .055 * k; M.palo(c, c + u * .035 * k, .046 * k, .043 * k, tela(d.get('orla', d.get('camisa', d['a']))), 14)
        if d.get('chaleco'): t.torso_banda(tela(d['chaleco']), .034, wz - .02, nz - .03 * k, (lambda p: not (abs(p.x) < .03 * k and p.y < 0)) if d.get('abierto', 1) else None)
        # saya o falda
        orla = tela(d['orla']) if d.get('orla') else None; t.capa(lambda f: all(L[i] in ('torso', 'thigh') and wz - .16 * k < P[i].z < wz + .1 * k for i in f), A, .024)
        if fa: t.falda(wz + .02 * k, fa * k, A, .10, 10, .032, orla=orla, filas=18)
        elif d.get('saya', 1): t.falda(wz + .02 * k, wz - d.get('saya', .36) * k, A, .055 + .07 * (d.get('saya', .36) > .6), 8, .022, orla=orla, filas=10)
        if d.get('delantal'): D = tela(d['delantal']); zb = (fa * k + .1 * k) if fa else wz - .42 * k; t.falda(wz + .03 * k, zb, D, .10 if fa else .06, 10 if fa else 8, .03 if fa else .02, -math.pi / 2 - .75, -math.pi / 2 + .75, .014 * k, filas=14); t.torso_banda(D, .036, wz, nz - .16 * k, lambda p: p.y < 0 and abs(p.x) < .1 * k) if d.get('peto') else None
        t.tubo(wz + .035 * k, .045 * k, cu, .026)
        if d.get('bolsa', 1): c, r = t.contorno(wz, ('torso', 'thigh'), 48, .05 * k, .03); a = -math.pi / 2 + .95; t.bola((c[0] + r[36] * math.cos(a) * 1.25, c[1] + r[36] * math.sin(a) * 1.05, wz - .05 * k), (.045 * k, .035 * k, .06 * k), cu)
        t.asiento = t.hp - .10 * k
        # cabeza
        Cz = lambda i: (P[i].z - nz) / hh; atras = lambda i: P[i].y - cy; pe = d.get('peinado', 'corto')
        pelo = lambda f: all(L[i] == 'head' and (Cz(i) > .82 or (atras(i) > -.012 * k and Cz(i) > .40) or (atras(i) > -.045 * k and Cz(i) > .62)) for i in f)
        oj = [J[q] for q in ('l-eye', 'r-eye') if q in J]
        for e in oj: t.bola((e.x, e.y - .004 * k, e.z), .0125 * k, mt('ojo', '#1a1410', rug=.2, bump=0), 8, 6)
        for e in oj: M.viga((e.x - .018 * k, e.y - .018 * k, e.z + .022 * k), (e.x + .018 * k, e.y - .018 * k, e.z + .024 * k), .008 * k, PE)
        if pe != 'calvo': t.capa(pelo, PE, .022, .012, 1.6)
        if pe == 'rodete': t.bola((cx, cy + .115 * k, top - .07 * k), (.05 * k, .05 * k, .05 * k), PE, arr=.15)
        if pe == 'largo': t.falda_pelo(PE)
        if pe == 'trenza': 
            p0 = V3((cx + .04 * k, cy + .09 * k, nz + .08 * k))
            for i in range(9): t.bola(p0 + V3((.012 * k * (-1) ** i, .012 * k * i * (1 if i < 3 else .4) + .02 * k, -.045 * k * i)), (.03 * k * (1 - i * .05),) * 2 + (.034 * k,), PE, 8, 6)
        if d.get('barba'):
            b = d['barba']; t.capa(lambda f: all(L[i] in ('head', 'neck') and .10 < Cz(i) < .40 and atras(i) < .01 * k and not (Cz(i) > .30 and abs(P[i].x - cx) < .024 * k) for i in f), PE, lambda i: .012 + .02 * b, .008, 1.8)
            if b > 1: t.bola((cx, cara + .035 * k, nz + .02 * k - .05 * b * k), (.055 * k, .04 * k, .075 * b * k), PE, arr=.2)
        if d.get('orejas'):      # en punta, asoman entre el pelo
            pl = mt('oreja' + str(d.get('piel')), d.get('piel', '#c08d6a'), bump=.05)
            for q in (-1, 1): a = V3((cx + q * .082 * k, cy + .012 * k, nz + hh * .47)); b = a + V3((q * .062, .05, .085)) * k * d['orejas']; M.pol([a + V3((0, -.022, -.012)) * k, a + V3((0, .022, -.03)) * k, a + V3((q * .006, .03, .028)) * k, a + V3((q * .006, -.014, .03)) * k, b, a + V3((q * .03, .012, .02)) * k], [(0, 1, 5), (1, 2, 5), (2, 4, 5), (4, 3, 5), (3, 0, 5), (0, 3, 4, 2, 1)], pl, True)
        ro = V3((cx, cara, nz + hh * .42))      # rasgos de los pueblos que no son humanos
        if d.get('nariz'): q = d['nariz']; t.bola(ro + V3((0, -.012, .0)) * k * q, (.026 * k * q, .036 * k * q, .024 * k * q), PI, 10, 7)
        if d.get('colmillos'): [M.palo((cx + q * .034 * k, cara + .008 * k, nz + hh * .25), (cx + q * .044 * k, cara - .016 * k, nz + hh * .25 + .062 * k), .013 * k, .003, mt('hueso', '#e2d6b8', rug=.5), 7) for q in (-1, 1)]
        if d.get('cresta'):      # aleta de la frente a la nuca
            n = 14; Q = []; Cc = V3((cx, cy, nz + hh * .55))
            for i in range(n + 1): a = -.5 + 3.0 * i / n; u = V3((0, math.sin(a), math.cos(a))); e = .09 * k * math.sin(math.pi * min(1, i / n + .12)) * (1 if i % 2 else .72); Q += [Cc + u * hh * .50, Cc + u * (hh * .54 + e)]
            w = 2 * n + 2; M.pol([p + V3((x, 0, 0)) for x in (-.005 * k, .005 * k) for p in Q], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)] + [(w + 2 * i + 2, w + 2 * i + 3, w + 2 * i + 1, w + 2 * i) for i in range(n)], mt('aleta', d['cresta'], rug=.45), True)
        if d.get('alas'): t.alas(d['alas'])
        s = d.get('gorro')
        if s: getattr(t, 'g_' + s)(tela(d.get('gc', '#6b5535')), cx, cy, Cz, atras)
        for x in d.get('lleva', ()): getattr(t, 'l_' + x)()
    def falda_pelo(t, m):
        k = t.k; c = t.cab; n = 26; F = 8; P = []
        for j in range(F + 1):
            u = j / F
            for i in range(n + 1): a = -.35 + (math.pi + .7) * i / n; r = (.098 + .03 * u) * k * (1 + .05 * math.sin(a * 13 + u * 5)); P.append((c.x + r * math.cos(a), c.y + .01 * k + r * math.sin(a) * (1.05 + .1 * u), c.z - .02 * k - u * .26 * k))
        t.M.pol(P, [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(F) for i in range(n)], m, True)
    def alas(t, c):      # cuatro alas de hada, que baten
        k = t.k; b = V3((0, max(p.y for p, l in zip(t.P, t.L) if l == 'torso' and abs(p.z - t.J['neck'].z + .18 * k) < .08 * k), t.J['neck'].z - .16 * k)); ab = .55 + .38 * math.sin(t.w * 3 + t.d.get('gesto', 0) * 1.6); m = mats.get('ala' + c)
        if not m: m = mats['ala' + c] = material('ala' + c, [c], suciedad=0, bump=.1, rug=.2, trans=.6); P_ = m.node_tree.nodes['Principled BSDF']; P_.inputs['Alpha'].default_value = .78; P_.inputs['Emission Color'].default_value = lin(c); P_.inputs['Emission Strength'].default_value = .16
        ner = mt('nervio', '#f2ecff', rug=.4)
        for q in (-1, 1):
            for L_, an, w in ((.98, .58, .27), (.70, -.38, .20)):
                D = V3((q * math.cos(ab), math.sin(ab), 0)); u = (D * math.cos(an) + Z_ * math.sin(an)) * k; v = (Z_ * math.cos(an) - D * math.sin(an)) * k; n = 12; P = [b]
                for i in range(1, n): x = i / n; P += [b + u * L_ * x + v * w * math.sin(math.pi * x ** .72) ** .8, b + u * L_ * x - v * w * .8 * math.sin(math.pi * x ** .8) ** .9]
                P.append(b + u * L_); t.M.pol(P, [(0, 2, 1)] + [(2 * i - 1, 2 * i, 2 * i + 2, 2 * i + 1) for i in range(1, n - 1)] + [(2 * n - 3, 2 * n - 2, 2 * n - 1)], m, True); t.M.palo(b, b + u * L_ * .93, .008 * k, .003, ner, 5); [t.M.palo(b, b + u * L_ * .72 + v * w * e * .8, .005 * k, .002, ner, 4) for e in (-.7, .75)]
    # ---- gorros
    def g_punta(t, m, x, y, Cz, at):      # gorro largo y caído, de gnomo
        k = t.k * t.d.get('cabeza', 1); t.capa(lambda f: all(t.L[i] == 'head' and (Cz(i) > .72 or (at(i) > 0 and Cz(i) > .56)) for i in f), m, .03, .006, 1.2); n = 18; F_ = 9; P = []
        for j in range(F_ + 1): u = j / F_; q = .118 * k * (1 - u) ** .8 + .004; c = V3((x + .03 * k * u * u, y + .02 * k + .16 * k * u ** 2.2, t.top - .06 * k + .34 * k * (u - .32 * u ** 3))); P += [c + V3((q * math.cos(2 * math.pi * i / n), q * math.sin(2 * math.pi * i / n) * (1 + .1 * u), .02 * k * math.sin(2 * math.pi * i / n) * u)) for i in range(n)]
        t.M.pol(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(F_) for i in range(n)], m, True); t.M.torno([(.116 * k, t.top - .085 * k), (.128 * k, t.top - .07 * k), (.124 * k, t.top - .045 * k), (.112 * k, t.top - .04 * k)], tela('#d8c8a4'), 24, (x, y + .012 * k), tapa=False)
    def g_flor(t, m, x, y, Cz, at):      # corona de flores
        k = t.k
        for i in range(13): a = 2 * math.pi * i / 13; t.bola((x + .104 * k * math.cos(a), y + .008 * k + .108 * k * math.sin(a), t.top - .062 * k), (.026 * k, .026 * k, .02 * k), mt('petalo', ('#e89ac0', '#f2e2a0', '#b79ae8', '#f4f0ec')[i % 4], rug=.6), 7, 5)
    def g_paja(t, m, x, y, Cz, at):
        k = t.k; top = t.top; m = mt('paja', '#c9a75a', bump=.8, esc=80); n = 40; P = []
        for r, z in ((.225, -.075), (.215, -.062), (.115, -.045), (.108, .015), (.08, .05), (.005, .058)): P += [(x + r * k * math.cos(2 * math.pi * i / n), y + r * k * math.sin(2 * math.pi * i / n) * 1.05, top + (z + (.018 * math.sin(4 * math.pi * i / n + .6) if r > .2 else 0)) * k) for i in range(n)]
        t.M.pol(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(5) for i in range(n)], m, True); t.M.torno([(.121 * k, top - .045 * k), (.119 * k, top - .012 * k)], tela('#6b2f2a'), 24, (x, y), tapa=False)
    def g_cofia(t, m, x, y, Cz, at):      # pañuelo atado atrás
        t.capa(lambda f: all(t.L[i] in ('head', 'neck') and (Cz(i) > .80 or (at(i) > -.02 * t.k and Cz(i) > .22) or (at(i) > -.05 * t.k and Cz(i) > .55)) for i in f), m, .032, .012, 1.1); k = t.k; t.bola((x, y + .11 * k, t.J['neck'].z + .06 * k), (.05 * k, .04 * k, .07 * k), m, arr=.2)
    def g_boina(t, m, x, y, Cz, at): k = t.k; t.bola((x + .02 * k, y + .015 * k, t.top - .015 * k), (.135 * k, .145 * k, .055 * k), m, 24, 10, .06); t.M.torno([(.106 * k, t.top - .075 * k), (.112 * k, t.top - .035 * k)], m, 24, (x, y), tapa=False)
    def g_gorro(t, m, x, y, Cz, at): k = t.k; t.capa(lambda f: all(t.L[i] == 'head' and (Cz(i) > .70 or (at(i) > .0 and Cz(i) > .54)) for i in f), m, .044, .008, 1.2); t.M.torno([(.112 * k, t.top - .085 * k), (.121 * k, t.top - .075 * k), (.119 * k, t.top - .045 * k), (.108 * k, t.top - .04 * k)], m, 24, (x, y + .012 * k), tapa=False)
    def g_diadema(t, m, x, y, Cz, at): k = t.k; t.M.torno([(.112 * k, t.top - .085 * k), (.118 * k, t.top - .078 * k), (.112 * k, t.top - .062 * k)], mt('oro', '#c9a14a', rug=.35, metal=.85, bump=.05), 28, (x, y + .008 * k), tapa=False)
    def g_capucha(t, m, x, y, Cz, at):
        k = t.k; t.capa(lambda f: all(t.L[i] in ('head', 'neck') and (Cz(i) > .84 or at(i) > -.035 * k) for i in f), m, .042, .012, .9); t.bola((x, y + .13 * k, t.J['neck'].z + .02 * k), (.09 * k, .08 * k, .11 * k), m, arr=.12); t.esclavina(m, .2)
    def esclavina(t, m, L): t.manto(m, L, 0, 2 * math.pi, .035)
    def g_casco(t, m, x, y, Cz, at):
        k = t.k; ac = mt('acero', '#b4b8c0', rug=.32, metal=.85, bump=.08); t.M.torno([(.118 * k, t.top - .12 * k), (.12 * k, t.top - .06 * k), (.098 * k, t.top + .01 * k), (.05 * k, t.top + .05 * k), (.005, t.top + .066 * k)], ac, 28, (x, y + .006 * k)); t.M.torno([(.124 * k, t.top - .12 * k), (.124 * k, t.top - .095 * k)], mt('bronce', '#b08a4a', rug=.35, metal=.85, bump=.05), 28, (x, y + .006 * k), tapa=False); t.M.viga((x, y - .124 * k, t.top - .1 * k), (x, y - .128 * k, t.top - .165 * k), .022 * k, ac, .01 * k)
        t.capa(lambda f: all(t.L[i] in ('head', 'neck') and at(i) > -.05 * k and Cz(i) < .62 for i in f), mt('malla', '#7d8088', rug=.45, metal=.7, bump=1.2, esc=160), .022)
    # ---- lo que lleva
    def manto(t, m, L, a0, a1, m0=.03, orla=None):      # capa desde los hombros
        k = t.k; n = 60; z0 = t.J['neck'].z - .015 * k; F = 16; P = []; ant = None; J = t.J
        for j in range(F + 1):
            u = j / F; z = z0 - L * k * u; c, r = t.contorno(z, ('torso', 'upper', 'thigh', 'shin', 'neck') if u < .55 else ('torso', 'thigh', 'shin'), 48, m0 * k, .035 * k)
            if c is None: c, r = ant
            r = np.maximum(r, ant[1] * (1 if u > .3 else .9)) if ant else r; ant = (c, r)
            for i in range(n + 1): a = a0 + (a1 - a0) * i / n; x = (a % (2 * math.pi)) / (2 * math.pi) * 48; q = int(x) % 48; rr = r[q] * (1 - x % 1) + r[(q + 1) % 48] * (x % 1); rr += k * (.05 * u + .022 * u ** .6 * math.sin(a * 9 + .8 * math.sin(3 * a)) + .02 * u * u * math.sin(t.w * t.q + 2 * a)); P.append((c[0] + rr * math.cos(a), c[1] + rr * math.sin(a) + (.07 * k * u * u * t.q if math.sin(a) > 0 else 0), z))
        w = n + 1; t.M.pol(P, [(j * w + i, (j + 1) * w + i, (j + 1) * w + i + 1, j * w + i + 1) for j in range(F) for i in range(n)], m, True)
        if orla: t.M.pol([V3(p) * 1 + V3((p[0], p[1], 0)).normalized() * .006 for p in P[(F - 1) * w:]], [(i, w + i, w + i + 1, i + 1) for i in range(n)], orla, True)
    def l_capa(t): t.manto(tela(t.d['capa']), t.d.get('lcapa', .95), -.12, math.pi + .12, orla=tela(t.d['orla']) if 'orla' in t.d else None); k = t.k; t.bola((0, t.J['neck'].y - .1 * k, t.J['neck'].z - .035 * k), .018 * k, mt('bronce', '#c79a4a', rug=.35, metal=.85), 8, 6)
    def cesta(t, c, r, h, que=('#b5402c', '#d9a93a', '#7d9a3c')):
        mi = mt('mimbre', '#a07a45', bump=1.2, esc=70); t.M.torno([(r * .72, c.z), (r * .95, c.z + h * .5), (r, c.z + h), (r * .92, c.z + h), (r * .85, c.z + h * .6)], mi, 20, (c.x, c.y)); R = random.Random(4)
        for i in range(22): a = i * 2.4; q = r * .78 * math.sqrt(i / 22); t.bola((c.x + q * math.cos(a), c.y + q * math.sin(a), c.z + h * (1.02 + .22 * (1 - i / 22))), r * .2, mt('fruta', que[i % len(que)], rug=.5), 7, 5)
    def l_cesta(t): k = t.k; h = (t.J['l-hand'] + t.J['l-elbow']) / 2; c = V3((h.x + .05 * k, h.y - .05 * k, h.z - .20 * k)); t.cesta(c, .13 * k, .13 * k); t.M.palo(c + V3((-.12 * k, 0, .12 * k)), h + V3((0, 0, .03 * k)), .009, .009, mt('mimbre', '#a07a45')); t.M.palo(c + V3((.12 * k, 0, .12 * k)), h + V3((0, 0, .03 * k)), .009, .009, mt('mimbre', '#a07a45'))
    def l_canasto(t): k = t.k; y = max(p.y for p, l in zip(t.P, t.L) if l == 'torso' and p.z > t.wz + .2 * k); t.cesta(V3((0, y + .15 * k, t.wz + .1 * k)), .19 * k, .38 * k); [t.M.palo((q * .09 * k, y - .02, t.J['neck'].z - .06 * k), (q * .1 * k, y + .02 * k, t.wz + .2 * k), .012, .012, mt('cuero', '#4a2f1c')) for q in (-1, 1)]
    def l_saco(t): k = t.k; s = t.J['r-shoulder']; t.bola((s.x - .02 * k, s.y + .1 * k, s.z + .1 * k), (.15 * k, .29 * k, .13 * k), tela('#a88c5c', fibra=60), 18, 12, .07); t.bola((s.x - .02 * k, s.y - .17 * k, s.z + .13 * k), (.05 * k, .06 * k, .045 * k), tela('#a88c5c'), 10, 6)
    def l_lenia(t):
        k = t.k; y = max(p.y for p, l in zip(t.P, t.L) if l == 'torso' and p.z > t.wz + .2 * k); R = random.Random(2); m = mt('lena', '#6b4a2e', bump=.8)
        for i in range(17): a = i * 2.4; q = .15 * k * math.sqrt(i / 17); z = t.wz + .32 * k + q * math.sin(a); L = R.uniform(.3, .42) * k; t.M.palo((-L, y + .14 * k + q * math.cos(a), z), (L, y + .14 * k + q * math.cos(a) + R.uniform(-.03, .03), z + R.uniform(-.03, .03)), .026 * k, .02 * k, m, 8)
        for q in (-.16, .16): t.M.torno([(.168 * k, -.012), (.168 * k, .012)], mt('cuerda', '#a88c5c'), 14, (0, 0), tapa=False) if 0 else [t.M.viga(V3((q * k, y + .14 * k + .17 * k * math.cos(a), t.wz + .32 * k + .17 * k * math.sin(a))), V3((q * k, y + .14 * k + .17 * k * math.cos(a + .55), t.wz + .32 * k + .17 * k * math.sin(a + .55))), .018, mt('cuerda', '#a88c5c')) for a in [i * .524 for i in range(12)]]
    def l_baston(t): h = t.J['r-hand']; k = t.k; h = h + V3((0, -.05 * k, 0)); t.M.palo((h.x - .02, h.y - .05 * k, 0), (h.x, h.y, 1.42 * k), .016 * k, .02 * k, mt('asta', '#6b4c30', bump=.6), 9)
    def l_lanza(t):
        h = t.J['r-hand']; k = t.k; h = h + V3((0, -.05 * k, 0)); t.M.palo((h.x, h.y, .02), (h.x, h.y, 1.90 * k), .017 * k, .015 * k, mt('asta', '#6b4c30', bump=.6), 9); ac = mt('acero', '#b4b8c0', rug=.32, metal=.85, bump=.08); z = 1.90 * k; t.M.torno([(.02 * k, z - .05 * k), (.022 * k, z + .02 * k), (.045 * k, z + .08 * k), (.002, z + .26 * k)], ac, 4, (h.x, h.y), False)
    def l_cana(t):
        k = t.k; h = t.J['r-hand'] + V3((0, -.05 * t.k, 0)); a, b = h + V3((0, .35, -.2)) * k, h + V3((0, -.72, .72)) * k; t.M.palo(a, b, .016, .007, mt('asta', '#6b4c30', bump=.6), 7); t.M.palo(b, (b.x, b.y - .1, .1), .003, .003, tela('#d8d2c0'), 4)
    def l_pieles(t):      # cuello de piel sobre los hombros
        k = t.k; R = random.Random(5); a, b = t.J['l-shoulder'], t.J['r-shoulder']; c = (a + b) / 2; W = (a - b).length / 2; m = mt('pelaje', '#8d7758', bump=1.6, esc=60)
        for i in range(22): q = 2 * math.pi * i / 22; t.bola((c.x + math.cos(q) * W * 1.02, t.J['neck'].y + .02 * k + math.sin(q) * .115 * k, c.z + (.035 - .03 * abs(math.cos(q)) + R.uniform(-.01, .01)) * k), (.055 * k, .05 * k, .06 * k), m, 8, 6, arr=.35)
    def l_banco(t): z = t.asiento; t.M.torno([(.19, 0), (.17, z - .04), (.21, z - .04), (.21, z)], mt('lena', '#6b4a2e', bump=.8), 14, (0, .02))
    def l_azada(t): h = t.J['r-hand'] + V3((0, -.05 * t.k, 0)); g = t.J['l-hand'] + V3((0, -.05 * t.k, 0)); m = (h + g) / 2; u = m - (t.J['l-shoulder'] + t.J['r-shoulder']) / 2; u = (u.normalized() + V3((0, -.35, 0))).normalized(); a, b = m - u * .30, m + u * .80; t.M.palo(a, b, .017, .017, mt('asta', '#6b4c30', bump=.6), 8); t.M.viga(b, b + V3((0, u.z, -u.y)).normalized() * -.22 * (1 if u.y < 0 else -1), .16, mt('acero', '#8a8d92', rug=.4, metal=.8), .02)
    def l_red(t):
        k = t.k; R = random.Random(3); m = tela('#8f8468', fibra=30)
        s = t.J['l-shoulder']
        for i in range(46): a = R.uniform(0, 6.3); z = R.uniform(-.42, .10); e = V3((s.x + .02 + .10 * math.cos(a), s.y + .14 * math.sin(a), s.z + z * k)); t.M.palo(e, e + V3((R.uniform(-.09, .09), R.uniform(-.09, .09), R.uniform(-.16, .05))), .012, .012, m, 4)
    def l_peto(t): t.torso_banda(mt('acero', '#b4b8c0', rug=.32, metal=.85, bump=.08), .04, t.wz + .05 * t.k, t.J['neck'].z - .05 * t.k, arr=0); [t.bola(t.J[s + '-shoulder'] + V3((.02 * t.k * (1 if s == 'l' else -1), 0, .01 * t.k)), (.075 * t.k, .085 * t.k, .06 * t.k), mt('acero', '#b4b8c0', rug=.32, metal=.85, bump=.08), 14, 8) for s in 'lr']
    def l_escudo(t):
        k = t.k; h = t.J['l-hand'] * .4 + t.J['l-elbow'] * .6; c = V3((h.x + .09 * k, h.y, h.z)); n = 28; P = [c + V3((.03 * k * (1 - r * r), r * .3 * k * math.cos(a), r * .36 * k * math.sin(a))) for r in (1, .6, 0) for a in [2 * math.pi * i / n for i in range(n)]]; C = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)]; t.M.pol(P, C + [f[::-1] for f in C], mt('escudo', t.d.get('esc', '#44597a'), rug=.5), True)
        for i in range(n): t.M.viga(P[i], P[(i + 1) % n], .03 * k, mt('bronce', '#b08a4a', rug=.35, metal=.85)); 
        t.bola(c + V3((.035 * k, 0, 0)), (.03 * k, .07 * k, .07 * k), mt('bronce', '#b08a4a', rug=.35, metal=.85), 14, 8)
    def caballo(t, c, cr):      # el torso de la persona sale del pecho de un caballo que camina a su paso
        import bichos as Bi; k = t.k; M = t.M; z = t.hp + .03 * k; e = t.d.get('cabalgadura', 1); n0 = 'centauro' + c; Bi.PELO[n0] = (c, cr); Bi.BASE[n0] = 'caballo'; B = Bi.animal(n0, t.w / (2 * math.pi) if t.q else 0, 0 if t.q else None, torso=True).M; sube = 1.38 * e - z
        q = [i for i, f in enumerate(M.f) if max(M.v[j][2] for j in f) >= z - .12 * k]; M.f, M.mi, M.sm = ([L[i] for i in q] for L in (M.f, M.mi, M.sm)); M.v = [(v[0], v[1] - .50 * e, v[2] + sube) for v in M.v]; n = len(M.v)
        M.v += [(v[0] * e, v[1] * e, v[2] * e) for v in B.v]; mm = [M.m(x) for x in B.ms]; M.f += [[n + i for i in f] for f in B.f]; M.mi += [mm[i] for i in B.mi]; M.sm += B.sm
    def cierra(t):
        if t.d.get('caballo'): t.caballo(*t.d['caballo'])
        if t.d.get('vuela'): h = t.d['vuela'] + .05 * math.sin(t.w + t.d.get('gesto', 0) * .8); t.M.v = [(v[0], v[1], v[2] + h) for v in t.M.v]
        return t.M
    def fin(t, n): return t.cierra().fin(n)
PASEAN = ['aldeana', 'criada', 'labriego', 'changarin', 'viajero', 'mercader', 'viejo', 'chico', 'guardia', 'pescador']; QUIETOS = {'q.pesca': 4, 'q.sentado': 4, 'q.siembra': 8}      # cuadros de cada uno
PORTA = dict(rup=(-.2, -.45, -1), rfore=(-.05, -1, .15)); CESTA = dict(lup=(.3, -.25, -1), lfore=(-.1, -1, .1)); LANZA = dict(rup=(-.2, -.35, -1), rfore=(-.05, -1, .2), lup=(.35, -.1, -1), lfore=(.05, -.8, -.45)); HOMBRO = dict(rup=(-.45, -.35, -.55), rfore=(.15, -.15, 1)); SENT = dict(lthigh=(.16, -1, -.12), rthigh=(-.16, -1, -.12), lshin=(.02, -.12, -1), rshin=(-.02, -.02, -1))
def pueblo(c, **mas):      # el mismo elenco para todos los reinos, vestido con los colores y las prendas de cada uno
    P = c['pelos']; pi = c['piel']; G = dict(
        aldeana=dict(mujer=1, a=c['f1'], camisa=c['lino'], chaleco=c['f1'], abierto=0, falda=.1, delantal=c['lino2'], orla=c['orla'], gorro=c.get('tocado', 'cofia'), gc=c['lino'], pelo=P[0], piel=pi[0], lleva=['cesta'], brazos=CESTA, paso=.62),
        criada=dict(mujer=1, a=c['f2'], camisa=c['lino2'], chaleco=c['f2b'], abierto=1, falda=.12, orla=c['orla'], peinado='trenza', pelo=P[1], piel=pi[1], paso=.62, sem=3),
        labriego=dict(a=c['m1'], camisa=c['lino2'], chaleco=c['cuero'], b=c['calza'], saya=.3, gorro=c.get('sombrero', 'paja'), gc=c['cuero'], pelo=P[1], barba=.6, cana=.36, piel=pi[1]),
        changarin=dict(a=c['m2'], b=c['calza2'], saya=.26, manga=0, gorro='gorro', gc=c['m1'], pelo=P[2], barba=.8, lleva=['saco'], brazos=HOMBRO, inclina=8, mus=.8, piel=pi[1], paso=.85),
        viajero=dict(a=c['m3'], b=c['calza'], saya=.4, capa=c['capa2'], lcapa=.8, gorro='capucha', gc=c['capa2'], lleva=['capa', 'canasto'], pelo=P[0], barba=1, piel=pi[0]),
        mercader=dict(a=c['rico'], b=c['calza2'], saya=.62, orla=c['oro'], capa=c['capa'], lcapa=1.02, lleva=['capa', 'baston'], gorro='boina', gc=c['capa'], pelo=P[2], barba=1.2, ancho=1.1, brazos=PORTA, paso=.85, piel=pi[0]),
        viejo=dict(a=c['m3'], b=c['calza'], saya=.55, pelo='#b9b2a4', barba=2.2, lleva=['baston'], brazos=PORTA, inclina=13, alto=1.66, paso=.6, piel=pi[0], gorro='gorro', gc=c['cuero']),
        chico=dict(a=c['f2'], camisa=c['lino'], chaleco=c['m2'], b=c['calza'], saya=.22, alto=1.22, pelo=P[1], ancho=.95, bolsa=0, piel=pi[0], paso=1.05),
        guardia=dict(a=c['guardia'], b=c['calza2'], saya=.4, orla=c['oro'], gorro='casco', lleva=['peto', 'lanza', 'escudo'], pelo=P[2], cana=.4, brazos=LANZA, mus=.7, bolsa=0, paso=.9, esc=c['guardia'], piel=pi[1]),
        pescador=dict(a=c['m1'], camisa=c['lino'], b=c['calza2'], saya=.2, manga=0, gorro='gorro', gc=c['rico'], pelo=P[2], barba=1.1, lleva=['red'], cana=.4, piel=pi[1]))
    G.update({k: {**G[k], **v} for k, v in mas.items()}); q = lambda k, **v: {**G[k], **v}
    G.update({'q.pesca': q('pescador', lleva=['cana']), 'q.sentado': q('viejo', saya=0, lleva=['banco'], piernas_p=SENT, inclina=6), 'q.siembra': q('labriego', lleva=['azada'])}); return G
def cuadro(G, k, f):      # la ropa y la pose de un cuadro: 'labriego' camina, 'labriego.h' habla y saluda, 'q.*' hace su tarea
    if k[-2:] == '.h': return {**G[k[:-2]], 'gesto': f}, None
    if k == 'q.pesca': a = (0, .12, .3, .12)[f]; return {**G[k], 'inclina': 3 - 6 * a, 'brazos': dict(rup=(-.15, -.5, -1), rfore=(.1, -1, .15 + a), lup=(.2, -.5, -1), lfore=(-.35, -1, a))}, None
    if k == 'q.sentado': return {**G[k], 'gesto': f, 'inclina': 6 - 2 * f}, None
    if k == 'q.siembra': a = .5 - .5 * math.cos(2 * math.pi * f / 8); a = a ** .7; return {**G[k], 'inclina': 30 - 24 * a, 'brazos': dict(rup=(-.1, -.8 - .5 * a, -1 + 1.0 * a), rfore=(.15, -1, -.8 + 1.7 * a), lup=(.1, -.5 - .5 * a, -1 + .5 * a), lfore=(-.3, -.8, -.7 + 1.3 * a))}, None
    return G[k], f / NF
def elfos(c):      # altos y finos, sin barba, pelo largo y orejas en punta
    E = dict(orejas=1, barba=0, cana=0, ancho=.92); H = {**E, 'alto': 1.86, 'mus': .35, 'peinado': 'largo'}; M_ = dict(orejas=1, alto=1.76, ancho=.94, peinado='largo', falda=.14)
    return pueblo(c, aldeana={**M_, 'gorro': 'diadema'}, criada={**M_, 'peinado': 'trenza'}, labriego={**H, 'gorro': 'paja'}, changarin={**H, 'manga': 1, 'gorro': None}, viajero=H, mercader={**H, 'gorro': 'diadema', 'saya': .78}, viejo={**H, 'gorro': 'diadema', 'saya': .95, 'alto': 1.8, 'pelo': '#d9d6cc', 'inclina': 8}, chico=dict(orejas=1), guardia={**H, 'pelo': c['pelos'][0]}, pescador={**H, 'gorro': None, 'manga': 1})
def durnos(c):      # bajos y anchos, de barba larga trenzada y cuello de piel
    H = dict(alto=1.42, ancho=1.34, mus=.85, cana=.38); M_ = dict(alto=1.34, ancho=1.24, peinado='trenza', manga=1, falda=.19); L = lambda *q: ['pieles', *q]
    return pueblo(c, aldeana={**M_, 'lleva': L('cesta')}, criada={**M_, 'lleva': L()}, labriego={**H, 'barba': 2.2, 'gorro': 'gorro', 'gc': c['piel_g']}, changarin={**H, 'barba': 2.4, 'manga': 1, 'gorro': None}, viajero={**H, 'barba': 2.4, 'lleva': L('capa', 'canasto')}, mercader={**H, 'ancho': 1.42, 'barba': 2.8, 'gorro': 'gorro', 'gc': c['piel_g'], 'lleva': L('capa', 'baston')},
        viejo={**H, 'alto': 1.38, 'barba': 3.4, 'pelo': '#d8d4c8', 'saya': .6, 'lleva': L('baston')}, chico=dict(alto=1.02, ancho=1.12, gorro='gorro', gc=c['piel_g'], manga=1), guardia={**H, 'ancho': 1.22, 'barba': 2.6, 'lleva': L('peto', 'lanza', 'escudo')}, pescador={**H, 'barba': 2.2, 'manga': 1, 'gc': c['piel_g']})
def grauls(c):      # la gente de la ceniza: piel gris, altos y encorvados, ropa quemada y capuchas
    H = dict(alto=1.88, ancho=1.06, mus=.65, inclina=9, barba=0); M_ = dict(alto=1.74, inclina=7, gorro='capucha')
    return pueblo(c, aldeana={**M_, 'gc': c['f1'], 'delantal': c['m3']}, criada={**M_, 'gc': c['capa2']}, labriego={**H, 'gorro': 'capucha', 'gc': c['m1']}, changarin={**H, 'gorro': None, 'peinado': 'calvo', 'mus': .95, 'ancho': 1.16}, viajero=H, mercader={**H, 'gorro': 'capucha', 'gc': c['rico'], 'saya': .8}, viejo={**H, 'alto': 1.76, 'inclina': 17, 'peinado': 'calvo', 'gorro': None, 'saya': .85}, guardia={**H, 'mus': .9, 'ancho': 1.14, 'inclina': 5}, pescador={**H, 'gorro': None, 'peinado': 'calvo'})
def trols(c):      # grandes, encorvados, de piel verde, orejas largas y colmillos
    E = dict(orejas=1.5, nariz=1.7, colmillos=1, cabeza=1.12, barba=0); H = {**E, 'alto': 2.16, 'ancho': 1.24, 'mus': 1, 'inclina': 13, 'cana': 0, 'manga': 0, 'gorro': None, 'peinado': 'corto'}; M_ = {**E, 'alto': 1.98, 'ancho': 1.16, 'inclina': 9, 'manga': 0, 'nariz': 1.4}; L = lambda *q: ['pieles', *q]
    return pueblo(c, aldeana={**M_, 'gorro': None, 'peinado': 'rodete', 'lleva': L('cesta')}, criada=M_, labriego=H, changarin={**H, 'peinado': 'calvo', 'inclina': 16}, viajero={**H, 'gorro': 'capucha'}, mercader={**H, 'manga': 1, 'lleva': L('capa', 'baston')}, viejo={**H, 'alto': 2.0, 'inclina': 20, 'peinado': 'calvo'}, chico={**E, 'alto': 1.4, 'ancho': 1.1, 'manga': 0}, guardia={**H, 'inclina': 8, 'gorro': 'casco', 'lleva': L('peto', 'lanza', 'escudo')}, pescador={**H, 'peinado': 'calvo'})
def gnomos(c):      # petisos, cabezones, de gorro en punta y nariz redonda
    E = dict(cabeza=1.42, nariz=1.9); H = {**E, 'alto': 1.12, 'ancho': 1.28, 'cana': .36, 'gorro': 'punta', 'manga': 1}; M_ = {**E, 'nariz': 1.4, 'alto': 1.08, 'ancho': 1.2, 'gorro': 'punta', 'falda': .2, 'manga': 1}
    return pueblo(c, aldeana={**M_, 'gc': c['rico'], 'peinado': 'trenza'}, criada={**M_, 'gc': c['m2']}, labriego={**H, 'barba': 2, 'gc': c['m2']}, changarin={**H, 'barba': 2.2, 'gc': c['f2']}, viajero={**H, 'barba': 1.8, 'gc': c['capa']}, mercader={**H, 'barba': 2.6, 'gc': c['rico'], 'ancho': 1.36}, viejo={**H, 'barba': 3.2, 'gc': c['capa'], 'pelo': '#e4e0d6'}, chico={**E, 'alto': .84, 'ancho': 1.1, 'nariz': 1.3, 'gorro': 'punta', 'gc': c['f1']}, guardia={**H, 'gorro': 'casco', 'barba': 2}, pescador={**H, 'barba': 2, 'gc': c['f1']})
def hadas(c):      # livianas, con alas que baten y flores en el pelo
    E = dict(orejas=.9, barba=0, cana=0, ancho=.88, mus=.25); A = ('#cfe4ff', '#f0c8f0', '#d8c8ff', '#c8f4e4'); H = {**E, 'alto': 1.5, 'peinado': 'largo', 'gorro': None, 'manga': 1}; M_ = {**E, 'alto': 1.46, 'peinado': 'largo', 'gorro': 'flor', 'falda': .22}
    return pueblo(c, aldeana={**M_, 'alas': A[0]}, criada={**M_, 'alas': A[1], 'gorro': None}, labriego={**H, 'alas': A[3], 'gorro': 'flor'}, changarin={**H, 'alas': A[2]}, viajero={**H, 'alas': A[0], 'lleva': ['cesta'], 'brazos': CESTA}, mercader={**H, 'alas': A[1], 'saya': .8, 'lleva': ['baston'], 'gorro': 'diadema'}, viejo={**H, 'alas': A[2], 'saya': .95, 'pelo': '#e6e2ee', 'inclina': 6, 'gorro': 'diadema'}, chico={**E, 'alto': 1.05, 'alas': A[3]}, guardia={**H, 'alas': A[0], 'lleva': ['lanza', 'escudo'], 'gorro': 'diadema'}, pescador={**H, 'alas': A[3]})
def centauros(c):      # torso de persona y cuerpo de caballo
    P = [('#5a3520', '#22160f'), ('#8a5c34', '#2b1a10'), ('#3a2c24', '#17100b'), ('#b08a5c', '#e0d0b0'), ('#8c8478', '#3a3430')]; h = lambda i, **k: {'caballo': P[i], 'paso': .8, 'inclina': 1, 'cana': 0, 'bolsa': 0, 'saya': .2, **k}; M_ = dict(falda=0, peinado='largo', gorro=None, delantal=None, lleva=[])
    return pueblo(c, aldeana=h(3, **M_, brazos={}), criada=h(1, **{**M_, 'peinado': 'trenza'}), labriego=h(0, gorro=None, peinado='largo', manga=0), changarin=h(2, gorro=None, manga=0), viajero=h(1, lleva=['capa'], lcapa=.5), mercader=h(4, lleva=['capa'], lcapa=.5, gorro='diadema', saya=.24, brazos={}), viejo=h(4, lleva=[], brazos={}, gorro=None, peinado='largo'), chico=h(3, alto=1.3, cabalgadura=.68), guardia=h(2, ancho=1.1), pescador=h(0, gorro=None))
def gigantes(c):      # escarcha: enormes, de piel azulada y barba blanca
    H = dict(alto=2.75, ancho=1.2, mus=.95, cana=.4, cabeza=.94, manga=0, inclina=5); M_ = dict(alto=2.55, ancho=1.12, peinado='trenza', gorro=None); L = lambda *q: ['pieles', *q]
    return pueblo(c, aldeana={**M_, 'lleva': L('cesta')}, criada={**M_, 'lleva': L()}, labriego={**H, 'barba': 2.2, 'gorro': None, 'lleva': L()}, changarin={**H, 'barba': 1.6, 'gorro': None, 'peinado': 'calvo'}, viajero={**H, 'barba': 2, 'lleva': L('capa', 'canasto')}, mercader={**H, 'barba': 2.6, 'gorro': 'diadema', 'lleva': L('capa', 'baston')}, viejo={**H, 'alto': 2.55, 'barba': 3.2, 'gorro': None, 'inclina': 12, 'lleva': L('baston')}, chico=dict(alto=1.7, ancho=1.05), guardia={**H, 'barba': 2, 'lleva': L('peto', 'lanza', 'escudo')}, pescador={**H, 'barba': 1.8, 'gorro': None})
def tritones(c):      # piel de mar, cresta y orejas de aleta, descalzos
    E = dict(orejas=1.2, barba=0, cana=0, bota=c['piel'][0], gorro=None); H = {**E, 'alto': 1.82, 'cresta': c['aleta'], 'peinado': 'calvo', 'manga': 0, 'mus': .7}; M_ = {**E, 'alto': 1.72, 'peinado': 'largo', 'falda': .16, 'manga': 0, 'gorro': 'diadema'}
    return pueblo(c, aldeana=M_, criada={**M_, 'peinado': 'trenza', 'cresta': c['aleta'], 'gorro': None}, labriego=H, changarin=H, viajero={**H, 'cresta': c['aleta2']}, mercader={**H, 'cresta': c['aleta2'], 'gorro': 'diadema'}, viejo={**H, 'saya': .85, 'cresta': '#d8cfc4'}, chico={**E, 'cresta': c['aleta'], 'peinado': 'calvo', 'manga': 0}, guardia={**H, 'cresta': c['aleta2'], 'lleva': ['peto', 'lanza', 'escudo']}, pescador=H)
GENTE = dict(
    troll=trols(dict(lino='#9a8a68', lino2='#857652', f1='#6b4a30', f2='#5a5236', f2b='#4a3524', m1='#6e5434', m2='#54462e', m3='#4c4a34', calza='#463828', calza2='#382e22', cuero='#5a3c22', rico='#7a3d24', capa='#4a3f2c', capa2='#54492f', orla='#b39a62', oro='#a88a4c', guardia='#5c4a30', pelos=['#2c2418', '#5a3a1c', '#1f1a14'], piel=['#7d8c5c', '#6a7c54'])),
    gnomo=gnomos(dict(lino='#e6dabc', lino2='#d0bf98', f1='#3f7a6a', f2='#b0642c', f2b='#5a3a2a', m1='#8a6a38', m2='#3a6a86', m3='#7a4a34', calza='#5c4a34', calza2='#3e3630', cuero='#6e4424', rico='#a8322a', capa='#6a3a6a', capa2='#4a6a40', orla='#d0a850', oro='#d0a044', guardia='#7a4a2c', pelos=['#b8642c', '#7a4a28', '#d8cbb0'], piel=['#d6a07c', '#c88f6a'])),
    hada=hadas(dict(lino='#f0e6ee', lino2='#dccfe0', f1='#b06aa8', f2='#6aa886', f2b='#8a5a9a', m1='#7aa85a', m2='#5a8ab0', m3='#8a78b8', calza='#8a7a6a', calza2='#6a5a7a', cuero='#7a5a48', rico='#8a4a9a', capa='#7a5aa8', capa2='#5a8a6a', orla='#f0d890', oro='#e0c070', guardia='#5a6ab0', pelos=['#e8c890', '#d88aa8', '#a88ad0'], piel=['#e2b8a0', '#d0a08a'])),
    centauro=centauros(dict(lino='#d8c49a', lino2='#c0a878', f1='#a04a28', f2='#c08038', f2b='#7a3420', m1='#9a5a30', m2='#7a5030', m3='#8a4028', calza='#5a4028', calza2='#4a3424', cuero='#6e3e20', rico='#9a2f1e', capa='#a8461f', capa2='#b0702c', orla='#e0b054', oro='#c8943c', guardia='#8a3820', pelos=['#2c1c12', '#5a3418', '#1a120e'], piel=['#b47c54', '#9a6440'])),
    gigante=gigantes(dict(lino='#b8bcc0', lino2='#989ca4', f1='#4a5c70', f2='#5c5650', f2b='#3c4450', m1='#5a5650', m2='#48505c', m3='#4c4844', calza='#443e3a', calza2='#34343a', cuero='#4c3a2e', rico='#2f5a7c', capa='#3c4c60', capa2='#5a6068', orla='#a8c4d8', oro='#a4b4c0', guardia='#44607c', pelos=['#d4dade', '#a8b0b8', '#e4e8ea'], piel=['#a9b8c4', '#96a8b8'])),
    triton=tritones(dict(aleta='#e0705a', aleta2='#e8a04a', lino='#e2dccc', lino2='#c4d0c4', f1='#d08a86', f2='#4a8a94', f2b='#b0606a', m1='#5a8a7a', m2='#3a6a7c', m3='#6a7a9a', calza='#4a6a68', calza2='#345058', cuero='#8a6a50', rico='#b0506a', capa='#2f6a80', capa2='#5a8a80', orla='#f0d8b0', oro='#e0b868', guardia='#2a5a74', pelos=['#2f5a48', '#c0584a', '#1f3f48'], piel=['#6fa79c', '#5a93a0'])),
    khardun=durnos(dict(lino='#b9ab92', lino2='#a39478', f1='#5c4436', f2='#6e4a34', f2b='#43362c', m1='#6a5138', m2='#5a5448', m3='#4b4640', calza='#4a3d30', calza2='#38322c', cuero='#5a3c26', piel_g='#8d7758', rico='#7a3b26', capa='#5c5148', capa2='#6b5640', orla='#a98a55', oro='#a88a4c', guardia='#54565a', pelos=['#a8582c', '#7a4424', '#4a2f20'], piel=['#c99577', '#b98364'])),
    eldwen=elfos(dict(lino='#dcd8c2', lino2='#c5c4a6', f1='#4f6b4c', f2='#6d7a4a', f2b='#5b4632', m1='#6f7d4c', m2='#4c6a5c', m3='#5b5a40', calza='#5b4c38', calza2='#463c30', cuero='#6b4a2e', rico='#2f6a66', capa='#3c5a3a', capa2='#4a5a34', orla='#c3a860', oro='#c9a14a', guardia='#2f625c', pelos=['#c9a868', '#8a5a34', '#5a3a24'], piel=['#d0a585', '#c0906c'])),
    thalyr=elfos(dict(lino='#e4e2d6', lino2='#c9ced0', f1='#4c6d84', f2='#7a87a0', f2b='#3f5a5c', m1='#6c8088', m2='#3f6b66', m3='#59627c', calza='#56524a', calza2='#3e4448', cuero='#6e5a44', rico='#3d4f86', capa='#2f5f62', capa2='#5a6a78', orla='#c9c4a4', oro='#cfb468', guardia='#2f6a4c', pelos=['#d8cfae', '#b9a27a', '#4a3c34'], piel=['#d9b498', '#c79a7c'])),
    durnhal=durnos(dict(lino='#b0a288', lino2='#8f8068', f1='#7a5530', f2='#5b4a3c', f2b='#3c3530', m1='#6e4c2c', m2='#4a4440', m3='#5a4634', calza='#3f362e', calza2='#2f2a28', cuero='#4c301e', piel_g='#6a5138', rico='#a07424', capa='#4a3c34', capa2='#5c4630', orla='#c08a3c', oro='#c9963c', guardia='#8a6428', pelos=['#5a3a24', '#8a4a24', '#2f221a'], piel=['#b98364', '#a87052'])),
    varn=pueblo(dict(lino='#d3c8b2', lino2='#b3a78e', f1='#7c332c', f2='#5f5a56', f2b='#4a2a26', m1='#7a5a3c', m2='#54524e', m3='#6b3a30', calza='#4e443a', calza2='#38343a', cuero='#5a3824', rico='#8c2a24', capa='#5c2420', capa2='#4c4844', orla='#a88a54', oro='#b8924c', guardia='#8c2a26', pelos=['#5a3c24', '#7a5230', '#2a1e18'], piel=['#c4926e', '#b27e5a'])),
    myrr=pueblo(dict(lino='#ebe2cc', lino2='#d8c8a4', f1='#7a4f94', f2='#b0713c', f2b='#5a3a68', m1='#c09a5a', m2='#5a7488', m3='#8a5a3c', calza='#74624a', calza2='#4a3f40', cuero='#74482c', rico='#6a3a8c', capa='#5a2f72', capa2='#7a6040', orla='#d8b25a', oro='#d0a044', guardia='#5c3a80', pelos=['#33221a', '#5a3822', '#1c1512'], piel=['#b67c56', '#8f5c3e']), pescador=dict(gc='#5c3a80'), viajero=dict(gorro='paja', capa='#7a6040'), labriego=dict(gorro='paja')),
    umbral=grauls(dict(lino='#6e655c', lino2='#5a524c', f1='#4a3a3c', f2='#5c3430', f2b='#2f2828', m1='#54463a', m2='#3f3c3e', m3='#4a3434', calza='#38322e', calza2='#282426', cuero='#3c2a20', rico='#5a1f22', capa='#2c2428', capa2='#3e3430', orla='#8a4a2c', oro='#8c5a34', guardia='#34282c', pelos=['#1c1816', '#2a2220', '#4a4642'], piel=['#8f8a80', '#7c766e'])),
    aldric=pueblo(dict(lino='#ddd2b8', lino2='#cbbb98', f1='#55646f', f2='#7a4a3a', f2b='#4a3a2c', m1='#8f6d40', m2='#5d6448', m3='#5a5148', calza='#5a4a38', calza2='#3f3a38', cuero='#6b4029', rico='#6e3438', capa='#3a4a62', capa2='#5b4a34', orla='#b3924f', oro='#b98f45', guardia='#465874', pelos=['#6b4424', '#8a5f34', '#33231a'], piel=['#c08d6a', '#b57f5a'])),
    saltmar=pueblo(dict(lino='#e6dcc6', lino2='#d6c8a8', f1='#4d7072', f2='#a0664a', f2b='#6a4450', m1='#c2a368', m2='#5f7d7a', m3='#8a5a44', calza='#7a6a4e', calza2='#4a4038', cuero='#7a4a2e', rico='#70394a', capa='#45666a', capa2='#6a5a40', orla='#d0b070', oro='#c79a4a', guardia='#663848', pelos=['#3a2418', '#54341f', '#1f1611'], piel=['#b9805a', '#a56d47']), pescador=dict(peinado='corto', gc='#8a2f3a'), viajero=dict(gorro='paja', capa='#6a5a40')))
import razas; razas.aplica(globals())
def giro(d): return math.radians(d * 45 + 135)      # rumbo en pantalla: 0 derecha, 2 al fondo
def lamina(s, sal, pueblo, filas, nd=8):      # filas: [(quién, [cuadros])], todas con la misma cantidad
    CEL = tuple(v * PPM // 54 for v in CELG) if pueblo in GRANDE else globals()['CEL']; G = GENTE[pueblo]; nf = len(filas[0][1]); cols = nf * 2; W, H = CEL[0] * cols, CEL[1] * (len(filas) * nd // 2); cw, ch = CEL[0] / PPM, CEL[1] / PPM
    for t, (q, cu) in enumerate(filas):
        for i, f in enumerate(cu):
            d, fase = cuadro(G, q, f); me = Traje(d, fase).fin(q)
            for d in range(nd): c = d % 2 * nf + i; r = t * nd // 2 + d // 2; poner(s, me, S((c + PIE[0]) * cw - W / PPM / 2, (H / PPM / 2 - (r + 1 - PIE[1]) * ch) / SE), giro(d if nd == 8 else (6, 3)[d]))
        print(q, len(me.vertices), flush=True)
    camara(s, 0, 0, max(W, H) / PPM, W, H); s.render.filepath = sal; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':      # uso: python vecinos.py <salida.png> <pueblo> pasean|hablan|quietos     (con VER=3 sale una prueba de cerca)
    sal, gente, que = sys.argv[1:4]; s = escena(32); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; ver = int(os.environ.get('VER', 0))
    fi = [(q, list(range(NF))) for q in PASEAN] if que == 'pasean' else [(q + '.h', list(range(8))) for q in PASEAN] if que == 'hablan' else [(q, [i % n for i in range(8)]) for q, n in QUIETOS.items()]
    if ver: CEL = (CEL[0] * ver, CEL[1] * ver); PPM *= ver; n = int(os.environ.get('CUADRO', 0)); lamina(s, sal, gente, [(q, [cu[(1 + n) % len(cu)], cu[(5 + n) % len(cu)]]) for q, cu in fi], 2)
    else: lamina(s, sal, gente, fi)
