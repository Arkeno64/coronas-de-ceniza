# Fondo vivo del menú: constructor de mallas y materiales. Medidas en metros, z arriba.
# Cada teja, piedra o tabla es una pieza suelta: el material le da a cada una su propio tono (Random Per Island).
import bpy, math, random, os
from mathutils import Vector, Matrix, Euler
AQUI = os.path.dirname(os.path.abspath(__file__)); TEX = AQUI + '/../mapa/tex/'
AZ, EL = 45.0, 34.0          # cámara ortográfica fija, compartida por ciudad y gente
SOL = Vector((-1, .28, .74))  # hacia el sol, en ejes de pantalla (derecha, fondo, arriba)
RT = Vector((math.sqrt(.5), math.sqrt(.5), 0)); FW = Vector((-math.sqrt(.5), math.sqrt(.5), 0))
def S(a, b, z=0): return RT * a + FW * b + Vector((0, 0, z))      # pantalla -> mundo
def iS(p): p = Vector((p[0], p[1], 0)); return p.dot(RT), p.dot(FW)
def lin(h):
    h = h.lstrip('#'); f = lambda v: ((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)

def escena(muestras=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = muestras
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transmission_bounces = 2
    c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.caustics_reflective = c.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.use_persistent_data = True
    return s
def camara(s, a, b, ancho, rx, ry):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    c.type = 'ORTHO'; c.ortho_scale = ancho; c.clip_start = 1; c.clip_end = 500
    e = math.radians(EL); d = -FW * math.cos(e) + Vector((0, 0, math.sin(e)))
    o.location = S(a, b) + d * 200; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.resolution_x = rx; s.render.resolution_y = ry; s.render.resolution_percentage = 100
def luz(s, sol=5.4, color=(1, .84, .64), cielo=(.56, .66, .86), fuerza=.75):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = sol; l.angle = .012; l.color = color
    o = bpy.data.objects.new('sol', l); d = S(SOL.x, SOL.y, SOL.z).normalized()
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; n = w.node_tree.nodes['Background']
    n.inputs[0].default_value = cielo + (1,); n.inputs[1].default_value = fuerza

def aov(m, mascara=(0, 0, 0)):       # datos por píxel: R = altura sobre el suelo, G = follaje, B = ventana
    N = m.node_tree.nodes; L = m.node_tree.links; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0])
    k = N.new('ShaderNodeMapRange'); k.inputs['From Min'].default_value = -2; k.inputs['From Max'].default_value = 30; L.new(s.outputs[2], k.inputs['Value'])
    c = N.new('ShaderNodeCombineXYZ'); L.new(k.outputs[0], c.inputs[0]); c.inputs[1].default_value = mascara[1]; c.inputs[2].default_value = mascara[2]
    a = N.new('ShaderNodeOutputAOV'); a.aov_name = 'masc'; L.new(c.outputs[0], a.inputs[0])
NIEVE = [False]
def material(nombre, tonos, rug=.85, metal=0, bump=.25, esc=6, suciedad=.5, emite=0, mascara=(0, 0, 0), trans=0, nieve=None, variar=.25):
    """tonos: 1 a 4 colores repartidos por pieza. mascara -> AOV (follaje, ventana, agua)."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; P = N['Principled BSDF']
    def nd(k, **a):
        n = N.new(k)
        for q, v in a.items(): setattr(n, q, v)
        return n
    g = nd('ShaderNodeNewGeometry'); r = nd('ShaderNodeValToRGB'); e = r.color_ramp
    while len(e.elements) < len(tonos): e.elements.new(.5)
    for i, c in enumerate(tonos): e.elements[i].position = i / max(1, len(tonos) - 1); e.elements[i].color = lin(c)
    if len(tonos) == 1: e.elements[1].color = lin(tonos[0])
    L.new(g.outputs['Random Per Island'], r.inputs[0])
    no = nd('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = esc; no.inputs['Detail'].default_value = 6; no.inputs['Roughness'].default_value = .65
    co = nd('ShaderNodeTexCoord'); L.new(co.outputs['Object'], no.inputs['Vector'])
    mr = nd('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
    mr.inputs['To Min'].default_value = 1 - variar; mr.inputs['To Max'].default_value = 1 + variar; L.new(no.outputs[0], mr.inputs['Value'])
    mu = nd('ShaderNodeVectorMath', operation='SCALE'); L.new(r.outputs[0], mu.inputs[0]); L.new(mr.outputs[0], mu.inputs['Scale']); col = mu.outputs[0]
    sp = nd('ShaderNodeSeparateXYZ')
    if suciedad:      # salpicado de tierra cerca del suelo
        L.new(g.outputs['Position'], sp.inputs[0]); d = nd('ShaderNodeMapRange'); d.inputs['From Min'].default_value = 0; d.inputs['From Max'].default_value = 1.6
        d.inputs['To Min'].default_value = suciedad; d.inputs['To Max'].default_value = 0; L.new(sp.outputs[2], d.inputs['Value'])
        mm = nd('ShaderNodeMath', operation='MULTIPLY'); L.new(d.outputs[0], mm.inputs[0]); L.new(mr.outputs[0], mm.inputs[1])
        mx = nd('ShaderNodeMix', data_type='RGBA'); L.new(mm.outputs[0], mx.inputs[0]); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = lin('#4a3a28'); col = mx.outputs[2]
    if nieve is None: nieve = NIEVE[0]
    if nieve:
        sn = nd('ShaderNodeSeparateXYZ'); L.new(g.outputs['True Normal'], sn.inputs[0]); ad = nd('ShaderNodeMath', operation='MULTIPLY_ADD')
        L.new(no.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .55; L.new(sn.outputs[2], ad.inputs[2])
        sr = nd('ShaderNodeMapRange'); sr.inputs['From Min'].default_value = .86; sr.inputs['From Max'].default_value = .98; L.new(ad.outputs[0], sr.inputs['Value'])
        mx = nd('ShaderNodeMix', data_type='RGBA'); L.new(sr.outputs[0], mx.inputs[0]); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = (.82, .86, .93, 1); col = mx.outputs[2]
    L.new(col, P.inputs['Base Color']); P.inputs['Roughness'].default_value = rug; P.inputs['Metallic'].default_value = metal
    if bump:
        b = nd('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .06; L.new(no.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal'])
    if emite:
        L.new(col, P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = emite
    if trans:
        tr = nd('ShaderNodeBsdfTranslucent'); L.new(col, tr.inputs[0]); ms = nd('ShaderNodeMixShader'); ms.inputs[0].default_value = trans
        L.new(P.outputs[0], ms.inputs[1]); L.new(tr.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], N['Material Output'].inputs[0])
    aov(m, mascara)
    return m

def material_tela(nombre, archivo):       # tela pintada (imagen con UV), deja pasar algo de luz
    m = bpy.data.materials.new(nombre); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']; i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(archivo); i.extension = 'EXTEND'
    L.new(i.outputs[0], P.inputs['Base Color']); P.inputs['Roughness'].default_value = .8; w = N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 14; b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .03; L.new(w.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal'])
    t = N.new('ShaderNodeBsdfTranslucent'); L.new(i.outputs[0], t.inputs[0]); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .15; L.new(P.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], N['Material Output'].inputs[0]); aov(m); return m

class Malla:
    def __init__(s, seed=0): s.v = []; s.f = []; s.mi = []; s.ms = []; s.sm = []; s.R = random.Random(seed); s.M = Matrix(); s.uv = {}
    def m(s, mat):
        if mat not in s.ms: s.ms.append(mat)
        return s.ms.index(mat)
    def pol(s, pts, caras, mat, suave=False, uv=None):     # uv: una coordenada por punto
        n = len(s.v); M = s.M; s.v += [tuple(M @ Vector(p)) for p in pts]; k = s.m(mat)
        ya = set()      # una cara puesta al derecho y al revés sobre los mismos puntos anula sus normales y sale negra: va una sola, que se ve de los dos lados
        for c in caras:
            if len(caras) > 1 and (q := frozenset(c)) in ya: continue
            if len(caras) > 1: ya.add(q)
            if uv: s.uv[len(s.f)] = [uv[i] for i in c]
            s.f.append([n + i for i in c]); s.mi.append(k); s.sm.append(suave)
    CJ = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    def caja(s, c, X, Y, Z, mat):          # centro y tres semiejes (vectores)
        c = Vector(c); X = Vector(X); Y = Vector(Y); Z = Vector(Z)
        s.pol([c - X - Y - Z, c + X - Y - Z, c + X + Y - Z, c - X + Y - Z, c - X - Y + Z, c + X - Y + Z, c + X + Y + Z, c - X + Y + Z], s.CJ, mat)
    def cubo(s, x0, x1, y0, y1, z0, z1, mat): s.caja(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), ((x1 - x0) / 2, 0, 0), (0, (y1 - y0) / 2, 0), (0, 0, (z1 - z0) / 2), mat)
    def viga(s, a, b, g, mat, g2=None):     # tabla o palo entre dos puntos
        a = Vector(a); b = Vector(b); d = b - a
        if d.length < 1e-4: return
        X = d / 2; up = Vector((0, 0, 1)) if abs(d.normalized().z) < .95 else Vector((1, 0, 0)); Y = d.cross(up).normalized() * g / 2; Z = Y.cross(d).normalized() * (g2 or g) / 2
        s.caja((a + b) / 2, X, Y, Z, mat)
    def torno(s, perfil, mat, n=20, c=(0, 0), suave=True, tapa=True):    # perfil [(r,z)]
        P = []; F = []
        for r, z in perfil:
            for i in range(n): a = 2 * math.pi * i / n; P.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a), z))
        for j in range(len(perfil) - 1):
            for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        s.pol(P, F, mat, suave)
        if tapa: s.pol(P[-n:], [tuple(range(n))], mat); s.pol(P[:n], [tuple(range(n))[::-1]], mat)
    def palo(s, a, b, r0, r1, mat, n=7):
        a = Vector(a); b = Vector(b); d = (b - a).normalized(); X = d.orthogonal().normalized(); Y = d.cross(X); P = []
        for p, r in ((a, r0), (b, r1)):
            for i in range(n): t = 2 * math.pi * i / n; P.append(p + (X * math.cos(t) + Y * math.sin(t)) * r)
        s.pol(P, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n)), tuple(range(n))[::-1]], mat, True)
    # ---- muros
    def bloques(s, o, U, N, largo, z0, z1, mat, bl=.62, bh=.3, sal=.06, huecos=(), alto=None):
        """hiladas de piedra sobre un muro; huecos = [(u0,u1,z0,z1)]; alto(u) recorta hastiales"""
        o = Vector(o); U = Vector(U).normalized(); N = Vector(N).normalized(); R = s.R; nz = max(1, round((z1 - z0) / bh)); h = (z1 - z0) / nz
        for k in range(nz):
            z = z0 + k * h; u = -R.random() * bl * .8
            while u < largo:
                w = bl * R.uniform(.65, 1.35); a, b = max(0, u), min(largo, u + w); u += w
                if alto:
                    while b - a > .05 and alto(a) < z + h * .7: a += .08
                    while b - a > .05 and alto(b) < z + h * .7: b -= .08
                tr = [(a, b)]
                for h0, h1, hz0, hz1 in huecos:
                    if z + h * .6 > hz0 and z + h * .4 < hz1:
                        q = []
                        for x, y in tr:
                            if x < h0: q.append((x, min(y, h0)))
                            if y > h1: q.append((max(x, h1), y))
                        tr = [p for p in q if p[1] > p[0]]
                for x, y in tr:
                    if y - x < .07: continue
                    e = sal * R.uniform(.35, 1.25); c = o + U * ((x + y) / 2) + N * (e / 2 - .06) + Vector((0, 0, z + h / 2))
                    s.caja(c, U * ((y - x) / 2 - .013), N * (e / 2 + .06), Vector((0, 0, h / 2 - .013)), mat)
    def anillo(s, r, z0, z1, mat, bl=.6, bh=.3, sal=.06, c=(0, 0), rf=None, huecos=()):
        R = s.R; nz = max(1, round((z1 - z0) / bh)); h = (z1 - z0) / nz
        for k in range(nz):
            z = z0 + (k + .5) * h; rr = rf(z) if rf else r; n = max(6, round(2 * math.pi * rr / bl)); f0 = R.random()
            for i in range(n):
                a = 2 * math.pi * (i + f0) / n
                if any(abs((a - ha + math.pi) % (2 * math.pi) - math.pi) < hw / rr and hz0 < z < hz1 for ha, hw, hz0, hz1 in huecos): continue
                d = Vector((math.cos(a), math.sin(a), 0)); T = Vector((-d.y, d.x, 0)); e = sal * R.uniform(.3, 1.3)
                s.caja(Vector((c[0], c[1], z)) + d * (rr + e / 2 - .06), T * (math.pi * rr / n - .014), d * (e / 2 + .06), Vector((0, 0, h / 2 - .014)), mat)
    # ---- techos: tejas una por una
    def faldon(s, e0, e1, c0, c1, mat, tw=.34, tl=.5, g=.05, comba=0, base=None):
        """entre la línea del alero e0-e1 y la de cumbrera c0-c1 (pueden ser de distinto largo); comba = techo curvo"""
        e0, e1, c0, c1 = map(Vector, (e0, e1, c0, c1)); R = s.R
        def P(u, t):
            a = e0.lerp(c0, t); b = e1.lerp(c1, t); p = a.lerp(b, u); p.z -= comba * math.sin(math.pi * t) * (1 - .25 * t); return p
        alto = ((c0 + c1) / 2 - (e0 + e1) / 2).length; nf = max(2, round(alto / tl)); 
        if base:
            Q = [P(u, k / 8) - Vector((0, 0, .1)) for k in range(9) for u in (0, 1)]; s.pol(Q, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(8)], base)
        for k in range(nf):
            t0 = k / nf; t1 = (k + 1.45) / nf; L = (e1 - e0).length * (1 - t0) + (c1 - c0).length * t0; n = max(1, round(L / tw)); off = .5 * (k % 2)
            for i in range(n + (k % 2)):
                u0 = max(0, (i - off) / n); u1 = min(1, (i + 1 - off) / n)
                if u1 - u0 < .15 / n: continue
                a = P(u0, t0); b = P(u1, t0); c = P((u0 + u1) / 2, min(1.03, t1)); m = (a + b) / 2
                V = c - m; U = (b - a); nr = U.cross(V)
                if nr.length < 1e-6: continue
                nr.normalize(); 
                if nr.z < 0: nr = -nr
                j = R.uniform(-.02, .02); V = V * (1 + R.uniform(-.05, .1)); U = U * .485
                C = m + V / 2 + nr * (g * .9 + j * .6) ; tilt = nr * g * .8
                s.caja(C, U, V / 2 - tilt, nr * g / 2, mat)
    def capucha(s, perfil, mat, tw=.34, tl=.42, g=.05, c=(0, 0), base=None, n0=5):
        """techo de revolución (cono, cúpula, aguja): perfil [(r,z)] de abajo a arriba"""
        R = s.R; seg = [0]
        for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]): seg.append(seg[-1] + math.hypot(r1 - r0, z1 - z0))
        T = seg[-1]
        def at(d):
            d = max(0, min(T, d))
            for i in range(len(seg) - 1):
                if d <= seg[i + 1] + 1e-9: q = (d - seg[i]) / max(1e-6, seg[i + 1] - seg[i]); return perfil[i][0] + (perfil[i + 1][0] - perfil[i][0]) * q, perfil[i][1] + (perfil[i + 1][1] - perfil[i][1]) * q
        if base: s.torno([(max(.01, r - .09), z - .05) for r, z in perfil], base, 24, c)
        nf = max(3, round(T / tl))
        for k in range(nf):
            r0, z0 = at(T * k / nf); r1, z1 = at(T * (k + 1.4) / nf); n = max(n0, round(2 * math.pi * r0 / tw))
            for i in range(n):
                a = 2 * math.pi * (i + .5 * (k % 2)) / n; d = Vector((math.cos(a), math.sin(a), 0)); U = Vector((-d.y, d.x, 0))
                A = Vector((c[0], c[1], z0)) + d * r0; B = Vector((c[0], c[1], z1)) + d * r1; V = B - A
                if V.length < 1e-4: continue
                nr = V.cross(U).normalized(); nr = nr if nr.dot(d) + nr.z > 0 else -nr
                w0 = math.pi * r0 / n * .97; w1 = max(.01, math.pi * r1 / n * .97); q = g * R.uniform(.7, 1.3)
                P = [A - U * w0 + nr * q, A + U * w0 + nr * q, B + U * w1, B - U * w1, A - U * w0 + nr * q * 2.1, A + U * w0 + nr * q * 2.1, B + U * w1 + nr * q, B - U * w1 + nr * q]
                s.pol(P, s.CJ, mat)
    def fin(s, nombre):
        me = bpy.data.meshes.new(nombre); me.from_pydata(s.v, [], s.f)
        for m in s.ms: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.mi); me.polygons.foreach_set('use_smooth', s.sm); me.update()
        if s.uv:
            L = me.uv_layers.new(name='UVMap').data
            for i, q in s.uv.items():
                for j, c in zip(me.polygons[i].loop_indices, q): L[j].uv = c
        return me
def poner(s, me, p, rot=0, k=1):
    o = bpy.data.objects.new(me.name, me); o.location = p; o.rotation_euler = (0, 0, rot); o.scale = (k, k, k) if not isinstance(k, tuple) else k; s.collection.objects.link(o); return o
