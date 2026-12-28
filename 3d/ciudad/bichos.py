# Animales de los corrales de «Ver ciudad» en 3D: oveja, vaca y caballo, caminando y pastando, en ocho rumbos.
# También las bestias de carga y de tiro, y las carretas con sus ruedas.
# uso: python bichos.py <salida.png> corral|carga|carros      (los empaqueta figuras.py)
import sys, os; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import vecinos as W; from vecinos import *
CELB = (168, 136); PIEB = (.5, .27); NA, NP = 8, 6      # cuadros caminando y pastando
def pinta(n, fondo, mancha, esc=1.1, corte=.5, pelo=70):      # pelaje con manchas de borde limpio
    if n in W.mats: return W.mats[n]
    m = tela(fondo, rug=.8); m = m.copy(); m.name = n; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']; v = P.inputs['Base Color'].links[0].from_socket; co = N.new('ShaderNodeTexCoord'); t = N.new('ShaderNodeTexNoise'); t.noise_dimensions = '4D'; t.inputs['W'].default_value = 3.7; t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = 3; L.new(co.outputs['Object'], t.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = corte - .015; r.inputs['From Max'].default_value = corte + .015; L.new(t.outputs[0], r.inputs['Value']); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs[0], x.inputs[0]); L.new(v, x.inputs[6]); x.inputs[7].default_value = lin(mancha); L.new(x.outputs[2], P.inputs['Base Color']); W.mats[n] = m; return m
def cr(P, t):
    n = len(P) - 1; t = max(0, min(1, t)) * n; i = min(int(t), n - 1); u = t - i; p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]; return [.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3)]
class Bicho:
    def __init__(s): s.M = Malla(5)
    def tubo(s, pts, m, n=22, k=16, forma=None):      # pts: (x, y, z, medio ancho, medio alto)
        P = []
        for i in range(n):
            t = i / (n - 1); x, y, z, a, b = cr(pts, t); p, q = V3(cr(pts, t - .02)[:3]), V3(cr(pts, t + .02)[:3]); T = (q - p).normalized(); A = V3((1, 0, 0)); B = A.cross(T).normalized(); A = T.cross(B).normalized()
            for j in range(k): g = 2 * math.pi * j / k; ca, sa = math.cos(g), math.sin(g); f = forma(t, ca, sa) if forma else 1; P.append(V3((x, y, z)) + A * a * sa * f + B * b * ca * f)
        C = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(range(k))[::-1], tuple(range((n - 1) * k, n * k))]; s.M.pol(P, C, m, True); return P
    def bola(s, c, r, m, n=10, k=7): Traje.bola(s, c, r, m, n, k)
    def pata(s, x, y, z, seg, ang, r, m, casco, dz=0):      # seg: largos; ang: ángulo de cada hueso (0 = abajo, + = adelante); r: grosor en cada junta
        p = [V3((x, y, z))]
        for l, a in zip(seg, ang): p.append(p[-1] + V3((0, -math.sin(a), -math.cos(a))) * l)
        s.tubo([(q.x, q.y, q.z, a * .8, a) for q, a in zip(p, r)], m, 16, 10); e = p[-1]; h = casco[1]; P = [(e.x + q * casco[0] * math.cos(g), e.y - casco[0] * .25 + q * casco[0] * 1.25 * math.sin(g), e.z + zz) for q, zz in ((1.1, -h), (.85, .01)) for g in [math.pi * j / 6 for j in range(12)]]; s.M.pol(P, [(j, (j + 1) % 12, 12 + (j + 1) % 12, 12 + j) for j in range(12)] + [tuple(range(12))[::-1], tuple(range(12, 24))], casco[2]); return e
def dobla(p, a, c):      # el cuello se curva: la base queda fija en el cuerpo y el giro crece hacia la cabeza
    p = V3(p); l = max(0, -(p.y - c.y)) + max(0, p.z - c.z); return giraX(p, a * min(1, l / dobla.L) ** .8, c)
dobla.L = .4
def giraX(p, a, c): d = p - c; ca, sa = math.cos(a), math.sin(a); return V3((p.x, c.y + d.y * ca - d.z * sa, c.z + d.y * sa + d.z * ca))
def marcha(f, i, amp, tras):      # i: 0..3 pata; paso de cuatro tiempos
    ph = 2 * math.pi * (f + (.0, .5, .25, .75)[i]); sw = max(0, math.cos(ph + .35)) ** 1.5; return amp * math.sin(ph), sw
BASE = dict(mula='caballo', burro='caballo', carguero='caballo', tiro='caballo', buey='vaca'); PELO = dict(mula=('#3f2c1f', '#1a120c'), burro=('#6b645a', '#2a2420'), carguero=('#7a5a38', '#2b1a10'), tiro=('#3a251a', '#17100b'))
def carga(s, k):      # albardas, bultos y arreos
    cu = mt('cuero', '#4a2f1c'); mi = mt('mimbre', '#8a6a3c', bump=1.2, esc=70); lo = tela('#a8946a', fibra=50); R = random.Random(len(k)); v = k == 'buey'
    if k in ('tiro', 'buey'):
        if v: s.M.palo((-.62, -.72, 1.46), (.62, -.72, 1.46), .07, .07, mt('yugo', '#5a3d26', bump=.6), 10)
        else: s.tubo([(0, -.60 + .12 * math.cos(a), 1.22 + .36 * math.sin(a), .07, .07) for a in ()] or [(0, -.50, 1.24, .30, .37), (0, -.60, 1.28, .28, .35)], cu, 5, 20)
        for q in (-1, 1): s.M.viga((q * .36, -.6, 1.10), (q * .42, 1.2, .95), .05, cu, .03)
        return
    s.tubo([(0, .42, 1.13, .315, .345), (0, .0, 1.09, .335, .36), (0, -.30, 1.13, .305, .345)], tela('#7a3b30', fibra=50), 8, 22)
    for q in (-1, 1):
        if k == 'mula': [s.bola((q * .50, y, z), (.17, .24, .20), lo if (i + q) % 2 else tela('#8c7a58', fibra=50), 14, 10) for i, (y, z) in enumerate(((.24, 1.02), (-.18, 1.04), (.03, 1.30)))]
        else: s.M.torno([(.15, .74), (.22, .95), (.25, 1.2), (.22, 1.2), (.19, 1.05)], mi, 18, (q * .50, .04)); [s.bola((q * .50 + .15 * math.cos(i * 2.4) * math.sqrt(i / 14), .04 + .15 * math.sin(i * 2.4) * math.sqrt(i / 14), 1.2), (.06, .06, .06), mt('fruta', ('#b5402c', '#c98a2c', '#7d9a3c')[(i + (k == 'burro')) % 3], rug=.5), 7, 5) for i in range(15)]
    if k == 'carguero': s.bola((0, .05, 1.52), (.30, .36, .16), lo, 18, 10); [s.M.viga((x, -.28, 1.55), (x, .38, 1.55), .02, cu) for x in (-.1, .1)]
    [s.tubo([(.0 + .345 * math.sin(a) * 1.0, y, 1.10 + .37 * math.cos(a), .018, .018) for a in [math.pi * 2 * j / 14 for j in range(15)]], cu, 28, 5) for y in (-.22, .30)]
def carreta(k, f):
    s = Bicho(); M = s.M; ma = mt('madera_c', '#6b4a30', bump=.8, esc=20); ta = mt('tabla_c', '#8a6846', bump=.7, esc=16); hi = mt('hierro_c', '#3a3836', rug=.5, metal=.6); R = 0.62; g = -f * math.pi / 6; L = 1.15
    for i in range(6): x = -.58 + (i + .5) * 1.16 / 6; M.cubo(x - .092, x + .092, -L, L, .80, .85, ta)
    for q in (-1, 1):
        for z in (.90, 1.08, 1.26): M.viga((q * .60, -L, z), (q * (.60 + (z - .9) * .2), L, z), .035, ta, .15)
        for y in (-1.05, -.35, .35, 1.05): M.palo((q * .62, y, .78), (q * .70, y, 1.40), .032, .028, ma)
        M.palo((q * .48, L, .80), (q * .42, -3.35, .98), .05, .035, ma, 9); C = V3((q * .80, 0, R)); p = lambda a, r: C + V3((0, math.cos(a) * r, math.sin(a) * r)); n = 24
        for i in range(n): a, b = [2 * math.pi * j / n for j in (i, i + 1)]; M.viga(p(a, R - .05), p(b, R - .05), .09, ma, .09); M.viga(p(a, R - .004), p(b, R - .004), .10, hi, .014)
        for i in range(12): M.palo(C, p(g + math.pi * i / 6, R - .08), .03, .024, ta, 6)
        M.palo(C - V3((.13, 0, 0)), C + V3((.11, 0, 0)), .09, .07, ma, 12)
    M.palo((-.8, 0, R), (.8, 0, R), .045, .045, ma); [M.viga((-.62, y, z), (.62, y, z), .035, ta, .15) for y in (-L, L) for z in (.90, 1.08, 1.26)]
    if k == 'barriles':
        for x, y in ((-.3, -.72), (.3, -.70), (-.29, 0), (.31, .02), (-.3, .72), (.3, .7)): M.torno([(.23, .86), (.285, 1.12), (.29, 1.26), (.285, 1.4), (.23, 1.66), (.20, 1.64), (.005, 1.64)], mt('duela', '#7a5634', bump=.9, esc=18), 18, (x, y)); [M.torno([(.262, z - .03), (.292, z + .03)], hi, 18, (x, y), tapa=False) for z in (1.02, 1.5)]
    if k == 'verduras':
        Q = random.Random(4)
        for i in range(210): x, y = Q.uniform(-.52, .52), Q.uniform(-1.02, 1.02); e = 1 - (x / .62) ** 2; c = min(3, int((y + 1.05) / .53)); r_ = (.075, .10, .07, .085)[c]; s.bola((x, y, .95 + e * .42 + Q.uniform(-.05, .05)), (r_, r_, r_ * .9), mt('v%d' % c, ('#c2602a', '#7f9a45', '#b03a28', '#cfae4a')[c], rug=.6), 8, 6)
    if k == 'toldo':
        lo = tela('#d9ccb0', fibra=45); n = 16; F = 22; P = []
        for j in range(F + 1):
            y = -L - .12 + (2 * L + .24) * j / F; hu = .06 * abs(math.sin(math.pi * j / F * 4))
            for i in range(n + 1): a = math.pi * i / n; P.append(((.74 - hu * .6) * math.cos(a), y, 1.22 + (.95 - hu) * math.sin(a) ** .85))
        C = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(F) for i in range(n)]; M.pol(P, C, lo, True); [s.bola((x, y, 1.05), (.24, .26, .22), tela('#a08a60', fibra=50), 12, 8) for x, y in ((-.28, -.85), (.26, -.8), (-.24, .85), (.28, .8), (0, 0))]
    return s
def cabeza_caballo(s, c, lm, pasta, pelo, crin, osc, oj, R):      # cuello, cabeza y crin
    a = (1.62 if pasta else .0) + lm; G = lambda p: dobla(c + V3(p), a, c); s.tubo([(0, -.30, 1.14, .15, .18), (*G((0, .12, -.05)), .17, .25), (*G((0, -.02, .10)), .145, .225), (*G((0, -.18, .32)), .105, .165), (*G((0, -.30, .50)), .08, .115)], pelo, 18, 16); b = G((0, -.29, .52)); h = a * .42 + .80; F = lambda p: giraX(b + V3(p), h, b)
    s.tubo([(*F((0, .10, -.02)), .05, .06), (*F((0, .02, .0)), .09, .115), (*F((0, -.12, -.015)), .085, .115), (*F((0, -.28, .0)), .058, .075), (*F((0, -.42, .0)), .055, .062), (*F((0, -.49, -.005)), .03, .035)], pelo, 20, 14); s.tubo([(*F((0, .0, .115)), .02, .008), (*F((0, -.14, .10)), .03, .012), (*F((0, -.34, .072)), .02, .008)], tela('#efe6d6', rug=.7), 8, 8)
    for q in (-1, 1): e = F((q * .05, .06, .09)); s.tubo([(*e, .025, .02), (*(e + (F((q * .02, .01, .06)) - F((0, 0, 0))) * oj), .024, .016), (*(e + (F((q * .03, .0, .13)) - F((0, 0, 0))) * oj), .004, .004)], pelo, 7, 8); s.bola(F((q * .083, -.07, .045)), .019, osc, 7, 5)
    for i in range(26): t = i / 25; g = G((0, .10 - .42 * t + .10, .20 + .42 * t + .03 * math.sin(3 * t))); d = 1; s.tubo([(g.x, g.y, g.z, .02, .035), (g.x + .10, g.y + .02, g.z - .05, .02, .04), (g.x + .135, g.y + .03 + R.uniform(-.02, .02), g.z - .2 + R.uniform(-.04, .04), .006, .012)], crin, 6, 6)
def animal(k0, f, pasta, torso=False):      # torso: el cuerpo sin cuello, para el centauro (pasta=None: parado)
    s = Bicho(); k = BASE.get(k0, k0); am = 0 if pasta or pasta is None else 1; w = 2 * math.pi * f; osc = mt('ojo', '#14100c', rug=.2, bump=0)
    D = dict(oveja=dict(L=.42, z=.60, zp=.46, seg=(.18, .16, .10), r=(.075, .045, .03, .032), casco=(.034, .04, mt('pezu', '#2a221c')), ax=.12, amp=.30, cuello=(0, -.44, .72)),
             vaca=dict(L=.78, z=1.0, zp=.86, seg=(.36, .30, .17), r=(.17, .095, .055, .06), casco=(.068, .07, mt('pezu', '#2a221c')), ax=.20, amp=.30, cuello=(0, -.86, 1.16)),
             caballo=dict(L=.62, z=1.15, zp=1.0, seg=(.42, .34, .20), r=(.16, .085, .046, .055), casco=(.062, .07, mt('pezu', '#2a221c')), ax=.17, amp=.34, cuello=(0, -.62, 1.28)))[k]
    pelo = dict(oveja=lambda: mt('hocico', '#3a302a', rug=.8), vaca=lambda: tela('#8a6a48', rug=.8) if k0 == 'buey' else pinta('vaca', '#4f2e1f', '#d9ccb4', .95, .535), caballo=lambda: tela(PELO.get(k0, ('#4e2f1c',))[0], rug=.55))[k](); lana = tela('#cfc3a8', fibra=40); crin = mt('crin', PELO.get(k0, (0, '#22160f'))[1], rug=.7, bump=.9, esc=60); caña = {'oveja': pelo, 'vaca': pelo, 'caballo': pelo}[k]; bam = (.012 * math.sin(2 * w)) * am * D['z']
    pelo.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = 0
    if k != 'oveja':      # paletas y ancas, para que el cuerpo no sea un caño
        for q in (-1, 1): v = k == 'vaca'; s.bola((q * (.19 if v else .15), D['L'] * .92, D['z'] + (.03 if v else .02)), (.17, .24, .33) if v else (.145, .235, .32), pelo, 16, 12); s.bola((q * (.17 if v else .13), -D['L'] * .82, D['z'] + .0), (.145, .19, .32) if v else (.13, .17, .29), pelo, 16, 12)
        if k == 'vaca': [s.bola((q * .20, .80, 1.30), (.08, .10, .07), pelo, 10, 7) for q in (-1, 1)]
    for i, (sx, tr) in enumerate(((-1, 1), (1, 1), (-1, 0), (1, 0))):
        a, sw = marcha(f, i, D['amp'], tr); a *= am; sw *= am; y0 = D['L'] * (.86 if tr else -.80); ang = (a + (.10 if tr else 0), a - (.30 if tr else 0) - sw * (.55 if tr else 1.0), a + (.08 if tr else 0) - sw * .9); L = sum(l * math.cos(q) for l, q in zip(D['seg'], ang)); alto = L + D['casco'][1]; z = D['zp'] if sw > .05 else alto; z = max(alto, min(z, D['zp'])) if sw < .05 else max(D['zp'], alto); s.pata(sx * D['ax'], y0, z, D['seg'], ang, D['r'], caña, D['casco'])
    if not torso and (k0 in PELO or k0 == 'buey'): carga(s, k0)
    dobla.L = dict(oveja=.18, vaca=.42, caballo=.55)[k]; lm = .10 * math.sin(w) if pasta else .02 * math.sin(2 * w)      # cabeceo
    c = V3(D['cuello']) + Z_ * bam; H = []; Hd = lambda x, y, z: V3((x, y, z))
    if k == 'oveja':
        P = s.tubo([(0, .54, .62, .10, .10), (0, .47, .63, .21, .22), (0, .25, .62, .25, .26), (0, 0, .60, .27, .27), (0, -.28, .62, .245, .26), (0, -.44, .67, .17, .19), (0, -.50, .70, .08, .09)], lana, 20, 20); R = random.Random(6)
        for n in range(620):      # vellones
            i = R.randrange(len(P)); p = V3(P[i]); o = V3((0, max(-.38, min(.42, p.y)), .62)); q = (p - o); j = R.randrange(len(P)); p = p + V3((R.uniform(-.03, .03), R.uniform(-.03, .03), R.uniform(-.03, .03))); p = o + (p - o) * R.uniform(.97, 1.05); r = R.uniform(.034, .058); s.bola(p + Z_ * bam, (r, r, r * .9), lana if R.random() < .7 else tela('#b9ab8c', fibra=40), 6, 5)
        a = (1.45 if pasta else .1) + lm; G = lambda p: dobla(c + V3(p), a, c); n0, n1, n2 = G((0, 0, 0)), G((0, -.10, .08)), G((0, -.17, .15)); s.tubo([(*n0, .13, .14), (*n1, .095, .10), (*n2, .07, .07)], lana, 10, 12)
        b = G((0, -.17, .17)); h = a * .55 + .75; F = lambda p: giraX(b + V3(p), h, b)      # cabeza: del cráneo al hocico
        s.tubo([(*F((0, .05, .0)), .03, .03), (*F((0, 0, .02)), .062, .068), (*F((0, -.09, .01)), .056, .06), (*F((0, -.18, -.005)), .038, .042), (*F((0, -.225, -.01)), .022, .024)], pelo, 16, 14); [s.bola(F((q * .02, .0, .07)) + V3((q * .025, 0, 0)), (.045, .045, .035), lana, 7, 5) for q in (-1, 0, 1)]
        for q in (-1, 1): e = F((q * .05, .01, .03)); s.tubo([(*e, .018, .010), (*(e + V3((q * .06, .01, -.01))), .026, .011), (*(e + V3((q * .12, .01, -.035))), .006, .005)], pelo, 7, 8); s.bola(F((q * .053, -.055, .03)), .011, osc, 6, 5)
        s.tubo([(0, .52, .66, .035, .035), (0, .58, .58, .04, .035), (0, .59, .46, .02, .02)], lana, 8, 8); return s
    if k == 'vaca':
        s.tubo([(0, 1.0, 1.16, .10, .10), (0, .95, 1.10, .24, .25), (0, .74, 1.05, .31, .335), (0, .40, 1.01, .33, .35), (0, 0, .97, .365, .385), (0, -.38, 1.01, .325, .37), (0, -.70, 1.06, .25, .33), (0, -.92, 1.12, .16, .23), (0, -1.0, 1.15, .09, .12)], pelo, 34, 24, lambda t, ca, sa: 1 - .16 * max(0, ca) ** 3 + .0 * sa)
        k0 == 'buey' or s.bola((0, .52, .66 + bam), (.15, .19, .12), mt('ubre', '#c99683', rug=.6), 12, 8); a = (1.02 if pasta else .0) + lm; G = lambda p: dobla(c + V3(p), a, c)
        s.tubo([(0, -.50, 1.08, .17, .20), (*G((0, .10, .0)), .20, .27), (*G((0, -.10, .03)), .17, .23), (*G((0, -.32, .10)), .13, .175), (*G((0, -.46, .15)), .10, .13)], pelo, 16, 16); b = G((0, -.44, .19)); h = a * .55 + .62; F = lambda p: giraX(b + V3(p), h, b); cr_ = tela('#e6dcc8', rug=.8)
        s.tubo([(*F((0, .10, .0)), .06, .06), (*F((0, .03, .02)), .115, .115), (*F((0, -.12, .01)), .105, .12), (*F((0, -.28, -.01)), .078, .09), (*F((0, -.40, -.015)), .078, .078), (*F((0, -.46, -.02)), .05, .05)], pelo, 20, 16); s.bola(F((0, -.42, -.015)), (.083, .075, .075), mt('morro', '#c09a86', rug=.5), 12, 8); s.tubo([(*F((0, .02, .125)), .03, .012), (*F((0, -.15, .125)), .045, .012), (*F((0, -.32, .085)), .035, .012)], cr_, 8, 8)
        cu = mt('cuerno', '#d9cdb0', rug=.5)
        for q in (-1, 1): e = F((q * .08, .06, .08)); s.tubo([(*e, .03, .03), (*(e + V3((q * .13, .0, .04))), .025, .025), (*(e + V3((q * .20, -.04, .14))), .014, .014), (*(e + V3((q * .20, -.07, .21))), .003, .003)], cu, 10, 8); e = F((q * .11, .05, .02)); s.tubo([(*e, .02, .02), (*(e + V3((q * .10, .01, -.01))), .02, .05), (*(e + V3((q * .20, .02, -.05))), .006, .01)], pelo, 8, 8); s.bola(F((q * .10, -.09, .055)), .02, osc, 7, 5)
        o = .05 * math.sin(w); s.tubo([(0, 1.0, 1.22, .035, .04), (o * .5, 1.07, 1.05, .028, .028), (o, 1.07, .70, .022, .022), (o * 1.6, 1.06, .50, .02, .02)], pelo, 12, 8); s.tubo([(o * 1.6, 1.06, .54, .02, .02), (o * 1.8, 1.06, .42, .05, .045), (o * 2, 1.06, .28, .008, .008)], crin, 8, 8); return s
    oj = 1.9 if k0 in ('mula', 'burro') else 1; s.tubo([(0, .84, 1.30, .09, .09), (0, .78, 1.28, .19, .20), (0, .62, 1.24, .265, .27), (0, .40, 1.18, .275, .29), (0, 0, 1.12, .29, .315), (0, -.32, 1.15, .27, .32), (0, -.56, 1.22, .21, .27), (0, -.70, 1.28, .12, .16)], pelo, 32, 22, lambda t, ca, sa: 1 - .14 * max(0, ca) ** 3)
    R = random.Random(3)
    if torso: s.tubo([(0, -.30, 1.14, .16, .19), (0, -.46, 1.20, .17, .20), (0, -.53, 1.32, .155, .175), (0, -.52, 1.46, .13, .15)], pelo, 14, 18)
    else: cabeza_caballo(s, c, lm, pasta, pelo, crin, osc, oj, R)
    o = .05 * math.sin(w)
    for i in range(7): x = R.uniform(-.045, .045); s.tubo([(x * .4, .84, 1.36, .025, .03), (x + o * .4, .96, 1.22, .03, .035), (x * 1.6 + o, 1.0, .85, .035, .035), (x * 1.4 + o * 1.6, .97 + R.uniform(-.04, .04), .48 + R.uniform(-.08, .08), .004, .004)], crin, 10, 7)
    return s
TANDA = dict(corral=dict(q=['oveja', 'vaca', 'caballo'], cel=CELB, pie=PIEB, cu=[(i / NA, 0) for i in range(NA)] + [(i / NP, 1) for i in range(NP)]), carga=dict(q=['mula', 'burro', 'carguero', 'tiro', 'buey'], cel=(168, 140), pie=(.5, .29), cu=[(i / NA, 0) for i in range(NA)]), carros=dict(q=['barriles', 'verduras', 'toldo'], cel=(320, 250), pie=(.5, .46), cu=[(i / 6, 0) for i in range(6)])); PPMB = 44
if __name__ == '__main__':
    sal, cual = sys.argv[1:3]; T = TANDA[cual]; s = escena(32); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    ver = int(os.environ.get('VER', 0)); cel = tuple(q * (ver or 1) for q in T['cel']); ppm = PPMB * (ver or 1); cu = T['cu'][1:2] if ver else T['cu']; nd = 2 if ver else 8; n = len(cu); W_, H_ = cel[0] * n * 2, cel[1] * len(T['q']) * nd // 2; cw, ch = cel[0] / ppm, cel[1] / ppm; k = .84
    for t, q in enumerate(T['q']):
        for i, (f, p) in enumerate(cu):
            me = (carreta(q, f) if cual == 'carros' else animal(q, f, p)).M.fin(q)
            for d in range(nd): r = t * nd // 2 + d // 2; poner(s, me, S((d % 2 * n + i + T['pie'][0]) * cw - W_ / ppm / 2, (H_ / ppm / 2 - (r + 1 - T['pie'][1]) * ch) / SE), giro(d if not ver else (7, 3)[d]), k if q == 'burro' else 1)
    camara(s, 0, 0, max(W_, H_) / ppm, W_, H_); s.render.filepath = sal; bpy.ops.render.render(write_still=True)
