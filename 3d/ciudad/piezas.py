# Piezas sueltas para «Ver ciudad» (Saltmar): cada edificio, tramo de muralla, árbol y tipo de suelo sale por separado,
# con la cámara y el sol de 3d/menu/mini.py. ciudad3.js las vuelve a armar en la pantalla según la ciudad de cada partida.
# Por pieza: l.png (con sol), s.png (en sombra), d.npy (altura y ventanas) y z.npy (altura vista desde el sol, para las sombras).
# uso: python piezas.py <salida> <reino> [filtro por nombre ...]      después: python atlas.py <salida> <suelos> <reino>
# Cada reino que no es Saltmar trae sus modelos en <reino>.py (materiales_r, pieza, palacio, torre_m, puerta_r...); lo neutro (árboles, animales,
# botes, trastos: COMUN) no se vuelve a hacer: se copia de las piezas de Saltmar.
import sys, os, json, time; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_ + '/../menu']
import base; base.EL = 38.3; import numpy as np, bmesh, OpenEXR
def aov(m, mascara=(0, 0, 0)):      # R = altura en metros, B = ventana
    N = m.node_tree.nodes; L = m.node_tree.links; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); c = N.new('ShaderNodeCombineXYZ'); L.new(s.outputs[2], c.inputs[0]); c.inputs[2].default_value = mascara[2]; a = N.new('ShaderNodeOutputAOV'); a.aov_name = 'masc'; L.new(c.outputs[0], a.inputs[0])
base.aov = aov
import edificios; edificios.aov = aov
import saltmar; saltmar.aov = aov
from saltmar import *; import flora
def mastil(s, x, y, z, h=4, w=3.2, mat=None): s.palo((x, y, z), (x, y, z + h), .09, .05, MT['madera']); s.mastil.append(tuple(s.M @ V3((x, y, z + h))) + (w,))       # el paño lo mueve el navegador
saltmar.bandera_s = mastil; globals()['bandera_s'] = mastil
REINO = (sys.argv[2:] or ['saltmar'])[0]; COMUN = ('frondoso', 'pino', 'cipres', 'olivo', 'arbusto', 'roca', 'parva', 'trasto', 'corral', 'muelle', 'grua', 'bolardo', 'bote', 'puente', 'aspas')
SE, CE = math.sin(math.radians(38.3)), math.cos(math.radians(38.3)); PX = 22; SX = 7; LX, LY = SOL.x / SOL.z, SOL.y / SOL.z

# ---------- edificios que faltaban
def capilla(): s = casa_s(3, 7, 11, 2, 'y', False, '', 3, 3.2, True); torrecita(s, -2.2, -4.2, 1.5, 0, 14, MT['sillar']); return s
def templo():
    s = Es(6); s.tj = 'verde'; s.cubo(-9.5, 9.5, -8.5, 8.5, 0, .5, MT['piedra']); nave(s, -8, 8, -6.5, 6.5, .5, 9, 1, paso=3.2, h=4, tej='4', p=.3); s.torno([(4.6, 9), (4.6, 13)], MT['sillar'], 40)
    for i in range(12): a = 2 * math.pi * i / 12; N = V3((math.cos(a), math.sin(a), 0)); s.ventana(N * 4.62, (-N.y, N.x, 0), N, 0, 10.2, .9, 1.9, True, luz=i % 2 == 0)
    s.cupula(0, 0, 4.9, 13, 'verde', True)
    for i in range(6): s.torno([(.5, .5), (.38, .8), (.34, 6.2), (.55, 6.7)], MT['piedra'], 14, (-6.5 + i * 2.6, -8))
    s.cubo(-7.4, 7.4, -8.5, -6.4, 6.7, 7.4, MT['piedra']); s.tejado(-7.4, 7.4, -8.6, -6.2, 7.5, 'y', .3, 'verde'); return s
def academia():
    s = Es(8); nave(s, -8, 8, -5.5, 5.5, 0, 9, 2, paso=2.8, tej='4', T='teja', p=.34); torrecita(s, 5.6, 3, 2, 8, 8.5, MT['sillar'])
    for q in (-1, 1): s.estandarte((q * 4.2, -6, 8.2), X_, -Y_, 1.3, 3.6); s.ciprescito(q * 9.6, -4, 7)
    s.puerta((0, -5.9, 0), X_, -Y_, 0, 1.7, 2.7, True, 0, 2); return s
def fortin():
    s = Es(9); s.cubo(-9, 9, -8, 8, 0, 9, MT['mortero']); [s.bloques(o, U, N, l, 0, 9, MT['sillar'], 1.1, .52, .07) for o, U, N, l in s.caras(-9, 9, -8, 8)[:2]]; almenas(s, -9, 9, -8, 8, 9); nave(s, -5, 5, -4, 4, 9, 14, 1, paso=2.6, tej='4', p=.4)
    for x, y in ((-9, -8), (9, -8), (-9, 8), (9, 8)): s.torno([(3.3, 0), (2.7, 2.4)], MT['mamp'], 28, (x, y)); s.torno([(2.55, 0), (2.55, 13)], MT['mortero'], 28, (x, y)); s.anillo(2.6, 0, 13, MT['sillar'], 1, .52, .07, (x, y)); s.capucha([(3.3, 12.9), (1.8, 15.6), (.05, 18.6)], MT['verde'], .4, .5, .06, (x, y), MT['madera'])
    s.puerta((0, -8.05, 0), X_, -Y_, 0, 2.8, 3.6, True, 0, 2); [s.estandarte((q * 4, -8.2, 8), X_, -Y_, 1.6, 4.6) for q in (-1, 1)]; mastil(s, 0, 0, 16.6, 4.5, 3.4); return s
def torre_v():
    s = Es(12); s.cubo(-3, 3, -3, 3, 0, 1.2, MT['mamp']); s.cubo(-2.5, 2.5, -2.5, 2.5, 0, 17, MT['mortero']); [s.bloques(o, U, N, l, 0, 17, MT['sillar'], 1, .52, .07) for o, U, N, l in s.caras(-2.5, 2.5, -2.5, 2.5)]; almenas(s, -2.5, 2.5, -2.5, 2.5, 17)
    for z in (5, 10, 14.2): s.ventana((-2.5, -2.55, 0), X_, -Y_, 2.5, z, .7, 1.6, True, luz=True); s.ventana((2.55, -2.5, 0), Y_, X_, 2.5, z, .7, 1.6, True, luz=False)
    s.tejado(-1.8, 1.8, -1.8, 1.8, 19.2, '4', .8, 'verde'); s.cubo(-1.7, 1.7, -1.7, 1.7, 17, 19.2, MT['sillar']); mastil(s, 0, 0, 20.4, 3.6, 2.8); return s
def villa():      # centro de las ciudades que no son capital: casa del puerto con cúpula
    s = Es(14); s.losas(-13, 13, -12, 12, MT['losa'], 1.4, .08); nave(s, -9.5, 9.5, -7.5, 7.5, 0, 12.5, 2, paso=3.1, tej='4', p=.32); nave(s, -5, 5, -5, 5, 12.5, 18, 1, paso=2.5, tej=None, h=2.6); s.cubo(-5.4, 5.4, -5.4, 5.4, 18, 18.3, MT['losa']); t = s.cupula(0, 0, 4.9, 18.3, 'verde', True, 1.05); mastil(s, 0, 0, t - .8, 5, 4)
    for q in (-1, 1): torrecita(s, q * 9.4, -7.4, 1.8, 0, 17, MT['sillar']); s.estandarte((q * 4.6, -7.95, 11), X_, -Y_, 1.7, 5.2); s.ciprescito(q * 11.6, -10.4, 7.5)
    nave(s, -3.2, 3.2, -10.5, -7, 0, 10, 1, paso=6.4, h=.1, tej='y', p=.6); s.puerta((0, -10.95, 0), X_, -Y_, 0, 2.6, 3.8, True, 0, 3); s.torno([(1.9, .1), (1.9, .7), (1.6, .7), (1.6, .4)], MT['piedra'], 20, (9.5, -10.2)); s.torno([(1.65, .4), (1.65, .5)], MT['agua'], 20, (9.5, -10.2)); return s
def astillero():
    s = Es(15); s.tj = 'teja_b'; w, d = 17, 8
    for i in range(6): [s.palo((-w / 2 + w * i / 5, y, 0), (-w / 2 + w * i / 5, y, 6), .24, .2, MT['madera']) for y in (0, d)]
    s.tejado(-w / 2, w / 2, 0, d, 6, 'x', .42); s.cubo(-w / 2, w / 2, d - .2, d + .1, 0, 5.8, MT['mamp']); s.bote(0, -5, 0, 13, .9, False)
    for x in (-4.5, -1.5, 1.5, 4.5): [s.palo((x, -5 + q * 2.6, 0), (x, -5 + q * .9, 1.5), .1, .1, MT['madera']) for q in (-1, 1)]
    s.lenia(-7.5, -5, 4, 1.9); s.lenia(7.8, -4.6, 4, 1.9); [s.barril(-6 + i * .8, 2) for i in range(4)]; return s
def pieza(k, v):
    if k in ('capilla', 'templo', 'academia', 'fortin', 'villa', 'astillero'): return globals()[k]()
    if k == 'torre': return torre_v()
    if k == 'espias': s = edificio('esquina', 77); mastil(s, 0, 0, 8, 2, 1.4); return s
    if k == 'puerto': s = edificio('almacen', 21); s.palo((-9, -5, 0), (-9, -5, 7), .24, .2, MT['madera']); s.viga((-9, -5, 4.4), (-9, -10, 8), .28, MT['madera']); return s
    if k == 'ribera': return edificio('casa2', 30 + v)
    if k == 'albergue': return edificio('dospisos', 25 + v)
    return edificio(k, 10 + v)

puerta_r = lambda: puerta_m(False); VILLAS = 1
if REINO != 'saltmar':
    import importlib; RM = importlib.import_module(REINO); [setattr(q, 'bandera_s', mastil) for q in list(sys.modules.values()) if getattr(q, 'bandera_s', None)]      # también en los reinos de los que toma piezas
    for q in ('pieza', 'palacio', 'torre_m', 'lienzo', 'puerta_r', 'materiales_r', 'VILLAS'): globals()[q] = getattr(RM, q, globals().get(q))
    COMUN = tuple(q for q in COMUN if q not in getattr(RM, 'PROPIAS', ()))      # plantas que este reino tiene a su manera (con nieve, quemadas...)
else: materiales_r = materiales_s
def cortar(me, z):      # lo enterrado no se ve
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=True); b.to_mesh(me); b.free(); return me
def hueco():      # lo que tape esta tela queda transparente
    m = bpy.data.materials.new('hueco'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); n.links.new(n.nodes.new('ShaderNodeHoldout').outputs[0], n.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
class Taller:
    def __init__(t, sal, filtro):
        t.sal = sal; t.f = filtro; os.makedirs(sal, exist_ok=True); s = t.s = escena(40); materiales_r(); t.hueco = hueco(); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True
        g = Malla(); g.pol([(-400, -400, 0), (400, -400, 0), (400, 400, 0), (-400, 400, 0)], [(0, 1, 2, 3)], material('piso', ['#8a7f5c'], bump=0, suciedad=0)); t.piso = poner(s, g.fin('piso'), (0, 0, -.02)); t.piso.visible_camera = False
        a = s.view_layers[0].aovs.add(); a.name = 'masc'; a.type = 'COLOR'; t.sol = bpy.data.objects['sol']; t.t0 = time.time(); t.n = 0
    def exr(t):
        r = t.s.render; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '32'; r.filepath = '/dev/shm/pz%d.exr' % os.getpid(); bpy.ops.render.render(write_still=True); f = OpenEXR.File('/dev/shm/pz%d.exr' % os.getpid()); ch = {}
        for p in f.parts:
            for k, v in p.channels.items(): ch[(p.name() or '') + '|' + k] = v.pixels
        def pk(q, x): v = [(k, v) for k, v in ch.items() if q.lower() in k.lower()]; return v[0][1][..., 'RGBA'.index(x)] if v[0][1].ndim == 3 else next(b for a, b in v if a.split('.')[-1] in (x, {'R': 'X', 'G': 'Y', 'B': 'Z'}.get(x)))
        return np.stack([pk('Combined', c) for c in 'RGBA'], -1), pk('masc', 'R'), pk('masc', 'B')
    def revelar(t, c, f):      # lineal premultiplicado -> color de pantalla, con el mismo revelado que la imagen aprobada
        s = t.s; h, w = c.shape[:2]; a = c[..., 3:4]; q = np.ones((h, w, 4), 'f4'); q[..., :3] = c[..., :3] / np.maximum(a, 1e-3); im = bpy.data.images.new('c', w, h, float_buffer=True); im.pixels.foreach_set(q[::-1].ravel()); r = s.render.image_settings; r.media_type = 'IMAGE'; r.file_format = 'PNG'; r.color_mode = 'RGB'; r.color_depth = '8'; im.save_render(f, scene=s); bpy.data.images.remove(im)
    def camara(t, c, d, w, h, ppm):      # c = centro, d = dirección hacia la cámara; w,h en píxeles
        for o in [o for o in t.s.collection.objects if o.type == 'CAMERA']: k = o.data; bpy.data.objects.remove(o); bpy.data.cameras.remove(k)
        k = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', k); t.s.collection.objects.link(o); t.s.camera = o; k.type = 'ORTHO'; k.ortho_scale = max(w, h) / ppm; k.clip_end = 600; o.location = c + d * 300; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); r = t.s.render; r.resolution_x = w; r.resolution_y = h
    def hacer(t, nombre, me, rot=0, ppm=PX, z0=0, extra=None, sombra=True, m=40, corte=None):      # corte: dirección del tramo; sus dos puntas no se ven, porque ahí sigue el tramo de al lado
        if (t.f and not any(nombre.startswith(q) for q in t.f)) or (REINO != 'saltmar' and nombre.split('.')[0] in COMUN) or os.path.exists(f'{t.sal}/{nombre}.json'): return
        s = t.s
        if z0 is not None: cortar(me, z0)
        c, sn = math.cos(rot), math.sin(rot); v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); x, y, z = v[:, 0] * c - v[:, 1] * sn, v[:, 0] * sn + v[:, 1] * c, v[:, 2]; a = (x + y) * RT.x; b = (y - x) * RT.x; Y = b * SE + z * CE
        if corte is not None:
            me.materials.append(t.hueco); q = len(me.materials) - 1; tp = [p for p in me.polygons if abs(p.normal.dot(corte)) > .98 and abs(abs(p.center.dot(corte)) - 1.8) < .06]
            for p in tp: p.material_index = q
        o = poner(s, me, (0, 0, 0), rot); pad = 2 / ppm; x0, x1, y0, y1 = a.min() - pad, a.max() + pad, Y.min() - pad, Y.max() + pad; w, h = math.ceil((x1 - x0) * ppm), math.ceil((y1 - y0) * ppm); s.cycles.samples = m; s.cycles.use_denoising = True
        d = -FW * CE + Z_ * SE; up = FW * SE + Z_ * CE; t.camara(RT * (x0 + w / ppm / 2) + up * (y0 + h / ppm / 2), d, w, h, ppm); L, alt, ven = t.exr(); t.sol.hide_render = True; s.cycles.samples = m // 2; B, _, _ = t.exr(); t.sol.hide_render = False
        t.revelar(L, f'{t.sal}/{nombre}-l.png'); t.revelar(B, f'{t.sal}/{nombre}-s.png'); al = np.maximum(L[..., 3], 1e-3); np.save(f'{t.sal}/{nombre}-d.npy', np.stack([L[..., 3], alt / al, ven / al], -1).astype('f2'))
        J = dict(w=w, h=h, x=x0, y=y0 + h / ppm, ppm=ppm, z=[float(z.min()), float(z.max())])      # x,y: esquina de arriba a la izquierda, en metros de pantalla
        if corte is not None: me.materials[len(me.materials) - 1] = MT['mortero']
        if sombra:      # visto desde el sol, llevado al piso
            sl = Vector((SOL.x, SOL.y, 0)); n = sl.length; hx, hy = SOL.x / n, SOL.y / n; el = math.atan2(SOL.z, n); P = -(a * hy - b * hx); Q = a * hx + b * hy - z / math.tan(el); p0, p1, q0, q1 = P.min() - .3, P.max() + .3, Q.min() - .3, Q.max() + .3; w, h = math.ceil((p1 - p0) * SX), math.ceil((q1 - q0) * SX * math.sin(el)); d = S(SOL.x, SOL.y, SOL.z).normalized(); r_ = S(-hy, hx); up = S(-hx, -hy) * math.sin(el) + Z_ * math.cos(el); sb = d.cross(Vector((0, 0, 0)))
            # ejes: derecha = r_ ; arriba de la imagen = alejarse del sol
            rt = up.cross(d).normalized(); sg = 1 if rt.dot(r_) > 0 else -1; cx = sg * (p0 + w / SX / 2); p_ = r_ * (p0 + w / SX / 2) - up * ((q0 + h / SX / math.sin(el) / 2) * math.sin(el)); t.camara(p_, d, w, h, SX); s.cycles.samples = 4; s.cycles.use_denoising = False; L, alt, _ = t.exr(); np.save(f'{t.sal}/{nombre}-z.npy', np.where(L[..., 3] > .4, alt / np.maximum(L[..., 3], 1e-3), 0).astype('f2')); J['s'] = dict(w=w, h=h, p=p0, q=q0, sg=sg, dp=1 / SX, dq=1 / SX / math.sin(el))      # columna i -> p, fila j (desde arriba, lo más lejos del sol) -> q
        lo = z < 2.6; J['pie'] = [float(q) for q in (x[lo].min(), x[lo].max(), y[lo].min(), y[lo].max())] if lo.any() else [0, 0, 0, 0]; g = lambda q: [round(q[0] * c - q[1] * sn, 2), round(q[0] * sn + q[1] * c, 2)] + [round(float(e), 2) for e in q[2:]]
        if extra: J['humo'] = [g(q) for q in extra.humo]; J['mastil'] = [g(q) for q in extra.mastil]
        json.dump(J, default=float, fp=open(f'{t.sal}/{nombre}.json', 'w')); bpy.data.objects.remove(o); t.n += 1; print(nombre, J['w'], J['h'], round(time.time() - t.t0), flush=True)
    def quiere(t, n): return (REINO == 'saltmar' or n not in COMUN) and ( not t.f or any(n.startswith(q) or q.startswith(n) for q in t.f))

def comedero(e):      # parva deshecha, rastrillo de madera con pasto y bebedero, del tamaño de los animales
    R = random.Random(5); e.capucha([(1.25, 0), (1.2, .5), (.75, 1.25), (.05, 1.8)], MT['heno'], .12, .5, .10, (2.4, 2.6), MT['paja'])
    for i in range(420): a, q = R.uniform(0, 6.3), abs(R.gauss(0, 1.1)) + .5; x, y = 2.4 + q * math.cos(a), 2.6 + q * math.sin(a); z = max(.03, 1.75 - q * 1.25) + R.uniform(0, .05); b = R.uniform(0, 6.3); e.viga((x, y, z), (x + .32 * math.cos(b), y + .32 * math.sin(b), max(.02, z + R.uniform(-.14, .05))), .018, MT['heno' if i % 3 else 'paja'])
    x0, y0 = -3.2, 1.6      # bebedero de tablas con agua
    for y in (-.36, .36): e.viga((x0 - 1.1, y0 + y, .36), (x0 + 1.1, y0 + y, .36), .07, MT['tabla'], .34)
    for x in (-1.1, 1.1): e.viga((x0 + x, y0 - .36, .36), (x0 + x, y0 + .36, .36), .07, MT['tabla'], .34); [e.palo((x0 + x * .9, y0 + y, 0), (x0 + x * .9, y0 + y, .62), .06, .05, MT['madera']) for y in (-.42, .42)]
    e.cubo(x0 - 1.06, x0 + 1.06, y0 - .32, y0 + .32, .2, .43, MT['agua'])
    x0, y0 = .2, 4.4      # pesebre
    for q in (-1, 1): e.palo((x0 + q, y0 - .3, 0), (x0 + q, y0 + .1, 1.0), .06, .05, MT['madera']); e.palo((x0 + q, y0 + .5, 0), (x0 + q, y0 + .1, 1.0), .06, .05, MT['madera'])
    for q in (-1, 1): e.viga((x0 - 1.1, y0 + .1 + q * .34, 1.05), (x0 + 1.1, y0 + .1 + q * .34, 1.05), .06, MT['madera']); [e.palo((x0 - 1 + j * .25, y0 + .1, .55), (x0 - 1 + j * .25, y0 + .1 + q * .34, 1.05), .025, .022, MT['madera']) for j in range(9)]
    for i in range(160): x, y = x0 + R.uniform(-1, 1), y0 + .1 + R.uniform(-.25, .25); b = R.uniform(0, 6.3); z = .95 + R.uniform(0, .22); e.viga((x, y, z), (x + .3 * math.cos(b), y + .2 * math.sin(b), z + R.uniform(-.1, .08)), .018, MT['heno'])
def todo(t):
    H = math.pi / 2
    def ed(k, v, rots=(0, 1), ppm=PX):
        if not t.quiere(k): return
        e = pieza(k, v); me = e.fin(k)
        for r in rots: t.hacer(f'{k}.{v}.{r}', me.copy(), r * H, ppm, 0, e)
    for k, n in dict(casa=3, casa2=3, casataller=2, colonos=2, esquina=2, comercio=2, dospisos=2, mansion=1, casagremio=1, choza=1, choza2=1, huerto=2, ribera=1).items(): [ed(k, v) for v in range(n)]
    if t.quiere('alta') or t.quiere('manzana'):
        import altas; hogar = (lambda sd, w, d, fr, rev, to: casa_s(sd, w, d, 2, 'y' if fr == 'frente' else 'x', False, '', rev)) if REINO == 'saltmar' else (lambda sd, w, d, fr, rev, to: RM.casa(sd, w, d, True, 'teja', fr, rev))
        for n, me, e in altas.piezas(REINO, hogar): [t.hacer(f'{n}.{r}', me.copy(), r * H, PX, 0, e) for r in (0, 1)]
    for k in ('granja', 'quinta', 'granero', 'almacen', 'establo', 'cuartel', 'taller', 'gremio', 'posada', 'capilla', 'espias', 'albergue'): ed(k, 0)
    for k in ('mercado', 'plaza', 'templo', 'academia', 'fortin', 'torre', 'puerto', 'astillero'): ed(k, 0, (0,))
    for v in range(VILLAS): ed('villa', v, (0,), 18)
    if t.quiere('palacio'): e = palacio(44); t.hacer('palacio.0.0', e.fin('palacio'), 0, 16, -1.5, e, m=64)
    if REINO == 'saltmar' and t.quiere('faro'): e = faro(); t.hacer('faro.0.0', e.fin('faro'), 0, 18, -1.5, e)
    if REINO != 'saltmar': ed('molino', 0, (0,))
    elif t.quiere('molino'):
        e = edificio('molino', 10); ms = e.ms.index(MT['vela']); c = V3((0, -3.4, 8.4)); r = random.Random(1); s = Es(1); s.torno([(3.3, -.2), (3.1, 1), (2.5, 8.6), (2.7, 8.8)], MT['revoques'][3], 28); s.torno([(3.5, -.3), (3.4, .9)], MT['mamp'], 28); s.capucha([(3, 8.7), (1.6, 10.5), (.05, 12)], MT['teja'], .3, .42, base=MT['madera']); s.puerta((0, -3, 0), X_, -Y_, 0, 1.1, 2.1, True, 0, 1); s.palo((0, 0, 8.4), c, .2, .15, MT['madera']); t.hacer('molino.0.0', s.fin('molino'), 0, PX, 0, s)
        for f in range(8):      # aspas: ocho cuadros de un cuarto de vuelta
            s = Es(1)
            for i in range(4):
                a = math.pi / 2 * (i + f / 8); d = V3((math.cos(a), 0, math.sin(a))); q = V3((-d.z, 0, d.x)); s.viga(c, c + d * 6.4, .16, MT['madera'])
                for j in range(9): p = c + d * (1.3 + j * .6); s.viga(p, p + q * 1.3, .06, MT['tabla'])
                s.pol([c + d * 1.4 + q * .1 - Y_ * .05, c + d * 6.2 + q * .1 - Y_ * .05, c + d * 6.2 + q * 1.3 - Y_ * .05, c + d * 1.4 + q * 1.3 - Y_ * .05], [(0, 1, 2, 3)], MT['vela'])
            t.hacer(f'aspas.{f}.0', s.fin('aspas'), 0, 14, None, None, False, 20)
    # muralla: tramo de 3,5 m en 32 rumbos; la puerta en 16
    for i in range(32):
        for n, h in (('muro', 8.5), ('murob', 5.6)):
            if t.quiere(n): a = 2 * math.pi * i / 32; U = V3((math.cos(a), math.sin(a), 0)); t.hacer(f'{n}.{i}.0', lienzo(U * -1.8, U * 1.8, h).fin('l'), 0, 20, 0, m=28, corte=U)
    for i in range(16):
        if t.quiere('puerta'): e = puerta_r(); t.hacer(f'puerta.{i}.0', e.fin('puerta'), 2 * math.pi * i / 16, 18, 0, e)
        if REINO == 'saltmar' and t.quiere('puertaagua') and i in (0, 1, 2, 3, 4): e = puerta_m(True); t.hacer(f'puertaagua.{i}.0', e.fin('puerta'), 2 * math.pi * i / 16, 18, -1.5, e)
    if t.quiere('torrem'): e = torre_m(0, 3.6, 14, False); t.hacer('torrem.0.0', e.fin('t'), 0, 20, 0, e); e = torre_m(1, 3.6, 14, True); t.hacer('torrem.1.0', e.fin('t'), 0, 20, 0, e); e = torre_m(2, 3.0, 9.5, False); t.hacer('torrem.2.0', e.fin('t'), 0, 20, 0, e)
    # verde
    base.NIEVE[0] = getattr(RM, 'NEVADO', False) if REINO != 'saltmar' else False
    hj = [['#4f6428', '#62782f', '#3f5522', '#7a8a3c'], ['#6e7a30', '#87903a', '#5a6a2a', '#a09a48']]; HM = [material('hoja%d' % i, c, bump=0, suciedad=0, trans=.35, variar=.2) for i, c in enumerate(hj)]; R = random.Random(12); HM = [material('hojab', RM.HOJAS, bump=0, suciedad=0, trans=.3, variar=.2, nieve=False)] * 2 if REINO != 'saltmar' and hasattr(RM, 'HOJAS') else HM; ag = material('aguja', ['#2f4a2c', '#3a5834', '#274026', '#48663c'], bump=0, suciedad=0, trans=.15); ol = material('olivo', ['#6f7f58', '#83926a', '#5e6e4a', '#98a57e'], bump=0, suciedad=0, trans=.25)
    if REINO != 'saltmar' and hasattr(RM, 'arbol'): [t.hacer(f'frondoso.{i}.0', RM.arbol(i).fin('a'), 0, PX) for i in range(6) if t.quiere('frondoso')]      # árboles propios del reino; los que ya están hechos se saltean
    for i in range(6): t.hacer(f'frondoso.{i}.0', flora.frondoso(i * 7, R.uniform(8, 11), HM[i % 2], MT['corteza']), 0, PX)
    for i in range(3): t.hacer(f'pino.{i}.0', flora.pino(i, R.uniform(9, 12), ag, MT['corteza']), 0, PX); e = Es(i); e.ciprescito(0, 0, 7 + i); t.hacer(f'cipres.{i}.0', e.fin('c'), 0, PX); t.hacer(f'olivo.{i}.0', flora.frondoso(40 + i, 4.6, ol, MT['corteza'], 3200, .12, .44), 0, PX)
    for i in range(6): t.hacer(f'arbusto.{i}.0', flora.arbusto(i, R.uniform(.7, 1.1), HM[i % 2]), 0, PX)
    for i in range(4): t.hacer(f'roca.{i}.0', flora.roca(i, R.uniform(.35, .75), MT['mamp']), 0, PX)
    if t.quiere('parva'): e = Es(2); e.capucha([(1.5, 0), (1.45, .7), (.8, 1.7), (.05, 2.5)], MT['heno'], .16, .55, .12, base=MT['paja']); t.hacer('parva.0.0', e.fin('p'), 0, PX)
    for i in range(8):
        if not t.quiere('trasto'): break
        e = Es(60 + i); q = i % 4
        if q == 0: e.lenia(0, 0, 4, 1.7); e.barril(1.4, .2); e.barril(1.5, 1)
        if q == 1: [e.cajon(j % 2 * .8, j // 2 * .8, .7, 0, .1 * j, j % 2 == 0) for j in range(4)]; e.saco(1.7, .3); e.saco(1.8, .9)
        if q == 2:
            for x in (-1.8, 1.8): e.palo((x, 0, 0), (x, 0, 2), .06, .05, MT['madera'])
            e.viga((-1.8, 0, 1.95), (1.8, 0, 1.9), .025, MT['arpillera']); [e.cubo(-1.6 + j * .68, -1.1 + j * .68, -.015, .015, .95 + .1 * (j % 3), 1.93, MT[('lona', 'tela2', 'lona', 'tela', 'lona')[(j + i) % 5]]) for j in range(5)]
        if q == 3: e.pergola(-1.4, 1.4, -1.1, 1.1, 2.3, 'parra' if i > 4 else 'rosa')
        me = e.fin('tr'); [t.hacer(f'trasto.{i}.{r}', me.copy(), r * H, PX) for r in (0, 1)]
    if t.quiere('corral'): e = Es(7); r_ = 8; n = 18; e.cerca([(r_ * (1 + .07 * math.sin(3 * q)) * math.cos(q), r_ * .85 * (1 + .06 * math.cos(2 * q)) * math.sin(q)) for q in [2 * math.pi * i / n for i in range(n + 1)]], 1.25); comedero(e); t.hacer('corral.0.0', e.fin('corral'), 0, PX)
    # puerto del palacio
    if t.quiere('muelle'):
        for v, (L, W) in enumerate(((9, 3.4), (17, 4.6))): me = muelle(L, W).fin('m'); [t.hacer(f'muelle.{v}.{r}', me.copy(), r * H, PX, -1.5) for r in range(4) if r in (2, 3)]
    if t.quiere('grua'): me = grua().fin('g'); [t.hacer(f'grua.0.{r}', me.copy(), r * H, PX) for r in (0, 2, 3)]
    if t.quiere('bolardo'): e = Es(1); e.torno([(.2, 0), (.17, .5), (.27, .6), (.25, .75)], MT['hierro'], 10); t.hacer('bolardo.0.0', e.fin('b'), 0, PX)
    if t.quiere('bote'):      # tamaño, vela y rumbo en pantalla
        for n, (L, v, rr) in enumerate(((10, 1, 1.5), (13, 2, .1), (6, 0, 1.4), (12, 1, 1.6), (9, 2, .8), (6, 0, .2), (13, 2, 2.3), (8, 1, 2.4), (13, 2, 5.4))): e = Es(3); e.bote(0, 0, 0, L, 0, v); t.hacer(f'bote.{n}.0', e.fin('b'), rr, 20, 0, None, True)
    if t.quiere('puente'):
        e = Es(1); n = 16
        for i in range(n):
            f = lambda q: 2.1 * (1 - (2 * q - 1) ** 2); a, u = i / n, (i + 1) / n; x0, x1 = -9 + 18 * a, -9 + 18 * u; z0, z1 = f(a) + .1, f(u) + .1; k0, k1 = [(-3 if abs(x) > 5.4 else 1.9 * math.sqrt(max(0, 1 - (x / 5.4) ** 2)) - 1.2) for x in (x0, x1)]; e.pol([(x0, -2, k0), (x1, -2, k1), (x1, 2, k1), (x0, 2, k0), (x0, -2, z0), (x1, -2, z1), (x1, 2, z1), (x0, 2, z0)], e.CJ, MT['piedra'])
            for y in (-2, 2): e.pol([(x0, y - .22, z0), (x1, y - .22, z1), (x1, y + .22, z1), (x0, y + .22, z0), (x0, y - .22, z0 + .95), (x1, y - .22, z1 + .95), (x1, y + .22, z1 + .95), (x0, y + .22, z0 + .95)], e.CJ, MT['sillar'])
        t.hacer('puente.0.0', e.fin('puente'), math.pi / 4, PX, -1.5)
if __name__ == '__main__': T = Taller(sys.argv[1], sys.argv[3:]); todo(T); print('piezas', T.n, round(time.time() - T.t0))
