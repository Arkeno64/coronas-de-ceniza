# Thalyr: elfos de Silvaren. Piedra blanca, agujas de pizarra verde azulada, arcos altos, estanques y cristales de luz. El palacio es un
# castillo circular con la gran esfera armilar arriba. Comparte la armazón de aldric.py.
import numpy as np, aldric
from aldric import *
CX = Matrix.Translation; TAU = 2 * math.pi
def materiales_r():
    aldric.materiales_r(); m = material; T = material_tex
    MT.update(piedra=T('piedra_t', 'sillar_gemini.webp', 2.4, (1.3, 1.29, 1.24), suciedad=.25, isla=.12), sillar=T('sillar_t', 'sillar_gemini.webp', 3.4, (1.34, 1.33, 1.28), suciedad=.35, isla=.12), mamp=T('mamp_t', 'mamposteria_gemini.webp', 3.2, (1.02, 1.03, 1.02), suciedad=.4, bump=.9), losa=T('losa_t', 'losas_gemini.webp', 3.2, (1.12, 1.11, 1.06), suciedad=0),
        roca=m('roca_t', ['#77736a', '#88847a', '#66625b', '#959084'], rug=.95, esc=2.4, bump=2.4, suciedad=.35, variar=.5), cristal=m('cristal_t', ['#7fd0ea', '#a5e4f4', '#5cb8dc'], rug=.12, bump=.1, esc=3, emite=.55, suciedad=0, variar=.25, mascara=(0, 0, .6)), bronce=m('bronce_t', ['#a8843c', '#bd9648', '#92702f'], rug=.35, metal=.8, suciedad=0, bump=.1), plata=m('plata_t', ['#b8c2c6', '#a7b2b8'], rug=.35, metal=.7, suciedad=0, bump=.1), cesped=m('cesped_t', ['#5f7a3a', '#6d8942', '#506a32'], rug=1, esc=5, bump=.6, suciedad=0, variar=.35),
        realce=m('marco_t', ['#6e6250', '#7d705c'], esc=9, bump=.3, suciedad=.2), postigo=m('postigo_t', ['#3a6a68', '#447a77'], suciedad=0), tela=m('tela_t', ['#2f7a4c'], bump=.1, suciedad=0, trans=.2), tela2=m('tela_t2', ['#d8d2bc'], bump=.1, suciedad=0, trans=.2))
    for q, c in dict(teja=['#2f5e5c', '#386c69', '#284f4e', '#457d78'], gris=['#35625a', '#407067', '#2c534c', '#4d8076'], azul=['#28585c', '#31676b', '#214a4e', '#3c777a']).items(): MT[q] = m('teja_t_' + q, c, rug=1, suciedad=0, variar=.35, bump=.3); MT[q].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .15
    MT['verde'] = MT['dorado'] = MT['azul']; MT['teja2'] = MT['teja_b'] = MT['teja_c'] = MT['paja'] = MT['gris']; MT['revoques'] = [T('rev_t%d' % i, 'sillar_gemini.webp' if i % 2 else 'revoque.webp', 3, c, suciedad=.4, isla=.12, bump=.5) for i, c in enumerate([(1.28, 1.26, 1.18), (1.26, 1.25, 1.2), (1.2, 1.2, 1.14), (1.34, 1.32, 1.24), (1.16, 1.19, 1.15)])]; MT['pared'] = MT['revoques'][0]
    MT['estandarte'] = material_tela('estandarte_t', AQUI + '/telas/estandarte_thalyr.jpg'); MT['bandera_t'] = material_tela('bandera_th', AQUI + '/telas/bandera_thalyr.jpg')
def aguja(s, x, y, r, z0, h, ht, T='azul', band=None, luces=3, cristal=False, base=True):      # torre blanca esbelta con aguja
    if base: s.torno([(r + .8, z0 - 1.5), (r + .12, z0 + 1.6)], MT['mamp'], 30, (x, y))
    s.torno([(r - .05, z0), (r - .05, z0 + h)], MT['mortero'], 28, (x, y)); s.anillo(r, z0, z0 + h, MT['sillar'], .9, .46, .05, (x, y)); H = z0 + h
    for zz in np.arange(z0 + 2.6, H - 3.4 if cristal else H - 1.6, 3.6)[:9]: [s.ventana(V3((x + math.cos(a) * (r + .02), y + math.sin(a) * (r + .02), 0)), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, zz, .42 + r * .1, 1.7, True, luz=s.R.random() < .5) for a in (-2.2, -1.2, -.2)]
    if cristal:      # linterna de vidrio celeste entre columnitas
        s.torno([(r + .02, H - 3.2), (r + .3, H - 3), (r + .3, H - 2.8)], MT['piedra'], 28, (x, y)); s.torno([(r + .07, H - 2.8), (r + .07, H - .5)], MT['cristal'], 28, (x, y)); [s.palo((x + math.cos(a) * (r + .16), y + math.sin(a) * (r + .16), H - 2.9), (x + math.cos(a) * (r + .16), y + math.sin(a) * (r + .16), H - .3), .11, .11, MT['piedra'], 7) for a in np.linspace(0, TAU, 10, False)]
    s.torno([(r, H - .7), (r + .45, H - .1), (r + .45, H + .12)], MT['piedra'], 28, (x, y)); s.capucha([(r + .75, H), (r * .74, H + ht * .3), (r * .36, H + ht * .66), (.05, H + ht)], MT[T], .3, .42, c=(x, y), base=MT['madera']); s.torno([(.04, H + ht - .3), (.2, H + ht + .05), (.05, H + ht + .35), (.015, H + ht + 1.5)], MT['bronce'], 9, (x, y))
    if band: bandera_s(s, x, y, H + ht, band, band * .8)
    return H + ht
def casa(seed, w=7.4, d=6, alto=True, techo='teja', frente='alero', rev=0, taller=False, torreta=False, **k):
    s = Es(seed); R = s.R; X, Y = w / 2, d / 2; H = 5.8 if alto else 3.3; eje = 'x' if frente == 'alero' else 'y'; T = ('teja', 'gris', 'azul')[seed % 3]; MT['_c'] = MT['revoques'][rev % 5]
    h = cuerpo_p(s, -X, X, -Y, Y, H, 2 if alto else 1, eje, 1.35, '_c', (0, 1), 1 if eje == 'x' and w > 7.2 else 0, 2.4, T, True); P = [(q, 0, h) for q in (-X - .4, X + .4)] if eje == 'x' else [(0, q, h) for q in (-Y - .4, Y + .4)]; [s.torno([(.12, z - .1), (.22, z + .15), (.06, z + .4), (.015, z + 1.3)], MT['bronce'], 8, (x, y)) for x, y, z in P]
    if eje == 'y': s.ventana((-X, -Y, 0), X_, -Y_, X, H + .7, .9, 1.7, True, luz=True)
    else: s.ventana((X, -Y, 0), Y_, X_, Y, H + .7, .9, 1.6, True, luz=True)
    if torreta or (alto and seed % 3 == 0): aguja(s, -X + .3 if seed % 2 else X - .3, -Y + .2, 1.25, 0, H + 1.9, 4.4, 'azul')
    else: s.chimenea(X * .55, Y * .5, H, h + .8, .4, MT['piedra'])
    if taller: s.toldo((-X, -Y, 0), X_, -Y_, w * .45, 2.6, 2.4, 1.4, 'tela'); s.cajon(-X + 1, -Y - 1.2, .7, 0, .2, True)
    s.mata((-X - .4, -Y * .3, .5), .55, 'hoja', 170); s.mata((X * .2, -Y - .5, .35), .4, 'rosa' if seed % 2 else 'parra', 100); s.mata((X + .45, Y * .2, .7), .7, 'parra', 200); s.maceta(X * .75, -Y - .6, 0, 'rosa'); return s
def armilar(s, x, y, z, r):      # esfera de aros de bronce con el astro de cristal adentro
    c = V3((x, y, z)); s.pol(*esfera(c, (r * .34,) * 3, 16, 12), MT['cristal'], True)
    for k, (ax, ang, e) in enumerate((('X', 1.2, 1), ('X', -.7, .96), ('Y', 1.35, .92), ('X', .28, 1.24), ('Y', -.5, .88))): M = Matrix.Rotation(ang, 3, ax); n = 40; P = [c + M @ V3((math.cos(TAU * i / n) * r * e, math.sin(TAU * i / n) * r * e, 0)) for i in range(n + 1)]; [s.viga(a, b, r * .07, MT['bronce'], r * (.16 if k == 3 else .09)) for a, b in zip(P, P[1:])]
    s.palo(c - Z_ * r * 1.15, c + Z_ * r * 1.25, r * .035, r * .03, MT['bronce'], 8)
def agua_r(s, x, y, a, b, z=.3): s.cubo(x - a, x + a, y - b, y + b, 0, z, MT['piedra']); s.cubo(x - a + .5, x + a - .5, y - b + .5, y + b - .5, z - .1, z + .03, MT['agua'])
def arco_a(s, o, U, N, w, h, g=.5, mat='piedra', fondo=None):      # arco apuntado: dos curvas que se juntan arriba
    o, U, N = V3(o), V3(U), V3(N); K = 9; P = [o - U * w, o - U * w + Z_ * h * .5] + [o - U * w * math.cos(t) ** 1.0 * (1 if t < 1.57 else 1) + Z_ * (h * .5 + h * .5 * math.sin(t) ** .85) for t in np.linspace(.1, 1.5708, K)]; Q = [o + (p - o - U * (p - o).dot(U)) - U * (p - o).dot(U) for p in P]
    for L in (P, Q): [s.viga(a, b, g, MT[mat], g * 1.3) for a, b in zip(L, L[1:])]
    if fondo: s.pol([p + N * .02 for p in P] + [q + N * .02 for q in Q[::-1]], [tuple(range(len(P) * 2))], MT[fondo])
    return P, Q
# ---------- centros de las ciudades que no son capital, en el orden del mapa
def v_luna():
    s = Es(70); s.torno([(7, -.1), (6.8, .12)], MT['losa'], 36); w = 3.2; s.cubo(-w, w, -w, w, 0, 6, MT['sillar'])
    for o, U, N, l in s.caras(-w, w, -w, w): c = o + U * l / 2; s.caja(c + N * .5 + Z_ * 2.6, U * 1.9, N * .6, Z_ * 2.6, MT['sillar']); arco_a(s, c + N * 1.15, U, N, 1.2, 4.2, .3, 'piedra', 'oscuro'); T = c + N * .9 + Z_ * 8; [s.faldon(c + N * 1.3 + U * q * 2.2 + Z_ * 5, c - N * .4 + U * q * 2.2 + Z_ * 5, c + N * 1.3 + Z_ * 8, c - N * .4 + Z_ * 8, MT['azul'], .3, .42, base=MT['madera']) for q in (-1, 1)]; s.pol([c + N * 1.1 - U * 1.9 + Z_ * 5.1, c + N * 1.1 + U * 1.9 + Z_ * 5.1, c + N * 1.1 + Z_ * 7.8], [(0, 1, 2)], MT['sillar'])
    [aguja(s, x * w, y * w, .8, 0, 7, 4, 'azul', luces=1) for x in (-1, 1) for y in (-1, 1)]; aguja(s, 0, 0, 2.5, 5, 13, 1, 'azul', cristal=False, base=False); n = 60; P = [V3((math.cos(t) * 2.72, math.sin(t) * 2.72, 6.5 + 10 * i / n)) for i, t in enumerate(np.linspace(-2.6, 5.4, n))]; [s.viga(a, b, .32, MT['piedra'], .4) for a, b in zip(P, P[1:])]
    for i in range(8): a = TAU * i / 8; s.palo((math.cos(a) * 2.7, math.sin(a) * 2.7, 17.6), (math.cos(a) * 2.7, math.sin(a) * 2.7, 21), .2, .18, MT['piedra'], 8); s.torno([(.2, 21), (.26, 21.4), (.02, 23)], MT['piedra'], 7, (math.cos(a) * 3, math.sin(a) * 3))
    s.torno([(3.3, 17.4), (3.5, 17.8), (3.3, 18)], MT['piedra'], 28); s.torno([(1.3, 18), (1.3, 21)], MT['cristal'], 12); s.capucha([(3.3, 21), (2, 23), (.9, 25.6), (.05, 28.5)], MT['azul'], .3, .42, base=MT['madera']); c = V3((0, 0, 30.4)); s.palo((0, 0, 28), (0, 0, 29.3), .08, .08, MT['bronce'], 8); L = [c + V3((math.cos(t), 0, math.sin(t))) * 1.15 for t in np.linspace(.9, 5.6, 20)]; [s.viga(a, b, .12 + .3 * math.sin(math.pi * (i + .5) / 19), MT['plata'], .16) for i, (a, b) in enumerate(zip(L, L[1:]))]; return s
def v_cupula():
    s = Es(71); r = 6.6; s.torno([(9, -.1), (8.8, .15)], MT['losa'], 40); s.torno([(r, 0), (r, 5.4)], MT['sillar'], 40); n = 12
    for i in range(n): a = TAU * i / n - H_; d = V3((math.cos(a), math.sin(a), 0)); U = V3((-d.y, d.x, 0)); b = a + math.pi / n; e = V3((math.cos(b), math.sin(b), 0)); s.caja(e * (r + .15) + Z_ * 2.7, V3((-e.y, e.x, 0)) * .4, e * .4, Z_ * 2.7, MT['piedra']); s.puerta(d * (r + .05), U, d, 0, 2, 3.4, True, 0, 3) if i == 0 else s.ventana(d * (r + .02), U, d, 0, 1.2, 1.2, 2.6, True, luz=True)
    s.torno([(r + .1, 5.2), (r + .7, 5.6), (r + .7, 6), (r, 6.2)], MT['piedra'], 40); m = 12; P = [(r * 1.0 * math.cos(H_ * i / m), 6 + r * .92 * math.sin(H_ * i / m)) for i in range(m)] + [(.8, 6 + r * .93)]; s.torno(P, MT['azul'], 48); [[s.viga(V3(((p[0] + .06) * math.cos(a), (p[0] + .06) * math.sin(a), p[1])), V3(((q[0] + .06) * math.cos(a), (q[0] + .06) * math.sin(a), q[1])), .3, MT['plata'], .2) for p, q in zip(P, P[1:])] for a in np.linspace(0, TAU, n, False)]
    s.torno([(1.4, 12), (1.5, 12.6), (.8, 13), (.5, 14)], MT['piedra'], 20); armilar(s, 0, 0, 16.6, 2.3); [aguja(s, q * 3, -r - .5, .7, 0, 6, 3.4, 'azul') for q in (-1, 1)]; return s
def v_catedral():
    s = Es(72); s.losas(-9, 9, -12, 11, MT['losa'], 1.3, .06); h = gotico(s, -5, 5, -9.5, 9.5, 0, 10.5, 'y', 1.6, wh=6.6); s.cubo(-2.6, 2.6, -10.2, -9.5, 0, 6.6, MT['sillar']); s.puerta((0, -10.25, 0), X_, -Y_, 0, 2.6, 4.2, True, 0, 4); arco_a(s, (0, -9.72, 7.3), X_, -Y_, 1.7, 5.4, .3, 'piedra', 'cristal'); [aguja(s, q * 5, -9.4, 1.1, 0, 14, 7, 'azul') for q in (-1, 1)]; [s.torno([(.2, z - .3), (.35, z + .2), (.08, z + .8), (.02, z + 3)], MT['bronce'], 8, (0, y)) for y, z in ((-9.6, h), (9.6, h))]; return s
def v_pabellon():
    s = Es(73); [s.torno([(q, z), (q, z + .4)], MT['losa'], 40) for q, z in ((9.4, 0), (8.7, .4))]; r = 4.8; z = .8; s.torno([(r, z), (r, z + 9)], MT['sillar'], 8, suave=False); n = 12
    for i in range(n): a = TAU * i / n; x, y = math.cos(a) * 7.8, math.sin(a) * 7.8; s.torno([(.42, z), (.32, z + .4), (.28, z + 3.4), (.46, z + 3.9)], MT['piedra'], 12, (x, y))
    s.torno([(8.1, z + 3.8), (8.1, z + 4.3)], MT['piedra'], 40); s.capucha([(8.9, z + 4.1), (6.6, z + 5.2), (4.9, z + 6.6)], MT['teja'], .32, .45, base=MT['madera']); s.capucha([(6.6, z + 8.7), (4, z + 10.4), (1.8, z + 12.8), (.05, z + 15.6)], MT['azul'], .32, .45, base=MT['madera']); s.torno([(.05, z + 15.2), (.4, z + 15.8), (.05, z + 16.4), (.02, z + 18)], MT['bronce'], 10)
    for i in range(8): a = TAU * (i + .5) / 8; d = V3((math.cos(a), math.sin(a), 0)); U = V3((-d.y, d.x, 0)); s.ventana(d * (r * .93), U, d, 0, z + 6.4 if 0 else z + 6.7, 1.3, 1.6, True, luz=True); s.puerta(d * r * .93, U, d, 0, 1.6, 2.8, True, z, 0) if i == 5 else s.ventana(d * r * .93, U, d, 0, z + .8, 1.2, 2.2, True, luz=True)
    return s
def v_fuente():
    s = Es(74); s.torno([(9.4, -.1), (9.2, .12)], MT['losa'], 48); s.torno([(7, .1), (7.1, 1.1), (6.5, 1.1), (6.5, .7)], MT['piedra'], 40, tapa=False); s.torno([(6.55, .75), (6.55, .82)], MT['agua'], 40)
    for r, z, q in ((3.8, 3.2, 1.1), (2.4, 5.8, .8), (1.3, 7.8, .5)):
        s.torno([(q, z - 2.6), (q * .7, z - 1.4), (q * .8, z - .6), (r, z), (r + .1, z + .3), (r - .3, z + .3), (r - .3, z + .15)], MT['piedra'], 28, tapa=False); s.torno([(r - .28, z + .16), (r - .28, z + .22)], MT['agua'], 28)
        for i in range(10): a = TAU * i / 10 + z; d = V3((math.cos(a), math.sin(a), 0)); P = [d * (r + .05 + t * .7) + Z_ * (z + .3 - t * t * 2.3) for t in np.linspace(0, 1, 6)]; [s.viga(u, v, .09, MT['plata'] if 0 else MT['cristal'], .05) for u, v in zip(P, P[1:])]
    n = 6; z = 8; V = lambda q, zz, f=0: [V3((math.cos(TAU * i / n + f) * q, math.sin(TAU * i / n + f) * q, zz)) for i in range(n)]; A = V(.5, z) + V(1.05, z + 1.6) + V(.85, z + 4.4) + [V3((.1, 0, z + 7))]; s.pol(A, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)], MT['cristal'])
    [(s.cubo(math.cos(a) * 8.2 - .8, math.cos(a) * 8.2 + .8, math.sin(a) * 8.2 - .22, math.sin(a) * 8.2 + .22, .4, .52, MT['piedra'])) for a in (-2.2, -.9, .6, 2.4)]; return s
def v_arco():
    s = Es(75); s.losas(-9, 9, -6, 6, MT['losa'], 1.3, .08); [aguja(s, q * 6, 0, 2, 0, 12, 7, 'azul', 3.6) for q in (-1, 1)]
    for y in (-.7, .7): arco_a(s, (0, y, 0), X_, -Y_, 4, 15, .7); arco_a(s, (0, y, 0), X_, -Y_, 2.7, 11.6, .4)
    for q in (-1, 1): [s.viga((q * 4 * math.cos(t), 0, 7.5 + 7.5 * math.sin(t) ** .85), (q * 2.7 * math.cos(t), 0, 5.8 + 5.8 * math.sin(t) ** .85), .25, MT['piedra'], 1.2) for t in np.linspace(.1, 1.45, 7)]
    s.pol(*esfera((0, 0, 13.4), (.7, .7, .9), 10, 8), MT['cristal'], True); s.torno([(.5, 15), (.6, 15.6), (.08, 16.6), (.02, 18.4)], MT['bronce'], 9); [s.mata((q * 8.4, -2.4, .6), .8, 'rosa', 260) for q in (-1, 1)]; return s
def v_glorieta():
    s = Es(76); [s.torno([(q, z), (q, z + .35)], MT['losa'], 8, suave=False) for q, z in ((8.4, 0), (7.6, .35), (6.8, .7))]; n = 8; z = 1.05; r = 5.4; Q = [V3((math.cos(TAU * (i + .5) / n) * r, math.sin(TAU * (i + .5) / n) * r, 0)) for i in range(n + 1)]
    for a, b in zip(Q, Q[1:]): s.torno([(.42, z), (.3, z + .5), (.26, z + 5), (.44, z + 5.5)], MT['piedra'], 12, (a.x, a.y)); m = (a + b) / 2; U = (b - a).normalized(); arco_a(s, m + Z_ * (z + 2.6), U, V3((U.y, -U.x, 0)), (b - a).length / 2 - .2, 3.6, .24, 'plata')
    for i in range(n):      # techo en flor: ocho pétalos con la punta levantada
        t0, t1 = TAU * (i + .5) / n, TAU * (i + 1.5) / n; tm = (t0 + t1) / 2; f = lambda u, v: (lambda t, q, zz: (math.cos(t) * q, math.sin(t) * q, zz))(t0 + (t1 - t0) * u, (1 - v) ** .8 * (r + .5 + 1.5 * (1 - abs(2 * u - 1)) * (1 - v)) + .05, z + 5.3 + 5.4 * v ** 1.15 + 1.0 * math.sin(math.pi * v) * (1 - abs(2 * u - 1) * .55) + .7 * (1 - v) ** 4 * (1 - abs(2 * u - 1))); K = 8; L = 6; s.pol([f(u / L, v / K) for v in range(K + 1) for u in range(L + 1)], [(j * (L + 1) + k, j * (L + 1) + k + 1, (j + 1) * (L + 1) + k + 1, (j + 1) * (L + 1) + k) for j in range(K) for k in range(L)], MT['azul'], True); P = [V3(f(0, v / K)) + Z_ * .06 for v in range(K + 1)]; [s.viga(a, b, .22, MT['plata'], .2) for a, b in zip(P, P[1:])]
    s.torno([(.3, z + 10.4), (.5, z + 11), (.1, z + 11.8), (.02, z + 14)], MT['bronce'], 10); s.cubo(-1.4, 1.4, -.8, .8, z, z + .9, MT['piedra']); s.pol(*esfera((0, 0, z + 1.5), (.5, .5, .6), 10, 8), MT['cristal'], True); return s
def v_mirador():
    s = Es(77); s.torno([(8, -.1), (7.8, .12)], MT['losa'], 36); r = 4.6; torre_red(s, 0, 0, r, 0, 10, 'sillar', 14, True); [s.ventana(V3((math.cos(a), math.sin(a), 0)) * (r + .02), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, zz, .9, 2, True, luz=True) for a in (-2.4, -.9, -.1) for zz in (2.6, 6)]; s.puerta((0, -r - .1, 0), X_, -Y_, 0, 2, 3.2, True, 0, 2); z = 10
    for i in range(8): a = TAU * i / 8; s.torno([(.24, z), (.2, z + 3.4), (.32, z + 3.7)], MT['piedra'], 9, (math.cos(a) * 2.7, math.sin(a) * 2.7))
    s.torno([(3, z + 3.6), (3, z + 4)], MT['piedra'], 30); s.pol(*esfera((0, 0, z + 1.4), (.8, .8, 1), 12, 9), MT['cristal'], True); s.capucha([(3.6, z + 3.9), (2, z + 6), (.9, z + 8.2), (.05, z + 11)], MT['azul'], .3, .42, base=MT['madera']); bandera_s(s, 3.6, 0, z + 1, 4, 3.2); n = 22
    for i in range(n): a = -1.2 + 2.6 * i / n; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * (r + 1) + Z_ * (10 * (i + 1) / n / 2), V3((-d.y, d.x, 0)) * .42, d * .9, Z_ * 10 * (i + 1) / n / 2, MT['piedra'])
    return s
def patio(seed, a, fuerte=False):
    s = Es(seed); h = 5.6; s.losas(-a, a, -a, a, MT['losa'], 1.2, .06)
    for k, (o, U, N, l) in enumerate(s.caras(-a, a, -a, a)): s.caja(o + U * l / 2 - N * .6 + Z_ * h / 2, U * l / 2, N * .55, Z_ * h / 2, MT['mortero']); s.bloques(o, U, N, l, 0, h, MT['sillar'], 1.1, .5, .06); s.caja(o + U * l / 2 - N * .5 + Z_ * (h + .1), U * l / 2, N * .8, Z_ * .18, MT['piedra']); n = 5; [arco_a(s, o + U * l * (i + .5) / n + N * .06, U, N, l / n * .32, 3.8, .22, 'piedra', 'mamp') for i in range(n) if k or i != 2]; [s.caja(o + U * l * (i + .5) / 12 - N * .1 + Z_ * (h + .6), U * .36, N * .2, Z_ * .4, MT['sillar']) for i in range(12)]
    [aguja(s, x, y, 1.7, 0, 8.4, 5.4, 'azul', 3.4 if x > 0 and y > 0 else None) for x in (-a, a) for y in (-a, a)]; s.puerta((0, -a - .08, 0), X_, -Y_, 0, 2.8, 4, True, 0, 1)
    if fuerte: aguja(s, 0, 1.5, 3.2, 0, 14, 8, 'azul', 4, cristal=True)
    else: juntar(s, casa(262, 11.5, 5, False, 'teja', 'alero', 1), 0, a - 3.8); agua_r(s, -3, -2, 2.4, 1.6); [(s.palo((q, -3, 0), (q, -3, 1.4), .06, .06, MT['madera']), s.pol([V3((q, -3.1, 1.6)) + X_ * math.cos(TAU * i / 16) * .7 + Z_ * math.sin(TAU * i / 16) * .7 for i in range(16)], [tuple(range(16))], MT['tela2'])) for q in (2.4, 4.4)]
    [s.estandarte((q * 4.6, -a - .15, h - .2), X_, -Y_, 1.4, 3.8) for q in (-1, 1)]; return s
def pieza(k, v):
    if k == 'villa': return (v_luna, v_cupula, v_catedral, v_pabellon, v_fuente, v_arco, v_glorieta, v_mirador)[v]()
    if k in ('cuartel', 'fortin'): return patio(80, 9 if k == 'fortin' else 8, k == 'fortin')
    if k == 'torre': s = Es(12); aguja(s, 0, 0, 2.4, 0, 14, 8, 'azul', 4, cristal=True); s.puerta((0, -2.6, 0), X_, -Y_, 0, 1.2, 2.4, True, 0, 1); return s
    if k == 'templo': return v_catedral()
    if k == 'academia': s = aldric.pieza(k, v); aguja(s, -10, 6.4, 2.4, 0, 11, 1, 'azul', cristal=True); armilar(s, -10, 6.4, 14.6, 1.6); return s
    if k == 'plaza': s = Es(63); s.losas(-7, 7, -6, 6, MT['losa'], 1.1); s.torno([(3, 0), (3.1, .8), (2.7, .8), (2.7, .5)], MT['piedra'], 28, tapa=False); s.torno([(2.75, .5), (2.75, .56)], MT['agua'], 28); s.torno([(.7, 0), (.4, 1.6), (1.3, 2.2), (1.3, 2.4), (.3, 2.4), (.2, 3)], MT['piedra'], 18); s.pol(*esfera((0, 0, 3.7), (.45, .45, .9), 6, 6), MT['cristal']); [s.mata((x, y, .5), .7, 'rosa', 240) for x in (-5.6, 5.6) for y in (-4.6, 4.6)]; return s
    if k == 'capilla': s = templo(3, 6, 9, 5, 3.2, 1.5); return s
    return aldric.pieza(k, v)
aldric.casa = casa
# ---------- murallas blancas de arcos
def lienzo(a, b, h=8.5, g=3):
    s = Es(int(a.x * 50 + a.y * 31) % 997 + int(h)); a = V3((a.x, a.y, 0)); b = V3((b.x, b.y, 0)); U = (b - a).normalized(); L = (b - a).length; s.M = CX(a) @ Matrix((U, V3((-U.y, U.x, 0)), Z_)).transposed().to_4x4()
    s.cubo(0, L, -g / 2 + .1, g / 2 - .1, -3, h - .1, MT['mortero']); [s.bloques((0 if q < 0 else L, q * g / 2, 0), X_ * -q, Y_ * q, L, -.1, h, MT['sillar'], 1.1, .5, .06) for q in (-1, 1)]; [s.pol([(0, q * (g / 2 + .7), -.2), (L, q * (g / 2 + .7), -.2), (L, q * g / 2, 1.3), (0, q * g / 2, 1.3)], [(0, 1, 2, 3)[::q]], MT['mamp']) for q in (-1, 1)]
    for q in (-1, 1): arco_a(s, (L / 2, q * (g / 2 + .1), .6), X_, Y_ * q, L * .33, h * .72, .26, 'piedra', 'mamp'); s.cubo(0, L, *sorted((q * g / 2, q * (g / 2 + .32))), h - .6, h - .3, MT['piedra'])
    s.cubo(0, L, -g / 2, g / 2, h - .1, h, MT['losa']); [s.cubo(0, L, y - .2, y + .2, h, h + .7, MT['sillar']) for y in (-g / 2, g / 2)]
    for x in (L * .25, L * .75): s.pol([(x + u * .45, -g / 2 + v * .2, zz) for v in (-1, 1) for u, zz in ((-1, h + .7), (1, h + .7), (1, h + 1.35), (0, h + 1.9), (-1, h + 1.35))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], MT['piedra'])
    return s
def torre_m(seed, r=3.6, h=14, bandera=False): s = Es(seed); aguja(s, 0, 0, r * .82, 0, h * .92, r * 2.3, 'azul', 4 if bandera else None, cristal=seed == 1); return s
def puerta_r():
    s = Es(5); [aguja(s, q * 4.8, 0, 2.4, 0, 12.6, 7.4, 'azul', cristal=True) for q in (-1, 1)]
    for y in (-1.6, 1.6): arco_a(s, (0, y, 0), X_, -Y_, 2.7, 8, .5); K = 9; P = [V3((-2.7 * math.cos(t), y, 4 + 4 * math.sin(t) ** .85)) for t in np.linspace(.1, 3.04, 18)]; [s.pol([a, b, (b.x, y, 9.6), (a.x, y, 9.6)], [(0, 1, 2, 3)[::1 if y < 0 else -1]], MT['sillar']) for a, b in zip(P, P[1:])]
    s.cubo(-2.9, 2.9, -1.9, 1.9, 9.4, 9.9, MT['piedra']); [s.torno([(.2, 9.9), (.26, 10.4), (.03, 12)], MT['piedra'], 7, (-2.2 + i * 1.1, y)) for i in range(5) for y in (-1.6, 1.6)]; [s.estandarte((q * 4.8, -2.9, 9), X_, -Y_, 1.4, 4) for q in (-1, 1)]; return s
# ---------- el castillo de la esfera
def palacio(L=44):
    s = Es(1); R = s.R; g = np.random.default_rng(3); n = 140; an = TAU * np.arange(n) / n; K = 8; P = []; z = 3.4; f1 = np.abs(np.sin(an * 7)) * .5 + np.abs(np.sin(an * 17 + 2)) * .35 + np.abs(np.sin(an * 29)) * .2      # la loma de roca
    for k in range(K): u = k / (K - 1); q = 27.8 - 3.0 * u + (f1 - .5) * 1.6 * (1 - u) ** .6 + g.normal(0, .15, n) * (0 < k < K - 1); P += list(zip(q * np.cos(an), q * np.sin(an), -.6 + (z + .6) * u ** .8 + g.normal(0, .15, n) * (0 < k < K - 1)))
    P += [(.1 * math.cos(a), .1 * math.sin(a), z) for a in an]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(K) for i in range(n)]; s.pol(P, F[:(K - 1) * n], MT['roca']); s.pol(P, F[(K - 1) * n:], MT['cesped'])
    for i in range(100): a = R.uniform(0, TAU); q = R.uniform(25.6, 27.6); abs(a - 4.712) > .2 and penasco(s, q * math.cos(a), q * math.sin(a), R.uniform(-.2, .7), R.uniform(.6, 1.6))
    r = 23.6; N_ = 40; h = 8.6; pt = lambda a, q=r: V3((math.cos(a) * q, math.sin(a) * q, 0)); hue = lambda a: abs((a + H_ + math.pi) % TAU - math.pi) < .17
    for i in range(N_):      # muro circular de arcos
        a0, a1 = TAU * i / N_ - H_ + TAU / N_ / 2, TAU * (i + 1) / N_ - H_ + TAU / N_ / 2; m = (a0 + a1) / 2
        if hue(m): continue
        c, b = pt(a0), pt(a1); U = (b - c).normalized(); N = V3((U.y, -U.x, 0)); l = (b - c).length; e = (c + b) / 2 + Z_ * (.03 * (i % 2)); s.caja(e + Z_ * (z + h / 2 - 1), U * (l / 2 + .12), N * 1, Z_ * (h / 2 + 1), MT['sillar']); [arco_a(s, e + N * q * 1.04 + Z_ * (z + .3), U, N * q, l * .34, 5.8, .24, 'piedra', 'mamp') for q in (1, -1)]; s.caja(e + Z_ * (z + h - .6), U * (l / 2 + .1), N * 1.35, Z_ * .22, MT['piedra']); s.caja(e + N * 1.05 + Z_ * (z + h + .35), U * (l / 2 + .1), N * .2, Z_ * .4, MT['sillar']); [s.caja(e + U * l * v + N * 1.05 + Z_ * (z + h + .95), U * .5, N * .2, Z_ * .35, MT['sillar']) for v in (-.25, .25)]
    for i, a in enumerate([-H_ + .27, -H_ - .27] + [TAU * k / 9 - H_ + TAU / 9 * 1 for k in range(8)]): c = pt(a); aguja(s, c.x, c.y, 1.9 if i < 2 else 2.2, z - 2.4, 16 if i < 2 else 15, 8.4, 'azul', 4 if i in (4, 7) else None, cristal=i % 3 == 0)
    c = pt(-H_); arco_a(s, c + Z_ * z, X_, -Y_, 3.2, 9.4, .8); [s.pol([(x0, c.y, z + 6.4 + 3 * math.sin(math.acos(min(1, abs(x0) / 3.3)))), (x1, c.y, z + 6.4 + 3 * math.sin(math.acos(min(1, abs(x1) / 3.3)))), (x1, c.y, z + 11), (x0, c.y, z + 11)], [(0, 1, 2, 3)], MT['sillar']) for x0, x1 in zip(np.linspace(-3.6, 3.4, 15), np.linspace(-3.1, 3.9, 15))]; s.caja(c + Z_ * (z + 11), X_ * 4, Y_ * .8, Z_ * .3, MT['piedra']); s.puerta(c + V3((0, -.1, 0)), X_, -Y_, 0, 4.4, 5.6, True, z, 0)
    for i in range(12): s.cubo(-3.2 - .01 * i, 3.2 + .01 * i, c.y - 7.4 + i * .5, c.y + .5, -.4, z * (i + 1) / 12 - .02, MT['losa'])
    for q in (-1, 1): s.cubo(*sorted((q * 3.2, q * 4)), c.y - 7.4, c.y - 1, -.4, 2.4, MT['piedra']); s.pol(*esfera((q * 3.6, c.y - 6.9, 3.1), (.55, .55, .7), 10, 8), MT['cristal'], True)
    # jardines con agua
    s.M = CX((0, 0, z)); s.cubo(-2.4, 2.4, -22.4, -11, 0, .12, MT['losa']); agua_r(s, -9.5, -14.6, 5, 2.4, .5); agua_r(s, 9.5, -14.6, 5, 2.4, .5); [s.mata((math.cos(a) * 20, math.sin(a) * 20, .9), R.uniform(.8, 1.3), 'hoja' if i % 3 else 'rosa', 420) for i, a in enumerate(np.linspace(-.7, 3.9, 17))]; [s.ciprescito(x, y, 6.5) for x, y in ((-15.5, -9), (15.5, -9), (-3.6, -18.4), (3.6, -18.4), (17.6, 3), (-17.6, 3))]; [s.mata((q * x, -11.2, .5), .7, 'rosa', 200) for q in (-1, 1) for x in (5, 8, 11)]
    # el castillo: cuerpos redondos escalonados, capillas en cruz y la torre de la esfera
    s.torno([(13.2, 0), (13.2, .7)], MT['losa'], 56); b = .7
    for r0, z0, h0, k in ((11.2, b, 8, 16), (8.6, b + 9.6, 6.6, 12)):
        s.torno([(r0, z0 - 1.6), (r0, z0 + h0)], MT['sillar'], 56); s.torno([(r0 + .1, z0 + h0 - .5), (r0 + .6, z0 + h0), (r0 + .6, z0 + h0 + .3)], MT['piedra'], 56); s.capucha([(r0 + .9, z0 + h0 + .1), (r0 * .78, z0 + h0 + 2.6)], MT['teja'], .34, .48, base=MT['madera'])
        for i in range(k): a = TAU * (i + .5) / k; d = V3((math.cos(a), math.sin(a), 0)); U = V3((-d.y, d.x, 0)); arco_a(s, d * (r0 + .06) + Z_ * (z0 + .6), U, d, 1.15, h0 * .76, .24, 'piedra', 'vidrio' if i % 3 else 'cristal'); a += math.pi / k; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * (r0 + .3) + Z_ * (z0 + h0 * .42), V3((-d.y, d.x, 0)) * .3, d * .5, Z_ * h0 * .42, MT['piedra'])
    for i, a in enumerate((-H_, 0, H_, math.pi)):      # capillas con frontón
        M0 = s.M; s.M = M0 @ Matrix.Rotation(a + H_, 4, 'Z'); w, y0, y1, H = 3.3, -14.4, -7, 10.6; s.cubo(-w, w, y0, y1, 0, H, MT['sillar']); hh = s.tejado(-w, w, y0, y1, H, 'y', 1.5, 'azul', .5); s.pol([(-w, y0 - .02, H - .1), (w, y0 - .02, H - .1), (0, y0 - .02, hh - .3)], [(0, 1, 2)], MT['sillar']); arco_a(s, (0, y0 - .08, 5.2 if i == 0 else 2), X_, -Y_, 1.7, 7 if i == 0 else 9.4, .32, 'piedra', 'cristal'); i == 0 and (s.puerta((0, y0 - .06, 0), X_, -Y_, 0, 2.6, 4.2, True, b, 3)); [s.torno([(.5, 0), (.42, H), (.52, H + .5), (.05, H + 3.6)], MT['piedra'], 8, (q * w, y0)) for q in (-1, 1)]; [[s.ventana((q * (w + .02), y0, 0), Y_ * q, X_ * q, u * q, 3, 1, 4.4, True, luz=True) for u in (2, 4.4)] for q in (1,)]; s.torno([(.1, hh - .2), (.3, hh + .2), (.05, hh + 1), (.02, hh + 2.4)], MT['bronce'], 8, (0, y0 - .3)); s.M = M0
    for i, a in enumerate((-.785, -2.356, .785, 2.356)): c = pt(a, 10.6); aguja(s, c.x, c.y, 1.9 if i < 2 else 2.3, 0, (19, 23, 27, 33)[i], 10, 'azul', (None, 4, 5, None)[i], cristal=True)
    t = b + 16; H = 23; s.torno([(5.6, t), (4.7, t + 5), (4.2, t + H)], MT['sillar'], 44); m = 90; W = [V3((math.cos(u) * q, math.sin(u) * q, zz)) for u, q, zz in zip(np.linspace(-2.6, 8.6, m), np.interp(np.linspace(0, 1, m), [0, .2, 1], [5.5, 4.9, 4.35]), np.linspace(t + 1.6, t + H - 1.4, m))]; [s.viga(a_, b_, .5, MT['piedra'], .5) for a_, b_ in zip(W, W[1:])]
    for zz, q in ((t + 6, 4.7), (t + 11, 4.5), (t + 16, 4.35)): [s.ventana(V3((math.cos(a), math.sin(a), 0)) * (q + .02), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, zz, 1, 2.8, True, luz=True) for a in np.arange(-3, 3, 1.05)]
    e = t + H; s.torno([(4.1, e - 2), (5.6, e), (5.6, e + .5)], MT['piedra'], 40); [s.torno([(.22, e + .4), (.34, e + 1.1), (.04, e + 3.4)], MT['piedra'], 7, (math.cos(a) * 5.2, math.sin(a) * 5.2)) for a in np.linspace(0, TAU, 14, False)]; [s.palo((math.cos(a) * 2.4, math.sin(a) * 2.4, e + .4), (math.cos(a) * 1.3, math.sin(a) * 1.3, e + 4.6), .3, .2, MT['piedra'], 8) for a in np.linspace(0, TAU, 8, False)]; s.torno([(1.6, e + 4.4), (1.9, e + 4.9), (.9, e + 5.2)], MT['bronce'], 24); s.pol(*esfera((0, 0, e + 2), (1, 1, 1.4), 12, 9), MT['cristal'], True); armilar(s, 0, 0, e + 10.6, 5.2); s.M = Matrix(); return s
VILLAS = 8
