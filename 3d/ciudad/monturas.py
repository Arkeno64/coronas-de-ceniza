# Las monturas de cada raza: caballos de distinto pelaje y barda, mamut, jabalí, ciervo blanco, caballito de mar, carnero y corcel espectral.
import bichos as B; from bichos import *; from razas import met, brillo, hueso
CAB = dict(corcel=('#4a2c1c', '#17100b'), negro=('#16130f', '#0c0a08'), bayo=('#5a3018', '#17100b'), alazan=('#7a4222', '#2a160c'), gris=('#6a6c70', '#2c2c30'), tordo=('#b4b0a8', '#5a5856'), espectro=('#1f5a44', '#46ff9a'))
for q, c in CAB.items(): B.BASE[q] = 'caballo'; B.PELO[q] = c
_c = B.carga; B.carga = lambda s, k: None if k in CAB else _c(s, k); _an = B.animal; _te = B.tela; _mt = B.mt
def cab(q, f):      # el caballo de siempre, con pelaje rodado o de llama verde
    if q not in ('tordo', 'espectro'): return _an(q, f or 0, 0 if f is not None else None)
    c0, c1 = CAB[q]
    if q == 'tordo': B.tela = lambda c, *a, **k: pinta('tordo', '#c9c5bc', '#77746e', 5.5, .52) if c == c0 else _te(c, *a, **k)
    else: B.tela = lambda c, *a, **k: brillo('#1f9a68', .55) if c == c0 else _te(c, *a, **k); B.mt = lambda n, c, **a: brillo('#46ff9a', 2.) if n in ('crin', 'pezu') else brillo('#d8ffe8', 6) if n == 'ojo' else _mt(n, c, **a)
    try: s = _an(q, f or 0, 0 if f is not None else None)
    finally: B.tela, B.mt = _te, _mt
    if q == 'espectro':
        R = random.Random(4); v = brillo('#46ff9a', 2.); hu = hueso()
        for i in range(34): x, y, z = R.choice((-1, 1)) * R.uniform(.10, .24), R.choice((-.55, .55)) + R.uniform(-.16, .16), R.uniform(.05, .55); s.tubo([(x, y, z, .03, .045), (x * 1.05, y + .07, z + .12, .022, .03), (x, y + .16, z + .26, .002, .002)], v, 5, 6)
        for j in range(6): y = -.30 + .15 * j; [cordon(s, [(q_ * (.285 * math.sin(a) + .02), y, 1.12 + .33 * math.cos(a)) for a in [.7 + 1.9 * i / 8 for i in range(9)]], .017, hu) for q_ in (-1, 1)]
    return s
def cordon(s, pts, r, m, n=6, r1=None):
    for i in range(len(pts) - 1): f = lambda j: r + ((r if r1 is None else r1) - r) * j / (len(pts) - 1); s.M.palo(V3(pts[i]), V3(pts[i + 1]), f(i), f(i + 1), m, n)
def patas(s, f, am, D, m, ca):      # mismas cuatro patas que el caballo, con otras medidas
    for i, (sx, tr) in enumerate(((-1, 1), (1, 1), (-1, 0), (1, 0))):
        a, sw = marcha(f, i, D['amp'], tr); a *= am; sw *= am; co = D.get('corva', .30); ang = (a + (co / 3 if tr else 0), a - (co if tr else 0) - sw * (.55 if tr else 1.), a + (.08 if tr else 0) - sw * .9); L = sum(l * math.cos(q) for l, q in zip(D['seg'], ang)); alto = L + ca[1]; z = max(D['zp'], alto) if sw > .05 else alto; s.pata(sx * D['ax'], D['L'] * (.86 if tr else -.80), z, D['seg'], ang, D['r'], m, ca)
def pelos(s, n, zona, m, R, L=.16, g=.03):      # mechones que caen: zona(i) da el punto y la dirección
    for i in range(n): p, d = zona(R); d = V3(d); l = L * R.uniform(.7, 1.3); s.tubo([(*p, g, g), (*(V3(p) + d * l * .5), g * .8, g * .8), (*(V3(p) + d * l + V3((0, 0, -l * .4))), .003, .003)], m, 4, 5)
def silla(s, y, z, a, c, o, L=.36, cae=.45):      # manta con ribete y montura
    G, O = tela(c), tela(o); n = 14; F = 7
    for q in (-1, 1):
        P = []
        for j in range(F + 1):
            u = j / F
            for i in range(n + 1): v = i / n * 2 - 1; an = min(1, u * 1.7) * math.pi / 2; P.append((q * (a * math.sin(an) + .02 * math.sin(v * 9) * u), y + v * L, z - a * .82 * (1 - math.cos(an)) - max(0, u - .59) * cae * 2.4))
        w = n + 1; s.M.pol(P, [(j * w + i, (j + 1) * w + i, (j + 1) * w + i + 1, j * w + i + 1) for j in range(F) for i in range(n)], G, True); s.M.pol([V3(p) + V3((q * .008, 0, 0)) for p in P[(F - 1) * w:]], [(i, w + i, w + i + 1, i + 1) for i in range(n)], O, True)
def ojos(s, ps, r, c='#14100c'): [s.bola(p, r, mt('ojo', c, rug=.2, bump=0) if c[1] == '1' else brillo(c, 3), 8, 6) for p in ps]
def jabali(d, f):
    s = Bicho(); am = f is not None; f = f or 0; w = 2 * math.pi * f; bam = .02 * math.sin(2 * w) * am; m = tela('#5c4030', fibra=40, rug=.9); cr = mt('cerda', '#2a1a12', rug=.9, bump=1); R = random.Random(2); patas(s, f, am, dict(L=.72, zp=1.0, seg=(.46, .34, .16), r=(.24, .13, .075, .085), ax=.27, amp=.34), m, (.09, .08, mt('pezu', '#2a221c')))
    [s.bola((q * .24, y, 1.08), (.26, .36, .46), m, 16, 12) for q in (-1, 1) for y in (-.52, .60)]
    s.tubo([(0, 1.06, 1.18, .10, .12), (0, .98, 1.16, .30, .32), (0, .62, 1.18, .42, .44), (0, .10, 1.22, .47, .50), (0, -.42, 1.32, .46, .56), (0, -.80, 1.30, .36, .46), (0, -1.02, 1.22, .28, .36), (0, -1.10, 1.2, .2, .28)], m, 32, 22); h = .03 * math.sin(2 * w)
    s.tubo([(0, -.86, 1.24 + h, .30, .38), (0, -1.12, 1.18 + h, .28, .33), (0, -1.36, 1.06 + h, .20, .24), (0, -1.60, .92 + h, .125, .15), (0, -1.74, .84 + h, .105, .12), (0, -1.78, .82 + h, .10, .115)], m, 24, 18); s.bola((0, -1.78, .82 + h), (.115, .035, .105), mt('jeta', '#8a5a4c', rug=.5), 14, 8); ojos(s, [(q * .035, -1.815, .83 + h) for q in (-1, 1)] + [(q * .185, -1.34, 1.18 + h) for q in (-1, 1)], .026)
    for q in (-1, 1): cordon(s, [(q * .09, -1.60, .82 + h), (q * .19, -1.68, .86 + h), (q * .22, -1.70, 1.0 + h), (q * .18, -1.68, 1.13 + h)], .040, hueso(), 9, .004); cordon(s, [(q * .10, -1.48, .86 + h), (q * .20, -1.52, .92 + h), (q * .21, -1.52, 1.02 + h)], .03, hueso(), 8, .004); s.tubo([(q * .17, -1.12, 1.42 + h, .06, .03), (q * .28, -1.08, 1.56 + h, .07, .025), (q * .36, -1.02, 1.66 + h, .005, .004)], m, 8, 8)
    pelos(s, 120, lambda R: ((lambda y: ((R.uniform(-.09, .09), y, 1.68 if -.8 < y < -.1 else 1.52 if y <= -.8 else 1.72 - .10 * y)))(R.uniform(-1.15, .5)), (R.uniform(-.3, .3), .35, 1.)), cr, R, .26, .03); pelos(s, 130, lambda R: (lambda a, y: ((.44 * math.sin(a), y, 1.25 + .48 * math.cos(a)), (math.sin(a) * .35, .8, -.2)))(R.uniform(-2.2, 2.2), R.uniform(-.7, .7)), cr, R, .16, .018); s.tubo([(0, 1.04, 1.34, .03, .03), (.04, 1.14, 1.26, .02, .02), (.08, 1.2, 1.0, .03, .03), (.08, 1.21, .88, .004, .004)], cr, 8, 6)
    silla(s, .10, 1.74, .50, '#6a4a2c', '#b39a62', .34, .25); return s, (.10, 1.80), bam
def mamut(d, f):
    s = Bicho(); am = f is not None; f = f or 0; w = 2 * math.pi * f; bam = .03 * math.sin(2 * w) * am; m = tela('#4e3020', fibra=30, rug=.95); la = mt('lana_m', '#4a2c1a', rug=.95, bump=1.4, esc=30); R = random.Random(6); patas(s, f, am, dict(L=1.12, zp=2.0, seg=(.92, .70, .24), r=(.46, .34, .27, .31), ax=.46, amp=.22, corva=.12), m, (.30, .12, mt('pezu', '#3a302a')))
    s.tubo([(0, 1.62, 2.0, .2, .25), (0, 1.5, 2.0, .62, .66), (0, 1.0, 2.2, .82, .88), (0, .2, 2.42, .90, .98), (0, -.6, 2.62, .84, .98), (0, -1.1, 2.72, .60, .80), (0, -1.3, 2.74, .4, .6)], m, 34, 24); h = .05 * math.sin(2 * w) * am
    s.tubo([(0, -1.0, 2.9 + h, .3, .5), (0, -1.25, 3.0 + h, .54, .66), (0, -1.65, 3.02 + h, .56, .66), (0, -1.95, 2.8 + h, .44, .50), (0, -2.08, 2.5 + h, .30, .34), (0, -2.16, 2.0 + h, .22, .24), (0, -2.18, 1.4 + h, .16, .17), (.03, -2.22, .85 + h, .12, .125), (.05, -2.42, .55 + h, .095, .10), (.05, -2.62, .62 + h, .075, .08)], m, 44, 18); s.bola((0, -1.55, 3.55 + h), (.40, .42, .30), la, 16, 10, )
    for q in (-1, 1): cordon(s, [(q * .30, -1.95, 2.35 + h), (q * .46, -2.25, 1.85 + h), (q * .62, -2.65, 1.45 + h), (q * .66, -3.05, 1.42 + h), (q * .52, -3.32, 1.75 + h), (q * .36, -3.38, 2.10 + h)], .125, hueso(), 12, .012); s.tubo([(q * .52, -1.42, 3.05 + h, .10, .20), (q * .74, -1.28, 2.95 + h, .05, .30), (q * .90, -1.16, 2.70 + h, .04, .22), (q * .92, -1.12, 2.5 + h, .01, .04)], m, 10, 10)
    ojos(s, [(q * .47, -1.86, 2.95 + h) for q in (-1, 1)], .045)
    pelos(s, 420, lambda R: (lambda a, y: ((.88 * math.sin(a), y, 2.42 - .15 * y + .93 * math.cos(a)), (math.sin(a) * .25, R.uniform(-.1, .1), -1.)))(R.choice((-1, 1)) * R.uniform(.9, 2.3), R.uniform(-1.0, 1.45)), la, R, .55, .06); pelos(s, 150, lambda R: (lambda a, z: ((.62 * math.sin(a), 1.25 + .36 * math.cos(a), z), (math.sin(a) * .3, .3 * math.cos(a), -1)))(R.uniform(-1.5, 1.5), R.uniform(1.9, 2.75)), la, R, .5, .06); cordon(s, [(0, 1.58, 2.3), (.04, 1.74, 2.0), (.06, 1.76, 1.4)], .06, la, 7, .03); pelos(s, 130, lambda R: (lambda a, r: ((r * math.cos(a) * .48, -1.55 + r * math.sin(a) * .40, 3.72 + h), (math.cos(a) * .7, math.sin(a) * .7, -.5)))(R.uniform(0, 6.28), R.uniform(.2, 1)), la, R, .42, .05)
    ac = met('#6a7686'); s.M.pol([(x, -2.02 - .10 * (1 - abs(x) * 2.6) - (.12 if z < 3 else 0) + (.22 if z > 3.3 else 0), z + h) for x, z in ((-.30, 3.45), (0, 3.55), (.30, 3.45), (.36, 3.0), (.2, 2.62), (0, 2.45), (-.2, 2.62), (-.36, 3.0))] + [(0, -2.24, 3.0 + h)], [(i, (i + 1) % 8, 8) for i in range(8)], ac, False); s.bola((0, -2.24, 3.0 + h), .07, brillo('#7fd0f4', 1.2), 10, 7)
    silla(s, .0, 3.42, .92, d.get('a', '#44607c'), '#d8dadb', .62, .35); s.tubo([(0, -.50, 3.56, .30, .10), (0, -.2, 3.46, .36, .08), (0, .2, 3.44, .38, .08), (0, .5, 3.6, .34, .12)], mt('cuero', '#4a2f1c'), 14, 12); return s, (.0, 3.52), bam
def ciervo(d, f):
    s = Bicho(); am = f is not None; f = f or 0; w = 2 * math.pi * f; bam = .015 * math.sin(2 * w) * am; m = tela('#e9e6de', rug=.7); m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = 0; patas(s, f, am, dict(L=.52, zp=.92, seg=(.40, .34, .19), r=(.125, .062, .034, .042), ax=.14, amp=.36), m, (.05, .06, mt('pezu_c', '#6a5a48')))
    [s.bola((q * .12, y, .98), (.12, .18, .27), m, 14, 10) for q in (-1, 1) for y in (-.40, .46)]; s.tubo([(0, .72, 1.16, .06, .07), (0, .66, 1.14, .16, .17), (0, .40, 1.05, .215, .24), (0, 0, 1.0, .225, .255), (0, -.36, 1.04, .205, .26), (0, -.54, 1.12, .14, .19), (0, -.60, 1.16, .08, .10)], m, 28, 20); h = .02 * math.sin(2 * w)
    s.tubo([(0, -.40, 1.12, .13, .18), (0, -.56, 1.30, .115, .17), (0, -.68, 1.52, .082, .12), (0, -.76, 1.70 + h, .070, .095), (0, -.80, 1.80 + h, .05, .06)], m, 18, 16); s.tubo([(0, -.70, 1.82 + h, .04, .05), (0, -.80, 1.83 + h, .078, .09), (0, -.92, 1.79 + h, .066, .078), (0, -1.06, 1.72 + h, .042, .050), (0, -1.13, 1.69 + h, .025, .028)], m, 18, 14); s.bola((0, -1.135, 1.70 + h), (.022, .016, .018), mt('trufa', '#2a2220', rug=.4), 8, 6); ojos(s, [(q * .066, -.89, 1.825 + h) for q in (-1, 1)], .015)
    cu = mt('asta_c', '#c8b48c', rug=.5, bump=.6)
    for q in (-1, 1):
        s.tubo([(q * .07, -.75, 1.86 + h, .025, .03), (q * .16, -.71, 1.90 + h, .035, .04), (q * .23, -.67, 1.93 + h, .004, .004)], m, 7, 8); T = [V3((q * x, y, z + h)) for x, y, z in ((.04, -.77, 1.88), (.13, -.66, 2.04), (.26, -.58, 2.22), (.34, -.60, 2.44), (.32, -.68, 2.66))]; cordon(s, T, .026, cu, 8, .008)
        for i, e in ((0, (.05, -.24, .16)), (1, (.02, -.26, .20)), (2, (.20, -.10, .16)), (3, (.17, .02, .14)), (3, (-.08, -.12, .20))): b = T[i]; e = V3((q * e[0], e[1], e[2])); cordon(s, [b, b + e * .55 + V3((0, 0, -.02)), b + e], .018, cu, 7, .003)
    s.tubo([(0, .70, 1.20, .04, .04), (0, .80, 1.18, .045, .05), (0, .86, 1.08, .004, .004)], m, 7, 8); pelos(s, 50, lambda R: ((R.uniform(-.07, .07), -.60 - R.uniform(0, .10), 1.22 + R.uniform(0, .22)), (R.uniform(-.2, .2), -.25, -1)), m, random.Random(3), .16, .02)
    silla(s, .02, 1.27, .245, d.get('petalos', ('#6a9a3a',))[0], '#f0d890', .26, .22); [s.bola((q * .10 * math.cos(a), -.50 - .02 * abs(math.sin(a)), 1.36 + .12 * math.sin(a)), .03, mt('petalo', ('#e89ac0', '#f2e2a0')[i % 2], rug=.6), 7, 5) for q in (-1, 1) for i, a in enumerate((-1., -.5, 0, .5, 1.))]; return s, (.02, 1.30), bam
def carnero(d, f):
    s = Bicho(); am = f is not None; f = f or 0; w = 2 * math.pi * f; bam = .01 * math.sin(2 * w) * am; m = tela('#b8a68c', rug=.8); la = tela('#cfc0a4', fibra=40); R = random.Random(7); patas(s, f, am, dict(L=.38, zp=.52, seg=(.24, .19, .10), r=(.10, .055, .036, .04), ax=.13, amp=.34), m, (.045, .05, mt('pezu', '#2a221c')))
    s.tubo([(0, .56, .68, .10, .10), (0, .48, .68, .20, .21), (0, .2, .67, .245, .26), (0, -.2, .69, .235, .26), (0, -.42, .76, .17, .20), (0, -.50, .80, .1, .12)], la, 22, 18); pelos(s, 260, lambda R: (lambda a, y: ((.235 * math.sin(a), y, .68 + .25 * math.cos(a)), (math.sin(a) * .3, .1, -1)))(R.uniform(-2.4, 2.4), R.uniform(-.42, .52)), la, R, .16, .028); h = .015 * math.sin(2 * w)
    s.tubo([(0, -.36, .80, .13, .17), (0, -.50, .94, .11, .14), (0, -.58, 1.06 + h, .08, .10)], la, 12, 14); s.tubo([(0, -.50, 1.10 + h, .05, .06), (0, -.60, 1.12 + h, .085, .095), (0, -.72, 1.05 + h, .070, .078), (0, -.86, .95 + h, .045, .05), (0, -.90, .92 + h, .025, .03)], m, 16, 14); ojos(s, [(q * .072, -.69, 1.10 + h) for q in (-1, 1)], .014); pelos(s, 16, lambda R: ((R.uniform(-.03, .03), -.80 + R.uniform(-.03, .03), .90 + h), (0, .1, -1)), la, R, .16, .02)
    for q in (-1, 1): cordon(s, [(q * (.06 + .035 * i / 3), -.58 + .15 * (1 - .035 * i) * math.sin(.45 * i), 1.06 + h + .145 * (1 - .035 * i) * math.cos(.45 * i)) for i in range(14)], .050, mt('cuerno_c', '#a08a60', rug=.6, bump=1.4, esc=40), 9, .006)
    silla(s, .02, .945, .27, '#6e4424', '#d0a050', .22, .16); return s, (.02, .97), bam
def hipocampo(d, f):
    s = Bicho(); am = f is not None; w = 2 * math.pi * (f or 0); on = .05 * math.sin(w) + .06; m = tela('#d8b06a', '#a87a3a', rug=.55); pl = mt('placa_h', '#b8864a', rug=.5, bump=.5); al = mt('aleta_h', '#d8785a', rug=.45, trans=.3)
    E = [(0, -.95, 2.62, .16, .17), (0, -.62, 2.66, .20, .22), (0, -.36, 2.42, .185, .24), (0, -.30, 2.06, .23, .32), (0, -.30, 1.62, .33, .42), (0, -.10, 1.20, .34, .42), (0, .22, .82, .25, .30), (0, .48, .46, .17, .19), (0, .46, .18, .11, .12), (0, .20, .13, .075, .08), (0, .12, .30, .05, .055), (0, .26, .38, .02, .02)]; s.tubo([(x, y, z + on, a, b) for x, y, z, a, b in E], m, 60, 20)
    for i in range(24):      # anillos del caparazón
        t = .16 + .70 * i / 23; x, y, z, a, b = cr([V3(q) if 0 else q for q in E], t); p, q = V3(cr(E, t - .02)[:3]), V3(cr(E, t + .02)[:3]); T = (q - p).normalized(); A = V3((1, 0, 0)); N_ = A.cross(T).normalized(); c = V3((x, y, z + on)); an = [c + A * a * 1.03 * math.sin(g) + N_ * b * 1.03 * math.cos(g) for g in [2 * math.pi * j / 16 for j in range(17)]]; cordon(s, an, .020, pl, 5)
        e = max([c + N_ * b, c - N_ * b], key=lambda v: v.y); u = (e - c).normalized(); s.M.palo(e, e + u * .10, .035, .003, pl, 6)
    s.tubo([(0, -.86, 2.62 + on, .10, .11), (0, -1.05, 2.54 + on, .085, .09), (0, -1.28, 2.44 + on, .06, .065), (0, -1.40, 2.39 + on, .072, .08), (0, -1.43, 2.38 + on, .04, .045)], m, 14, 14); ojos(s, [(q * .155, -.93, 2.68 + on) for q in (-1, 1)], .035); [s.M.palo((0, y, z + on), (0, y + dy, z + on + dz), .045, .004, al, 6) for y, z, dy, dz in ((-.90, 2.76, -.06, .26), (-.74, 2.82, .02, .34), (-.56, 2.80, .12, .30), (-.42, 2.68, .2, .22))]
    v = .10 * math.sin(3 * w); P = []
    for i in range(9): u = i / 8; P += [(0, .13 + .12 * math.sin(math.pi * u), .95 + .75 * u + on), (.02 * (i % 2) + v * math.sin(math.pi * u), .34 + .34 * math.sin(math.pi * u) * (1 if i % 2 else .84), .92 + .86 * u + on)]
    s.M.pol(P, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], al, True)
    for q in (-1, 1): P = [(q * .18, -.60, 2.5 + on)] + [(q * (.24 + .22 * math.cos(a)), -.42 + v * .4, 2.42 + on + .24 * math.sin(a)) for a in (-1., -.4, .2, .8, 1.4)]; s.M.pol(P, [(0, i, i + 1) for i in range(1, 5)], al)
    silla(s, .02, 1.70 + on, .34, d.get('a', '#2a5a74'), '#e8c88a', .20, .10); return s, (.04, 1.74 + on), 0
ESPECIAL = dict(jabali=jabali, mamut=mamut, ciervo=ciervo, carnero=carnero, hipocampo=hipocampo)
def barda(s, c, o):      # testera, cuello y petral de metal para los caballos acorazados
    ac, br = met(c), met(o); F = [(0, -1.10, 1.98), (0, -1.24, 1.86), (0, -1.42, 1.66), (0, -1.55, 1.52)]
    for i in range(6): t = i / 5; s.bola((0, -.62 - .34 * t, 1.42 + .46 * t), (.165 - .05 * t, .10, .23 - .06 * t), ac, 14, 9)
    s.bola((0, -.74, 1.20), (.27, .14, .27), ac, 18, 12); s.bola((0, -.88, 1.20), .05, br, 10, 7)
