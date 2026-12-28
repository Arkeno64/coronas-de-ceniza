# Aldric: ciudad de piedra clara, entramado de madera y pizarra azul, con la catedral de cúpula dorada. Mismas claves que saltmar.py.
from saltmar import *
import edificios
edificios.Ed = Es       # las casas del menú, con las herramientas de saltmar.py
from edificios import casa_h, iglesia_h
H_ = math.pi / 2
def materiales_r():
    m = material; T = material_tex; materiales_s(); materiales('humanos')
    MT.update(piedra=T('piedra_a', 'sillar_gemini.webp', 2.4, (1.12, 1.08, 1.0), suciedad=.35, isla=.22), sillar=T('sillar_a', 'sillar_gemini.webp', 3.4, (1.24, 1.2, 1.1), suciedad=.45), mamp=T('mamp_a', 'mamposteria_gemini.webp', 3.2, (1.05, 1.02, .96), suciedad=.45, bump=.9),
        teja_b=m('teja_ma', ['#6e4a30', '#83593a', '#5c3d27', '#96694a'], rug=.85, suciedad=0, variar=.4, bump=.3),
        muelle=T('muelle', 'tablones_gemini.webp', 2.4, (.95, .82, .66), suciedad=0, isla=.25), losa=T('losa_a', 'losas_gemini.webp', 3.2, (1.02, .98, .9), suciedad=0), ladrillo=T('ladr_a', 'mamposteria_gemini.webp', 2.2, (.98, .94, .88), suciedad=.3), realce=m('marco', ['#4a3322', '#5a402b', '#3d2a1b'], esc=9, bump=.3, suciedad=.2),
        tela=m('tela_a', ['#2d5aa6'], bump=.1, suciedad=0, trans=.2), tela2=m('tela_c', ['#c9b27c'], bump=.1, suciedad=0, trans=.2), postigo=m('postigo', ['#3b5f8c', '#466c9c', '#325278'], suciedad=0), vela=m('vela', ['#e8dcc0', '#dccfae'], bump=.2, suciedad=0, trans=.25), casco=m('casco', ['#5a3a22', '#6d482b', '#4a2f1b'], bump=.4, suciedad=0),
        cipres=m('cipres', ['#2c4424', '#38542c', '#243a20', '#476636'], bump=0, suciedad=0, trans=.2, mascara=(0, 1, 0)), parra=m('parra', ['#56752e', '#6b8b38', '#456324', '#86a04a'], bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0)), rosa=m('rosal', ['#c9506a', '#e08a9a', '#b03850'], bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0)), dorado=m('dorado', ['#d9a038', '#e6b04a', '#c88f2c', '#efc062'], rug=.34, metal=.72, bump=.05, suciedad=0, variar=.12))
    MT['teja'] = m('pizarra_a', ['#3a5068', '#46607a', '#31455a', '#526c86'], rug=1, suciedad=0, variar=.35, bump=.3); MT['azul'] = m('plomo_a', ['#2c5080', '#345b8f', '#264570', '#416a9b'], rug=1, suciedad=0, variar=.25, bump=.2)
    MT['gris'] = m('pizarra_g', ['#424c57', '#4e5a66', '#373f49', '#5e6a76'], rug=1, suciedad=0, variar=.35, bump=.3)
    for q in ('teja', 'azul', 'gris'): MT[q].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .12       # con el sol bajo, la pizarra brillosa se veía blanca
    MT['verde'] = MT['azul']; MT['teja2'] = MT['teja_b']; MT['teja_c'] = MT['teja_b']; MT['revoques'] = [T('rev%d' % i, 'revoque.webp', 3.6, c, bump=.5, suciedad=.6, mancha=.2) for i, c in enumerate([(1.25, 1.14, .92), (1.28, 1.2, 1.02), (1.18, 1.04, .8), (1.3, 1.25, 1.14), (1.14, 1.06, .9)])]
    MT['pared'] = MT['revoques'][0]; MT['estandarte'] = material_tela('estandarte_a', AQUI + '/telas/estandarte_humanos.jpg'); MT['bandera_t'] = material_tela('bandera_a', AQUI + '/telas/bandera_humanos.jpg')
def juntar(s, e, x=0, y=0, rot=0, z=0):       # suma otra malla, corrida y girada
    M = s.M @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); n = len(s.v); s.v += [tuple(M @ V3(p)) for p in e.v]; mp = [s.m(m) for m in e.ms]; k = len(s.f)
    s.f += [[n + i for i in f] for f in e.f]; s.mi += [mp[i] for i in e.mi]; s.sm += e.sm
    for i, q in e.uv.items(): s.uv[k + i] = q
    s.humo += [tuple(M @ V3(p)) for p in e.humo]; s.mastil += [tuple(M @ V3(p[:3])) + tuple(p[3:]) for p in e.mastil]; return s
def fuego(s, x, y, z, e=1):      # brasero de piedra con llamas
    s.torno([(.55 * e, z), (.8 * e, z + .35 * e), (.72 * e, z + .5 * e)], MT['hierro'], 12, (x, y)); R = s.R
    for i in range(9): a = R.uniform(0, 6.3); q = R.uniform(0, .45) * e; h = R.uniform(.8, 1.7) * e * (1 - q / e * .8); c = (x + math.cos(a) * q, y + math.sin(a) * q); s.torno([(.05, z + .35 * e), (.22 * e, z + .35 * e + h * .25), (.13 * e, z + .35 * e + h * .6), (.01, z + .35 * e + h)], MT['brasa'], 7, c, tapa=False)
    s.humo.append(tuple(s.M @ V3((x, y, z + 2 * e))))
def penasco(s, x, y, z, r, mat='roca'):      # piedra partida, con caras planas
    R = s.R; v, f = esfera((0, 0, 0), (1, 1, 1), 9, 6); q = [(V3((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1) * .6)).normalized(), R.uniform(.62, .95)) for i in range(9)]; a, b, c = r * R.uniform(.8, 1.3), r * R.uniform(.8, 1.2), r * R.uniform(.7, 1.15); P = []
    for p in v:
        p = V3(p)
        for n, d in q: e = p.dot(n); p = p - n * (e - d) if e > d else p      # cortes planos
        P.append((x + p.x * a, y + p.y * b, z + p.z * c))
    s.pol(P, f, MT[mat])
class Con:      # cambia materiales mientras se arma una casa
    def __init__(c, **k): c.k = k
    def __enter__(c): c.a = {q: MT.get(q) for q in c.k}; MT.update({q: MT[v] if isinstance(v, str) else v for q, v in c.k.items()})
    def __exit__(c, *a): MT.update(c.a)
def casa(seed, w=7.4, d=6, alto=True, techo='teja', frente='alero', rev=0, **k):
    with Con(pared=MT['revoques'][rev % 5], piedra='mamp', teja='gris' if seed % 2 else 'teja'): return casa_h(seed, w, d, alto, techo, frente, **k)
def ele(seed, w=8, d=6.4, w2=7, techo='teja', alto=True, rev=0):       # casa en L: dos cuerpos cruzados
    s = casa(seed, w, d, alto, techo, 'alero', rev); return juntar(s, casa(seed + 50, d, w2, alto, techo, 'frente', rev), w / 2 - d / 2 + .02, -w2 / 2 - d / 2 + 2.4)
def paja(s, x0, x1, y0, y1, z, t='x', p=.85): h = s.tejado(x0, x1, y0, y1, z, t, p, 'paja', .5, .13, .62); return h
def huerta(s, x0, x1, y0, y1):
    s.cerca([(x0, y1), (x0, y0), (x1, y0), (x1, y1)], 1.0); ny = int((y1 - y0 - .8) / .85); nx = int((x1 - x0 - .8) / .8)
    for i in range(ny):
        s.cubo(x0 + .5, x1 - .5, y0 + .45 + i * .85, y0 + .95 + i * .85, 0, .12, MT['cuero'])
        for j in range(nx): s.mata((x0 + .8 + j * .8, y0 + .7 + i * .85, .26), .32, ('parra', 'verdura', 'parra')[i % 3], 34)
def cruz(s, x, y, z, e=1): s.torno([(.05 * e, z - .2), (.24 * e, z + .1 * e), (.05 * e, z + .4 * e)], MT['oro'], 10, (x, y)); s.cubo(x - .05 * e, x + .05 * e, y - .05 * e, y + .05 * e, z, z + 1.9 * e, MT['oro']); s.viga((x - .42 * e, y, z + 1.3 * e), (x + .42 * e, y, z + 1.3 * e), .1 * e, MT['oro'])
def chapitel(s, x, y, r, z, h, mat='azul', b=.45):       # aguja de cuatro aguas
    e = r + b; T = (x, y, z + h)
    for a, c in (((-e, -e), (e, -e)), ((e, -e), (e, e)), ((e, e), (-e, e)), ((-e, e), (-e, -e))): s.faldon((x + a[0], y + a[1], z), (x + c[0], y + c[1], z), T, T, MT[mat], .34, .5, comba=.5, base=MT['madera'])
def torre_red(s, x, y, r, z0, h, mat='sillar', n=12, tope=True, band=None):       # torre redonda con almenas
    s.torno([(r + .55, z0), (r + .02, z0 + 2.2)], MT['mamp'], 32, (x, y)); s.torno([(r - .05, z0), (r - .05, z0 + h)], MT['mortero'], 32, (x, y)); s.anillo(r, z0, z0 + h, MT[mat], 1.0, .52, .07, (x, y))
    for i in range(int(r * 7)): a = 2 * math.pi * i / int(r * 7); d = V3((math.cos(a), math.sin(a), 0)); s.caja(V3((x, y, 0)) + d * (r + .2) + Z_ * (z0 + h - .35), V3((-d.y, d.x, 0)) * .15, d * .28, Z_ * .32, MT['piedra'])
    if not tope: return
    s.torno([(r + .42, z0 + h), (r + .42, z0 + h + .75), (r + .02, z0 + h + .75), (r + .02, z0 + h)], MT[mat], 32, (x, y), False, False); s.torno([(r + .1, z0 + h), (r + .1, z0 + h + .06)], MT['losa'], 32, (x, y))
    for i in range(n): a = 2 * math.pi * (i + .5) / n; d = V3((math.cos(a), math.sin(a), 0)); u = math.pi * r / n * .62; s.caja(V3((x, y, 0)) + d * (r + .22) + Z_ * (z0 + h + 1.25), V3((-d.y, d.x, 0)) * u, d * .21, Z_ * .5, MT[mat]); s.caja(V3((x, y, 0)) + d * (r + .22) + Z_ * (z0 + h + 1.8), V3((-d.y, d.x, 0)) * (u + .06), d * .27, Z_ * .06, MT['piedra'])
    if band: bandera_s(s, x, y, z0 + h, band, band * .72)
def cuerpo_p(s, x0, x1, y0, y1, H, pisos=2, eje='x', p=.95, mat='sillar', puerta=(0, 1), dorm=0, paso=2.6, T='teja', arco=True):      # edificio de piedra con techo de pizarra
    s.tj = T; s.cubo(x0, x1, y0, y1, 0, H, MT[mat]); s.esquinas(x0, x1, y0, y1, 0, H); s.cubo(x0 - .1, x1 + .1, y0 - .1, y1 + .1, -.2, .8, MT['mamp']); hp = H / pisos
    for f in range(1, pisos): s.cubo(x0 - .1, x1 + .1, y0 - .1, y1 + .1, hp * f - .1, hp * f + .08, MT['piedra'])
    s.cubo(x0 - .2, x1 + .2, y0 - .2, y1 + .2, H - .22, H - .02, MT['piedra']); R = s.R
    for k, (o, U, N, l) in enumerate(s.caras(x0, x1, y0, y1)[:2]):
        n = max(1, int(l / paso))
        for f in range(pisos):
            for i in range(n):
                u = l * (i + .5) / n
                if f == 0 and puerta and puerta[0] == k and puerta[1] % n == i: s.puerta(o, U, N, u, 1.4, 2.4, True, 0, 3); continue
                s.ventana(o, U, N, u, hp * f + .95, .85, min(1.5, hp * .45), arco, luz=R.random() < .35)
    h = s.tejado(x0, x1, y0, y1, H, eje, p, T); s.hastial(x0, x1, y0, y1, H, eje, h, MT[mat])
    for i in range(dorm):
        t = (i + .5) / dorm
        if eje == 'x': s.buhardilla(x0 + (x1 - x0) * t, y0 + .5, H + .35, 1.3, 1.15, 1.9)
    return h

def colegio(seed, w=17, d=6.5, l2=9, H=6.6, claustro=True):       # patio de piedra en L
    s = Es(seed); cuerpo_p(s, -w / 2, w / 2, 0, d, H, 2, 'x', .9, dorm=0 if claustro else 4, puerta=None if claustro else (0, 2)); cuerpo_p(s, w / 2 - d, w / 2, -l2, .2, H, 2, 'y', .9, puerta=None)
    if claustro:       # galería de arcos hacia el patio
        n = 4; x0 = -w / 2; L = w - d
        for i in range(n): u = x0 + L * (i + .5) / n; s.ventana((x0, 0, 0), X_, -Y_, u - x0, .1, L / n * .62, 1.9, True, luz=False)
        for i in range(3): s.ventana((w / 2 - d, 0, 0), -Y_, -X_, l2 * (i + .5) / 3, .1, 1.9, 1.9, True, luz=False)
    s.losas(-w / 2, w / 2 - d, -l2, 0, MT['losa'], 1.1); s.murete([(-w / 2, 0), (-w / 2, -l2), (-w / 2 + 3.4, -l2)], 1.2, .5, MT['mamp']); s.murete([(-w / 2 + 6.6, -l2), (w / 2 - d, -l2)], 1.2, .5, MT['mamp'])
    for q in (3.4, 6.6): s.cubo(-w / 2 + q - .35, -w / 2 + q + .35, -l2 - .35, -l2 + .35, 0, 2.1, MT['piedra'])
    s.chimenea(-w / 2 + 1.2, d * .6, H, H + 4.4); s.chimenea(w / 2 - 1.4, d * .6, H, H + 4.4); return s
def castillete(seed, a=8, madera=False):       # patio cerrado con torres
    s = Es(seed); h = 6.2; g = 2
    for x0, x1, y0, y1 in ((-a, a, -a, -a + g), (-a, a, a - g, a), (-a, -a + g, -a + g, a - g), (a - g, a, -a + g, a - g)): s.cubo(x0, x1, y0, y1, 0, h, MT['sillar'])
    for o, U, N, l in s.caras(-a, a, -a, a): s.bloques(o, U, N, l, 0, h, MT['sillar'], 1.1, .52, .07); n = int(l / 1.7); [s.caja(o + U * l * (i + .5) / n - N * .25 + Z_ * (h + .75), U * .48, N * .24, Z_ * .5, MT['sillar']) for i in range(n)]; s.caja(o + U * l / 2 - N * .25 + Z_ * (h + .12), U * l / 2, N * .28, Z_ * .2, MT['sillar'])
    s.losas(-a + g, a - g, -a + g, a - g, MT['losa'], 1.1, .1)
    for x, y in ((-a, -a), (a, -a), (-a, a), (a, a)): s.cubo(x - 2.1, x + 2.1, y - 2.1, y + 2.1, 0, h + 2.4, MT['mortero']); [s.bloques(o, U, N, l, 0, h + 2.4, MT['sillar'], 1, .52, .07) for o, U, N, l in s.caras(x - 2.1, x + 2.1, y - 2.1, y + 2.1)]; almenas(s, x - 2.1, x + 2.1, y - 2.1, y + 2.1, h + 2.4)
    s.puerta((0, -a - .04, 0), X_, -Y_, 0, 2.8, 3.4, True, 0, 1)
    if madera:       # torreón con cuerpo de madera
        r = 3.4; s.cubo(-r, r, -r, r, 0, 9.5, MT['sillar']); q = r + .5; s.cubo(-q, q, -q, q, 9.5, 12.6, MT['tabla'])
        for o, U, N, l in s.caras(-q, q, -q, q): s.entramado(o, U, N, l, 9.5, 12.6, [(l / 2 - .5, l / 2 + .5, 10.4, 11.6)]); s.ventana(o, U, N, l / 2, 10.5, .8, 1, luz=True); [s.caja(o + U * l * (i + .5) / 5 - N * .1 + Z_ * 13.1, U * .42, N * .12, Z_ * .5, MT['tabla']) for i in range(5)]
        bandera_s(s, 0, 0, 12.6, 5.5, 4)
    else:
        for x0, x1 in ((-a + g, -a + g + 3.4),): s.cubo(x0, x1, -a + g + 2.4, a - g, 0, 3, MT['revoques'][0]); s.tejado(x0, x1, -a + g + 2.4, a - g, 3, 'y', .8)
        s.cubo(-a + g + 3.8, a - g, a - g - 4.2, a - g, 0, 4.6, MT['revoques'][1]); s.tejado(-a + g + 3.8, a - g, a - g - 4.2, a - g, 4.6, 'x', .9)      # cuadra y dormitorio contra el fondo
        for q in (0, 2.2): s.palo((1.2 + q, -3.2, 0), (1.2 + q, -3.2, 1.8), .07, .06, MT['madera']); s.viga((.6 + q, -3.2, 1.35), (1.8 + q, -3.2, 1.35), .1, MT['madera']); s.torno([(.28, .75), (.34, 1.1), (.26, 1.6)], MT['paja'], 10, (1.2 + q, -3.2))      # muñecos de práctica
        s.cajon(2, 2, .9); s.cajon(3, 2.2, .9); s.barril(1.2, 3); bandera_s(s, a, a, h + 2.4, 5, 3.8)
    for q in (-1, 1): s.estandarte((q * 3.6, -a - .1, h - .3), X_, -Y_, 1.5, 4.3)
    s.estandarte((a + .1, 0, h - .3), Y_, X_, 1.5, 4.3); return s

def pieza(k, v):
    sd = 10 + v
    if k == 'casa': return casa(sd, (7.4, 8, 7)[v], 6, True, 'teja', ('alero', 'frente', 'alero')[v], v)
    if k == 'casa2':
        s = casa(sd + 20, (6.8, 7.2, 8.2)[v], 6, True, 'teja', ('frente', 'alero', 'alero')[v], v + 1)
        if v: s.toldo((-3.6, -3, 0), X_, -Y_, 3.4, 2.6, 2.6, 1.3, 'tela'); [s.barril(1.2 + i * .75, -3.9) for i in range(3)]
        return s
    if k == 'casataller': return casa(sd + 40, 6.8, 6, True, 'teja' if v else 'teja2', 'alero', v + 2, taller=True)
    if k == 'colonos': return casa(sd + 60, 8.4, 6.4, False, 'teja', 'alero', v + 1)
    if k == 'esquina': return ele(sd + 70, 8.4, 6.2, 7.2, 'teja', True, v)
    if k == 'comercio': s = casa(sd + 80, 8, 6, v == 0, 'teja', 'alero', v + 2); s.toldo((-4, -3, 0), X_, -Y_, 5.8, 2.6, 3.4, 1.5, 'tela'); s.toldo((-4, -3, 0), X_, -Y_, 1.9, 2.6, 2.6, 1.4, 'tela2'); [s.cajon(-2.9 + i * .78, -3.9, .62, 0, 0, True) for i in range(6)]; [s.barril(4.7, -2 + i * .8) for i in range(3)]; return s
    if k == 'dospisos': s = ele(sd + 90, 9, 6.6, 6.4, 'teja', True, v + 3); s.mata((-4.4, -3.4, 2.4), .9, 'parra', 520, (.9, .3, 1.9)); return s
    if k == 'albergue': return colegio(sd, 18, 6.5, 8, 6.4, False)
    if k == 'mansion': s = colegio(sd + 5, 15, 6.4, 7, 6.6, True); s.ciprescito(-9.5, 2, 6); s.mata((-2, -4, .5), .8, 'parra', 240); return s
    if k == 'casagremio': s = casa(sd + 100, 8.4, 6.6, True, 'teja', 'alero', 3); s.estandarte((0.4, -3.75, 5), X_, -Y_, 1.1, 2.6); s.M = Matrix.Translation((5.9, -1, 0)); [s.palo((x, y, 0), (x, y, 2.5), .11, .1, MT['madera']) for x in (-1.2, 1.8) for y in (-2, 2)]; s.tejado(-1.4, 2, -2.2, 2.2, 2.5, '4', .7, 'teja'); s.M = Matrix(); return s
    if k in ('choza', 'choza2'): s = casa(sd + 110, 6.6, 5.4, False, 'paja', 'alero', 2); return s
    if k == 'huerto': s = casa(sd + 120, 6.8, 5.4, False, 'teja' if v else 'paja', 'alero', 1); huerta(s, -3.6, 2.6, -7.6, -3.6); return s
    if k == 'ribera': return casa(sd + 130, 7, 6, False, 'teja', 'alero', 1)
    if k == 'granja': s = casa(sd + 140, 9.4, 6.4, False, 'paja', 'alero', 0); huerta(s, -4.6, 3.6, -8.6, -4.2); s.lenia(5.8, 1, 6, 2.2); s.carro(7, -5, .4); return s
    if k == 'quinta':
        s = casa(sd + 150, 9, 6.4, True, 'teja', 'alero', 3); juntar(s, casa(sd + 151, 7, 5, False, 'teja', 'alero', 3), 9.4, -4, -H_); s.murete([(-4.5, -3), (-6, -3), (-6, -10), (0, -10)], 1.2, .5, MT['mamp']); s.murete([(4, -10), (11.6, -10), (11.6, -8)], 1.2, .5, MT['mamp']); s.pozo(2.4, -6.4)
        s.palo((-4, -7, 0), (-4, -7, 2.4), .16, .1, MT['corteza']); s.mata((-4, -7, 3.5), 1.7, 'hoja', 900); return s
    if k in ('granero', 'almacen'):
        s = Es(sd); w, d, H = (15, 8, 5.4) if k == 'almacen' else (11.5, 7, 5); T = 'teja' if k == 'almacen' else 'teja_b'; s.cubo(-w / 2, w / 2, -d / 2, d / 2, 0, 2.4, MT['mamp']); s.cubo(-w / 2 + .05, w / 2 - .05, -d / 2 + .05, d / 2 - .05, 2.4, H, MT['revoques'][2])
        for i, (o, U, N, l) in enumerate(s.caras(-w / 2, w / 2, -d / 2, d / 2)): s.bloques(o, U, N, l, 0, 2.4, MT['mamp'], .8, .4, .07, [(l / 2 - 1.6, l / 2 + 1.6, 0, 3)] if i < 2 else []); s.entramado(o, U, N, l, 2.4, H, [(l / 2 - 1.6, l / 2 + 1.6, 0, 3.2)] if i < 2 else []); s.puerta(o, U, N, l / 2, 2.8, 2.9, False, 0, 1) if i < 2 else None
        h = s.tejado(-w / 2, w / 2, -d / 2, d / 2, H, 'x', .95, T, .5); s.hastial(-w / 2, w / 2, -d / 2, d / 2, H, 'x', h, MT['revoques'][2]); o, U, N, l = s.caras(-w / 2, w / 2, -d / 2, d / 2)[1]; s.viga(o + U * l / 2 + N * .06 + Z_ * H, o + U * l / 2 + N * .06 + Z_ * (h - .3), .2, MT['madera']); s.ventana(o, U, N, l / 2, H + .8, 1.1, 1.2, luz=False); [s.buhardilla(x, -d / 2 + .6, H + .5, 1.4, 1.2, 2) for x in ((-w / 4, w / 4) if k == 'almacen' else (0,))]
        for i in range(9): (s.barril if i % 3 else s.cajon)(w / 2 + .8 + (i // 3) * .75, -d / 2 + .9 + (i % 3) * .85)
        for i in range(5): s.saco(-w / 2 + .6 + i * .6, -d / 2 - .8)
        s.carro(1.5, -d / 2 - 3.4, .2); return s
    if k == 'establo':
        s = Es(sd); w, d, H = 15, 6, 3.2; s.cubo(-w / 2, w / 2, d / 2 - 2.6, d / 2, 0, H, MT['revoques'][0]); s.cubo(-w / 2, -w / 2 + .5, -d / 2, d / 2, 0, H, MT['mamp']); s.cubo(w / 2 - .5, w / 2, -d / 2, d / 2, 0, H, MT['mamp']); h = paja(s, -w / 2, w / 2, -d / 2, d / 2, H); s.hastial(-w / 2, w / 2, -d / 2, d / 2, H, 'x', h, MT['revoques'][0])
        for i in range(7): x = -w / 2 + .3 + (w - .6) * i / 6; s.viga((x, -d / 2 + .1, 0), (x, -d / 2 + .1, H), .24, MT['madera']); s.cubo(x - .06, x + .06, -d / 2 + .3, .3, 0, 1.3, MT['tabla']) if 0 < i < 6 else None
        o, U, N, l = s.caras(-w / 2, w / 2, -d / 2, d / 2)[1]; s.entramado(o, U, N, l, 0, H, []); s.cerca([(-w / 2, -d / 2), (-w / 2, -d / 2 - 6), (w / 2, -d / 2 - 6), (w / 2, -d / 2)], 1.3); [s.torno([(.75, 0), (.8, .5), (.55, 1.0), (.05, 1.3)], MT['heno'], 12, (-5 + i * 1.9, -d / 2 - 1.2 - (i % 2))) for i in range(4)]; return s
    if k == 'cuartel': return castillete(sd, 8)
    if k == 'fortin': return castillete(sd, 9, True)
    if k == 'taller':
        s = Es(sd); cuerpo_p(s, -7, 1, -3.5, 3.5, 4, 1, 'x', .95, 'mamp', (0, 1), 1); s.chimenea(-7.3, .6, 0, 9.5, .8, MT['mamp']); s.losas(1, 9, -4.6, 3.5, MT['losa'], 1)
        for x in (1.3, 5, 8.6): [s.viga((x, y, 0), (x, y, 3.4 if y < 0 else 4), .24, MT['madera']) for y in (-3.2, 3.2)]; s.viga((x, -3.6, 3.3), (x, 3.6, 4.1), .2, MT['madera'])
        for i in range(8): y = -3.3 + i * .94; s.viga((1, y, 3.4 + i * .1), (9, y, 3.4 + i * .1), .16, MT['tabla'])
        s.tejado(5.2, 8.8, -3.4, 3.4, 3.9, 'y', .5, 'teja'); s.cubo(2.2, 4.6, -1, 0, .8, .95, MT['tabla']); [s.caja((3 + (i % 3) * 1.2, -5.6 - (i // 3) * .9, .35), (.5, 0, 0), (0, .36, 0), (0, 0, .35), MT['sillar']) for i in range(6)]; s.lenia(7.4, -1, 5, 2); return s
    if k == 'gremio':
        s = Es(sd); s.losas(-8, 8, -7.5, 5, MT['losa'], 1.1); s.cubo(-6.5, 6.5, -4, 4.4, 0, 9, MT['revoques'][3]); s.esquinas(-6.5, 6.5, -4, 4.4, 0, 9)
        for f in range(3): s.cubo(-6.65, 6.65, -4.15, 4.55, f * 3 + 2.85, f * 3 + 3.05, MT['piedra'])
        for ki, (o, U, N, l) in enumerate(s.caras(-6.5, 6.5, -4, 4.4)[:2]):
            for f in range(3):
                for i in range(5 if ki == 0 else 3): n = 5 if ki == 0 else 3; s.puerta(o, U, N, l / 2, 1.8, 2.5, True, 0, 3) if (ki == 0 and f == 0 and i == 2) else s.ventana(o, U, N, l * (i + .5) / n, f * 3 + .8, 1, 1.4, True, luz=s.R.random() < .4)
        s.tejado(-6.5, 6.5, -4, 4.4, 9, '4', .9, 'teja'); s.cubo(-2, 2, -4.3, -1, 9, 11, MT['revoques'][3]); h = s.tejado(-2, 2, -4.3, 0, 11, 'y', 1, 'teja', .25); s.hastial(-2, 2, -4.3, 0, 11, 'y', h, MT['piedra']); s.ventana((-2, -4.3, 0), X_, -Y_, 2, 9.3, 1.1, 1.3, True, luz=True); [s.estandarte((q * 3.9, -4.2, 8.4), X_, -Y_, 1.2, 3.6) for q in (-1, 1)]; cruz(s, 0, -2, h - .1, .6); return s
    if k == 'posada': s = ele(sd + 160, 11, 7, 7, 'teja', True, 2); s.toldo((-5.5, -3.5, 0), X_, -Y_, 2.6, 2.7, 4, 1.7, 'tela'); [(s.cubo(-4.6 + i * 2.6, -3 + i * 2.6, -7.6, -6.9, .7, .8, MT['tabla']), s.cubo(-4.6 + i * 2.6, -3 + i * 2.6, -8.3, -8, .4, .48, MT['tabla']), s.cubo(-4.6 + i * 2.6, -3 + i * 2.6, -6.5, -6.2, .4, .48, MT['tabla'])) for i in range(2)]; [s.barril(-5 + i * .75, -4) for i in range(3)]; return s
    if k == 'capilla': s = templo(3, 7, 10, 5, 3.2); return s
    if k == 'templo': return iglesia(6)
    if k == 'academia': return colegio(sd, 20, 7, 10, 7, True)
    if k == 'torre':
        s = Es(12); torre_red(s, 0, 0, 2.7, 0, 15, 'sillar', 10, True, 5)
        for z in (5, 9.4): [s.ventana(V3((math.cos(a), math.sin(a), 0)) * 2.72, (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, z, .5, 1.3, True, luz=z > 6) for a in (-1.7, -.2)]
        s.puerta((0, -2.85, 0), X_, -Y_, 0, 1.2, 2.2, True, 0, 1); [s.cubo(2.5 + 0, 3.6, -2.4 + i * .36, -2.04 + i * .36, 0, .32 * (i + 1), MT['tabla']) for i in range(12)]; return s
    if k == 'espias': s = casa(77, 6.2, 5.8, True, 'teja', 'frente', 4, torreta=True); return s
    if k == 'mercado':
        s = Es(sd); s.losas(-8, 8, -5.5, 5.5, MT['losa'], 1.2)
        for i in range(4): s.puesto(-5.7 + i * 3.9, 2.6, 2.7, 1.8, 'tela' if i % 2 else 'tela2'); s.puesto(-5.7 + i * 3.9, -2.8, 2.7, 1.8, 'tela2' if i % 3 == 0 else 'tela')
        s.carro(9.6, 0, 1.4); return s
    if k == 'plaza':
        s = Es(sd); s.losas(-7, 7, -6, 6, MT['losa'], 1.1); s.torno([(3, 0), (3, .7), (2.7, .7), (2.7, .45)], MT['piedra'], 24, tapa=False); s.torno([(2.75, .4), (2.75, .5)], MT['agua'], 24); s.torno([(.6, 0), (.4, .8), (.35, 1.9), (1.5, 2.2), (1.55, 2.35), (.3, 2.4), (.22, 3.2), (.8, 3.5), (.8, 3.6), (.15, 3.7), (.02, 4.3)], MT['piedra'], 16)
        for a, b, r in ((-5, -4.4, 0), (5, -4.4, 0), (5, 4.4, 0), (-5, 4.4, 0)): s.cubo(a - .9, a + .9, b - .25, b + .25, .4, .5, MT['tabla']); [s.cubo(a + q - .08, a + q + .08, b - .2, b + .2, 0, .4, MT['piedra']) for q in (-.7, .7)]
        return s
    if k == 'puerto': s = pieza('almacen', 1); s.palo((-9.5, -5, 0), (-9.5, -5, 7), .24, .2, MT['madera']); s.viga((-9.5, -5, 4.4), (-9.5, -10, 8), .28, MT['madera']); return s
    if k == 'astillero':
        s = Es(15); w, d = 17, 8
        for i in range(6): [s.viga((-w / 2 + w * i / 5, y, 0), (-w / 2 + w * i / 5, y, 6), .3, MT['madera']) for y in (0, d)]
        s.tejado(-w / 2, w / 2, 0, d, 6, 'x', .8, 'teja'); s.cubo(-w / 2, w / 2, d - .2, d + .1, 0, 5.8, MT['tabla']); s.bote(0, -5, 0, 13, .9, False)
        for x in (-4.5, -1.5, 1.5, 4.5): [s.palo((x, -5 + q * 2.6, 0), (x, -5 + q * .9, 1.5), .1, .1, MT['madera']) for q in (-1, 1)]
        s.lenia(-7.5, -5, 4, 1.9); s.lenia(7.8, -4.6, 4, 1.9); [s.barril(-6 + i * .8, 2) for i in range(4)]; return s
    if k == 'molino':
        s = Es(1); s.anillo(0, 0, 8.8, MT['mamp'], .7, .36, .07, rf=lambda z: 3.1 - .07 * z); s.torno([(3.05, 0), (2.4, 8.8)], MT['mortero'], 28); s.capucha([(3, 8.7), (1.8, 10.4), (.9, 12), (.05, 13.4)], MT['teja'], .3, .42, base=MT['madera']); s.puerta((0, -3.05, 0), X_, -Y_, 0, 1.1, 2.1, True, 0, 1); s.palo((0, 0, 8.4), (0, -3.4, 8.4), .2, .15, MT['madera'])
        for a, z in ((-1.1, 3.6), (-.3, 5.8)): N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * (3.08 - .07 * z), (-N.y, N.x, 0), N, 0, z, .6, .9, luz=True)
        return s
    if k == 'villa': return (ayuntamiento, lambda: iglesia(4), torreon, lonja, solar, rotonda, audiencia, estatua)[v]()
    return casa(sd)
def templo(seed, w=7, d=11, H=5, t=0, p=1.15):       # capilla de una nave con espadaña o torre
    s = Es(seed); s.cubo(-w / 2, w / 2, -d / 2, d / 2, 0, H, MT['mamp']); [s.bloques(o, U, N, l, 0, H, MT['sillar'], .8, .42, .06) for o, U, N, l in s.caras(-w / 2, w / 2, -d / 2, d / 2)[:2]]; h = s.tejado(-w / 2, w / 2, -d / 2, d / 2, H, 'y', p, 'teja', .35); s.hastial(-w / 2, w / 2, -d / 2, d / 2, H, 'y', h, MT['sillar'])
    n = int(d / 2.6); o, U, N, l = s.caras(-w / 2, w / 2, -d / 2, d / 2)[1]
    for i in range(n): s.ventana(o, U, N, l * (i + .5) / n, 1.4, .9, 2, True, luz=True)
    for i in range(n + 1): u = min(max(l * i / n, .35), l - .35); s.caja(o + U * u + N * .45 + Z_ * H * .4, U * .32, N * .5, Z_ * H * .4, MT['piedra'])
    s.puerta((-w / 2, -d / 2, 0), X_, -Y_, w / 2, 1.6, 2.6, True, 0, 3); s.torno([(.9, 0), (.9, .1)], MT['vidrio'], 20, (0, 0)) if 0 else None; rosa(s, (0, -d / 2 - .05, H + .6), X_, -Y_, .8); cruz(s, 0, -d / 2 + .1, h, .6)
    r = 1.1; s.cubo(-r, r, -d / 2 - .1, -d / 2 + 1.7, h - 1.6, h + 1.8, MT['sillar']); s.ventana((0, -d / 2 - .1, 0), X_, -Y_, 0, h - .1, .9, 1, True, luz=False); chapitel(s, 0, -d / 2 + .8, r, h + 1.8, 3.4, 'teja', .3); cruz(s, 0, -d / 2 + .8, h + 5.2, .6); s.ciprescito(-w / 2 - 1.6, -d / 2 + 1, 5.5); s.ciprescito(-w / 2 - 1.6, d / 2 - 1, 5); return s
def rosa(s, c, U, N, r):       # rosetón
    c = V3(c); U = V3(U); N = V3(N); n = 20; p = lambda a, q, e=.05: c + (U * math.cos(a) + Z_ * math.sin(a)) * q + N * e
    s.pol([p(2 * math.pi * i / n, r) for i in range(n)], [tuple(range(n))], MT['vidrio'])
    for i in range(n): s.viga(p(2 * math.pi * i / n, r * 1.08, .1), p(2 * math.pi * (i + 1.05) / n, r * 1.08, .1), .3 * max(.5, r * .4), MT['piedra'], r * .22)
    for i in range(8): s.viga(p(math.pi * i / 4, r * .25, .12), p(math.pi * i / 4, r, .12), .08 + r * .03, MT['piedra'])
    for q in (.28, .64): [s.viga(p(2 * math.pi * i / 16, r * q, .12), p(2 * math.pi * (i + 1.05) / 16, r * q, .12), .08 + r * .03, MT['piedra']) for i in range(16)]
def iglesia(seed):       # parroquia grande con torre
    with Con(piedra='sillar', teja='teja'): s = iglesia_h(seed)
    return s
# ---------- centros de las ciudades que no son capital (los ocho del mapa)
def ayuntamiento():
    s = Es(14); s.losas(-13, 13, -11, 10, MT['losa'], 1.3, .08); juntar(s, casa(210, 13, 9, True, 'teja', 'alero', 1), -4, 1); juntar(s, casa(215, 9, 11, True, 'teja', 'frente', 1), 7, 1.5); r = 2.5; s.M = Matrix.Translation((1.6, -3.6, 0)); H = 13; s.cubo(-r, r, -r, r, 0, H, MT['mortero'])
    for o, U, N, l in s.caras(-r, r, -r, r): s.bloques(o, U, N, l, 0, H, MT['sillar'], .8, .42, .07); s.caja(o + U * l / 2 + N * .1 + Z_ * H, U * (l / 2 + .3), N * .2, Z_ * .16, MT['piedra'])
    for o, U, N, l in s.caras(-r, r, -r, r)[:2]:
        c = o + U * r + N * .12 + Z_ * 10.6; W = Z_; n = 24; s.pol([c + (U * math.cos(2 * math.pi * i / n) + W * math.sin(2 * math.pi * i / n)) * 1.25 for i in range(n)], [tuple(range(n))], MT['esfera']); [s.viga(c + (U * math.cos(2 * math.pi * i / n) + W * math.sin(2 * math.pi * i / n)) * 1.32, c + (U * math.cos(2 * math.pi * (i + 1.05) / n) + W * math.sin(2 * math.pi * (i + 1.05) / n)) * 1.32, .2, MT['oro']) for i in range(n)]; s.viga(c + N * .06, c + N * .06 + W * .9, .1, MT['hierro']); s.viga(c + N * .06, c + N * .06 + U * .6 + W * .3, .1, MT['hierro']); s.ventana(o, U, N, r, 6, .9, 1.6, True, luz=True)
    s.puerta((-r, -r - .05, 0), X_, -Y_, r, 1.8, 2.8, True, 0, 4); s.cubo(-1.9, 1.9, -1.9, 1.9, H, H + .3, MT['piedra']); [s.viga((a * 1.6, b * 1.6, H), (a * 1.6, b * 1.6, H + 3), .34, MT['piedra']) for a in (-1, 1) for b in (-1, 1)]; s.torno([(.2, H + 2.4), (.7, H + 1.2), (.8, H + 1)], MT['oro'], 14); s.cubo(-1.9, 1.9, -1.9, 1.9, H + 3, H + 3.3, MT['piedra']); chapitel(s, 0, 0, 1.9, H + 3.3, 5.6, 'teja'); s.torno([(.05, H + 8.8), (.25, H + 9.1), (.04, H + 9.4), (.02, H + 10.6)], MT['oro'], 9); s.M = Matrix(); return s
def torreon():
    s = Es(16); r = 6; H = 19; s.losas(-9, 9, -9, 9, MT['losa'], 1.4, .06); s.cubo(-r, r, -r, r, 0, H, MT['mortero']); 
    for o, U, N, l in s.caras(-r, r, -r, r): s.bloques(o, U, N, l, 0, H, MT['sillar'], 1.1, .52, .08); [s.caja(o + U * u + N * .5 + Z_ * 5.5, U * .9, N * .55, Z_ * 5.5, MT['sillar']) for u in (.9, l - .9)]
    for o, U, N, l in s.caras(-r, r, -r, r)[:2]: [s.ventana(o, U, N, l * q, z, .7, 1.8, True, luz=True) for q in (.32, .68) for z in (7, 12.5)]
    q = r + .7; s.cubo(-q, q, -q, q, H, H + .5, MT['piedra']); almenas(s, -q, q, -q, q, H + .4); s.puerta((0, -r - .05, 0), X_, -Y_, 0, 2.4, 3.2, True, 0, 4); s.estandarte((r + .1, 0, H - 1.5), Y_, X_, 2.2, 6.6); s.estandarte((0, -r - .1, H - 1.5), X_, -Y_, 2.2, 6.6); bandera_s(s, 0, 0, H + .5, 8, 6); return s
def lonja():
    s = Es(17); X, Y = 10, 7; s.losas(-12, 12, -9, 9, MT['losa'], 1.3, .06); z = 5; s.cubo(-X + 1.2, X - 1.2, -Y + 1.2, Y - 1.2, 0, z, MT['oscuro'])
    for o, U, N, l in s.caras(-X, X, -Y, Y):
        n = 5 if l > 15 else 3
        for i in range(n + 1): u = min(max(l * i / n, .6), l - .6); s.caja(o + U * u - N * .6 + Z_ * z / 2, U * .6, N * .6, Z_ * z / 2, MT['sillar']); s.caja(o + U * u - N * .6 + Z_ * (z - 1.6), U * .72, N * .7, Z_ * .12, MT['piedra'])
        for i in range(n):
            a0, a1 = l * i / n + .6, l * (i + 1) / n - .6; m = (a0 + a1) / 2; w = (a1 - a0) / 2; K = 10
            for j in range(K): t, v = math.pi * j / K, math.pi * (j + 1) / K; f = lambda t: (m - math.cos(t) * w, z - 1.5 + math.sin(t) * 1.3); (ua, za), (ub, zb) = f(t), f(v); s.pol([o + U * ua + Z_ * za, o + U * ub + Z_ * zb, o + U * ub + Z_ * z, o + U * ua + Z_ * z], [(0, 1, 2, 3)], MT['sillar'])
    X += .3; Y += .3; z2 = z + 3.6; s.cubo(-X, X, -Y, Y, z, z2, MT['revoques'][1])
    for i, (o, U, N, l) in enumerate(s.caras(-X, X, -Y, Y)):
        n = int(l / 2.9); H = [(l * (j + .5) / n - .55, l * (j + .5) / n + .55, z + 1, z + 2.5) for j in range(n)]; s.entramado(o, U, N, l, z, z2, H); [s.ventana(o, U, N, (h[0] + h[1]) / 2, z + 1.05, 1.05, 1.35, luz=s.R.random() < .5) for h in H] if i < 2 else None
    h = s.tejado(-X, X, -Y, Y, z2, '4', .95, 'teja', .8); [s.buhardilla(x, -Y + 1, z2 + .8, 1.7, 1.4, 2.4) for x in (-4.4, 0, 4.4)]; [s.torno([(.12, h), (.3, h + .3), (.05, h + .6), (.02, h + 1.9)], MT['oro'], 9, (q * 2.6, 0)) for q in (-1, 1)]; return s
def solar():      # casa señorial con torre redonda
    s = casa(230, 13, 9, True, 'teja', 'alero', 1); s.losas(-10, 12, -10, -4.5, MT['losa'], 1.2, .05); s.M = Matrix.Translation((7.2, -3.2, 0)); r = 2.2; s.torno([(r - .05, 0), (r - .05, 13)], MT['mortero'], 28); s.anillo(r, 0, 13, MT['sillar'], .7, .36, .07)
    for z in (3, 6.4, 9.8): [s.ventana(V3((math.cos(a), math.sin(a), 0)) * (r + .02), (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), 0, z, .6, 1.3, True, luz=True) for a in (-1.7, -.5)]
    s.torno([(r + .1, 12.6), (r + .4, 12.9), (r + .1, 13.2)], MT['piedra'], 28); s.capucha([(r + .7, 12.8), (r * .8, 14.6), (r * .4, 17.2), (.05, 20)], MT['teja'], .32, .44, base=MT['madera']); bandera_s(s, 0, 0, 19.8, 2.6, 2.2); s.M = Matrix()
    for i in range(9): s.cubo(-5.6 + i * .5, -5.1 + i * .5, -6.6, -4.6, 0, 1.6 * (i + 1) / 9, MT['piedra'])
    s.murete([(-9, -4.5), (-9, -10), (-3, -10)], 1.1, .5, MT['mamp']); s.murete([(3, -10), (11, -10), (11, -6)], 1.1, .5, MT['mamp']); [s.mata((x, -9.2, .5), .7, 'parra', 220) for x in (-8, -6.4, 4.6, 6.2, 7.8)]; s.ciprescito(-8, -5.6, 7); return s
def rotonda(r=7):
    s = Es(19); s.torno([(r + 5, -.1), (r + 5, .12)], MT['losa'], 40); s.torno([(r, 0), (r, 7)], MT['mortero'], 40); s.anillo(r, 0, 7, MT['sillar'], 1, .5, .07); s.torno([(r + .1, 6.6), (r + .5, 6.9), (r + .1, 7.1)], MT['piedra'], 40)
    for i in range(12): a = 2 * math.pi * i / 12; N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * (r + .02), (-N.y, N.x, 0), N, 0, 2.2, 1.1, 2.4, True, luz=i % 2 == 0); b = a + math.pi / 12; q = V3((math.cos(b), math.sin(b), 0)); s.caja(q * (r + .3) + Z_ * 3.1, V3((-q.y, q.x, 0)) * .4, q * .5, Z_ * 3.1, MT['piedra'])
    s.capucha([(r + .8, 6.9), (r * .72, 9.2), (r * .62, 10)], MT['teja'], .36, .46, base=MT['madera']); q = r * .6; s.torno([(q, 9), (q, 14)], MT['sillar'], 40); s.torno([(q + .1, 13.4), (q + .45, 13.7), (q + .1, 14)], MT['piedra'], 40)
    for i in range(12): a = 2 * math.pi * i / 12; N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * (q + .02), (-N.y, N.x, 0), N, 0, 10.8, .8, 1.7, True, luz=i % 3 == 0)
    t = s.cupula(0, 0, q + .3, 14, 'dorado', True); cruz(s, 0, 0, t - .3, .8)
    for a in (-2.5, .4): x, y = math.cos(a) * r, math.sin(a) * r; s.torno([(2.6, 0), (2.6, 5)], MT['sillar'], 28, (x, y)); s.capucha([(3, 4.9), (1.6, 6.4), (.05, 7.6)], MT['teja'], .34, .44, c=(x, y), base=MT['madera']); [s.ventana(V3((x + math.cos(b) * 2.62, y + math.sin(b) * 2.62, 0)), (-math.sin(b), math.cos(b), 0), (math.cos(b), math.sin(b), 0), 0, 1.6, .7, 1.6, True, luz=True) for b in (-1.9, -1, -.1)]
    s.cubo(-2.2, 2.2, -r - 2.4, -r + 1, 0, 5, MT['sillar']); h = s.tejado(-2.2, 2.2, -r - 2.4, -r + 1.6, 5, 'y', 1, 'teja', .3); s.hastial(-2.2, 2.2, -r - 2.4, -r + 1.6, 5, 'y', h, MT['sillar']); s.puerta((0, -r - 2.42, 0), X_, -Y_, 0, 2, 3, True, 0, 3); cruz(s, 0, -r - 2.2, h, .6); return s
def audiencia():
    s = Es(20); s.losas(-13, 13, -12, 9, MT['losa'], 1.3, .06); nave(s, -10, 10, -5, 7, 0, 9.5, 2, paso=2.8, tej='4', T='teja', p=.5); s.cubo(-6.6, 6.6, -9.4, -5, 0, 1.4, MT['piedra']); [s.cubo(-6.62 - .01 * i, 6.62 + .01 * i, -9.4 - i * .4, -8.9 - i * .4, 0, 1.38 - i * .28, MT['piedra']) for i in range(5)]
    for i in range(6): s.torno([(.62, 1.4), (.5, 1.8), (.44, 7.4), (.7, 8)], MT['piedra'], 16, (-5.5 + i * 2.2, -8.4))
    s.cubo(-6.6, 6.6, -9.3, -5, 8, 9.2, MT['piedra']); h = s.tejado(-6.6, 6.6, -9.3, -1, 9.2, 'y', .5, 'teja', .35); s.hastial(-6.6, 6.6, -9.3, -1, 9.2, 'y', h, MT['sillar']); s.puerta((0, -5.05, 0), X_, -Y_, 0, 2.2, 3.4, True, 1.4, 0); [s.estandarte((q * 8.4, -5.4, 8.4), X_, -Y_, 1.5, 4.4) for q in (-1, 1)]; return s
def estatua():       # rey a caballo sobre pedestal
    s = Es(21); s.torno([(8, -.1), (8, .1)], MT['losa'], 48); [s.torno([(.28, 0), (.24, .9), (.3, 1), (.02, 1.3)], MT['piedra'], 10, (7.2 * math.cos(a), 7.2 * math.sin(a))) for a in [2 * math.pi * i / 12 for i in range(12)]]
    for i, (w, d) in enumerate(((3.6, 2.8), (3.1, 2.3), (2.7, 1.9))): s.cubo(-w, w, -d, d, i * .4, i * .4 + .4, MT['piedra'])
    s.cubo(-2.2, 2.2, -1.4, 1.4, 1.2, 5, MT['sillar']); s.cubo(-2.5, 2.5, -1.7, 1.7, 5, 5.4, MT['piedra']); s.cubo(-2.4, 2.4, -1.6, 1.6, 1.2, 1.6, MT['piedra']); [s.estandarte((0, -1.5, 4.6), X_, -Y_, 1.3, 2.6)]
    B = MT['piedra']; z = 5.4; el = lambda c, r, mt=B: s.pol(*esfera(c, r), mt, True); el((0, 0, z + 2.3), (1.55, .62, .72)); el((-1.2, 0, z + 2.4), (.7, .6, .75)); el((1.3, 0, z + 2.5), (.7, .55, .72)); s.palo((1.5, 0, z + 2.7), (2.3, 0, z + 4), .48, .3, B, 12); s.palo((2.15, 0, z + 4.1), (3, 0, z + 3.5), .32, .18, B, 10)
    for x, y, k in ((-1.3, .35, 0), (-1.2, -.35, .25), (1.4, .33, 0)): s.palo((x, y, z + 2), (x + k, y, z + 1), .26, .17, B, 9); s.palo((x + k, y, z + 1), (x + k * .4, y, z), .16, .14, B, 9)
    s.palo((1.5, -.33, z + 2), (2.3, -.33, z + 1.7), .25, .17, B, 9); s.palo((2.3, -.33, z + 1.7), (2.2, -.33, z + .9), .16, .13, B, 9); s.palo((-1.8, 0, z + 2.7), (-2.4, 0, z + 1), .22, .08, B, 8)
    s.palo((.1, 0, z + 2.8), (.05, 0, z + 4.3), .46, .4, B, 12); el((.1, 0, z + 4.85), (.3, .28, .36)); s.torno([(.32, z + 5), (.36, z + 5.3), (.3, z + 5.3)], MT['oro'], 12, (.1, 0)); s.palo((.1, .4, z + 4.1), (.9, .5, z + 3.3), .16, .12, B); s.palo((.1, -.4, z + 4.1), (.9, -.9, z + 4.7), .16, .12, B); s.viga((.9, -.9, z + 4.5), (1.1, -1, z + 6.6), .1, MT['oro'], .16); s.palo((.1, -.5, z + 2.9), (.5, -.75, z + 1.6), .24, .16, B); s.palo((-.2, 0, z + 4.2), (-1.4, 0, z + 2.7), .4, .6, B, 10); return s
def esfera(c, r, n=14, m=9):
    P = []; F = []
    for j in range(m + 1):
        t = math.pi * j / m
        for i in range(n): a = 2 * math.pi * i / n; P.append((c[0] + r[0] * math.sin(t) * math.cos(a), c[1] + r[1] * math.sin(t) * math.sin(a), c[2] - r[2] * math.cos(t)))
    return P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)]
# ---------- murallas
def torre_m(seed, r=3.6, h=14, bandera=False):
    s = Es(seed); torre_red(s, 0, 0, r, 0, h, 'sillar', 12, True, 5 if bandera else None); s.torno([(r + 1, -3), (r + 1, 0), (r + .05, 2.6)], MT['mamp'], 32)
    for z in (4.5, 9):
        for a in (-2.4, -1.57, -.6, .1): N = V3((math.cos(a), math.sin(a), 0)); s.caja(N * (r + .02) + Z_ * z, V3((-N.y, N.x, 0)) * .13, N * .06, Z_ * .7, MT['oscuro'])
    return s
def puerta_r():       # la puerta de saltmar.py con dos torres de aguja azul
    s = puerta_m(False); s.mastil = []; k = []
    for q in (-1, 1): x = q * 4.8; torre_red(s, x, 0, 3.1, 0, 14.5, 'sillar', 12, False); s.torno([(3.5, 14.5), (3.5, 16.2), (3, 16.2)], MT['sillar'], 32, (x, 0), tapa=False); [s.caja(V3((x, 0, 15.4)) + V3((math.cos(a), math.sin(a), 0)) * 3.48, V3((-math.sin(a), math.cos(a), 0)) * .3, V3((math.cos(a), math.sin(a), 0)) * .06, Z_ * .45, MT['oscuro']) for a in [2 * math.pi * i / 12 for i in range(12)]]; s.capucha([(4.2, 16), (2.6, 18.6), (1.2, 21.6), (.06, 24.6)], MT['teja'], .42, .54, .06, (x, 0), MT['madera']); bandera_s(s, x, 0, 24.4, 3, 2.6); s.estandarte((x, -3.25, 12.6), X_, -Y_, 1.9, 5.6)
    return s
# ---------- la catedral de cúpula dorada
def gotico(s, x0, x1, y0, y1, z0, z1, eje, p=1.05, n=4, caras=(0, 1), wh=None, T='azul', contra=True, pin=True):
    """nave de piedra clara: ventanas altas en arco, contrafuertes con pináculo y techo empinado"""
    s.cubo(x0, x1, y0, y1, z0, z1, MT['sillar']); H = z1 - z0; wh = wh or H * .5
    for g, a, b in ((.3, 0, 1.1), (.22, H * .97 - .4, H * .97)): s.cubo(x0 - g, x1 + g, y0 - g, y1 + g, z0 + a, z0 + b, MT['piedra'])
    h = s.tejado(x0, x1, y0, y1, z1, eje, p, T, .5, .5, .8); s.hastial(x0, x1, y0, y1, z1, eje, h, MT['sillar'])
    for k in caras:
        o, U, N, l = s.caras(x0, x1, y0, y1)[k]; nn = max(1, round(l / 3.6))
        for i in range(nn): s.ventana(o, U, N, l * (i + .5) / nn, z0 + H * .24, 1.25, wh, True, luz=s.R.random() < .45)
        for i in range(nn + 1):
            u = min(max(l * i / nn, .4), l - .4)
            if contra: s.caja(o + U * u + N * .5 + Z_ * (z0 + H * .36), U * .42, N * .6, Z_ * H * .36, MT['piedra']); s.caja(o + U * u + N * .3 + Z_ * (z0 + H * .48), U * .36, N * .36, Z_ * H * .48, MT['piedra'])
            if pin: q = o + U * u + N * .3; s.torno([(.42, z1 - .2), (.42, z1 + 1), (.5, z1 + 1.1), (.05, z1 + 3)], MT['piedra'], 8, (q.x, q.y))
    return h
def palacio(L=44):
    s = Es(1); a = 25.5; z = 4.6; s.cubo(-a, a, -a, a, -3, z, MT['sillar']); s.losas(-a, a, -a, a, MT['losa'], 1.6, z + .1)
    for k, (o, U, N, l) in enumerate(s.caras(-a, a, -a, a)):       # terraza sobre arcos
        s.caja(o + U * l / 2 + N * .2 + Z_ * z, U * l / 2, N * .35, Z_ * .22, MT['piedra']); s.caja(o + U * l / 2 - N * .15 + Z_ * (z + .75), U * l / 2, N * .2, Z_ * .6, MT['sillar']); s.caja(o + U * l / 2 - N * .15 + Z_ * (z + 1.4), U * l / 2, N * .3, Z_ * .1, MT['piedra'])
        if k > 1: continue
        n = 12
        for i in range(n):
            u = l * (i + .5) / n; s.caja(o + U * (l * i / n) + N * .3 + Z_ * z * .48, U * .5, N * .35, Z_ * z * .48, MT['piedra']); c = o + U * u; w = l / n / 2 - .5; K = 10; P = [c - U * w + N * .03, c + U * w + N * .03] + [c + U * w * math.cos(math.pi * j / K) + Z_ * (1.7 + math.sin(math.pi * j / K) * w * .95) + N * .03 for j in range(K + 1)]
            s.pol(P, [tuple(range(len(P)))], MT['oscuro'] if i % 4 else MT['mamp']); [s.viga(P[2 + j] + N * .05, P[3 + j] + N * .05, .22, MT['piedra'], .34) for j in range(K)]
    for x, y in ((-a, -a), (a, -a), (-a, a), (a, a), (-a * .3, -a), (a, a * .3)): torre_red(s, x, y, 3, -2, 12.4, 'sillar', 11, True, 5.5)
    W = 4.2; x = -a * .68; n = 16       # escalinata al frente
    for i in range(n): s.cubo(x - W, x + W, -a - .6 - (n - i) * .55, -a + .5, 0, z * (i + .5) / n, MT['piedra'])
    for q in (-1, 1): s.pol([(x + q * W, -a - 9.6, 0), (x + q * W, -a, 0), (x + q * W, -a, z + 1), (x + q * W, -a - 9.6, .9), (x + q * (W + .8), -a - 9.6, 0), (x + q * (W + .8), -a, 0), (x + q * (W + .8), -a, z + 1), (x + q * (W + .8), -a - 9.6, .9)], [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)], MT['sillar'])
    s.cubo(a - .5, a + 2.4, -a * .62 - 4, -a * .62 + 4, 0, z + 6, MT['sillar']); s.puerta((a + 2.4, -a * .62, 0), Y_, X_, 0, 4, 4.8, True, 0, 1); almenas(s, a - .5, a + 2.4, -a * .62 - 4, -a * .62 + 4, z + 6); s.estandarte((a + 2.5, -a * .62, z + 5.4), Y_, X_, 2, 3.6)
    # cruz latina
    b = z + .1; s.cubo(-9.5, 9.5, -21.5, 21.5, b, b + .5, MT['piedra']); s.cubo(-21, 21, -9.5, 9.5, b, b + .5, MT['piedra']); b += .4
    for q in (-1, 1): gotico(s, *sorted((q * 6, q * 11)), -19, 19, b, b + 8.5, 'y', .55, pin=False); gotico(s, -19, 19, *sorted((q * 6, q * 11)), b, b + 8.5, 'x', .55, pin=False)
    h = gotico(s, -6.6, 6.6, -20.5, 20.5, b, b + 19, 'y', 1.1, wh=6.5, contra=False); gotico(s, -20.5, 20.5, -6.6, 6.6, b, b + 19, 'x', 1.1, wh=6.5, contra=False)
    for e, U, N in (((0, -20.55, 0), X_, -Y_), ((20.55, 0, 0), Y_, X_)):      # fachadas: portal, rosetón y pináculos
        c = V3(e); rosa(s, c + N * .1 + Z_ * (b + 13.4), U, N, 3.1); s.caja(c + N * .9 + Z_ * (b + 4), U * 3.4, N * 1.3, Z_ * 4, MT['sillar']); o = c + N * 2.2; s.puerta(o, U, N, 0, 2.9, 4.2, True, b, 4); [s.caja(o + U * q * (2.1 + i * .45) + N * (.05 - i * .0) + Z_ * (b + 3.4), U * .16, N * .35, Z_ * 3.4, MT['piedra']) for q in (-1, 1) for i in range(3)]
        A = [o + U * q * 3.9 + Z_ * (b + 8) + N * .2 for q in (-1, 1)]; T = o + Z_ * (b + 12.6) + N * .2; s.pol([A[0] - N * .2, A[1] - N * .2, T - N * .2], [(0, 1, 2)], MT['sillar']); [s.faldon(p, p - N * 2.6, T, T - N * 2.6, MT['azul'], .5, .7, base=MT['madera']) for p in A]; cruz(s, T.x, T.y, T.z, .9); cruz(s, c.x - N.x * .3, c.y - N.y * .3, h, 1.5)
    r = 3.1       # torres gemelas de la fachada
    for x in (-10, 10):
        y = -20; H = 32; s.cubo(x - r - .5, x + r + .5, y - r - .5, y + r + .5, z, b + 2.2, MT['piedra']); s.cubo(x - r, x + r, y - r, y + r, b, b + H, MT['sillar'])
        for u, v in ((-1, -1), (1, -1), (-1, 1), (1, 1)): s.cubo(x + u * r - .6, x + u * r + .6, y + v * r - .6, y + v * r + .6, b, b + H - 1, MT['piedra']); s.torno([(.62, b + H - 1), (.7, b + H), (.55, b + H + .3), (.05, b + H + 4)], MT['piedra'], 8, (x + u * r, y + v * r))
        for zz in (9, 18, H - .4): s.cubo(x - r - .35, x + r + .35, y - r - .35, y + r + .35, b + zz, b + zz + .5, MT['piedra'])
        for o, U, N, l in s.caras(x - r, x + r, y - r, y + r)[:2]: s.ventana(o, U, N, r, b + 3, 1.2, 4, True, luz=True); [s.ventana(o, U, N, r + q * 1.05, b + 11, .95, 4.6, True, luz=False) for q in (-1, 1)]; [s.ventana(o, U, N, r + q * 1.1, b + 20.5, 1.15, 7.2, True, luz=False) for q in (-1, 1)]
        chapitel(s, x, y, r, b + H, 15, 'azul', .3); cruz(s, x, y, b + H + 14.6, 1.4)
    # crucero: tambor y cúpula dorada
    R_ = 9.4; t0 = b + 19; s.torno([(R_ + .6, t0 - 2), (R_ + .6, t0 + 4)], MT['sillar'], 56); s.torno([(R_ + .6, t0 + 3.6), (R_ + 1.1, t0 + 3.9), (R_ + 1.1, t0 + 4.4), (R_, t0 + 4.6)], MT['piedra'], 56); s.torno([(R_, t0 + 4), (R_, t0 + 13)], MT['sillar'], 56); s.torno([(R_ + .2, t0 + 12), (R_ + .8, t0 + 12.4), (R_ + .8, t0 + 13.1), (R_ + .1, t0 + 13.3)], MT['piedra'], 56)
    n = 20
    for i in range(n): a_ = 2 * math.pi * i / n; N = V3((math.cos(a_), math.sin(a_), 0)); s.ventana(N * (R_ + .02), (-N.y, N.x, 0), N, 0, t0 + 5.6, 1.3, 4.3, True, luz=i % 3 == 0); q = a_ + math.pi / n; s.torno([(.46, t0 + 4.5), (.38, t0 + 5), (.36, t0 + 11), (.55, t0 + 11.9)], MT['piedra'], 10, ((R_ + .35) * math.cos(q), (R_ + .35) * math.sin(q)))
    s.torno([(R_ + .35, t0 + 13.2), (R_ + .5, t0 + 13.5), (R_ + .3, t0 + 13.8)], MT['oro'], 56); T = cupula_o(s, R_ + .1, t0 + 13.6); q = 2.1; s.torno([(q * 1.3, T - .6), (q * 1.3, T + .3)], MT['piedra'], 28); s.torno([(q * .8, T), (q * .8, T + 4.4)], MT['oscuro'], 20)
    for i in range(10): a_ = 2 * math.pi * i / 10; s.palo((q * math.cos(a_), q * math.sin(a_), T), (q * math.cos(a_), q * math.sin(a_), T + 4.4), .24, .24, MT['piedra'])
    s.torno([(q * 1.25, T + 4.4), (q * 1.25, T + 4.9)], MT['piedra'], 28); s.torno([(q * 1.2, T + 4.9), (q * 1.24, T + 5.6), (q * .95, T + 6.8), (q * .4, T + 7.8), (.2, T + 9)], MT['dorado'], 28); s.torno([(.2, T + 8.8), (.6, T + 9.4), (.2, T + 10), (.1, T + 10.2)], MT['oro'], 14); cruz(s, 0, 0, T + 10, 2.2); return s
def cupula_o(s, r, z, k=1.06):       # media naranja de planchas doradas con nervios
    n = 14; P = [(r * math.cos(math.pi / 2 * i / n), z + r * k * math.sin(math.pi / 2 * i / n)) for i in range(n)] + [(.05, z + r * k)]; s.torno(P, MT['dorado'], 72)
    for i in range(16):
        a = 2 * math.pi * i / 16; q = [V3(((p[0] + .08) * math.cos(a), (p[0] + .08) * math.sin(a), p[1] + .05)) for p in P[:-1]]; [s.viga(u, v, .42, MT['oro'], .22) for u, v in zip(q, q[1:])]
    for j in (4, 8): s.torno([(P[j][0] + .02, P[j][1] - .12), (P[j][0] + .12, P[j][1]), (P[j][0] + .0, P[j][1] + .14)], MT['oro'], 72, tapa=False)
    return z + r * k
VILLAS = 8
