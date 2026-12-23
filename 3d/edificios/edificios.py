# Edificios 3D basados en las láminas de Gemini (3d/referencias 01-28), estilo Aldric, low-poly con chaflanes.
# Blender headless: python (con bpy) edificios.py -- kit-edificios.glb
# Unidades del kit de la capital (casa ~1.3 de ancho); en el mapa se ponen a escala ~0.27.
import sys, math, random, os
H3D = os.environ.get('H3D') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ['H3D'] = H3D
_src = open(H3D + '/capital/capital.py').read()
exec(_src[:_src.index('# ---------- construir plantillas')])          # materiales, kit_head, plantillas de la capital (sin construirlas)
from mathutils import Vector, Matrix
ET = H3D + '/edificios/tex/'
GM = H3D + '/mapa/tex-src/gemini/'
M['revoque'] = mat('Revoque', tex=GM + 'revoque.webp', rough=0.95)
M['rocam'] = mat('RocaMina', tex=TT + '11-granito.webp')
M['rocad'] = mat('RocaDur', (215, 200, 180), tex=TBB + 'piedra_lajas.webp')
M['orom'] = mat('OroMetal', (236, 184, 64), 0.32, metal=0.9)
M['carbon'] = mat('Carbon', (34, 30, 30), 0.95)
M['agua'] = mat('Agua', (52, 104, 132), 0.15)
M['paja'] = mat('Paja', tex=GM + 'paja_gemini.webp', rough=0.95)
M['lona'] = mat('Lona', tex=GM + 'lino_gemini.webp', rough=0.95)
M['losas'] = mat('Losas', tex=GM + 'losas_gemini.webp', rough=0.85)
M['hierro'] = mat('Hierro', tex=GM + 'hierro_gemini.webp', rough=0.55, metal=0.6)
for k in ('oro', 'madera', 'hierro', 'piedra', 'grano', 'caballos', 'santuario', 'puerto', 'bandidos'):
    M['ban_' + k] = mat('Estandarte_' + k, tex=ET + 'est_' + k + '.jpg', rough=0.85)

class PB:                                   # junta piezas para moverlas en grupo (casas dentro de un conjunto)
    def __init__(s): s.P = []
    def add(s, bm, m): s.P.append((bm, m))
def grp(b, pb, x, y, a=0.0, s=1.0):
    Mx = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(s, 4)
    for bm, m in pb.P: bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, m)
def tilt(bm, ax, ang, c):
    bmesh.ops.rotate(bm, verts=bm.verts, cent=c, matrix=Matrix.Rotation(ang, 3, ax)); return bm
def slab(b, c, s, ang, m, ax='X'):         # tabla o lona inclinada
    b.add(tilt(box(c, s, bev=0), ax, ang, c), m)
def pad(b, r, seed, m='tierra', h=0.08, n=9):
    """explanada de tierra irregular"""
    rnd = random.Random(seed); bm = bmesh.new()
    lo = []; hi = []
    for i in range(n):
        a = 2 * math.pi * i / n; rr = r * (0.82 + 0.3 * rnd.random()); p = (math.cos(a) * rr, math.sin(a) * rr * 0.9)
        lo.append(bm.verts.new((p[0] * 1.06, p[1] * 1.06, -0.12))); hi.append(bm.verts.new((p[0], p[1], h)))
    bm.faces.new(hi); bm.faces.new(list(reversed(lo)))
    for i in range(n): j = (i + 1) % n; bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); b.add(bm, m)
def banner(b, x, y, h, key, a=0.0):
    """mástil con travesaño y estandarte colgante de cola de golondrina, con el icono del recurso"""
    b.add(prism((x, y, 0), (x, y, h), 0.045, 6), 'madera')
    b.add(prism((x, y, h), (x, y, h + 0.12), 0.06, 6, r2=0.0, bev=0), 'orom')
    ca, sa = math.cos(a), math.sin(a)
    P = lambda dx, dz: (x + dx * ca, y + dx * sa, dz)
    bm = box((0, 0, 0), (0.56, 0.035, 0.035), bev=0); rot_bm(bm, a); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector(P(0.25, h - 0.08))); b.add(bm, 'orom')
    W, L, t = 0.44, 0.9, 0.018; top = h - 0.1; cx = 0.27
    bm = bmesh.new(); pts = [(-W / 2, 0), (W / 2, 0), (W / 2, -L), (0, -L + 0.16), (-W / 2, -L)]
    f = bm.faces.new([bm.verts.new((cx + px, -t / 2, top + pz)) for px, pz in pts])
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, t, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for v in bm.verts: v.co.x += 0.0
    rot_bm(bm, a); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((x, y, 0))); b.add(bm, 'ban_' + key)
def win(b, x, y, z, s=1):
    b.add(box((x, y, z), (0.2, 0.05, 0.26), bev=0.15), 'madera')
    b.add(box((x, y - 0.012 * s, z + 0.005), (0.13, 0.05, 0.18), bev=0.1), 'vidrio')
    b.add(box((x, y - 0.012 * s, z), (0.018, 0.055, 0.18), bev=0), 'madera')
    b.add(box((x, y - 0.02 * s, z - 0.14), (0.24, 0.07, 0.035), bev=0.2), 'sillar')
def thouse(w=1.3, d=0.9, h1=0.55, h2=0.5, rh=0.6, tower=None, awning=None, dormer=True, door=True, chim=True, roof='teja'):
    """casa Aldric: planta baja de sillar, piso alto de entramado que vuela, techo empinado con buhardilla"""
    b = PB(); j = 0.06; W2 = w + 2 * j; D2 = d + 2 * j
    b.add(box((0, 0, 0.0), (w + 0.1, d + 0.1, 0.14), bev=0.15), 'sillar2')
    b.add(box((0, 0, h1 / 2), (w, d, h1), bev=0.03), 'sillar')
    z0 = h1; b.add(box((0, 0, z0 + 0.03), (W2 + 0.04, D2 + 0.04, 0.07), bev=0.2), 'madera')
    b.add(box((0, 0, z0 + 0.06 + h2 / 2), (W2, D2, h2), bev=0.03), 'revoque'); top = z0 + 0.06 + h2
    for sg in (-1, 1):                                                       # entramado
        yy = sg * (D2 / 2 + 0.012); n = max(3, round(W2 / 0.3))
        for i in range(n + 1): b.add(box((-W2 / 2 + W2 * i / n, yy, z0 + 0.06 + h2 / 2), (0.045, 0.026, h2), bev=0), 'madera')
        b.add(box((0, yy, top - 0.02), (W2, 0.026, 0.045), bev=0), 'madera')
        for i in range(0, n, 2):
            x0 = -W2 / 2 + W2 * i / n; x1 = -W2 / 2 + W2 * (i + 1) / n
            b.add(prism((x0, yy, z0 + 0.1), (x1, yy, top - 0.05), 0.018, 4, bev=0), 'madera')
        xx = sg * (W2 / 2 + 0.012); m2 = max(2, round(D2 / 0.3))
        for i in range(m2 + 1): b.add(box((xx, -D2 / 2 + D2 * i / m2, z0 + 0.06 + h2 / 2), (0.026, 0.045, h2), bev=0), 'madera')
        b.add(box((xx, 0, top - 0.02), (0.026, D2, 0.045), bev=0), 'madera')
    for k in (-0.3, 0.3): win(b, k * W2, -D2 / 2 - 0.02, z0 + 0.06 + h2 * 0.55)
    win(b, 0.32 * w, -d / 2 - 0.01, h1 * 0.6)
    if door:
        b.add(box((-0.18 * w, -d / 2 - 0.01, 0.22), (0.3, 0.05, 0.44), bev=0.15), 'madera')
        b.add(box((-0.18 * w, -d / 2 - 0.02, 0.2), (0.22, 0.05, 0.38), bev=0.1), 'oscuro')
    # techo con el caballete paralelo a la fachada
    b.add(gable((0, 0, top), D2, W2, rh, o=0.1, rot=math.pi / 2), roof)
    b.add(gable((0, 0, top - 0.03), D2 - 0.02, W2 + 0.02, rh - 0.03, o=0.12, rot=math.pi / 2), 'madera')
    b.add(box((0, 0, top + rh + 0.01), (W2 + 0.22, 0.06, 0.06), bev=0.2), 'madera')
    if dormer:
        dz = top + rh * 0.3; dy = -D2 / 4
        b.add(box((0, dy, dz + 0.12), (0.34, 0.4, 0.3), bev=0.05), 'revoque')
        b.add(gable((0, dy - 0.02, dz + 0.27), 0.34, 0.46, 0.2, o=0.05), roof)
        win(b, 0, dy - 0.21, dz + 0.12)
    if chim: b.add(box((w * 0.3, D2 * 0.12, top + rh * 0.7), (0.16, 0.16, rh * 1.1), bev=0.2), 'sillar'); b.add(box((w * 0.3, D2 * 0.12, top + rh * 1.25), (0.2, 0.2, 0.05), bev=0.2), 'sillar')
    if tower:                                                                # torre redonda en una esquina
        tx, ty = tower; th = top + 0.25; r = 0.28
        b.add(prism((tx, ty, -0.05), (tx, ty, th), r, 8), 'sillar')
        b.add(prism((tx, ty, th), (tx, ty, th + 0.06), r * 1.12, 8), 'madera')
        b.add(pyramid((tx, ty, th + 0.06), r * 1.25, 0.95, 8, math.pi / 8), roof)
        b.add(prism((tx, ty, th + 1.0), (tx, ty, th + 1.3), 0.02, 4, bev=0), 'madera')
        win(b, tx, ty - r * 0.97, th * 0.6)
    if awning:
        ax, aw = awning
        c = (ax, -d / 2 - 0.2, h1 - 0.02); slab(b, c, (aw, 0.42, 0.025), 0.45, 'azul')
        for sx in (-1, 1): b.add(box((ax + sx * aw / 2 * 0.92, -d / 2 - 0.38, h1 / 2 - 0.08), (0.035, 0.035, h1 - 0.12), bev=0), 'madera')
    return b
def crate(b, x, y, z=0.08, s=0.16, a=0.0, m='madera'): b.add(box((x, y, z + s / 2), (s, s, s), rot=a, bev=0.2), m)
def barrel(b, x, y, z=0.08, r=0.08, h=0.18): b.add(prism((x, y, z), (x, y, z + h), r, 8, r2=r * 0.92), 'madera'); b.add(prism((x, y, z + h * 0.3), (x, y, z + h * 0.36), r * 1.03, 8, bev=0), 'hierro')
def logs(b, x, y, n=5, L=0.9, a=0.0, r=0.06):
    k = 0
    for row in range(3):
        for i in range(n - row):
            off = (i - (n - row - 1) / 2) * r * 2.05; c = Vector((x, y, 0.08 + r + row * r * 1.75))
            d = Vector((math.cos(a), math.sin(a), 0)); nrm = Vector((-math.sin(a), math.cos(a), 0))
            b.add(prism(c + nrm * off - d * L / 2, c + nrm * off + d * L / 2, r, 6, bev=0.15), 'corteza')
def wheel(b, x, y, z, r=0.42, w=0.1):
    """rueda hidráulica: eje en X"""
    b.add(prism((x - w / 2, y, z), (x + w / 2, y, z), r, 12, bev=0), 'madera')
    b.add(prism((x - w / 2 - 0.04, y, z), (x + w / 2 + 0.04, y, z), r * 0.25, 8, bev=0), 'oscuro')
    for i in range(10):
        a = 2 * math.pi * i / 10; b.add(box((x, y + math.cos(a) * r, z + math.sin(a) * r), (w + 0.06, 0.05, 0.1), rot=0, bev=0), 'madera')
    b.add(prism((x - 0.3, y, z), (x + w / 2 + 0.06, y, z), 0.03, 6, bev=0), 'hierro')
def hill(b, cx, cy, r, seed, h=0.75):
    rnd = random.Random(seed)
    b.add(blob((cx, cy, 0.0), r, seed, 1, h / r), 'rocam')
    for k in range(4):
        a = rnd.random() * 6.28; d = r * (0.45 + rnd.random() * 0.4)
        b.add(blob((cx + math.cos(a) * d, cy + math.sin(a) * d * 0.8, 0.0), r * (0.4 + rnd.random() * 0.25), seed + k + 1, 1, 0.8), 'rocam')
def adit(b, x, y, a=0.0):
    """boca de mina con marco de madera"""
    for sx in (-1, 1): b.add(rot_bm(box((x + sx * 0.22 * math.cos(a), y + sx * 0.22 * math.sin(a), 0.3), (0.08, 0.08, 0.6), bev=0.2), a, (x, y, 0)), 'madera')
    b.add(rot_bm(box((x, y, 0.62), (0.6, 0.1, 0.09), bev=0.2), a, (x, y, 0.62)), 'madera')
    b.add(rot_bm(box((x, y + 0.06, 0.3), (0.38, 0.12, 0.56), bev=0.1), a, (x, y, 0.3)), 'oscuro')
def rails(b, x0, y0, x1, y1):
    L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); nx, ny = -math.sin(a), math.cos(a); mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    for s in (-1, 1): b.add(box((mx + nx * 0.09 * s, my + ny * 0.09 * s, 0.1), (L, 0.025, 0.03), rot=a, bev=0), 'hierro')
    n = int(L / 0.13)
    for i in range(n + 1): t = i / max(1, n); b.add(box((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.085), (0.05, 0.3, 0.02), rot=a, bev=0), 'madera')
def cart(b, x, y, a, load):
    b.add(box((x, y, 0.2), (0.32, 0.22, 0.14), rot=a, bev=0.15), 'madera')
    b.add(blob((x, y, 0.27), 0.12, 3, 1, 0.55), load)
    for s in (-1, 1):
        for t in (-1, 1): b.add(prism((x + t * 0.1 * math.cos(a) - s * 0.12 * math.sin(a), y + t * 0.1 * math.sin(a) + s * 0.12 * math.cos(a) - 0.0, 0.1), (x + t * 0.1 * math.cos(a) - s * 0.15 * math.sin(a), y + t * 0.1 * math.sin(a) + s * 0.15 * math.cos(a), 0.1), 0.06, 8, bev=0), 'oscuro')
def shed(b, x, y, w, d, h, a=0.0, wall='madera', roof='teja'):
    pb = PB(); pb.add(box((0, 0, h / 2), (w, d, h), bev=0.04), wall)
    pb.add(gable((0, 0, h), d, w, 0.42 * min(w, d) + 0.1, o=0.08, rot=math.pi / 2), roof)
    pb.add(box((0, -d / 2 - 0.01, 0.2), (0.22, 0.04, 0.36), bev=0.1), 'oscuro'); grp(b, pb, x, y, a)
def fence(b, pts, h=0.3, m='madera'):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); n = max(1, int(L / 0.3))
        for i in range(n): t = i / n; b.add(box((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, h / 2 + 0.05), (0.04, 0.04, h), bev=0), m)
        for z in (h * 0.45, h * 0.9): b.add(box(((x0 + x1) / 2, (y0 + y1) / 2, z + 0.05), (L, 0.025, 0.025), rot=a, bev=0), m)
OBJ = []
def done(b, name): o = b.done(name); OBJ.append(o); return o

# ================= recursos de provincia (nivel medio de cada lámina) =================
def mina_oro():
    b = B(); pad(b, 1.6, 1); hill(b, 0, 0.55, 1.15, 11, 0.95)
    adit(b, -0.25, -0.35); rails(b, -0.25, -0.4, -0.15, -1.35)
    cart(b, -0.2, -1.05, 1.5, 'orom'); cart(b, 0.35, -1.2, 0.4, 'orom')
    for (x, y) in [(0.55, -0.75), (0.75, -0.55), (0.62, -0.95)]: crate(b, x, y, s=0.15, a=0.3); b.add(blob((x, y, 0.25), 0.07, 5, 1, 0.6), 'orom')
    shed(b, 0.95, -0.1, 0.75, 0.6, 0.45, -0.3, 'sillar')
    b.add(box((1.25, 0.45, 0.25), (0.08, 0.9, 0.08), bev=0), 'madera'); b.add(box((1.25, 0.45, 0.3), (0.12, 0.9, 0.04), bev=0), 'agua')   # canal
    wheel(b, 1.25, -0.1, 0.42, 0.36); banner(b, -1.0, -0.6, 2.0, 'oro')
    return done(b, 'e_mina_oro')
def aserradero():
    b = B(); pad(b, 1.7, 2)
    grp(b, casa2(1.4, 0.95, 0.5, 0.46, 0.55, dormers=0, chims=0, seed=11), 0.1, 0.3)
    b.add(box((-1.05, 0.35, 0.12), (0.4, 1.6, 0.08), bev=0), 'madera'); b.add(box((-1.05, 0.35, 0.17), (0.28, 1.6, 0.04), bev=0), 'agua')
    wheel(b, -0.78, 0.3, 0.45, 0.42)
    logs(b, 0.6, -0.85, 5, 1.0, 0.0); logs(b, -0.55, -1.0, 4, 0.8, 0.3)
    for k in range(4): b.add(box((1.25, -0.2 + 0.0, 0.11 + k * 0.045), (0.5, 0.7, 0.04), rot=0.05 * k, bev=0.1), 'madera')
    b.add(box((-0.2, -0.55, 0.28), (0.9, 0.24, 0.06), bev=0.1), 'madera')                          # banco de sierra
    for x in (-0.55, 0.15): b.add(box((x, -0.55, 0.15), (0.06, 0.2, 0.22), bev=0), 'madera')
    b.add(prism((-0.2, -0.62, 0.38), (-0.2, -0.48, 0.38), 0.12, 12, bev=0), 'hierro')
    banner(b, 1.3, 0.75, 2.0, 'madera')
    return done(b, 'e_aserradero')
def mina_hierro():
    b = B(); pad(b, 1.6, 3); hill(b, -0.2, 0.6, 1.1, 21, 0.9)
    adit(b, -0.45, -0.3); rails(b, -0.45, -0.35, -0.5, -1.3); cart(b, -0.48, -1.0, 1.6, 'carbon')
    b.add(prism((0.75, -0.35, 0.0), (0.75, -0.35, 0.65), 0.42, 8, r2=0.24), 'mampo')              # horno de colmena
    b.add(prism((0.75, -0.35, 0.65), (0.75, -0.35, 1.25), 0.12, 6, r2=0.09), 'ladrillo')
    b.add(box((0.75, -0.75, 0.2), (0.24, 0.1, 0.26), bev=0.15), 'fuego')
    b.add(box((0.85, 0.5, 0.5), (0.24, 0.24, 1.1), bev=0.1), 'ladrillo')                          # chimenea
    shed(b, 0.85, 0.35, 0.8, 0.55, 0.42, 0.2, 'sillar')
    for k in range(3):
        for i in range(3 - k): b.add(box((0.1 + i * 0.16 + k * 0.08, -1.05, 0.12 + k * 0.06), (0.14, 0.3, 0.06), bev=0.2), 'metal')
    b.add(blob((0.65, -1.15, 0.05), 0.2, 4, 1, 0.5), 'carbon')
    banner(b, -1.15, -0.55, 2.0, 'hierro')
    return done(b, 'e_mina_hierro')
def cantera():
    b = B(); pad(b, 1.7, 4)
    for k, (r, h, y) in enumerate([(1.2, 0.25, 0.5), (0.95, 0.5, 0.65), (0.7, 0.75, 0.8), (0.45, 1.0, 0.9)]):   # roca escalonada
        b.add(box((-0.1 + k * 0.05, y, h / 2), (r * 2, r * 1.2, h), rot=0.05 * k, bev=0.06), 'rocam')
    for (x, y, z) in [(0.9, -0.6, 0), (1.15, -0.4, 0), (0.95, -0.4, 0.22), (1.0, -0.85, 0)]: b.add(box((x, y, 0.18 + z), (0.26, 0.2, 0.2), rot=0.1, bev=0.1), 'sillar')
    for (x, y) in [(0.55, -1.0), (0.3, -1.15)]: b.add(box((x, y, 0.18), (0.24, 0.2, 0.2), rot=0.4, bev=0.1), 'sillar')
    # grúa de madera
    b.add(box((-0.6, -0.4, 0.75), (0.1, 0.1, 1.5), bev=0.1), 'madera')
    b.add(prism((-0.6, -0.4, 1.45), (0.2, -0.75, 1.15), 0.04, 4, bev=0), 'madera')
    b.add(prism((-0.6, -0.4, 0.3), (-0.6, -0.4 + 0.0, 1.45), 0.05, 4, bev=0), 'madera')
    b.add(prism((0.2, -0.75, 1.15), (0.2, -0.75, 0.45), 0.008, 4, bev=0), 'cuero'); b.add(box((0.2, -0.75, 0.34), (0.26, 0.2, 0.2), bev=0.1), 'sillar')
    b.add(prism((-0.75, -0.4, 0.22), (-0.45, -0.4, 0.22), 0.2, 10, bev=0), 'madera')
    shed(b, -1.0, 0.25, 0.6, 0.5, 0.38, 0.4, 'madera'); cart(b, 0.0, -1.2, 0.2, 'rocam')
    banner(b, 1.3, 0.2, 2.0, 'piedra')
    return done(b, 'e_cantera')
def granja():
    b = B(); pad(b, 1.9, 5, 'tierra')
    shed(b, 0.6, 0.65, 1.1, 0.75, 0.55, 0.0, 'madera')
    pb = PB()                                                                    # molino
    pb.add(prism((0, 0, -0.05), (0, 0, 1.1), 0.32, 8, r2=0.24), 'sillar'); pb.add(pyramid((0, 0, 1.1), 0.32, 0.45, 8, math.pi / 8), 'teja')
    hub = (0, -0.32, 1.0)
    for k in range(4):
        a = k * math.pi / 2 + 0.35
        bm = box((0, 0, 0.45), (0.17, 0.02, 0.8), bev=0); tilt(bm, 'Y', a, (0, 0, 0)); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector(hub)); pb.add(bm, 'blanco')
        bm = box((0, 0, 0.45), (0.03, 0.03, 0.9), bev=0); tilt(bm, 'Y', a, (0, 0, 0)); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((0, -0.34, 1.0))); pb.add(bm, 'madera')
    pb.add(box((0, -0.33, 0.2), (0.18, 0.04, 0.34), bev=0.15), 'oscuro'); grp(b, pb, -0.8, 0.6)
    # los campos de trigo se pintan sobre el terreno en el mapa (no son 3D)
    for (x, y) in [(1.0, -0.35), (1.25, -0.6), (0.85, -0.7)]: b.add(prism((x, y, 0.05), (x, y, 0.4), 0.16, 8, r2=0.06), 'paja')
    fence(b, [(-1.3, -1.3), (0.5, -1.3), (0.5, -0.2)])
    cart(b, 0.9, 0.0, 0.8, 'paja'); banner(b, -0.1, 0.25, 2.0, 'grano')
    return done(b, 'e_granja')
# ================= rasgos de provincia =================
def rancho():
    b = B(); pad(b, 1.8, 6, 'tierra')
    shed(b, -0.7, 0.75, 1.2, 0.6, 0.45, 0.0, 'madera')
    pts = [(-1.4, 0.3), (1.3, 0.3), (1.3, -1.3), (-1.4, -1.3), (-1.4, 0.3)]; fence(b, pts)
    horse(b, -0.6, -0.5, 0.4, 'caballo'); horse(b, 0.3, -0.85, 2.6, 'caballo2'); horse(b, 0.7, -0.3, -0.3, 'caballo'); horse(b, -0.2, -0.15, 1.9, 'caballo2')
    b.add(box((1.0, 0.75, 0.22), (0.45, 0.35, 0.3), bev=0.3), 'paja'); b.add(box((0.0, 0.0, 0.12), (0.5, 0.14, 0.1), bev=0.2), 'madera')
    banner(b, 1.4, 0.55, 2.0, 'caballos')
    return done(b, 'e_rancho')
def santuario():
    b = B(); pad(b, 1.6, 7, 'losas')
    rnd = random.Random(8)
    for i in range(9):
        a = 2 * math.pi * i / 9 + 0.2; h = 0.6 + rnd.random() * 0.4
        b.add(tilt(box((math.cos(a) * 1.25, math.sin(a) * 1.25, h / 2), (0.22, 0.16, h), rot=a, bev=0.15), 'X', (rnd.random() - 0.5) * 0.15, (0, 0, 0)), 'sillar2')
    for x in (-0.35, 0.35):
        for y in (-0.3, 0.3): b.add(box((x, y + 0.1, 0.45), (0.1, 0.1, 0.9), bev=0.15), 'sillar')
    b.add(gable((0, 0.1, 0.9), 0.95, 0.85, 0.5, o=0.08, rot=math.pi / 2), 'teja')
    b.add(prism((0, 0.1, 0.0), (0, 0.1, 0.25), 0.25, 8, r2=0.3), 'bronce2'); b.add(blob((0, 0.1, 0.3), 0.16, 9, 1, 1.3), 'fuego')
    banner(b, 0.75, -0.6, 1.8, 'santuario')
    return done(b, 'e_santuario')
def puerto():
    """puerto natural: muelle sobre pilotes hacia +Y (agua), casa del puerto en tierra"""
    b = B(); pad(b, 1.2, 9, 'tierra'); L = 2.2
    b.add(box((0.2, 0.6 + L / 2, 0.14), (0.7, L, 0.06), bev=0.1), 'madera')
    for k in range(6):
        for x in (-0.12, 0.52): b.add(box((x, 0.7 + k * 0.4, -0.3), (0.07, 0.07, 0.9), bev=0.2), 'madera')
    b.add(box((0.85, 1.9, 0.14), (0.6, 0.5, 0.06), bev=0.1), 'madera')
    grp(b, casa2(1.1, 0.8, 0.45, 0.42, 0.5, dormers=0, awning=(0.1, 0.5), seed=12), -0.3, -0.25, math.pi)
    for (x, y) in [(0.4, 1.0), (0.55, 1.15)]: crate(b, x, y, 0.17, 0.14)
    barrel(b, 0.0, 1.3, 0.17)
    pb = PB(); hull(pb, 1.1, 0.36, 0.22, m='madera'); grp(b, pb, 1.05, 2.6, 0.2)
    banner(b, 0.75, 0.05, 1.9, 'puerto')
    return done(b, 'e_puerto')
def bandidos():
    b = B(); pad(b, 1.7, 10, 'tierra'); rnd = random.Random(10)
    for i in range(22):                                                         # empalizada de estacas
        a = 2 * math.pi * i / 22
        if 0.9 < a < 1.5: continue
        r = 1.45 + rnd.uniform(-0.06, 0.06); h = 0.5 + rnd.random() * 0.2; x, y = math.cos(a) * r, math.sin(a) * r
        b.add(prism((x, y, 0), (x, y, h), 0.07, 5, bev=0), 'corteza'); b.add(prism((x, y, h), (x, y, h + 0.14), 0.07, 5, r2=0, bev=0), 'corteza')
    for (x, y, a, m) in [(-0.6, 0.3, 0.3, 'lona'), (0.35, 0.55, -0.4, 'cuero'), (-0.5, -0.6, 1.0, 'lona')]:
        b.add(rot_bm(pyramid((x, y, 0.05), 0.42, 0.6, 4, math.pi / 4), a, (x, y, 0)), m)
    b.add(prism((0.1, -0.1, 0.05), (0.1, -0.1, 0.12), 0.2, 8, bev=0), 'sillar2'); b.add(blob((0.1, -0.1, 0.18), 0.1, 2, 1, 1.4), 'fuego')
    for (x, y) in [(0.45, -0.3), (-0.2, 0.1)]: b.add(box((x, y, 0.12), (0.4, 0.1, 0.08), rot=rnd.random(), bev=0.2), 'corteza')
    tx, ty = 0.75, -0.75                                                         # atalaya de troncos
    for dx in (-0.18, 0.18):
        for dy in (-0.18, 0.18): b.add(prism((tx + dx, ty + dy, 0), (tx + dx * 0.7, ty + dy * 0.7, 1.15), 0.035, 5, bev=0), 'corteza')
    b.add(box((tx, ty, 1.15), (0.42, 0.42, 0.05), bev=0.1), 'madera'); b.add(rot_bm(pyramid((tx, ty, 1.45), 0.38, 0.22, 4, math.pi / 4), 0.2, (tx, ty, 0)), 'lona')
    for dx in (-0.16, 0.16):
        for dy in (-0.16, 0.16): b.add(box((tx + dx, ty + dy, 1.32), (0.03, 0.03, 0.3), bev=0), 'corteza')
    for k in range(3): crate(b, -1.0 + k * 0.18, 0.75 - k * 0.1, s=0.14, a=k)
    banner(b, -0.95, -0.25, 1.7, 'bandidos')
    return done(b, 'e_bandidos')

# ================= casas v2: entramado oscuro, hastiales a la calle, techos de lajas con alero (lámina 18) =================
M['viga'] = mat('Viga', (70, 44, 28), 0.85)
M['postigo'] = mat('Postigo', (92, 58, 34), 0.85)
M['chimenea'] = mat('Chimenea', (150, 66, 44), 0.9)
def roof2(b, c, L, w, h, o, rot, m, t=0.045, wall='revoque', ends=True):
    """techo a dos aguas de dos losas con grosor y alero; el hastial (triángulo) queda de revoque. Cumbrera a lo largo de X local."""
    a = math.atan2(h, w / 2); sl = math.hypot(w / 2, h) + o
    Mx = Matrix.Translation(c) @ Matrix.Rotation(rot, 4, 'Z')
    for sg in (-1, 1):
        bm = box((0, 0, 0), (L + 2 * o, sl, t), bev=0.15)
        bmesh.ops.translate(bm, verts=bm.verts, vec=(0, sg * (sl / 2 - o * 0.0), t / 2))
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(-sg * a, 3, 'X'))
        # bajar la losa para que el borde superior toque la cumbrera
        bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, h))
        bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, m)
    bm = box((0, 0, 0), (L + 2 * o + 0.04, 0.07, 0.07), bev=0.2); bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, h + 0.03))
    bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, m)                      # cumbrera
    if ends:                                                                                  # hastiales
        bm = gable((0, 0, 0), w, L, h * 0.97, o=0, rot=math.pi / 2); bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, wall)
def beam(b, p, q, r=0.022, m='viga'): b.add(prism(p, q, r, 4, bev=0), m)
def gable_end(b, c, w, h, rot, y, win_=True):
    """entramado del hastial: pendolón, pares y tirante; y = desplazamiento hacia afuera"""
    Mx = Matrix.Translation(c) @ Matrix.Rotation(rot, 4, 'Z')
    T = lambda x, z: tuple(Mx @ Vector((x, y, z)))
    beam(b, T(-w / 2, 0.02), T(0, h)); beam(b, T(w / 2, 0.02), T(0, h)); beam(b, T(0, 0), T(0, h))
    beam(b, T(-w * 0.27, h * 0.45), T(w * 0.27, h * 0.45))
    beam(b, T(-w / 2, 0.02), T(w / 2, 0.02), 0.03)
    if win_ and h > 0.3:
        for sx in (-1, 1): beam(b, T(sx * w * 0.14, h * 0.08), T(sx * w * 0.36, h * 0.35))
def win2(b, x, y, z, rot=0.0, n=2, shut=True, s=1.0):
    """ventana de parteluz con marco oscuro, alféizar y postigos"""
    Mx = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
    def B_(c, sz, m, bev=0.12):
        bm = box(c, sz, bev=bev); bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, m)
    W = (0.11 * n + 0.05) * s; H = 0.24 * s
    B_((0, 0, 0), (W, 0.045, H), 'viga'); B_((0, -0.012, 0.005), (W - 0.05 * s, 0.045, H - 0.05 * s), 'vidrio', 0.05)
    for i in range(1, n): B_((-W / 2 + W * i / n, -0.016, 0), (0.016 * s, 0.045, H - 0.04 * s), 'viga', 0)
    B_((0, -0.016, 0.01), (W - 0.04 * s, 0.045, 0.014 * s), 'viga', 0)
    B_((0, -0.025, -H / 2 - 0.015), (W + 0.06 * s, 0.07, 0.03 * s), 'sillar2', 0.2)
    if shut:
        for sx in (-1, 1): B_((sx * (W / 2 + 0.045 * s), -0.01, 0), (0.08 * s, 0.025, H * 0.95), 'postigo', 0.1)
def timber_wall(b, x0, x1, y, z0, z1, ax='x', braces=True):
    """vigas sobre una pared de revoque: postes, soleras, riostras en cruz alternadas"""
    P = (lambda u, z: (u, y, z)) if ax == 'x' else (lambda u, z: (y, u, z))
    L = x1 - x0; n = max(2, round(L / 0.38)); h = z1 - z0
    for i in range(n + 1): u = x0 + L * i / n; beam(b, P(u, z0), P(u, z1), 0.021)
    beam(b, P(x0, z0 + 0.02), P(x1, z0 + 0.02), 0.032); beam(b, P(x0, z1 - 0.02), P(x1, z1 - 0.02), 0.032)
    beam(b, P(x0, z0 + h * 0.42), P(x1, z0 + h * 0.42), 0.018)
    if braces:
        for i in (0, n - 1):
            u0 = x0 + L * i / n; u1 = x0 + L * (i + 1) / n
            beam(b, P(u0, z0 + 0.03), P(u1, z0 + h * 0.42), 0.017); beam(b, P(u1, z0 + 0.03), P(u0, z0 + h * 0.42), 0.017)
def quoins(b, w, d, h, m='sillar2'):
    k = 0
    for sx in (-1, 1):
        for sy in (-1, 1):
            for i in range(int(h / 0.13)):
                big = (i + k) % 2 == 0; s1 = 0.15 if big else 0.1
                b.add(box((sx * (w / 2 - s1 / 2 + 0.012), sy * (d / 2 - (0.1 if big else 0.15) / 2 + 0.012), 0.065 + i * 0.13), (s1, 0.1 if big else 0.15, 0.115), bev=0.12), m)
            k += 1
def chimney(b, x, y, z0, h):
    b.add(box((x, y, z0 + h / 2), (0.17, 0.17, h), bev=0.12), 'sillar')
    b.add(box((x, y, z0 + h + 0.02), (0.21, 0.21, 0.05), bev=0.2), 'sillar2')
    for dx in (-0.035, 0.035): b.add(prism((x + dx, y, z0 + h + 0.04), (x + dx, y, z0 + h + 0.13), 0.028, 6, bev=0), 'chimenea')
def casa2(w=1.3, d=0.9, h1=0.5, h2=0.48, rh=0.62, fg=(), tower=None, awning=None, dormers=1, flag=False, chims=1, roof='teja', seed=0):
    """casa Aldric v2. fg = hastiales a la calle: lista de (x, ancho)."""
    rnd = random.Random(seed); b = PB(); j = 0.07; W2 = w + 2 * j; D2 = d + 2 * j
    b.add(box((0, 0, 0.02), (w + 0.08, d + 0.08, 0.12), bev=0.15), 'sillar2')
    b.add(box((0, 0, h1 / 2), (w, d, h1), bev=0.02), 'sillar'); quoins(b, w, d, h1)
    z0 = h1; b.add(box((0, 0, z0 + 0.035), (W2 + 0.03, D2 + 0.03, 0.07), bev=0.15), 'viga')
    for i in range(int(w / 0.22) + 1): b.add(box((-w / 2 + 0.05 + i * 0.22, -D2 / 2 + 0.03, z0 - 0.02), (0.05, 0.12, 0.05), bev=0), 'viga')   # canes del voladizo
    zu = z0 + 0.07; top = zu + h2
    b.add(box((0, 0, zu + h2 / 2), (W2, D2, h2), bev=0.02), 'revoque')
    occ = [(x - gw / 2 - 0.02, x + gw / 2 + 0.02) for x, gw in fg]
    free = lambda x: all(not (a < x < c) for a, c in occ)
    timber_wall(b, -W2 / 2, W2 / 2, -D2 / 2 - 0.012, zu, top); timber_wall(b, -W2 / 2, W2 / 2, D2 / 2 + 0.012, zu, top)
    timber_wall(b, -D2 / 2, D2 / 2, -W2 / 2 - 0.012, zu, top, 'y'); timber_wall(b, -D2 / 2, D2 / 2, W2 / 2 + 0.012, zu, top, 'y')
    # ventanas de la planta alta (fachada y fondo)
    xs = [x for x in (-0.34 * W2, 0.0, 0.34 * W2) if free(x)] if W2 > 1.1 else [x for x in (-0.22 * W2, 0.22 * W2) if free(x)]
    for x in xs: win2(b, x, -D2 / 2 - 0.03, zu + h2 * 0.6, n=2)
    for x in (-0.25 * W2, 0.25 * W2): win2(b, x, D2 / 2 + 0.03, zu + h2 * 0.6, math.pi, n=2)
    for y in (-0.2 * D2, 0.2 * D2): win2(b, -W2 / 2 - 0.03, y, zu + h2 * 0.6, -math.pi / 2, n=1); win2(b, W2 / 2 + 0.03, y, zu + h2 * 0.6, math.pi / 2, n=1)
    # planta baja: puerta con arco, ventanas
    dx = (-0.28 if rnd.random() < 0.5 else 0.28) * w
    b.add(box((dx, -d / 2 - 0.02, 0.21), (0.3, 0.06, 0.46), bev=0.12), 'sillar2')
    b.add(box((dx, -d / 2 - 0.035, 0.19), (0.21, 0.05, 0.38), bev=0.08), 'postigo')
    for k in (-1, 0, 1): b.add(box((dx + k * 0.06, -d / 2 - 0.06, 0.19), (0.012, 0.02, 0.36), bev=0), 'viga')
    b.add(box((dx, -d / 2 - 0.14, 0.015), (0.32, 0.18, 0.05), bev=0.2), 'sillar2')                                # escalón
    for x in (-dx * 0.7, -dx * 0.1) if w > 1.1 else (-dx * 0.8,): win2(b, x, -d / 2 - 0.02, h1 * 0.58, n=2, s=0.85)
    for x in (-0.25 * w, 0.25 * w): win2(b, x, d / 2 + 0.02, h1 * 0.58, math.pi, n=1, s=0.85)
    # techo principal (cumbrera paralela a la fachada) con hastiales en los lados
    roof2(b, (0, 0, top), W2, D2, rh, 0.11, 0, roof)
    for sx in (-1, 1): gable_end(b, (sx * (W2 / 2 + 0.012), 0, top), D2, rh * 0.95, math.pi / 2, 0)
    # hastiales a la calle: crujía que avanza y techo transversal
    e = 0.16
    for gx, gw in fg:
        yb = -D2 / 2 - e; ln = D2 / 2 + e; yc = yb + ln / 2; gh = min(rh * 0.95, gw * 0.62)
        b.add(box((gx, yc, zu + h2 / 2), (gw, ln, h2), bev=0.02), 'revoque')
        b.add(box((gx, yb + 0.06, z0 + 0.035), (gw + 0.04, 0.14, 0.07), bev=0.15), 'viga')
        timber_wall(b, gx - gw / 2, gx + gw / 2, yb - 0.012, zu, top)
        for sx in (-1, 1): timber_wall(b, yb, -D2 / 2, gx + sx * (gw / 2 + 0.012), zu, top, 'y', braces=False)
        win2(b, gx, yb - 0.03, zu + h2 * 0.58, n=3)
        roof2(b, (gx, yc + 0.0, top), ln + 0.02, gw, gh, 0.1, math.pi / 2, roof)
        gable_end(b, (gx, yb - 0.012, top), gw, gh * 0.95, 0, 0)
        if gh > 0.32: win2(b, gx, yb - 0.03, top + gh * 0.3, n=1, s=0.75, shut=False)
    # buhardillas en el faldón
    dxs = [x for x in (-0.25 * W2, 0.25 * W2, 0.0) if free(x)][:dormers]
    for x in dxs:
        dz = top + rh * 0.28; dy = -D2 / 4 + 0.02
        b.add(box((x, dy - 0.04, dz + 0.1), (0.3, 0.36, 0.26), bev=0.03), 'revoque')
        roof2(b, (x, dy - 0.04, dz + 0.23), 0.4, 0.3, 0.17, 0.05, math.pi / 2, roof)
        win2(b, x, dy - 0.23, dz + 0.1, n=1, s=0.8, shut=False)
    # chimeneas
    for k in range(chims):
        cx = (0.3 if k == 0 else -0.36) * W2 * (1 if rnd.random() < 0.5 else -1); chimney(b, cx, D2 * 0.15, top + rh * 0.2, rh * 0.95)
    if tower:                                                                   # torrecilla redonda con chapitel
        tx, ty = tower; th = top + 0.32; r = 0.26
        b.add(prism((tx, ty, -0.02), (tx, ty, th), r, 8), 'sillar')
        for zz in (0.02, h1 + 0.035): b.add(prism((tx, ty, zz), (tx, ty, zz + 0.07), r * 1.06, 8, bev=0.15), 'sillar2')
        b.add(prism((tx, ty, th), (tx, ty, th + 0.07), r * 1.15, 8), 'viga')
        b.add(pyramid((tx, ty, th + 0.07), r * 1.28, 0.95, 8, math.pi / 8), roof)
        b.add(prism((tx, ty, th + 0.99), (tx, ty, th + 1.25), 0.016, 4, bev=0), 'orom'); b.add(prism((tx, ty, th + 1.12), (tx, ty, th + 1.16), 0.05, 6, bev=0), 'orom')
        a = math.atan2(ty, tx)
        for zz in (h1 * 0.6, top - 0.15): win2(b, tx + math.cos(a) * r * 0.98, ty + math.sin(a) * r * 0.98, zz, a + math.pi / 2, n=1, s=0.7, shut=False)
    if flag:                                                                    # estandarte azul colgado de un brazo
        fx = W2 / 2 + 0.03; b.add(prism((fx, -D2 / 2 + 0.1, top - 0.08), (fx + 0.32, -D2 / 2 + 0.1, top - 0.08), 0.015, 4, bev=0), 'viga')
        bm = bmesh.new(); pts = [(0, 0), (0.22, 0), (0.22, -0.4), (0.11, -0.32), (0, -0.4)]
        f = bm.faces.new([bm.verts.new((fx + 0.07 + px, -D2 / 2 + 0.1, top - 0.1 + pz)) for px, pz in pts]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        r_ = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r_['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0.015, 0))
        b.add(bm, 'azul'); b.add(box((fx + 0.18, -D2 / 2 + 0.09, top - 0.26), (0.08, 0.03, 0.08), bev=0.1), 'orom')
    if awning:
        ax_, aw = awning
        slab(b, (ax_, -d / 2 - 0.2, h1 - 0.04), (aw, 0.42, 0.022), 0.42, 'azul')
        b.add(box((ax_, -d / 2 - 0.39, h1 - 0.13), (aw, 0.02, 0.06), bev=0), 'oro')
        for sx in (-1, 1): b.add(box((ax_ + sx * aw / 2 * 0.92, -d / 2 - 0.38, h1 / 2 - 0.1), (0.035, 0.035, h1 - 0.16), bev=0), 'viga')
        b.add(box((ax_, -d / 2 - 0.25, 0.22), (aw * 0.85, 0.26, 0.05), bev=0.1), 'madera')
        for k in range(3): crate(b, ax_ - aw * 0.3 + k * aw * 0.3, -d / 2 - 0.25, 0.25, 0.09, 0.3 * k)
    return b
# ================= edificios de ciudad nuevos =================
def almacen():
    b = B(); pad(b, 1.6, 11, 'losas')
    grp(b, casa2(1.9, 1.1, 0.62, 0.56, 0.74, fg=((0.42, 0.62),), tower=(1.0, 0.45), awning=(-0.4, 0.7), flag=True, chims=2, seed=13), 0, 0.2)
    b.add(prism((-1.1, -0.2, 1.1), (-1.55, -0.35, 1.25), 0.04, 4, bev=0), 'madera')                    # pescante de carga
    b.add(prism((-1.55, -0.35, 1.25), (-1.55, -0.35, 0.6), 0.008, 4, bev=0), 'cuero'); crate(b, -1.55, -0.35, 0.45, 0.16)
    for (x, y, s) in [(-1.2, -0.75, 0.2), (-0.95, -0.85, 0.16), (-1.15, -0.95, 0.14), (0.6, -0.85, 0.18)]: crate(b, x, y, 0.08, s, 0.2)
    for (x, y) in [(0.9, -0.7), (1.05, -0.85), (0.3, -0.95)]: barrel(b, x, y)
    b.add(box((-1.1, -0.82, 0.37), (0.16, 0.16, 0.14), bev=0.2), 'trigo')
    return done(b, 'e_almacen')
def talleres():
    b = B(); pad(b, 1.7, 12, 'losas')
    grp(b, casa2(1.6, 0.85, 0.5, 0.46, 0.58, fg=((-0.45, 0.56),), awning=(0.25, 0.8), chims=2, seed=14), -0.15, 0.55)
    b.add(prism((1.05, -0.3, 0.05), (1.05, -0.3, 0.7), 0.32, 8, r2=0.2), 'ladrillo'); b.add(prism((1.05, -0.3, 0.7), (1.05, -0.3, 1.0), 0.09, 6), 'ladrillo')   # horno
    b.add(box((1.05, -0.62, 0.2), (0.18, 0.08, 0.2), bev=0.15), 'fuego')
    for k, (x, y, m) in enumerate([(-0.7, -0.6, 'azul'), (-0.35, -0.8, 'rojo'), (-0.95, -0.95, 'oro')]):        # tinas de tinte
        b.add(prism((x, y, 0.05), (x, y, 0.3), 0.15, 8), 'madera'); b.add(prism((x, y, 0.29), (x, y, 0.31), 0.12, 8, bev=0), m)
    b.add(box((0.25, -0.7, 0.3), (0.6, 0.28, 0.05), bev=0.1), 'madera')
    for x in (0.0, 0.5): b.add(box((x, -0.7, 0.16), (0.05, 0.22, 0.22), bev=0), 'madera')
    for (x, y) in [(0.15, -0.72), (0.35, -0.68)]: b.add(prism((x, y, 0.33), (x, y, 0.45), 0.05, 6, r2=0.035), 'ladrillo')
    for k in range(3): slab(b, (-0.5 + k * 0.3, -1.2, 0.35), (0.25, 0.02, 0.4), 0, ['azul', 'rojo', 'oro'][k])   # telas al sol
    b.add(box((-0.2, -1.2, 0.56), (1.1, 0.02, 0.02), bev=0), 'madera')
    return done(b, 'e_talleres')
def casas():
    V = [dict(w=1.3, d=0.9, fg=((-0.33, 0.56),), dormers=1, seed=1),
         dict(w=1.0, d=0.85, h2=0.52, rh=0.7, dormers=1, seed=2),
         dict(w=1.7, d=0.95, fg=((-0.5, 0.58), (0.5, 0.58)), dormers=1, chims=2, awning=(0.0, 0.7), seed=3),
         dict(w=1.5, d=0.9, fg=((-0.4, 0.56),), tower=(0.8, -0.4), flag=False, seed=4),
         dict(w=0.95, d=0.8, h1=0.46, h2=0.44, rh=0.6, dormers=0, awning=(0.05, 0.6), seed=5),
         dict(w=1.9, d=1.0, h1=0.55, h2=0.52, rh=0.72, fg=((-0.6, 0.62), (0.35, 0.62)), tower=(-1.0, -0.45), awning=(0.0, 0.62), dormers=1, chims=2, flag=True, seed=6)]
    for i, kw in enumerate(V):
        b = B(); grp(b, casa2(**kw), 0, 0); done(b, 'e_casa_' + 'abcdef'[i])

# ================= casas por raza (villas de cada pueblo) =================
M['maderaN'] = mat('MaderaNegra', (46, 36, 30), 0.9)
M['hueso'] = mat('Hueso', (206, 196, 170), 0.8)
def door(b, x, y, w=0.24, h=0.4, rot=0.0, frame='sillar2'):
    Mx = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')
    def B_(c, sz, m, bev=0.12):
        bm = box(c, sz, bev=bev); bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, m)
    B_((0, 0, h / 2 + 0.02), (w + 0.08, 0.06, h + 0.06), frame); B_((0, -0.015, h / 2), (w, 0.05, h), 'postigo', 0.06)
    B_((0, -0.1, 0.015), (w + 0.1, 0.16, 0.04), frame, 0.2)
def dome(b, c, r, h, m, n=6, sides=12):
    x, y, z = c; prev = 0.0
    for i in range(n):
        a0 = i / n * math.pi / 2; a1 = (i + 1) / n * math.pi / 2
        b.add(prism((x, y, z + math.sin(a0) * h), (x, y, z + math.sin(a1) * h), r * math.cos(a0), sides, r2=max(0.01, r * math.cos(a1)), bev=0), m)
def rock(b, x, y, z, s, seed):
    rr = random.Random(seed); b.add(box((x, y, z), (s * (0.8 + rr.random() * 0.5), s * (0.7 + rr.random() * 0.5), s * (0.6 + rr.random() * 0.4)), rot=rr.random() * 3, bev=0.3), 'rocam')

def casa_durn(w=1.3, d=1.0, h=0.62, rh=0.34, rocks=False, forge=False, seed=0):
    """casa enana: muros gruesos de mampostería, esquinas de sillar, techo bajo de mucho alero, puerta en arco, chimenea ancha"""
    rnd = random.Random(seed); b = PB()
    b.add(box((0, 0, 0.04), (w + 0.16, d + 0.16, 0.16), bev=0.15), 'sillar2')
    b.add(box((0, 0, h / 2), (w, d, h), bev=0.04), 'mampo'); quoins(b, w, d, h, 'sillar2')
    b.add(box((0, 0, h + 0.04), (w + 0.1, d + 0.1, 0.08), bev=0.15), 'sillar2')                       # cornisa
    dx = (rnd.random() - 0.5) * w * 0.4
    b.add(box((dx, -d / 2 - 0.03, 0.26), (0.4, 0.08, 0.52), bev=0.1), 'sillar2')
    b.add(box((dx, -d / 2 - 0.06, 0.21), (0.26, 0.05, 0.42), bev=0.06), 'postigo')
    for k in (-1, 1): b.add(box((dx, -d / 2 - 0.09, 0.21 + k * 0.1), (0.24, 0.02, 0.025), bev=0), 'hierro')   # herrajes
    b.add(box((dx, -d / 2 - 0.16, 0.03), (0.44, 0.2, 0.06), bev=0.2), 'sillar2')
    for x in (-w * 0.3, w * 0.3):
        if abs(x - dx) > 0.3: win2(b, x, -d / 2 - 0.03, h * 0.58, n=1, s=0.8, shut=False)
    win2(b, 0, d / 2 + 0.03, h * 0.58, math.pi, n=2, s=0.8, shut=False)
    roof2(b, (0, 0, h + 0.08), w + 0.1, d + 0.1, rh, 0.2, 0, 'teja', t=0.07, wall='mampo')
    cx = w * 0.3 * (1 if rnd.random() < 0.5 else -1)
    b.add(box((cx, d * 0.18, h + rh * 0.5), (0.3, 0.26, rh + 0.5), bev=0.1), 'mampo'); b.add(box((cx, d * 0.18, h + rh + 0.27), (0.36, 0.32, 0.06), bev=0.2), 'sillar2')
    if forge:
        b.add(box((cx, d * 0.18, h + rh + 0.31), (0.18, 0.14, 0.04), bev=0), 'fuego')
        b.add(box((w / 2 + 0.25, -0.1, 0.2), (0.3, 0.4, 0.4), bev=0.1), 'sillar2'); b.add(box((w / 2 + 0.25, -0.31, 0.2), (0.16, 0.03, 0.14), bev=0), 'fuego')
        b.add(box((w / 2 + 0.25, -0.55, 0.2), (0.12, 0.25, 0.08), bev=0.1), 'hierro'); b.add(box((w / 2 + 0.25, -0.55, 0.08), (0.1, 0.1, 0.16), bev=0.1), 'madera')
    if rocks:
        for i in range(6): rock(b, (i - 2.5) * w * 0.22, d / 2 + 0.22 + rnd.random() * 0.1, 0.2 + rnd.random() * 0.35, 0.42, seed * 10 + i)
    for k in range(rnd.randint(1, 2)): barrel(b, -w / 2 - 0.12, -d * 0.2 + k * 0.2)
    return b

def casa_thalyr(kind='a', seed=0):
    """casa élfica: esbelta, revoque claro con postes de madera, techo muy empinado con alero, torrecilla con aguja, enredaderas"""
    rnd = random.Random(seed); b = PB()
    if kind == 'b':                                                                 # casa redonda con techo cónico alto
        r = 0.55; h = 0.75
        b.add(prism((0, 0, -0.02), (0, 0, 0.08), r + 0.08, 12), 'sillar')
        b.add(prism((0, 0, 0.06), (0, 0, h), r, 12, bev=0.1), 'revoque')
        for i in range(12):
            a = i / 12 * 6.283; b.add(prism((math.cos(a) * r * 1.01, math.sin(a) * r * 1.01, 0.06), (math.cos(a) * r * 1.01, math.sin(a) * r * 1.01, h), 0.025, 4, bev=0), 'madera')
        b.add(prism((0, 0, h - 0.02), (0, 0, h + 0.06), r * 1.12, 12), 'madera')
        b.add(pyramid((0, 0, h + 0.05), r * 1.35, 1.25, 12), 'teja')
        b.add(prism((0, 0, h + 1.25), (0, 0, h + 1.55), 0.018, 4, bev=0), 'orom')
        door(b, 0, -r - 0.01, 0.22, 0.42, frame='madera')
        for a in (0.9, 2.2, 4.0): win2(b, math.cos(a - math.pi / 2) * r * 1.02, math.sin(a - math.pi / 2) * r * 1.02, h * 0.62, a, n=1, s=0.8, shut=False)
        for i in range(5): b.add(box((math.cos(i * 0.7 + 0.3) * r * 1.03, math.sin(i * 0.7 + 0.3) * r * 1.03, 0.25 + rnd.random() * 0.3), (0.16, 0.06, 0.28), rot=i * 0.7 + 0.3 + 1.57, bev=0.3), 'hoja')
        return b
    w, d, h = (1.0, 0.8, 1.0) if kind == 'a' else (1.4, 0.9, 0.85)
    b.add(box((0, 0, 0.03), (w + 0.08, d + 0.08, 0.1), bev=0.15), 'sillar')
    b.add(box((0, 0, h / 2), (w, d, h), bev=0.02), 'revoque')
    for sx in (-1, 1):
        for sy in (-1, 1): b.add(prism((sx * w / 2, sy * d / 2, 0.05), (sx * w / 2, sy * d / 2, h + 0.02), 0.04, 6, bev=0), 'madera')
    for z in (0.08, h * 0.5, h): b.add(box((0, -d / 2 - 0.012, z), (w, 0.03, 0.04), bev=0), 'madera')
    door(b, -w * 0.2, -d / 2 - 0.01, 0.22, 0.44, frame='madera')
    for x in (w * 0.22,): win2(b, x, -d / 2 - 0.03, h * 0.35, n=1, s=0.85, shut=False)
    for x in (-w * 0.22, w * 0.22): win2(b, x, -d / 2 - 0.03, h * 0.78, n=1, s=0.85, shut=False)
    rh = 1.0 if kind == 'a' else 0.85
    roof2(b, (0, 0, h), w + 0.08, d + 0.08, rh, 0.16, 0, 'teja', wall='revoque')
    for sx in (-1, 1):                                                                    # puntas de alero levantadas
        for sy in (-1, 1): b.add(pyramid((sx * (w / 2 + 0.2), sy * (d / 2 + 0.12), h + 0.02), 0.06, 0.2, 4), 'teja')
    if kind == 'c':                                                                       # balcón con baranda
        b.add(box((0, -d / 2 - 0.2, h * 0.5), (w * 0.8, 0.38, 0.04), bev=0.1), 'madera')
        for i in range(7): b.add(box((-w * 0.38 + i * w * 0.127, -d / 2 - 0.38, h * 0.5 + 0.1), (0.02, 0.02, 0.18), bev=0), 'madera')
        b.add(box((0, -d / 2 - 0.38, h * 0.5 + 0.2), (w * 0.8, 0.03, 0.03), bev=0), 'madera')
    tx = w / 2 + 0.05; ty = d / 2 - 0.05; th = h + rh * 0.9; r = 0.2                     # torrecilla con aguja
    b.add(prism((tx, ty, 0), (tx, ty, th), r, 8), 'revoque'); b.add(prism((tx, ty, th), (tx, ty, th + 0.05), r * 1.18, 8), 'madera')
    b.add(pyramid((tx, ty, th + 0.05), r * 1.3, 1.1, 8, math.pi / 8), 'teja'); b.add(prism((tx, ty, th + 1.12), (tx, ty, th + 1.4), 0.014, 4, bev=0), 'orom')
    for i in range(7):
        b.add(box((-w / 2 - 0.02, -d / 2 + 0.1 + i * 0.1, 0.15 + rnd.random() * h * 0.7), (0.06, 0.16, 0.22), rot=0, bev=0.3), 'hoja')
    return b

def casa_myrr(kind='a', seed=0):
    """casa del desierto: cubos de revoque escalonados, azotea con pretil, cúpula, toldo de tela, celosías"""
    rnd = random.Random(seed); b = PB()
    def cubo(x, y, w, d, h, z=0.0):
        b.add(box((x, y, z + h / 2), (w, d, h), bev=0.02), 'revoque')
        b.add(box((x, y, z + h + 0.01), (w - 0.06, d - 0.06, 0.02), bev=0), 'losas')
        for sx, sy, lw, ld in ((0, -1, w, 0.05), (0, 1, w, 0.05), (-1, 0, 0.05, d), (1, 0, 0.05, d)):
            b.add(box((x + sx * (w / 2 - 0.025), y + sy * (d / 2 - 0.025), z + h + 0.06), (lw, ld, 0.12), bev=0.1), 'revoque')
    if kind == 'a':
        cubo(0, 0, 1.2, 1.0, 0.7); cubo(0.25, 0.15, 0.6, 0.6, 0.45, 0.7)
        dome(b, (-0.3, -0.2, 0.72), 0.24, 0.24, 'teja'); b.add(prism((-0.3, -0.2, 0.7), (-0.3, -0.2, 0.74), 0.27, 12, bev=0), 'revoque')
        door(b, -0.25, -0.51, 0.22, 0.4, frame='revoque')
        for x in (0.25,): b.add(box((x, -0.52, 0.45), (0.16, 0.04, 0.22), bev=0.1), 'madera')
        b.add(box((0.25, 0.15 - 0.31, 0.95), (0.14, 0.04, 0.2), bev=0.1), 'madera')
    elif kind == 'b':
        cubo(0, 0, 1.5, 0.9, 0.6)
        slab(b, (0.3, -0.62, 0.55), (0.7, 0.4, 0.02), 0.35, 'rojo' if rnd.random() < 0.5 else 'azul')
        for sx in (-1, 1): b.add(box((0.3 + sx * 0.33, -0.78, 0.25), (0.03, 0.03, 0.5), bev=0), 'madera')
        for k in range(3): crate(b, 0.1 + k * 0.2, -0.65, 0.08, 0.12, k)
        door(b, -0.4, -0.46, 0.22, 0.4, frame='revoque')
        b.add(box((0.55, 0.0, 0.82), (0.4, 0.4, 0.04), bev=0.1), 'madera'); b.add(box((0.55, 0.0, 0.66), (0.03, 0.03, 0.3), bev=0), 'madera')   # pérgola en la azotea
        slab(b, (0.55, 0.0, 0.86), (0.42, 0.42, 0.015), 0, 'blanco')
        for i in range(5): b.add(box((-0.75 + i * 0.14, -0.2, 0.08 + i * 0.12), (0.12, 0.3, 0.04), bev=0.1), 'revoque')   # escalera exterior (al costado)
    else:
        cubo(0, 0, 0.9, 0.9, 1.1); cubo(-0.7, 0.1, 0.6, 0.7, 0.55)
        dome(b, (0, 0, 1.12), 0.3, 0.3, 'teja'); b.add(prism((0, 0, 1.1), (0, 0, 1.14), 0.34, 12, bev=0), 'revoque')
        b.add(prism((0, 0, 1.42), (0, 0, 1.6), 0.012, 4, bev=0), 'orom')
        door(b, 0, -0.46, 0.24, 0.46, frame='revoque')
        for x in (-0.25, 0.25): b.add(box((x, -0.47, 0.82), (0.14, 0.04, 0.24), bev=0.1), 'madera')
    for k in range(rnd.randint(1, 3)): b.add(prism((0.7 + k * 0.05, -0.5 + k * 0.2, 0.0), (0.7 + k * 0.05, -0.5 + k * 0.2, 0.22), 0.08, 8, r2=0.05), 'ladrillo')   # tinajas
    return b

def casa_umbral(kind='a', seed=0):
    """ruina de la Ceniza: muros de piedra quemada con el borde roto y huecos, vigas carbonizadas al aire,
    un resto de techo hundido, escombros alrededor, púas, estandarte rojo hecho jirones y un brasero"""
    rnd = random.Random(seed); b = PB(); w, d, h = ((1.2, 0.95, 0.75) if kind != 'c' else (1.7, 1.0, 0.85))
    b.add(box((0, 0, 0.02), (w + 0.2, d + 0.2, 0.06), bev=0.25), 'carbon')
    def wall(x0, y0, x1, y1, keep):
        L = math.hypot(x1 - x0, y1 - y0); n = max(3, int(L / 0.13)); a = math.atan2(y1 - y0, x1 - x0)
        for i in range(n):
            t = (i + 0.5) / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            if rnd.random() > keep: continue
            hh = h * (0.25 + 0.75 * rnd.random() ** 0.6) * (1 - 0.5 * abs(t - 0.5) * (rnd.random() < 0.5))
            b.add(box((x, y, hh / 2), (L / n + 0.01, 0.12, hh), rot=a, bev=0.05), 'mampo')
            if rnd.random() < 0.3: b.add(box((x + rnd.uniform(-0.03, 0.03), y, hh + 0.05), (L / n * 0.7, 0.1, 0.1), rot=a + rnd.uniform(-0.3, 0.3), bev=0.3), 'sillar2')
    wall(-w / 2, -d / 2, w / 2, -d / 2, 0.8 if kind != 'b' else 0.55)
    wall(-w / 2, d / 2, w / 2, d / 2, 0.9)
    wall(-w / 2, -d / 2, -w / 2, d / 2, 0.85)
    wall(w / 2, -d / 2, w / 2, d / 2, 0.45 if kind != 'c' else 0.75)
    for sx in (-1, 1):
        for sy in (-1, 1): b.add(box((sx * w / 2, sy * d / 2, h * 0.45), (0.17, 0.17, h * (0.7 + 0.4 * rnd.random())), bev=0.1), 'sillar2')   # esquinas en pie
    # vigas carbonizadas: cabios sueltos, algunos caídos
    for i in range(5):
        x = -w / 2 + 0.1 + i * (w - 0.2) / 4
        if rnd.random() < 0.65:
            b.add(prism((x, -d / 2 - 0.05, h * 0.95), (x + rnd.uniform(-0.1, 0.1), 0.0, h + 0.45 - rnd.random() * 0.2), 0.035, 4, bev=0), 'maderaN')
        else:
            b.add(prism((x, -d / 2 + 0.1, 0.08), (x + rnd.uniform(-0.2, 0.2), d / 2 - 0.1, 0.25 + rnd.random() * 0.3), 0.035, 4, bev=0), 'maderaN')
    b.add(prism((-w / 2, 0, h + 0.3), (w / 2 * 0.4, 0, h + 0.38), 0.04, 4, bev=0), 'maderaN')                    # cumbrera rota
    # resto de techo hundido sobre la mitad trasera
    slab(b, (-w * 0.15, d * 0.22, h * 0.82), (w * 0.62, d * 0.55, 0.05), -0.55 - rnd.random() * 0.2, 'teja')
    # escombros
    for i in range(14 if kind != 'c' else 20):
        a = rnd.random() * 6.283; r = (w * 0.45) + rnd.random() * 0.4; s = 0.06 + rnd.random() * 0.1
        b.add(box((math.cos(a) * r, math.sin(a) * r * d / w, s * 0.4), (s * 1.4, s, s * 0.8), rot=rnd.random() * 3, bev=0.3), 'mampo' if i % 3 else 'sillar2')
    for i in range(5): b.add(box((rnd.uniform(-w, w) * 0.3, rnd.uniform(-d, d) * 0.3, 0.05), (0.14, 0.11, 0.08), rot=rnd.random() * 3, bev=0.3), 'mampo')
    for i in range(3): b.add(pyramid((w / 2 + 0.12, -d / 2 + 0.2 + i * 0.25, 0.0), 0.035, 0.5 + rnd.random() * 0.3, 4), 'hierro')   # estacas
    if kind != 'a':                                                                                          # estandarte rojo hecho jirones
        px = -w / 2 - 0.2
        b.add(prism((px, -d / 2, 0), (px, -d / 2, 1.5), 0.025, 4, bev=0), 'maderaN'); b.add(pyramid((px, -d / 2, 1.5), 0.04, 0.2, 4), 'hierro')
        for k in range(3): slab(b, (px + 0.07 + k * 0.07, -d / 2, 1.3 - k * 0.04), (0.07, 0.012, 0.4 - k * 0.1), 0, 'rojo')
    b.add(prism((0.15, -d / 2 - 0.25, 0), (0.15, -d / 2 - 0.25, 0.22), 0.09, 6, r2=0.13), 'hierro'); b.add(box((0.15, -d / 2 - 0.25, 0.25), (0.14, 0.14, 0.08), bev=0.3), 'fuego')
    return b

def casas_raza():
    V = {'dur': [lambda: casa_durn(seed=21), lambda: casa_durn(1.6, 1.0, 0.58, 0.3, rocks=True, seed=22), lambda: casa_durn(1.2, 0.95, 0.66, 0.36, forge=True, seed=23)],
         'myr': [lambda: casa_myrr('a', 41), lambda: casa_myrr('b', 42), lambda: casa_myrr('c', 43)],
         'umb': [lambda: casa_umbral('a', 51), lambda: casa_umbral('b', 52), lambda: casa_umbral('c', 53)]}
    for k, fs in V.items():
        for i, f in enumerate(fs):
            b = B(); grp(b, f(), 0, 0); done(b, 'e_%s_%s' % (k, 'abc'[i]))

exec(open(H3D + '/edificios/culturas.py').read())
for f in (mina_oro, aserradero, mina_hierro, cantera, granja, rancho, santuario, puerto, bandidos, almacen, talleres, casas, casas_raza, culturas): f()
# UV de los estandartes: 0..1 sobre la tela
for o in OBJ:
    me = o.data; uv = me.uv_layers['UVMap']
    for mi, m in enumerate(me.materials):
        if not m.name.startswith('Estandarte'): continue
        pol = [p for p in me.polygons if p.material_index == mi]
        vs = [me.vertices[i].co for p in pol for i in p.vertices]
        # el estandarte cuelga en un plano vertical: eje horizontal = el de mayor extensión en XY
        ex = max(v.x for v in vs) - min(v.x for v in vs); ey = max(v.y for v in vs) - min(v.y for v in vs)
        hz = (lambda v: v.x) if ex >= ey else (lambda v: v.y)
        h0 = min(hz(v) for v in vs); h1 = max(hz(v) for v in vs); z0 = min(v.z for v in vs); z1 = max(v.z for v in vs)
        for p in pol:
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = ((hz(c) - h0) / (h1 - h0), (c.z - z0) / (z1 - z0))
for o in OBJ: bake_ao(o, dist=0.5, n=16)
# caras grandes con pocos vértices (paredes, faldones): el AO de las esquinas oscurecía toda la pared
SOFT = ('Revoque', 'Sillar', 'SillarOscuro', 'Teja', 'Pizarra', 'Mamposteria')
for o in OBJ:
    me = o.data; col = me.color_attributes['Color']
    for p in me.polygons:
        if not me.materials[p.material_index].name.split('.')[0] in SOFT: continue
        for li in p.loop_indices:
            c = col.data[li].color[0]; c = 0.74 + 0.26 * c; col.data[li].color = (c, c, c, 1)
for o in list(bpy.context.scene.objects):
    if o not in OBJ: bpy.data.objects.remove(o)
for o in OBJ: print(o.name, len(o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUTF, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='WEBP', export_vertex_color='ACTIVE')
print('kit ok')
