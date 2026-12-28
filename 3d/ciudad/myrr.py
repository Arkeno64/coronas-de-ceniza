# Myrr: la ciudad de los mercaderes. Revoques cálidos, teja naranja y toldos violetas; el palacio es un castillo gris de techos verde mar que
# guarda su propio puerto, con grúas y cañones. Las casas son las del puerto (saltmar.py) con otra paleta; las herramientas, de aldric.py.
import numpy as np, aldric, saltmar
from aldric import *
from saltmar import edificio, casa_s, nave, torrecita, almenas, grua, muelle
CX = Matrix.Translation; TAU = 2 * math.pi
def materiales_r():
    m = material; T = material_tex; aldric.materiales_r(); saltmar.materiales_s()
    MT.update(piedra=T('piedra_y', 'sillar_gemini.webp', 2.6, (1.16, 1.08, .95), suciedad=.35, isla=.2), sillar=T('sillar_y', 'sillar_gemini.webp', 3.4, (1.24, 1.15, 1.0), suciedad=.45), gris_s=T('sillar_yg', 'sillar_gemini.webp', 3.6, (.92, .91, .89), suciedad=.55, isla=.22), mamp_g=T('mamp_yg', 'mamposteria_gemini.webp', 3.2, (.84, .83, .81), suciedad=.5, bump=1),
        verde=m('teja_y', ['#a94f2a', '#ba5d33', '#94421f', '#c87042'], rug=.9, suciedad=0, variar=.4, bump=.3), teja=m('teja_y1', ['#a94c2a', '#bb5b33', '#934021', '#c96f43'], rug=.9, suciedad=0, variar=.4, bump=.3), teja_c=m('teja_y2', ['#b7683a', '#c67b49', '#a25930', '#d39058'], rug=.9, suciedad=0, variar=.4, bump=.3), mar=m('teja_ym', ['#23666a', '#2c7579', '#1c565a', '#3a878a'], rug=1, suciedad=0, variar=.35, bump=.3),
        tela=m('tela_y', ['#6a3f98'], bump=.1, suciedad=0, trans=.2), tela2=m('tela_y2', ['#d9c79a'], bump=.1, suciedad=0, trans=.2), postigo=m('postigo_y', ['#4d6a86', '#5b7a97', '#425d77'], suciedad=0), cobre=m('cobre_y', ['#b0683c', '#c27a49', '#98562f'], rug=.38, metal=.75, suciedad=.1, bump=.15), luz=m('luz_y', ['#ffd27a', '#ffe09a'], bump=0, emite=1.4, suciedad=0, mascara=(0, 0, 1)))
    MT.setdefault('roca', MT['mamp']); MT['mar'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .15; MT['azul'] = MT['mar']; MT['gris'] = MT['teja_b']; MT['teja2'] = MT['teja_b']
    MT['revoques'] = [T('rev_y%d' % i, 'revoque.webp', 3.6, c, bump=.5, suciedad=.6, mancha=.2) for i, c in enumerate([(1.28, 1.16, .92), (1.26, 1.08, .8), (1.24, .98, .78), (1.3, 1.24, 1.08), (1.14, .94, .7)])]; MT['pared'] = MT['revoques'][0]; MT['estandarte'] = material_tela('estandarte_y', AQUI + '/telas/estandarte_myrr.jpg'); MT['bandera_t'] = material_tela('bandera_y', AQUI + '/telas/bandera_myrr.jpg')
def torre_m2(s, x, y, r, z0, h, ht=0, band=None, mat='gris_s'):      # torre cuadrada del castillo con chapitel verde mar
    s.pol([(x + a * (r + e), y + b * (r + e), z) for z, e in ((z0 - 1, .9), (z0 + 2.2, 0)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MT['mamp_g']); s.cubo(x - r + .05, x + r - .05, y - r + .05, y + r - .05, z0, z0 + h, MT['mortero']); H = z0 + h
    for i, (o, U, N, l) in enumerate(s.caras(x - r, x + r, y - r, y + r)[:2]): s.bloques(o, U, N, l, z0, H, MT[mat], 1.0, .5, .07); [s.ventana(o, U, N, r, z, .6, 1.5, True, luz=s.R.random() < .5) for z in np.arange(z0 + 4.4, H - 2, 3.8)]; n = int(l / .8); [s.caja(o + U * l * (j + .5) / n + N * .2 + Z_ * (H - .4), U * .15, N * .26, Z_ * .35, MT['piedra']) for j in range(n)]
    q = r + .4; s.cubo(x - q, x + q, y - q, y + q, H - .05, H + 1.5 if ht else H + .3, MT[mat])
    if ht: [[s.ventana(o, U, N, l * (j + .5) / 3, H + .3, .5, .8, False, luz=True) for j in range(3)] for o, U, N, l in s.caras(x - q, x + q, y - q, y + q)[:2]]; chapitel(s, x, y, q, H + 1.5, ht, 'mar', .4); s.torno([(.05, H + 1.2 + ht), (.24, H + 1.6 + ht), (.03, H + 2 + ht), (.02, H + 3 + ht)], MT['oro'], 9, (x, y))
    else: almenas(s, x - q, x + q, y - q, y + q, H + .25, mat)
    if band: bandera_s(s, x, y, H + (1.5 + ht if ht else .3), band, band * .8)
def canonera(s, x, y, r, z0, h, a):      # torre redonda y baja con un cañón arriba
    s.torno([(r + .9, z0 - 1.5), (r, z0 + 2)], MT['mamp_g'], 32, (x, y)); s.torno([(r - .05, z0), (r - .05, z0 + h)], MT['mortero'], 32, (x, y)); s.anillo(r, z0, z0 + h, MT['gris_s'], 1, .5, .07, (x, y)); H = z0 + h; s.torno([(r, H - .6), (r + .45, H), (r + .45, H + .1), (r - .1, H + .1)], MT['piedra'], 32, (x, y)); s.torno([(r - .1, H + .1), (r - .1, H + .16)], MT['losa'], 32, (x, y)); n = 11
    for i in range(n): t = TAU * i / n; d = V3((math.cos(t), math.sin(t), 0)); s.caja(V3((x, y, H + .65)) + d * (r + .15), V3((-d.y, d.x, 0)) * r * .19, d * .26, Z_ * .55, MT['gris_s'])
    d = V3((math.cos(a), math.sin(a), 0)); c = V3((x, y, H + 1.1)); u = V3((-d.y, d.x, 0)); s.palo(c - d * 1.5, c + d * 2.9 + Z_ * .5, .46, .3, MT['hierro'], 14); s.palo(c + d * 2.7 + Z_ * .46, c + d * 3 + Z_ * .52, .38, .38, MT['hierro'], 14); [s.caja(c + u * q * .5 - Z_ * .45 - d * .5, d * 1.3, u * .14, Z_ * .4, MT['madera']) for q in (-1, 1)]; [s.palo(c + u * q * .62 + d * e - Z_ * .7, c + u * q * .86 + d * e - Z_ * .7, .36, .36, MT['madera'], 12) for q in (-1, 1) for e in (-1.3, .4)]
# ---------- centros de las ciudades que no son capital, en el orden del mapa
def v_palazzo():
    s = Es(90); X, Y = 7.5, 6; s.losas(-10, 10, -8.8, 8.8, MT['losa'], 1.3, .06); R = MT['revoques'][0]; H = 11.4; s.cubo(-X, X, -Y, Y, 0, H, R); s.cubo(-X - .1, X + .1, -Y - .1, Y + .1, 0, .8, MT['mamp']); s.esquinas(-X, X, -Y, Y, .8, H)
    for i, (o, U, N, l) in enumerate(s.caras(-X, X, -Y, Y)[:2]):
        n = 5 if i == 0 else 4; b = 1.9; s.caja(o + U * l / 2 + N * b / 2 + Z_ * 4, U * l / 2, N * b / 2, Z_ * .18, MT['piedra'])
        for j in range(n):
            u = l * (j + .5) / n; [s.ventana(o, U, N, u, z, 1.05, 1.8, True, True, luz=s.R.random() < .5) for z in (5, 8.6)]; s.pol([o + U * (u + q * .5) + N * .06 + Z_ * z for q in (-1, 1) for z in (.2, 3)] , [(0, 2, 3, 1)], MT['oscuro']); j % 2 == 0 and s.toldo(o, U, N, u, 11 if 0 else 7.05, 1.3, .7, 'tela'); s.maceta(*(o + U * u + N * 1.5).xy, 4.2, 'rosa')
        for j in range(n + 1): u = min(max(l * j / n, .25), l - .25); p = o + U * u + N * (b - .25); s.torno([(.28, 0), (.2, .3), (.18, 2.6), (.3, 3)], MT['piedra'], 12, p.xy); s.caja(p + Z_ * 4.65, U * .12, N * .12, Z_ * .5, MT['piedra'])
        for j in range(n): a0, a1 = l * j / n, l * (j + 1) / n; K = 8; f = lambda t: (a0 + (a1 - a0) * (.5 - .42 * math.cos(t)), 2.8 + math.sin(t) * .85); [s.pol([o + N * (b - .1) + U * f(t0)[0] + Z_ * f(t0)[1], o + N * (b - .1) + U * f(t1)[0] + Z_ * f(t1)[1], o + N * (b - .1) + U * f(t1)[0] + Z_ * 3.9, o + N * (b - .1) + U * f(t0)[0] + Z_ * 3.9], [(0, 1, 2, 3)], R) for t0, t1 in zip(np.linspace(0, math.pi, K + 1), np.linspace(0, math.pi, K + 1)[1:])]
        s.caja(o + U * l / 2 + N * (b - .25) + Z_ * 5.15, U * l / 2, N * .14, Z_ * .08, MT['piedra']); [s.torno([(.05, 4.2), (.1, 4.6), (.05, 5.1)], MT['piedra'], 6, (o + U * l * (j + .5) / (n * 6) + N * (b - .25)).xy) for j in range(n * 6)]
    s.cubo(-X - .5, X + .5, -Y - .5, Y + .5, H - .1, H + .25, MT['piedra']); s.tejado(-X, X, -Y, Y, H + .25, '4', .42, 'teja', .7); s.cubo(-2.4, 2.4, -Y - .1, -Y + 1, H, H + 2.6, R); s.pol([(-2.7, -Y - .14, H + 2.6), (2.7, -Y - .14, H + 2.6), (0, -Y - .14, H + 4)], [(0, 1, 2)], MT['piedra']); s.tejado(-2.4, 2.4, -Y - .1, -Y + 4, H + 2.6, 'y', .55, 'teja', .3); s.ventana((0, -Y - .12, 0), X_, -Y_, 0, H + .7, 1.3, 1.5, True, luz=True); s.estandarte((X + .15, 0, H - 1), Y_, X_, 1.5, 4.6); return s
def v_domo():
    s = Es(91); R = MT['revoques'][3]; s.losas(-9.5, 9.5, -9.5, 9.5, MT['losa'], 1.3, .06)
    for w, d in ((3.4, 8.2), (8.2, 3.4)): s.cubo(-w, w, -d, d, 0, 6.6, R); s.cubo(-w - .08, w + .08, -d - .08, d + .08, 0, .7, MT['mamp']); t = 'y' if w < d else 'x'; h = s.tejado(-w, w, -d, d, 6.6, t, .6, 'teja', .4); s.hastial(-w, w, -d, d, 6.6, t, h, R)
    s.puerta((0, -8.25, 0), X_, -Y_, 0, 2, 3.2, True, 0, 3); rosa(s, (0, -8.28, 5.6), X_, -Y_, .9); rosa(s, (8.28, 0, 5.4), Y_, X_, .9); [s.ventana((8.22, -3.4, 0), Y_, X_, u, 1.6, .9, 2, True, luz=True) for u in (1.4, 5.4)]
    for q in (-1, 1): s.torno([(2.5, 0), (2.5, 4.6)], R, 24, (q * 4.6, -4.6)); s.capucha([(2.9, 4.5), (1.6, 5.7), (.05, 6.6)], MT['teja'], .3, .42, c=(q * 4.6, -4.6), base=MT['madera']); [s.ventana(V3((q * 4.6 + math.cos(a) * 2.52, -4.6 + math.sin(a) * 2.52, 0)), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, 1.6, .7, 1.7, True, luz=True) for a in (-2, -1, 0)]
    r = 3.9; s.torno([(r, 6), (r, 11)], R, 32); s.torno([(r + .1, 10.4), (r + .5, 10.8), (r + .1, 11.1)], MT['piedra'], 32); [s.ventana(V3((math.cos(a), math.sin(a), 0)) * (r + .02), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, 8, .8, 1.7, True, luz=True) for a in np.linspace(0, TAU, 10, False)]; t = s.cupula(0, 0, r + .3, 11, 'cobre', True); cruz(s, 0, 0, t - .2, .8)
    M0 = s.M; s.M = CX((7, 7, 0)); s.cubo(-1.7, 1.7, -1.7, 1.7, 0, 15, R); s.esquinas(-1.7, 1.7, -1.7, 1.7, 0, 15); [s.ventana(o, U, N, 1.7, 11.6, 1.4, 2.3, True, luz=False) for o, U, N, l in s.caras(-1.7, 1.7, -1.7, 1.7)[:2]]; s.cubo(-1.95, 1.95, -1.95, 1.95, 14.8, 15.2, MT['piedra']); chapitel(s, 0, 0, 1.7, 15.2, 2.6, 'teja', .4); cruz(s, 0, 0, 17.8, .6); s.M = M0; s.ciprescito(-7.6, -7.6, 7); s.ciprescito(7.8, -7.6, 6.6); return s
def reloj(s, c, U, N, r=1.2):
    c, U, N = V3(c), V3(U), V3(N); n = 24; p = lambda a, q: c + (U * math.cos(a) + Z_ * math.sin(a)) * q; s.pol([p(TAU * i / n, r) + N * .05 for i in range(n)], [tuple(range(n))], MT['esfera']); [s.viga(p(TAU * i / n, r * 1.05), p(TAU * (i + 1.05) / n, r * 1.05), .2, MT['cobre']) for i in range(n)]; [s.viga(p(TAU * i / 12, r * .78) + N * .1, p(TAU * i / 12, r * .92) + N * .1, .1, MT['hierro'], .04) for i in range(12)]; s.viga(c + N * .1, p(1, r * .5) + N * .1, .14, MT['hierro'], .05); s.viga(c + N * .1, p(2.4, r * .75) + N * .1, .1, MT['hierro'], .05)
def v_reloj():
    s = Es(92); s.losas(-7, 7, -7, 7, MT['losa'], 1.2, .06); r = 2.9; H = 20; s.cubo(-r - .6, r + .6, -r - .6, r + .6, 0, 2.4, MT['sillar']); s.cubo(-r - .75, r + .75, -r - .75, r + .75, 2.3, 2.6, MT['piedra']); s.cubo(-r, r, -r, r, 0, H, MT['revoques'][3]); s.esquinas(-r, r, -r, r, 2.6, H)
    for z in (8.4, 13.4, H - .2): s.cubo(-r - .3, r + .3, -r - .3, r + .3, z, z + .35, MT['piedra'])
    for o, U, N, l in s.caras(-r, r, -r, r)[:2]: reloj(s, o + U * r + N * .08 + Z_ * 11.2, U, N, 1.6); s.ventana(o, U, N, r, 4.4, 1.1, 2.2, True, luz=True); [s.ventana(o, U, N, r + q * 1.25, 15, 1.2, 2.9, True, luz=False) for q in (-1, 1)]; s.estandarte(o + U * r + N * .3 + Z_ * 8.2, U, N, 1.3, 3.4) if 0 else None
    s.puerta((0, -r - .65, 0), X_, -Y_, 0, 1.6, 2.1, True, 0, 1); chapitel(s, 0, 0, r + .1, H + .15, 3.4, 'teja', .5); bandera_s(s, 0, 0, H + 3.4, 3.4, 2.8); [(s.maceta(x, y, 0, 'rosa', .4)) for x in (-5.6, 5.6) for y in (-5.6, 5.6)]; return s
def v_banco():
    with Con(teja='teja'): s = aldric.audiencia()
    return s
def v_faro():
    s = Es(94); R = s.R; [penasco(s, math.cos(a) * R.uniform(6, 7.6), math.sin(a) * R.uniform(6, 7.6), R.uniform(0, .8), R.uniform(1.2, 2.2)) for a in np.linspace(0, TAU, 26, False)]; s.torno([(6.6, 0), (6.2, 1.8), (6.2, 1.9)], MT['mamp'], 32); z = 1.8; H = 17; q = lambda zz: 3.9 - 1.2 * (zz - z) / H; s.torno([(q(z) - .05, z), (q(z + H) - .05, z + H)], MT['mortero'], 36); s.anillo(q(z), z, z + H, MT['sillar'], 1, .5, .06, rf=q)
    n = 30
    for i in range(n): a = -2.6 + 3.5 * i / n; d = V3((math.cos(a), math.sin(a), 0)); hh = 7.6 * (i + 1) / n; s.caja(d * (q(z + hh) + .75) + Z_ * (z + hh / 2), V3((-d.y, d.x, 0)) * .34, d * .75, Z_ * hh / 2, MT['piedra'])
    for zz in (6, 11.5): [s.ventana(V3((math.cos(a), math.sin(a), 0)) * (q(zz) + .04), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, zz, .8, 1.7, True, luz=True) for a in (-2.2, -.9, .2)]
    s.puerta((0, -3.95, 0), X_, -Y_, 0, 1.5, 2.6, True, z, 0); t = z + H; s.torno([(2.7, t - .8), (4, t), (4, t + .35)], MT['piedra'], 32); [s.torno([(.1, t + .3), (.16, t + .8), (.08, t + 1.2)], MT['piedra'], 7, (3.75 * math.cos(a), 3.75 * math.sin(a))) for a in np.linspace(0, TAU, 22, False)]; s.torno([(3.65, t + 1.2), (3.9, t + 1.2), (3.9, t + 1.4), (3.65, t + 1.4)], MT['piedra'], 32, tapa=False)
    s.torno([(1.7, t + .3), (1.7, t + 3.6)], MT['luz'], 20); [s.palo((2 * math.cos(a), 2 * math.sin(a), t + .3), (2 * math.cos(a), 2 * math.sin(a), t + 3.7), .16, .16, MT['piedra']) for a in np.linspace(0, TAU, 8, False)]; s.torno([(2.4, t + 3.6), (2.5, t + 3.9), (2.3, t + 4)], MT['piedra'], 28); c = s.cupula(0, 0, 2.2, t + 4, 'cobre', False); bandera_s(s, 0, 0, c - .4, 3, 2.6); return s
def v_mercado():
    s = Es(95); [s.torno([(q, z), (q, z + .3)], MT['losa'], 8, suave=False) for q, z in ((11, 0), (10.4, .3))]; z = .6; r = 8; s.torno([(6.2, z), (6.2, z + 3.6)], MT['oscuro'], 8, suave=False); P = [V3((math.cos(TAU * (i + .5) / 8) * r, math.sin(TAU * (i + .5) / 8) * r, 0)) for i in range(9)]
    for a, b in zip(P, P[1:]):
        U = (b - a).normalized(); N = V3((U.y, -U.x, 0)); l = (b - a).length; s.torno([(.5, z), (.38, z + .4), (.34, z + 3.4), (.55, z + 3.9)], MT['piedra'], 12, a.xy); K = 9; f = lambda t: (l * (.5 - .44 * math.cos(t)), z + 2.4 + 1.2 * math.sin(t)); T_ = np.linspace(0, math.pi, K + 1); [s.pol([a + U * f(t0)[0] + Z_ * f(t0)[1], a + U * f(t1)[0] + Z_ * f(t1)[1], a + U * f(t1)[0] + Z_ * (z + 5), a + U * f(t0)[0] + Z_ * (z + 5)], [(0, 1, 2, 3), (3, 2, 1, 0)], MT['revoques'][0]) for t0, t1 in zip(T_, T_[1:])]; s.toldo(a, U, N, l / 2, z + 3.3, l * .72, 1.8, 'tela')
        for i in range(3): p = a + U * l * (.25 + .25 * i) + N * .9; s.cajon(p.x, p.y, .7, z, math.atan2(U.y, U.x), True)
        p = a + U * l * .5 - N * .9; s.barril(p.x, p.y, .32, .85, z)
    s.torno([(r + .3, z + 4.9), (r + .3, z + 5.2)], MT['piedra'], 8, suave=False); s.capucha([(r + .8, z + 5), (4.6, z + 7.4), (2.1, z + 8.9)], MT['teja'], .32, .46, base=MT['madera']); s.torno([(2, z + 8.6), (2, z + 10.6)], MT['revoques'][3], 20); [s.ventana(V3((math.cos(a), math.sin(a), 0)) * 2.02, (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, z + 9.1, .6, 1.1, True, luz=True) for a in np.linspace(0, TAU, 8, False)]; s.cupula(0, 0, 2.2, z + 10.6, 'cobre'); return s
def v_quinta():
    s = casa_s(96, 8, 6.5, 2, '4', True, 'l', 1, arco=True); M0 = s.M; s.M = CX((-5.6, 2, 0)); s.cubo(-2.6, 2.6, -2.6, 2.6, 0, 11.4, MT['revoques'][1]); s.esquinas(-2.6, 2.6, -2.6, 2.6, 0, 11.4); [[s.ventana(o, U, N, 2.6 + q * 1.1, 8.4, 1.2, 2, True, luz=True) for q in (-1, 1)] + [s.ventana(o, U, N, 2.6, z, 1, 1.7, True, True, luz=True) for z in (1.4, 4.8)] for o, U, N, l in s.caras(-2.6, 2.6, -2.6, 2.6)[:2]]; s.cubo(-2.8, 2.8, -2.8, 2.8, 7.4, 7.7, MT['piedra']); s.tejado(-2.6, 2.6, -2.6, 2.6, 11.4, '4', .45, 'teja', .6); s.M = CX((-5.6, -4.4, 0)); s.pergola(-3, 3, -2.6, 2.6, 2.8); [s.mata((x, y, 2.9), 1, 'parra', 300) for x in (-2, 0, 2) for y in (-1.4, 1.2)]; s.cubo(-1.1, 1.1, -.5, .5, .68, .78, MT['tabla']); s.M = M0
    s.murete([(-9.4, 5), (-9.4, -8.4), (-2.4, -8.4)], 1.2, .5, MT['mamp']); s.murete([(1, -8.4), (8.6, -8.4), (8.6, 3)], 1.2, .5, MT['mamp']); [s.mata((x, -7.2, .6), .9, 'rosa' if i % 2 else 'parra', 320) for i, x in enumerate((-8, -4, 2.6, 5, 7.4))]; s.ciprescito(7.4, -5.4, 7.5); s.ciprescito(-8.6, 6, 8); return s
def v_ancla():
    s = Es(97); s.torno([(9, -.1), (8.8, .14)], MT['losa'], 44); s.torno([(6.2, .1), (6.3, 1.1), (5.6, 1.1), (5.6, .7)], MT['piedra'], 36, tapa=False); s.torno([(5.65, .74), (5.65, .8)], MT['agua'], 36); s.torno([(2.6, .4), (2.2, 1.8), (3, 2.2), (3, 2.5), (2.6, 2.5), (2.6, 2.3)], MT['piedra'], 26, tapa=False); s.torno([(2.65, 2.32), (2.65, 2.38)], MT['agua'], 24); C = MT['cobre']; M0 = s.M; s.M = CX((0, 0, 2.2)) @ Matrix.Rotation(math.pi / 4, 4, 'Z') @ Matrix.Rotation(.16, 4, 'Y')      # el ancla mira a la cámara
    s.palo((0, 0, 1), (0, 0, 9.4), .5, .36, C, 14); s.palo((-2.2, 0, 7.8), (2.2, 0, 7.8), .28, .28, C, 12); [s.pol(*esfera((q * 2.3, 0, 7.8), (.42,) * 3, 10, 8), C, True) for q in (-1, 1)]; A = [V3((math.cos(t) * .85, 0, 10.2 + math.sin(t) * .85)) for t in np.linspace(0, TAU, 22)]; [s.palo(a, b, .2, .2, C, 9) for a, b in zip(A, A[1:])]
    A = [V3((math.cos(t) * 3.7, 0, 4.6 + math.sin(t) * 3.7)) for t in np.linspace(-math.pi + .25, -.25, 26)]; [s.palo(a, b, .34 + .22 * math.sin(math.pi * i / 25), .34 + .22 * math.sin(math.pi * (i + 1) / 25), C, 10) for i, (a, b) in enumerate(zip(A, A[1:]))]
    for q in (-1, 1): p = V3((q * 3.6, 0, 3.8)); s.pol([p + V3((q * .2, 0, 2.2)), p + V3((q * 1.2, 0, -.5)), p + V3((-q * 1.3, 0, .5)), p + V3((0, .55, .3)), p + V3((0, -.55, .3))], [(0, 1, 3), (3, 1, 0), (0, 3, 2), (2, 3, 0), (0, 4, 1), (1, 4, 0), (0, 2, 4), (4, 2, 0), (1, 2, 3), (1, 4, 2)], C)
    s.M = M0
    for i in range(8): d = V3((math.cos(TAU * i / 8), math.sin(TAU * i / 8), 0)); P = [d * (5 - 2.4 * t) + Z_ * (.8 + 7.2 * t - 6.6 * t * t) for t in np.linspace(0, 1, 9)]; [s.viga(a, b, .1, MT['agua'], .1) for a, b in zip(P, P[1:])]
    [s.cubo(math.cos(a) * 7.7 - .8, math.cos(a) * 7.7 + .8, math.sin(a) * 7.7 - .24, math.sin(a) * 7.7 + .24, .4, .54, MT['piedra']) for a in (-2.2, -.9, .7, 2.4)]; return s
def pieza(k, v):
    if k == 'villa': return (v_palazzo, v_domo, v_reloj, v_banco, v_faro, v_mercado, v_quinta, v_ancla)[v]()
    if k == 'templo': return v_domo()
    if k == 'capilla':
        s = Es(98); s.losas(-3.6, 3.6, -3.6, 3.6, MT['barro'], .8, .1); s.torno([(2.6, 0), (2.4, .5)], MT['piedra'], 8, suave=False); [s.caja((math.cos(a) * 1.7, math.sin(a) * 1.7, 2.1), X_ * .34, Y_ * .34, Z_ * 1.7, MT['revoques'][3]) for a in np.arange(4) * H_ + math.pi / 4]; s.cubo(-1.8, 1.8, -1.8, 1.8, 3.7, 4.4, MT['revoques'][3]); s.cubo(-2, 2, -2, 2, 4.3, 4.6, MT['piedra']); s.cupula(0, 0, 1.8, 4.6, 'cobre', True); s.torno([(.5, .5), (.3, 1), (.34, 1.7), (.16, 2.1), (.2, 2.6), (.05, 2.8)], MT['piedra'], 12); [s.maceta(x, y, 0, 'parra', .4) for x in (-3, 3) for y in (-3, 3)]; return s
    if k == 'academia': s = casa_s(99, 13, 8, 2, '4', False, 'l', 0, arco=True); s.torno([(3, 0), (3, 7.4)], MT['revoques'][0], 28, (8, 1)); s.torno([(3.05, 7), (3.4, 7.4), (3.1, 7.6)], MT['piedra'], 28, (8, 1)); [s.ventana(V3((8 + math.cos(a) * 3.02, 1 + math.sin(a) * 3.02, 0)), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, z, .9, 1.7, True, luz=True) for a in (-1.8, -.9, 0) for z in (1.4, 4.6)]; s.cupula(8, 1, 3.1, 7.5, 'mar'); return s
    if k == 'fortin':
        s = Es(100); s.losas(-9, 9, -9, 9, MT['losa'], 1.3, .06); s.cubo(-7, 7, -7, 7, 0, 7, MT['mortero']); [s.bloques(o, U, N, l, 0, 7, MT['gris_s'], 1.1, .5, .07) for o, U, N, l in s.caras(-7, 7, -7, 7)[:2]]; almenas(s, -7, 7, -7, 7, 7, 'gris_s'); [canonera(s, x, y, 2.7, 0, 9, a) for x, y, a in ((-7, -7, -2.4), (7, -7, -.8), (7, 7, .6), (-7, 7, 2.4))]; torre_m2(s, 0, 1, 2.6, 6, 7.5, 4.4, 4); s.puerta((0, -7.05, 0), X_, -Y_, 0, 2.6, 3.4, True, 0, 1); [s.estandarte((q * 3.4, -7.2, 6.4), X_, -Y_, 1.4, 4) for q in (-1, 1)]; return s
    if k == 'cuartel': s = edificio('cuartel', 10 + v); return s
    if k == 'torre': s = Es(12); torre_m2(s, 0, 0, 2.4, 0, 13, 5, 3); s.puerta((0, -2.5, 0), X_, -Y_, 0, 1.2, 2.3, True, 0, 1); return s
    if k == 'espias': s = edificio('esquina', 77); bandera_s(s, 0, 0, 8, 2, 1.4); return s
    if k == 'ribera': return edificio('casa2', 30 + v)
    if k == 'albergue': return edificio('dospisos', 25 + v)
    if k in ('puerto', 'astillero'): s = edificio('almacen', 21); juntar(s, grua(), -9.5, -6.5, -.6); return s
    return edificio(k, 10 + v)
# ---------- murallas grises
def lienzo(a, b, h=8.5, g=3):
    with Con(sillar='gris_s', mamp='mamp_g'): return saltmar.lienzo(a, b, h, g)
def torre_m(seed, r=3.6, h=14, bandera=False):
    s = Es(seed)
    if seed % 2: torre_m2(s, 0, 0, r * .8, 0, h * .85, r * 1.5, 4 if bandera else None)
    else: canonera(s, 0, 0, r * .92, 0, h * .85, -math.pi / 4)
    return s
def puerta_r():
    with Con(sillar='gris_s', mamp='mamp_g'): s = Es(5); juntar(s, saltmar.puerta_m(False))
    return s
def palacio(L=44):
    s = Es(1); R = s.R; A = 24; z = 1.7; G = MT['gris_s']      # la dársena ocupa la esquina que mira a la cámara; el castillo, la de atrás
    s.cubo(-A, -3, -A, A, 0, z, MT['mamp_g']); s.cubo(-3, A, 4, A, 0, z, MT['mamp_g']); s.losas(-A, -3, -A, A, MT['losa'], 1.5, z + .06); s.losas(-3, A, 4, A, MT['losa'], 1.5, z + .06); s.cubo(-3, A, -A, 4, 0, .5, MT['agua']); [s.caja((x, y, z + .1), X_ * a, Y_ * b, Z_ * .2, MT['piedra']) for x, y, a, b in ((-3, -10, .35, 14), (10.5, 4, 13.5, .35))]
    def muro(x0, y0, x1, y1, h=6):
        o = V3((x0, y0, 0)); U = V3((x1 - x0, y1 - y0, 0)); l = U.length; U.normalize(); N = V3((U.y, -U.x, 0)); s.caja(o + U * l / 2 + Z_ * (h / 2), U * l / 2, N * 1.1, Z_ * h / 2, MT['mortero']); [s.bloques(o + (U * l if q < 0 else U * 0) + N * 1.1 * q, U * q, N * q, l, 0, h, G, 1.1, .5, .07) for q in (-1, 1)]; n = int(l / 1.7); [s.caja(o + U * l / 2 + N * q + Z_ * (h + .3), U * l / 2, N * .22, Z_ * .35, G) for q in (-1, 1)]; [s.caja(o + U * l * (i + .5) / n + N * q + Z_ * (h + 1), U * .48, N * .22, Z_ * .4, G) for i in range(n) for q in (-1, 1)]
    muro(-A, -A, 7, -A); muro(16, -A, A, -A); muro(A, -A, A, -16); muro(A, -7, A, A); muro(A, A, -A, A, 8); muro(-A, A, -A, -A, 8)
    for x, y, a, h in ((-A, -A, -2.4, 10.5), (6.6, -A, -1.6, 8.6), (16.4, -A, -1.4, 8.6), (A, -6.6, 0, 8.6), (A, -16.4, 0, 8.6), (A, A, .7, 10.5)): canonera(s, x, y, 3, 0, h, a)
    # muelles, botes, grúas y carga
    with Con(muelle='muelle'): m1 = muelle(11, 3.2); juntar(s, m1, 3, 4, math.pi, 1.4); juntar(s, muelle(11, 3.2), 12, 4, math.pi, 1.4); juntar(s, muelle(9, 3), -3, -12, -H_, 1.4)
    for x, y, a, l in ((7.4, -2, 1.5, 8), (16.6, -2.4, 1.6, 7.4), (1.6, -8.4, .05, 7), (3, -16.6, .3, 6.6), (17, -14, 2.2, 7)): s.bote(x, y, a, l, .5)
    juntar(s, grua(), -5.6, -5, H_ * .9, z); juntar(s, grua(), 19, 7, .15, z); [(s.barril if i % 3 else s.cajon)(-6 - (i % 4) * .85, -18 + (i // 4) * .9, z=z) for i in range(11)]; [(s.cajon if i % 3 else s.barril)(12 + (i % 5) * .9, 8 + (i // 5) * .9, z=z) for i in range(10)]; [s.saco(-8.6 + i * .6, -11, z) for i in range(5)]
    # el castillo: dos alas en escuadra, torre mayor y cuatro torres de aguja
    s.M = CX((0, 0, z)); H = 11
    for x0, x1, y0, y1, h, t in ((-21, -11, -5, 21, H, 'y'), (-21, 9, 11, 21, H, 'x')):
        s.cubo(x0, x1, y0, y1, 0, h, MT['mortero']); [s.bloques(o, U, N, l, 0, h, G, 1.1, .52, .07) for o, U, N, l in s.caras(x0, x1, y0, y1)[:2]]; s.cubo(x0 - .4, x1 + .4, y0 - .4, y1 + .4, h - .1, h + 1.6, G)
        for o, U, N, l in s.caras(x0 - .4, x1 + .4, y0 - .4, y1 + .4)[:2]: n = int(l / .95); [s.caja(o + U * l * (j + .5) / n + Z_ * (h - .5), U * .18, N * .28, Z_ * .45, MT['piedra']) for j in range(n)]; k = int(l / 2); [s.ventana(o, U, N, l * (j + .5) / k, h + .4, .5, .8, False, luz=R.random() < .5) for j in range(k)]
        for o, U, N, l in s.caras(x0, x1, y0, y1)[:2]: k = int(l / 3.6); [s.ventana(o, U, N, l * (j + .5) / k, zz, .9, 2.1, True, luz=R.random() < .5) for j in range(k) for zz in (2.6, 6.8)]
        s.tejado(x0, x1, y0, y1, h + 1.6, t, 1.0, 'mar', .5); hh = h + 1.6 + (x1 - x0 if t == 'y' else y1 - y0) / 2; s.hastial(x0, x1, y0, y1, h + 1.6, t, hh, G)
    [s.buhardilla(x, 11.9, H + 2.2, 1.7, 1.5, 2.6) for x in (-5.4, -1, 3.4)]
    for x, y, r, h, ht, b in ((-21, -5, 2.7, 17, 7, 5), (-11, -5, 2.4, 15, 6, None), (9, 11, 2.7, 16, 7, None), (9, 21, 2.4, 20, 7, 4), (-21, 21, 2.7, 22, 7.5, None), (-10.6, 10.6, 3.1, 21, 7, None)): torre_m2(s, x, y, r, 0, h, ht, b)
    torre_m2(s, -15.4, 15.4, 4.7, 0, 31, 9.5, 7); torre_m2(s, -8, 17, 3, 0, 26, 7.5, None); torre_m2(s, -17, 7, 2.3, 8, 15, 6.5, 4)
    # portal en la escuadra, mirando a la dársena
    s.cubo(-4, 4, 7.4, 11.4, 0, 12.4, MT['mortero']); [s.bloques(o, U, N, l, 0, 12.4, G, 1.1, .52, .07) for o, U, N, l in s.caras(-4, 4, 7.4, 11.4)[:2]]; almenas(s, -4.1, 4.1, 7.3, 11.4, 12.4, 'gris_s'); s.puerta((0, 7.3, 0), X_, -Y_, 0, 4, 5.4, True, 0, 1); [s.estandarte((q * 3.1, 7.1, 11.4), X_, -Y_, 1.5, 5.4) for q in (-1, 1)]; [torre_m2(s, q * 4.6, 8, 1.3, 0, 14.5, 4.6) for q in (-1, 1)]; [s.estandarte((-10.8, y, 10), Y_, X_, 1.7, 5.4) for y in (-.4, 4.6)]; s.M = Matrix(); return s
VILLAS = 8
