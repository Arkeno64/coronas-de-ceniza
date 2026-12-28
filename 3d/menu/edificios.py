# Edificios por pueblo. Frente en -Y, apoyados en z=0. Cada función devuelve una malla y anota chimeneas, mástiles y ruedas.
from base import *
MT = {}
def materiales(raza):
    MT.clear(); n = raza == 'enanos'; NIEVE[0] = n; m = material
    MT['estandarte'] = material_tela('estandarte', __file__.rsplit('/', 1)[0] + '/telas/estandarte_%s.jpg' % raza)
    MT.update(
        mortero=m('mortero', ['#6d6253'], bump=.3), madera=m('madera', ['#3a281a', '#4b3422', '#5a4029', '#443020'], esc=9, bump=.4, suciedad=.25),
        tabla=m('tabla', ['#6b4c30', '#7d5b3a', '#8a6a45', '#5f4329'], esc=9, bump=.4, suciedad=.25), tablav=m('tablav', ['#80766a', '#6e6457', '#92877a'], esc=9, bump=.4),
        vidrio=m('vidrio', ['#ffb347', '#ff9a30', '#ffc766'], rug=.3, bump=0, emite=2.6, suciedad=0, mascara=(0, 0, 1), nieve=False, variar=.1),
        oscuro=m('oscuro', ['#14100c'], bump=0, suciedad=0, nieve=False), hierro=m('hierro', ['#2c2c30', '#3a3a3e'], rug=.5, metal=.7),
        oro=m('oro', ['#d9a23a', '#e8b850'], rug=.32, metal=.9, suciedad=0, nieve=False), paja=m('paja', ['#a9853f', '#c39c4e', '#b58d42', '#937236'], esc=14, bump=.5, suciedad=.2),
        heno=m('heno', ['#c8a04a', '#d9b25a', '#b48c3a'], esc=14, bump=.5), ladrillo=m('ladrillo', ['#8c4632', '#a35840', '#7b3c2b', '#b06a4c', '#96503a'][:4], bump=.3),
        lona=m('lona', ['#e6dcc4'], bump=.1, suciedad=0, trans=.25, nieve=False), arpillera=m('arpillera', ['#a68d62', '#8f774f', '#b89f72'], esc=20), barro=m('barro', ['#a4522f', '#b8653c', '#8d4326'], rug=.6),
        verdura=m('verdura', ['#5f8f35', '#c4452d', '#d98a2b', '#e0c23c'], bump=0, suciedad=0), adoquin=m('adoquin', ['#8b8273', '#9d9484', '#7a7264', '#a89c88'], bump=.3, suciedad=0),
        cuero=m('cuero', ['#5b3a22', '#6e4a2c']), agua=m('agua_balde', ['#28444c'], rug=.08, bump=0, suciedad=0, nieve=False), lana=m('lana', ['#e9e1d0', '#ddd2bd'], esc=30, bump=.8, suciedad=.2, nieve=False), cara=m('cara', ['#3b3029'], nieve=False),
        corteza=m('corteza', ['#4d3a2a', '#5a4532'], esc=8, bump=.6), hoja=m('hoja', ['#4d6b26', '#5f7f30', '#3e5a20', '#77923c'], bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0)), flor=m('flor', ['#e7a9c4', '#f2d5e2', '#cf7fb0', '#f4e3a0'], bump=0, suciedad=0, trans=.3, mascara=(0, 1, 0)), esfera=m('esfera', ['#f6e6b8'], bump=0, suciedad=0, emite=.8, nieve=False),
        ladr2=m('ladr2', ['#b98a62', '#a87850', '#c89c74']))
    if raza == 'humanos':
        MT.update(piedra=m('piedra', ['#8f8470', '#a89b84', '#7d7362', '#b8ab93'], bump=.45), pared=m('pared', ['#cdb994', '#d8c6a3'], esc=1.6, bump=.35, suciedad=.7, variar=.2), teja=m('teja', ['#4a5866', '#586879', '#3f4b58', '#687888'], rug=.7, suciedad=0, variar=.3),
            teja2=m('teja2', ['#8e4a2e', '#a35a36', '#7a3c26', '#b06c44'], rug=.8, suciedad=0, variar=.3), realce=MT['madera'], tela=m('tela', ['#2f5fb5'], bump=.1, suciedad=0, trans=.2, nieve=False), tela2=m('tela2', ['#b23a2c'], bump=.1, suciedad=0, trans=.2, nieve=False), bandera='#3f72d0')
    if raza == 'elfos':
        MT.update(piedra=m('piedra', ['#cfc8b4', '#ddd6c4', '#beb6a2', '#e6dfcf'], bump=.3), pared=m('pared', ['#e5dcc6', '#ece5d4'], esc=1.4, bump=.2, suciedad=.5, variar=.12), teja=m('teja', ['#3f7468', '#4e877a', '#33625a', '#6a9c8c'], rug=.5, suciedad=0, variar=.3),
            teja2=m('teja2', ['#5f7a42', '#728c50', '#526a38', '#869c60'], rug=.6, suciedad=0, variar=.3), realce=m('realce', ['#8c6a3c', '#9b7845'], esc=9, bump=.3), tela=m('tela', ['#2e8a5c'], bump=.1, suciedad=0, trans=.2, nieve=False), tela2=m('tela2', ['#d3b04c'], bump=.1, suciedad=0, trans=.2, nieve=False), bandera='#3fae76')
    if raza == 'gnomos':
        MT.update(piedra=m('piedra', ['#87705a', '#9c846b', '#745f4b', '#ab937a'], bump=.45), pared=MT['ladrillo'], teja=m('teja', ['#b0683a', '#c47a45', '#95522c', '#d08c55'], rug=.42, metal=.65, suciedad=0, variar=.3),
            teja2=m('teja2', ['#4f9384', '#62a897', '#3f7d70', '#7ab8a6'], rug=.5, metal=.35, suciedad=0, variar=.3), realce=m('realce', ['#b8803c', '#a87030'], rug=.35, metal=.85), tela=m('tela', ['#c9712a'], bump=.1, suciedad=0, trans=.2, nieve=False), tela2=m('tela2', ['#3f8f86'], bump=.1, suciedad=0, trans=.2, nieve=False), bandera='#e08a35')
    if raza == 'enanos':
        MT.update(piedra=m('piedra', ['#6f7076', '#84858a', '#5e5f66', '#97979b'], bump=.5), pared=m('pared', ['#7c776f', '#8b867d', '#6b665f'], bump=.45), teja=m('teja', ['#4a4440', '#5b534d', '#3d3835', '#6a615a'], rug=.8, suciedad=0),
            teja2=m('teja2', ['#7a4a30', '#8c5838', '#683d27'], suciedad=0), realce=m('realce', ['#4b3423', '#5b4029'], esc=9, bump=.4), tela=m('tela', ['#b9762a'], bump=.1, suciedad=0, trans=.2, nieve=False), tela2=m('tela2', ['#8d2f26'], bump=.1, suciedad=0, trans=.2, nieve=False), bandera='#d98d33')
V3 = Vector
class Ed(Malla):
    def __init__(s, seed): super().__init__(seed); s.humo = []; s.mastil = []; s.rueda = []; s.farol = []
    # abertura con vidrio encendido, marco, cruceta y postigos
    def ventana(s, o, U, N, u, z, w, h, arco=False, postigo=False, luz=None, alero=False):
        o = V3(o); U = V3(U); N = V3(N); c = o + U * u + V3((0, 0, z)); Z = V3((0, 0, 1)); f = MT['realce']; on = s.R.random() < .72 if luz is None else luz
        s.caja(c + Z * h / 2 + N * .0, U * w / 2, N * .03, Z * h / 2, MT['vidrio'] if on else MT['oscuro'])
        g = .09
        for q in (-1, 1): s.caja(c + U * q * (w / 2 + g / 2) + Z * h / 2 + N * .05, U * g / 2, N * .08, Z * (h / 2 + g), f)
        s.caja(c - Z * g / 2 + N * .1, U * (w / 2 + g * 1.5), N * .14, Z * g / 2, f)
        if arco:
            s.pol([c + Z * h - U * w / 2 + N * .03, c + Z * h + U * w / 2 + N * .03, c + Z * (h + w * .33) + U * w * .32 + N * .03, c + Z * (h + w * .52) + N * .03, c + Z * (h + w * .33) - U * w * .32 + N * .03], [(0, 1, 2, 3, 4)], MT['vidrio'] if on else MT['oscuro'])
            P = [(-w / 2 - g / 2, h), (-w * .34, h + w * .36), (0, h + w * .58), (w * .34, h + w * .36), (w / 2 + g / 2, h)]
            for a, b in zip(P, P[1:]): s.viga(c + U * a[0] + Z * a[1] + N * .06, c + U * b[0] + Z * b[1] + N * .06, .14, f, g)
        else: s.caja(c + Z * (h + g / 2) + N * .06, U * (w / 2 + g * 1.3), N * .1, Z * g / 2, f)
        s.caja(c + Z * h / 2 + N * .045, U * .022, N * .025, Z * h / 2, f); s.caja(c + Z * h * .55 + N * .045, U * w / 2, N * .025, Z * .022, f)
        if postigo:
            for q in (-1, 1): s.caja(c + U * q * (w * .5 + g + w * .24) + Z * h / 2 + N * .1, U * w * .22, N * .03, Z * h / 2, MT['tela'] if postigo == 2 else MT['tabla'])
        if alero:
            for k in range(3): s.caja(c + Z * (h + .32 - k * .07) + N * (.12 + k * .13), U * (w / 2 + .2), N * .09 + Z * -.05, V3((0, 0, .025)) + N * .01, MT['teja'])
    def puerta(s, o, U, N, u, w=1.1, h=2.1, arco=False, z=0, esc=2):
        o = V3(o); U = V3(U); N = V3(N); c = o + U * u + V3((0, 0, z)); Z = V3((0, 0, 1)); n = 5
        s.caja(c + Z * h / 2, U * w / 2, N * .02, Z * h / 2, MT['oscuro'])
        for i in range(n): s.caja(c + U * w * ((i + .5) / n - .5) + Z * h * .49 + N * .05, U * (w / n * .47), N * .04, Z * h * .485, MT['tabla'])
        for q in (.25, .75): s.caja(c + Z * h * q + N * .11, U * w * .46, N * .02, Z * .05, MT['hierro'])
        if arco:
            P = [(-w / 2, h), (-w * .33, h + w * .33), (0, h + w * .48), (w * .33, h + w * .33), (w / 2, h)]
            s.pol([c + U * a + Z * b + N * .05 for a, b in P], [(0, 4, 3, 2, 1)], MT['tabla'])
            for a, b in zip(P, P[1:]): s.viga(c + U * a[0] * 1.1 + Z * b_(a) + N * .08, c + U * b[0] * 1.1 + Z * b_(b) + N * .08, .26, MT['piedra'], .2)
        for q in (-1, 1): s.caja(c + U * q * (w / 2 + .1) + Z * h / 2 + N * .07, U * .1, N * .12, Z * h / 2, MT['realce'] if not arco else MT['piedra'])
        if not arco: s.caja(c + Z * (h + .1) + N * .08, U * (w / 2 + .24), N * .14, Z * .11, MT['realce'])
        for k in range(esc): s.caja(c + N * (.25 + k * .32) + Z * (z * 0 + .13 * (esc - k) - .1), U * (w / 2 + .25 + k * .12), N * .18, Z * .08, MT['piedra'])
        s.farol.append(tuple(s.M @ (c + U * (w / 2 + .45) + N * .25 + Z * h * .95))); s.caja(c + U * (w / 2 + .45) + N * .22 + Z * h * .95, U * .09, N * .09, Z * .14, MT['vidrio']); s.caja(c + U * (w / 2 + .45) + N * .12 + Z * h * 1.05, U * .03, N * .2, Z * .02, MT['hierro']); s.caja(c + U * (w / 2 + .45) + N * .22 + Z * (h * .95 + .17), U * .13, N * .13, Z * .03, MT['hierro'])
    def entramado(s, o, U, N, L, z0, z1, huecos, diag=True):
        o = V3(o); U = V3(U); N = V3(N); Z = V3((0, 0, 1)); f = MT['madera']; g = .2
        P = lambda u, z: o + U * u + Z * z + N * .06
        s.viga(P(0, z0 + g / 2), P(L, z0 + g / 2), .18, f, g); s.viga(P(0, z1 - g / 2), P(L, z1 - g / 2), .18, f, g)
        us = [g / 2, L - g / 2]
        for h in huecos: us += [h[0] - .22, h[1] + .22]
        us = sorted(u for u in us if g / 2 <= u <= L - g / 2); q = [us[0]]
        for u in us[1:]:
            if u - q[-1] > .35: q.append(u)
        r = list(q)
        for a, b in zip(q, q[1:]):
            if b - a > 1.9 and not any(h[0] < (a + b) / 2 < h[1] for h in huecos): r.append((a + b) / 2)
        r.sort()
        for u in r: s.viga(P(u, z0), P(u, z1), g * s.R.uniform(.85, 1.1), f, .18)
        for a, b in zip(r, r[1:]):
            if any(h[0] < (a + b) / 2 < h[1] for h in huecos): continue
            if diag and s.R.random() < .75: 
                A, B = (a, b) if s.R.random() < .5 else (b, a); s.viga(P(A, z0 + g), P(B, z1 - g), .15, f, .15)
            else: s.viga(P(a, (z0 + z1) / 2), P(b, (z0 + z1) / 2), .15, f, .15)
    def chimenea(s, x, y, z0, z1, a=.42, mat=None, humo=True):
        mat = mat or MT['piedra']; s.cubo(x - a + .05, x + a - .05, y - a + .05, y + a - .05, z0, z1, MT['mortero'])
        for (ux, uy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            U = V3((-uy, ux, 0)); N = V3((ux, uy, 0)); s.bloques(V3((x, y, 0)) + N * (a - .05) - U * a, U, N, 2 * a, z0, z1, mat, .36, .2, .05)
        s.cubo(x - a - .12, x + a + .12, y - a - .12, y + a + .12, z1, z1 + .14, mat); s.cubo(x - .2, x + .2, y - .2, y + .2, z1 + .14, z1 + .42, MT['barro'])
        if humo: s.humo.append(tuple(s.M @ V3((x, y, z1 + .5))))
    def buhardilla(s, x, y, z, w=1.3, h=1.1, prof=1.8, dir=-1):
        N = V3((0, dir, 0)); U = V3((-dir, 0, 0)); 
        s.cubo(x - w / 2, x + w / 2, min(y, y - dir * prof), max(y, y - dir * prof), z, z + h, MT['pared']); o = V3((x, y, z)) - U * w / 2
        s.ventana(o, U, N, w / 2, .2, w * .5, h * .62, luz=None)
        for q in (0, w): s.viga(o + U * q + N * .05, o + U * q + N * .05 + V3((0, 0, h)), .14, MT['realce'])
        r = w * .55
        for q in (-1, 1): s.faldon((x + q * (w / 2 + .22), y + dir * .25, z + h - .12), (x + q * (w / 2 + .22), y - dir * prof, z + h - .12), (x, y + dir * .25, z + h + r), (x, y - dir * prof, z + h + r), MT['teja'], .3, .36, base=MT['madera'])
        s.pol([o + V3((0, 0, h)), o + U * w + V3((0, 0, h)), o + U * w / 2 + V3((0, 0, h + r * .92))], [(0, 1, 2)], MT['pared'])
    def banderin(s, x, y, z, h=2.6, mat='madera', esc=1):
        s.palo((x, y, z), (x, y, z + h), .06, .035, MT[mat]); s.torno([(.02, z + h), (.09, z + h + .08), (.02, z + h + .18)], MT['oro'], 8, (x, y)); s.mastil.append(tuple(s.M @ V3((x, y, z + h))) + (esc,))
    def estandarte(s, c, U, N, w=1.15, h=3.1):      # paño colgado de una vara, con pliegues y cola de golondrina; c = centro de la vara
        c = V3(c); U = V3(U); N = V3(N); Zz = V3((0, 0, 1)); f = s.R.random() * 6; I, J = 14, 18; P = []; T = []
        s.viga(c - U * (w * .5 + .16) + N * .12, c + U * (w * .5 + .16) + N * .12, .09, MT['madera'])
        for q in (-1, 1): s.caja(c + U * q * (w * .5 + .18) + N * .12, U * .07, N * .07, Zz * .07, MT['oro']); s.viga(c + U * q * w * .4 - N * .05, c + U * q * w * .4 + N * .12, .06, MT['hierro'])
        for j in range(J + 1):
            for i in range(I + 1):
                u = i / I; v = j / J * (1 - .177 * (1 - abs(2 * u - 1))); on = math.sin(u * 13 + f + v * 1.4) * (.35 + .65 * v) + .4 * math.sin(u * 5 - v * 4 + f)
                P.append(c + U * (u - .5) * w * (1 - .05 * math.sin(v * 3.1)) + N * (.17 + .055 * on) - Zz * v * h); T.append((u, 1 - v))
        s.pol(P, [(j * (I + 1) + i, (j + 1) * (I + 1) + i, (j + 1) * (I + 1) + i + 1, j * (I + 1) + i + 1) for j in range(J) for i in range(I)], MT['estandarte'], True, T)
    # ---- props
    def barril(s, x, y, r=.32, h=.85, z=0):
        s.torno([(r * .85, z), (r, z + h * .3), (r * 1.03, z + h * .5), (r, z + h * .7), (r * .85, z + h)], MT['tabla'], 12, (x, y))
        for q in (.2, .8): s.torno([(r * .97, z + h * (q - .04)), (r * 1.02, z + h * (q + .04))], MT['hierro'], 12, (x, y), tapa=False)
    def cajon(s, x, y, a=.7, z=0, rot=0, lleno=False):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); h = a * .75
        s.cubo(-a / 2 + .04, a / 2 - .04, -a / 2 + .04, a / 2 - .04, 0, h * .8, MT['madera'])
        for k in range(3):
            z0 = h * k / 3 + .01; z1 = h * (k + 1) / 3 - .02
            for q in (-1, 1): s.cubo(-a / 2, a / 2, q * a / 2 - .03, q * a / 2 + .03, z0, z1, MT['tabla']); s.cubo(q * a / 2 - .03, q * a / 2 + .03, -a / 2, a / 2, z0, z1, MT['tabla'])
        if lleno:
            for i in range(14): r = .1; q = (s.R.uniform(-.3, .3) * a, s.R.uniform(-.3, .3) * a); s.torno([(.01, h * .75), (r, h * .75 + r), (.01, h * .75 + 2 * r)], MT['verdura'], 7, q)
        else: s.cubo(-a / 2, a / 2, -a / 2, a / 2, h, h + .05, MT['tabla'])
        s.M = M0
    def saco(s, x, y, z=0, r=.3): s.torno([(r * .8, z), (r, z + r * .7), (r * .85, z + r * 1.5), (r * .3, z + r * 1.95), (r * .42, z + r * 2.2)], MT['arpillera'], 9, (x, y))
    def lenia(s, x, y, n=5, L=1.6, rot=0):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); r = .14
        for f in range(n):
            for i in range(n - f): X = (i - (n - f - 1) / 2) * 2 * r; s.palo((X, -L / 2 + s.R.uniform(-.08, .08), r + f * r * 1.75), (X, L / 2, r + f * r * 1.75), r, r * .92, MT['tabla'], 8)
        s.M = M0
    def cerca(s, P, h=1.0, paso=1.6):
        for a, b in zip(P, P[1:]):
            a = V3((*a, 0)); b = V3((*b, 0)); n = max(1, round((b - a).length / paso))
            for i in range(n + 1): p = a.lerp(b, i / n); s.palo(p, p + V3((s.R.uniform(-.04, .04), s.R.uniform(-.04, .04), h * s.R.uniform(.95, 1.15))), .07, .06, MT['madera'])
            for q in (.45, .82): s.viga(a + V3((0, 0, h * q)), b + V3((0, 0, h * q)), .06, MT['tabla'], .12)
    def murete(s, P, h=.9, g=.4, mat=None):
        mat = mat or MT['piedra']
        for a, b in zip(P, P[1:]):
            a = V3((*a, 0)); b = V3((*b, 0)); U = (b - a).normalized(); N = V3((U.y, -U.x, 0)); L = (b - a).length
            s.caja((a + b) / 2 + V3((0, 0, h / 2)), U * L / 2, N * (g / 2 - .06), V3((0, 0, h / 2)), MT['mortero'])
            s.bloques(a + N * (g / 2 - .05), U, N, L, 0, h, mat, .55, .28); s.bloques(b - N * (g / 2 - .05), -U, -N, L, 0, h, mat, .55, .28)
            u = 0
            while u < L: w = min(L - u, s.R.uniform(.4, .7)); s.caja(a + U * (u + w / 2) + V3((0, 0, h + .07)), U * (w / 2 - .015), N * (g / 2 + .06), V3((0, 0, .08)), mat); u += w + .001
    def losas(s, x0, x1, y0, y1, mat=None, a=.7, z=.05):
        y = y0
        while y < y1 - .1:
            h = min(y1 - y, a * s.R.uniform(.7, 1.1)); x = x0
            while x < x1 - .1: w = min(x1 - x, a * s.R.uniform(.7, 1.5)); s.cubo(x + .015, x + w - .015, y + .015, y + h - .015, -.05, z + s.R.uniform(-.015, .02), mat or MT['adoquin']); x += w
            y += h
    def puesto(s, x, y, w=2.6, d=1.7, tela='tela', rot=0):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); R = s.R
        for a in (-1, 1): s.palo((a * w / 2, -d / 2, 0), (a * w / 2, -d / 2, 1.95), .05, .05, MT['madera']); s.palo((a * w / 2, d / 2, 0), (a * w / 2, d / 2, 2.5), .05, .05, MT['madera'])
        n = 8
        for i in range(n):
            x0 = -w / 2 - .15 + (w + .3) * i / n; x1 = x0 + (w + .3) / n; P = []; K = 6
            for k in range(K + 1): t = k / K; yy = -d / 2 - .45 + (d + .6) * t; zz = 1.85 + .72 * t - .16 * math.sin(math.pi * t); P += [(x0, yy, zz), (x1, yy, zz)]
            F = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(K)]; mt = MT[tela] if i % 2 else MT['lona']; s.pol(P, F, mt); s.pol([(x0, -d / 2 - .45, 1.85), (x1, -d / 2 - .45, 1.85), ((x0 + x1) / 2, -d / 2 - .47, 1.6)], [(0, 1, 2)], mt)
        s.cubo(-w / 2, w / 2, -d / 2, -d / 2 + .8, .72, .8, MT['tabla']); s.cubo(-w / 2, w / 2, -d / 2, -d / 2 + .06, .1, .72, MT['tabla'])
        for i in range(4): s.cajon(-w / 2 + w * (i + .5) / 4, -d / 2 + .4, .5, .8, 0, True)
        s.barril(w / 2 + .5, 0); s.saco(-w / 2 - .4, -.2); s.cajon(-w / 2 - .5, .6, .6, 0, .3); s.M = M0
    def pozo(s, x, y):
        s.anillo(.95, 0, .85, MT['piedra'], .42, .28, .08, (x, y)); s.torno([(.8, 0), (.8, .8)], MT['mortero'], 16, (x, y)); s.torno([(.78, .5), (.78, .55)], MT['agua'], 16, (x, y))
        for q in (-1, 1): s.palo((x + q * .95, y, 0), (x + q * .95, y, 2.3), .08, .07, MT['madera'])
        s.palo((x - .95, y, 1.7), (x + .95, y, 1.7), .09, .09, MT['madera']); s.palo((x, y, 1.7), (x, y, 1.05), .015, .015, MT['arpillera']); s.torno([(.12, .85), (.16, 1.1)], MT['tabla'], 9, (x, y))
        for q in (-1, 1): s.faldon((x - 1.25, y + q * .95, 2.15), (x + 1.25, y + q * .95, 2.15), (x - 1.25, y, 2.95), (x + 1.25, y, 2.95), MT['teja2'], .3, .34, base=MT['madera'])
    def carro(s, x, y, rot=0):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); s.cubo(-1.1, 1.1, -.6, .6, .7, .78, MT['tabla'])
        for q in (-1, 1): 
            for k in (0, 1): s.cubo(-1.1, 1.1, q * .6 - .03, q * .6 + .03, .85 + k * .22, 1.02 + k * .22, MT['tabla'])
            C = V3((0, q * .75, .55))
            for i in range(12):
                a = math.pi * i / 6; b = math.pi * (i + 1) / 6; p = lambda t, r=.55: C + V3((math.cos(t) * r, 0, math.sin(t) * r)); s.viga(p(a), p(b), .08, MT['madera'], .1)
                if i % 2 == 0: s.viga(C, p(a), .05, MT['tabla'])
            s.viga((-1.1, q * .4, .74), (-2.7, q * .35, .5), .08, MT['madera'])
        for i in range(5): s.saco(-.8 + i * .4, s.R.uniform(-.25, .25), .78, .28)
        s.M = M0
    def oveja(s, x, y, rot=0, com=True):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); R = s.R; P = []; F = []; n = 10
        for j in range(7):
            t = -1 + 2 * j / 6; r = .33 * math.sqrt(max(.02, 1 - t * t * .95))
            for i in range(n): a = 2 * math.pi * i / n; q = R.uniform(.92, 1.1); P.append((t * .55, r * q * math.cos(a), .68 + r * q * 1.05 * math.sin(a)))
        for j in range(6):
            for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        s.pol(P, F, MT['lana'], True); s.palo((.5, 0, .75), (.86, 0, .42 if com else .85), .14, .08, MT['cara'])
        for a in (-.32, .32):
            for b in (-.14, .14): s.palo((a, b, .42), (a, b, 0), .05, .04, MT['cara'])
        s.M = M0
def b_(p): return p[1]

# ================= HUMANOS
def casa_h(seed, w=7, d=6, alto=True, techo='teja', frente='alero', torreta=False, taller=False):
    s = Ed(seed); R = s.R; z1 = 2.7; X = w / 2; Y = d / 2; s.cubo(-X - .15, X + .15, -Y - .15, Y + .15, -.1, .18, MT['piedra'])
    L = [((-X, -Y, 0), (1, 0, 0), (0, -1, 0), w, 0), ((X, -Y, 0), (0, 1, 0), (1, 0, 0), d, 1), ((X, Y, 0), (-1, 0, 0), (0, 1, 0), w, 2), ((-X, Y, 0), (0, -1, 0), (-1, 0, 0), d, 3)]
    s.cubo(-X + .08, X - .08, -Y + .08, Y - .08, 0, z1, MT['mortero']); pu = w * R.choice([.3, .5, .68])
    for o, U, N, l, k in L:
        H = []
        if k < 2:
            if k == 0: H.append((pu - .62, pu + .62, 0, 2.25))
            for u in ([l * .2, l * .8] if l > 6.5 else [l * .5 if k else (l * .82 if pu < l / 2 else l * .18)]):
                if all(u + .6 < h[0] or u - .6 > h[1] for h in H): H.append((u - .45, u + .45, 1.0, 2.05))
        s.bloques(o, U, N, l, .1, z1, MT['piedra'], .6, .3, .07, H)
        for h in H:
            if h[2] == 0: s.puerta(o, U, N, (h[0] + h[1]) / 2)
            else: s.ventana(o, U, N, (h[0] + h[1]) / 2, h[2], .8, .95, postigo=R.random() < .6)
    e = .35 if alto else 0; z2 = z1 + (2.7 if alto else 0); XX = X + e; YY = Y + e
    if alto:
        s.cubo(-XX + .03, XX - .03, -YY + .03, YY - .03, z1, z2, MT['pared'])
        for i in range(int(w / .7)): x = -X + .35 + i * .7; s.viga((x, -YY - .12, z1 - .08), (x, -Y + .3, z1 - .08), .16, MT['madera'])
        for i in range(int(d / .7)): y = -Y + .35 + i * .7; s.viga((XX + .12, y, z1 - .08), (X - .3, y, z1 - .08), .16, MT['madera'])
        for o, U, N, l, k in L:
            l2 = l + 2 * e; o = V3(o) + V3(N) * e - V3(U) * e; n = 3 if l > 7.4 else 2; H = [(l2 * (i + .5) / n - .45, l2 * (i + .5) / n + .45, z1 + .9, z1 + 2.0) for i in range(n)] if k < 2 else []
            s.entramado(o, U, N, l2, z1, z2, H)
            for h in H: s.ventana(o, U, N, (h[0] + h[1]) / 2, h[2], .85, 1.05, postigo=R.random() < .35)
    rh = (min(w, d) if frente == 'alero' else w) * .62; ov = .55; T = MT[techo]; tw, tl, g = (.34, .46, .055) if techo != 'paja' else (.13, .62, .13)
    if frente == 'alero':       # cumbrera a lo largo de X
        for q in (-1, 1): s.faldon((-XX - ov, q * (YY + ov), z2 - ov * rh / YY * .8), (XX + ov, q * (YY + ov), z2 - ov * rh / YY * .8), (-XX - ov, 0, z2 + rh), (XX + ov, 0, z2 + rh), T, tw, tl, g, .12, MT['madera'])
        G = [((XX, -YY, z2), (0, 1, 0), (1, 0, 0), 2 * YY), ((-XX, YY, z2), (0, -1, 0), (-1, 0, 0), 2 * YY)]; cum = ((-XX - ov, 0), (XX + ov, 0))
    else:
        for q in (-1, 1): s.faldon((q * (XX + ov), -YY - ov, z2 - ov * rh / XX * .8), (q * (XX + ov), YY + ov, z2 - ov * rh / XX * .8), (0, -YY - ov, z2 + rh), (0, YY + ov, z2 + rh), T, tw, tl, g, .12, MT['madera'])
        G = [((-XX, -YY, z2), (1, 0, 0), (0, -1, 0), 2 * XX), ((XX, YY, z2), (-1, 0, 0), (0, 1, 0), 2 * XX)]; cum = ((0, -YY - ov), (0, YY + ov))
    a = V3((*cum[0], z2 + rh + .06)); b = V3((*cum[1], z2 + rh + .06)); n = int((b - a).length / .42)
    for i in range(n): s.viga(a.lerp(b, i / n), a.lerp(b, (i + 1.12) / n), .3, T, .12)
    for i, (o, U, N, l) in enumerate(G):
        o = V3(o); U = V3(U); N = V3(N); s.pol([o, o + U * l, o + U * l / 2 + V3((0, 0, rh))], [(0, 1, 2)], MT['pared']); Z = V3((0, 0, 1))
        for q in (.0, .36): t = l * q / 2; s.viga(o + U * t + Z * (rh * q + .1) + N * .06, o + U * (l - t) + Z * (rh * q + .1) + N * .06, .18, MT['madera'])
        s.viga(o + U * l / 2 + N * .06, o + U * l / 2 + Z * rh * .95 + N * .06, .18, MT['madera'])
        for q in (0, 1): s.viga(o + U * l * q + Z * -.1 + N * (ov - .06), o + U * l / 2 + Z * (rh - .02) + N * (ov - .06), .1, MT['madera'], .24); s.viga(o + U * l * (.18 if q else .82) + N * .06 + Z * .1, o + U * l * (.36 if q else .64) + Z * rh * .36 + N * .06, .15, MT['madera'])
        if i == 0: s.ventana(o, U, N, l / 2, rh * .42, .6, .7)
    if frente == 'alero':
        for q in ([-.25, .25] if w > 7.5 else [R.choice([-.2, .2])]): s.buhardilla(w * q, -YY * .62, z2 + rh * .3)
        s.chimenea(X * R.choice([-.6, .55]), Y * .35, z2, z2 + rh + 1.1)
    else: s.chimenea(X * .5, Y * .3, z2, z2 + rh + .9)
    if torreta:
        s.M = Matrix.Translation((X + .3, -Y - .3, 0)); s.anillo(1.25, 0, z2 + 1.6, MT['piedra'], .5, .3, .06); s.torno([(1.22, 0), (1.22, z2 + 1.6)], MT['mortero'], 20)
        for z in (3.4, 5.6): 
            for a in (-.5, -1.2): N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * 1.27, (-N.y, N.x, 0), N, 0, z, .42, .9, luz=True)
        s.capucha([(1.75, z2 + 1.35), (1.2, z2 + 2.6), (.55, z2 + 4.4), (.05, z2 + 6)], T, .32, .44, base=MT['madera']); s.banderin(0, 0, z2 + 5.9, 1.2, 'hierro', .6); s.M = Matrix()
    if taller:      # cobertizo lateral
        s.M = Matrix.Translation((X + .2, 0, 0)); 
        for y in (-Y + .3, Y - .3): s.palo((2.4, y, 0), (2.4, y, 2.2), .1, .09, MT['madera'])
        s.faldon((2.9, -Y - .2, 2.1), (2.9, Y + .2, 2.1), (0, -Y - .2, 3.3 if alto else 2.65), (0, Y + .2, 3.3 if alto else 2.65), MT['tabla'], .3, 1.2, .05, 0, MT['madera'])
        s.lenia(1.1, .8, 5, 1.8); s.barril(1.8, -Y + .8); s.barril(1.0, -Y + .5); s.M = Matrix()
    for i in range(R.randint(2, 4)): (s.barril if R.random() < .5 else s.saco)(X + .5 + (2.9 if taller else 0) * 0 + R.uniform(0, .5), -Y + .6 + i * .9) if not taller and not torreta else None
    if R.random() < .7: s.lenia(-X * .55 if pu > w / 2 else X * .6, -Y - .55, 3, .9, math.pi / 2)
    return s
def torre_h(seed, r=2.6, h=13):
    s = Ed(seed); s.cubo(-r + .1, r - .1, -r + .1, r - .1, 0, h, MT['mortero']); D = [((-r, -r, 0), (1, 0, 0), (0, -1, 0)), ((r, -r, 0), (0, 1, 0), (1, 0, 0)), ((r, r, 0), (-1, 0, 0), (0, 1, 0)), ((-r, r, 0), (0, -1, 0), (-1, 0, 0))]
    for i, (o, U, N) in enumerate(D):
        s.bloques(o, U, N, 2 * r, 0, 1.2, MT['piedra'], .8, .4, .3); H = [(r - .35, r + .35, z, z + 1.2) for z in ((3.4, 6.6) if h > 11 else (3.2,))] if i < 2 else []
        if i == 0: H.append((r - .7, r + .7, 0, 2.7))
        s.bloques(o, U, N, 2 * r, 0, h, MT['piedra'], .62, .34, .08, H)
        for x in H: s.puerta(o, U, N, r, 1.2, 2.2, True, 0, 3) if x[2] == 0 else s.ventana(o, U, N, r, x[2], .55, 1.0, arco=True, luz=True)
        o = V3(o); U = V3(U); N = V3(N)
        for k in range(7): s.caja(o + U * (2 * r * (k + .5) / 7) + N * .25 + V3((0, 0, h - .3)), U * .14, N * .3, V3((0, 0, .3)), MT['piedra'])
        o2 = o + N * .5 - U * .5; l = 2 * r + 1; s.caja(o2 + U * l / 2 + V3((0, 0, h + .55)) - N * .22, U * l / 2, N * .16, V3((0, 0, .55)), MT['mortero']); s.bloques(o2, U, N, l, h, h + 1.1, MT['piedra'], .5, .28, .06); s.bloques(o2 + U * l - N * .44, -U, -N, l, h, h + 1.1, MT['piedra'], .5, .28, .05)
        n = 5
        for k in range(n): s.caja(o2 + U * (l * (k + .5) / n) - N * .22 + V3((0, 0, h + 1.5 + i % 2 * .015)), U * l / n * .3, N * (.28 + i % 2 * .01), V3((0, 0, .42)), MT['piedra'])
        if i < 2: s.estandarte(o + U * r + N * .06 + V3((0, 0, h - 1)), U, N, 1.55, 3.9)
    s.cubo(-r - .3, r + .3, -r - .3, r + .3, h - .1, h + .05, MT['tabla']); s.banderin(r * .5, r * .5, h, 5, esc=1.4); s.cajon(-1, -.6, .7, h); s.barril(.6, -1.2, z=h); return s
def iglesia_h(seed):
    s = Ed(seed); w, d, h = 9, 16, 6.5; X = w / 2; Y = d / 2; s.cubo(-X + .1, X - .1, -Y + .1, Y - .1, 0, h, MT['mortero']); rh = 6.2
    s.losas(-X - 1, X + 1, -Y - 4, -Y, a=.9); al = lambda u: h + rh * (1 - abs(u - X) / X)
    F = [(X - .9, X + .9, 0, 3.4), (X - 1.2, X + 1.2, 5.2, 7.7)]; s.pol([(-X, -Y + .1, h), (X, -Y + .1, h), (0, -Y + .1, h + rh)], [(0, 1, 2)], MT['mortero']); s.pol([(-X, Y - .1, h), (X, Y - .1, h), (0, Y - .1, h + rh)], [(0, 2, 1)], MT['piedra'])
    s.bloques((-X, -Y, 0), (1, 0, 0), (0, -1, 0), w, 0, h + rh, MT['piedra'], .7, .36, .07, F, al); s.puerta((-X, -Y, 0), (1, 0, 0), (0, -1, 0), X, 1.7, 2.6, True, 0, 4); s.ventana((-X, -Y, 0), (1, 0, 0), (0, -1, 0), X, 5.3, 1.9, 1.4, True, luz=True)
    Hs = [(d * (i + .5) / 5 - .5, d * (i + .5) / 5 + .5, 1.8, 5.2) for i in range(5)]; s.bloques((X, -Y, 0), (0, 1, 0), (1, 0, 0), d, 0, h, MT['piedra'], .7, .36, .07, Hs)
    for a in Hs: s.ventana((X, -Y, 0), (0, 1, 0), (1, 0, 0), (a[0] + a[1]) / 2, 1.9, .85, 2.7, True, luz=True)
    for i in range(6):
        y = -Y + d * i / 5 + (-.0 if i else .3); y = min(y, Y - .3)
        for q, H in ((1.3, 3.2), (.7, 5.4)): s.bloques((X + q, y - .4, 0), (0, 1, 0), (1, 0, 0), .8, 0, H, MT['piedra'], .5, .36, .05); s.cubo(X, X + q, y - .38, y + .38, 0, H, MT['piedra']); s.cubo(X, X + q + .1, y - .45, y + .45, H, H + .15, MT['piedra'])
    for q in (-1, 1): s.faldon((q * (X + .6), -Y - .3, h - .7), (q * (X + .6), Y + .4, h - .7), (0, -Y - .3, h + rh + .2), (0, Y + .4, h + rh + .2), MT['teja'], .36, .5, base=MT['madera'])
    for q in range(38): s.caja((0, -Y - .1 + q * .43, h + rh + .3), (.2, 0, 0), (0, .23, 0), (0, 0, .09), MT['teja'])
    s.M = Matrix.Translation((-X + .2, -Y + 1.6, 0)); r = 2.1; H = 15; s.cubo(-r + .1, r - .1, -r + .1, r - .1, 0, H, MT['mortero'])
    for i, (o, U, N) in enumerate([((-r, -r, 0), (1, 0, 0), (0, -1, 0)), ((r, -r, 0), (0, 1, 0), (1, 0, 0))]):
        A = [(r - .8, r + .8, 11.3, 13.9), (r - .3, r + .3, 6.5, 8)]; s.bloques(o, U, N, 2 * r, 0, H, MT['piedra'], .62, .34, .08, A); s.ventana(o, U, N, r, 11.4, 1.3, 1.9, True, luz=False); s.ventana(o, U, N, r, 6.6, .5, 1.1, True, luz=True)
        for z in (5, 10.4, H - .1): s.caja(V3(o) + V3(U) * r + V3(N) * .12 + V3((0, 0, z)), V3(U) * (r + .3), V3(N) * .2, (0, 0, .14), MT['piedra'])
    e = r + .45; T = (0, 0, H + 8)
    for a, b in (((-e, -e), (e, -e)), ((e, -e), (e, e)), ((e, e), (-e, e)), ((-e, e), (-e, -e))): s.faldon((*a, H), (*b, H), T, T, MT['teja'], .34, .48, comba=.7, base=MT['madera'])
    s.torno([(.05, H + 7.9), (.22, H + 8.2), (.04, H + 8.5), (.03, H + 9.6)], MT['oro'], 10); s.cubo(-.35, .35, -.03, .03, H + 9.1, H + 9.2, MT['oro']); s.M = Matrix(); return s
def molino_h(seed):
    s = Ed(seed); H = 9; rf = lambda z: 2.9 - .1 * z; s.torno([(rf(0) - .05, 0), (rf(H) - .05, H)], MT['mortero'], 28)
    hu = [(-math.pi / 2, .6, 0, 2.4)] + [(a, .45, z, z + 1) for a in (-1.25, -.3) for z in (3.6, 6.2)]
    s.anillo(0, 0, H, MT['pared'] if 0 else MT['piedra'], .55, .3, .07, rf=rf, huecos=hu); s.puerta((0, -rf(1), 0), (1, 0, 0), (0, -1, 0), 0, 1.1, 2.1)
    for a, w, z, _ in hu[1:]: N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * (rf(z + .5) - .02), (-N.y, N.x, 0), N, 0, z, .6, .9, luz=True)
    s.capucha([(rf(H) + .45, H - .1), (1.7, H + 1.2), (.8, H + 2.4), (.03, H + 3.1)], MT['teja'], .32, .42, base=MT['madera'])
    s.palo((0, -1, H + .5), (0, -3.1, H + .25), .16, .14, MT['madera']); s.rueda.append((0, -3.15, H + .25, 4.6)); s.saco(2.9, -1.6); s.saco(3.3, -1.2); s.carro(4.8, -2.5, .5); return s
def granja(seed, raza_teja='paja'):
    s = casa_h(seed, 8, 6, False, raza_teja); return s
def corral(seed, n=7):
    s = Ed(seed); R = s.R; m = 28; r = 4.2; P = [(math.cos(2 * math.pi * i / m) * r, math.sin(2 * math.pi * i / m) * r) for i in range(m + 1)]
    for a, b in zip(P, P[1:]):
        s.palo((*a, 0), (*a, 1.25), .07, .05, MT['madera'])
        for k in range(5): z = .15 + k * .2; s.viga((*a, z), (*b, z + R.uniform(-.03, .03)), .07, MT['tabla'], .15)
    for i in range(n): a = 2 * math.pi * i / n + R.uniform(-.3, .3); q = R.uniform(1, 2.9); s.oveja(math.cos(a) * q, math.sin(a) * q, R.uniform(0, 6.3), R.random() < .6)
    s.cajon(2.6, 1.8, 1, 0, .4); s.torno([(.9, 0), (1.05, .6), (.7, 1.2), (.05, 1.5)], MT['heno'], 14, (-1.8, 2.2)); return s
def trigal(seed, w=11, d=8, segado=.4):
    s = Ed(seed); R = s.R; mt = MT['heno']; y = -d / 2
    s.pol([(-w / 2, -d / 2, .03), (w / 2, -d / 2, .03), (w / 2, d / 2, .03), (-w / 2, d / 2, .03)], [(0, 1, 2, 3)], MT['cuero'])
    while y < d / 2:
        x = -w / 2; corto = y < -d / 2 + d * segado
        while x < w / 2:
            for _ in range(3):
                px, py = x + R.uniform(-.08, .08), y + R.uniform(-.09, .09); h = (R.uniform(.18, .3) if corto else R.uniform(.85, 1.15)); a = R.uniform(0, 3.1); c, z = math.cos(a) * .035, math.sin(a) * .035; q = R.uniform(-.13, .13), R.uniform(-.13, .13)
                s.pol([(px - c, py - z, 0), (px + c, py + z, 0), (px + q[0] + c * 1.9, py + q[1] + z * 1.9, h * .82), (px + q[0] * 1.3, py + q[1] * 1.3, h), (px + q[0] - c * 1.9, py + q[1] - z * 1.9, h * .82)], [(0, 1, 2, 3, 4)], mt)
            x += .17
        y += .2 if not corto else .32
    for i in range(6): x, y = R.uniform(-w / 2 + 1, w / 2 - 1), R.uniform(-d / 2 + .5, -d / 2 + d * segado - .6); s.torno([(.34, 0), (.17, .5), (.36, 1.05), (.03, 1.2)], mt, 11, (x, y), False)
    return s
def mercado(seed, telas=('tela', 'tela2', 'tela')):
    s = Ed(seed)
    for i, t in enumerate(telas): s.puesto((i - 1) * 4.1, s.R.uniform(-.4, .4), 2.7, 1.8, t, s.R.uniform(-.08, .08))
    s.banderin(-6.2, -.8, 0, 4.4); return s
def forja_h(seed):
    s = casa_h(seed, 7, 6, False, 'teja2'); X = 3.5; s.M = Matrix.Translation((X + .3, 0, 0)); s.losas(0, 5, -3.4, 2.6, a=.6); s.murete([(0, -3.4), (2, -3.4)]); s.murete([(3.4, -3.4), (5, -3.4), (5, 2.6), (0, 2.6)])
    s.anillo(.9, 0, 1.5, MT['ladrillo'], .3, .16, .05, (1.4, 1.3)); s.torno([(.87, 0), (.87, 1.5), (.6, 2), (.3, 2.4), (.3, 4.6)], MT['ladrillo'], 16, (1.4, 1.3)); s.humo.append(tuple(s.M @ V3((1.4, 1.3, 4.7)))); s.cubo(1.05, 1.75, .3, .5, .5, 1.1, MT['vidrio'])
    s.barril(3.6, 1.8); s.barril(4.3, 1.5); s.lenia(3.4, -.6, 4, 1.4, .3); s.cubo(2.2, 2.9, -1.4, -1.1, .55, .8, MT['hierro']); s.torno([(.28, 0), (.25, .55)], MT['tabla'], 10, (2.55, -1.25)); s.M = Matrix(); s.banderin(X + 5.3, -3.4, 0, 4); return s
