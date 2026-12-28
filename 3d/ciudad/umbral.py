# Umbral: la hueste de ceniza. Piedra quemada, pizarra negra, ventanas ojivales al rojo, pinchos y lava. El palacio es una ciudadela
# volcánica de ocho torres con cráter. Comparte la armazón de aldric.py.
import numpy as np, aldric, saltmar, edificios
from aldric import *
CX = Matrix.Translation; TAU = 2 * math.pi
def materiales_r():
    aldric.materiales_r(); m = material; T = material_tex
    MT.update(piedra=T('piedra_u', 'sillar_gemini.webp', 2.4, (.36, .34, .35), suciedad=.2, isla=.3), sillar=T('sillar_u', 'sillar_gemini.webp', 3.2, (.42, .395, .40), suciedad=.3, isla=.25), mamp=T('mamp_u', 'mamposteria_gemini.webp', 3.0, (.40, .37, .37), suciedad=.3, bump=1.1), losa=T('losa_u', 'losas_gemini.webp', 3.2, (.42, .39, .39), suciedad=0), ladrillo=T('ladr_u', 'mamposteria_gemini.webp', 2.2, (.38, .33, .32), suciedad=.3),
        madera=m('madera_u', ['#3a2e27', '#46382f', '#2c231e'], esc=9, bump=.5, suciedad=.2), realce=m('marco_u', ['#2a211c', '#382c25'], esc=9, bump=.4, suciedad=.2), tabla=T('tabla_u', 'tablones_gemini.webp', 2.6, (.52, .43, .37), suciedad=.3, isla=.3), muelle=T('muelle_u', 'tablones_gemini.webp', 2.4, (.5, .42, .36), suciedad=0, isla=.25), tejuela=m('tejuela_u', ['#4a3e35', '#594a3f', '#3b312a', '#67574a'], rug=.95, suciedad=.1, variar=.45, bump=.5),
        roca=m('roca_u', ['#39343a', '#474146', '#2c282d', '#544c4e'], rug=.92, esc=2.4, bump=2.4, suciedad=0, variar=.5), obsid=m('obsid', ['#2b282e', '#38343a', '#211f24'], rug=.42, esc=5, bump=.6, suciedad=0, variar=.3), lava=m('lava', ['#ff3c02', '#ff6a06', '#d42402'], bump=0, emite=.75, esc=1.1, suciedad=0, mascara=(0, 0, 1), variar=.65), brasa=m('brasa', ['#ff5a04', '#ff8c0c', '#ff3c02'], bump=0, emite=.85, suciedad=0, mascara=(0, 0, 1), variar=.2), fosa=m('fosa', ['#14e048', '#40f070', '#0c9a30'], bump=0, emite=.6, esc=1.5, suciedad=0, mascara=(0, 0, 1), variar=.5),
        vidrio=m('vidrio_u', ['#ff4a06', '#ff6c10', '#e03404'], rug=.3, bump=0, emite=.9, suciedad=0, mascara=(0, 0, 1), variar=.15), tela=m('tela_u', ['#7a1e18'], bump=.1, suciedad=0, trans=.15), tela2=m('tela_u2', ['#3d3436'], bump=.1, suciedad=0, trans=.15), postigo=m('postigo_u', ['#33292a'], suciedad=0), dorado=m('dorado_u', ['#5a4a44'], rug=.5, metal=.6), oro=m('oro_u', ['#4c4648', '#5a5254'], rug=.45, metal=.8, suciedad=0), vela=m('vela_u', ['#5e5048', '#4d423c'], bump=.2, suciedad=0, trans=.2))
    for q, c in dict(teja=['#33333b', '#3f3f48', '#28282f', '#4b4a53'], gris=['#3b3638', '#484245', '#2e2a2c', '#554d50'], azul=['#2c2a31', '#38353d', '#222026', '#454049']).items(): MT[q] = m('pizarra_u_' + q, c, rug=1, suciedad=0, variar=.4, bump=.3); MT[q].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .15
    MT['verde'] = MT['azul']; MT['teja2'] = MT['teja_b'] = MT['teja_c'] = MT['paja'] = MT['tejuela']; MT['revoques'] = [T('rev_u%d' % i, 'sillar_gemini.webp', 2.6, c, suciedad=.3, isla=.2) for i, c in enumerate([(.44, .41, .41), (.38, .36, .37), (.5, .46, .45), (.42, .37, .36), (.36, .35, .38)])]; MT['pared'] = MT['revoques'][0]
    MT['estandarte'] = material_tela('estandarte_u', AQUI + '/telas/estandarte_umbral.jpg'); MT['bandera_t'] = material_tela('bandera_u', AQUI + '/telas/bandera_umbral.jpg')
class Eu(Es):
    tj = 'teja'
    def pincho(s, p, h=1, r=.1, mat='obsid', d=(0, 0, 1)): p = V3(p); s.palo(p, p + V3(d) * h, r, .01, MT[mat], 6)
    def cuerno(s, p, a, L, r, sale=.3, vuelve=.5, mat='obsid', n=10):      # garra que sale, se curva y vuelve hacia adentro
        p = V3(p); d = V3((math.cos(a), math.sin(a), 0)); P = [p + d * L * (sale * math.sin(math.pi * min(1, t * 1.05) * .78) - vuelve * t ** 2.6 * .6) + Z_ * L * t for t in np.linspace(0, 1, n)]; [s.palo(u, v, r * (1 - i / (n - 1)) ** .8 + .01, r * (1 - (i + 1) / (n - 1)) ** .8 + .01, MT[mat], 8) for i, (u, v) in enumerate(zip(P, P[1:]))]
    def grieta(s, P, w=.22, z=.05):      # lava que corre por una rajadura
        for (a, b) in zip(P, P[1:]): a, b = V3((*a, z)) if len(a) == 2 else V3(a), V3((*b, z)) if len(b) == 2 else V3(b); d = (b - a).normalized(); n = d.cross(Z_).normalized(); u, v = w * s.R.uniform(.6, 1.2), w * s.R.uniform(.6, 1.2); s.pol([a + n * u - d * w * .3, a - n * u - d * w * .3, b - n * v + d * w * .3, b + n * v + d * w * .3], [(0, 1, 2, 3)], MT['lava'])
    def ventana(s, o, U, N, u, z, w, h, arco=False, postigo=False, luz=None, alero=False): super().ventana(o, U, N, u, z, w * .82, h * 1.12, True, False, (s.R.random() < .65) if luz is None or luz is False else luz, False)
    def tejado(s, x0, x1, y0, y1, z, tipo='x', p=.36, T=None, ov=.45, tw=.27, tl=.42, base=True):
        p = max(p, .9) if tipo in ('x', 'y') else max(p, .75); h = super().tejado(x0, x1, y0, y1, z, tipo, p, T, ov, .34, .5, base); w, d = x1 - x0, y1 - y0
        if tipo in ('x', 'y'):
            L = w if tipo == 'x' else d; n = max(2, int(L / 1.15)); f = lambda t: ((x0 + t * w, (y0 + y1) / 2, h) if tipo == 'x' else ((x0 + x1) / 2, y0 + t * d, h))
            for i in range(n + 1): s.pincho(f(i / n), 1.25 if i in (0, n) else .6 + .15 * (i % 2), .09 if i in (0, n) else .06)
        return h
for q in (aldric, saltmar): q.Es = Eu
edificios.Ed = Eu; Es = Eu
def casa(seed, w=7.4, d=6, alto=True, techo='teja', frente='alero', rev=0, taller=False, torreta=False, **k):
    s = Eu(seed); R = s.R; X, Y = w / 2, d / 2; H = 5.8 if alto else 3.2; eje = 'x' if frente == 'alero' else 'y'; T = 'tejuela' if techo in ('paja', 'teja2') else ('teja', 'gris', 'azul')[seed % 3]; mat = MT['revoques'][rev % 5]; MT['_c'] = mat
    h = cuerpo_p(s, -X, X, -Y, Y, H, 2 if alto else 1, eje, 1.15, '_c', (0, 1), 1 if eje == 'x' and w > 7.6 else 0, 2.4, T)
    for k_, (o, U, N, l) in enumerate(s.caras(-X, X, -Y, Y)):      # contrafuertes en las esquinas, terminados en punta
        for u in (.25, l - .25): s.caja(o + U * u + N * .22 + Z_ * H * .42, U * .26, N * .32, Z_ * H * .42, MT['piedra']); c = o + U * u + N * .3; s.pol([c + U * a * .28 + N * b * .3 + Z_ * H * .84 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [c + Z_ * (H * .84 + 1)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], MT['piedra'])
    s.chimenea(X * .5 if eje == 'x' else X * .45, Y * .5, H - .5, h + 1.1, .42, MT['mamp']); R.random()
    if eje == 'y': s.ventana((-X, -Y, 0), X_, -Y_, X, H + .7, .9, 1.4, True, luz=True)
    if seed % 3 == 0: P = [(-X * .3, -Y - .3)]; [P.append((P[-1][0] + R.uniform(-.9, .9), P[-1][1] - R.uniform(.5, .9))) for i in range(5)]; s.grieta(P, .1)
    if taller: s.toldo((-X, -Y, 0), X_, -Y_, w * .8, 2.6, 2.4, 1.5, 'tela2'); fuego(s, X * .5, -Y - 1.4, 0, .7)
    s.barril(X + .8, -Y * .2); s.cajon(X + .8, Y * .3, .65); [s.pincho((-X - .7 + R.uniform(-.3, .3), -Y + i * .8, 0), R.uniform(.9, 1.6), .07, 'madera', (R.uniform(-.25, .1), R.uniform(-.2, .2), 1)) for i in range(4)]; return s
def torre_f(s, x, y, r, z0, h, corona=True, band=None, lava=True, n=8):      # torre ochavada que se ensancha abajo, con pinchos y un cuenco de lava
    c = (x, y); s.torno([(r * 1.75, z0 - 1), (r * 1.32, z0 + h * .16), (r * 1.05, z0 + h * .4), (r, z0 + h)], MT['sillar'], n, c, False)
    for i in range(n): a = TAU * (i + .5) / n + (0 if n != 8 else -TAU / 16); d = V3((math.cos(a), math.sin(a), 0)); o = V3((x, y, 0)); P = [o + d * r * q + Z_ * (z0 + h * t) for q, t in ((1.95, -.05), (1.42, .18), (1.12, .45), (1.06, .95))]; [s.viga(u, v, .42 * r / 2.5, MT['piedra'], .5 * r / 2.5) for u, v in zip(P, P[1:])]
    R = r + .55; H = z0 + h; s.torno([(r, H - 1.1), (R, H - .2), (R, H + .5), (R - .35, H + .5), (R - .35, H)], MT['piedra'], n, c, False, False); s.torno([(R, H), (R, H + .05)], MT['losa'], n, c)
    if corona: [s.cuerno((x + math.cos(a) * R * .96, y + math.sin(a) * R * .96, H - .2), a, 2.6 * (1.25 if i % 2 else .85) * (r / 2.4) ** .5, .26, .22, .35) for i, a in enumerate(np.linspace(0, TAU, n * 2, False))]
    if lava: s.torno([(R - .4, H + .28), (R - .4, H + .34)], MT['lava'], 20, c); [s.torno([(.05, H + .3), (.34 * e, H + .6), (.2 * e, H + 1.2 * e), (.01, H + 1.9 * e)], MT['brasa'], 7, (x + u * r * .4, y + v * r * .4), tapa=False) for u, v, e in ((0, 0, 1.4), (.8, .2, .9), (-.6, .6, 1), (-.3, -.8, .8), (.5, -.7, .9))]; s.humo.append((x, y, H + 3))
    if band: bandera_s(s, x, y, H, band, band * .8)
def lancetas(s, x, y, r, n, z, w, h, luz=True, a0=0): [s.ventana(V3((x, y, 0)) + V3((math.cos(a), math.sin(a), 0)) * (r + .03), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, z, w, h, True, luz=luz) for a in [a0 + TAU * i / n for i in range(n)]]
# ---------- centros de las ciudades que no son capital, en el orden del mapa
def rocas(s, r, n, e=1): [penasco(s, math.cos(a) * r * s.R.uniform(.85, 1.1), math.sin(a) * r * s.R.uniform(.85, 1.1), .1, s.R.uniform(.5, 1.2) * e) for a in [TAU * (i + s.R.random() * .6) / n for i in range(n)]]
def v_aguja():
    s = Eu(40); s.torno([(5.8, -.2), (4.4, .9), (3.1, 4), (2.1, 10), (1.75, 18), (2.3, 19.4)], MT['roca'], 10, suave=False); rocas(s, 5.4, 14, 1.2)
    for i in range(8): a = TAU * i / 8 + .2; P = [V3((math.cos(a) * q, math.sin(a) * q, z)) for q, z in ((6.6, -.2), (4.2, 1.8), (2.9, 5.4), (2.15, 11), (1.9, 18.6))]; [s.palo(u, v, r0, r1, MT['obsid'], 7) for u, v, r0, r1 in zip(P, P[1:], (.75, .55, .42, .32), (.55, .42, .32, .26))]; [s.cuerno((math.cos(a) * q, math.sin(a) * q, z), a, 1.8, .22, .55, .1) for q, z in ((3.6, 3.4), (2.5, 8), (2.1, 13.4))]
    [s.cuerno((math.cos(a) * 2, math.sin(a) * 2, 18.8), a, 4.4, .34, .3, .6) for a in np.linspace(0, TAU, 8, False)]; s.torno([(1.9, 19.4), (1.9, 19.5)], MT['lava'], 16); fuego(s, 0, 0, 19.2, 2.2); [s.grieta([(math.cos(a) * 2.32, math.sin(a) * 2.32, 9), (math.cos(a + .1) * 3.0, math.sin(a + .1) * 3.0, 4.9), (math.cos(a - .05) * 3.9, math.sin(a - .05) * 3.9, 2.4), (math.cos(a) * 5.7, math.sin(a) * 5.7, .3), (math.cos(a + .1) * 8, math.sin(a + .1) * 8, .05)], .2) for a in (-1.2, -.35, -2.2)]; return s
def v_crater():
    s = Eu(41); N_ = 5; [(s.cubo(-w, w, -w, w, i * 1.5, i * 1.5 + 1.5, MT['mortero']), [s.bloques(o, U, N, l, i * 1.5, i * 1.5 + 1.5, MT['sillar'], 1.1, .5, .1) for o, U, N, l in s.caras(-w, w, -w, w)], s.cubo(-w - .12, w + .12, -w - .12, w + .12, i * 1.5 + 1.36, i * 1.5 + 1.56, MT['piedra'])) for i, w in enumerate((8.6, 7.2, 5.8, 4.6))]
    s.torno([(3.7, 6), (3.7, 6.9), (3.1, 6.9), (3.1, 6.4)], MT['piedra'], 8, suave=False, tapa=False); s.torno([(3.15, 6.55), (3.15, 6.6)], MT['lava'], 24); s.humo += [(0, 0, 8), (1, .4, 8)]
    for M_ in (Matrix(), Matrix.Rotation(H_, 4, 'Z')): s.M = M_; [s.cubo(-1.7 - .01 * i, 1.7 + .01 * i, -9.9 + i * .42, -4.4, 0, 6 * (i + 1) / 14, MT['losa']) for i in range(14)]; [s.cubo(*sorted((q * 1.75, q * 2.3)), -9.9, -4.5, 0, 1.2, MT['piedra']) for q in (-1, 1)]; s.grieta([(-2.9, -4.75, 6.2), (-3, -5.95, 4.6), (-2.8, -7.3, 3.1), (-3.1, -8.75, 1.6), (-2.7, -10.2, .05), (-3.4, -12, .05)], .18)
    s.M = Matrix(); [s.cuerno((x * w, y * w, z), math.atan2(y, x), 2.7, .36, .3, .5) for w, z in ((8.2, 1.5), (6.8, 3), (5.4, 4.5), (4.2, 6)) for x in (-1, 1) for y in (-1, 1)]; [fuego(s, x * 6.4, y * 6.4, 4.5 if 0 else 3, .7) for x, y in ((1, -1), (-1, -1), (1, 1))]; return s
def v_ruina():
    s = Eu(42); b = .4; s.losas(-7, 7, -10, 10, MT['losa'], 1.2, .1); h = gotico(s, -4.2, 4.2, -2, 9, b, b + 9, 'y', 1.3, wh=5, contra=True)
    for o, U, N, l in s.caras(-4.2, 4.2, -9, -2)[1::2]:      # la nave rota: muros a distinta altura
        [s.caja(o + U * (l * (i + .5) / 7) - N * .3 + Z_ * (b + e / 2), U * l / 14, N * .35, Z_ * e / 2, MT['sillar']) for i, e in enumerate((7.8, 6.2, 7, 4.4, 5.2, 6.6, 8.2))]; [s.ventana(o, U, N, l * q, b + 1.2, 1, 3, True, luz=True) for q in (.28, .72)]
    for i in range(3): y = -7.6 + i * 2.3; [s.viga((q * 4, y, b + 8.4), (q * 1.2, y, b + 12), .28, MT['madera']) for q in (-1, 1)]
    r = 2; H = 15
    for x, H in ((-4.6, 16), (4.6, 11)):
        s.cubo(x - r, x + r, -11, -7, 0, H, MT['sillar'])
        for o, U, N, l in s.caras(x - r, x + r, -11, -7): s.caja(o + U * .2 + Z_ * H / 2, U * .35, N * .35, Z_ * H / 2, MT['piedra']); s.pincho(o + U * .2 + Z_ * H, 3, .34, 'piedra'); [s.ventana(o, U, N, r, z, 1, 3, True, luz=True) for z in (2, 7) if z < H - 3]; s.ventana(o, U, N, r, H - 4, 1.1, 3, True, luz=False) if H > 12 else None
    s.puerta((0, -9.4, 0), X_, -Y_, 0, 2.4, 3.8, True, 0, 3); s.cubo(-2.7, 2.7, -9.35, -8.7, 0, 7, MT['sillar']); rosa(s, (0, -9.4, 5.6), X_, -Y_, 1); [penasco(s, s.R.uniform(-6, 6), s.R.uniform(-9, -3), .2, s.R.uniform(.3, .8), 'piedra') for i in range(14)]; s.grieta([(5, 9), (6.4, 5), (5.6, 1), (6.6, -4), (5.8, -9)], .2); return s
def v_garras():
    s = Eu(43); s.torno([(7.4, -.3), (6.6, .5), (4.6, .9)], MT['roca'], 18, suave=False); rocas(s, 6.8, 18, 1.2); [s.cuerno((math.cos(a) * 4.6, math.sin(a) * 4.6, .2), a, (11.5, 9.2)[i % 2], 1.15, .34, .66, n=16) for i, a in enumerate(np.linspace(.2, TAU + .2, 9, False))]; s.torno([(2.4, 1), (2.4, 1.1)], MT['lava'], 20); [s.grieta([(math.cos(a) * 2.2, math.sin(a) * 2.2, 1.12), (math.cos(a + .2) * 4.8, math.sin(a + .2) * 4.8, .95), (math.cos(a) * 6.9, math.sin(a) * 6.9, .5), (math.cos(a + .1) * 9.4, math.sin(a + .1) * 9.4, .05)], .24) for a in np.linspace(-2.9, 2.5, 6)]
    s.pol(*esfera((0, 0, 5.4), (1.2, 1.2, 1.3), 14, 10), MT['brasa'], True); [s.torno([(.05, 4.6), (.7 * e, 5.4), (.42 * e, 6.6 + e), (.01, 7 + 2.6 * e)], MT['brasa'], 8, (u, v), tapa=False) for u, v, e in ((0, 0, 1.4), (.6, .3, 1), (-.6, -.2, 1.1), (.1, -.7, .9))]; s.humo.append((0, 0, 10)); return s
def v_torreon():
    s = Eu(44); r = 5; H = 12; s.torno([(r * 1.75, -.3), (r * 1.5, 1.2), (r * 1.4, 2.4)], MT['mamp'], 4, suave=False); s.cubo(-r, r, -r, r, 0, H, MT['mortero'])
    for o, U, N, l in s.caras(-r, r, -r, r):
        s.bloques(o, U, N, l, 0, H, MT['sillar'], 1.1, .52, .1); [(s.caja(o + U * u + N * .45 + Z_ * 4.8, U * .5, N * .55, Z_ * 4.8, MT['piedra']), s.cuerno(o + U * u + N * .5 + Z_ * 9.4, math.atan2(N.y, N.x), 2.6, .34, .5, .2)) for u in (.6, l / 2, l - .6)]; [s.ventana(o, U, N, l * q, z, .8, 2, True, luz=True) for q in (.3, .7) for z in (4.4, 8.4)]
    q = r + .8; s.cubo(-q, q, -q, q, H, H + .6, MT['piedra']); almenas(s, -q, q, -q, q, H + .5)
    for o, U, N, l in s.caras(-q, q, -q, q): [s.pincho(o + U * l * i / 6 - N * .3 + Z_ * (H + 1.4), 1.7, .16) for i in range(7)]
    s.cubo(-2, 2, -2, 2, H + .6, H + 2.2, MT['sillar']); s.torno([(2.2, H + 2.2), (2.6, H + 3)], MT['piedra'], 4, suave=False); fuego(s, 0, 0, H + 2.8, 1.6); s.puerta((0, -r - .6, 0), X_, -Y_, 0, 2.4, 3.4, True, 0, 3); s.estandarte((r + .2, 0, H - 1), Y_, X_, 1.9, 5); rocas(s, 8, 14); s.grieta([(-4, -8), (-6, -9), (-7, -11)], .2); s.grieta([(7, -5), (9, -4), (10, -6)], .2); return s
def v_portal():
    s = Eu(45); s.losas(-7, 7, -8, 5, MT['losa'], 1.2, .12); s.torno([(8.6, -.2), (7.8, .06)], MT['roca'], 22, suave=False); c = V3((0, 0, 6.2)); K = 22; f = lambda t, q, y=0: V3((math.cos(t) * q * .86, y, 6.2 + math.sin(t) * q * 1.12))
    for i in range(K):
        t0, t1 = -.9 + 4.94 * i / K, -.9 + 4.94 * (i + 1) / K; s.viga(f(t0, 4.7), f(t1, 4.7), 2.6, MT['sillar'], 1.9); 
        if i % 3 == 1: a = f(t0, 5.5); d = (f(t0, 7) - f(t0, 5)).normalized(); s.palo(a, a + d * 1.8 + Z_ * .4, .42, .03, MT['obsid'], 7)
    for q in (-1, 1): s.cubo(*sorted((q * 2.6, q * 5.4)), -1.6, 1.6, 0, 4, MT['sillar']); s.cuerno((q * 4.4, 0, 8.2), 0 if q > 0 else math.pi, 5.6, .8, .5, .5, n=14); s.cuerno((q * 5.2, 0, 2), 0 if q > 0 else math.pi, 5, .7, .5, .4, n=14)
    n = 40      # remolino de fuego
    for j in range(5): s.pol([f(TAU * i / n, 3.9 * (1 - j * .2), -.1 - j * .05) for i in range(n)] + [f(TAU * i / n, 3.9 * (1 - (j + 1) * .2) + .01, -.1 - j * .05) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], MT['lava' if j % 2 else 'brasa'])
    for k in range(4): P = [f(TAU * k / 4 + t * 3.6, 3.8 * (1 - t) + .1, -.42) for t in np.linspace(0, 1, 16)]; [s.viga(a, b, .34 * (1 - i / 16) + .06, MT['brasa' if k % 2 else 'lava'], .1) for i, (a, b) in enumerate(zip(P, P[1:]))]
    rocas(s, 7.6, 16); s.grieta([(0, -1.8), (.8, -4), (-.6, -6.4), (.4, -9)], .3); s.humo.append((0, 0, 13)); return s
def v_fosa():
    s = Eu(46); s.torno([(8.4, -.2), (8.2, 3.2), (7.4, 3.2), (7.4, 2.5), (6.3, 2.5), (6.3, 1.7), (5.2, 1.7), (5.2, .9), (4.1, .9), (4.1, .25)], MT['mamp'], 40, suave=False, tapa=False); [s.anillo(r, z0, z1, MT['sillar'], .9, .4, .1) for r, z0, z1 in ((8.25, 0, 3.2),)]; [s.torno([(a, z + .02), (b, z + .1), (b - .5, z + .1)], MT['losa'], 40, tapa=False) for a, b, z in ((8.5, 8.5, 3.15),)]
    s.torno([(4.15, .2), (4.15, .28)], MT['fosa'], 32); [s.pol(*esfera((s.R.uniform(-2.5, 2.5), s.R.uniform(-2.5, 2.5), .3), (.3, .3, .2), 7, 5), MT['fosa'], True) for i in range(12)]
    for i in range(34): a = TAU * i / 34; s.pincho((math.cos(a) * 8, math.sin(a) * 8, 3.2), 1.6, .08, 'hierro'); b = TAU * (i + 1) / 34; s.viga((math.cos(a) * 8, math.sin(a) * 8, 4.3), (math.cos(b) * 8, math.sin(b) * 8, 4.3), .07, MT['hierro'])
    [s.cuerno((math.cos(a) * 8.2, math.sin(a) * 8.2, 1.4), a, 6, .6, .3, .6) for a in (.7, 2.2, 3.7, 5.3)]; rocas(s, 8.8, 14, .8); return s
def v_trono():
    s = Eu(47); [(s.cubo(-w, w, -d, d, i * .9, i * .9 + .9, MT['sillar']), [s.bloques(o, U, N, l, i * .9, i * .9 + .9, MT['sillar'], 1.2, .44, .08) for o, U, N, l in s.caras(-w, w, -d, d)]) for i, (w, d) in enumerate(((7.4, 7), (6, 5.6), (4.6, 4.2)))]; [s.cubo(-2.4 - .01 * i, 2.4 + .01 * i, -9.4 + i * .5, -3.4, 0, 2.7 * (i + 1) / 9 - .02, MT['losa']) for i in range(9)]
    z = 2.7; s.cubo(-2.6, 2.6, -1.8, 2.6, z, z + 2.4, MT['piedra']); s.cubo(-1.8, 1.8, -2, 1.6, z + 2.4, z + 2.8, MT['tela']); s.pol([(-2.6, 1.6, z), (2.6, 1.6, z), (3, 1.6, z + 9), (0, 1.6, z + 13), (-3, 1.6, z + 9), (-2.6, 2.8, z), (2.6, 2.8, z), (3, 2.8, z + 9), (0, 2.8, z + 13), (-3, 2.8, z + 9)], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], MT['sillar']); s.ventana((0, 1.55, 0), X_, -Y_, 0, z + 4, 2.4, 5, True, luz=True)
    for q in (-1, 1): s.cubo(*sorted((q * 2.2, q * 3.2)), -2.2, 2, z, z + 4.2, MT['piedra']); s.pol(*esfera((q * 2.7, -2.1, z + 4.4), (.6, .6, .55), 9, 7), MT['obsid']); [s.cuerno((q * (2.6 + .1 * i), 2.2, z + 5 + i * 2), 0 if q > 0 else math.pi, 3.4 - i * .3, .4, .5, .3) for i in range(3)]; fuego(s, q * 5.4, -4.6, 1.8, 1.1); s.cuerno((q * 5.6, 4.4, 1.6), 0 if q > 0 else math.pi, 5, .5, .3, .5)
    [s.pincho((x, 2.2, z + 13 - abs(x) * 1.33), 2.4 - abs(x) * .3, .2) for x in (-2, -1, 0, 1, 2)]; s.grieta([(5, -7), (7, -8), (6.4, -10)], .2); s.grieta([(-7.6, -2), (-9, -4), (-8.6, -7)], .2); return s
def castillo(seed, a, fuerte=False):
    s = Eu(seed); h = 5.6
    for o, U, N, l in s.caras(-a, a, -a, a):
        s.caja(o + U * l / 2 - N * .8 + Z_ * h / 2, U * l / 2, N * .8, Z_ * h / 2, MT['sillar']); s.bloques(o, U, N, l, 0, h, MT['sillar'], 1.1, .52, .08); n = int(l / 1.5); [(s.caja(o + U * l * (i + .5) / n - N * .3 + Z_ * (h + .4), U * .42, N * .26, Z_ * .45, MT['sillar']), s.pincho(o + U * l * (i + .5) / n - N * .3 + Z_ * (h + .8), 1.1, .2)) for i in range(n)]
    for x, y in ((-a, -a), (a, -a), (-a, a), (a, a)): torre_f(s, x, y, 1.9, 0, h + 2.6, True)
    s.losas(-a + 1.6, a - 1.6, -a + 1.6, a - 1.6, MT['losa'], 1.1, .1); s.puerta((0, -a - .05, 0), X_, -Y_, 0, 2.8, 3.8, True, 0, 1)
    if fuerte: torre_f(s, 0, 1.5, 3.4, 0, 13, True, band=4); lancetas(s, 0, 1.5, 3.55, 8, 6.4, .8, 2.4)
    else: juntar(s, casa(seed + 5, 11, 5, False, 'teja', 'alero', 1), 0, a - 4.4); [(s.palo((q, -3, 0), (q, -3, 1.8), .07, .06, MT['madera']), s.torno([(.28, .75), (.34, 1.1), (.26, 1.6)], MT['heno'], 10, (q, -3))) for q in (2.6, 4.6)]; fuego(s, -3.4, -2.6, 0, 1.1); s.lenia(-5.4, 0, 4, 1.8)
    [s.estandarte((q * 4, -a - .3, h - .1), X_, -Y_, 1.4, 3.8) for q in (-1, 1)]; return s
def altar(seed, w, z):
    s = Eu(seed); [s.cubo(-w + i * .8, w - i * .8, -w + i * .8, w - i * .8, i * .5, i * .5 + .5, MT['losa']) for i in range(z)]; t = z * .5; s.torno([(w * .36, t), (w * .42, t + .7), (w * .36, t + .7), (w * .36, t + .5)], MT['piedra'], 12, tapa=False); s.torno([(w * .37, t + .5), (w * .37, t + .56)], MT['lava'], 18); [s.cuerno((math.cos(a) * w * .55, math.sin(a) * w * .55, t), a, w * .85 * (1 if i % 2 else .8), .4, .3, .5) for i, a in enumerate(np.linspace(.4, .4 + TAU, 7, False))]; [fuego(s, x * (w - .8), y * (w - .8), .5, .8) for x in (-1, 1) for y in (-1, 1)]; s.humo.append((0, 0, 5)); return s
def pieza(k, v):
    if k == 'villa': return (v_aguja, v_crater, v_ruina, v_garras, v_torreon, v_portal, v_fosa, v_trono)[v]()
    if k == 'cuartel': return castillo(60, 8)
    if k == 'fortin': return castillo(61, 9, True)
    if k == 'torre': s = Eu(12); torre_f(s, 0, 0, 2.5, 0, 14, True, 4.5); lancetas(s, 0, 0, 2.62, 8, 8, .6, 1.8); s.puerta((0, -4.0, 0), X_, -Y_, 0, 1.2, 2.2, True, 0, 1); return s
    if k == 'templo': return altar(62, 8, 3)
    if k == 'capilla': return altar(63, 4.6, 2)
    if k == 'plaza': s = Eu(64); s.losas(-7, 7, -6, 6, MT['losa'], 1.1); s.torno([(3, 0), (3.1, .8), (2.7, .8), (2.7, .5)], MT['piedra'], 12, suave=False, tapa=False); s.torno([(2.75, .5), (2.75, .56)], MT['lava'], 20); s.torno([(.8, 0), (.5, 1), (.4, 2), (1.3, 2.4), (1.3, 2.6)], MT['piedra'], 8, suave=False); fuego(s, 0, 0, 2.4, 1); [s.cuerno((x, y, 0), math.atan2(y, x), 3, .34, .25, .5) for x in (-5.6, 5.6) for y in (-4.6, 4.6)]; return s
    if k == 'molino': s = Eu(1); torre_f(s, 0, 0, 2.2, 0, 8.4, False, lava=False); s.capucha([(2.9, 8.5), (1.4, 11), (.05, 14)], MT['teja'], .3, .42, base=MT['madera']); s.puerta((0, -3.5, 0), X_, -Y_, 0, 1.1, 2.1, True, 0, 1); s.palo((0, 0, 8.4), (0, -3.4, 8.4), .2, .15, MT['madera']); return s
    return aldric.pieza(k, v)
aldric.casa = casa
aldric.paja = lambda s, x0, x1, y0, y1, z, t='x', p=.85: s.tejado(x0, x1, y0, y1, z, t, p, 'tejuela', .5)
def arbol(i):      # tronco quemado de ramas peladas
    s = Eu(200 + i); R = s.R; h = R.uniform(6, 9)
    def rama(p, d, L, r, k):
        q = p + d * L * .5 + V3((R.uniform(-.1, .1), R.uniform(-.1, .1), 0)) * L; e = q + (d + V3((R.uniform(-.35, .35), R.uniform(-.35, .35), .12))).normalized() * L * .5; s.palo(p, q, r, r * .78, MT['roca'], 6); s.palo(q, e, r * .78, r * .5 if k else .01, MT['roca'], 6)
        if k:
            for j in range(R.randrange(2, 4)): a = R.uniform(0, TAU); rama(e if j else q, (d * .7 + V3((math.cos(a), math.sin(a), R.uniform(.1, .5))) * .75).normalized(), L * R.uniform(.55, .75), r * .5, k - 1)
    rama(V3((0, 0, -.1)), V3((R.uniform(-.12, .12), R.uniform(-.12, .12), 1)).normalized(), h * .48, h * .035, 4); [s.palo((0, 0, .5), (math.cos(a) * .9, math.sin(a) * .9, -.05), h * .024, .03, MT['roca'], 6) for a in [R.uniform(0, 1) + TAU * j / 5 for j in range(5)]]; return s
PROPIAS = ('frondoso', 'arbusto', 'roca'); HOJAS = ['#4a3c36', '#5a4a40', '#3a302c', '#6a5548']
# ---------- murallas
def lienzo(a, b, h=8.5, g=3):
    s = Eu(int(a.x * 50 + a.y * 31) % 997 + int(h)); a = V3((a.x, a.y, 0)); b = V3((b.x, b.y, 0)); U = (b - a).normalized(); L = (b - a).length; s.M = CX(a) @ Matrix((U, V3((-U.y, U.x, 0)), Z_)).transposed().to_4x4()
    s.cubo(0, L, -g / 2 + .1, g / 2 - .1, -3, h - .1, MT['mortero']); [s.bloques((0 if q < 0 else L, q * g / 2, 0), X_ * -q, Y_ * q, L, -.1, h, MT['sillar'], 1.1, .52, .1) for q in (-1, 1)]; [s.pol([(0, q * (g / 2 + 1.3), -.2), (L, q * (g / 2 + 1.3), -.2), (L, q * g / 2, h * .38), (0, q * g / 2, h * .38)], [(0, 1, 2, 3)[::q]], MT['mamp']) for q in (-1, 1)]
    s.cubo(0, L, -g / 2, g / 2, h - .1, h, MT['losa']); [s.cubo(0, L, y - .22, y + .22, h, h + .55, MT['sillar']) for y in (-g / 2 + .2, g / 2 - .2)]
    for x in (L * .25, L * .75): s.cubo(x - .52, x + .52, -g / 2 - .1, -g / 2 + .42, h + .5, h + 1.2, MT['sillar']); s.pol([(x + u * .52, -g / 2 + .16 + w * .26, h + 1.2) for u, w in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(x, -g / 2 + .16, h + 2.5)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], MT['obsid'])
    for y, q in ((-g / 2, -1), (g / 2, 1)): s.caja((L / 2, y + q * .35, h * .45), X_ * .34, Y_ * .55, Z_ * h * .45, MT['piedra']); s.cuerno((L / 2, y + q * .7, h * .84), q * H_, 2.4, .3, .4, .25); s.cubo(L / 2 - .5, L / 2 + .5, y + q * .02 - .06, y + q * .02 + .06, h - .55, h - .4, MT['piedra'])
    return s
def torre_m(seed, r=3.6, h=14, bandera=False): s = Eu(seed); torre_f(s, 0, 0, r * .8, 0, h * .95, True, 5 if bandera else None); lancetas(s, 0, 0, r * .84, 8, h * .56, .6, 1.8); return s
def puerta_r():
    s = Eu(5); H = 11; [(torre_f(s, q * 5.1, 0, 2.5, 0, H, True), s.estandarte((q * 5.1, -3.3, 9), X_, -Y_, 1.6, 4.4)) for q in (-1, 1)]; z = 6.6; K = 10
    for y in (-1.5, 1.5):
        P = [(-2.7, y, 0), (-2.7, y, 3.4)] + [(2.7 * math.cos(math.pi - math.pi * j / K), y, 3.4 + 2.9 * math.sin(math.pi * j / K) ** .8) for j in range(1, K)] + [(2.7, y, 3.4), (2.7, y, 0)]; [s.viga(a, b, .5, MT['piedra'], .5) for a, b in zip(P, P[1:])]; [s.pol([a, b, (b[0], y, 9), (a[0], y, 9)], [(0, 1, 2, 3)[::1 if y < 0 else -1]], MT['sillar']) for a, b in zip(P[1:-1], P[2:-1])]
    s.cubo(-3, 3, -1.55, 1.55, 6.4, 9, MT['sillar']); [s.pincho((-2.6 + i * .87, y, 9), 1.5, .24) for i in range(7) for y in (-1.3, 1.3)]; [s.pincho((-2.1 + i * .6, -.2, 6.4), 1.7, .09, 'hierro', (0, 0, -1)) for i in range(8)]; [s.viga((-2.6, -.2, q), (2.6, -.2, q), .1, MT['hierro']) for q in (5.2, 5.9)]; s.torno([(.8, 0), (.9, .1)], MT['lava'], 14, (0, 0)) if 0 else None; return s
# ---------- la ciudadela del cráter
def palacio(L=44):
    s = Eu(1); R = s.R; g = np.random.default_rng(5); n = 140; an = TAU * np.arange(n) / n; K = 8; P = []; z = 2.4
    f1 = np.abs(np.sin(an * 8 + .4)) * .5 + np.abs(np.sin(an * 19 + 2)) * .35 + np.abs(np.sin(an * 31)) * .2
    for k in range(K): u = k / (K - 1); q = 28 - 4 * u + (f1 - .5) * 1.8 * (1 - u) ** .6 + g.normal(0, .15, n) * (0 < k < K - 1); P += list(zip(q * np.cos(an), q * np.sin(an), -.5 + (z + .5) * u ** .8 + g.normal(0, .15, n) * (0 < k < K - 1)))
    P += [(.1 * math.cos(a), .1 * math.sin(a), z) for a in an]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(K) for i in range(n)]; s.pol(P, F[:(K - 1) * n], MT['roca']); s.pol(P, F[(K - 1) * n:], MT['losa'])
    for i in range(110): a = R.uniform(0, TAU); q = R.uniform(25.4, 28); abs(a - 4.712) > .2 and penasco(s, q * math.cos(a), q * math.sin(a), R.uniform(-.2, .7), R.uniform(.6, 1.7))
    # recinto ochavado
    r = 22.6; Q = [TAU * (i + .5) / 8 - H_ for i in range(8)]; pt = lambda a, q=r: V3((math.cos(a) * q, math.sin(a) * q, 0)); h = 9
    for i, a in enumerate(Q):
        c = pt(a); torre_f(s, c.x, c.y, 2.7, z - 2, 17.5, True, band=6 if i in (1, 6) else None); lancetas(s, c.x, c.y, 2.95, 8, z + 8, .7, 2.2, a0=TAU / 16 * 0); b = pt(Q[(i + 1) % 8]); U = (b - c).normalized(); N = V3((U.y, -U.x, 0)); l = (b - c).length; m = (c + b) / 2; H = h - 1.5 if i == 7 else h
        s.caja(m + Z_ * (z + H / 2 - .5), U * l / 2, N * 1.1, Z_ * (H / 2 + .5), MT['mortero']); [s.bloques(c + N * 1.1 * q if q > 0 else b - N * 1.1, U * q, N * q, l, z - .6, z + H, MT['sillar'], 1.2, .55, .1) for q in (1, -1)]; s.caja(m + Z_ * (z + H + .06), U * l / 2, N * 1.35, Z_ * .12, MT['piedra'])
        k = 9
        for j in range(k): o = c + U * l * (j + .5) / k + N * 1.0; s.caja(o + Z_ * (z + H + .6), U * .5, N * .28, Z_ * .5, MT['sillar']); s.pincho(o + Z_ * (z + H + 1), 1.8, .3); j % 2 and i != 7 and (s.caja(o + N * .7 + Z_ * (z + H * .4 - .4), U * .45, N * .8, Z_ * (H * .4 + .4), MT['piedra']), s.cuerno(o + N * 1.1 + Z_ * (z + H * .72), math.atan2(N.y, N.x), 3, .38, .4, .3))
        [s.ventana(m - N * 1.12, -U, -N, q, z + 1.6, 1.3, 3.4, True, luz=True) for q in (-4, 0, 4)]
    y = -r * math.cos(TAU / 16); s.puerta((0, y - 1.25, 0), X_, -Y_, 0, 4.2, 5.4, True, z, 0); [s.cubo(-3.2 - .01 * i, 3.2 + .01 * i, y - 9 + i * .7, y - 1, -.4, z * (i + 1) / 10, MT['losa']) for i in range(10)]; [s.cuerno((q * 3.6, y - 1.6, z - 1), 0 if q > 0 else math.pi, 9, .8, .22, .5, n=14) for q in (-1, 1)]; [fuego(s, q * 3.9, y - 7, .6, 1.4) for q in (-1, 1)]
    # foso de lava y puentes
    s.torno([(17.8, z + .1), (17.8, z + .5), (17.2, z + .5), (17.2, z + .1)], MT['piedra'], 48, suave=False, tapa=False); s.torno([(17.3, z + .12), (17.3, z + .18)], MT['lava'], 48); s.torno([(13.6, z), (13.2, z + .8), (12.4, z + .8)], MT['roca'], 40, suave=False); s.cubo(-2, 2, -18.4, -11, z + .3, z + .8, MT['losa']); [s.cubo(*sorted((q * 2, q * 2.4)), -18.4, -11.5, z + .3, z + 1.7, MT['piedra']) for q in (-1, 1)]
    # la ciudadela: tres cuerpos ochavados que se angostan, con aletas que suben
    b = z + .8; T8 = TAU / 16; M0 = s.M; s.M = Matrix.Rotation(T8, 4, 'Z'); s.torno([(12.4, b - .6), (11.4, b + 3), (10.6, b + 9)], MT['sillar'], 8, suave=False); s.torno([(10.6, b + 8.7), (11.2, b + 9), (11.2, b + 9.7), (8, b + 9.7)], MT['piedra'], 8, suave=False); s.torno([(8.6, b + 9.6), (7.8, b + 13), (7.2, b + 18)], MT['sillar'], 8, suave=False); s.torno([(7.2, b + 17.6), (7.9, b + 18), (7.9, b + 18.7), (5, b + 18.7)], MT['piedra'], 8, suave=False); s.torno([(5.6, b + 18.6), (4.9, b + 23), (4.4, b + 32), (5.4, b + 34), (5.4, b + 35), (4.9, b + 35), (4.9, b + 34.4)], MT['sillar'], 8, suave=False); s.M = M0
    for i in range(8):
        a = TAU * (i + .5) / 8 - H_; d = V3((math.cos(a), math.sin(a), 0)); B = [d * q + Z_ * (b + zz) for q, zz in ((15.4, -.6), (13.2, 4), (11.6, 9.6), (9.4, 13), (8.2, 18.6), (6.1, 23), (5.1, 33.6))]; [s.viga(u, v, w, MT['piedra'], w * 1.5) for u, v, w in zip(B, B[1:], (1.7, 1.5, 1.2, 1.1, .9, .8))]
        for q, zz, e in ((13.2, 4, 5), (11.4, 9.8, 6), (8.1, 18.6, 6), (5.3, 33.6, 7)): s.cuerno(d * q + Z_ * (b + zz - .5), a, e, .5, .32, .4, n=12)
        a2 = TAU * i / 8 - H_; d = V3((math.cos(a2), math.sin(a2), 0)); U = V3((-d.y, d.x, 0)); s.cuerno(d * 5.1 + Z_ * (b + 34), a2, 4.6, .36, .3, .4)
        for q, zz, w, hh in ((10.75, 1.4, 2.0, 5.8), (7.45, 11, 1.6, 4.6), (4.55, 21, 1.4, 4.2), (4.2, 27.4, 1.2, 3.8)):
            if not (i == 0 and zz < 15): s.ventana(d * q, U, d, 0, b + zz, w, hh, True, luz=True)
    s.torno([(4.95, b + 34.5), (4.95, b + 34.6)], MT['lava'], 24); fuego(s, 0, 0, b + 34, 4); [s.torno([(.05, b + 34.4), (.9 * e, b + 35.2), (.5 * e, b + 36.6 * 1), (.01, b + 37 + 1.6 * e)], MT['brasa'], 8, (math.cos(a) * 2.7, math.sin(a) * 2.7), tapa=False) for a, e in ((0, 1), (1.3, .8), (2.5, 1.1), (3.9, .9), (5.2, 1))]; bandera_s(s, 0, 1, b + 36, 8, 7); s.humo += [(1, 1, b + 38), (-1, 0, b + 38)]
    # cascada de lava al frente, de cuenco en cuenco
    c = lambda y, zz: V3((0, y, b + zz)); W = 1.3; s.puerta((0, -11.6, 0), X_, -Y_, 0, .1, .1, True, 0, 0) if 0 else None
    for (y0, z0), (y1, z1) in (((-7.7, 16.4), (-8.7, 10.2)), ((-10.9, 9.4), (-12.4, .5))):
        for j in range(8): u, v = j / 8, (j + 1) / 8; w0, w1 = W * (1 + .25 * math.sin(j * 1.7)), W * (1 + .25 * math.sin((j + 1) * 1.7)); e = lambda t: c(y0 + (y1 - y0) * t ** .7 - .25, z0 + (z1 - z0) * t); p, q = e(u), e(v); s.pol([p - X_ * w0, p + X_ * w0, q + X_ * w1, q - X_ * w1], [(3, 2, 1, 0), (0, 1, 2, 3)], MT['lava'])
    for y0, zz, q in ((-9.9, 9.7, 2.6), (-14, -.55, 3)): s.torno([(q * .6, b + zz - .5), (q, b + zz + .5), (q - .4, b + zz + .5), (q - .4, b + zz + .3)], MT['piedra'], 14, (0, y0), False, False); s.torno([(q - .35, b + zz + .3), (q - .35, b + zz + .36)], MT['lava'], 18, (0, y0))
    s.torno([(1.6, b + 15.6), (2.2, b + 16.6), (1.8, b + 16.6)], MT['piedra'], 12, (0, -7.6), False, False); s.torno([(1.85, b + 16.4), (1.85, b + 16.5)], MT['lava'], 14, (0, -7.6))
    for a in (-2.6, -.6, .5, 1.9, 2.8): s.grieta([(math.cos(a) * 17.6, math.sin(a) * 17.6, z + .06), (math.cos(a + .06) * 19.6, math.sin(a + .06) * 19.6, z + .06), (math.cos(a - .04) * 21, math.sin(a - .04) * 21, z + .06)], .3)
    for a in (-2.35, -.8, .2): s.grieta([(math.cos(a) * 24.6, math.sin(a) * 24.6, 2.2), (math.cos(a + .05) * 26, math.sin(a + .05) * 26, 1.5), (math.cos(a) * 28.4, math.sin(a) * 28.4, .1), (math.cos(a + .08) * 31, math.sin(a + .08) * 31, .05)], .45)
    return s
VILLAS = 8
