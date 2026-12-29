# Lo que distingue a cada raza en «Ver ciudad» y en las tropas: cascos, sombreros, barbas, calaveras, abrigos, armaduras, escudos y armas,
# copiados de las ilustraciones del juego. vecinos.py lo aplica sobre la clase Traje: aplica(globals()).
def aplica(ns):
    g = globals(); g.update({k: v for k, v in ns.items() if not k.startswith('__')}); T = ns['Traje']
    for k, f in PRENDAS.items(): setattr(T, k, f)
    ns['GENTE'].update({r: viste(r, G) for r, G in ns['GENTE'].items()})
    for r, G in ns['GENTE'].items():      # la guardia de la ciudad lleva el escudo y el arma de los lanceros de su raza
        d = G['guardia']; L = tropa_de(r, d, {k: {} for k in ('lancero', 'arquero', 'guardia', 'caballero')})['lancero']
        if 'escudo' in L and 'arma' in L: d.update(escudo=L['escudo'], arma=L['arma'], lleva=[{'lanza': 'arma', 'escudo': 'rodela'}.get(q, q) for q in d['lleva']])
PRENDAS = {}
def prenda(f): PRENDAS[f.__name__] = f; return f
def met(c='#b4b8c0', rug=.34): return mt('metal', c, rug=rug, metal=.85, bump=.08)
def hueso(): return mt('hueso', '#d8ccae', rug=.55, bump=.3)
def brillo(c, f=3.):      # lo que da luz propia: ojos y llamas espectrales
    k = 'brillo%s%g' % (c, f)
    if k not in mats: mats[k] = material(k, [c], suciedad=0, bump=0, emite=f)
    return mats[k]
@prenda
def kc(t): return t.k * t.d.get('cabeza', 1)
@prenda
def frente(t, x, z, atras=False):      # dónde está el pecho (o la espalda) a esa altura
    A = t.A; q = (abs(A[:, 0] - x) < .035 * t.k) & (abs(A[:, 2] - z) < .045 * t.k) & np.isin(t.zl, ('torso', 'neck')); s = A[q][:, 1]
    if not len(s): s = A[(abs(A[:, 2] - z) < .06 * t.k) & np.isin(t.zl, ('torso', 'neck', 'thigh'))][:, 1]
    return float(s.max() if atras else s.min()) if len(s) else 0.
@prenda
def cordon(t, pts, r, m, n=6, r1=None):
    for i in range(len(pts) - 1): f = lambda j: r + ((r if r1 is None else r1) - r) * j / (len(pts) - 1); t.M.palo(pts[i], pts[i + 1], f(i), f(i + 1), m, n)
# ---------- cabezas
@prenda
def g_tricornio(t, m, x, y, Cz, at):      # tres picos, galón y pluma
    k = t.kc(); z0 = t.top - .055 * k; n = 48; P = []; ga = tela(t.d.get('orla', '#c79a4a')); R = [(.116, -.012, 0), (.17, -.006, .02), (.225, .012, .115)]
    for r, z, sube in R:
        for i in range(n): a = 2 * math.pi * i / n + math.pi / 2; pico = .5 + .5 * math.cos(3 * (a + math.pi / 2)); q = r * (1 + .28 * (r > .2) * pico) - .055 * (r > .2) * (1 - pico); P.append((x + q * k * math.cos(a), y + q * k * math.sin(a) * 1.05, z0 + (z + sube * (1 - pico * .85)) * k))
    t.M.pol(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)], m, True); [t.M.palo(P[2 * n + i], P[2 * n + (i + 1) % n], .011 * k, .011 * k, ga, 5) for i in range(n)]
    t.M.torno([(.120 * k, z0 - .015 * k), (.118 * k, z0 + .05 * k), (.09 * k, z0 + .10 * k), (.004, z0 + .118 * k)], m, 24, (x, y))
    if t.d.get('pluma'): t.cordon([V3((x + .12 * k, y - .02 * k + .22 * k * u, z0 + (.06 + .20 * u - .16 * u * u) * k)) for u in [i / 7 for i in range(8)]], .034 * k, mt('pluma', t.d['pluma'], rug=.9, bump=.8), 7, .008 * k)
@prenda
def g_panuelo(t, m, x, y, Cz, at):      # pañuelo de marinero, atado a la nuca
    k = t.kc(); t.capa(lambda f: all(t.L[i] == 'head' and (Cz(i) > .72 or (at(i) > 0 and Cz(i) > .52)) for i in f), m, .030, .006, 1.1); c = V3((x, y + .112 * k, t.top - .10 * k)); t.bola(c, .028 * k, m, 8, 6); [t.cordon([c, c + V3((q * .03, .05, -.07)) * k, c + V3((q * .045, .06, -.17)) * k], .018 * k, m, 5, .006) for q in (-1, 1)]
@prenda
def casco_base(t, ac, x, y, alto=.066, r=1., borde=None):
    k = t.kc() * r; t.M.torno([(.118 * k, t.top - .12 * k), (.122 * k, t.top - .06 * k), (.100 * k, t.top + .01 * k), (.05 * k, t.top + alto * .78 * k), (.005, t.top + alto * k)], ac, 28, (x, y + .006 * k)); t.M.torno([(.128 * k, t.top - .125 * k), (.128 * k, t.top - .09 * k)], borde or ac, 28, (x, y + .006 * k), tapa=False)
@prenda
def g_cuernos(t, m, x, y, Cz, at):      # yelmo enano con cuernos, antiparra y ribete
    k = t.kc(); ac = met(t.d.get('metal', '#8d929b')); br = met(t.d.get('metal2', '#a88a4c')); t.casco_base(ac, x, y, .06, 1.04, br); t.M.viga((x, y - .128 * k, t.top - .02 * k), (x, y - .134 * k, t.top - .19 * k), .030 * k, br, .012 * k); t.M.viga((x, y - .10 * k, t.top + .02 * k), (x, y + .12 * k, t.top - .0 * k), .022 * k, br, .06 * k)
    L = t.d.get('cuerno', 1.); [t.cordon([V3((x + q * (.115 + .15 * math.sin(u * 1.35)) * k * (1 + .25 * (L - 1)), y - .03 * k * u, t.top + (-.055 + .02 * u + .24 * u * u * L) * k)) for u in [i / 9 for i in range(10)]], .042 * k, hueso(), 9, .004) for q in (-1, 1)]
@prenda
def g_hierro(t, m, x, y, Cz, at):      # capacete redondo con costillas y malla (Durnhal, gnomos)
    k = t.kc(); ac = met(t.d.get('metal', '#6a6560')); br = met(t.d.get('metal2', '#b07a3a')); t.casco_base(ac, x, y, .05, 1.05, br)
    for a in (0, math.pi / 3, -math.pi / 3): t.cordon([V3((x + math.sin(b) * math.cos(a) * .118 * k, y + math.sin(b) * math.sin(a) * .118 * k, t.top - .075 * k + math.cos(b) * .135 * k)) for b in [math.pi * (i / 10 - .5) for i in range(11)]], .012 * k, br, 5)
    if t.d.get('gorjal', 1): t.capa(lambda f: all(t.L[i] in ('head', 'neck') and at(i) > -.03 * k and Cz(i) < .62 for i in f), mt('malla', '#7d8088', rug=.45, metal=.7, bump=1.2, esc=160), .022)
@prenda
def g_romano(t, m, x, y, Cz, at):      # gálea: carrilleras, cubrenuca y cresta roja
    k = t.kc(); ac = met(t.d.get('metal', '#c0894a')); t.casco_base(ac, x, y, .045, 1.03, met('#d8ab5c')); [t.M.pol([V3((x + q * .112, y - .02, t.top - .11)) * 1 if 0 else V3((x + q * .112 * k, y - .03 * k, t.top - .11 * k)), V3((x + q * .110 * k, y + .045 * k, t.top - .11 * k)), V3((x + q * .098 * k, y - .005 * k, t.top - .235 * k)), V3((x + q * .082 * k, y - .085 * k, t.top - .22 * k)), V3((x + q * .098 * k, y - .09 * k, t.top - .13 * k))], [(0, 1, 2, 3, 4)], ac) for q in (-1, 1)]
    t.M.torno([(.122 * k, t.top - .12 * k), (.165 * k, t.top - .15 * k)], ac, 20, (x, y + .03 * k), tapa=False); cr = mt('cresta', t.d.get('pena', '#b8281e'), rug=.95, bump=1.2, esc=70); n = 18; P = []; tr = t.d.get('transversal')
    for i in range(n + 1): a = -1.05 + 2.35 * i / n; u = V3((math.sin(a), 0, math.cos(a))) if tr else V3((0, math.sin(a), math.cos(a))); c = V3((x, y, t.top - .075 * k)); h = .13 * math.sin(math.pi * min(1, .16 + i / n * .92)) ** .6; w = V3((0, 1, 0)) if tr else V3((1, 0, 0)); P += [c + u * .135 * k + w * .022 * k, c + u * (.135 + h) * k + w * .030 * k, c + u * (.135 + h) * k - w * .030 * k, c + u * .135 * k - w * .022 * k]
    t.M.pol(P, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], cr, True)
@prenda
def g_velo(t, m, x, y, Cz, at):      # paño del desierto: turbante que cae sobre los hombros
    k = t.kc(); t.capa(lambda f: all(t.L[i] in ('head', 'neck') and (Cz(i) > .78 or at(i) > -.03 * k or Cz(i) < .16) for i in f), m, .036, .012, .9); [t.M.torno([(.108 * k, z - .02 * k), (.130 * k, z), (.108 * k, z + .022 * k)], m, 26, (x, y + .008 * k + .01 * j * k), tapa=False) for j, z in enumerate((t.top - .085 * k, t.top - .055 * k, t.top - .028 * k))]; t.esclavina(m, .17)
@prenda
def g_hoja(t, m, x, y, Cz, at):      # yelmo élfico en punta, con alas de hoja
    k = t.kc(); ac = met(t.d.get('metal', '#8a9a62')); br = met(t.d.get('metal2', '#d0b060')); t.M.torno([(.116 * k, t.top - .12 * k), (.120 * k, t.top - .05 * k), (.094 * k, t.top + .03 * k), (.05 * k, t.top + .10 * k), (.004, t.top + .19 * k)], ac, 26, (x, y + .01 * k)); t.M.torno([(.123 * k, t.top - .12 * k), (.123 * k, t.top - .098 * k)], br, 26, (x, y + .01 * k), tapa=False)
    for q in (-1, 1): a = V3((x + q * .118 * k, y + .0 * k, t.top - .09 * k)); t.M.pol([a, a + V3((q * .035, .05, .06)) * k, a + V3((q * .055, .13, .19)) * k, a + V3((q * .02, .075, .02)) * k], [(0, 1, 2, 3)], br)
    t.M.pol([V3((x, y - .122 * k, t.top - .17 * k)), V3((x + .022 * k, y - .118 * k, t.top - .09 * k)), V3((x, y - .10 * k, t.top + .03 * k)), V3((x - .022 * k, y - .118 * k, t.top - .09 * k))], [(0, 1, 2, 3)], br)
@prenda
def g_corona(t, m, x, y, Cz, at):      # corona de coral o de púas; cerrada = yelmo de la guardia del mar
    k = t.kc(); c = mt('coral', t.d.get('gc', '#c8483a'), rug=.45, bump=1, esc=26); R = random.Random(8)
    if t.d.get('cerrado'): t.M.torno([(.112 * k, t.top - .25 * k), (.124 * k, t.top - .15 * k), (.118 * k, t.top - .05 * k), (.08 * k, t.top + .02 * k), (.004, t.top + .04 * k)], c, 26, (x, y)); ne = mt('ranura', '#14110e', rug=.9, bump=0); t.M.viga((x - .07 * k, y - .104 * k, t.top - .115 * k), (x + .07 * k, y - .104 * k, t.top - .115 * k), .03 * k, ne, .045 * k); t.M.viga((x, y - .12 * k, t.top - .24 * k), (x, y - .12 * k, t.top - .12 * k), .022 * k, ne, .02 * k)
    for i in range(11): a = 2 * math.pi * i / 11 + math.pi / 2; d = V3((math.cos(a), math.sin(a), 0)); b = V3((x, y, t.top - .07 * k)) + d * .112 * k; L = (.13 if i % 2 else .20) * (1.25 if t.d.get('cerrado') else .8); p1 = b + (d * .35 + Z_) * L * .6 * k; t.cordon([b, p1, p1 + (d * .1 + Z_) * L * .5 * k], .02 * k, c, 6, .003); t.M.palo(p1, p1 + (V3((-d.y, d.x, 0)) * R.choice((-1, 1)) * .5 + Z_) * L * .35 * k, .010 * k, .002, c, 5)
@prenda
def g_lobo(t, m, x, y, Cz, at):      # cabeza de oso blanco por capucha
    k = t.kc(); b = mt('pelaje_b', '#d8dadb', bump=1.6, esc=60); t.capa(lambda f: all(t.L[i] in ('head', 'neck') and (Cz(i) > .80 or at(i) > -.02 * k) for i in f), b, .045, .02, 1.2); t.bola((x, y - .02 * k, t.top + .01 * k), (.125 * k, .14 * k, .07 * k), b, arr=.12); t.bola((x, y - .15 * k, t.top + .0 * k), (.055 * k, .085 * k, .042 * k), b, arr=.08); t.bola((x, y - .235 * k, t.top + .012 * k), .02 * k, mt('ojo', '#1a1410', rug=.2, bump=0), 7, 5); [t.bola((x + q * .10 * k, y + .02 * k, t.top + .07 * k), (.034 * k, .02 * k, .036 * k), b, 8, 6) for q in (-1, 1)]; [t.bola((x + q * .045 * k, y - .12 * k, t.top + .045 * k), .010 * k, mt('ojo', '#1a1410', rug=.2, bump=0), 6, 5) for q in (-1, 1)]
@prenda
def l_gafas(t):      # antiparras de gnomo, de lente verde
    k = t.kc(); br = met('#c08a48', .3); vi = brillo('#5fe0b0', .7); oj = [t.J[q] for q in ('l-eye', 'r-eye') if q in t.J]; c = t.cab
    for e in oj: d = V3((0, -1, 0)); p = V3((c.x + (e.x - c.x) * 1.15, e.y - .008 * k, e.z)); t.M.palo(p, p + d * .032 * k, .036 * k, .036 * k, br, 14); t.M.palo(p + d * .030 * k, p + d * .036 * k, .027 * k, .025 * k, vi, 12)
    if oj: t.M.torno([(.113 * k, oj[0].z - .012 * k), (.113 * k, oj[0].z + .012 * k)], mt('cuero', '#4a2f1c'), 24, (c.x, c.y + .012 * k), tapa=False)
@prenda
def l_calavera(t):      # cuencas hundidas con un ascua verde, nariz y dientes
    k = t.kc(); ne = mt('hueco', '#0c0a08', rug=1, bump=0); hu = hueso(); c = t.cab; oj = [t.J[q] for q in ('l-eye', 'r-eye') if q in t.J]; v = brillo(t.d.get('ascua', '#46ff9a'), 6)
    for e in oj: t.bola((e.x * 1.08, e.y - .006 * k, e.z - .002 * k), (.028 * k, .020 * k, .026 * k), ne, 10, 7); t.bola((e.x * 1.08, e.y - .024 * k, e.z), .0125 * k, v, 8, 6)
    if oj:
        y = min(p.y for p, l in zip(t.P, t.L) if l == 'head'); z = oj[0].z; t.bola((c.x, y + .022 * k, z - .045 * k), (.013 * k, .024 * k, .022 * k), ne, 8, 6); t.bola((c.x, y + .038 * k, z - .098 * k), (.040 * k, .030 * k, .018 * k), ne, 10, 6)
        for i in range(6): a = (i - 2.5) * .24; [t.M.viga((c.x + .042 * k * math.sin(a), y + .046 * k - .040 * k * math.cos(a), z - s * k), (c.x + .042 * k * math.sin(a), y + .046 * k - .040 * k * math.cos(a), z - (s + .015) * k), .011 * k, hu) for s in (.083, .100)]
@prenda
def l_costillas(t):      # costillar y espinazo a la vista
    k = t.k; hu = hueso(); nz = t.J['neck'].z
    for j in range(6):
        z = nz - (.08 + .055 * j) * k; c, r = t.contorno(z, ('torso',), 48, .012 * k, .03)
        if c is None: continue
        for a0, a1 in ((-math.pi / 2 + .22, math.pi / 2 - .25), (math.pi / 2 + .25, 3 * math.pi / 2 - .22)): t.cordon([V3((c[0] + r[int((a % 6.283) / 6.283 * 48) % 48] * math.cos(a), c[1] + r[int((a % 6.283) / 6.283 * 48) % 48] * math.sin(a), z - .02 * k * math.sin(a))) for a in [a0 + (a1 - a0) * i / 9 for i in range(10)]], .013 * k, hu, 5)
    y = t.frente(0, nz - .15 * k); t.M.viga((0, y - .012 * k, nz - .05 * k), (0, y - .012 * k, nz - .33 * k), .032 * k, hu, .012 * k)
@prenda
def l_barbon(t):      # barba de enano: mechones gruesos hasta el cinto, con anillos
    k = t.kc(); d = t.d; PE = mt('pelo', d.get('pelo', '#3d2818'), rug=.7, bump=.8, esc=60); br = met('#d0a850'); L = d.get('lbarba', .42) * t.k; c = t.cab; y0 = min(p.y for p, l in zip(t.P, t.L) if l == 'head'); nz = t.J['neck'].z; zb = nz + .075 * k; n = d.get('trenzas', 5)
    for j in range(n):
        x = (j - (n - 1) / 2) / max(1, (n - 1) / 2); l = L * (1 - .32 * abs(x)); Q = []
        for i in range(9): u = i / 8; z = zb - l * u; px = c.x + x * (.078 + .012 * u - .03 * u * u) * k; q = t.frente(px, min(z, nz - .05 * t.k)) - .042 * t.k; Q.append((px, min(q, y0 + (.035 + .035 * abs(x)) * k) if u < .5 else q, z))
        for i in range(9): u = i / 8; t.bola(Q[i], ((.044 - .020 * u) * k * (5 / n) ** .5, (.036 - .014 * u) * k, .050 * k), PE, 8, 6, .22)
        if d.get('anillos', 1) and j % 2 == 0: t.M.torno([(.030 * k, Q[6][2] - .012 * k), (.030 * k, Q[6][2] + .012 * k)], br, 10, (Q[6][0], Q[6][1]), tapa=False)
    [t.cordon([V3((c.x, y0 - .004 * k, nz + .115 * k)), V3((c.x + q * .045 * k, y0 - .004 * k, nz + .10 * k)), V3((c.x + q * .085 * k, y0 + .012 * k, nz + .04 * k)), V3((c.x + q * .092 * k, y0 + .012 * k, nz - .03 * k))], .026 * k, PE, 7, .008 * k) for q in (-1, 1)]; t.capa(lambda f: all(t.L[i] in ('head', 'neck') and .06 < (t.P[i].z - nz) / (t.top - nz) < .42 and t.P[i].y < c.y + .015 * k and not ((t.P[i].z - nz) / (t.top - nz) > .27 and abs(t.P[i].x - c.x) < .03 * k) for i in f), PE, .032, .01, 1.8)
@prenda
def l_melena(t): t.falda_pelo(mt('pelo', t.d.get('pelo', '#3d2818'), rug=.7, bump=.8, esc=60))
# ---------- ropa y armadura
@prenda
def l_casaca(t):      # abrigo largo abierto adelante, con galón, solapas y puños
    k = t.k; d = t.d; m = tela(d['casaca']); ga = tela(d.get('orla', '#c79a4a')); nz = t.J['neck'].z; ab = .26; fr = lambda p: not (p.y < 0 and abs(p.x) < (.045 + .10 * max(0, (p.z - t.wz) / (nz - t.wz)) ** 1.5) * k); t.torso_banda(m, .046, t.wz - .03 * k, nz - .0 * k, fr)
    t.capa(lambda f: all(t.L[i] in ('upper', 'fore') for i in f), m, .046, .010, .7); t.falda(t.wz + .05 * k, d.get('lcasaca', .34) * k, m, .13, 7, .03, -math.pi / 2 + ab, 3 * math.pi / 2 - ab, .016 * k, orla=ga)
    for q in (-1, 1): t.cordon([V3((q * (.050 + .10 * u ** 1.5) * k, t.frente(q * (.05 + .10 * u ** 1.5) * k, t.wz + (nz - .05 * k - t.wz) * u) - .050 * k, t.wz + (nz - .05 * k - t.wz) * u)) for u in [i / 7 for i in range(8)]], .016 * k, ga, 5)
    for s in 'lr': h, e = t.J[s + '-hand'], t.J[s + '-elbow']; u = (h - e).normalized(); t.M.palo(h - u * .15 * k, h - u * .03 * k, .058 * k, .072 * k, ga if d.get('punos') else m, 14)
@prenda
def l_faja(t):      # faja de color con las puntas colgando
    k = t.k; m = tela(t.d.get('faja', '#a02c2c')); t.tubo(t.wz + .035 * k, .10 * k, m, .046); c, r = t.contorno(t.wz, ('torso', 'thigh'), 48, .06 * k, .03); a = -math.pi / 2 + .55; b = V3((c[0] + r[28] * math.cos(a), c[1] + r[28] * math.sin(a) - .02 * k, t.wz)); [t.cordon([b, b + V3((q * .02, -.03, -.14)) * k, b + V3((q * .05, -.02 + .02 * math.sin(t.w + q), -.34)) * k], .03 * k, m, 5, .022 * k) for q in (0, 1)]
@prenda
def l_segmentada(t):      # lóriga de bandas, hombreras y tiras de cuero sobre falda roja
    k = t.k; ac = met(t.d.get('metal', '#c0894a')); os_ = met('#7a4a28'); nz = t.J['neck'].z; z0 = t.wz + .03 * k; h = (nz - .10 * k - z0) / 5
    for i in range(5): t.torso_banda(ac, .046, z0 + h * i, z0 + h * (i + 1.25), arr=0); t.tubo(z0 + h * i + .012 * k, .016 * k, os_, .05, ('torso',))
    t.torso_banda(ac, .040, nz - .14 * k, nz - .03 * k, arr=0); t.hombros(ac, 4, 1.); t.tiras(t.d.get('tiras', '#6a2a1c'), ac)
@prenda
def tiras(t, c, ac, z1=.30):      # faldón de tiras de cuero con remate de metal
    k = t.k; m = tela(c)
    for i in range(20):
        a = 2 * math.pi * i / 20; Q = []
        for j in range(5): z = t.wz - .02 * k - z1 * k * j / 4; ce, r = t.contorno(z, ('torso', 'thigh', 'shin'), 48, (.045 + .018 * j) * k, .035 * k); q = r[int(a / 6.2832 * 48) % 48]; Q.append((ce[0] + q * math.cos(a), ce[1] + q * math.sin(a), z))
        for j in range(4): t.M.viga(Q[j], Q[j + 1], .062 * k, m if j < 3 else m, .012 * k) if abs(math.sin(a)) > .5 else t.M.viga(Q[j], Q[j + 1], .012 * k, m, .062 * k)
        t.bola(Q[4], .022 * k, ac, 7, 5)
@prenda
def hombros(t, m, n=3, e=1., puas=None):
    k = t.k
    for s, q in (('l', 1), ('r', -1)):
        h, c = t.J[s + '-shoulder'], t.J[s + '-elbow']; u = (c - h).normalized()
        for i in range(n): t.bola(h + V3((.02 * k * q, 0, .014 * k)) + u * .056 * k * i, ((.096 - .007 * i) * k * e, (.106 - .008 * i) * k * e, (.068 - .005 * i) * k * e), m, 16, 9)
        if puas:
            for a in (-.7, 0, .7): d = V3((q * .7, math.sin(a) * .8, .8)).normalized(); b = h + V3((.03 * q, 0, .02)) * k + d * .06 * k * e; t.M.palo(b, b + d * .13 * k * e, .026 * k * e, .002, puas, 7)
@prenda
def l_hojas(t):      # hombreras y faldones en forma de hoja
    k = t.k; m = met(t.d.get('metal', '#8a9a62')); br = met(t.d.get('metal2', '#d0b060')); t.torso_banda(m, .040, t.wz + .04 * k, t.J['neck'].z - .05 * k, arr=.002); y = lambda x, z: t.frente(x, z) - .046 * k; nz = t.J['neck'].z
    [t.cordon([V3((q * w * math.sin(math.pi * u) * k, y(0, t.wz + .1 * k + (nz - .2 * k - t.wz) * u), t.wz + .06 * k + (nz - .14 * k - t.wz) * u)) for u in [i / 8 for i in range(9)]], .009 * k, br, 5) for q in (-1, 1) for w in (.05, .10)]
    for s, q in (('l', 1), ('r', -1)):
        h = t.J[s + '-shoulder']
        for a, L in ((-.6, .20), (0, .25), (.6, .20)): b = h + V3((-.02 * q, math.sin(a) * .06, .075)) * k; e = h + V3((q * (.10 + .4 * L), math.sin(a) * .15, -.11 - .3 * L)) * k; mi = (b + e) / 2 + V3((q * .06, 0, .05)) * k; w = V3((0, .062, 0)) * k; t.M.pol([b, mi - w, e, mi + w, mi + V3((q * .012, 0, .012)) * k], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, True); t.cordon([b, mi + V3((q * .016, 0, .016)) * k, e], .008 * k, br, 5)
@prenda
def l_placas(t):      # peto oscuro o claro con hombreras; puas = pinchos
    d = t.d; ac = met(d.get('metal', '#5c6068')); k = t.k; t.torso_banda(ac, .044, t.wz + .04 * k, t.J['neck'].z - .04 * k, arr=0); t.hombros(ac, 3, d.get('hombrera', 1.), {'hueso': hueso, 'coral': lambda: mt('coral', '#c8483a', rug=.45, bump=1, esc=26)}.get(d.get('puas'), lambda: ac if d.get('puas') else None)()); br = met(d.get('metal2', '#a88a4c')); t.tubo(t.wz + .035 * k, .07 * k, br, .05); t.bola((0, t.frente(0, t.wz + .04 * k) - .06 * k, t.wz + .035 * k), (.055 * k, .02 * k, .05 * k), br, 12, 8)
    for s in 'lr': e, m = t.J[s + '-elbow'], t.J[s + '-hand']; v = (m - e).normalized(); t.M.palo(e + v * .03 * k, m - v * .02 * k, .060 * k, .050 * k, ac, 14)
    if d.get('grebas', 1): t.capa(lambda f: all(t.L[i] == 'shin' for i in f), ac, .05)
@prenda
def l_brazales(t):
    k = t.k; m = mt('cuero_b', t.d.get('brazal', '#5a3a22'), rug=.7, bump=.5)
    for s in 'lr': e, h = t.J[s + '-elbow'], t.J[s + '-hand']; v = (h - e).normalized(); t.M.palo(e + v * .06 * k, h - v * .02 * k, .054 * k, .044 * k, m, 14)
@prenda
def l_correas(t):      # bandolera cruzada sobre el pecho desnudo
    k = t.k; m = mt('cuero', t.d.get('correa', '#4a2f1c')); nz = t.J['neck'].z
    for q in ((1, -1) if t.d.get('dobles', 1) else (1,)):
        for at in (0, 1): Q = [V3((q * (.13 - .26 * u) * k, t.frente(q * (.13 - .26 * u) * k, nz - .06 * k - (nz - .1 * k - t.wz) * u, at) + (.012 if at else -.012) * k, nz - .06 * k - (nz - .1 * k - t.wz) * u)) for u in [i / 9 for i in range(10)]]; [t.M.viga(Q[i], Q[i + 1], .05 * k, m, .05 * k) for i in range(9)]
@prenda
def l_dientes(t):      # collar de colmillos
    k = t.k; nz = t.J['neck'].z
    for i in range(11): a = -math.pi / 2 + (i - 5) * .24; x = .115 * k * math.cos(a); z = nz - (.10 - .05 * abs(i - 5) / 5) * k; b = V3((x, t.frente(x, z) - .03 * k, z)); t.M.palo(b, b + V3((x * .25, -.025 * k, -.085 * k)), .015 * k, .002, hueso(), 6)
@prenda
def l_piel(t):      # cuello de piel grande, con el color del pueblo
    k = t.k; R = random.Random(5); a, b = t.J['l-shoulder'], t.J['r-shoulder']; c = (a + b) / 2; W = (a - b).length / 2; m = mt('pelaje', t.d.get('cpiel', '#8d7758'), bump=1.8, esc=60)
    for i in range(44): q = 2 * math.pi * i / 22; r = 1.08 if i < 22 else .82; t.bola((c.x + math.cos(q) * W * r, t.J['neck'].y + .02 * k + math.sin(q) * .135 * r * k, c.z + (.05 - .05 * abs(math.cos(q)) + (.0 if i < 22 else .03) + R.uniform(-.012, .012)) * k), (.066 * k, .06 * k, .075 * k), m, 8, 6, arr=.4)
@prenda
def l_harapos(t):      # jirones que cuelgan
    k = t.k; m = tela(t.d.get('harapo', '#1f1c1c')); t.falda(t.wz + .04 * k, .18 * k, m, .12, 13, .05, fuera=.02 * k, muerde=.34 * k)
@prenda
def l_toga(t):      # paño cruzado del hombro a la cadera
    k = t.k; m = tela(t.d.get('toga', '#8c2a24')); nz = t.J['neck'].z
    for j in range(6):
        for at in (0, 1): Q = [V3(((.16 - .30 * u + .012 * j) * k, t.frente((.16 - .30 * u) * k, z, at) + (.034 if at else -.034) * k, z)) for u in [i / 9 for i in range(10)] for z in [nz - .0 * k - (nz - t.wz + .02 * k) * u - .026 * j * k]]; t.cordon(Q, .026 * k, m, 6)
    h = t.J['l-shoulder']; t.cordon([h + V3((-.02, .02, .05)) * k, h + V3((.02, .12, -.2)) * k, h + V3((.0, .15, -.62)) * k], .06 * k, m, 8, .10 * k)
@prenda
def l_aletas(t):      # aletas en antebrazos y pantorrillas
    k = t.k; m = mt('aleta', t.d.get('cresta') or t.d.get('aleta', '#e0705a'), rug=.45)
    for s, q in (('l', 1), ('r', -1)):
        for a, b, d in ((t.J[s + '-elbow'], t.J[s + '-hand'], V3((q * .7, .7, .1))), (t.J.get(s + '-knee'), t.J.get(s + '-foot') or t.J.get(s + '-ankle'), V3((q * .3, .9, 0)))):
            if a is None or b is None: continue
            n = 5; P = []; [P.extend([a + (b - a) * (i / n), a + (b - a) * (i / n - .02) + d * k * (.05 + .10 * math.sin(math.pi * (i + .6) / (n + 1))) * (1 if i % 2 else .7)]) for i in range(n + 1)]; t.M.pol(P, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m)
@prenda
def l_flores(t):      # falda de pétalos y hojas
    k = t.k; R = random.Random(3); C = t.d.get('petalos', ('#6a9a3a', '#86b04a', '#4f7f30')); 
    for j in range(3):
        for i in range(11):
            a = 2 * math.pi * (i + .5 * j) / 11; z0 = t.wz - .02 * k - .07 * j * k; c, r = t.contorno(max(.1, z0), ('torso', 'thigh'), 48, .03 * k, .04 * k); q = r[int((a % 6.283) / 6.283 * 48) % 48]; d = V3((math.cos(a), math.sin(a), 0)); w = V3((-d.y, d.x, 0)) * .062 * k; b = V3((c[0], c[1], z0)) + d * q; L = (.27 - .03 * j) * k; m_ = b + d * .055 * k - Z_ * L * .5; e = b + d * .09 * k - Z_ * L; t.M.pol([b - w * .5, m_ - w, e, m_ + w, b + w * .5, m_ + d * .02 * k], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)], mt('petalo' + str(j), C[(i + j) % len(C)], rug=.7, trans=.2), True)
@prenda
def l_herramientas(t):      # mochila de gnomo: caldera de cobre, chimenea y llave inglesa
    k = t.k; br = met('#c08a48', .3); y = t.frente(0, t.wz + .3 * k, True) + .12 * k; z = t.wz + .06 * k; t.M.torno([(.10 * k, z), (.125 * k, z + .05 * k), (.125 * k, z + .30 * k), (.08 * k, z + .38 * k), (.004, z + .40 * k)], br, 18, (0, y)); [t.M.torno([(.13 * k, z + q * k), (.13 * k, z + (q + .025) * k)], met('#6a4a2c'), 18, (0, y), tapa=False) for q in (.07, .25)]; t.M.palo((.07 * k, y, z + .34 * k), (.07 * k, y, z + .62 * k), .025 * k, .030 * k, met('#7a4a28'), 10); w = V3((-.15 * k, y, z)); t.M.palo(w, w + V3((-.03, 0, .5)) * k, .016 * k, .016 * k, met('#8a8d92'), 7); t.M.torno([(.05 * k, -.02 * k + w.z + .52 * k), (.05 * k, w.z + .56 * k)], met('#8a8d92'), 8, (w.x - .03 * k, w.y))
# ---------- escudos: se llevan en el antebrazo izquierdo y miran hacia afuera
FORMAS = dict(
    redondo=lambda a: (.36 * math.cos(a), .36 * math.sin(a)), torre=lambda a: (.27 * abs(math.cos(a)) ** .45 * (1 if math.cos(a) > 0 else -1), .56 * abs(math.sin(a)) ** .7 * (1 if math.sin(a) > 0 else -1)),
    hoja=lambda a: (.27 * math.cos(a) * (1 - .25 * max(0, math.sin(a))), .64 * abs(math.sin(a)) ** 1.25 * (1 if math.sin(a) > 0 else -1)), lagrima=lambda a: (.28 * math.cos(a) * (1 if math.sin(a) > 0 else 1 - .72 * math.sin(a) ** 2), (.32 if math.sin(a) > 0 else .62) * math.sin(a)), tortuga=lambda a: (.33 * math.cos(a), .42 * math.sin(a)))
@prenda
def l_rodela(t):      # d['escudo'] = (forma, color, borde, adorno, tamaño)
    k = t.k; fo, col, bor, ado, tam = (tuple(t.d['escudo']) + (1.,))[:5]; h = t.J['l-hand'] * .45 + t.J['l-elbow'] * .55; c = V3((h.x + .11 * k, h.y - .02 * k, h.z - .02 * k)); n = 40; R = [tuple(q * k * tam for q in FORMAS[fo](2 * math.pi * i / n + .02)) for i in range(n)]; W = max(abs(q[0]) for q in R); co = (.15 if fo == 'torre' else .07 if fo != 'tortuga' else .14) * k
    p = lambda y, z, e=0: c + V3((co * (1 - (y / W) ** 2) * (1 - .35 * (z / (.6 * k * tam)) ** 2) + e * k, y, z)); niv = (1, .75, .45, .02); P = [p(q[0] * r, q[1] * r) for r in niv for q in R]; C = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)]; me = met(col) if fo in ('hoja',) or ado in ('remaches', 'verde') else mt('escudo', col, rug=.5, bump=.4); bo = met(bor)
    t.M.pol(P, C, me, True); t.M.pol([q - V3((.02 * k, 0, 0)) for q in P], C, mt('asta', '#6b4c30', bump=.6), True); [t.M.viga(P[i], P[(i + 1) % n], .030 * k, bo) for i in range(n)]; L = lambda a, b, g, m, N=8: t.cordon([p(a[0] + (b[0] - a[0]) * i / N, a[1] + (b[1] - a[1]) * i / N, .008) for i in range(N + 1)], g * k, m, 5); H = max(q[1] for q in R); B0 = min(q[1] for q in R)
    um = lambda m, r=.07: t.bola(p(0, 0, .012), (.05 * k, r * k, r * k), m, 14, 8)
    if ado == 'cruz': cl = mt('claro', '#e6dcc0', rug=.6); L((0, H * .9), (0, B0 * .85), .026, cl); L((-W * .85, .07 * k), (W * .85, .07 * k), .026, cl); um(met())
    elif ado in ('remaches', 'verde'): um(bo, .09); [t.bola(p(.26 * k * tam * math.cos(a), .26 * k * tam * math.sin(a), .008), .022 * k, bo, 7, 5) for a in [i * math.pi / 4 for i in range(8)]]; ado == 'verde' and t.bola(p(0, 0, .06), (.02 * k, .045 * k, .045 * k), brillo('#46ff9a', 3), 10, 6)
    elif ado == 'nervios': L((0, H * .96), (0, B0 * .96), .013, bo); [L((0, z * k), (s * W * .72, z * k + .16 * k), .008, bo) for z in (-.34, -.18, -.02, .14) for s in (-1, 1)]
    elif ado == 'rayo': um(bo, .07); [L((0, s * .08 * k), (0, s * .40 * k), .014, bo) for s in (-1, 1)]; [L((s * .06 * k, z * .06 * k), (s * W * .7, z * .30 * k), .010, bo) for s in (-1, 1) for z in (-1, 1)]
    elif ado == 'placas': os_ = mt('placa', bor, rug=.5); [L((a[0] * W, a[1] * H), (b[0] * W, b[1] * H), .012, os_, 5) for a, b in (((-.32, .42), (.32, .42)), ((-.32, .42), (-.5, 0)), ((.32, .42), (.5, 0)), ((-.5, 0), (-.32, -.42)), ((.5, 0), (.32, -.42)), ((-.32, -.42), (.32, -.42)), ((-.32, .42), (-.55, .8)), ((.32, .42), (.55, .8)), ((-.5, 0), (-.97, 0)), ((.5, 0), (.97, 0)), ((-.32, -.42), (-.55, -.8)), ((.32, -.42), (.55, -.8)))]
    elif ado == 'huesos': um(hueso(), .08); [L((.09 * k * math.cos(a), .09 * k * math.sin(a)), (.31 * k * tam * math.cos(a), .31 * k * tam * math.sin(a)), .016, hueso(), 4) for a in [i * math.pi / 3 + .3 for i in range(6)]]; [t.M.palo(P[i], P[i] + (P[i] - c).normalized() * .09 * k, .02 * k, .002, hueso(), 6) for i in range(0, n, 5)]
    elif ado == 'engranaje': um(bo, .06); t.cordon([p(.17 * k * math.cos(a), .17 * k * math.sin(a), .01) for a in [i * math.pi / 12 for i in range(25)]], .014 * k, bo, 5); [L((.17 * k * math.cos(a), .17 * k * math.sin(a)), (.25 * k * math.cos(a), .25 * k * math.sin(a)), .02, bo, 2) for a in [i * math.pi / 4 for i in range(8)]]
# ---------- armas de asta y de mano: d['arma'] = (tipo, largo, color del metal, color del asta)
def hoja_plana(t, b, u, pts, m, e=.010):      # chapa plana en el plano del asta (y, a lo largo)
    v = V3((0, u.z, -u.y)) * -1; k = t.k; n = len(pts); P = [b + V3((q, 0, 0)) + v * y * k + u * z * k for q in (-e * k, e * k) for y, z in pts]; t.M.pol(P, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
@prenda
def l_arma(t):
    k = t.k; ti, L, cm, ca = t.d['arma']; h = t.J['r-hand'] + V3((0, -.05 * k, 0)); ac = met(cm) if cm != 'hueso' else hueso(); as_ = mt('asta', ca, bump=.6); corto = L < 1.4; a, b = (h - Z_ * .16 * k, h + V3((0, -.10, L - .16)) * k) if corto else (V3((h.x - .02, h.y - .04 * k, .03)), V3((h.x + .02, h.y + .10 * k, L * k))); u = (b - a).normalized(); g = .019 if ti not in ('maza', 'hachon') else .024; t.M.palo(a, b, g * k, g * k, as_, 9); H = lambda pts, e=.010: hoja_plana(t, b, u, pts, ac, e)
    if ti == 'punta': t.M.palo(b - u * .05, b + u * .06, .028 * k, .030 * k, ac, 8); t.M.palo(b + u * .05, b + u * .34 * k, .046 * k, .002, ac, 4)
    elif ti == 'elfica': H([(-.012, -.05), (.012, -.05), (.045, .10), (.050, .26), (.020, .42), (-.01, .54), (-.045, .30), (-.030, .10)]); t.M.palo(b - u * .08 * k, b, .03 * k, .024 * k, met('#d0b060'), 9)
    elif ti == 'pilum': t.M.palo(b, b + u * .46 * k, .012 * k, .010 * k, ac, 6); t.M.palo(b + u * .44 * k, b + u * .60 * k, .032 * k, .002, ac, 4)
    elif ti == 'tridente':
        t.M.palo(b, b + u * .36 * k, .018 * k, .002, ac, 6)
        for q in (-1, 1): t.cordon([b, b + V3((q * .10, 0, 0)) * k + u * .05 * k, b + V3((q * .125, 0, 0)) * k + u * .30 * k], .017 * k, ac, 6, .003)
    elif ti == 'astillada': t.M.palo(b - u * .02, b + u * .40 * k, .055 * k, .002, ac, 5); [t.M.palo(b, b + u * .16 * k + V3((q * .12 * k, 0, 0)), .025 * k, .002, ac, 5) for q in (-1, 1)]; t.M.palo(b - u * .10 * k, b, .034 * k, .034 * k, tela('#8a7a5a'), 8)
    elif ti == 'hacha': H([(0, -.10), (.10, -.10), (.26, -.20), (.33, 0), (.26, .18), (.10, .08), (0, .08)], .014)
    elif ti == 'hachon': H([(0, -.13), (.10, -.12), (.30, -.27), (.38, 0), (.30, .25), (.10, .10), (0, .11), (-.10, .10), (-.30, .25), (-.38, 0), (-.30, -.27), (-.10, -.12)], .016); t.M.palo(b, b + u * .18 * k, .03 * k, .002, ac, 5)
    elif ti == 'maza':
        c = b + u * .06 * k; t.bola(c, .115 * k, ac, 12, 8); G = [V3((x, y, z)).normalized() for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if (x, y, z) != (0, 0, 0)]; [t.M.palo(c + d * .10 * k, c + d * .19 * k, .026 * k, .002, ac, 5) for d in G]
    elif ti == 'alabarda': H([(0, .10), (-.10, .14), (-.25, .24), (-.29, .06), (-.27, -.10), (-.20, -.17), (-.10, -.08), (0, -.08), (.14, -.01), (.0, .04)]); t.M.palo(b, b + u * .36 * k, .030 * k, .002, ac, 4)
    elif ti == 'espectral': v = brillo('#46ff9a', 2.2); t.M.palo(b - u * .04, b + u * .40 * k, .05 * k, .002, v, 5); [t.cordon([b, b + V3((q * .10, 0, 0)) * k + u * .04 * k, b + V3((q * .07, 0, 0)) * k + u * .20 * k], .015 * k, met('#3a3f44'), 5, .003) for q in (-1, 1)]
    if t.d.get('banderin'):
        c = b - u * .10 * k; m = tela(t.d['banderin']); n = 7; P = [c + V3((0, .02 + .50 * k * i / n, -.02 * i / n + .02 * math.sin(t.w * 2 + i))) + V3((.03 * math.sin(i * 1.3 + t.w * 2), 0, 0)) - u * (q * .24 * k * (1 - .75 * i / n)) for q in (0, 1) for i in range(n + 1)]; t.M.pol(P, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, True)
@prenda
def l_sable(t, mano='r'):      # hoja curva de abordaje
    k = t.k; h = t.J[mano + '-hand'] + V3((0, -.05 * k, 0)); ac = met('#c8ccd2'); n = 10; P = []
    for i in range(n + 1): u = i / n; c = h + V3((0, -.10 - .22 * u ** 2 - .10 * u, .10 + .62 * u)) * k; w = V3((0, .030 * (1 - .75 * u ** 2), .008)) * k; P += [c - w, c + w]
    t.M.pol([p + V3((q, 0, 0)) for q in (-.007 * k, .007 * k) for p in P], [f for o in (0, 2 * n + 2) for f in [(o + 2 * i, o + 2 * i + 1, o + 2 * i + 3, o + 2 * i + 2) for i in range(n)]] + [(2 * i + s, 2 * i + 2 + s, 2 * n + 2 + 2 * i + 2 + s, 2 * n + 2 + 2 * i + s) for i in range(n) for s in (0, 1)], ac, False); t.M.palo(h + V3((0, .02, -.10)) * k, h + V3((0, -.03, .10)) * k, .020 * k, .020 * k, mt('cuero', '#3a2618'), 8); t.bola(h + V3((0, -.06, .02)) * k, (.05 * k, .045 * k, .07 * k), met('#d0a850'), 10, 7)
SABLE = l_sable
@prenda
def l_sable2(t): SABLE(t, 'l')
@prenda
def l_mosquete(t):      # al hombro al marchar; apuntado si el brazo izquierdo va adelante
    k = t.k; r, l = t.J['r-hand'], t.J['l-hand']; ap = l.y < t.J['l-shoulder'].y - .40 * k; o = (r + V3((0, -.02, .02)) * k) if ap else r + V3((0, -.05, -.05)) * k; u = ((l + V3((0, 0, .05)) * k) - o).normalized() if ap else V3((-.05, .42, 1)).normalized(); wo = mt('nogal', '#5a3420', rug=.5, bump=.3); s = -.26 if ap else -.12; t.M.palo(o + u * s * k, o + u * .10 * k, .046 * k, .028 * k, wo, 8); t.M.palo(o + u * .08 * k, o + u * .80 * k, .027 * k, .020 * k, wo, 8); up = V3((0, 0, .03 * k)) if ap else V3((0, -.03 * k, .01 * k)); t.M.palo(o + u * .10 * k + up, o + u * 1.18 * k + up, .016 * k, .014 * k, met('#8a8d92'), 9); [t.M.palo(o + u * q * k, o + u * (q + .03) * k, .034 * k, .034 * k, met('#d0a850'), 9) for q in (.32, .62)]; t.bola(o + u * .10 * k + up, .03 * k, met('#6a6d72'), 7, 5)
@prenda
def l_roca(t): k = t.k; h = t.J['r-hand']; t.bola(h + V3((0, -.06, .08)) * k, (.13 * k, .12 * k, .11 * k), mt('roca', '#7c8288', bump=2, esc=9), 10, 7, .25)
@prenda
def l_alforja(t): k = t.k; c = V3((.20 * k, t.frente(.12 * k, t.wz) + .05 * k, t.wz - .10 * k)); t.bola(c, (.13 * k, .11 * k, .14 * k), mt('cuero', '#5e4a34', bump=.6), 14, 9, .1); [t.bola(c + V3((a, b, .11)) * k, .055 * k, mt('roca', '#7c8288', bump=2, esc=9), 8, 6, .25) for a, b in ((0, 0), (.06, .03), (-.05, .02))]; t.d.setdefault('dobles', 0); t.l_correas()
# ---------- quién lleva qué
def viste(r, G):
    m = lambda *ks, **v: {k: {**G[k], **{q: (list(x) if isinstance(x, list) else x) for q, x in v.items()}} for k in ks}; H = ('labriego', 'changarin', 'viajero', 'mercader', 'viejo', 'guardia', 'pescador'); F = ('aldeana', 'criada'); todos = H + F + ('chico',)
    def con(ks, fuera=(), **v):      # suma prendas a lo que ya lleva
        mas = v.pop('mas', []); 
        for k in ks: d = {**G[k], **v}; d['lleva'] = [q for q in d.get('lleva', []) if q not in fuera] + mas; G[k] = d
    if r in ('saltmar', 'myrr'):
        my = r == 'myrr'; ca = ('#2c4a86', '#5c3a80', '#7a2f4a') if my else ('#2f4a4e', '#4a3226', '#6a2a30'); pl = ('#e8e0cc', '#d8a23c') if my else (None, '#e8e0cc')
        for i, k in enumerate(('viajero', 'mercader', 'viejo')): con([k], ('capa', 'canasto'), mas=['casaca', 'faja'], casaca=ca[i], faja=('#d0a044' if my else '#a02c2c'), gorro='tricornio', gc=('#2a2434' if my else '#2e2620'), pluma=pl[i % 2], capa=None, punos=1, orla='#d8b25a' if my else '#b98f45', peinado='largo' if i < 2 else 'corto')
        con(['labriego', 'pescador'], gorro='panuelo', gc='#6a3a8c' if my else '#a02c2c', mas=['faja'], faja='#c08a3c' if my else '#2f5a62', camisa='#ece4d2'); con(['changarin'], gorro='panuelo', gc='#d0a044' if my else '#2f5a62', camisa='#ece4d2'); con(F, gorro='panuelo', gc='#d0a044' if my else '#b03a34', mas=['faja'], faja='#5c3a80' if my else '#2f5a62', falda=.2); con(['guardia'], ('peto',), mas=['casaca', 'faja'], casaca=ca[0], faja='#a02c2c', gorro='tricornio', gc='#2a2430', pluma='#e8e0cc', punos=1)
    if r == 'varn':
        L = '#e6dcc6'; ro = '#9c2a22'; con(H + ('chico',), ('capa', 'canasto'), desnudas=1, cana=.06, a=L, camisa=L, orla=ro, chaleco=L, abierto=0, saya=.40, manga=0, gorro=None); con(['viajero', 'labriego'], gorro='velo', gc='#c9a878'); con(['mercader', 'viejo'], mas=['toga'], toga=ro, saya=.8); con(['viejo'], toga='#d8c8a4'); con(['changarin'], a='#b0643c', camisa='#b0643c', chaleco='#b0643c'); con(['pescador'], a='#c89a64', camisa='#c89a64', chaleco='#c89a64'); con(['aldeana'], a=ro, camisa=L, chaleco=ro, gorro='velo', gc=L, delantal=None, falda=.08); con(['criada'], a=L, camisa=L, chaleco=L, orla=ro, mas=['toga'], toga='#c07a34', falda=.08); con(['guardia'], ('peto',), mas=['segmentada'], gorro='romano', a=ro, camisa=ro, escudo=('torre', '#9c2a22', '#d8ab5c', 'rayo', .8))
    if r == 'eldwen': con(H, saya=.92, a='#6f8a3e', orla='#d8b860', gorro=None, camisa='#d8d8b0'); con(todos, orejas=1.7); con(['mercader', 'viejo'], a='#3f6b3a', gorro='diadema'); con(['labriego', 'pescador'], a='#93a058', saya=.7); con(todos, pelo='#d8b868'); con(['viejo'], pelo='#e6e2d6'); con(['aldeana'], a='#8aa050', chaleco='#8aa050', delantal=None, camisa='#efe8cc', orla='#d8b860', falda=.06); con(['criada'], a='#d8cc94', chaleco='#5f7f3a', camisa='#efe8cc', falda=.06)
    if r == 'thalyr': con(todos, orejas=1.7); con(H, saya=.36, a='#2f4a32', chaleco='#3f3424', camisa='#4a5a4a', b='#33302a', abierto=0, cana=.42, bota='#33261a', orla='#7a8a5a', gorro=None); con(['viajero', 'labriego', 'mercader'], gorro='capucha', gc='#28452f', capa='#28452f', lcapa=.8); con(['viajero', 'mercader', 'labriego'], ('capa',), mas=['capa']); con(todos, pelo='#1c1614'); con(['viejo'], pelo='#b8bcc0', saya=.8); con(['aldeana'], a='#2f5a52', chaleco='#2f5a52', camisa='#8fa79a', delantal=None, falda=.12, gorro='diadema'); con(['criada'], a='#3f5a34', chaleco='#4a3826', camisa='#8fa79a', falda=.3); con(['guardia'], ('peto',), mas=['hojas'], metal='#5f7a4a')
    if r in ('khardun', 'durnhal'):
        du = r == 'durnhal'; pe = ('#b8431c', '#c8581f', '#8a2f14') if du else ('#a8582c', '#6a4020', '#3a261a'); X = dict(cabeza=1.24, barba=.8, peinado='largo')
        for i, k in enumerate(H): con([k], ('pieles',), **X, ancho=1.74, alto=1.32, mus=.95, pelo='#e0dccf' if k == 'viejo' else pe[i % 3], lbarba=(.40, .36, .44, .50, .62, .42, .38)[i], trenzas=(5, 3, 5, 5, 3, 5, 3)[i], mas=['barbon'] + ([] if du and k != 'mercader' else ['piel']), cpiel='#8d7758' if not du else '#4a3a30')
        con(F, ('pieles',), cabeza=1.24, ancho=1.55, alto=1.24, pelo=pe[0], peinado='trenza', mas=['piel'], cpiel='#a08a68', gorro='cofia' if du else None); con(['chico'], ancho=1.35, alto=.98, cabeza=1.25)
        if du: con(['labriego', 'changarin', 'pescador'], delantal='#5a3420', peto=1, gorro='hierro', gorjal=0, metal='#5a4a40', desnudo=0); con(['changarin'], desnudo=1, chaleco=None); con(['mercader', 'viajero'], gorro='gorro', gc='#2f2826')
        else: con(['labriego', 'viajero', 'pescador'], gorro='gorro', gc='#8d7758'); con(['mercader'], gorro='cuernos', cuerno=.6)
        con(['guardia'], gorro='hierro' if du else 'cuernos', metal='#5a5450' if du else '#8d929b', metal2='#c08a3c')
    if r == 'umbral':
        for i, k in enumerate(H + F + ('chico',)): con([k], piel='#cfc4a8', flaco=.024, ancho=.98, mus=.2, peinado='calvo', gorro='capucha', gc=('#231f22', '#2c2620', '#1c2422', '#31201f')[i % 4], nariz=0, barba=0, mas=['calavera', 'harapos'], harapo=('#1f1c1e', '#2b2420', '#1d2624')[i % 3], delantal=None, a=('#2c272a', '#3a302a', '#27302e')[i % 3], camisa='#2a2526', chaleco=None, orla='#3f8a68' if i % 3 == 0 else '#4a4038', inclina=9)
        con(['changarin', 'pescador'], gorro=None, camisa='#171413', manga=0, mas=['costillas']); con(['viejo'], alto=1.8, inclina=17); con(['chico'], alto=1.2)
    if r == 'troll': con(todos, piel='#728a4c'); con(['changarin', 'pescador'], piel='#65804f'); con(H, ('pieles',), ancho=1.5, desnudo=1, chaleco=None, manga=0, desnudas=1, cana=.05, bota='#4a3a28', saya=.34, colmillos=1, mas=['piel', 'brazales'], cpiel='#5a4a34', nariz=1.9, orejas=2.1); con(['labriego', 'changarin', 'guardia'], mas=['dientes']); con(['viajero'], desnudo=0); con(F, ('pieles',), ancho=1.34, desnudas=1, mas=['piel', 'dientes'], cpiel='#6a5638', chaleco='#5a4028', gorro=None, orejas=2., delantal=None, falda=.5); con(['chico'], orejas=2., desnudas=1)
    if r == 'gnomo': con(H, cabeza=1.6, alto=1.06, ancho=1.42, barba=.8, pelo='#c8552a', lbarba=.34, trenzas=5, anillos=0, mas=['barbon', 'gafas'], chaleco='#6e4424', abierto=0, camisa='#d8c49a', bota='#4a2a18', nariz=2.1); con(['viejo'], pelo='#ece6da', lbarba=.5); con(['viajero', 'changarin'], ('canasto', 'capa', 'saco'), mas=['herramientas'], brazos={}, inclina=4); con(F, cabeza=1.55, mas=['gafas'], pelo='#c8552a'); con(['chico'], cabeza=1.6, mas=['gafas'], pelo='#d8783a'); con(['guardia'], gorro='hierro', metal='#a8683a', metal2='#d0a050')
    if r == 'hada':
        FL = (('#6a9a3a', '#86b04a', '#4f7f30'), ('#d070a8', '#e89ac8', '#b85a94'), ('#8a7ad0', '#b0a0ea', '#6a5ab8'), ('#e0b850', '#f0d078', '#c89a38'))
        for i, k in enumerate(H + F + ('chico',)): f = k in F or i % 2; con([k], ('canasto', 'capa', 'red', 'saco'), vuela=.42 + .10 * (i % 3), mujer=1, falda=None, saya=.16, desnudas=1, manga=0, cana=.03, mas=['flores'], petalos=FL[i % 4], a=FL[i % 4][0], camisa=FL[i % 4][0], chaleco=FL[i % 4][1], abierto=0, delantal=None, peinado='largo', gorro=('flor', 'diadema', None)[i % 3], pelo=('#e8c890', '#b85a34', '#e6e2ee', '#5a3a24')[i % 4], alas=('#d8ecff', '#f4d0f0', '#dccfff', '#ccf6e4')[i % 4], orejas=1.4, brazal='#6a4a2e')
        con(['guardia'], metal='#c8ccdc', metal2='#e6e0f0', mas=['placas'], grebas=0, gorro='diadema')
    if r == 'centauro': con(todos, cabalgadura=.80); con(['chico'], cabalgadura=.58); con(H + ('chico',), desnudo=1, chaleco=None, manga=0, mas=['correas', 'brazales'], peinado='largo', pelo='#231812', capa='#8a7a5e', piel='#b07448'); con(['mercader', 'viejo'], dobles=0, mas=['piel'], cpiel='#8d7a5a'); con(['viejo'], pelo='#cfc8ba', barba=2); con(['labriego', 'changarin'], barba=1); con(F, camisa='#b8763a', chaleco='#8a4a24', abierto=0, manga=0, mas=['brazales'], piel='#b07448'); con(['guardia'], ('peto',), mas=['placas'], metal='#b8863a', metal2='#e0b860', grebas=0, gorro='romano', pena='#7a2a1c')
    if r == 'gigante': pz = ('#8fb4d0', '#7ea6c8'); [con([k], ('pieles',), piel=pz[i % 2], ancho=1.36, mus=1, pelo='#e6eaee', mas=['piel', 'brazales'] + ([] if k == 'chico' or k in F else ['barbon']), lbarba=(.42, .34, .46, .5, .66, .46, .38, 0, 0, 0)[i], anillos=0, cpiel=('#d8dadb', '#8a7a68', '#5f5a56')[i % 3], barba=.8 if k in H else 0, orejas=.9, manga=0) for i, k in enumerate(H + F + ('chico',))]; con(['changarin', 'labriego', 'pescador'], desnudo=1, chaleco=None, mas=['correas'], dobles=0); con(['viajero'], gorro='lobo'); con(['guardia'], ('peto',), mas=['placas'], metal='#5c6674', metal2='#9fb0c0', gorro=None)
    if r == 'triton': con(H + ('chico',), desnudo=1, desnudas=1, cana=0, chaleco=None, mas=['aletas'], piel='#5a9a8e', bota='#4a867c', a='#3a6a4a', saya=.26, orejas=1.7, colmillos=0); con(['mercader', 'viejo'], mas=['dientes'], saya=.7, a='#2a5a74'); con(['changarin', 'pescador'], piel='#5a8a9c', bota='#4a7688'); con(F, piel='#6aa898', desnudas=1, camisa='#d8a8a0', chaleco='#c87a78', a='#2f7a80', orla='#e8c88a', mas=['aletas'], aleta='#e8906a', orejas=1.6, pelo='#c0483a', delantal=None); con(['criada'], pelo='#2f7a5a'); con(['guardia'], ('peto',), mas=['placas'], metal='#e0cdb8', metal2='#d8a860', puas='coral', hombrera=.95, grebas=0, gorro='corona', gc='#c8483a')
    for k in list(G):      # las tareas quietas copian la ropa nueva
        if k[:2] == 'q.': o = {'q.pesca': 'pescador', 'q.sentado': 'viejo', 'q.siembra': 'labriego'}[k]; q = G[k]; v = dict(G[o]); v['lleva'] = list(q.get('lleva', [])) + [x for x in v.get('lleva', []) if x not in ('red', 'baston', 'canasto', 'saco', 'cesta')]; v.update({x: q[x] for x in ('piernas_p', 'inclina', 'saya') if x in q and (x != 'inclina' or k == 'q.sentado')}); v['brazos'] = q.get('brazos', {}); r != 'hada' or k == 'q.pesca' or v.update(vuela=0); G[k] = v
    return G
CUERPO = ('alto', 'ancho', 'mus', 'orejas', 'barba', 'lbarba', 'trenzas', 'anillos', 'cabeza', 'nariz', 'colmillos', 'flaco', 'desnudo', 'desnudas', 'vuela', 'mujer', 'alas', 'caballo', 'cabalgadura', 'cresta', 'aleta', 'piel', 'pelo', 'cpiel', 'petalos', 'brazal', 'inclina', 'peinado', 'bota', 'cana')
def tropa_de(r, g, T):      # lancero, arquero, guardia y caballero según las ilustraciones
    B = {q: g[q] for q in CUERPO if q in g}; ab = dict(abierto=0); R0 = dict(rup=(-.25, -.3, -1), rfore=(-.05, -1, .25), lup=(.2, -.05, -1), lfore=(.02, -.4, -1)); MOS = dict(rup=(-.30, -.30, -1), rfore=(.02, -.85, .55), lup=(.2, -.05, -1), lfore=(.02, -.35, -1)); S = {}
    if r in ('saltmar', 'neutral'): S = dict(
        lancero=dict(casaca='#2f4146', faja='#a02c2c', orla='#b98f45', gorro='tricornio', gc='#201c1a', lleva=['casaca', 'faja', 'arma', 'rodela'], arma=('punta', 2.3, '#b4b8c0', '#4b3420'), escudo=('redondo', '#4a5a62', '#8f979c', 'remaches', .95), banderin=None), arquero=dict(casaca='#5a3a28', faja='#2f5a62', orla='#b98f45', gorro='tricornio', gc='#2e2018', pluma='#e8e0cc', lleva=['casaca', 'faja', 'mosquete'], brazos=MOS),
        guardia=dict(casaca='#702a30', orla='#d0a850', punos=1, faja='#2f4a4e', gorro='tricornio', gc='#201c1a', pluma='#d0a044', metal='#a8aeb6', grebas=0, capa='#2f5a62', lleva=['casaca', 'placas', 'capa', 'arma'], arma=('alabarda', 2.05, '#b4b8c0', '#4b3420')), caballero=dict(casaca='#4a2a26', faja='#a02c2c', orla='#d0a850', punos=1, gorro='tricornio', gc='#201c1a', pluma='#e8e0cc', capa=None, pelaje='negro', gualdrapa=None, lleva=['casaca', 'faja', 'sable']))
    if r == 'myrr': S = dict(
        lancero=dict(casaca='#5a4028', faja='#a02c3c', orla='#d8b25a', gorro='tricornio', gc='#2a2018', lleva=['casaca', 'faja', 'sable', 'sable2'], brazos=dict(R0, lup=(.35, -.35, -1), lfore=(.15, -1, .1))), arquero=dict(casaca='#2c4a96', faja='#d0a044', orla='#d8b25a', punos=1, gorro='tricornio', gc='#1f2440', pluma='#e8e0cc', lleva=['casaca', 'faja', 'arco', 'carcaj']),
        guardia=dict(casaca='#5c3a90', orla='#d8b25a', punos=1, faja='#d0a044', gorro='tricornio', gc='#2a2038', pluma='#d8a23c', metal='#c8b078', grebas=0, capa='#5c3a90', lleva=['casaca', 'placas', 'capa', 'arma'], arma=('alabarda', 2.05, '#c8ccd2', '#4b3420')), caballero=dict(casaca='#2c4a96', faja='#d0a044', orla='#d8b25a', punos=1, gorro='tricornio', gc='#1f2440', pluma='#e8e0cc', capa='#5c3a90', pelaje='bayo', gualdrapa=None, lleva=['capa', 'casaca', 'faja', 'sable']))
    if r in ('eldwen', 'thalyr'):
        e = r == 'eldwen'; a = '#6f8a3e' if e else '#2f4a32'; o = '#d8b860' if e else '#7a8a5a'; mt_ = '#a8a458' if e else '#4f6e42'; m2 = '#e0c060' if e else '#a8a868'; cp = '#4f7a34' if e else '#24402c'; X = dict(a=a, orla=o, camisa='#8a9a5c' if e else '#3f3424', chaleco=a if e else '#3f3424', metal=mt_, metal2=m2, sinmalla=1, capa=cp, **ab); ar = lambda L: ('elfica', L, '#d8dcc8', '#6a4a2a'); es = ('hoja', mt_, m2, 'nervios', 1.)
        S = dict(lancero=dict(X, saya=.92 if e else .34, gorro='diadema' if e else None, lcapa=1., lleva=['hojas', 'arma', 'rodela'] + (['capa'] if e else []), arma=ar(2.15), escudo=es), arquero=dict(X, saya=.62 if e else .34, gorro=None if e else 'capucha', gc=cp, carco='#a87a3a', lleva=['arco', 'carcaj', 'brazales']), guardia=dict(X, saya=.8 if e else .46, gorro='hoja', lleva=['capa', 'hojas', 'brazales', 'arma'], arma=ar(2.05)),
            caballero=dict(X, gorro='diadema' if e else 'hoja', lcapa=.7, saya=.3, pelaje='tordo', lleva=['capa', 'hojas', 'arma', 'rodela'], arma=ar(2.2), escudo=es, gualdrapa=(cp, o), barda=None if e else (mt_, m2)))
    if r in ('khardun', 'durnhal'):
        d = r == 'durnhal'; mt_, m2 = ('#4c4642', '#c08a3c') if d else ('#8d949e', '#a88a4c'); a = '#6a2a1c' if d else '#54565a'; X = dict(a=a, metal=mt_, metal2=m2, gorro='hierro' if d else 'cuernos', orla=m2, saya=.40, camisa='#5a5048', chaleco=a, **ab); es = ('redondo', '#4c4642' if d else '#7a828c', m2, 'remaches', 1.12); L = ['placas', 'barbon'] + ([] if d else ['piel'])
        S = dict(lancero=dict(X, lleva=L + ['arma', 'rodela'], arma=('punta', 2.5, '#b4b8c0', '#4b3420'), escudo=es), arquero=dict(X, cuerno=.75, chaleco='#5a3a24', lleva=['barbon', 'arco', 'carcaj', 'brazales'] + ([] if d else ['piel'])), guardia=dict(X, cuerno=1.35, hombrera=1.12, capa='#7a2a1c' if d else '#5c5148', lcapa=.95, puas=1 if d else None, lleva=['capa'] + L + ['arma'], arma=('hachon', 1.95, '#c8ccd4' if not d else '#d0a050', '#3f2a1a')),
            caballero=dict(X, capa=None, pelaje='alazan' if d else 'gris', lleva=L + ['arma', 'rodela'], arma=('punta', 2.7, '#c08a3c', '#3f2a1a') if d else ('hacha', 1.15, '#c8ccd4', '#3f2a1a'), escudo=es, gualdrapa=('#4a5a30', '#c08a3c') if d else ('#4a4e56', '#a88a4c'), barda=('#b07a3a', '#e0b860') if d else ('#8d949e', '#a88a4c')))
    if r == 'umbral':
        X = dict(a='#26292b', camisa='#151413', chaleco=None, metal='#3a4044', metal2='#5a6a60', orla='#3f8a68', harapo='#1f2422', saya=.34, grebas=0, sinmalla=1, inclina=4); es = ('lagrima', '#2e3438', '#5a6a68', 'verde', 1.)
        S = dict(lancero=dict(X, gorro=None, lleva=['calavera', 'costillas', 'placas', 'harapos', 'arma', 'rodela'], arma=('astillada', 2.2, '#6a7278', '#3a302a'), escudo=es), arquero=dict(X, gorro='capucha', gc='#1c2220', carco='#cfc4a8', lleva=['calavera', 'costillas', 'harapos', 'arco', 'carcaj']), guardia=dict(X, gorro='cuernos', cuerno=1.2, puas=1, hombrera=1.15, capa='#161a1a', lleva=['calavera', 'capa', 'placas', 'harapos', 'arma'], arma=('hachon', 2.0, '#6a7278', '#2a2420')),
            caballero=dict(X, gorro='capucha', gc='#16201c', capa='#16201c', lcapa=.8, pelaje='espectro', gualdrapa=None, lleva=['calavera', 'capa', 'placas', 'arma'], arma=('espectral', 2.25, '#6a7278', '#2a2420')))
    if r == 'varn':
        ro = '#9c2a22'; X = dict(a=ro, camisa=ro, chaleco=None, metal='#c0894a', orla='#d8ab5c', saya=.40, desnudas=1, cana=.3, bota='#5a3420', sinmalla=1); es = ('torre', ro, '#d8ab5c', 'rayo', .95); L = ['segmentada', 'brazales']
        S = dict(lancero=dict(X, gorro='romano', lleva=L + ['arma', 'rodela'], arma=('pilum', 1.9, '#b4b8c0', '#6b4a2c'), escudo=es), arquero=dict(X, gorro='velo', gc='#b8925c', metal='#8a5230', lleva=L + ['arco', 'carcaj']), guardia=dict(X, gorro='romano', transversal=1, metal='#d8a850', capa=ro, lleva=['capa'] + L + ['arma'], arma=('punta', 2.2, '#d8ab5c', '#4b3420')), caballero=dict(X, gorro='romano', capa=ro, lcapa=.6, pelaje='bayo', lleva=['capa'] + L + ['arma', 'rodela'], arma=('pilum', 2.2, '#b4b8c0', '#6b4a2c'), escudo=('redondo', ro, '#d8ab5c', 'rayo', 1.), gualdrapa=(ro, '#d8ab5c'), barda=('#8a2a20', '#d8ab5c')))
    if r == 'troll':
        X = dict(a='#6a4a2c', orla='#8a6a40', saya=.36, chaleco=None, camisa='#5a4a30', metal='#5f584c', metal2='#8a7a5a', cpiel='#5a4a34', desnudo=1, desnudas=1); L = ['piel', 'dientes', 'brazales']
        S = dict(lancero=dict(X, gorro=None, lleva=L + ['arma', 'rodela'], arma=('astillada', 2.05, 'hueso', '#5a4028'), escudo=('redondo', '#7a4a2a', '#6a5a44', 'huesos', 1.05)), arquero=dict(X, desnudo=0, manga=0, chaleco='#4a3a26', gorro='capucha', gc='#5a4a30', lleva=['arco', 'carcaj', 'brazales'], **ab), guardia=dict(X, gorro='cuernos', cuerno=1.2, puas='hueso', hombrera=1.25, grebas=0, lleva=['piel', 'placas', 'arma'], arma=('maza', 1.7, '#5a5a5c', '#4a3420')), caballero=dict(X, gorro=None, capa=None, pelaje='jabali', lleva=L + ['arma'], arma=('astillada', 2.2, '#9a9ea2', '#5a4028')))
    if r == 'gnomo':
        X = dict(a='#6e4424', orla='#d0a050', camisa='#7a5a3a', chaleco='#6e4424', metal='#b0703a', metal2='#d8a850', gorro='hierro', gorjal=0, saya=.36, sinmalla=1, **ab); L = ['placas', 'barbon', 'gafas']
        S = dict(lancero=dict(X, lleva=L + ['arma', 'rodela'], arma=('punta', 2.7, '#c0c4c8', '#5a3420'), escudo=('redondo', '#8a5a34', '#c08a48', 'engranaje', 1.05)), arquero=dict(X, gorro=None, peinado='corto', carco='#b0703a', lleva=['barbon', 'gafas', 'arco', 'carcaj', 'brazales']), guardia=dict(X, alto=1.42, ancho=1.75, cabeza=1.25, mus=1, hombrera=1.7, metal='#c08038', gorro='hierro', lleva=['placas', 'gafas', 'barbon', 'herramientas', 'arma'], lbarba=.2, arma=('maza', 1.7, '#8a8d92', '#6a4a2c')), caballero=dict(X, gorro=None, peinado='corto', capa=None, pelaje='carnero', lleva=L + ['arma'], arma=('punta', 2.6, '#c0c4c8', '#5a3420')))
    if r == 'hada':
        V = ('#6a9a3a', '#86b04a', '#4f7f30'); X = dict(a='#6a9a3a', camisa='#6a9a3a', chaleco='#6a9a3a', petalos=V, saya=.16, metal='#c4ccd8', metal2='#e8ecf4', grebas=0, peinado='largo', sinmalla=1, **ab); es = ('hoja', '#7ab03a', '#d8e0ec', 'nervios', .85)
        S = dict(lancero=dict(X, gorro='diadema', pelo='#cfd0da', lleva=['flores', 'placas', 'arma', 'rodela'], arma=('elfica', 2.1, '#d8e4f4', '#8a8a9a'), escudo=es), arquero=dict(X, gorro='flor', pelo='#8a4a28', carco='#5a8a30', lleva=['flores', 'arco', 'carcaj', 'brazales']), guardia=dict(X, gorro='flor', pelo='#b8b0c0', petalos=('#b8a8e0', '#d0c4f0', '#a090d0'), a='#a898d8', camisa='#a898d8', metal='#c8c0e0', hombrera=1.15, lleva=['flores', 'placas', 'arma'], alas='#e4d8ff', arma=('elfica', 2.3, '#e4e8f8', '#a8a8c0')), caballero=dict(X, gorro='flor', pelo='#e8e0d0', capa=None, pelaje='ciervo', lleva=['flores', 'brazales', 'arma'], arma=('elfica', 2.0, '#d8e4f4', '#8a6a4a')))
    if r == 'centauro':
        P = [('#7a3e20', '#22160f'), ('#8a7464', '#3a2a20'), ('#3a2620', '#17100b'), ('#a04a22', '#22100a')]; X = dict(a='#7a4a28', orla='#c8963c', chaleco=None, saya=.24, metal='#b8863a', metal2='#e0b860', grebas=0, peinado='largo', pelo='#1f1510'); L = ['correas', 'brazales']
        S = dict(lancero=dict(X, caballo=P[0], gorro=None, lleva=L + ['arma', 'rodela'], arma=('punta', 2.1, '#a8683a', '#6b4a2c'), banderin='#a83020', escudo=('redondo', '#8a6a48', '#6a4a2c', 'remaches', 1.05)), arquero=dict(X, caballo=P[1], gorro=None, lleva=['correas', 'brazales', 'arco', 'carcaj'], dobles=0), guardia=dict(X, caballo=P[2], desnudo=0, camisa='#5a3420', gorro='romano', pena='#6a2418', hombrera=1.15, lleva=['placas', 'tiras_', 'arma'], arma=('hachon', 1.9, '#d8ab5c', '#4b2f1c')), caballero=dict(X, monta=0, caballo=P[3], gorro=None, barba=1.2, capa=None, cpiel='#8d7a5a', lleva=['piel'] + L + ['arma'], arma=('astillada', 2.5, '#b4b8c0', '#6b4a2c')))
        for d in S.values(): d['lleva'] = [x for x in d['lleva'] if x != 'tiras_']
    if r == 'gigante':
        X = dict(a='#3c4654', orla='#a8c4d8', camisa='#6a7684', chaleco='#3c4654', metal='#5c6674', metal2='#9fb0c0', saya=.42, sinmalla=1, manga=0, gorro=None, desnudo=0, **ab); 
        S = dict(lancero=dict(X, cpiel='#5f5a56', lleva=['placas', 'piel', 'barbon', 'arma', 'rodela'], arma=('astillada', 2.1, '#a8c0d0', '#5a4434'), escudo=('redondo', '#4a4a4e', '#7a8a98', 'remaches', 1.1)), arquero=dict(X, desnudo=1, chaleco=None, peinado='calvo', dobles=0, lleva=['barbon', 'brazales', 'alforja', 'roca']), guardia=dict(X, cpiel='#e4e6e8', hombrera=1.2, lleva=['placas', 'piel', 'barbon', 'arma'], arma=('hachon', 1.95, '#a8dcf4', '#5a4434')), caballero=dict(X, capa=None, pelaje='mamut', cpiel='#d8dadb', lleva=['placas', 'piel', 'barbon', 'arma'], arma=('astillada', 2.5, '#a8c0d0', '#5a4434')))
    if r == 'triton':
        X = dict(a='#2f6a5a', orla='#e8c88a', chaleco=None, saya=.34, metal='#e6d4c0', metal2='#d8a860', grebas=0, puas='coral', gc='#c8483a', aleta='#d8604a'); 
        S = dict(lancero=dict(X, gorro='corona', lleva=['placas', 'aletas', 'arma', 'rodela'], arma=('tridente', 2.0, '#e0b860', '#c0924a'), escudo=('tortuga', '#8a9040', '#4f5a28', 'placas', 1.)), arquero=dict(X, gorro=None, carco='#c8483a', cresta='#c8604a', lleva=['correas', 'brazales', 'aletas', 'arco', 'carcaj'], correa='#e0cdb8'), guardia=dict(X, desnudo=0, camisa='#8a2a24', metal='#c0402c', metal2='#e0a850', hombrera=1.25, gorro='corona', cerrado=1, cresta=None, lleva=['placas', 'arma'], arma=('hachon', 1.95, '#d86048', '#5a3428')), caballero=dict(X, gorro='corona', capa=None, pelaje='hipocampo', lleva=['placas', 'aletas', 'arma'], arma=('tridente', 2.2, '#e0b860', '#c0924a')))
    for k, d in S.items(): T[k] = {**{q: v for q, v in T[k].items() if q not in ('pena', 'chaleco')}, **B, **({'peinado': 'calvo'} if d.get('gorro') in ('romano', 'hierro', 'cuernos', 'corona') else {}), **d}
    return T
