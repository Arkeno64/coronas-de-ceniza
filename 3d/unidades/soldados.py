# Lanceros 3D de cada reino, con más definición que el lancero low-poly (Emiliano 2026-12-20:
# "no las quiero lowpoly, prefiero que tengan más definición, más calidad y que sean únicas entre facciones,
# usá los sprite de cada uno"). Cuerpo orgánico (skin + subdivisión, sombreado suave) con proporciones por raza
# (humano, elfo esbelto, enano robusto, no-muerto huesudo) y equipo propio de cada reino según su sprite.
# Uso: blender python -I soldados.py -- salida.glb   (objetos lan_<reino>, frente = -Y, base en z=0)
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
OUT = sys.argv[-1]
HERE = os.path.dirname(os.path.abspath(__file__)); TX = HERE + '/texturas/'; ESC = HERE + '/escudos/'
bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(c): return tuple(((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92 for v in c)
MATS = {}
def mat(name, rgb, metal=0.0, rough=0.6, tex=None, double=False, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(rgb), 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if tex:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(tex)
        if rgb != (255, 255, 255):   # textura teñida: color × textura
            mx = m.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            mx.inputs['A'].default_value = (*lin(rgb), 1); m.node_tree.links.new(n.outputs['Color'], mx.inputs['B']); m.node_tree.links.new(mx.outputs['Result'], b.inputs['Base Color'])
        else: m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    if emit:
        b.inputs['Emission Color'].default_value = (*lin(emit), 1); b.inputs['Emission Strength'].default_value = 2.5
    m.use_backface_culling = not double; MATS[name] = m; return m

Rx = lambda a: Matrix.Rotation(math.radians(a), 4, 'X'); Ry = lambda a: Matrix.Rotation(math.radians(a), 4, 'Y'); Rz = lambda a: Matrix.Rotation(math.radians(a), 4, 'Z')
T = lambda x, y, z: Matrix.Translation((x, y, z))
S = lambda x, y, z: Matrix.Diagonal((x, y, z, 1))

class Fig:
    def __init__(s, name): s.name = name; s.parts = []
    def obj(s, me, m, smooth=True):
        o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth = smooth
        s.parts.append(o); return o
    def bm(s, bm, m, M=None, smooth=True, sub=0):
        if M is not None: bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
        me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o = s.obj(me, m, smooth)
        if sub: s.applymod(o, 'SUBSURF', levels=sub)
        return o
    def applymod(s, o, kind, **kw):
        md = o.modifiers.new('m', kind)
        for k, v in kw.items(): setattr(md, k, v)
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
        for p in o.data.polygons: p.use_smooth = True
    # --- primitivas ---
    def sphere(s, c, r, m, seg=16, rings=10, M=None, smooth=True):
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=rings, radius=1)
        return s.bm(b, m, T(*c) @ (M or Matrix.Identity(4)) @ S(*r), smooth)
    def cyl(s, p1, p2, r1, r2, m, seg=14, sy=1.0, caps=True, smooth=True, sub=0):
        p1, p2 = Vector(p1), Vector(p2); v = p2 - p1; b = bmesh.new()
        bmesh.ops.create_cone(b, cap_ends=caps, segments=seg, radius1=r1, radius2=r2, depth=v.length)
        bmesh.ops.transform(b, matrix=S(1, sy, 1) @ T(0, 0, v.length / 2), verts=b.verts)
        q = Vector((0, 0, 1)).rotation_difference(v.normalized()).to_matrix().to_4x4()
        return s.bm(b, m, T(*p1) @ q, smooth, sub)
    def box(s, c, sz, m, M=None, bev=0.3, smooth=False):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.transform(b, matrix=S(*sz), verts=b.verts)
        if bev: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(sz) * bev * 0.5, segments=2, affect='EDGES', clamp_overlap=True)
        return s.bm(b, m, T(*c) @ (M or Matrix.Identity(4)), smooth)
    def skin(s, pts, edges, radii, m, sub=2):
        me = bpy.data.meshes.new('sk'); me.from_pydata(pts, edges, []); o = s.obj(me, m)
        md = o.modifiers.new('s', 'SKIN'); md.use_smooth_shade = True
        for i, r in enumerate(radii): o.data.skin_vertices[0].data[i].radius = r
        o.data.skin_vertices[0].data[0].use_root = True
        md2 = o.modifiers.new('ss', 'SUBSURF'); md2.levels = sub
        dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me2
        for p in o.data.polygons: p.use_smooth = True
        o.data.materials.clear(); o.data.materials.append(m); return o
    def sheet(s, rows, m, thick=0.012):
        """lámina (capa, tabardo): rows = lista de filas de puntos (misma cantidad por fila)"""
        b = bmesh.new(); V = [[b.verts.new(p) for p in r] for r in rows]
        for i in range(len(V) - 1):
            for j in range(len(V[i]) - 1): b.faces.new((V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]))
        o = s.bm(b, m); s.applymod(o, 'SOLIDIFY', thickness=thick, offset=0); s.applymod(o, 'SUBSURF', levels=1); return o
    def done(s):
        bpy.ops.object.select_all(action='DESELECT')
        for o in s.parts: o.select_set(True)
        bpy.context.view_layer.objects.active = s.parts[0]; bpy.ops.object.join()
        ob = bpy.context.view_layer.objects.active; ob.name = s.name
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        nt = sum(len(p.vertices) - 2 for p in ob.data.polygons)
        if nt > 16000: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = 16000 / nt; bpy.ops.object.modifier_apply(modifier='d')
        # UV por proyección de caja (las caras con UV propio, escudo, se respetan si ya tienen)
        b = bmesh.new(); b.from_mesh(ob.data); uvl = b.loops.layers.uv.active or b.loops.layers.uv.new('UVMap')
        for f in b.faces:
            nm = ob.data.materials[f.material_index].name
            if nm.startswith('Escudo_') and f.normal.y < -0.3: continue
            n = f.normal; ax = max(range(3), key=lambda i: abs(n[i])); k = 4.0
            for l in f.loops:
                c = l.vert.co; u = (c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y); l[uvl].uv = (u[0] * k, u[1] * k)
        tris = sum(len(f.verts) - 2 for f in b.faces); b.to_mesh(ob.data); b.free()
        bake_ao(ob, dist=0.18, n=14, dirt=True); print('TRIS', s.name, tris); return ob

# oclusión ambiental + mugre de abajo (botas y ruedo de la ropa) en colores de vértice
import random
from mathutils.bvhtree import BVHTree
def bake_ao(o, dist=0.18, n=14, dirt=True):
    me = o.data; b = bmesh.new(); b.from_mesh(me); tree = BVHTree.FromBMesh(b); rnd = random.Random(5); dirs = []
    while len(dirs) < n:
        v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0, 1)))
        if 0.05 < v.length <= 1: dirs.append(v.normalized())
    col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); cache = {}
    for f in b.faces:
        nrm = f.normal; rot = Vector((0, 0, 1)).rotation_difference(nrm)
        for l in f.loops:
            k = (l.vert.index, round(nrm.x, 1), round(nrm.y, 1), round(nrm.z, 1))
            if k not in cache:
                p = l.vert.co + nrm * 0.003; hit = 0
                for d in dirs:
                    r = tree.ray_cast(p, rot @ d, dist)
                    if r[0] is not None: hit += 1 - (r[3] / dist) * 0.5
                ao = 1 - 0.7 * hit / n
                if dirt: z = l.vert.co.z; ao *= 0.72 + 0.28 * min(1, max(0, (z - 0.07) / 0.45))
                cache[k] = max(0.3, min(1.0, ao))
            col.data[l.index].color = (cache[k],) * 3 + (1,)
    me.color_attributes.active_color = col; b.free()

# ---------- cuerpo por raza ----------
RACE = {   # alto, ancho de hombros, cabeza, grosor de miembros
    'humano': dict(h=1.0, w=1.0, hd=1.0, t=1.0), 'elfo': dict(h=1.06, w=0.88, hd=0.92, t=0.82),
    'enano': dict(h=0.74, w=1.32, hd=1.18, t=1.35), 'muerto': dict(h=1.04, w=0.92, hd=0.95, t=0.72)}
import sys as _s; _s.path.insert(0, HERE); import mh
RACE = {   # cuerpo MakeHuman: alto (m), musculatura, ancho, profundidad, largo de piernas
    'humano': dict(h=1.8, mus=0.7, sx=1.0, sy=1.0, legs=1.0), 'elfo': dict(h=1.9, mus=0.15, sx=0.9, sy=0.9, legs=1.05),
    'enano': dict(h=1.5, mus=1.0, sx=1.28, sy=1.25, legs=0.62), 'muerto': dict(h=1.85, mus=-0.4, sx=0.78, sy=0.75, legs=1.0)}
POSE = {'rup': (-0.25, -0.15, -1), 'rfore': (0.05, -1, 0.25), 'lup': (0.28, -0.15, -1), 'lfore': (-0.3, -1, 0.12)}
def body(F, race, skinm):
    R = RACE[race]; P, Fc, L, M = mh.body(R['h'], R['mus'], R['sx'], R['sy'], R['legs'], POSE)
    P = [p + Vector((0, 0, 0.07)) for p in P]; M = {k: v + Vector((0, 0, 0.07)) for k, v in M.items()}
    b = bmesh.new(); vs = [b.verts.new(p) for p in P]
    for fc in Fc:
        if sum(L[i] in ('hand', 'foot') for i in fc) >= 3: continue   # manos y pies se modelan aparte (puños, botas)
        try: b.faces.new([vs[i] for i in fc])
        except ValueError: pass
    b.normal_update(); N = [v.normal.copy() for v in vs]; F.bm(b, skinm)
    F.P, F.Fc, F.L, F.N = P, Fc, L, N
    J = {0: M['pelvis'], 3: M['neck'], 4: M['r-shoulder'], 5: M['r-elbow'], 6: M['r-hand'], 7: M['l-shoulder'], 8: M['l-elbow'], 9: M['l-hand'],
         10: M['r-upper-leg'], 11: M['r-knee'], 12: M['r-ankle'], 13: M['l-upper-leg'], 14: M['l-knee'], 15: M['l-ankle']}
    J[1] = J[0].lerp(J[3], 0.35); J[2] = J[0].lerp(J[3], 0.72); F.glove = skinm
    for sd, ki, ke in (('r', 6, 5), ('l', 9, 8)):   # punto de agarre: el puño, un poco más allá de la muñeca
        d = (J[ki] - J[ke]).normalized(); J['d' + sd] = d; J['w' + sd] = J[ki].copy(); J['g' + sd] = J[ki] + d * 0.075; J[ki] = J['g' + sd]
    hc = (M['head'] + M['head-2']) / 2; J['head'] = hc + Vector((0, -0.01, 0)); J['hr'] = (M['head-2'] - M['head']).length * 0.62
    tv = [P[i] for i in range(len(P)) if L[i] == 'torso' and abs(P[i].z - J[2].z) < 0.05 and abs(P[i].x - J[2].x) < 0.05]; J['cy'] = min(p.y for p in tv) if tv else J[2].y - 0.12
    for sd, sg in (('r', -1), ('l', 1)):
        fv = [P[i] for i in range(len(P)) if L[i] == 'foot' and P[i].x * sg > 0]
        J['foot' + sd] = (min(p.x for p in fv), max(p.x for p in fv), min(p.y for p in fv), max(p.y for p in fv))
    hv = [P[i] for i in range(len(P)) if L[i] == 'head']; J['fy'] = min(p.y for p in hv); J['chin'] = min(p.z for p in hv if p.y < J['fy'] + 0.04)
    J['h'] = R['h'] / 1.8 * (0.8 if race == 'enano' else 1.0); J['w'] = R['sx']; J['t'] = R['sx']
    return J
def layer(F, parts, off, m, zmin=-9, zmax=9, thick=0.006, keep=None):
    """ropa o armadura: las caras de la piel de esas zonas, empujadas hacia afuera"""
    if tuple(parts) == ('hand',): F.glove = m; return   # guantes: el puño modelado usa este material
    sel = [fc for fc in F.Fc if sum(F.L[i] in parts for i in fc) >= 3 and zmin <= F.P[fc[0]].z <= zmax and (keep is None or keep(F.P[fc[0]]))]
    if not sel: return
    b = bmesh.new(); mp = {}
    for fc in sel:
        q = []
        for i in fc:
            if i not in mp: mp[i] = b.verts.new(F.P[i] + F.N[i] * off)
            q.append(mp[i])
        try: b.faces.new(q)
        except ValueError: pass
    o = F.bm(b, m)
    if thick: F.applymod(o, 'SOLIDIFY', thickness=thick, offset=-1)
    return o
def head(F, J, m, race):
    c, r = J['head'], J['hr']
    if race == 'elfo':
        for sx in (-1, 1): F.cyl(c + Vector((sx * r * 0.78, 0.02, 0.0)), c + Vector((sx * r * 1.4, 0.07, r * 0.75)), r * 0.14, 0.004, m, 8)

def spear(F, J, shaft, tip, L=2.25, kind='lanza'):
    h = J[6]; b = Vector((h.x, h.y, 0.08)); top = Vector((h.x, h.y - 0.02, 0.08 + L * J['h'])); J['top'] = top
    F.cyl(b, top, 0.018, 0.016, shaft, 8)
    if kind == 'lanza':
        b2 = bmesh.new(); pts = [(0, 0, 0), (0.035, 0, 0.06), (0.03, 0, 0.18), (0, 0, 0.32), (-0.03, 0, 0.18), (-0.035, 0, 0.06)]
        vs = [b2.verts.new(p) for p in pts]; b2.faces.new(vs); o = F.bm(b2, tip, T(*top), smooth=False); F.applymod(o, 'SOLIDIFY', thickness=0.012, offset=0)
        F.cyl(top + Vector((0, 0, -0.04)), top + Vector((0, 0, 0.03)), 0.024, 0.02, tip, 8)
    elif kind == 'puas':   # Umbral: punta dentada
        for k in range(5):
            z = 0.04 + k * 0.07; F.cyl(top + Vector((0, 0, z)), top + Vector((0.06 * (1 if k % 2 else -1), 0, z + 0.06)), 0.012, 0.002, tip, 5)
        F.cyl(top, top + Vector((0, 0, 0.42)), 0.02, 0.002, tip, 6)
    elif kind == 'hacha':   # Saltmar: alabarda de hoja ancha
        b2 = bmesh.new(); pts = [(0, 0, 0), (0.22, 0, -0.1), (0.26, 0, 0.08), (0.22, 0, 0.26), (0, 0, 0.16)]
        vs = [b2.verts.new(p) for p in pts]; b2.faces.new(vs); o = F.bm(b2, tip, T(*(top + Vector((0.01, 0, -0.32)))), smooth=False); F.applymod(o, 'SOLIDIFY', thickness=0.014, offset=0)
        b2 = bmesh.new(); pts = [(0, 0, 0), (-0.12, 0, -0.05), (-0.14, 0, 0.06), (-0.1, 0, 0.16), (0, 0, 0.12)]
        vs = [b2.verts.new(p) for p in pts]; b2.faces.new(vs); o = F.bm(b2, tip, T(*(top + Vector((-0.01, 0, -0.3)))), smooth=False); F.applymod(o, 'SOLIDIFY', thickness=0.014, offset=0)
        F.cyl(top + Vector((0, 0, -0.1)), top + Vector((0, 0, 0.2)), 0.016, 0.002, tip, 6)
    elif kind == 'baculo':   # Myrr: báculo con llama violeta
        llama = mat('LlamaMyrr', (150, 70, 230), 0, 0.3, emit=(170, 80, 255))
        F.sphere(top + Vector((0, 0, 0.06)), (0.05, 0.05, 0.06), tip, 10, 7)
        for k in range(5):
            a = k * 1.26; F.cyl(top + Vector((0, 0, 0.08)), top + Vector((math.cos(a) * 0.07, math.sin(a) * 0.07, 0.3 + 0.05 * (k % 2))), 0.04, 0.003, llama, 8)

def shield(F, J, kind, face, rim, back, size=1.0):
    """kind: cometa (heater), redondo; la cara mira a -Y; textura por UV plana"""
    c = J['gl'] + Vector((0.07, -0.125, 0.0)); b = bmesh.new(); uvl = b.loops.layers.uv.new('UVMap')
    if kind == 'redondo':
        n = 24; R0 = 0.27 * size; P = [(R0 * math.cos(2 * math.pi * i / n), R0 * math.sin(2 * math.pi * i / n)) for i in range(n)]; W2, H2 = R0, R0
    else:
        P = []; W2, H2 = 0.21 * size, 0.33 * size
        for i in range(9): a = math.pi * i / 8; P.append((W2 * math.cos(a), H2 * 0.35 + H2 * 0.08 * math.sin(a)))   # borde superior arqueado
        for i in range(1, 10): t2 = i / 10; P.append((-W2 * (1 - t2 ** 1.6), H2 * 0.35 - t2 * H2 * 1.35))
        P.append((0, -H2)); P += [(W2 * (1 - t2 ** 1.6), H2 * 0.35 - t2 * H2 * 1.35) for t2 in [i / 10 for i in range(9, 0, -1)]]
    bulge = lambda x, z: -0.05 * size * (1 - (x / W2) ** 2 * 0.8 - (z / H2) ** 2 * 0.5)
    cf = b.verts.new((0, bulge(0, 0) - 0.01, 0)); cb = b.verts.new((0, 0.02, 0))
    fv = [b.verts.new((x, bulge(x, z), z)) for x, z in P]; bv = [b.verts.new((x, 0.02, z)) for x, z in P]
    n = len(P)
    for i in range(n):
        j = (i + 1) % n
        f = b.faces.new((cf, fv[j], fv[i])); f.material_index = 0
        g = b.faces.new((cb, bv[i], bv[j])); g.material_index = 2
        sd = b.faces.new((fv[i], fv[j], bv[j], bv[i])); sd.material_index = 1
    b.normal_update()
    for f in b.faces:
        for l in f.loops: x, _, z = l.vert.co; l[uvl].uv = (0.5 - x / (2 * W2) * 0.96, 0.5 + z / (2 * H2) * 0.96)
    b.faces.ensure_lookup_table()
    if b.faces[0].normal.y > 0: bmesh.ops.reverse_faces(b, faces=b.faces[:])
    me = bpy.data.meshes.new('sh'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('sh', me); bpy.context.collection.objects.link(o)
    for m in (face, rim, back): o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    o.matrix_world = T(*c) @ Rz(-22) @ Rx(-4); F.parts.append(o)
    # reborde metálico
    for i in range(n):
        j = (i + 1) % n; a, bb = Vector((P[i][0], bulge(*P[i]), P[i][1])), Vector((P[j][0], bulge(*P[j]), P[j][1]))
        F.cyl(o.matrix_world @ a, o.matrix_world @ bb, 0.012, 0.012, rim, 6)
    if kind == 'redondo': F.sphere(o.matrix_world @ Vector((0, bulge(0, 0) - 0.02, 0)), (0.05 * size, 0.035 * size, 0.05 * size), rim, 12, 8)   # umbo

def cape(F, J, m, long=0.9, wide=1.0):
    w, z0 = J['w'] * 0.22 * wide, J[3].z - 0.04; rows = []
    for k in range(6):
        t2 = k / 5; z = z0 - t2 * long * J['h']; ww = w * (1 + 0.7 * t2); y = 0.12 + 0.08 * t2
        rows.append([(ww * math.sin(a), y + 0.06 * math.cos(a * 2.5) * t2 + 0.03 * t2 * math.sin(a * 7 + 1) - (0.09 if abs(a) > 1.3 else 0) * (1 - t2), z - 0.03 * t2 * math.sin(a * 3)) for a in [-1.75 + 3.5 * i / 24 for i in range(25)]])
    F.sheet(rows, m, 0.012)

def skirt(F, J, m, l=0.42, flare=1.35, r=None, trim=None):
    """falda / faldón con pliegues, ruedo irregular y ribete"""
    r = r or 0.16 * J['w']; z0 = J[0].z + 0.12; H = 0.12 + l * J['h']; n = 44; rows = []; ph = (hash(m.name) % 100) / 16
    for k in range(9):
        t = k / 8; rr = r * (1 + (flare - 1) * t)
        rows.append([(rr * (1 + 0.06 * t * math.sin(13 * a + ph) + 0.025 * t * math.sin(5 * a)) * math.cos(a), 0.8 * rr * (1 + 0.06 * t * math.sin(13 * a + ph)) * math.sin(a),
                      z0 - H * t - 0.025 * t * math.sin(3 * a + ph)) for a in [2 * math.pi * i / n for i in range(n + 1)]])
    F.sheet([[Vector(p) + Vector((J[0].x, J[0].y, 0)) for p in row] for row in rows], m, 0.007)
    if trim:   # ribete en el ruedo
        b0 = rows[-1]; b1 = [(x, y, z + 0.035) for x, y, z in b0]
        F.sheet([[Vector((x * 1.02 + J[0].x, y * 1.02 + J[0].y, z)) for x, y, z in b1], [Vector((x * 1.02 + J[0].x, y * 1.02 + J[0].y, z - 0.002)) for x, y, z in b0]], trim, 0.004)

def torso(F, J, m, scale=1.0, lower=None):
    F.sphere(J[2] + Vector((0, -0.01, -0.1)), (0.19 * J['w'] * scale, 0.14 * J['w'] * scale, 0.2 * J['h']), m, 18, 12)
    if lower: F.cyl(J[1] + Vector((0, 0, 0.06)), J[0] + Vector((0, 0, -0.02)), 0.15 * J['w'], 0.16 * J['w'], lower, 16, sy=0.8)

def pauldrons(F, J, m, s=1.0):
    rivets(F, J, mat('Remache', (70, 66, 60), 0.6, 0.55))
    for k, sx in ((4, -1), (7, 1)): F.sphere(J[k] + Vector((sx * 0.03, 0, 0.02)), (0.075 * s * J['t'] + 0.02, 0.085 * s * J['t'] + 0.02, 0.05 * s), m, 16, 8, M=Ry(-sx * 28))

def belt(F, J, m, buckle):
    z = J[0].z + 0.13; c = J[0]; r = 0.165 * J['w']
    F.cyl(Vector((c.x, c.y, z - 0.025)), Vector((c.x, c.y, z + 0.025)), r, r, m, 24, sy=0.82)
    F.box(Vector((c.x, c.y - r * 0.82 - 0.008, z)), (0.06, 0.016, 0.055), buckle, bev=0.4)
    for k in range(7):   # tachas
        a = -2.4 + k * 0.42; F.sphere(Vector((c.x + math.cos(a) * r * 1.01, c.y + math.sin(a) * r * 0.83, z)), (0.007, 0.007, 0.007), buckle, 6, 4)
    F.box(Vector((c.x - r * 0.75, c.y + r * 0.35, z - 0.07)), (0.07, 0.045, 0.08), m, bev=0.9, smooth=True)                    # bolsa
    F.box(Vector((c.x - r * 0.75, c.y + r * 0.35 - 0.024, z - 0.035)), (0.072, 0.012, 0.035), m, bev=0.8, smooth=True)        # tapa
    F.cyl(Vector((c.x + r * 0.85, c.y - r * 0.2, z - 0.02)), Vector((c.x + r * 0.95, c.y - r * 0.15, z - 0.26)), 0.018, 0.012, m, 8, sy=0.5)   # vaina de la daga
    F.cyl(Vector((c.x + r * 0.85, c.y - r * 0.2, z - 0.02)), Vector((c.x + r * 0.83, c.y - r * 0.21, z + 0.08)), 0.01, 0.01, buckle, 6)        # empuñadura

def helm(F, J, kind, m, extra=None):
    c, r = J['head'], J['hr']
    if kind in ('yelmo', 'cresta', 'grande'):
        F.sphere(c + Vector((0, 0, r * 0.12)), (r * 1.08, r * 1.12, r * 1.15), m, 18, 12)
        slit = mat('Ranura', (10, 10, 12), 0, 0.9)
        F.box(c + Vector((0, -r * 1.07, r * 0.12)), (r * 1.1, r * 0.08, r * 0.14), slit, bev=0.2)
        if kind == 'grande': F.cyl(c + Vector((0, 0, -r * 1.0)), c + Vector((0, 0, r * 0.2)), r * 1.12, r * 1.1, m, 18, sy=1.05)
        if kind == 'yelmo' and extra:   # penacho
            for k in range(6): F.sphere(c + Vector((0, 0.03 + k * 0.03, r * 1.2 - k * 0.012)), (0.02, 0.05, 0.03 + 0.005 * k), extra, 8, 6, M=Rx(30 + k * 10))
        if kind == 'cresta' and extra:   # cresta roja de crin (Varn)
            for k in range(9): a = -0.9 + k * 0.23; F.sphere(c + Vector((0, math.sin(a) * r * 1.15, math.cos(a) * r * 1.2 + 0.02)), (0.018, 0.035, 0.05), extra, 8, 6, M=Rx(math.degrees(a)))
    elif kind == 'enano':   # yelmo de nasal con reborde y remaches
        F.sphere(c + Vector((0, 0, r * 0.1)), (r * 1.12, r * 1.12, r * 1.05), m, 18, 10)
        F.cyl(c + Vector((0, 0, -r * 0.02)), c + Vector((0, 0, r * 0.14)), r * 1.16, r * 1.16, extra or m, 20)
        F.box(c + Vector((0, -r * 1.08, -r * 0.05)), (r * 0.16, r * 0.06, r * 0.6), m, bev=0.3)
        F.sphere(c + Vector((0, 0, r * 1.12)), (r * 0.12, r * 0.12, r * 0.14), extra or m, 8, 6)
    elif kind == 'capucha':
        F.sphere(c + Vector((0, 0.05 if not extra else 0.02, r * 0.12)), (r * 1.22, r * 1.15 if not extra else r * 1.25, r * 1.28), m, 18, 12)
        F.cyl(c + Vector((0, 0.08, r * 0.6)), c + Vector((0, 0.24, r * 1.25)), r * 0.7, 0.01, m, 10)   # pico de la capucha
        if extra:   # cara en sombra (Myrr)
            F.sphere(c + Vector((0, -r * 0.55, 0)), (r * 0.78, r * 0.5, r * 0.85), extra, 14, 10)
    elif kind == 'calavera':   # Umbral: yelmo de hueso con cuernos ramificados
        F.sphere(c + Vector((0, 0, r * 0.1)), (r * 1.05, r * 1.12, r * 1.15), m, 18, 12)
        dark = mat('Ranura', (10, 10, 12), 0, 0.9)
        for sx in (-1, 1): F.sphere(c + Vector((sx * r * 0.38, -r * 0.95, r * 0.15)), (r * 0.22, r * 0.1, r * 0.2), dark, 10, 7)
        for sx in (-1, 1):
            base = c + Vector((sx * r * 0.7, 0.02, r * 0.8))
            for k in range(3): F.cyl(base, base + Vector((sx * (0.08 + 0.04 * k), 0.08 + 0.05 * k, 0.1 + 0.04 * k)), 0.018, 0.002, m, 6)

def beard(F, J, m, braids=0, length=1.0, rings=None, forks=1, bc=None):
    """barba enana: patillas y mandíbula pegadas a la piel, un volumen que cae sobre el pecho con surcos
    de mechones (puntas sueltas abajo), bigote caído que se funde en la barba, cejas pobladas y trenzas"""
    c, r = J['head'], J['hr']; fy, ch = J['fy'], J['chin']
    hv = [F.P[i] for i in range(len(F.P)) if F.L[i] == 'head']
    nose = min(hv, key=lambda p: p.y); nz = nose.z; mz = ch + (nz - ch) * 0.42   # punta de la nariz, boca
    def sm(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
    # 1) piel de la barba: bajo la boca al centro, sube por las mejillas hasta las patillas
    zl = lambda p: mz - r * 0.05 + (nz + r * 0.25 - mz) * sm(r * 0.3, r * 0.75, abs(p.x - c.x))
    layer(F, ('head',), 0.01, m, keep=lambda p: p.y < c.y + r * 0.35 and p.z < zl(p), thick=0.006)
    # 2) volumen: rejilla (anillos t de arriba a abajo × ángulo th alrededor de la cara)
    rnd = random.Random(11); NT, NA = 15, 44; A0 = math.radians(112)
    K = 13; ph = [rnd.uniform(-0.25, 0.25) for _ in range(K + 2)]; amp = [rnd.uniform(0.6, 1.0) for _ in range(K + 2)]
    lk = [rnd.uniform(0.75, 1.15) for _ in range(K + 2)]
    Lb = r * (1.55 + 1.0 * length)                     # largo bajo el mentón
    yb = min(J['cy'] - 0.05, fy + r * 0.1)             # frente del pecho (la barba descansa encima)
    b = bmesh.new(); V = []
    for i in range(NT + 1):
        t = i / NT; row = []
        for j in range(NA + 1):
            u = j / NA; th = -A0 + 2 * A0 * u; s = abs(th) / A0
            g = (th / (2 * A0) + 0.5) * K; gi = int(g); gf = g - gi          # mechón y posición dentro de él
            crest = math.sin(math.pi * gf) ** 0.7 * amp[gi]                  # cresta del mechón
            ztop = ch + r * 0.12 + (nz + r * 0.2 - ch) * sm(0.25, 0.85, s)   # borde de arriba: mentón -> patillas
            zbot = ch - Lb * (1 - 0.55 * s * s) * lk[gi] - r * 0.35 * crest * (1 - s)   # puntas sueltas
            if forks > 1: zbot += r * 0.45 * math.exp(-(th / 0.22) ** 2)            # barba partida (dos puntas)
            z = ztop + (zbot - ztop) * t ** 0.9
            w = r * (1.05 - 0.55 * t ** 1.3 * (1 - 0.3 * s)) ; dep = r * (1.02 + 0.05 * math.sin(math.pi * t))
            x = c.x + math.sin(th) * w * (1 + 0.15 * math.sin(math.pi * t))
            y = c.y - math.cos(th) * dep
            fr = sm(0.0, 0.35, t) * (1 - s * 0.8)                       # baja sobre el pecho: va hacia adelante
            y = y * (1 - fr) + min(y, yb - r * 0.25 * math.cos(th)) * fr
            off = r * (0.05 + 0.1 * crest) * (0.4 + 0.6 * sm(0, 0.3, t)) * (1 - 0.5 * t ** 3)
            nx, ny = math.sin(th), -math.cos(th); x += nx * off; y += ny * off
            x += math.sin(math.pi * t) * r * 0.06 * ph[gi] * 4 * (1 - s)   # los mechones se ondulan
            row.append(b.verts.new((x, y, z)))
        V.append(row)
    for i in range(NT):
        for j in range(NA): b.faces.new((V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]))
    VC = [[v.co.copy() for v in row] for row in V]
    o = F.bm(b, m); F.applymod(o, 'SOLIDIFY', thickness=r * 0.18, offset=1)
    # 3) bigote: dos mechones gruesos que salen bajo la nariz y caen sobre la barba
    for sx in (-1, 1):
        p0 = Vector((c.x + sx * r * 0.05, nose.y + r * 0.1, nz - r * 0.2)); p1 = Vector((c.x + sx * r * 0.36, nose.y + r * 0.16, mz + r * 0.02))
        p2 = Vector((c.x + sx * r * 0.44, nose.y + r * 0.2, mz - r * 0.4)); p3 = Vector((c.x + sx * r * 0.38, nose.y + r * 0.12, mz - r * 0.8))
        F.cyl(p0, p1, r * 0.13, r * 0.15, m, 10); F.cyl(p1, p2, r * 0.15, r * 0.11, m, 10); F.cyl(p2, p3 + Vector((0, r * 0.08, 0)), r * 0.11, r * 0.07, m, 8)
        # cejas pobladas
        e0 = Vector((c.x + sx * r * 0.12, nose.y + r * 0.2, nz + r * 0.42)); e1 = Vector((c.x + sx * r * 0.62, nose.y + r * 0.38, nz + r * 0.5))
        F.cyl(e0, e1, r * 0.09, r * 0.04, m, 8)
    # 4) trenzas: cuentas que salen del frente de la barba y cuelgan más abajo, con anillos
    mb = mat(m.name + 'Trenza', bc, 0, 0.8, TX + 'pelo.jpg') if bc else m
    for k in range(braids):
        x = (k - (braids - 1) / 2) * r * 0.42 if braids > 1 else 0.0
        zt = ch - Lb * 0.5; col = [VC[i][NA // 2 + round(x / r * 6)] for i in range(NT + 1)]
        yf = min(p.y for p in col if abs(p.z - zt) < r * 0.5) if any(abs(p.z - zt) < r * 0.5 for p in col) else yb - r * 0.4
        top = Vector((c.x + x, yf - r * 0.3, zt))
        n = 6 + (k % 2)
        for q in range(n):
            p = top + Vector((((q % 2) - 0.5) * r * 0.09, 0, -q * r * 0.15)); F.sphere(p, (r * 0.13, r * 0.1, r * 0.12), mb, 10, 6)
        F.cyl(top + Vector((0, 0, -n * r * 0.15 + r * 0.05)), top + Vector((0, 0, -n * r * 0.15 - r * 0.2)), r * 0.08, r * 0.01, mb, 8)   # punta suelta
        if rings:
            for q in (1, n - 2): F.cyl(top + Vector((0, 0, -q * r * 0.15 + 0.008)), top + Vector((0, 0, -q * r * 0.15 - 0.014)), r * 0.125, r * 0.125, rings, 12)

# ---------- materiales base ----------
acero = lambda n='Acero', c=(185, 190, 200): mat(n, c, 0.72, 0.5, TX + 'acero.jpg')
oscuro = lambda n='AceroOscuro', c=(255, 255, 255): mat(n, c, 0.6, 0.6, TX + 'acero_oscuro.jpg')
tela = lambda n, c: mat(n, c, 0, 0.85, TX + 'tela_azul.jpg' if False else TX + 'tela_oro.jpg')
cuero = mat('Cuero', (255, 255, 255), 0, 0.7, TX + 'cuero.jpg'); madera = mat('Madera', (255, 255, 255), 0, 0.75, TX + 'madera.jpg')
oro = mat('Oro', (255, 255, 255), 0.75, 0.45, TX + 'oro.jpg'); piel = mat('Piel', (226, 180, 146), 0, 0.6)
def cloth(n, c): return mat(n, c, 0, 0.95, TX + 'tela_gris.jpg')
def peana(F):
    F.cyl((0, 0, 0), (0, 0, 0.055), 0.4, 0.38, mat('Peana', (255, 255, 255), 0, 0.9, TX + 'peana.jpg'), 24, smooth=False)
    F.cyl((0, 0, 0.055), (0, 0, 0.07), 0.355, 0.35, mat('Tierra', (255, 255, 255), 0, 1, TX + 'tierra.jpg'), 24, smooth=False)
def esc(n): return mat('Escudo_' + n, (255, 255, 255), 0.1, 0.55, ESC + n + '.jpg')

def decal(F, c, w, h, m):
    """emblema pintado (cara hacia -Y) con su propia UV"""
    b = bmesh.new(); uvl = b.loops.layers.uv.new('UVMap'); vs = [b.verts.new((c.x + x * w / 2, c.y, c.z + z * h / 2)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = b.faces.new(vs[::-1]); f.normal_update()
    for l in f.loops: l[uvl].uv = (0.5 - (l.vert.co.x - c.x) / w, 0.5 + (l.vert.co.z - c.z) / h)
    me = bpy.data.meshes.new('dc'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('dc', me); bpy.context.collection.objects.link(o); o.data.materials.append(m); F.parts.append(o)
def gorget(F, J, m):
    n = J[3]; F.cyl(n + Vector((0, 0, -0.06)), n + Vector((0, 0, 0.03)), 0.085 * J['w'], 0.07 * J['w'], m, 20, sy=0.9)
def rivets(F, J, m):
    for k, sx in ((4, -1), (7, 1)):
        for t in range(5): a = -1.0 + t * 0.5; F.sphere(J[k] + Vector((sx * 0.05 + sx * 0.06 * math.cos(a), 0.07 * math.sin(a), 0.055)), (0.008, 0.008, 0.008), m, 6, 4)
def lacing(F, J, m, y):
    for k in range(5):
        z = J[2].z + 0.02 - k * 0.05; F.cyl(Vector((J[2].x - 0.03, y, z)), Vector((J[2].x + 0.03, y, z - 0.035)), 0.004, 0.004, m, 5); F.cyl(Vector((J[2].x + 0.03, y, z)), Vector((J[2].x - 0.03, y, z - 0.035)), 0.004, 0.004, m, 5)

def shoe(F, J, m, metal=None):
    """bota: suela, empeine redondeado con puntera, caña hasta media pierna; con metal, escarpe de láminas encima"""
    suela = mat('Suela', (52, 40, 30), 0, 0.85, TX + 'cuero.jpg')
    for sd, ka in (('r', 12), ('l', 15)):
        x0, x1, y0, y1 = J['foot' + sd]; A = J[ka]; cx = (x0 + x1) / 2; w = (x1 - x0) + 0.025; L = (y1 - y0) + 0.03; cy = (y0 + y1) / 2 - 0.004
        F.box(Vector((cx, cy, 0.07 + 0.012)), (w * 1.04, L * 1.03, 0.024), suela, bev=0.6, smooth=True)                       # suela
        F.box(Vector((cx, cy + 0.01, 0.07 + 0.05)), (w, L * 0.94, 0.075), m, bev=0.95, smooth=True)                        # empeine
        F.sphere(Vector((cx, y0 + 0.02, 0.07 + 0.045)), (w * 0.5, 0.05, 0.04), m, 12, 8)                                    # puntera
        F.cyl(Vector((A.x, A.y + 0.01, 0.07 + 0.02)), Vector((A.x, A.y + 0.005, A.z + 0.2)), w * 0.55, w * 0.6, m, 14, sy=1.05)   # caña
        F.cyl(Vector((A.x, A.y + 0.005, A.z + 0.17)), Vector((A.x, A.y + 0.004, A.z + 0.21)), w * 0.64, w * 0.66, m, 14, sy=1.05)  # vuelta
        if metal:
            for k in range(4):   # escarpe: láminas superpuestas de la puntera al tobillo
                yy = y0 + 0.03 + k * (L * 0.2); F.box(Vector((cx, yy, 0.07 + 0.075 + k * 0.012)), (w * 1.06, L * 0.24, 0.05), metal, M=Rx(-18), bev=0.9, smooth=True)
            F.cyl(Vector((A.x, A.y + 0.005, A.z - 0.04)), Vector((A.x, A.y + 0.005, A.z + 0.12)), w * 0.62, w * 0.6, metal, 14, sy=1.05)

def fists(F, J):
    """manos cerradas alrededor de un asta vertical (lanza a la derecha, asa del escudo a la izquierda)"""
    m = F.glove
    for sd in 'rl':
        G, d, W = J['g' + sd], J['d' + sd], J['w' + sd]; dh = Vector((d.x, d.y, 0)).normalized(); side = Vector((-dh.y, dh.x, 0))
        a0 = math.atan2(-dh.y, -dh.x)   # los dedos arrancan del lado de la muñeca y rodean el asta
        sgn = 1 if sd == 'r' else -1
        for k in range(4):
            z = G.z + 0.03 - k * 0.02; R0 = 0.03; pts = []
            for j in range(7):
                a = a0 + sgn * (0.5 + j * 0.62); pts.append(Vector((G.x + math.cos(a) * R0, G.y + math.sin(a) * R0, z - j * 0.002)))
            for j in range(6): F.cyl(pts[j], pts[j + 1], 0.0115 - j * 0.0004, 0.0112 - j * 0.0004, m, 8)
            F.sphere(pts[0], (0.012, 0.012, 0.012), m, 8, 6)
        F.cyl(W - d * 0.01, G - dh * 0.022, 0.045, 0.04, m, 12, sy=0.55)          # palma y dorso
        tb = G - dh * 0.02 + side * sgn * 0.03 + Vector((0, 0, 0.04))
        F.cyl(W + side * sgn * 0.03 + Vector((0, 0, 0.01)), tb, 0.013, 0.011, m, 8); F.cyl(tb, G + dh * 0.025 + Vector((0, 0, 0.045)), 0.011, 0.009, m, 8)   # pulgar
        F.cyl(G + Vector((0, 0, -0.06)), G + Vector((0, 0, 0.06)), 0.017, 0.017, mat('Madera', (255, 255, 255), 0, 0.75, TX + 'madera.jpg'), 8) if sd == 'l' else None   # asa del escudo

def build(f):
    F = Fig('lan_' + f); peana(F); piel = mat('Piel', (214, 168, 136), 0, 0.55)
    ARM = ('upper', 'fore'); LEG = ('thigh', 'shin'); TOR = ('torso',)
    def plate(m, legs=True, arms=True, hands=True, feet=True):
        layer(F, TOR, 0.03, m, thick=0.01); gorget(F, J, m)
        if arms: layer(F, ('fore',), 0.02, m)
        if hands: layer(F, ('hand',), 0.008, m, thick=0.004)
        if legs: layer(F, ('shin',), 0.02, m); layer(F, ('thigh',), 0.018, m)
        if feet: shoe(F, J, cuero, m)
    def mail(m): layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, m)
    def boots(m, J): shoe(F, J, m)
    if f == 'aldric':
        J = body(F, 'humano', piel); A = acero(); mail(oscuro('MallaA')); plate(A, arms=True)
        layer(F, TOR, 0.045, cloth('TabardoAldric', (40, 76, 160)), zmax=J[2].z + 0.05, thick=0.008)
        skirt(F, J, cloth('TabardoAldric', (40, 76, 160)), 0.42, 1.3, 0.2, oro); decal(F, Vector((J[2].x, J['cy'] - 0.068, J[2].z - 0.07)), 0.15, 0.19, esc('aldric')); pauldrons(F, J, A); belt(F, J, cuero, oro)
        helm(F, J, 'yelmo', A, cloth('Penacho', (230, 190, 60))); spear(F, J, madera, A); shield(F, J, 'cometa', esc('aldric'), oro, madera)
        tp = J['top']; F.sheet([[(tp.x, tp.y, tp.z - 0.06 - z), (tp.x - 0.18, tp.y + 0.03, tp.z - 0.08 - z * 0.7), (tp.x - 0.4, tp.y, tp.z - 0.1 - z * 0.4)] for z in (0, 0.12, 0.24)], cloth('Banderin', (40, 76, 160)), 0.006)
    elif f == 'varn':
        J = body(F, 'humano', piel); A = acero('AceroVarn', (205, 175, 175)); mail(oscuro('MallaV')); plate(A)
        skirt(F, J, cloth('FaldaVarn', (110, 24, 24)), 0.46, 1.3, 0.2, oro); pauldrons(F, J, A, 1.15); belt(F, J, cuero, oro)
        helm(F, J, 'cresta', A, cloth('Crin', (150, 20, 20))); spear(F, J, madera, A); shield(F, J, 'cometa', esc('varn'), oscuro(), madera, 1.05)
        cape(F, J, cloth('CapaVarn', (95, 18, 18)), 0.85)
    elif f == 'thalyr':
        J = body(F, 'humano', piel); T2 = cloth('TunicaThalyr', (70, 92, 52)); layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, T2)
        layer(F, TOR, 0.03, mat('CueroVerde', (175, 195, 130), 0, 0.7, TX + 'cuero.jpg'), zmin=J[1].z - 0.05, thick=0.01)
        layer(F, ('fore',), 0.022, cuero); layer(F, ('hand',), 0.008, cuero, thick=0.004); boots(cuero, J); layer(F, ('shin', 'thigh'), 0.01, T2, zmin=J[12].z + 0.2)
        skirt(F, J, cloth('FaldaThalyr', (64, 86, 46)), 0.5, 1.35, 0.2, cuero); lacing(F, J, cuero, J['cy'] - 0.042); pauldrons(F, J, cuero, 0.8); belt(F, J, cuero, oro)
        helm(F, J, 'capucha', cloth('CapuchaThalyr', (78, 104, 56))); spear(F, J, madera, acero()); shield(F, J, 'cometa', esc('thalyr'), oro, madera)
        cape(F, J, cloth('CapaThalyr', (72, 98, 50)), 0.75)
    elif f == 'eldwen':
        pe = mat('PielElfo', (228, 196, 168), 0, 0.55); J = body(F, 'elfo', pe); T2 = cloth('TunicaEldwen', (64, 84, 50))
        layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, T2); layer(F, TOR, 0.028, mat('CueroElfo', (215, 185, 130), 0, 0.7, TX + 'cuero.jpg'), zmin=J[1].z - 0.05, thick=0.01)
        layer(F, ('fore',), 0.02, cuero); boots(cuero, J); layer(F, ('shin',), 0.01, T2, zmin=J[12].z + 0.2)
        skirt(F, J, cloth('FaldaEldwen', (70, 96, 58)), 0.55, 1.45, 0.17, oro); lacing(F, J, oro, J['cy'] - 0.04); belt(F, J, cuero, oro); head(F, J, pe, 'elfo')
        helm(F, J, 'capucha', cloth('CapuchaEldwen', (60, 92, 64))); spear(F, J, madera, acero('AceroElfo', (200, 210, 200)), 2.35)
        shield(F, J, 'redondo', esc('eldwen'), oro, madera, 0.85); cape(F, J, cloth('CapaEldwen', (58, 96, 70)), 0.95, 1.1)
    elif f == 'durnhal':
        J = body(F, 'enano', piel); A = mat('BronceVerde', (170, 180, 140), 0.5, 0.6, TX + 'oro.jpg'); T2 = cloth('TunicaDurnhal', (60, 80, 48))
        layer(F, TOR + ARM + LEG + ('neck',), 0.014, T2); layer(F, TOR, 0.035, mat('CueroDurnhal', (170, 180, 110), 0, 0.7, TX + 'cuero.jpg'), thick=0.012)
        layer(F, ('fore',), 0.026, A); layer(F, ('hand',), 0.01, cuero, thick=0.004); boots(cuero, J)
        skirt(F, J, T2, 0.32, 1.2, 0.24, oro); pauldrons(F, J, A, 1.2); belt(F, J, cuero, oro)
        beard(F, J, mat('BarbaRubia', (196, 150, 84), 0, 0.85, TX + 'pelo.jpg'), 1, 0.85, oro, bc=(140, 100, 52)); helm(F, J, 'enano', A, oro)
        spear(F, J, madera, acero(), 1.9); shield(F, J, 'cometa', esc('durnhal'), oro, madera, 0.95)
    elif f == 'khardun':
        J = body(F, 'enano', piel); A = mat('Bronce', (255, 255, 255), 0.75, 0.45, TX + 'oro.jpg'); mail(mat('CotaKhardun', (230, 190, 140), 0.45, 0.68, TX + 'acero_oscuro.jpg'))
        plate(A, legs=False); boots(cuero, J); layer(F, ('shin', 'thigh'), 0.014, cloth('TunicaKhardun', (140, 90, 40)), zmin=J[12].z + 0.2)
        skirt(F, J, mat('CotaKhardun', (230, 190, 140), 0.45, 0.68, TX + 'acero_oscuro.jpg'), 0.3, 1.15, 0.24); pauldrons(F, J, A, 1.3); belt(F, J, cuero, oro)
        beard(F, J, mat('BarbaCastana', (92, 60, 38), 0, 0.85, TX + 'pelo.jpg'), 3, 1.15, oro, forks=2, bc=(60, 38, 24)); helm(F, J, 'enano', A, oro)
        spear(F, J, madera, acero(), 2.0); shield(F, J, 'redondo', esc('khardun'), A, madera, 1.25)
    elif f == 'myrr':
        J = body(F, 'humano', piel); A = oscuro('AceroMyrr', (150, 135, 175)); R2 = cloth('TunicaMyrr', (52, 38, 70))
        layer(F, TOR + ARM + LEG + ('neck',), 0.014, R2); layer(F, TOR, 0.034, A, zmin=J[1].z, thick=0.01); layer(F, ('fore',), 0.024, A); layer(F, ('hand',), 0.008, oscuro(), thick=0.004); boots(oscuro(), J)
        skirt(F, J, R2, 0.85, 1.25, 0.2, oro); pauldrons(F, J, A, 0.9); belt(F, J, cuero, oro)
        helm(F, J, 'capucha', cloth('CapuchaMyrr', (58, 40, 82)), mat('Sombra', (6, 4, 10), 0, 1))
        spear(F, J, oscuro(), A, 1.6, 'baculo'); shield(F, J, 'redondo', esc('myrr'), A, madera, 0.85); cape(F, J, cloth('CapaMyrr', (48, 32, 70)), 0.95)
    elif f == 'saltmar':
        J = body(F, 'humano', piel); A = acero('AceroSaltmar', (150, 170, 205)); mail(oscuro('MallaS')); plate(A)
        layer(F, ('upper',), 0.026, A); skirt(F, J, A, 0.34, 1.25, 0.2); pauldrons(F, J, A, 1.4); belt(F, J, cuero, oro)
        helm(F, J, 'grande', A); F.sphere(J['head'] + Vector((0, 0.05, J['hr'] * 1.3)), (0.03, 0.08, 0.04), cloth('PenachoS', (40, 70, 150)), 8, 6)
        spear(F, J, madera, acero(), 2.0, 'hacha'); cape(F, J, cloth('CapaSaltmar', (30, 56, 110)), 0.95, 1.15)
    elif f == 'umbral':
        H = mat('Hueso', (205, 200, 180), 0, 0.6); J = body(F, 'muerto', mat('HuesoOsc', (170, 162, 138), 0, 0.7))
        for k in range(5): F.cyl(J[2] + Vector((-0.13, -0.11, 0.06 - k * 0.06)), J[2] + Vector((0.13, -0.11, 0.06 - k * 0.06)), 0.012, 0.012, H, 6)
        layer(F, ('fore', 'shin'), 0.012, H); shoe(F, J, cloth('Vendas', (120, 110, 90))); pauldrons(F, J, H, 1.0); skirt(F, J, cloth('HarapoUmbral', (40, 70, 72)), 0.5, 1.5, 0.18); helm(F, J, 'calavera', H)
        spear(F, J, oscuro(), oscuro(), 2.2, 'puas'); shield(F, J, 'redondo', esc('umbral'), H, madera, 0.85); cape(F, J, cloth('CapaUmbral', (34, 84, 86)), 0.9, 1.1)
    fists(F, J)
    return F.done()

FIDS = ['aldric', 'varn', 'thalyr', 'eldwen', 'durnhal', 'khardun', 'myrr', 'saltmar', 'umbral']
objs = []
for i, f in enumerate(FIDS):
    o = build(f); objs.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='JPEG', export_vertex_color='ACTIVE')
