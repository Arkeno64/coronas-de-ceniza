# Barcos 3D de cada facción (Emiliano 2026-12-23: «los barcos de cada reino»).
# Cinco tipos como en el juego: bote (tropas embarcadas sin barcos), tra (transporte), gal (galera), nav (carraca), lev (leviatán).
# El casco, la madera, la proa y los adornos cambian por cultura; la vela lleva el escudo de la facción.
# Uso: blender python -I barcos.py -- tropas/barcos.glb   (objetos <facción>_<barco>, proa hacia -Y, línea de agua en z=0)
import bpy, bmesh, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import acabado
from mathutils import Vector, Matrix
OUT = sys.argv[-1]
HERE = os.path.dirname(os.path.abspath(__file__)); TX = HERE + '/texturas/'; ESC = HERE + '/escudos/'
bpy.ops.wm.read_factory_settings(use_empty=True)
lin = lambda c: tuple(((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92 for v in c)
MATS = {}
def mat(name, rgb, metal=0.0, rough=0.7, tex=None, double=False, sup=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(rgb), 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if tex:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(tex)
        if rgb != (255, 255, 255):
            mx = m.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            mx.inputs['A'].default_value = (*lin(rgb), 1); m.node_tree.links.new(n.outputs['Color'], mx.inputs['B']); m.node_tree.links.new(mx.outputs['Result'], b.inputs['Base Color'])
        else: m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    if sup: acabado.pbr(m, sup)
    m.use_backface_culling = not double; MATS[name] = m; return m

def MATSET(cu):
    """los tres materiales maestros de cada cultura (guía materials: reusar, nombres MAT_, valores PBR de la tabla)"""
    c = CUL[cu]
    osc = ('MAT_Acero_enano', c['dark'], 'metal_cepillado', 'acero_oscuro.jpg') if cu == 'enano' else \
          ('MAT_Hielo_gigante', c['dark'], 'hielo', 'madera.jpg') if cu == 'gigante' else ('MAT_MaderaOscura_' + cu, c['dark'], 'madera_aceitada', 'madera.jpg')
    ador = ('MAT_Hueso_muerto', (205, 200, 180), 'hueso', None) if cu == 'muerto' else ('MAT_Oro', (230, 180, 80), 'oro', 'oro.jpg')
    return {'madera': mat('MAT_Madera_' + cu, c['wood'], tex=TX + 'tablas.jpg', sup='madera'),
            'oscura': mat(osc[0], osc[1], tex=TX + osc[3], sup=osc[2]),
            'adorno': mat(ador[0], ador[1], tex=ador[3] and TX + ador[3], sup=ador[2])}

class Ship:
    """junta piezas en un solo bmesh con índice de material y UV (caja o propia).
    Guía blender-hardsurface-modeling: cajas con chaflán que agarran la luz, vigas y palos como tubos con sombreado suave,
    sombreado suave + aristas duras por ángulo en lugar de todo facetado."""
    def __init__(s): s.b = bmesh.new(); s.uv = s.b.loops.layers.uv.new('UVMap'); s.mats = []; s.flat = set()
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def faces(s, fs, m, uvk=1.0, keep_uv=False, flat=False):
        i = s.mi(m)
        for f in fs:
            f.material_index = i
            if flat: s.flat.add(f)
            if keep_uv: continue
            f.normal_update(); n = f.normal; a = max(range(3), key=lambda j: abs(n[j]))   # normal al día: las piezas recién giradas la traen vieja
            for l in f.loops: p = l.vert.co; u = (p.y, p.z) if a == 0 else (p.x, p.z) if a == 1 else (p.x, p.y); l[s.uv].uv = (u[0] * uvk, u[1] * uvk)
    def box(s, c, d, m, rz=0.0, rx=0.0, ry=0.0, ch=0.18, q=None):
        """caja con chaflán (ch = fracción del lado más corto): ninguna arista viva"""
        r = bmesh.ops.create_cube(s.b, size=1.0); vs = r['verts']
        fs = list({f for v in vs for f in v.link_faces}); es = list({e for f in fs for e in f.edges})
        R = q.to_matrix().to_4x4() if q is not None else Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X')
        M = Matrix.Translation(c) @ R @ Matrix.Diagonal((*d, 1))
        for v in vs: v.co = M @ v.co
        if ch > 0 and min(d) > 0.03:   # chaflán solo donde se ve: en piezas finas son triángulos de más
            bv = bmesh.ops.bevel(s.b, geom=vs + es, offset=min(d) * ch, segments=1, affect='EDGES', profile=0.5, clamp_overlap=True)
            fs = list({f for f in fs if f.is_valid} | set(bv['faces']))
        s.faces(fs, m, flat=True); return fs
    def tube(s, pts, rad, m, seg=6, cap=True, uvv=1.0):
        """tubo suave por una polilínea con radio variable (palos, vergas, vigas, cuellos de mascarón, cabos)"""
        pts = [Vector(p) for p in pts]; n = len(pts)
        if isinstance(rad, (int, float)): rad = [rad] * n
        rings = []; up = Vector((0, 0, 1)); acc = 0
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
            a = up if abs(t.dot(up)) < 0.95 else Vector((1, 0, 0)); x = t.cross(a).normalized(); y = t.cross(x)
            if i: acc += (pts[i] - pts[i - 1]).length
            rings.append(([s.b.verts.new(p + (x * math.cos(2 * math.pi * k / seg) + y * math.sin(2 * math.pi * k / seg)) * rad[i]) for k in range(seg)], acc))
        fs = []
        for (r0, a0), (r1, a1) in zip(rings, rings[1:]):
            for k in range(seg):
                f = s.b.faces.new((r0[k], r0[(k + 1) % seg], r1[(k + 1) % seg], r1[k])); fs.append(f)
                for l, uv in zip(f.loops, ((k / seg, a0 * uvv), ((k + 1) / seg, a0 * uvv), ((k + 1) / seg, a1 * uvv), (k / seg, a1 * uvv))): l[s.uv].uv = uv
        s.faces(fs, m, keep_uv=True)
        if cap:
            for idx in (0, n - 1):
                if rad[idx] > 0.004: f = s.b.faces.new(rings[idx][0][::-1] if idx == 0 else rings[idx][0]); s.faces([f], m, flat=True)
        return fs
    def cyl(s, a, b, r1, r2, m, seg=8):
        return s.tube([a, b], [r1, r2], m, seg)
    def grid(s, P, m, keep=False, uvs=None, flat=False):
        """P: filas de puntos (lista de listas) -> superficie de cuadriláteros"""
        R = [[s.b.verts.new(p) for p in row] for row in P]; fs = []
        for i in range(len(R) - 1):
            for j in range(len(R[0]) - 1):
                f = s.b.faces.new((R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j])); fs.append(f)
                if uvs:
                    for l, (ii, jj) in zip(f.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))): l[s.uv].uv = uvs(ii, jj)
        s.faces(fs, m, keep_uv=bool(uvs), flat=flat); return R
    def obj(s, name):
        me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces)
        for f in s.b.faces: f.smooth = f not in s.flat
        s.b.to_mesh(me); s.b.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
        me.set_sharp_from_angle(angle=math.radians(38))   # suave en curvas, duro en esquinas
        return o

# cultura de cada facción: madera, franja, forma de proa, adornos
CUL = {
    'humano': dict(wood=(150, 104, 66), dark=(90, 62, 40), prow='recta', sail=(236, 226, 200), shields=False),
    'varn': dict(wood=(120, 80, 50), dark=(70, 44, 30), prow='dragon', sail=(236, 226, 200), shields=True),
    'elfo': dict(wood=(214, 196, 160), dark=(150, 130, 96), prow='cisne', sail=(240, 240, 232), shields=False),
    'enano': dict(wood=(96, 66, 44), dark=(60, 60, 66), prow='ariete', sail=(200, 180, 150), shields=True),
    'muerto': dict(wood=(46, 42, 40), dark=(26, 24, 24), prow='hueso', sail=(70, 76, 70), shields=False, rag=True),
    'troll': dict(wood=(110, 88, 60), dark=(76, 60, 44), prow='tronco', sail=(170, 140, 100), shields=True),
    'gigante': dict(wood=(170, 160, 150), dark=(200, 214, 228), prow='dragon', sail=(225, 232, 240), shields=True),
    'hada': dict(wood=(110, 150, 84), dark=(70, 110, 60), prow='cisne', sail=(250, 236, 246), shields=False),
    'triton': dict(wood=(220, 200, 180), dark=(176, 64, 58), prow='concha', sail=(240, 220, 200), shields=False),
}
FAC = {'aldric': 'humano', 'varn': 'varn', 'thalyr': 'humano', 'eldwen': 'elfo', 'durnhal': 'enano', 'khardun': 'enano', 'myrr': 'humano', 'saltmar': 'humano',
       'umbral': 'muerto', 'troll': 'troll', 'gigante': 'gigante', 'hada': 'hada', 'triton': 'triton', 'centauro': 'humano'}
COL = {'aldric': (40, 76, 160), 'varn': (110, 24, 24), 'thalyr': (70, 92, 52), 'eldwen': (60, 92, 64), 'durnhal': (60, 80, 48), 'khardun': (140, 90, 40), 'myrr': (52, 38, 70),
       'saltmar': (30, 56, 110), 'umbral': (34, 84, 86), 'troll': (112, 86, 56), 'gigante': (70, 84, 100), 'hada': (120, 168, 92), 'triton': (176, 64, 58), 'centauro': (120, 80, 48)}
# tipo: largo, manga, puntal, mástiles, remos, castillos
KIND = {'bote': (1.5, 0.5, 0.22, 0, 3, 0), 'tra': (2.6, 0.95, 0.42, 1, 0, 0), 'gal': (3.8, 0.8, 0.36, 1, 9, 0), 'nav': (3.6, 1.2, 0.6, 2, 0, 1), 'lev': (5.6, 1.7, 0.85, 3, 0, 2)}

NS, NA = 22, 10   # secciones a lo largo y puntos por sección (borda a borda pasando por la quilla)

def hull_rows(L, W, D, k):
    """superficie exterior del casco. t=0 popa (+Y), t=1 proa (-Y). Popa llena (estampa), proa afinada; arrufo alto en los extremos;
    en carraca y leviatán los costados se recogen arriba (tumblehome)."""
    rows = []; tumble = 0.1 if k in ('nav', 'lev') else 0.0
    for i in range(NS + 1):
        t = i / NS; y = L / 2 - t * L
        if t < 0.5: w = W / 2 * (0.62 + 0.38 * math.sin(math.pi * (0.5 * t / 0.5)) ** 0.45)    # popa ancha y redondeada
        else: w = W / 2 * max(0.03, math.cos(math.pi / 2 * ((t - 0.5) / 0.5) ** 1.35)) ** 0.75  # proa que se afina hasta la roda
        if t < 0.03: w *= 0.75 + 0.25 * t / 0.03
        sheer = D * 0.32 * ((2 * t - 1) ** 2) * (1.5 if t > 0.5 else 1.15)
        top = D * 0.45 + sheer; keel = -D * 0.55 * (math.sin(math.pi * (t * 0.9 + 0.05)) ** 0.3)   # quilla continua: sube suave hacia roda y codaste
        row = []
        for j in range(NA + 1):
            th = -math.pi / 2 + math.pi * j / NA; s_ = math.sin(th); cth = math.cos(th)
            x = s_ * w * (1 - 0.1 * cth ** 2)
            z = top + (keel - top) * (cth ** 1.35)
            x *= 1 - tumble * abs(s_) ** 10                          # se recoge arriba, sin escalón
            row.append(Vector((x, y, z)))
        rows.append(row)
    return rows

def offset_rows(rows, t):
    """copia hacia adentro por la normal de la superficie (espesor del forro)"""
    out = []
    for i, row in enumerate(rows):
        r2 = []
        for j, p in enumerate(row):
            du = rows[min(i + 1, NS)][j] - rows[max(i - 1, 0)][j]; dv = row[min(j + 1, NA)] - row[max(j - 1, 0)]
            n = du.cross(dv); n = n.normalized() if n.length > 1e-9 else Vector((0, 0, 1))
            if n.dot(Vector((p.x, 0, p.z - 0.2))) < 0: n = -n     # hacia afuera
            hw = abs(row[0].x - row[-1].x) / 2; r2.append(p - n * min(t, 0.35 * hw + 0.002))   # en la roda el casco es angosto: sin cruzar el forro
        out.append(r2)
    return out

def hull(S, L, W, D, k, c, mw, md, mf):
    rows = hull_rows(L, W, D, k); th = 0.012 + 0.006 * W; inner = offset_rows(rows, th)
    uv = lambda i, j: (i * L / NS / 1.3, j / 8)
    S.grid(rows, mw, uvs=uv)                                       # forro exterior: una traca por fila
    S.grid([r[::-1] for r in inner], mw, uvs=lambda i, j: uv(i, NA - j))   # forro interior (se ve sobre cubierta)
    for side in (0, NA):                                            # regala: tapa que une forro de afuera y de adentro
        cap = [[rows[i][side], inner[i][side]] for i in range(NS + 1)]
        R = S.grid(cap if side == 0 else [r[::-1] for r in cap], md, uvs=lambda i, j: (i * L / NS, j * 0.05))
    for i in (0, NS):                                               # cierres de popa/proa entre los dos forros
        for j in range(NA):
            q = [rows[i][j], rows[i][j + 1], inner[i][j + 1], inner[i][j]]
            S.faces([S.b.faces.new([S.b.verts.new(v) for v in (q if i == 0 else q[::-1])])], md)
    # cubierta bajo la borda, con tablas a lo largo
    deck = []; dz = []
    for i in range(1, NS):
        r = inner[i]; jj = 2 if k != 'bote' else 3; zt = max(r[jj].z, r[NA - jj].z) - 0.01; dz.append(zt)
        deck.append([Vector((r[jj].x, r[jj].y, zt)), Vector((0, r[jj].y, zt + 0.01)), Vector((r[NA - jj].x, r[NA - jj].y, zt))])
    S.grid(deck, mw, uvs=lambda i, j: (i * L / NS / 1.3, j * W * 0.45))
    # quilla, roda (proa) y codaste (popa): vigas que cierran el casco
    kp = [rows[i][NA // 2] + Vector((0, 0, -0.025)) for i in range(2, NS - 1)]
    S.tube(kp[::2], 0.02 + 0.01 * W, md, 4)
    bow = [rows[NS][NA // 2] + Vector((0, -0.01, 0))] + [rows[NS][NA // 2].lerp(rows[NS][0], f) + Vector((0, -0.02 - 0.05 * f * f, 0)) for f in (0.35, 0.7, 1.0)]
    bow.append(bow[-1] + Vector((0, -0.06, 0.12 * D)))
    S.tube(bow, [0.03 + 0.01 * W] * 4 + [0.02], md, 6)
    stern = [rows[0][NA // 2], rows[0][0].lerp(rows[0][NA // 2], 0.0) * 0 + Vector((0, rows[0][0].y + 0.02, rows[0][0].z + 0.05 * D))]
    S.tube(stern, 0.03 + 0.01 * W, md, 6)
    # timón colgado del codaste
    S.box((0, L / 2 + 0.05, -D * 0.1), (0.03, 0.12 + 0.05 * L, D * 0.75), md, rx=-0.12, ch=0.2)
    # cintas (wales): dos tracas gruesas que sobresalen, típicas del casco de tingladillo/carvel
    for jw in (3,):
        for side in (1, -1):
            j = jw if side == 1 else NA - jw
            pts = [rows[i][j] + Vector((0.008 * (1 if rows[i][j].x > 0 else -1), 0, 0)) for i in range(1, NS)]
            S.tube(pts[::2], 0.013 + 0.004 * W, md, 4, uvv=2)
    # franja de color bajo la regala (pintada sobre el forro, separada para no hacer z-fighting)
    for side in (0, NA):
        band = []
        for i in range(NS + 1):
            p = rows[i][side]; q = rows[i][side + (1 if side == 0 else -1)]; o = 0.006 * (1 if p.x >= 0 else -1)
            a = p.lerp(q, 0.08); b = p.lerp(q, 0.5); band.append([a + Vector((o, 0, 0)), b + Vector((o, 0, 0))])
        S.grid(band if side == 0 else [r[::-1] for r in band], mf, uvs=lambda i, j: (i * 0.3, j))
    return rows, inner, dz

def castle(S, rows, inner, i0, i1, h, mw, md, mf, popa, mo=None):
    """castillo que continúa los costados del casco hacia arriba (no una caja apoyada): paredes con espesor, tapa, barandilla"""
    up = Vector((0, 0, h)); rng = range(i0, i1 + 1)
    for side in (0, NA):
        o = [rows[i][side] for i in rng]; n = [inner[i][side] for i in rng]
        wall = [[p, p + up] for p in o]; S.grid(wall if side == NA else [r[::-1] for r in wall], mw, uvs=lambda i, j: (i * 0.25, j * h * 3))
        wi = [[p, p + up] for p in n]; S.grid(wi if side == 0 else [r[::-1] for r in wi], mw, uvs=lambda i, j: (i * 0.25, j * h * 3))
        S.grid([[a + up, b + up] for a, b in zip(o, n)] if side == 0 else [[b + up, a + up] for a, b in zip(o, n)], md, uvs=lambda i, j: (i * 0.2, j * 0.05))
        # pies derechos de la barandilla y pasamanos
        for p in o[::3]: S.box(p + up + Vector((0, 0, h * 0.22)), (0.022, 0.022, h * 0.44), md, ch=0)
        S.tube([p + up + Vector((0, 0, h * 0.45)) for p in o], 0.012, md, 5)
    # mamparo del castillo hacia el centro del barco y tapa (cubierta alta)
    ie = i1 if popa else i0; a, b = inner[ie][0], inner[ie][NA]; zb = min(a.z, b.z) - 0.02; hb = a.z + h * 0.92 - zb; wb = abs(a.x - b.x)
    fy = a.y + (-0.018 if popa else 0.018)   # cara del mamparo que mira a la cubierta
    S.box((0, a.y, zb + hb / 2), (wb, 0.03, hb), mw, ch=0.15)
    S.box((0, fy, zb + hb * 0.36), (wb * 0.2, 0.012, hb * 0.66), md, ch=0.12)                    # puerta
    for x in (-0.32, 0.32): S.box((x * wb, fy, zb + hb * 0.62), (wb * 0.1, 0.012, hb * 0.18), md, ch=0.2)        # ventanucos
    S.box((0, a.y, zb + hb + 0.01), (wb * 1.02, 0.05, 0.025), md, ch=0.3)                           # viga del borde
    for x in [(-0.5 + n / 4) for n in range(5)]: S.box((x * wb * 0.96, a.y, zb + hb + h * 0.2), (0.018, 0.018, h * 0.4), md, ch=0.25)
    S.tube([Vector((-wb / 2, a.y, zb + hb + h * 0.42)), Vector((wb / 2, a.y, zb + hb + h * 0.42))], 0.012, md, 5)
    deck = [[inner[i][0] + up * 0.92, Vector((0, inner[i][0].y, inner[i][0].z + h * 0.92 + 0.01)), inner[i][NA] + up * 0.92] for i in rng]
    S.grid(deck, mw, uvs=lambda i, j: (i * 0.25, j * 0.4))
    if popa:   # estampa de popa con ventanas y faroles
        a, b = rows[i0][0], rows[i0][NA]; cy = a.y + 0.012; zc = a.z + h * 0.35
        for x in (-0.6, -0.2, 0.2, 0.6):
            S.box((x * abs(a.x - b.x) * 0.45, cy, zc), (abs(a.x - b.x) * 0.12, 0.02, h * 0.3), md, ch=0.2)
        for side in (-1, 1):
            p = Vector((side * abs(a.x) * 0.8, a.y + 0.02, a.z + h * 1.05))
            S.tube([p, p + Vector((0, 0, 0.09))], [0.028, 0.02], mf, 6); S.tube([p + Vector((0, 0, 0.09)), p + Vector((0, 0, 0.14))], [0.03, 0.0], md, 6)

def sail(S, top, w, h, m, k, lateen=False, rag=False, seed=0):
    """vela cortada a medida: más ancha abajo, pujamen curvo, panza hacia proa por el viento; relinga por los bordes"""
    NX, NY = 8, 6; P = []
    for i in range(NY + 1):
        v = i / NY; row = []
        for j in range(NX + 1):
            u = j / NX
            if lateen:   # latina: triángulo colgado de una entena inclinada
                x = (u - 0.5) * w * (1 - v) + w * 0.42 * v; z = -v * h + (u - 0.5) * h * 0.55 * (1 - v)
            else:
                x = (u - 0.5) * w * (1 + 0.14 * v); z = -v * h + 0.07 * h * math.sin(math.pi * u) * v ** 3
            bul = -0.2 * w * math.sin(math.pi * u) * math.sin(math.pi * min(1, v * 1.05 + 0.05)) ** 0.8
            row.append(Vector((top[0] + x, top[1] + bul, top[2] + z)))
        P.append(row)
    R = S.grid(P, m, uvs=lambda i, j: (j / NX, 1 - i / NY))
    edge = [r[0].co.copy() for r in R], [r[-1].co.copy() for r in R], [v.co.copy() for v in R[-1]]
    if rag:   # velas rotas de Umbral: paños arrancados
        import random; rnd = random.Random(seed)
        for f in [f for f in S.b.faces if f.material_index == S.mi(m) and len(f.verts) == 4]:
            if rnd.random() < 0.14: S.b.faces.remove(f)
    return R

def rigging(S, mast_base, mast_top, rows, sl, sr, md):
    """obenques con flechates (escala de cuerda) a cada banda"""
    for side, idx in ((-1, sl), (1, sr)):
        feet = [rows[i][0 if side < 0 else NA] for i in idx]
        tops = [mast_top + Vector((side * 0.02, 0, -0.04 * n)) for n in range(len(feet))]
        for a, b in zip(feet, tops): S.tube([a, b], 0.004, md, 3, cap=False)
        for t in (0.25, 0.45, 0.65):
            S.tube([a.lerp(b, t) for a, b in zip(feet, tops)], 0.003, md, 3, cap=False)

def shield(S, p, n, r, mf, mo):
    """escudo redondo abombado con umbo, mirando hacia afuera"""
    n = n.normalized(); S.tube([p, p + n * 0.012, p + n * 0.03], [r, r * 0.9, r * 0.35], mf, 7)
    S.tube([p + n * 0.028, p + n * 0.045], [r * 0.25, 0.0], mo, 6)

def figurehead(S, kind, base, D, W, md, mo):
    if kind == 'dragon':
        pts = [base, base + Vector((0, -0.08, 0.2 * D)), base + Vector((0, -0.05, 0.45 * D)), base + Vector((0, -0.14, 0.62 * D)), base + Vector((0, -0.24, 0.62 * D))]
        S.tube(pts, [0.05 * W + 0.02, 0.045 * W + 0.016, 0.04 * W + 0.014, 0.04 * W + 0.016, 0.02], md, 8)
        h = pts[-2]; S.box(h + Vector((0, -0.07, 0.0)), (0.06, 0.12, 0.05), md, rx=0.15, ch=0.3)      # cabeza
        S.box(h + Vector((0, -0.08, -0.04)), (0.045, 0.1, 0.02), md, rx=-0.2, ch=0.3)                 # mandíbula
        for sx in (-1, 1): S.tube([h + Vector((sx * 0.02, 0.02, 0.03)), h + Vector((sx * 0.04, 0.08, 0.09))], [0.012, 0.0], mo, 5)   # cuernos
    elif kind == 'cisne':
        pts = [base, base + Vector((0, -0.06, 0.25 * D)), base + Vector((0, 0.0, 0.5 * D)), base + Vector((0, -0.06, 0.7 * D)), base + Vector((0, -0.14, 0.66 * D))]
        S.tube(pts, [0.04 * W + 0.015, 0.03 * W + 0.01, 0.025 * W + 0.009, 0.03 * W + 0.01, 0.006], mo, 8)
        for sx in (-1, 1): S.grid([[base + Vector((sx * 0.012, 0.0, 0.02)), base + Vector((sx * 0.012, 0.25, 0.12))], [base + Vector((sx * 0.09, 0.08, 0.16 * D + 0.1)), base + Vector((sx * 0.06, 0.3, 0.2))]], mo)   # alas, pegadas al cuello
    elif kind == 'ariete':
        S.tube([base + Vector((0, 0.1, -0.5 * D)), base + Vector((0, -0.2, -0.45 * D)), base + Vector((0, -0.34, -0.42 * D))], [0.07 * W + 0.03, 0.05 * W + 0.02, 0.0], md, 8)
        S.box(base + Vector((0, -0.04, -0.15 * D)), (0.06, 0.12, 0.3 * D), md, ch=0.2)
    elif kind == 'hueso':
        for sx in (-1, 1):
            pts = [base + Vector((sx * 0.03, 0.02, 0)), base + Vector((sx * 0.09, -0.05, 0.3 * D)), base + Vector((sx * 0.06, -0.16, 0.6 * D)), base + Vector((sx * 0.02, -0.12, 0.8 * D))]
            S.tube(pts, [0.03, 0.022, 0.014, 0.0], mo, 6)
        S.box(base + Vector((0, -0.08, 0.35 * D)), (0.07, 0.08, 0.08), mo, ch=0.35)   # cráneo
    elif kind == 'concha':
        for a in range(5):
            ang = (a - 2) * 0.32; S.tube([base, base + Vector((math.sin(ang) * 0.14, -0.08, 0.1 + math.cos(ang) * 0.3 * D))], [0.025, 0.012], mo, 6)
    elif kind == 'tronco':
        S.tube([base, base + Vector((0, -0.1, 0.3 * D)), base + Vector((0.02, -0.12, 0.55 * D))], [0.06 * W + 0.02, 0.05 * W + 0.016, 0.03], md, 7)

def ship(f, k):
    c = CUL[FAC[f]]; L, W, D, masts, oars, castles = KIND[k]; S = Ship()
    cu = FAC[f]; M = MATSET(cu)
    mw, md, mo = M['madera'], M['oscura'], M['adorno']
    mf = mat('MAT_Franja_' + f, COL[f], tex=TX + 'tela_gris.jpg', sup='tela'); mv = mat('MAT_Vela_' + f, (255, 255, 255), tex=ESC + f + '.jpg', double=True, sup='vela')
    rows, inner, dz = hull(S, L, W, D, k, c, mw, md, mf)
    bow_top = rows[NS][0].lerp(rows[NS][NA], 0.5) + Vector((0, -0.08, 0.1 * D))
    figurehead(S, c['prow'], bow_top, D, W, md, mo)
    zdeck = lambda i: dz[max(0, min(len(dz) - 1, i - 1))]
    # castillos que nacen del casco
    if castles:
        castle(S, rows, inner, 0, int(NS * 0.24), D * 0.55, mw, md, mf, True, mo)
        if castles > 1 or k == 'nav': castle(S, rows, inner, int(NS * 0.8), NS - 2, D * 0.42, mw, md, mf, False, mo)
    # escudos en la borda (Varn, enanos, trolls, gigantes)
    if c['shields'] and k != 'bote':
        for i in range(int(NS * 0.3), int(NS * 0.8), 2):
            for side in (0, NA):
                p = rows[i][side].lerp(rows[i][side + (1 if side == 0 else -1)], 0.35); n = Vector((1 if p.x > 0 else -1, 0, 0.15))
                shield(S, p, n, 0.075 * min(1.5, W) + 0.03, mf, mo)
    # remos que salen por las portas
    if oars:
        for i in range(oars):
            t = 0.28 + 0.46 * i / max(1, oars - 1); ii = int(t * NS)
            for side in (0, NA):
                p = rows[ii][side].lerp(rows[ii][side + (1 if side == 0 else -1)], 0.3); sx = 1 if p.x > 0 else -1
                tip = p + Vector((sx * (0.55 + 0.35 * L / 3.8), 0.18, -p.z - 0.04))
                S.tube([p - Vector((sx * 0.1, 0, -0.03)), tip], [0.011, 0.009], md, 5)
                d = (tip - p).normalized(); S.box(tip - d * 0.07, (0.05, 0.16, 0.01), mw, q=d.to_track_quat('Y', 'Z'), ch=0.2)   # pala a lo largo del remo
    # mástiles, cofas, vergas, velas, jarcia
    for mI in range(masts):
        y = [0.0, -L * 0.2, L * 0.24][mI] if masts > 1 else (-L * 0.04); hgt = D * 2.3 + L * 0.42 * (1 if mI == 0 else 0.72)
        ib = min(NS - 1, max(1, int((L / 2 - y) / L * NS))); z0 = zdeck(ib)
        base = Vector((0, y, z0)); topp = Vector((0, y, z0 + hgt)); r0 = 0.03 * (1 + W * 0.35)
        S.tube([base - Vector((0, 0, 0.05)), base + Vector((0, 0, hgt * 0.6)), topp], [r0, r0 * 0.85, r0 * 0.55], md, 8)
        S.box(base + Vector((0, 0, 0.04)), (r0 * 4, r0 * 4, 0.06), md, ch=0.3)                               # fogonadura
        if k in ('nav', 'lev') and mI == 0:   # cofa: plataforma con baranda
            cz = topp - Vector((0, 0, hgt * 0.12)); S.tube([cz - Vector((0, 0, 0.03)), cz + Vector((0, 0, 0.06))], [0.08 + 0.02 * W, 0.11 + 0.02 * W], mw, 10)
        lat = (k == 'gal')
        sw = W * (1.45 if not lat else 1.9) * (1 if mI == 0 else 0.8); sh = hgt * (0.6 if not lat else 0.78)
        yd_z = topp.z - hgt * 0.1; yd = Vector((0, y - r0 - 0.012, yd_z))
        if lat:
            a = yd + Vector((-sw * 0.25, 0.02, -sh * 0.55)); b = yd + Vector((sw * 0.55, -0.02, sh * 0.25))
            S.tube([a, a.lerp(b, 0.5), b], [0.01, 0.016, 0.008], md, 6)
            sail(S, (yd.x + sw * 0.05, yd.y - 0.015, yd.z + sh * 0.2), sw * 0.8, sh, mv, k, lateen=True, rag=c.get('rag'), seed=mI)
        else:
            S.tube([yd + Vector((-sw * 0.56, 0, 0)), yd, yd + Vector((sw * 0.56, 0, 0))], [0.008, 0.016, 0.008], md, 6)   # verga ahusada
            sail(S, (0, yd.y - 0.015, yd.z - 0.01), sw, sh, mv, k, rag=c.get('rag'), seed=mI * 7 + len(f))
            if k in ('nav', 'lev'):   # gavia: segunda vela más chica arriba
                y2 = Vector((0, yd.y, topp.z - 0.02)); sw2 = sw * 0.6; sh2 = hgt * 0.16
                S.tube([y2 + Vector((-sw2 * 0.56, 0, 0)), y2, y2 + Vector((sw2 * 0.56, 0, 0))], [0.006, 0.011, 0.006], md, 6)
                sail(S, (0, y2.y - 0.012, y2.z - 0.01), sw2, sh2 * 0.9, mv, k, rag=c.get('rag'), seed=mI + 3)
        if k != 'bote':
            sl = [max(1, min(NS - 1, ib + d)) for d in (-2, 0, 2)]; rigging(S, base, topp - Vector((0, 0, 0.02)), rows, sl, sl, md)
            S.tube([topp - Vector((0, 0, 0.03)), bow_top if mI != 2 else rows[0][NA // 2] + Vector((0, 0, D))], 0.004, md, 3, cap=False)   # estay
        if mI == 0:   # gallardete al tope, ondeando
            g = [[topp + Vector((0, 0.07 * u, 0.1 - 0.03 * u * 0)) + Vector((0.02 * math.sin(u * 5), 0, 0)), topp + Vector((0, 0.07 * u, 0.02 + 0.03 * u)) + Vector((0.02 * math.sin(u * 5), 0, 0))] for u in (0, 1, 2, 3)]
            S.grid([[a, b] for a, b in g], mf, uvs=lambda i, j: (i * 0.3, j))
            S.tube([topp - Vector((0, 0, 0.03)), topp + Vector((0, 0, 0.12))], [0.012, 0.0], mo, 5)   # perilla del tope, encastrada en el palo
    # cubierta: escotilla con rejilla, cabrestante, barriles; carga en el transporte
    if k != 'bote':
        im = NS // 2; zc = zdeck(im); yc = rows[im][0].y + L * 0.06
        S.box((0, yc, zc + 0.03), (W * 0.32, L * 0.08, 0.05), md, ch=0.25)
        for g in range(-2, 3): S.box((g * W * 0.055, yc, zc + 0.058), (0.012, L * 0.07, 0.008), mw, ch=0)
        ic = int(NS * 0.3); S.tube([Vector((0, rows[ic][0].y, zdeck(ic))), Vector((0, rows[ic][0].y, zdeck(ic) + 0.1))], [0.05, 0.035], md, 8)
        for n_, (x, ii) in enumerate(((-0.6, int(NS * 0.62)), (0.55, int(NS * 0.66)), (-0.5, int(NS * 0.7)))):
            p = Vector((x * W * 0.4, rows[ii][0].y, zdeck(ii) - 0.008)); S.tube([p, p + Vector((0, 0, 0.05)), p + Vector((0, 0, 0.1))], [0.032, 0.037, 0.032], mw, 8)
    if k == 'tra':
        for x, ii in ((-0.2, int(NS * 0.3)), (0.18, int(NS * 0.36)), (-0.02, int(NS * 0.45))):
            S.box((x, rows[ii][0].y, zdeck(ii) + 0.082), (0.22, 0.2, 0.18), mw, rz=x, ch=0.12)   # apoyadas: 8 mm metidas en la cubierta
        p = rows[int(NS * 0.55)][0]; S.tube([Vector((0, p.y, zdeck(int(NS * 0.55))))] + [Vector((math.sin(a) * 0.12, p.y + math.cos(a) * 0.12, zdeck(int(NS * 0.55)) + 0.02)) for a in (0, 2, 4)], 0.02, md, 5)
    if k == 'bote':   # bancadas
        for ii in (int(NS * 0.35), int(NS * 0.55), int(NS * 0.72)):
            r = inner[ii]; S.box((0, r[0].y, zdeck(ii) + 0.06), (abs(r[2].x - r[NA - 2].x), 0.07, 0.025), mw, ch=0.25)
    if k == 'lev':   # cubierta del leviatán con molduras doradas en la popa
        S.tube([rows[i][0] + Vector((0.008, 0, -D * 0.05)) for i in range(0, int(NS * 0.25))], 0.01, mo, 5)
        S.tube([rows[i][NA] + Vector((-0.008, 0, -D * 0.05)) for i in range(0, int(NS * 0.25))], 0.01, mo, 5)
    return S.obj(f + '_' + k)

FIDS = os.environ.get('SOLO', ','.join(FAC)).split(',')
BARCO = mat('MAT_Barco', (255, 255, 255), tex=TX + 'tablas.jpg', sup='madera')   # maestro común a todos los barcos
objs = []
for f in FIDS:
    for k in KIND:
        o = ship(f, k); acabado.limpiar(o)
        me = o.data; idx = {m.name: i for i, m in enumerate(me.materials)}
        # blender-game-optimization (web: 2 materiales): madera, madera oscura, franja y adorno pasan a un solo material
        # con la textura de tablas; su color va al color de vértice junto con la oclusión y la mancha de agua. La vela queda aparte.
        # el mapa (three r149) muestra los valores tal cual, sin pasar a sRGB: el tinte va en sRGB/255, no lineal
        srgb = lambda c3: tuple(v / 255 for v in c3)
        c = CUL[FAC[f]]; col = lambda n: srgb(c['wood'] if n.startswith('MAT_Madera_') else COL[f] if n.startswith('MAT_Franja_') else
                                          (205, 200, 180) if n.startswith('MAT_Hueso') else (232, 184, 84) if n == 'MAT_Oro' else c['dark'])
        tin = {i: col(n) for n, i in idx.items() if not n.startswith('MAT_Vela_')}
        acabado.mascaras(o, ao_dist=0.1 + 0.04 * KIND[k][1], agua=(0.0, 0.05), suciedad=(-0.1, 0.3), seed=len(objs), tinte=tin)
        acabado.fundir_materiales(o, BARCO, {'MAT_Vela_' + f})
        objs.append(o)
inf, fallas = acabado.auditar(objs, max_tris=8000, max_mats=2, titulo='barcos (5 tipos x %d facciones)' % len(FIDS))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
acabado.exportar(OUT, objs)
malos, peso = acabado.verificar_glb(OUT, [o.name for o in objs if not o.name.endswith('_bote')], 2, min_mats=2)   # con vela: casco + vela
malos += acabado.verificar_glb(OUT, [o.name for o in objs if o.name.endswith('_bote')], 1)[0]                     # el bote no tiene vela
inf += f"\n\n**Exportación:** GLB {peso / 1e6:.2f} MB, +Y arriba, proa hacia -Z de three.js (-Y en Blender), escala 1, línea de agua z=0. Verificación: {'PASA' if not malos else 'FALLA ' + '; '.join(malos)}"
open(os.path.splitext(OUT)[0] + '-informe.md', 'w').write(inf + '\n')
print(inf.split('\n\n| Objeto')[0]); print('FALLAN', fallas, malos)
