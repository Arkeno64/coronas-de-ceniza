# Saltmar: ciudad mediterránea de puerto. Casas encaladas con teja de barro, muralla, palacio del puerto con faro. Medidas reales en metros.
# Frente en -Y, apoyado en z=0, igual que edificios.py. Usa las texturas de Gemini de 3d/mapa/tex-src/gemini.
from edificios import *
GEM = AQUI + '/../mapa/tex-src/gemini/'

def material_tex(nombre, archivo, lado, tinte=(1, 1, 1), rug=.85, bump=.6, suciedad=.5, mancha=.22, alto=2.2, isla=.12):
    """textura fotográfica proyectada por los tres ejes, con relieve, manchas, chorreaduras y tierra al pie"""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = rug
    def nd(k, **a):
        n = N.new(k)
        for q, v in a.items(): setattr(n, q, v)
        return n
    co = nd('ShaderNodeTexCoord'); mp = nd('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / lado,) * 3; L.new(co.outputs['Object'], mp.inputs[0])
    im = nd('ShaderNodeTexImage', projection='BOX', projection_blend=.15); im.image = bpy.data.images.load(GEM + archivo, check_existing=True); L.new(mp.outputs[0], im.inputs[0])
    t = nd('ShaderNodeVectorMath', operation='MULTIPLY'); L.new(im.outputs[0], t.inputs[0]); t.inputs[1].default_value = tinte
    no = nd('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .45; no.inputs['Detail'].default_value = 7; no.inputs['Roughness'].default_value = .62; L.new(co.outputs['Object'], no.inputs['Vector'])
    ch = nd('ShaderNodeTexNoise'); ch.inputs['Detail'].default_value = 4; cm = nd('ShaderNodeMapping'); cm.inputs['Scale'].default_value = (2.2, 2.2, .16); L.new(co.outputs['Object'], cm.inputs[0]); L.new(cm.outputs[0], ch.inputs['Vector'])
    su = nd('ShaderNodeMath', operation='ADD'); L.new(no.outputs[0], su.inputs[0]); L.new(ch.outputs[0], su.inputs[1])
    r = nd('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .7; r.inputs['From Max'].default_value = 1.3; r.inputs['To Min'].default_value = 1 - mancha; r.inputs['To Max'].default_value = 1 + mancha; L.new(su.outputs[0], r.inputs['Value'])
    g = nd('ShaderNodeNewGeometry'); ri = nd('ShaderNodeMapRange'); ri.inputs['To Min'].default_value = 1 - isla; ri.inputs['To Max'].default_value = 1 + isla; L.new(g.outputs['Random Per Island'], ri.inputs['Value'])
    k = nd('ShaderNodeMath', operation='MULTIPLY'); L.new(r.outputs[0], k.inputs[0]); L.new(ri.outputs[0], k.inputs[1])
    v = nd('ShaderNodeVectorMath', operation='SCALE'); L.new(t.outputs[0], v.inputs[0]); L.new(k.outputs[0], v.inputs['Scale']); col = v.outputs[0]
    if suciedad:
        sp = nd('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sp.inputs[0]); d = nd('ShaderNodeMapRange'); d.inputs['From Max'].default_value = alto; d.inputs['To Min'].default_value = suciedad; d.inputs['To Max'].default_value = 0; L.new(sp.outputs[2], d.inputs['Value'])
        mm = nd('ShaderNodeMath', operation='MULTIPLY'); L.new(d.outputs[0], mm.inputs[0]); L.new(no.outputs[0], mm.inputs[1]); mm2 = nd('ShaderNodeMath', operation='MULTIPLY'); L.new(mm.outputs[0], mm2.inputs[0]); mm2.inputs[1].default_value = 1.7
        mx = nd('ShaderNodeMix', data_type='RGBA'); L.new(mm2.outputs[0], mx.inputs[0]); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = lin('#5a4630'); col = mx.outputs[2]
    L.new(col, P.inputs['Base Color']); b = nd('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .05; bw = nd('ShaderNodeRGBToBW'); L.new(im.outputs[0], bw.inputs[0]); L.new(bw.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal']); aov(m); return m

def materiales_s():
    materiales('humanos'); m = material; T = material_tex
    MT.update(piedra=T('piedra_s', 'sillar_gemini.webp', 2.6, (1.12, 1.02, .86), suciedad=.35, isla=.2), sillar=T('sillar_s', 'sillar_gemini.webp', 3.4, (1.25, 1.14, .97), suciedad=.45), mamp=T('mamp', 'mamposteria_gemini.webp', 3.2, (1.12, 1.03, .9), suciedad=.45, bump=.9),
        teja=m('teja_s', ['#9c4a2b', '#b05c37', '#863d23', '#bd7048'], rug=.85, suciedad=0, variar=.4, bump=.3), teja_b=m('teja_b', ['#7d4a33', '#94593c', '#6a3d2a', '#a9724f'], rug=.85, suciedad=0, variar=.4, bump=.3), teja_c=m('teja_c', ['#b0703f', '#c48752', '#9a5e35', '#cf9a63'], rug=.85, suciedad=0, variar=.4, bump=.3), verde=m('teja_v', ['#2f7f78', '#3b938a', '#266b66', '#52a89c'], rug=.42, suciedad=0, variar=.3, bump=.2),
        muelle=T('muelle', 'tablones_gemini.webp', 2.4, (.95, .82, .66), suciedad=0, isla=.25), losa=T('losa', 'losas_gemini.webp', 3.2, (1.05, .98, .86), suciedad=0), ladrillo=T('ladr_s', 'ladrillo_gemini.webp', 2.2, suciedad=.3), realce=m('marco', ['#5d4128', '#6e4e31', '#4d3521'], esc=9, bump=.3, suciedad=.2),
        tela=m('tela_r', ['#a63a62'], bump=.1, suciedad=0, trans=.2), tela2=m('tela_t', ['#2f8f92'], bump=.1, suciedad=0, trans=.2), postigo=m('postigo', ['#2f7276', '#3d868a', '#296468'], suciedad=0), vela=m('vela', ['#e8dcc0', '#dccfae'], bump=.2, suciedad=0, trans=.25), casco=m('casco', ['#5a3a22', '#6d482b', '#4a2f1b'], bump=.4, suciedad=0),
        cipres=m('cipres', ['#2c4424', '#38542c', '#243a20', '#476636'], bump=0, suciedad=0, trans=.2, mascara=(0, 1, 0)), parra=m('parra', ['#56752e', '#6b8b38', '#456324', '#86a04a'], bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0)), rosa=m('santarrita', ['#c03a7c', '#d65796', '#a82c69'], bump=0, suciedad=0, trans=.35, mascara=(0, 1, 0)))
    MT['revoques'] = [T('rev%d' % i, 'revoque.webp', 3.6, c, bump=.5, suciedad=.6, mancha=.2) for i, c in enumerate([(1.28, 1.2, 1.06), (1.2, 1.02, .76), (1.24, 1.0, .82), (1.3, 1.25, 1.16), (1.1, .9, .66)])]
    MT['pared'] = MT['revoques'][0]; MT['estandarte'] = material_tela('estandarte_s', AQUI + '/telas/estandarte_saltmar.jpg'); MT['bandera_t'] = material_tela('bandera_s', AQUI + '/telas/bandera_saltmar.jpg')
X_, Y_, Z_ = V3((1, 0, 0)), V3((0, 1, 0)), V3((0, 0, 1))
class Es(Ed):
    tj = 'teja'
    def caras(s, x0, x1, y0, y1): return [(V3((x0, y0, 0)), X_, -Y_, x1 - x0), (V3((x1, y0, 0)), Y_, X_, y1 - y0), (V3((x1, y1, 0)), -X_, Y_, x1 - x0), (V3((x0, y1, 0)), -Y_, -X_, y1 - y0)]
    def esquinas(s, x0, x1, y0, y1, z0, z1, g=.34):
        for a, b, p, q in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x1, y1, -1, -1), (x0, y1, 1, -1)):
            z = z0; k = 0
            while z < z1 - .1:
                h = min(z1 - z, .36); u, v = (g * 1.5, g * .8) if k % 2 else (g * .8, g * 1.5); s.caja((a + p * (u / 2 - .05), b + q * (v / 2 - .05), z + h / 2), (u / 2, 0, 0), (0, v / 2, 0), (0, 0, h / 2 - .012), MT['piedra']); z += h; k += 1
    def tejado(s, x0, x1, y0, y1, z, tipo='x', p=.36, T=None, ov=.45, tw=.27, tl=.42, base=True):
        """dos aguas ('x','y'), cuatro aguas ('4'), un agua ('1')"""
        T = MT[T or s.tj]; B = MT['madera'] if base else None; a0, a1, b0, b1 = x0 - ov, x1 + ov, y0 - ov, y1 + ov; w, d = a1 - a0, b1 - b0; g = .07; xm, ym = (a0 + a1) / 2, (b0 + b1) / 2; ze = z - ov * p
        F = lambda *q: s.faldon(*q, T, tw, tl, g, 0, B); cum = []
        if tipo == '1': F((a0, b0, ze), (a1, b0, ze), (a0, b1, ze + d * p), (a1, b1, ze + d * p)); return ze + d * p
        if tipo == 'x':
            h = ze + d / 2 * p; F((a0, b0, ze), (a1, b0, ze), (a0, ym, h), (a1, ym, h)); F((a1, b1, ze), (a0, b1, ze), (a1, ym, h), (a0, ym, h)); cum = [((a0, ym, h), (a1, ym, h))]
        elif tipo == 'y':
            h = ze + w / 2 * p; F((a1, b0, ze), (a1, b1, ze), (xm, b0, h), (xm, b1, h)); F((a0, b1, ze), (a0, b0, ze), (xm, b1, h), (xm, b0, h)); cum = [((xm, b0, h), (xm, b1, h))]
        else:
            k = min(w, d) / 2; h = ze + k * p; P = [(a0 + k, b0 + k), (a1 - k, b1 - k)] if w > d else [(a0 + k, b0 + k), (a1 - k, b1 - k)]; A = V3((*P[0], h)); C = V3((*P[1], h))
            if w > d: F((a0, b0, ze), (a1, b0, ze), A, C); F((a1, b1, ze), (a0, b1, ze), C, A); F((a1, b0, ze), (a1, b1, ze), C, C); F((a0, b1, ze), (a0, b0, ze), A, A)
            else: F((a1, b0, ze), (a1, b1, ze), A, C); F((a0, b1, ze), (a0, b0, ze), C, A); F((a0, b0, ze), (a1, b0, ze), A, A); F((a1, b1, ze), (a0, b1, ze), C, C)
            cum = [(A, C)] + ([((a0, b0, ze), A), ((a0, b1, ze), A), ((a1, b0, ze), C), ((a1, b1, ze), C)] if w > d else [((a0, b0, ze), A), ((a1, b0, ze), A), ((a0, b1, ze), C), ((a1, b1, ze), C)])
        for a, b in cum:
            a = V3(a) + Z_ * .09; b = V3(b) + Z_ * .09; n = max(1, int((b - a).length / .42))
            if (b - a).length > .2:
                for i in range(n): s.viga(a.lerp(b, i / n), a.lerp(b, min(1, (i + 1.1) / n)), .27, T, .13)
        return h
    def hastial(s, x0, x1, y0, y1, z, tipo, h, mat):
        if tipo == 'x': s.pol([(x1, y0, z), (x1, y1, z), (x1, (y0 + y1) / 2, h - .1), (x0, y1, z), (x0, y0, z), (x0, (y0 + y1) / 2, h - .1)], [(0, 1, 2), (3, 4, 5)], mat)
        if tipo == 'y': s.pol([(x0, y0, z), (x1, y0, z), ((x0 + x1) / 2, y0, h - .1), (x1, y1, z), (x0, y1, z), ((x0 + x1) / 2, y1, h - .1)], [(0, 1, 2), (3, 4, 5)], mat)
    def vanos(s, x0, x1, y0, y1, z0, pisos, hp, puerta=None, arco=False, w=.85, h=1.25, paso=2.5, lados=(0, 1), balcon=0):
        for k, (o, U, N, l) in enumerate(s.caras(x0, x1, y0, y1)):
            if k not in lados: continue
            n = max(1, int(l / paso))
            for f in range(pisos):
                for i in range(n):
                    u = l * (i + .5) / n; z = z0 + f * hp
                    if f == 0 and puerta and puerta[0] == k and puerta[1] % n == i: s.puerta(o, U, N, u, 1.15, 2.15, True, z, 1); continue
                    if s.R.random() < .12: continue
                    s.ventana(o, U, N, u, z + (.95 if f == 0 else .8), w * (.85 if f == 0 else 1), h * (.8 if f == 0 else 1), arco=arco and f > 0, luz=s.R.random() < .28)
                    if not (arco and f > 0) and s.R.random() < .75:
                        for q in (-1, 1): s.caja(o + U * (u + q * (w * .5 + .1 + w * .23)) + Z_ * (z + (.95 if f == 0 else .8) + h * .5 * (.8 if f == 0 else 1)) + N * .08, U * w * .22, N * .03, Z_ * h * .5 * (.8 if f == 0 else 1), MT['postigo'])
                    if f and s.R.random() < balcon:
                        c = o + U * u + Z_ * (z + .1); s.caja(c + N * .45, U * .85, N * .5, Z_ * .07, MT['piedra']); 
                        for j in range(9): q = c + U * (-.8 + .2 * j) + N * .9; s.viga(q, q + Z_ * .85, .045, MT['hierro'])
                        s.viga(c + U * -.85 + N * .9 + Z_ * .88, c + U * .85 + N * .9 + Z_ * .88, .07, MT['hierro'])
                        for j in range(3): s.mata(c + U * (-.6 + .6 * j) + N * .75 + Z_ * .35, .28, 'rosa' if j % 2 else 'parra', 60)
    def mata(s, c, r, mat='parra', n=160, ap=(1, 1, .8)):
        R = s.R; c = V3(c)
        for _ in range(n):
            d = V3((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); p = c + V3((d.x * ap[0], d.y * ap[1], d.z * ap[2])) * r * R.uniform(.4, 1.05); a = V3((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))); a = (a - d * a.dot(d)).normalized() * .12 * R.uniform(.7, 1.4); b = d.cross(a) * .6
            s.pol([p - a, p + b, p + a, p - b], [(0, 1, 2, 3)], MT[mat])
    def toldo(s, o, U, N, u, z, w=2.2, sal=1.3, tela='tela'):
        o = V3(o); c = o + U * u + Z_ * z; n = 6
        for i in range(n):
            a = -w / 2 + w * i / n; b = a + w / n; mt = MT[tela] if i % 2 else MT['lona']; s.pol([c + U * a + N * .05, c + U * b + N * .05, c + U * b + N * sal - Z_ * .5, c + U * a + N * sal - Z_ * .5, c + U * b + N * sal - Z_ * .72, c + U * a + N * sal - Z_ * .72], [(0, 3, 2, 1), (3, 5, 4, 2)], mt)
        for q in (-1, 1): s.palo(c + U * q * w * .48 + N * (sal - .05) - Z_ * .5, c + U * q * w * .48 + N * (sal - .05) - Z_ * z, .04, .04, MT['madera'])
    def pergola(s, x0, x1, y0, y1, h=2.5, mat='parra'):
        for x in (x0, (x0 + x1) / 2, x1):
            for y in (y0, y1): s.palo((x, y, 0), (x, y, h), .08, .07, MT['madera'])
            s.viga((x, y0 - .3, h), (x, y1 + .3, h), .12, MT['madera'])
        n = int((y1 - y0) / .5)
        for i in range(n + 1): y = y0 + (y1 - y0) * i / n; s.viga((x0 - .3, y, h + .1), (x1 + .3, y, h + .1), .07, MT['tabla'])
        s.mata(((x0 + x1) / 2, (y0 + y1) / 2, h + .15), 1, mat, int(260 * (x1 - x0) * (y1 - y0) / 5), ((x1 - x0) * .55, (y1 - y0) * .55, .25))
    def maceta(s, x, y, z=0, mat='parra', r=.22): s.torno([(r * .65, z), (r, z + r * 1.6), (r * 1.1, z + r * 1.7)], MT['barro'], 10, (x, y)); s.mata((x, y, z + r * 2.6), r * 1.5, mat, 60)
    def tapia(s, P, h=1.5):
        for a, b in zip(P, P[1:]): a = V3((*a, 0)); b = V3((*b, 0)); U = (b - a).normalized(); N = V3((U.y, -U.x, 0)); L = (b - a).length; s.caja((a + b) / 2 + Z_ * h / 2, U * L / 2, N * .16, Z_ * h / 2, MT['mamp']); s.caja((a + b) / 2 + Z_ * (h + .05), U * (L / 2 + .05), N * .23, Z_ * .06, MT['teja'])
    def ciprescito(s, x, y, h=6): 
        s.palo((x, y, 0), (x, y, h * .5), .12, .06, MT['corteza'])
        for k in range(9): t = k / 9; s.mata((x, y, h * (.12 + .86 * t)), h * .1 * (1 - t * .8) + .12, 'cipres', 170, (1, 1, 1.5))
    def bote(s, x, y, rot, L=6, z=0, vela=True):
        M0 = s.M; s.M = M0 @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); W = L * .17; n = 12; sec = []
        for i in range(n + 1):
            t = -1 + 2 * i / n; w = W * (1 - abs(t) ** 2.6) + .04; top = L * .1 * (1 + .7 * t * t); sec.append([(t * L / 2, -w, top), (t * L / 2, -w * .72, top * .15), (t * L / 2, 0, -.25), (t * L / 2, w * .72, top * .15), (t * L / 2, w, top)])
        P = [p for q in sec for p in q]; F = [(i * 5 + j, (i + 1) * 5 + j, (i + 1) * 5 + j + 1, i * 5 + j + 1) for i in range(n) for j in range(4)]; s.pol(P, F + [f[::-1] for f in F], MT['casco'])
        for sd in (0, 4):
            for i in range(n): s.viga(sec[i][sd], sec[i + 1][sd], .13, MT['tabla'])
        for i in range(2, n - 1): a, b = sec[i][1], sec[i][3]; s.caja((V3(a) + V3(b)) / 2 + Z_ * .12, (L / n * .47, 0, 0), (0, abs(b[1]) * .96, 0), (0, 0, .03), MT['tabla'])
        if vela:
            H = L * 1.05; s.palo((.1 * L, 0, 0), (.1 * L, 0, H), .1, .05, MT['madera']); G_ = Matrix.Rotation(.95 if vela == 2 else 0, 3, 'Z'); s.palo(G_ @ V3((-.42 * L, 0, H * .3)), G_ @ V3((.42 * L, 0, H * (1.02 if vela == 2 else .8))), .06, .03, MT['madera'])
            if vela == 2:
                K = 8; A, B, C = V3((-.42 * L, 0, H * .3)), V3((.42 * L, 0, H * 1.02)), V3((.36 * L, .05 * L, H * .2)); P = []
                for i in range(K + 1):
                    for j in range(K + 1): u, v = i / K, j / K; r = A.lerp(B, u).lerp(C, v); r.y += math.sin(math.pi * v) * math.sin(math.pi * u) * .16 * L; P.append(G_ @ r)
                F = [(i * (K + 1) + j, (i + 1) * (K + 1) + j, (i + 1) * (K + 1) + j + 1, i * (K + 1) + j + 1) for i in range(K) for j in range(K)]; s.pol(P, F, MT['vela'], True)
            else:
                for i in range(12): p = V3((-.42 * L, 0, H * .3)).lerp(V3((.42 * L, 0, H * .8)), (i + .5) / 12); s.caja(p - Z_ * .1, V3((.84 * L, 0, H * .5)) / 24, (0, .1, 0), (0, 0, .11 + .04 * (i % 2)), MT['arpillera'])
        else:
            for q in (-.15, .2): s.cubo(q * L - .12, q * L + .12, -W * .9, W * .9, L * .07, L * .07 + .06, MT['tabla'])
        s.M = M0

# ---------- casas
def cuerpo(s, x0, x1, y0, y1, z0, z1, mat, zocalo=.7, esq=True):
    s.cubo(x0, x1, y0, y1, z0, z1, mat)
    if zocalo and z0 < .5: s.cubo(x0 - .07, x1 + .07, y0 - .07, y1 + .07, -.3, zocalo, MT['mamp'])
    if esq: s.esquinas(x0, x1, y0, y1, zocalo if z0 < .5 else z0, z1)
def casa_s(seed, w=7.5, d=6, pisos=2, tipo='x', ala=False, extra='', rev=0, hp=2.75, arco=False):
    s = Es(seed); R = s.R; s.tj = ('teja', 'teja_b', 'teja', 'teja_c', 'teja')[(seed + rev + int(w * 10)) % 5]; m = MT['revoques'][rev % 5]; x, y = w / 2, d / 2; H = pisos * hp; cuerpo(s, -x, x, -y, y, 0, H, m)
    if pisos > 1: s.cubo(-x - .06, x + .06, -y - .06, y + .06, hp - .08, hp + .06, MT['piedra'])
    s.cubo(-x - .16, x + .16, -y - .16, y + .16, H - .16, H - .02, MT['piedra']); pu = R.randrange(3); s.vanos(-x, x, -y, y, 0, pisos, hp, (0, pu), arco, balcon=.3 if pisos > 1 else 0)
    h = s.tejado(-x, x, -y, y, H, tipo); s.hastial(-x, x, -y, y, H, tipo, h, m); s.chimenea(x * R.choice([-.55, .5]), y * .4, H, h + .7, .32, MT['ladrillo'])
    if ala:      # cuerpo bajo al costado, con techo a un agua o terraza
        a = 3.2; hb = hp * (1 if pisos > 1 else .85); cuerpo(s, x, x + a, -y + .6, y - .3, 0, hb, m); s.vanos(x, x + a, -y + .6, y - .3, 0, 1, hp, None)
        if R.random() < .5: s.tejado(x, x + a, -y + .6, y - .3, hb, '4', .3)
        else:
            s.cubo(x - .02, x + a, -y + .6, y - .3, hb, hb + .06, MT['losa'])
            for p in ((x, x + a + .05, -y + .5, -y + .75), (x + a - .15, x + a + .1, -y + .5, y - .2)): s.cubo(*p, hb, hb + .75, m); s.cubo(p[0] - .04, p[1] + .04, p[2] - .04, p[3] + .04, hb + .75, hb + .85, MT['piedra'])
            for i in range(3): s.maceta(x + a - .5, -y + 1.1 + i * 1.2, hb, 'rosa' if i % 2 else 'parra')
    if 'e' in extra:     # escalera de piedra por el frente
        for i in range(12): s.cubo(-x - 1.15, -x - .02, y - .6 - i * .34 - .34, y - .6 - i * .34, 0, hp * (1 - i / 12), MT['piedra'])
        s.puerta((-x, y, 0), (0, -1, 0), (-1, 0, 0), .5, .95, 2, True, hp, 0)
    if 't' in extra: s.toldo((-x, -y, 0), X_, -Y_, w * .5, 2.55, w * .6, 1.5, 'tela' if R.random() < .5 else 'tela2'); [s.cajon(-x + 1 + i * .75, -y - .8, .6, 0, 0, True) for i in range(int(w * .55))]
    if 'p' in extra: s.M = Matrix.Translation((0, -y - 1.7, 0)); s.pergola(-x + .4, x * .5, -1.2, 1.2); s.cubo(-1.5, -.3, -.3, .3, .65, .72, MT['tabla']); s.M = Matrix()
    if 'l' in extra:     # logia de arcos en el piso alto
        n = 3; z = H - hp
        for i in range(n): u = -x + w * (i + .5) / n; s.cubo(u - .6, u + .6, -y - .04, -y + .1, z + .3, z + 1.9, MT['oscuro'])
        s.cubo(-x - .1, x + .1, -y - 1.2, -y, z - .12, z + .05, MT['piedra'])
        for i in range(n + 1): u = -x + .1 + (w - .2) * i / n; s.torno([(.2, z), (.15, z + .15), (.13, z + 1.75), (.22, z + 1.95)], MT['piedra'], 10, (u, -y - 1)); s.torno([(.2, 0), (.2, z)], MT['piedra'], 10, (u, -y - 1))
        s.cubo(-x - .1, x + .1, -y - 1.15, -y - .85, z + 1.95, z + 2.25, m); s.tejado(-x, x, -y - 1.2, -y, z + 2.3, '1', .3)
    if 'h' in extra:     # huerto tapiado con frutales
        s.tapia([(-x, -y - .1), (-x, -y - 4.5), (x * .3, -y - 4.5)], 1.1)
        for i in range(4):
            for j in range(6): s.mata((-x + .8 + j * .8, -y - 1.2 - i * .85, .22), .32, 'parra' if i % 2 else 'verdura', 34)
        s.pozo(x - .3, -y - 3)
    for i in range(R.randint(1, 3)): s.maceta(x + .35, -y + .6 + i * .8, 0, 'rosa' if i % 2 else 'parra') if not ala else None
    if R.random() < .5: s.barril(x * .7, -y - .5)
    if R.random() < .45: s.mata((-x + .3, -y - .15, hp * .9), .8, 'rosa', 420, (.9, .3, 1.7))
    return s
def torrecita(s, x, y, r, z0, h, mat, cup='verde', techo='cupula'):
    s.cubo(x - r, x + r, y - r, y + r, z0, z0 + h, mat); s.cubo(x - r - .15, x + r + .15, y - r - .15, y + r + .15, z0 + h - .12, z0 + h + .12, MT['piedra'])
    for o, U, N, l in s.caras(x - r, x + r, y - r, y + r)[:2]: s.cubo(*sorted((o.x + U.x * l * .28 + N.x * -.05, o.x + U.x * l * .72 + N.x * .03)), *sorted((o.y + U.y * l * .28 - N.y * .05, o.y + U.y * l * .72 + N.y * .03)), z0 + h - 2.3, z0 + h - .6, MT['oscuro'])
    if techo == 'cupula': s.cupula(x, y, r * 1.05, z0 + h + .1, cup)
    else: s.tejado(x - r, x + r, y - r, y + r, z0 + h + .1, '4', .55)
def cupula(s, x, y, r, z, mat='verde', linterna=False, k=1.0):
    n = 12; P = [(r * math.cos(math.pi / 2 * i / n), z + r * k * math.sin(math.pi / 2 * i / n)) for i in range(n)] + [(.04, z + r * k)]; s.capucha([(r * 1.05, z - .08)] + P[1:], MT[mat], max(.3, r * .09), max(.36, r * .1), .05, (x, y), MT['madera'], 8)
    for i in range(8):     # nervios
        a = math.pi * i / 4 + .2; q = [V3((x + (p[0] + .05) * math.cos(a), y + (p[0] + .05) * math.sin(a), p[1] + .05)) for p in P]
        for u, v in zip(q, q[1:]): s.viga(u, v, max(.1, r * .035), MT['piedra'] if r > 3 else MT[mat])
    t = z + r * k
    if linterna:
        q = r * .2; s.torno([(q * 1.2, t - .3), (q * 1.2, t + .2)], MT['piedra'], 16, (x, y)); s.torno([(q * .72, t), (q * .72, t + q * 2.2)], MT['oscuro'], 12, (x, y))
        for i in range(8): a = math.pi * i / 4; s.palo((x + q * math.cos(a), y + q * math.sin(a), t), (x + q * math.cos(a), y + q * math.sin(a), t + q * 2.2), q * .16, q * .16, MT['piedra'])
        s.torno([(q * 1.25, t + q * 2.2), (q * 1.25, t + q * 2.5)], MT['piedra'], 16, (x, y)); t2 = t + q * 2.5; s.torno([(q * 1.1 * math.cos(math.pi / 2 * i / 7), t2 + q * 1.2 * math.sin(math.pi / 2 * i / 7)) for i in range(7)] + [(.03, t2 + q * 1.2)], MT[mat], 16, (x, y)); t = t2 + q * 1.2
    e = max(.12, r * .05); s.torno([(e * .4, t - .1), (e, t + e), (e * .3, t + 2 * e), (e * .7, t + 3 * e), (.02, t + 6 * e)], MT['oro'], 10, (x, y)); return t + 6 * e
Es.cupula = cupula
def edificio(k, seed):
    """una pieza del mapa por su clave -> malla a escala real"""
    R = random.Random(seed * 7 + len(k)); rv = R.randrange(5); ti = R.choice('xy4')
    if k in ('casa', 'colonos'): return casa_s(seed, R.uniform(6.6, 7.8), R.uniform(5.4, 6.2), 2 if k == 'casa' else 1, ti, R.random() < .4, R.choice(['', 'e', 'p', '']), rv)
    if k == 'casa2': return casa_s(seed, 6.4, 5.6, 2, ti, False, R.choice(['e', 'l', '']), rv, arco=True)
    if k == 'dospisos': return casa_s(seed, 7.4, 6, 3, ti, True, 'l', rv, arco=True)
    if k == 'esquina': return casa_s(seed, 7, 6.2, 2, '4', True, R.choice(['l', 't']), rv, arco=True)
    if k == 'casataller': s = casa_s(seed, 7, 5.6, 2, ti, False, 't', rv); s.lenia(4.6, 1, 4, 1.8); return s
    if k == 'comercio': s = casa_s(seed, 7.6, 5.8, 2, ti, False, 't', rv, arco=True); s.toldo((3.8, -2.9, 0), Y_, X_, 2.9, 2.55, 3.6, 1.4, 'tela2'); [s.saco(4.5, -1.6 + i * .65) for i in range(5)]; return s
    if k == 'casagremio': s = casa_s(seed, 8, 6.4, 3, '4', False, 'l', rv, arco=True); torrecita(s, 2.4, 1.6, 1.5, 6, 6, MT['sillar']); return s
    if k == 'mansion': s = casa_s(seed, 9, 7, 3, '4', True, 'l', 3, arco=True); torrecita(s, -2.6, 1.6, 1.7, 7, 6.5, MT['sillar']); return s
    if k in ('choza', 'choza2'): return casa_s(seed, 6, 5, 1, ti, k == 'choza2', R.choice(['p', '']), rv)
    if k == 'huerto': return casa_s(seed, 6.2, 4.8, 1, ti, False, 'h', rv)
    if k in ('granja', 'quinta'): s = casa_s(seed, 9, 6.4, 2, 'x', True, 'p', 1); s.tapia([(-4.5, 3.2), (-10.5, 3.2), (-10.5, -8), (4, -8)], 1.2); s.carro(-7.5, -4, .6); s.lenia(-8.6, 1, 6, 2.2); [s.mata((-7 + i, -.5, .3), .4, 'parra', 50) for i in range(3)]; return s
    s = Es(seed); s.tj = 'teja_b' if k in ('almacen', 'granero') else 'teja'; m = MT['revoques'][rv]
    if k in ('granero', 'almacen'):
        w, d, H = (14, 8, 5.6) if k == 'almacen' else (12, 7, 4.6); cuerpo(s, -w / 2, w / 2, -d / 2, d / 2, 0, H, MT['mamp'] if k == 'granero' else MT['revoques'][4], .9); h = s.tejado(-w / 2, w / 2, -d / 2, d / 2, H, 'x', .45); s.hastial(-w / 2, w / 2, -d / 2, d / 2, H, 'x', h, MT['mamp'])
        for i, (o, U, N, l) in enumerate(s.caras(-w / 2, w / 2, -d / 2, d / 2)[:2]): s.puerta(o, U, N, l / 2, 2.6, 2.9, True, 0, 1); [s.ventana(o, U, N, u, H - 1.7, .7, .9, True, luz=False) for u in ((l * .15, l * .85) if i == 0 else (l * .5,)) if not (i and 0)]
        for i in range(-3, 4): s.caja((i * w / 7, -d / 2 - .2, H * .4), (.28, 0, 0), (0, .28, 0), (0, 0, H * .4), MT['piedra']) if abs(i) > 1 else None
        for i in range(9): (s.barril if i % 3 else s.cajon)(w / 2 + .7 + (i // 3) * .75, -d / 2 + .9 + (i % 3) * .85)
        for i in range(5): s.saco(-w / 2 + .6 + i * .6, -d / 2 - .7)
        s.carro(-1.5, -d / 2 - 3, .2); return s
    if k == 'establo':
        w, d, H = 15, 6, 3.4; s.cubo(-w / 2, w / 2, 0, d / 2, 0, H, MT['mamp']); s.cubo(-w / 2, -w / 2 + .5, -d / 2, d / 2, 0, H, MT['mamp']); s.cubo(w / 2 - .5, w / 2, -d / 2, d / 2, 0, H, MT['mamp']); h = s.tejado(-w / 2, w / 2, -d / 2, d / 2, H, 'x', .42); s.hastial(-w / 2, w / 2, -d / 2, d / 2, H, 'x', h, MT['mamp'])
        for i in range(7): x = -w / 2 + w * i / 6; s.palo((x, -d / 2 + .1, 0), (x, -d / 2 + .1, H - .1), .13, .12, MT['madera']); s.cubo(x - .06, x + .06, -d / 2 + .3, 0, 0, 1.3, MT['tabla']) if 0 < i < 6 else None
        s.cerca([(-w / 2, -d / 2), (-w / 2, -d / 2 - 6), (w / 2, -d / 2 - 6), (w / 2, -d / 2)], 1.3)
        for i in range(4): s.torno([(.75, 0), (.8, .5), (.55, 1.0), (.05, 1.3)], MT['heno'], 12, (-5 + i * 1.9, -d / 2 - 1.2 - (i % 2)))
        return s
    if k == 'cuartel':
        w, d = 14, 9; cuerpo(s, -w / 2, w / 2, -d / 2, d / 2, 0, 6.5, MT['sillar'], 1); s.vanos(-w / 2, w / 2, -d / 2, d / 2, 0, 2, 3.2, (0, 2), True); s.tejado(-w / 2, w / 2, -d / 2, d / 2, 6.5, '4', .36)
        s.cubo(-w / 2 - 1, -w / 2 + 4, -d / 2 - 1, -d / 2 + 4, 0, 12, MT['sillar']); almenas(s, -w / 2 - 1, -w / 2 + 4, -d / 2 - 1, -d / 2 + 4, 12); s.banderin(-w / 2 + 1.5, -d / 2 + 1.5, 12, 5); s.estandarte((-w / 2 + 1.5, -d / 2 - 1, 10.6), X_, -Y_, 1.6, 4.8); return s
    if k in ('taller', 'gremio', 'posada'):
        w, d = (13, 8) if k != 'posada' else (14, 9); p = 3 if k == 'posada' else 2; s = casa_s(seed, w, d, p, '4', False, 'l' if k == 'gremio' else 't', 3 if k == 'posada' else 2, 3, True)
        if k == 'gremio': torrecita(s, 0, 1, 2, 6.5, 7, MT['sillar'])
        if k == 'taller': s.chimenea(-w / 2 - 1, 1, 0, 9, .8, MT['ladrillo']); s.lenia(w / 2 + 1.5, 0, 6, 2.4); s.lenia(w / 2 + 3.4, 0, 5, 2.4); s.carro(-3, -d / 2 - 4, .3)
        if k == 'posada': s.M = Matrix.Translation((w / 2 + 3, 0, 0)); s.pergola(-2, 2, -3.5, 3.5); [s.cubo(-1.2, 1.2, y - .4, y + .4, .68, .76, MT['tabla']) for y in (-2, 0, 2)]; s.M = Matrix()
        return s
    if k == 'mercado':
        s.losas(-8, 8, -5.5, 5.5, MT['losa'], 1.2)
        for i in range(4): s.puesto(-5.7 + i * 3.9, 2.6, 2.7, 1.8, 'tela' if i % 2 else 'tela2'); s.puesto(-5.7 + i * 3.9, -2.8, 2.7, 1.8, 'tela2' if i % 2 else 'tela')
        s.carro(9.6, 0, 1.4); return s
    if k == 'plaza':
        s.losas(-7, 7, -6, 6, MT['losa'], 1.1); s.torno([(3, 0), (3, .7), (2.7, .7), (2.7, .45)], MT['piedra'], 24, tapa=False); s.torno([(2.75, .4), (2.75, .5)], MT['agua'], 24); s.torno([(.5, 0), (.35, .8), (.3, 1.9), (1.3, 2.2), (1.35, 2.35), (.25, 2.4), (.2, 3.2), (.02, 3.6)], MT['piedra'], 16)
        for a, b in ((-6, -5), (6, -5), (6, 5), (-6, 5)): s.ciprescito(a, b, 7)
        return s
    if k == 'molino':
        s.torno([(3.3, -.2), (3.1, 1), (2.5, 8.6), (2.7, 8.8)], MT['revoques'][3], 28); s.torno([(3.5, -.3), (3.4, .9)], MT['mamp'], 28); s.capucha([(3, 8.7), (1.6, 10.5), (.05, 12)], MT['teja'], .3, .42, base=MT['madera']); s.puerta((0, -3, 0), X_, -Y_, 0, 1.1, 2.1, True, 0, 1); c = V3((0, -3.4, 8.4)); s.palo((0, 0, 8.4), c, .2, .15, MT['madera'])
        for i in range(4):
            a = math.pi / 4 + i * math.pi / 2; d = V3((math.cos(a), 0, math.sin(a))); q = V3((-d.z, 0, d.x)); s.viga(c, c + d * 6.4, .16, MT['madera'])
            for j in range(9): p = c + d * (1.3 + j * .6); s.viga(p, p + q * 1.3, .06, MT['tabla'])
            s.pol([c + d * 1.4 + q * .1 - Y_ * .05, c + d * 6.2 + q * .1 - Y_ * .05, c + d * 6.2 + q * 1.3 - Y_ * .05, c + d * 1.4 + q * 1.3 - Y_ * .05], [(0, 1, 2, 3)], MT['vela'])
        return s
    return casa_s(seed)
# ---------- muralla y palacio
def almenas(s, x0, x1, y0, y1, z, mat='sillar', a=.9, h=1.15, g=.5):
    for j, (o, U, N, l) in enumerate(s.caras(x0 - .25, x1 + .25, y0 - .25, y1 + .25)):      # cada cara apenas corrida: si dos piedras caen en el mismo lugar justo, la esquina sale negra
        o = o + (U + N + Z_) * (.004 * (j + 1)); s.caja(o + U * l / 2 - N * g / 2 + Z_ * (z + .3), U * l / 2, N * g / 2, Z_ * .4, MT[mat]); n = max(2, round(l / (a * 1.75)))
        for i in range(n): u = l * (i + .5) / n; s.caja(o + U * u - N * g / 2 + Z_ * (z + .7 + h / 2), U * a / 2, N * g / 2, Z_ * h / 2, MT[mat]); s.caja(o + U * u - N * g / 2 + Z_ * (z + .75 + h), U * (a / 2 + .06), N * (g / 2 + .06), Z_ * .06, MT['piedra'])
        k = 0
        while k * .8 + .5 < l - .3: s.caja(o + U * (k * .8 + .5) + N * -.02 + Z_ * (z - .35), U * .14, N * .2, Z_ * .28, MT['piedra']); k += 1
def lienzo(a, b, h=8.5, g=3):
    """tramo de muralla entre dos puntos del mundo, con camino de ronda y almenas afuera"""
    s = Es(int(a.x * 13 + a.y * 7) % 999); a = V3((a.x, a.y, 0)); b = V3((b.x, b.y, 0)); U = (b - a).normalized(); L = (b - a).length; s.M = Matrix.Translation(a) @ Matrix((U, U.cross(-Z_) * -1 if 0 else V3((-U.y, U.x, 0)), Z_)).transposed().to_4x4()
    s.cubo(0, L, -g / 2 + .1, g / 2 - .1, -3, h, MT['mortero']); s.bloques((0, -g / 2, 0), X_, -Y_, L, -.1, h, MT['sillar'], 1.1, .52, .07); s.bloques((L, g / 2, 0), -X_, Y_, L, -.1, h, MT['sillar'], 1.1, .52, .07)
    for q in (-1, 1): s.pol([(0, q * (g / 2 + .9), -.2), (L, q * (g / 2 + .9), -.2), (L, q * g / 2, 2.2), (0, q * g / 2, 2.2)], [(0, 1, 2, 3)[::q]], MT['mamp'])
    s.losas(0, L, -g / 2 + .5, g / 2, MT['losa'], 1, h + .04); s.cubo(0, L, -g / 2 - .22, -g / 2 + .4, h - .1, h + .55, MT['sillar']); n = max(1, round(L / 1.75))
    for i in range(n): u = L * (i + .5) / n; s.cubo(u - .5, u + .5, -g / 2 - .22, -g / 2 + .4, h + .55, h + 1.75, MT['sillar']); s.cubo(u - .56, u + .56, -g / 2 - .28, -g / 2 + .46, h + 1.75, h + 1.88, MT['piedra']); s.cubo(u - .14, u + .14, -g / 2 - .4, -g / 2, h - .55, h - .1, MT['piedra'])
    s.cubo(0, L, g / 2 - .22, g / 2, h, h + .5, MT['sillar']); return s
def torre_m(seed, r=3.6, h=14, bandera=False):
    s = Es(seed); s.torno([(r + 1, -3), (r + 1, 0), (r + .05, 2.6)], MT['mamp'], 32); s.torno([(r - .05, 0), (r - .05, h)], MT['mortero'], 32); s.anillo(r, 0, h, MT['sillar'], 1.0, .52, .07)
    for i in range(26): a = 2 * math.pi * i / 26; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * (r + .22) + Z_ * (h - .35), V3((-d.y, d.x, 0)) * .15, d * .3, Z_ * .32, MT['piedra'])
    s.torno([(r + .5, h), (r + .5, h + 2.0), (r + .1, h + 2.0)], MT['sillar'], 32, tapa=False); s.torno([(r + .58, h + .02), (r + .58, h + .22)], MT['piedra'], 32)
    for i in range(12): a = 2 * math.pi * (i + .5) / 12; d = V3((math.cos(a), math.sin(a), 0)); s.caja(d * (r + .48) + Z_ * (h + 1.15), V3((-d.y, d.x, 0)) * .32, d * .06, Z_ * .5, MT['oscuro'])
    s.capucha([(r + 1.1, h + 1.8), (r * .72, h + 4.6), (r * .3, h + 8), (.06, h + 10.6)], MT['verde'], .44, .56, .06, base=MT['madera']); s.torno([(.12, h + 10.4), (.26, h + 10.7), (.05, h + 11), (.02, h + 11.6)], MT['oro'], 8)
    for z in (4.5, 9): 
        for a in (-2.4, -1.57, -.6, .1): N = V3((math.cos(a), math.sin(a), 0)); s.caja(N * (r + .02) + Z_ * z, V3((-N.y, N.x, 0)) * .13, N * .06, Z_ * .7, MT['oscuro'])
    if bandera: bandera_s(s, 0, 0, h + 11.2, 4)
    return s
def bandera_s(s, x, y, z, h=4, w=3.2, mat='bandera_t'):
    s.palo((x, y, z), (x, y, z + h), .09, .05, MT['madera']); K = 16; J = 5; P = []; T = []; D = RT * .92 + FW * -.38
    for i in range(K + 1): 
        t = i / K; o = D * w * t + V3((D.y, -D.x, 0)) * .22 * math.sin(t * 7) * t; c = .5 * abs(1) * (1 - t * .0)
        for j in range(J + 1): q = j / J; P.append(V3((x, y, z + h - .1 - q * w * .66 - .05 * w * math.sin(t * 5))) + o + V3((D.y, -D.x, 0)) * .05 * w * t * math.sin(q * 3 + t * 9)); T.append((t, 1 - q))
    n = J + 1; F = [(n * i + j, n * i + j + 1, n * (i + 1) + j + 1, n * (i + 1) + j) for i in range(K) for j in range(J)]; s.pol(P, F, MT[mat], True, T)
def puerta_m(agua=False):
    """puerta de la ciudad (eje del paso en Y, hacia afuera -Y); si es de agua, el arco baja al canal"""
    s = Es(5); an = 3.2 if not agua else 5; al = 5; z0 = -4 if agua else 0; H = 12
    for q in (-1, 1): s.cubo(*sorted((q * an, q * (an + 3.2))), -3, 3, z0, H, MT['mortero']); [s.bloques(o, U, N, l, z0, H, MT['sillar'], 1.1, .52, .08) for o, U, N, l in s.caras(*sorted((q * an, q * (an + 3.2))), -3, 3)]
    n = 14
    for i in range(n):     # arco de dovelas y muro por encima
        a = math.pi * i / n; b = math.pi * (i + 1) / n; pa, pb = (-math.cos(a) * an, math.sin(a) * an * .8 + al - 1), (-math.cos(b) * an, math.sin(b) * an * .8 + al - 1)
        s.pol([(pa[0], -3, pa[1]), (pb[0], -3, pb[1]), (pb[0], -3, H), (pa[0], -3, H), (pa[0], 3, pa[1]), (pb[0], 3, pb[1]), (pb[0], 3, H), (pa[0], 3, H)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1)], MT['sillar'])
        s.viga((pa[0] * 1.06, -3.06, pa[1] + .2), (pb[0] * 1.06, -3.06, pb[1] + .2), .3, MT['piedra'], .7)
    s.cubo(-an - 3.1, an + 3.1, -2.9, 2.9, H - .2, H + .06, MT['losa']); almenas(s, -an - 3.2, an + 3.2, -3, 3, H)
    if not agua:
        for q in (-1, 1): s.M = Matrix.Translation((q * (an - .15), -2.4, 0)) @ Matrix.Rotation(q * 1.45, 4, 'Z'); s.cubo(*sorted((0, -q * an * .95)), -.12, .12, 0, al, MT['muelle']); [s.cubo(*sorted((0, -q * an * .95)), -.17, .17, z, z + .16, MT['hierro']) for z in (1, 2.6, 4.2)]; s.M = Matrix()
    else:
        for i in range(9): s.viga((-an + an * 2 * (i + .5) / 9, 0, 3.2), (-an + an * 2 * (i + .5) / 9, 0, 8), .14, MT['hierro'])
        for z in (3.4, 4.6): s.viga((-an, 0, z), (an, 0, z), .14, MT['hierro'])
    for q in (-1, 1): s.estandarte((q * (an + 1.6), -3.1, 10.9), X_, -Y_, 1.9, 5.6); bandera_s(s, q * (an + 1.6), 0, H + 1, 5)
    return s
def nave(s, x0, x1, y0, y1, z0, z1, filas, arc=True, paso=3.4, tej='4', p=.42, T='verde', w=1.15, h=2.3, mat='sillar'):
    """cuerpo de palacio: pilastras, cornisas, hileras de ventanas en arco y techo vidriado"""
    s.cubo(x0, x1, y0, y1, z0, z1, MT[mat]); H = z1 - z0
    for z, g, q in ((z0, .35, 1.1), (z1 - .7, .28, .35), (z1 - .3, .5, .32)) + tuple((z0 + H * i / filas, .2, .28) for i in range(1, filas)): s.cubo(x0 - g, x1 + g, y0 - g, y1 + g, z, z + q, MT['piedra'])
    for o, U, N, l in s.caras(x0, x1, y0, y1)[:2]:
        n = max(1, round(l / paso))
        for i in range(n + 1): u = l * i / n; s.caja(o + U * u + N * .12 + Z_ * (z0 + H / 2), U * .3, N * .2, Z_ * H / 2, MT['piedra'])
        for f in range(filas):
            for i in range(n): s.ventana(o, U, N, l * (i + .5) / n, z0 + H * f / filas + (H / filas - h) * .42, w, h * .8, arc, luz=s.R.random() < .3)
    if tej: return s.tejado(x0, x1, y0, y1, z1, tej, p, T, .6, .42, .6)
def palacio(L=44):
    """palacio del puerto: recinto de sillar con cuatro torres de cúpula, cuerpo central escalonado con la gran cúpula, faro y muelles"""
    s = Es(1); a = L / 2; hc = 13
    s.cubo(-a - 3, a + 3, -a - 3, a + 3, -5, .02, MT['mamp']); s.losas(-a - 3, a + 3, -a - 3, a + 3, MT['losa'], 1.6, .1)
    for (o, U, N, l) in s.caras(-a - 3, a + 3, -a - 3, a + 3)[:2]: s.bloques(o, U, N, l, -3, .05, MT['mamp'], 1.6, .7, .12); s.caja(o + U * l / 2 - N * .25 + Z_ * .22, U * l / 2, N * .4, Z_ * .16, MT['piedra'])
    # recinto: cuerpos perimetrales con patio adentro
    g = 6.5
    for x0, x1, y0, y1, t in ((-a, a, -a, -a + g, 'x'), (-a, a, a - g, a, 'x'), (-a, -a + g, -a + g, a - g, 'y'), (a - g, a, -a + g, a - g, 'y')):
        s.cubo(x0, x1, y0, y1, 0, hc, MT['sillar']); s.cubo(x0 - .3, x1 + .3, y0 - .3, y1 + .3, hc - .5, hc, MT['piedra']); s.cubo(x0 - .25, x1 + .25, y0 - .25, y1 + .25, 0, 1.4, MT['mamp']); s.tejado(x0 + 1, x1 - 1, y0 + 1, y1 - 1, hc + .3, t, .5, 'verde', .3, .42, .6)
    for (o, U, N, l) in s.caras(-a, a, -a, a)[:2]:
        s.caja(o + U * l / 2 + Z_ * (hc + .4) + N * .05, U * l / 2, N * .3, Z_ * .45, MT['sillar']); n = 26
        for i in range(n): s.caja(o + U * (l * (i + .5) / n) + Z_ * (hc + 1.4) + N * .05, U * .5, N * .3, Z_ * .6, MT['sillar'])
        n = 9
        for i in range(n):
            u = l * (i + .5) / n; s.caja(o + U * (l * i / n) + N * .3 + Z_ * hc * .46, U * .55, N * .45, Z_ * hc * .46, MT['piedra']) if i else None
            if N.x and i == n // 2 or abs(i - n / 2 + .5) < .6 and N.x: continue
            s.ventana(o, U, N, u, 8.2, 1.2, 2, True, luz=s.R.random() < .4); s.ventana(o, U, N, u, 3.2, .7, 1.2, True, luz=False)
    # portal hacia el muelle (+X)
    s.cubo(a - .5, a + 2.2, -5, 5, 0, 17, MT['sillar']); s.puerta((a + 2.2, 0, 0), Y_, X_, 0, 4.6, 5.4, True, .3, 4); s.cubo(a - .6, a + 2.5, -5.3, 5.3, 16.6, 17.1, MT['piedra']); s.tejado(a - .4, a + 2.2, -5, 5, 17.1, 'x', .9, 'verde', .3)
    for q in (-1, 1): s.estandarte((a + 2.2, q * 3.6, 14.6), Y_, X_, 2.1, 7); torrecita(s, a + .8, q * 5.6, 1.5, 0, 20, MT['sillar'])
    s.estandarte((a + 2.2, 0, 15.9), Y_, X_, 3.2, 7.2); [s.estandarte((x, -a - .55, 11.8), X_, -Y_, 1.9, 5.6) for x in (-12.2, -4.9, 4.9, 12.2)]
    # torres de esquina con cúpula
    for x, y in ((-a, -a), (a, -a), (-a, a), (a, a)):
        r = 4.6; h = 23; s.torno([(r + 1.3, -4), (r + 1.1, 0), (r, 3.5)], MT['mamp'], 40, (x, y)); s.torno([(r - .06, 0), (r - .06, h)], MT['mortero'], 40, (x, y)); s.anillo(r, 0, h, MT['sillar'], 1.2, .56, .08, (x, y))
        for z in (9, 16, h - .5): s.torno([(r + .1, z), (r + .4, z + .15), (r + .4, z + .5), (r + .1, z + .6)], MT['piedra'], 40, (x, y))
        for z in (11, 17.8):
            for an in (-2.6, -1.9, -1.2, -.5, .2): N = V3((math.cos(an), math.sin(an), 0)); s.ventana(V3((x, y, 0)) + N * (r + .02), (-N.y, N.x, 0), N, 0, z, .8, 1.9, True, luz=s.R.random() < .4)
        top = s.cupula(x, y, r + .25, h + .1, 'verde', True, 1.05); bandera_s(s, x, y, top - 1, 6, 4.4)
    # cuerpo central escalonado
    nave(s, -15, 15, -13, 13, 0, 21, 3, paso=3.6, tej='4', p=.3); nave(s, -10.5, 10.5, -10.5, 10.5, 21, 29, 1, paso=3.4, tej=None, h=3.4, w=1.3); s.cubo(-11, 11, -11, 11, 29, 29.3, MT['losa']); almenas(s, -10.5, 10.5, -10.5, 10.5, 29)
    for x, y in ((-10.5, -10.5), (10.5, -10.5), (-10.5, 10.5), (10.5, 10.5)): torrecita(s, x, y, 2.2, 0, 34, MT['sillar'])
    for x0, x1, y0, y1 in ((-6, 6, -17.5, -12), (14, 19, -6, 6)): nave(s, x0, x1, y0, y1, 0, 17, 2, paso=3, tej='y' if y0 < -12 else 'x', p=.75)
    r = 8.6; z = 29; s.torno([(r, z), (r, z + 9)], MT['sillar'], 48); s.torno([(r + .5, z + .3), (r + .5, z + 1.2)], MT['piedra'], 48); s.torno([(r + .2, z + 8), (r + .75, z + 8.3), (r + .75, z + 9), (r, z + 9.1)], MT['piedra'], 48)
    for i in range(20):
        an = 2 * math.pi * i / 20; N = V3((math.cos(an), math.sin(an), 0)); q = 2 * math.pi * (i + .5) / 20; s.torno([(.42, z + 1.2), (.34, z + 1.6), (.34, z + 7.4), (.5, z + 8)], MT['piedra'], 10, ((r + .35) * math.cos(q), (r + .35) * math.sin(q)))
        s.ventana(N * (r + .02), (-N.y, N.x, 0), N, 0, z + 2.2, 1.15, 3.6, True, luz=i % 3 == 0)
    top = s.cupula(0, 0, r + .5, z + 9.1, 'verde', True, 1.08); bandera_s(s, 0, 0, top - 1.5, 10, 7.5)
    return s
def faro():
    s = Es(4); s.cubo(-6, 6, -6, 6, -5, .8, MT['mamp']); s.torno([(5.6, .5), (5.2, 3), (4.6, 5)], MT['mamp'], 40); R_ = lambda z: 4.5 - 1.4 * (z - 4) / 34
    s.torno([(R_(4) - .06, 4), (R_(38) - .06, 38)], MT['mortero'], 40); s.anillo(4.5, 4, 38, MT['sillar'], 1.2, .58, .08, rf=R_)
    for z in (14, 26, 37.4): r = R_(z); s.torno([(r + .05, z), (r + .55, z + .3), (r + .55, z + .8), (r + .1, z + 1)], MT['piedra'], 40)
    for z in (7, 17, 29):
        for an in (-2.2, -.9, .2): N = V3((math.cos(an), math.sin(an), 0)); s.ventana(N * (R_(z) + .05), (-N.y, N.x, 0), N, 0, z, 1, 2.2, True, luz=True)
    s.torno([(3.2, 38), (4.7, 39), (4.7, 39.5)], MT['piedra'], 40)
    for i in range(24): a = 2 * math.pi * i / 24; s.palo((4.5 * math.cos(a), 4.5 * math.sin(a), 39.5), (4.5 * math.cos(a), 4.5 * math.sin(a), 40.6), .07, .07, MT['hierro'])
    s.torno([(4.42, 40.55), (4.58, 40.55), (4.58, 40.7), (4.42, 40.7)], MT['hierro'], 32, tapa=False); s.torno([(2.2, 39.5), (2.2, 44)], MT['vidrio'], 20)
    for i in range(10): a = 2 * math.pi * i / 10; s.palo((2.45 * math.cos(a), 2.45 * math.sin(a), 39.5), (2.45 * math.cos(a), 2.45 * math.sin(a), 44), .16, .16, MT['piedra'])
    s.torno([(3, 44), (3, 44.5)], MT['piedra'], 32); s.torno([(2.9 * math.cos(math.pi / 2 * i / 9), 44.5 + 3 * math.sin(math.pi / 2 * i / 9)) for i in range(9)] + [(.1, 47.5), (.3, 47.9), (.05, 48.4), (.02, 50)], MT['oro'], 32); return s
def muelle(L, W, pil=3):
    s = Es(8); n = int(L / .34)
    for i in range(n): s.cubo(-W / 2 + s.R.uniform(-.12, .12), W / 2 + s.R.uniform(-.12, .12), i * L / n, (i + .93) * L / n, -.12 + s.R.uniform(-.02, .02), .02, MT['muelle'])
    for q in (-1, 1): s.cubo(q * W * .38 - .14, q * W * .38 + .14, 0, L, -.45, -.12, MT['madera'])
    for i in range(int(L / pil) + 1):
        for q in (-1, 1): y = min(L - .2, i * pil + .2); s.palo((q * W * .47, y, -6), (q * W * .47, y, .95 if i % 2 == 0 else .1), .2, .18, MT['madera'])
    for i in range(4): (s.barril if i % 2 else s.cajon)(s.R.uniform(-W * .3, W * .3), L * (.2 + .2 * i))
    return s
def grua():
    s = Es(2); s.losas(-1.6, 1.6, -1.6, 1.6, MT['piedra'], .8, .3); s.palo((0, 0, 0), (0, 0, 7), .26, .2, MT['madera']); s.viga((0, 0, 4.4), (0, -6.5, 9), .3, MT['madera']); s.viga((0, 0, 6.9), (0, -6.4, 9), .07, MT['arpillera']); s.viga((0, 1.6, .3), (0, 0, 5), .2, MT['madera']); s.palo((0, -6.4, 9), (0, -6.4, 3), .03, .03, MT['arpillera']); s.cajon(0, -6.4, 1.1, 2.2); return s
