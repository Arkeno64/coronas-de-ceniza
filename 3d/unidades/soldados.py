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
LOD0 = int(os.environ.get('LOD', '12000'))   # triángulos por figura en el mapa
BAKE = os.environ.get('BAKE', '0') == '1'   # detalle alto horneado en texturas (BAKE=0: modelo con materiales sueltos, más rápido)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import hornear, armadura as AR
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
    m.use_backface_culling = not double; MATS[name] = m
    if BAKE: hornear.detalle(m)
    return m

Rx = lambda a: Matrix.Rotation(math.radians(a), 4, 'X'); Ry = lambda a: Matrix.Rotation(math.radians(a), 4, 'Y'); Rz = lambda a: Matrix.Rotation(math.radians(a), 4, 'Z')
T = lambda x, y, z: Matrix.Translation((x, y, z))
S = lambda x, y, z: Matrix.Diagonal((x, y, z, 1))

class Fig:
    def __init__(s, name): s.name = name; s.parts = []; s.low = []   # low: piezas casi tapadas (piel bajo la ropa, cota bajo las placas): se simplifican más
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
        for o in s.low:
            md = o.modifiers.new('d', 'DECIMATE'); md.ratio = 0.35; s.applymod(o, 'DECIMATE', ratio=0.35) if False else None
            bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')
        bpy.ops.object.select_all(action='DESELECT')
        for o in s.parts: o.select_set(True)
        bpy.context.view_layer.objects.active = s.parts[0]; bpy.ops.object.join()
        ob = bpy.context.view_layer.objects.active; ob.name = s.name
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        nt = sum(len(p.vertices) - 2 for p in ob.data.polygons)
        if nt > LOD0 and not BAKE: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = LOD0 / nt; bpy.ops.object.modifier_apply(modifier='d')
        # UV por proyección de caja (las caras con UV propio, escudo, se respetan si ya tienen)
        b = bmesh.new(); b.from_mesh(ob.data); uvl = b.loops.layers.uv.active or b.loops.layers.uv.new('UVMap')
        for f in b.faces:
            nm = ob.data.materials[f.material_index].name
            if (nm.startswith('Escudo_') or nm.startswith('Emblema_')) and f.normal.y < -0.3: continue
            n = f.normal; ax = max(range(3), key=lambda i: abs(n[i])); k = 4.0
            for l in f.loops:
                c = l.vert.co; u = (c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y); l[uvl].uv = (u[0] * k, u[1] * k)
        tris = sum(len(f.verts) - 2 for f in b.faces); b.to_mesh(ob.data); b.free()
        if not BAKE: bake_ao(ob, dist=0.1, n=14, dirt=True); print('TRIS', s.name, tris); return ob
        # alta = la figura entera; liviana = copia decimada a 16k que recibe el horneado
        hi = ob; hi.name = s.name + '_alta'; lo = hi.copy(); lo.data = hi.data.copy(); bpy.context.collection.objects.link(lo); lo.name = s.name
        bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo
        b2 = bmesh.new(); b2.from_mesh(lo.data); em = {i for i, m in enumerate(lo.data.materials) if m.name.startswith('Emblema_')}   # el emblema pintado se hornea sobre el tabardo
        bmesh.ops.delete(b2, geom=[f for f in b2.faces if f.material_index in em], context='FACES'); b2.to_mesh(lo.data); b2.free()
        md = lo.modifiers.new('d', 'DECIMATE'); md.ratio = min(1.0, 16000 / nt); bpy.ops.object.modifier_apply(modifier='d')
        hornear.hornear(hi, lo); bpy.data.objects.remove(hi)
        print('TRIS', s.name, nt, '->', sum(len(p.vertices) - 2 for p in lo.data.polygons)); return lo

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
    'enano': dict(h=1.5, mus=1.0, sx=1.28, sy=1.25, legs=0.62), 'muerto': dict(h=1.85, mus=-0.4, sx=0.78, sy=0.75, legs=1.0),
    # pueblos antiguos
    'troll': dict(h=2.15, mus=1.0, sx=1.38, sy=1.32, legs=0.85), 'gigante': dict(h=2.6, mus=1.0, sx=1.3, sy=1.25, legs=0.95),
    'hada': dict(h=1.78, mus=0.1, sx=0.9, sy=0.9, legs=1.05, fem=True), 'triton': dict(h=1.9, mus=0.8, sx=1.04, sy=1.0, legs=1.0),
    'centauro': dict(h=1.8, mus=0.85, sx=1.02, sy=1.0, legs=1.0)}
HS = {'humano': 1.0, 'elfo': 1.0, 'enano': 0.72, 'muerto': 1.0, 'troll': 1.15, 'gigante': 1.3, 'hada': 0.95, 'triton': 1.0, 'centauro': 1.0}   # tamaño del caballo
UNIT, MOUNT = 'lan', False
IRIS = {'elfo': (70, 110, 60), 'hada': (90, 70, 140), 'troll': (190, 150, 30), 'gigante': (120, 170, 210), 'triton': (14, 20, 24), 'muerto': (10, 10, 10)}
POSE = {'rup': (-0.25, -0.15, -1), 'rfore': (0.05, -1, 0.25), 'lup': (0.28, -0.15, -1), 'lfore': (-0.3, -1, 0.12)}
def body(F, race, skinm, feet=False, off=(0, 0, 0), drop=()):
    """feet: pies descalzos (troll, tritón); off/drop: el centauro sube el torso y quita las piernas"""
    R = RACE[race]; pose = POSE
    if MOUNT: pose = dict(POSE, rthigh=(-0.38, -1, -0.28), rshin=(-0.14, 0.18, -1), lthigh=(0.38, -1, -0.28), lshin=(0.14, 0.18, -1))
    P, Fc, L, M = mh.body(R['h'], R['mus'], R['sx'], R['sy'], R['legs'], pose, R.get('fem', False))
    if MOUNT: off = (0, 0, HS[race] * 1.46 + 0.075 - M['pelvis'].z - 0.07)   # pelvis sobre la silla
    o = Vector((0, 0, 0.07)) + Vector(off); P = [p + o for p in P]; M = {k: v + o for k, v in M.items()}
    b = bmesh.new(); vs = [b.verts.new(p) for p in P]
    for fc in Fc:
        if sum(L[i] in (('hand',) if feet else ('hand', 'foot')) for i in fc) >= 3: continue   # manos y pies se modelan aparte (puños, botas)
        if drop and sum(L[i] in drop for i in fc) >= 2: continue
        try: b.faces.new([vs[i] for i in fc])
        except ValueError: pass
    b.normal_update(); N = [v.normal.copy() for v in vs]; sk = F.bm(b, skinm); F.skin = sk
    if BAKE: F.applymod(sk, 'SUBSURF', levels=1)
    hgt = R['h'] / 1.8; M['eyez'] = (M['r-eye'].z + M['l-eye'].z) / 2
    for sd in 'rl':   # ojos: globo y iris mirando al frente
        e = M[sd + '-eye']; F.sphere(e, (0.0118 * hgt,) * 3, mat('Ojo', (225, 220, 210), 0, 0.15), 12, 8)
        F.sphere(e + Vector((0, -0.0098 * hgt, 0)), (0.0062 * hgt, 0.0028 * hgt, 0.0062 * hgt), mat('Iris', IRIS.get(race, (70, 52, 36)), 0, 0.1), 10, 6)
    F.P, F.Fc, F.L, F.N = P, Fc, L, N
    J = {'eyez': M['eyez'], 0: M['pelvis'], 3: M['neck'], 4: M['r-shoulder'], 5: M['r-elbow'], 6: M['r-hand'], 7: M['l-shoulder'], 8: M['l-elbow'], 9: M['l-hand'],
         10: M['r-upper-leg'], 11: M['r-knee'], 12: M['r-ankle'], 13: M['l-upper-leg'], 14: M['l-knee'], 15: M['l-ankle']}
    J[1] = J[0].lerp(J[3], 0.35); J[2] = J[0].lerp(J[3], 0.72); F.glove = skinm
    for sd, ki, ke in (('r', 6, 5), ('l', 9, 8)):   # punto de agarre: el puño, un poco más allá de la muñeca
        d = (J[ki] - J[ke]).normalized(); J['d' + sd] = d; J['w' + sd] = J[ki].copy(); J['g' + sd] = J[ki] + d * 0.075; J[ki] = J['g' + sd]
    hc = (M['head'] + M['head-2']) / 2; J['head'] = hc + Vector((0, -0.01, 0)); J['hr'] = (M['head-2'] - M['head']).length * 0.62
    tv = [P[i] for i in range(len(P)) if L[i] == 'torso' and abs(P[i].z - J[2].z) < 0.05 and abs(P[i].x - J[2].x) < 0.05]; J['cy'] = min(p.y for p in tv) if tv else J[2].y - 0.12
    for sd, sg in (('r', -1), ('l', 1)):
        fv = [P[i] for i in range(len(P)) if L[i] == 'foot' and P[i].x * sg > 0]
        J['foot' + sd] = (min(p.x for p in fv), max(p.x for p in fv), min(p.y for p in fv), max(p.y for p in fv)); J['fz' + sd] = min(p.z for p in fv) if MOUNT else 0.07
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
    J['spear'] = (shaft, tip)
    if UNIT in ('arq', 'amo', 'bal', 'cle'): return   # esas tropas llevan arco, ballesta o báculo (arma())
    if UNIT == 'gua': kind, L = 'hacha', L * 1.05
    if UNIT == 'exp': L *= 0.72
    if UNIT in ('cab', 'cpe'): L *= 1.25
    h = J[6]; b = Vector((h.x, h.y, 0.08 if not MOUNT else h.z - 0.75)); top = Vector((h.x, h.y - 0.02, 0.08 + L * J['h'])); J['top'] = top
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
    elif kind == 'tridente':   # tritón: tres púas con barbas y travesaño curvo
        F.cyl(top + Vector((-0.11, 0, 0.02)), top + Vector((0.11, 0, 0.02)), 0.016, 0.016, tip, 8)
        for x in (-0.1, 0, 0.1):
            p0 = top + Vector((x, 0, 0.02)); p1 = p0 + Vector((x * 0.15, 0, 0.3 if x == 0 else 0.24))
            F.cyl(p0 + Vector((0, 0, -0.04 if x else 0)), p1, 0.014, 0.003, tip, 6)
            F.cyl(p1 + Vector((0, 0, -0.07)), p1 + Vector((0.035 if x >= 0 else -0.035, 0, -0.11)), 0.008, 0.002, tip, 5)   # barba
        F.cyl(top + Vector((0, 0, -0.05)), top + Vector((0, 0, 0.04)), 0.026, 0.022, tip, 8)
    elif kind == 'baculo':   # Myrr: báculo con llama violeta
        llama = mat('LlamaMyrr', (150, 70, 230), 0, 0.3, emit=(170, 80, 255))
        F.sphere(top + Vector((0, 0, 0.06)), (0.05, 0.05, 0.06), tip, 10, 7)
        for k in range(5):
            a = k * 1.26; F.cyl(top + Vector((0, 0, 0.08)), top + Vector((math.cos(a) * 0.07, math.sin(a) * 0.07, 0.3 + 0.05 * (k % 2))), 0.04, 0.003, llama, 8)

def shield(F, J, kind, face, rim, back, size=1.0):
    """kind: cometa (heater), redondo; la cara mira a -Y; textura por UV plana"""
    J['shield'] = (face, rim, back)
    if UNIT in ('arq', 'amo', 'bal', 'gua', 'cle'): return
    if UNIT == 'exp': size *= 0.7; kind = 'redondo'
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

def pauldrons(F, J, m, s=1.0, riv=None):
    """hombreras de lamas superpuestas (armadura.py)"""
    riv = riv or mat('Remache', (70, 66, 60), 0.6, 0.55)
    for sd in 'rl': AR.pauldron(F, J, sd, m, s, riv)

def belt(F, J, m, buckle, grow=0.0):
    z = J[0].z + 0.13; c = J[0]; r = 0.165 * J['w'] + grow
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
    if kind in ('yelmo', 'cresta'):   # almete con visera (armadura.py), penacho del color del reino
        AR.armet(F, J, m, mat('Ranura', (10, 10, 12), 0, 0.9), extra, None, mat('Remache', (70, 66, 60), 0.6, 0.55)); return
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
def peana(F, sy=1.0, cy=0.0):
    F.cyl((0, cy, 0), (0, cy, 0.055), 0.4, 0.38, mat('Peana', (255, 255, 255), 0, 0.9, TX + 'peana.jpg'), 24, sy=sy, smooth=False)
    F.cyl((0, cy, 0.055), (0, cy, 0.07), 0.355, 0.35, mat('Tierra', (255, 255, 255), 0, 1, TX + 'tierra.jpg'), 24, sy=sy, smooth=False)
def esc(n): return mat('Escudo_' + n, (255, 255, 255), 0.1, 0.55, ESC + n + '.jpg')

def emblema(n):
    """emblema recortado (sólo la figura, sin el fondo): textura PNG con transparencia, modo recorte"""
    m = mat('Emblema_' + n, (255, 255, 255), 0.15, 0.5, ESC + 'emblema_' + n + '.png'); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tx = [x for x in nt.nodes if x.type == 'TEX_IMAGE'][0]; rd = nt.nodes.new('ShaderNodeMath'); rd.operation = 'ROUND'   # Round = alphaMode MASK en glTF
    nt.links.new(tx.outputs['Alpha'], rd.inputs[0]); nt.links.new(rd.outputs[0], b.inputs['Alpha'])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    return m
def decal(F, c, w, h, m):
    """emblema pintado (cara hacia -Y) con su propia UV"""
    b = bmesh.new(); uvl = b.loops.layers.uv.new('UVMap'); vs = [b.verts.new((c.x + x * w / 2, c.y, c.z + z * h / 2)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = b.faces.new(vs); f.normal_update()   # normal hacia -Y (al frente)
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

def shoe(F, J, m, metal=None, cana=True):
    """bota: suela, empeine redondeado con puntera, caña hasta media pierna; con metal, escarpe de láminas encima"""
    suela = mat('Suela', (52, 40, 30), 0, 0.85, TX + 'cuero.jpg')
    for sd, ka in (('r', 12), ('l', 15)):
        x0, x1, y0, y1 = J['foot' + sd]; A = J[ka]; z0 = J.get('fz' + sd, 0.07); cx = (x0 + x1) / 2; w = (x1 - x0) + 0.025; L = (y1 - y0) + 0.03; cy = (y0 + y1) / 2 - 0.004
        F.box(Vector((cx, cy, z0 + 0.012)), (w * 1.04, L * 1.03, 0.024), suela, bev=0.6, smooth=True)                       # suela
        F.box(Vector((cx, cy + 0.01, z0 + 0.05)), (w, L * 0.94, 0.075), m, bev=0.95, smooth=True)                        # empeine
        F.sphere(Vector((cx, y0 + 0.02, z0 + 0.045)), (w * 0.5, 0.05, 0.04), metal or m, 12, 8)                           # puntera
        if cana:
            F.cyl(Vector((A.x, A.y + 0.01, z0 + 0.02)), Vector((A.x, A.y + 0.005, A.z + 0.2)), w * 0.55, w * 0.6, m, 14, sy=1.05)   # caña
            F.cyl(Vector((A.x, A.y + 0.005, A.z + 0.17)), Vector((A.x, A.y + 0.004, A.z + 0.21)), w * 0.64, w * 0.66, m, 14, sy=1.05)  # vuelta
        else: F.cyl(Vector((A.x, A.y + 0.01, z0 + 0.02)), Vector((A.x, A.y + 0.005, A.z + 0.06)), w * 0.55, w * 0.55, m, 14, sy=1.05)
        if metal:
            for k in range(4):   # escarpe: láminas superpuestas de la puntera al tobillo
                yy = y0 + 0.03 + k * (L * 0.2); F.box(Vector((cx, yy, z0 + 0.075 + k * 0.012)), (w * 1.06, L * 0.24, 0.05), metal, M=Rx(-18), bev=0.9, smooth=True)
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


# ---------- tropas: arma propia de cada tropa, caballo y tropas de tela (clérigos) ----------
import montura
REINO = {   # raza, color del reino, pelaje del caballo
    'aldric': ('humano', (40, 76, 160), (120, 84, 52)), 'varn': ('humano', (110, 24, 24), (70, 48, 34)), 'thalyr': ('humano', (70, 92, 52), (150, 110, 70)),
    'eldwen': ('elfo', (60, 92, 64), (225, 222, 214)), 'durnhal': ('enano', (60, 80, 48), (130, 100, 70)), 'khardun': ('enano', (140, 90, 40), (90, 70, 52)),
    'myrr': ('humano', (52, 38, 70), (34, 30, 34)), 'saltmar': ('humano', (30, 56, 110), (160, 156, 150)), 'umbral': ('muerto', (34, 84, 86), (28, 26, 26)),
    'troll': ('troll', (112, 86, 56), (70, 60, 48)), 'gigante': ('gigante', (70, 84, 100), (200, 204, 210)), 'hada': ('hada', (120, 168, 92), (236, 232, 240)),
    'triton': ('triton', (176, 64, 58), (70, 120, 130)), 'centauro': ('centauro', (120, 80, 48), (150, 92, 54))}

def bow(F, J, m, string):
    """arco largo en la mano izquierda: dos palas curvas y la cuerda"""
    G = J['gl']; up = Vector((0, 0, 1)); fw = Vector((0, -1, 0)); H = 0.75 * J['h']
    pts = [G + up * (H * t) + fw * (0.12 * (1 - t * t) * J['h']) for t in [k / 8 - 1 for k in range(17)]]
    for k in range(16): F.cyl(pts[k], pts[k + 1], 0.013 - 0.006 * abs(k - 8) / 8, 0.013 - 0.006 * abs(k + 1 - 8) / 8, m, 7)
    F.cyl(pts[0], pts[-1], 0.002, 0.002, string, 4); F.cyl(G + up * 0.05, G - up * 0.05, 0.018, 0.018, mat('Cuero', (255, 255, 255), 0, 0.7, TX + 'cuero.jpg'), 8)

def quiver(F, J, m, fletch):
    """aljaba a la espalda con flechas"""
    b = J[2] + Vector((-0.08 * J['w'], 0.16 * J['w'], -0.12)); t = b + Vector((0.14, 0.04, 0.46)) * J['h']
    F.cyl(b, t, 0.045, 0.05, m, 12)
    for k in range(6):
        a = k * 1.05; o = Vector((math.cos(a) * 0.022, math.sin(a) * 0.022, 0)); tip = t + (t - b).normalized() * 0.1 + o
        F.cyl(t + o, tip, 0.004, 0.004, mat('Madera', (255, 255, 255), 0, 0.75, TX + 'madera.jpg'), 4); F.box(tip, (0.004, 0.03, 0.05), fletch, bev=0)

def crossbow(F, J, wood, metal, string):
    """ballesta en la mano derecha, apoyada vertical: cureña, arco de acero, cuerda y estribo"""
    G = J['gr']; F.cyl(G - Vector((0, 0, 0.18)), G + Vector((0, -0.02, 0.5)), 0.022, 0.018, wood, 8)
    top = G + Vector((0, -0.02, 0.42)); w = 0.3 * J['h']
    l = top + Vector((-w, 0.06, -0.04)); r = top + Vector((w, 0.06, -0.04))
    F.cyl(l, top, 0.012, 0.016, metal, 7); F.cyl(top, r, 0.016, 0.012, metal, 7); F.cyl(l, r + Vector((0, 0, 0)), 0.002, 0.002, string, 4)
    F.cyl(top + Vector((-0.03, 0, 0.04)), top + Vector((0.03, 0, 0.04)), 0.02, 0.02, metal, 8)   # estribo
    F.box(J[0] + Vector((0.14 * J['w'], -0.06, 0.02)), (0.05, 0.04, 0.16), mat('Cuero', (255, 255, 255), 0, 0.7, TX + 'cuero.jpg'), bev=0.6, smooth=True)   # carcaj de virotes

def staff(F, J, wood, metal, glow):
    """báculo de clérigo: vara con sol de metal y luz"""
    h = J[6]; b = Vector((h.x, h.y, 0.08 if not MOUNT else h.z - 0.6)); top = Vector((h.x, h.y - 0.02, b.z + 2.0 * J['h']))
    F.cyl(b, top, 0.02, 0.016, wood, 8); F.sphere(top + Vector((0, 0, 0.07)), (0.045, 0.045, 0.045), glow, 10, 8)
    for k in range(8):
        a = k * math.pi / 4; F.cyl(top + Vector((math.cos(a) * 0.06, 0, 0.07 + math.sin(a) * 0.06)), top + Vector((math.cos(a) * 0.13, 0, 0.07 + math.sin(a) * 0.13)), 0.01, 0.002, metal, 5)

def arma(F, J, f):
    """lo que cambia de cada tropa sobre el vestido del reino"""
    color = REINO[f][1]; shaft, tip = J.get('spear', (mat('Madera', (255, 255, 255), 0, 0.75, TX + 'madera.jpg'), acero()))
    if UNIT in ('arq', 'amo'):
        bow(F, J, mat('MaderaArco', (150, 110, 70), 0, 0.6, TX + 'madera.jpg'), mat('Cuerda', (220, 210, 190), 0, 0.8)); quiver(F, J, mat('Cuero', (255, 255, 255), 0, 0.7, TX + 'cuero.jpg'), cloth('Pluma' + f, color))
    elif UNIT == 'bal': crossbow(F, J, mat('Madera', (255, 255, 255), 0, 0.75, TX + 'madera.jpg'), tip, mat('Cuerda', (220, 210, 190), 0, 0.8))
    elif UNIT == 'cle': staff(F, J, shaft, oro, mat('LuzClerigo', (255, 220, 150), 0, 0.3, emit=(255, 200, 120)))
    elif UNIT == 'gua': cape(F, J, cloth('CapaGuardia', (150, 120, 40)), 1.0, 1.15)   # Guardia del Pacto: capa dorada
    if MOUNT:
        race, col, coat = REINO[f]; s_ = HS[race]
        cov = cloth('Gualdrapa' + f, col) if UNIT == 'cpe' else None
        montura.horse(F, J[0].x, J[0].y + 0.04, s_, mat('Pelaje' + f, coat, 0, 0.7, TX + 'cuero.jpg'), mat('Crin' + f, tuple(int(c * 0.5) for c in coat), 0, 0.85, TX + 'pelo.jpg'),
                      mat('Casco', (46, 36, 30), 0, 0.6), mat('Cuero', (255, 255, 255), 0, 0.7, TX + 'cuero.jpg'), cloth('Manta' + f, col), mat('Bocado', (60, 60, 64), 0.7, 0.5),
                      barding=cov, chanfron=tip if UNIT == 'cpe' else None, hands=[J['gl']])

def robe_build(F, f):
    """clérigo o explorador de los reinos de tela: túnica larga o ropa de cuero, capucha del color del reino"""
    race, col, _ = REINO[f]; pe = mat('PielElfo', (228, 196, 168), 0, 0.55) if race == 'elfo' else mat('HuesoOsc', (170, 162, 138), 0, 0.7) if race == 'muerto' else mat('Piel', (214, 168, 136), 0, 0.55)
    J = body(F, race, pe); TOR, ARM, LEG = ('torso',), ('upper', 'fore'), ('thigh', 'shin')
    if UNIT == 'cle':
        R2 = cloth('Habito' + f, col); layer(F, TOR + ARM + LEG + ('neck',), 0.016, R2); skirt(F, J, R2, 1.05, 1.3, 0.2, oro)
        layer(F, TOR, 0.03, cloth('Estola' + f, (225, 215, 190)), keep=lambda p: abs(p.x - J[0].x) < 0.05 and p.y < J[0].y, thick=0.004)   # estola
        belt(F, J, mat('Soga', (170, 146, 100), 0, 0.9, TX + 'cuero.jpg'), oro); helm(F, J, 'capucha', cloth('Capucha' + f, col)); cape(F, J, cloth('Capa' + f, col), 1.0)
        shoe(F, J, cuero)
    else:
        layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, cloth('Tunica' + f, col)); layer(F, TOR, 0.028, mat('CueroExp', (150, 115, 80), 0, 0.7, TX + 'cuero.jpg'), zmin=J[1].z - 0.05, thick=0.01)
        AR.bracers(F, J, cuero); shoe(F, J, cuero); layer(F, ('shin',), 0.01, cloth('Calza' + f, (60, 52, 44)), zmin=J[12].z + 0.2)
        skirt(F, J, cloth('Tunica' + f, col), 0.32, 1.3, 0.19, cuero); belt(F, J, cuero, oro); helm(F, J, 'capucha', cloth('Capucha' + f, col)); cape(F, J, cloth('Capa' + f, col), 0.6)
        spear(F, J, madera, acero()); shield(F, J, 'redondo', esc(f), cuero, madera)
    if race == 'elfo': head(F, J, pe, 'elfo')
    if race == 'enano': beard(F, J, mat('BarbaCastana', (92, 60, 38), 0, 0.85, TX + 'pelo.jpg'), 1, 0.9, oro, bc=(60, 38, 24))
    return J

def build(f, u='lan'):
    global UNIT, MOUNT
    UNIT = u; MOUNT = u in ('cab', 'amo', 'cpe') and f != 'centauro'
    F = Fig(f + '_' + u); peana(F, *((2.3, 0.42) if f == 'centauro' else (2.3, 0.02) if MOUNT else (1.0, 0.0))); piel = mat('Piel', (214, 168, 136), 0, 0.55)
    ARM = ('upper', 'fore'); LEG = ('thigh', 'shin'); TOR = ('torso',)
    def plate(m, legs=True, arms=True, hands=True, feet=True, faulds=0, s=1.0):
        """arnés de placas con forma (armadura.py): peto, gola, hombreras, brazales y codales, quijotes, rodilleras, grebas"""
        if hands: F.glove = m
        F.low.append(F.skin); AR.plate_suit(F, J, m, mat('Remache', (70, 66, 60), 0.6, 0.55), legs=legs, arms=arms, s=s, faulds=faulds)
        if feet: shoe(F, J, cuero, m, cana=not legs)
    def mail(m, low=False):
        o = layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, m)
        if low and o: F.low.append(o)
    def boots(m, J): shoe(F, J, m)
    if u in ('cle', 'exp') and REINO[f][0] in ('humano', 'elfo', 'enano', 'muerto'):
        J = robe_build(F, f); arma(F, J, f); fists(F, J); return F.done()
    if f == 'aldric':
        J = body(F, 'humano', piel); A = acero('AceroAldric', (215, 222, 238)); R_ = mat('Remache', (70, 66, 60), 0.6, 0.55); mail(oscuro('MallaA'), True); shoe(F, J, cuero, A, cana=False)
        F.low.append(layer(F, LEG, 0.008, cloth('CalzasAldric', (40, 44, 58)))); F.low.append(F.skin); F.glove = A
        AR.plate_suit(F, J, A, R_, faulds=0)
        TA = cloth('TabardoAldric', (40, 76, 160)); layer(F, TOR, 0.062, TA, zmin=J[0].z + 0.08, zmax=J[2].z + 0.07, keep=lambda p: p.y < J[0].y + 0.02, thick=0.006)
        skirt(F, J, TA, 0.3, 1.3, 0.22, oro); decal(F, Vector((J[2].x, J['cy'] - 0.088, J[2].z - 0.07)), 0.15, 0.19, emblema('aldric')); belt(F, J, cuero, oro, 0.04)
        AR.armet(F, J, A, mat('Ranura', (10, 10, 12), 0, 0.9), cloth('PenachoAzul', (40, 76, 160)), cloth('Penacho', (230, 190, 60)), R_); spear(F, J, madera, A); shield(F, J, 'cometa', esc('aldric'), oro, madera)
        if 'top' in J: tp = J['top']; F.sheet([[(tp.x, tp.y, tp.z - 0.06 - z), (tp.x - 0.18, tp.y + 0.03, tp.z - 0.08 - z * 0.7), (tp.x - 0.4, tp.y, tp.z - 0.1 - z * 0.4)] for z in (0, 0.12, 0.24)], cloth('Banderin', (40, 76, 160)), 0.006)
    elif f == 'varn':
        J = body(F, 'humano', piel); A = acero('AceroVarn', (205, 175, 175)); mail(oscuro('MallaV'), True); F.low.append(layer(F, LEG, 0.008, cloth('CalzasVarn', (52, 30, 28)))); plate(A)
        skirt(F, J, cloth('FaldaVarn', (110, 24, 24)), 0.34, 1.3, 0.22, oro); belt(F, J, cuero, oro, 0.035)
        helm(F, J, 'cresta', A, cloth('Crin', (150, 20, 20))); spear(F, J, madera, A); shield(F, J, 'cometa', esc('varn'), oscuro(), madera, 1.05)
        cape(F, J, cloth('CapaVarn', (95, 18, 18)), 0.85)
    elif f == 'thalyr':
        J = body(F, 'humano', piel); T2 = cloth('TunicaThalyr', (70, 92, 52)); layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, T2)
        layer(F, TOR, 0.03, mat('CueroVerde', (175, 195, 130), 0, 0.7, TX + 'cuero.jpg'), zmin=J[1].z - 0.05, thick=0.01)
        AR.bracers(F, J, cuero); layer(F, ('hand',), 0.008, cuero, thick=0.004); boots(cuero, J); layer(F, ('shin', 'thigh'), 0.01, T2, zmin=J[12].z + 0.2)
        skirt(F, J, cloth('FaldaThalyr', (64, 86, 46)), 0.5, 1.35, 0.2, cuero); lacing(F, J, cuero, J['cy'] - 0.042); pauldrons(F, J, cuero, 0.8); belt(F, J, cuero, oro)
        helm(F, J, 'capucha', cloth('CapuchaThalyr', (78, 104, 56))); spear(F, J, madera, acero()); shield(F, J, 'cometa', esc('thalyr'), oro, madera)
        cape(F, J, cloth('CapaThalyr', (72, 98, 50)), 0.75)
    elif f == 'eldwen':
        pe = mat('PielElfo', (228, 196, 168), 0, 0.55); J = body(F, 'elfo', pe); T2 = cloth('TunicaEldwen', (64, 84, 50))
        layer(F, TOR + ARM + ('thigh', 'neck'), 0.012, T2); layer(F, TOR, 0.028, mat('CueroElfo', (215, 185, 130), 0, 0.7, TX + 'cuero.jpg'), zmin=J[1].z - 0.05, thick=0.01)
        AR.bracers(F, J, cuero); boots(cuero, J); layer(F, ('shin',), 0.01, T2, zmin=J[12].z + 0.2)
        skirt(F, J, cloth('FaldaEldwen', (70, 96, 58)), 0.55, 1.45, 0.17, oro); lacing(F, J, oro, J['cy'] - 0.04); belt(F, J, cuero, oro); head(F, J, pe, 'elfo')
        helm(F, J, 'capucha', cloth('CapuchaEldwen', (60, 92, 64))); spear(F, J, madera, acero('AceroElfo', (200, 210, 200)), 2.35)
        shield(F, J, 'redondo', esc('eldwen'), oro, madera, 0.85); cape(F, J, cloth('CapaEldwen', (58, 96, 70)), 0.95, 1.1)
    elif f == 'durnhal':
        J = body(F, 'enano', piel); A = mat('BronceVerde', (170, 180, 140), 0.5, 0.6, TX + 'oro.jpg'); T2 = cloth('TunicaDurnhal', (60, 80, 48))
        layer(F, TOR + ARM + LEG + ('neck',), 0.014, T2); layer(F, TOR, 0.035, mat('CueroDurnhal', (170, 180, 110), 0, 0.7, TX + 'cuero.jpg'), thick=0.012)
        AR.bracers(F, J, A); layer(F, ('hand',), 0.01, cuero, thick=0.004); boots(cuero, J)
        skirt(F, J, T2, 0.32, 1.2, 0.24, oro); pauldrons(F, J, A, 1.2); belt(F, J, cuero, oro)
        beard(F, J, mat('BarbaRubia', (196, 150, 84), 0, 0.85, TX + 'pelo.jpg'), 1, 0.85, oro, bc=(140, 100, 52)); helm(F, J, 'enano', A, oro)
        spear(F, J, madera, acero(), 1.9); shield(F, J, 'cometa', esc('durnhal'), oro, madera, 0.95)
    elif f == 'khardun':
        J = body(F, 'enano', piel); A = mat('Bronce', (255, 255, 255), 0.75, 0.45, TX + 'oro.jpg'); mail(mat('CotaKhardun', (230, 190, 140), 0.45, 0.68, TX + 'acero_oscuro.jpg'), True)
        plate(A, legs=False, feet=False, s=1.25); boots(cuero, J); layer(F, ('shin', 'thigh'), 0.014, cloth('TunicaKhardun', (140, 90, 40)), zmin=J[12].z + 0.2)
        skirt(F, J, mat('CotaKhardun', (230, 190, 140), 0.45, 0.68, TX + 'acero_oscuro.jpg'), 0.3, 1.15, 0.24); belt(F, J, cuero, oro, 0.03)
        beard(F, J, mat('BarbaCastana', (92, 60, 38), 0, 0.85, TX + 'pelo.jpg'), 3, 1.15, oro, forks=2, bc=(60, 38, 24)); helm(F, J, 'enano', A, oro)
        spear(F, J, madera, acero(), 2.0); shield(F, J, 'redondo', esc('khardun'), A, madera, 1.25)
    elif f == 'myrr':
        J = body(F, 'humano', piel); A = oscuro('AceroMyrr', (150, 135, 175)); R2 = cloth('TunicaMyrr', (52, 38, 70))
        layer(F, TOR + ARM + LEG + ('neck',), 0.014, R2); layer(F, TOR, 0.034, A, zmin=J[1].z, thick=0.01); AR.bracers(F, J, A); layer(F, ('hand',), 0.008, oscuro(), thick=0.004); boots(oscuro(), J)
        skirt(F, J, R2, 0.85, 1.25, 0.2, oro); pauldrons(F, J, A, 0.9); belt(F, J, cuero, oro)
        helm(F, J, 'capucha', cloth('CapuchaMyrr', (58, 40, 82)), mat('Sombra', (6, 4, 10), 0, 1))
        spear(F, J, oscuro(), A, 1.6, 'baculo'); shield(F, J, 'redondo', esc('myrr'), A, madera, 0.85); cape(F, J, cloth('CapaMyrr', (48, 32, 70)), 0.95)
    elif f == 'saltmar':
        J = body(F, 'humano', piel); A = acero('AceroSaltmar', (150, 170, 205)); mail(oscuro('MallaS'), True); F.low.append(layer(F, LEG, 0.008, cloth('CalzasSaltmar', (30, 40, 60)))); plate(A, faulds=3, s=1.15)
        belt(F, J, cuero, oro, 0.05)
        helm(F, J, 'grande', A); F.sphere(J['head'] + Vector((0, 0.05, J['hr'] * 1.3)), (0.03, 0.08, 0.04), cloth('PenachoS', (40, 70, 150)), 8, 6)
        spear(F, J, madera, acero(), 2.0, 'hacha'); cape(F, J, cloth('CapaSaltmar', (30, 56, 110)), 0.95, 1.15)
    elif f == 'umbral':
        H = mat('Hueso', (205, 200, 180), 0, 0.6); J = body(F, 'muerto', mat('HuesoOsc', (170, 162, 138), 0, 0.7))
        for k in range(5): F.cyl(J[2] + Vector((-0.13, -0.11, 0.06 - k * 0.06)), J[2] + Vector((0.13, -0.11, 0.06 - k * 0.06)), 0.012, 0.012, H, 6)
        layer(F, ('fore', 'shin'), 0.012, H); shoe(F, J, cloth('Vendas', (120, 110, 90))); pauldrons(F, J, H, 1.0); skirt(F, J, cloth('HarapoUmbral', (40, 70, 72)), 0.5, 1.5, 0.18); helm(F, J, 'calavera', H)
        spear(F, J, oscuro(), oscuro(), 2.2, 'puas'); shield(F, J, 'redondo', esc('umbral'), H, madera, 0.85); cape(F, J, cloth('CapaUmbral', (34, 84, 86)), 0.9, 1.1)
    elif f == 'troll':   # Trolls de la Ciénaga: piel verde, colmillos, taparrabos, garrote al cinto, escudo de tablones con soga
        pt = mat('PielTroll', (98, 118, 64), 0, 0.62); J = body(F, 'troll', pt, feet=True); c, r = J['head'], J['hr']
        hueso = mat('HuesoTroll', (214, 204, 176), 0, 0.55); cuT = mat('CueroTroll', (150, 110, 70), 0, 0.75, TX + 'cuero.jpg')
        layer(F, ('fore',), 0.016, cuT, zmin=J[5].z - 0.3); layer(F, ('hand',), 0.01, cuT, thick=0.004); skirt(F, J, cloth('TaparrabosTroll', (112, 86, 56)), 0.36, 1.15, None)
        layer(F, TOR, 0.012, cuT, keep=lambda p: abs((p.x - J[0].x) + (p.z - J[2].z) * 0.75) < 0.05, thick=0.008)   # correa cruzada
        belt(F, J, cuT, hueso); sk = Vector((J[0].x + 0.02, J['cy'] - 0.02, J[0].z + 0.1))   # calavera en el cinto
        F.sphere(sk, (0.05, 0.045, 0.055), hueso, 12, 8); [F.sphere(sk + Vector((sx * 0.02, -0.04, 0.008)), (0.012, 0.008, 0.012), mat('Ranura', (10, 10, 12), 0, 0.9), 6, 4) for sx in (-1, 1)]
        g0 = Vector((J[0].x - 0.3 * J['w'], J[0].y - 0.06, J[0].z + 0.05)); g1 = g0 + Vector((-0.05, -0.08, -0.46))   # garrote
        F.cyl(g0, g1, 0.022, 0.06, madera, 10); F.sphere(g1, (0.06, 0.06, 0.05), madera, 10, 6); [F.cyl(g0.lerp(g1, t), g0.lerp(g1, t) + Vector((math.cos(k * 2.1) * 0.08, math.sin(k * 2.1) * 0.08, 0)), 0.012, 0.002, hueso, 5) for k, t in enumerate((0.6, 0.72, 0.84, 0.95))]
        fy, ch = J['fy'], J['chin']
        for sx in (-1, 1):
            F.cyl(c + Vector((sx * r * 0.85, 0.01, r * 0.05)), c + Vector((sx * r * 1.65, 0.1, r * 0.45)), r * 0.2, 0.004, pt, 8)            # orejas largas
            F.cyl(Vector((c.x + sx * r * 0.22, fy + r * 0.18, ch + r * 0.12)), Vector((c.x + sx * r * 0.3, fy + r * 0.05, ch + r * 0.5)), r * 0.07, 0.002, hueso, 6)   # colmillos
        hv = [F.P[i] for i in range(len(F.P)) if F.L[i] == 'head']; nose = min(hv, key=lambda p: p.y)
        F.sphere(nose + Vector((0, 0.005, -r * 0.08)), (r * 0.17, r * 0.15, r * 0.2), pt, 10, 8)                                             # narizota
        F.sphere(Vector((c.x, nose.y + r * 0.2, nose.z + r * 0.62)), (r * 0.6, r * 0.12, r * 0.08), pt, 12, 6)                          # ceño
        layer(F, ('head',), 0.014, mat('MelenaTroll', (46, 40, 30), 0, 0.85, TX + 'pelo.jpg'), zmin=c.z - r * 0.1, keep=lambda p: p.y > c.y - r * 0.1 or p.z > c.z + r * 0.5, thick=0.01)
        spear(F, J, madera, oscuro('HierroTroll', (150, 140, 130)), 2.35); shield(F, J, 'redondo', esc('troll'), mat('Soga', (170, 146, 100), 0, 0.9, TX + 'cuero.jpg'), madera, 1.15)
    elif f == 'gigante':   # Gigantes de Escarcha: piel azulada, barba blanca, cuello de piel, escamas de acero oscuro
        J = body(F, 'gigante', mat('PielGigante', (150, 172, 200), 0, 0.55)); A = oscuro('AceroGigante', (150, 160, 175))
        fur = mat('PielBlanca', (226, 226, 220), 0, 0.95, TX + 'pelo.jpg'); T2 = cloth('TunicaGigante', (70, 84, 100))
        layer(F, TOR + ARM + LEG + ('neck',), 0.014, T2); mail(oscuro('MallaG', (170, 176, 186))); layer(F, TOR, 0.034, A, zmin=J[1].z - 0.05, thick=0.012)
        AR.bracers(F, J, A); layer(F, ('hand',), 0.01, cuero, thick=0.004); shoe(F, J, cuero)
        for sd, ka in (('r', 12), ('l', 15)):   # vuelta de piel en las botas
            K = J[ka]; F.cyl(K + Vector((0, 0.005, 0.12)), K + Vector((0, 0.005, 0.22)), 0.1 * J['w'], 0.1 * J['w'], fur, 14)
        skirt(F, J, T2, 0.4, 1.2, None, oro); pauldrons(F, J, A, 1.25, oro); belt(F, J, cuero, oro, 0.03)
        for k in range(16):   # cuello de piel
            a = 2 * math.pi * k / 16; F.sphere(J[3] + Vector((math.cos(a) * 0.14 * J['w'], math.sin(a) * 0.12 * J['w'], -0.07 + 0.02 * (k % 2))), (0.07, 0.06, 0.055), fur, 8, 6)
        c, r = J['head'], J['hr']; layer(F, ('head',), 0.012, fur, zmin=c.z - r * 0.05, keep=lambda p: p.y > c.y - r * 0.1 or p.z > c.z + r * 0.5, thick=0.01)
        beard(F, J, mat('BarbaBlanca', (232, 234, 236), 0, 0.85, TX + 'pelo.jpg'), 0, 1.25, None)
        spear(F, J, madera, acero('AceroHielo', (205, 218, 232)), 2.0); shield(F, J, 'redondo', esc('gigante'), A, madera, 1.2)
    elif f == 'hada':   # Hadas: armadura de plata, falda de hojas, alas de libélula, cabello plateado
        pe = mat('PielHada', (240, 218, 204), 0, 0.5); J = body(F, 'hada', pe); A = acero('PlataHada', (222, 226, 232)); c, r = J['head'], J['hr']
        layer(F, TOR + ARM + ('neck',), 0.012, cloth('MallaHada', (170, 196, 150))); layer(F, TOR, 0.028, A, zmin=J[1].z - 0.02, thick=0.01)
        AR.bracers(F, J, A); AR.greaves(F, J, A); layer(F, ('thigh',), 0.012, cloth('CalzaHada', (150, 180, 120))); layer(F, ('hand',), 0.008, A, thick=0.004); shoe(F, J, cuero, A)
        skirt(F, J, cloth('HojaHada', (120, 168, 92)), 0.5, 1.6, None, A); skirt(F, J, cloth('HojaHada2', (156, 196, 110)), 0.3, 1.5, 0.17 * J['w'])
        pauldrons(F, J, A, 0.8); belt(F, J, cuero, A); head(F, J, pe, 'elfo')
        pelo = mat('PeloHada', (232, 226, 206), 0, 0.7, TX + 'pelo.jpg')
        layer(F, ('head',), 0.012, pelo, zmin=c.z - r * 0.4, keep=lambda p: p.y > c.y - r * 0.15 or p.z > c.z + r * 0.5, thick=0.012)
        F.sheet([[(c.x + x * r, c.y + r * 0.7 + 0.03 * k, c.z - r * 0.1 - k * 0.12) for x in (-0.8, -0.4, 0, 0.4, 0.8)] for k in range(4)], pelo, 0.02)   # melena larga
        ala = mat('AlaHada', (228, 220, 250), 0.1, 0.25, double=True); ala.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.5
        try: ala.surface_render_method = 'BLENDED'
        except Exception: ala.blend_method = 'BLEND'
        nerv = mat('NervioAla', (190, 200, 215), 0.4, 0.4)
        for sx in (-1, 1):
            for up, L0, W0, ang in ((1, 0.62, 0.17, 40), (-1, 0.42, 0.12, -28)):
                b0 = J[3] + Vector((sx * 0.05, 0.15 * J['w'], -0.12)); d = Vector((sx * math.cos(math.radians(ang)), 0.25, math.sin(math.radians(ang)))).normalized()
                nn = d.cross(Vector((0, 1, 0))).normalized()
                if nn.z < 0: nn = -nn
                pts = [b0 + d * L0 * t + nn * W0 * math.sin(math.pi * t ** 0.8) * (1 if up > 0 else 0.9) for t in [i / 12 for i in range(13)]]
                pts += [b0 + d * L0 * t - nn * W0 * 0.45 * math.sin(math.pi * t ** 0.8) for t in [i / 12 for i in range(11, 0, -1)]]
                bw = bmesh.new(); vs = [bw.verts.new(p) for p in pts]; bw.faces.new(vs); ow = F.bm(bw, ala, smooth=False); F.applymod(ow, 'SOLIDIFY', thickness=0.004, offset=0)
                F.cyl(b0, b0 + d * L0 * 0.95, 0.005, 0.002, nerv, 5); F.cyl(b0 + d * L0 * 0.3, b0 + d * L0 * 0.75 + nn * W0 * 0.5, 0.003, 0.0015, nerv, 4)
        spear(F, J, acero('AstaPlata', (200, 204, 210)), A, 2.45); shield(F, J, 'cometa', esc('hada'), A, madera, 0.95)
    elif f == 'triton':   # Tritones: piel turquesa, aletas, coraza de escamas, tridente y escudo de concha
        pt = mat('PielTriton', (64, 150, 160), 0, 0.4); J = body(F, 'triton', pt, feet=True); c, r = J['head'], J['hr']
        esc_m = mat('Escamas', (235, 225, 228), 0.45, 0.45, TX + 'escamas.jpg'); rojo = mat('CoralRojo', (176, 64, 58), 0.2, 0.6, TX + 'cuero.jpg')
        aleta = mat('Aleta', (196, 90, 96), 0, 0.5, double=True)
        layer(F, TOR, 0.03, esc_m, thick=0.012); layer(F, ('thigh',), 0.014, esc_m, zmin=J[11].z + 0.15); layer(F, ('fore',), 0.018, rojo, zmin=J[5].z - 0.25)
        layer(F, ('shin',), 0.016, rojo, zmin=J[12].z + 0.12, zmax=J[11].z - 0.04)
        skirt(F, J, rojo, 0.3, 1.25, None, oro); pauldrons(F, J, rojo, 1.0, oro); belt(F, J, rojo, oro, 0.02)
        def fan(base, d, up, L0, H0, n=5):   # aleta con radios
            pts = [base] + [base + d * L0 * (k / n) + up * H0 * (0.5 + 0.5 * math.sin(math.pi * k / n)) * (1.0 if k % 2 == 0 else 0.75) for k in range(n + 1)] + [base + d * L0]
            bw = bmesh.new(); vs = [bw.verts.new(p) for p in pts]; bw.faces.new(vs); ow = F.bm(bw, aleta, smooth=False); F.applymod(ow, 'SOLIDIFY', thickness=0.004, offset=0)
        fan(c + Vector((0, -r * 0.7, r * 0.75)), Vector((0, 1, -0.25)).normalized(), Vector((0, 0.2, 1)).normalized(), r * 2.2, r * 0.7, 7)   # cresta
        for sx in (-1, 1):
            fan(c + Vector((sx * r * 0.85, 0.0, -r * 0.05)), Vector((sx * 0.6, 0.8, 0.1)).normalized(), Vector((0, 0, 1)), r * 0.7, r * 0.5, 4)      # agallas
            e = J[5] if sx < 0 else J[8]; w = J[6] if sx < 0 else J[9]
            fan(e.lerp(w, 0.3), (e - w).normalized(), Vector((sx, 0.3, 0)).normalized(), 0.18, 0.07, 4)                                           # aleta del antebrazo
        spear(F, J, madera, oro, 2.1, 'tridente'); shield(F, J, 'redondo', esc('triton'), oro, madera, 0.95)
    elif f == 'centauro':   # Centauros: torso humano con correas y pintura de guerra sobre cuerpo de caballo
        pe = mat('PielCentauro', (204, 150, 112), 0, 0.55); J = body(F, 'centauro', pe, off=(0, -0.08, 0.26), drop=('thigh', 'shin', 'foot')); c, r = J['head'], J['hr']
        coat = mat('Pelaje', (150, 92, 54), 0, 0.7, TX + 'cuero.jpg'); casco = mat('Casco', (46, 36, 30), 0, 0.6); crin = mat('Crin', (52, 36, 26), 0, 0.85, TX + 'pelo.jpg')
        cuC = mat('CueroCentauro', (120, 80, 48), 0, 0.75, TX + 'cuero.jpg'); rojo = mat('PinturaGuerra', (170, 44, 34), 0, 0.7)
        P0 = J[0]; x0, y0, z0 = P0.x, P0.y, P0.z
        F.sphere(Vector((x0, y0 + 0.06, z0 - 0.2)), (0.25, 0.3, 0.34), coat, 16, 12)                                   # pecho del caballo (donde nace el torso)
        F.sphere(Vector((x0, y0 + 0.55, z0 - 0.3)), (0.27, 0.6, 0.29), coat, 18, 12)                                   # barril
        F.sphere(Vector((x0, y0 + 0.98, z0 - 0.24)), (0.27, 0.3, 0.3), coat, 16, 10)                                   # ancas
        for sx in (-1, 1):
            hx = x0 + sx * 0.14
            # (punto, radio): codo/antebrazo/rodilla/caña/menudillo/cuartilla en la mano; babilla/pierna/corvejón/caña en la pata
            fl = [((hx, y0 + 0.04, z0 - 0.3), 0.13), ((hx, y0 - 0.02, z0 - 0.62), 0.085), ((hx, y0 - 0.0, 0.42), 0.05), ((hx, y0 + 0.0, 0.2), 0.042), ((hx, y0 - 0.05, 0.1), 0.05)]
            hl = [((hx + sx * 0.03, y0 + 0.92, z0 - 0.26), 0.16), ((hx, y0 + 0.86, z0 - 0.5), 0.12), ((hx, y0 + 1.08, 0.46), 0.055), ((hx, y0 + 1.04, 0.2), 0.042), ((hx, y0 + 0.99, 0.1), 0.05)]
            for pts in (fl, hl):
                for k in range(len(pts) - 1):
                    (p0, r0), (p1, r1) = pts[k], pts[k + 1]; F.cyl(Vector(p0), Vector(p1), r0, r1, coat, 12)
                    F.sphere(Vector(p1), (r1 * 1.1, r1 * 1.15, r1 * 1.1), coat, 10, 6)
                p3 = Vector(pts[-1][0]); F.cyl(Vector((p3.x, p3.y - 0.01, 0.07)), Vector((p3.x, p3.y, 0.14)), 0.066, 0.052, casco, 12)   # casco
        tl = [Vector((x0, y0 + 1.24, z0 - 0.14))]; [tl.append(tl[-1] + Vector((0.01 * k, 0.06 - 0.012 * k, -0.13))) for k in range(5)]   # cola
        for k in range(5): F.cyl(tl[k], tl[k + 1], 0.06 - 0.008 * k, 0.05 - 0.008 * k, crin, 8)
        layer(F, TOR, 0.01, cuC, keep=lambda p: abs((p.x - x0) + (p.z - J[2].z) * 0.8) < 0.035, thick=0.008)          # correa cruzada
        layer(F, ('upper',), 0.004, rojo, keep=lambda p: (p.z * 30) % 1 < 0.35, thick=0.002)                           # pintura en los brazos
        layer(F, ('fore',), 0.016, cuC, zmin=J[5].z - 0.25); layer(F, TOR, 0.006, rojo, keep=lambda p: p.y < J['cy'] + 0.03 and abs(p.z - J[2].z - 0.04) < 0.018 and abs(p.x - x0) > 0.05, thick=0.003)
        layer(F, ('head',), 0.012, crin, zmin=c.z - r * 0.1, keep=lambda p: p.y > c.y - r * 0.1 or p.z > c.z + r * 0.5, thick=0.01)
        F.cyl(c + Vector((0, r * 1.0, r * 0.1)), c + Vector((0, r * 1.25, -r * 1.2)), r * 0.2, r * 0.08, crin, 8)                   # coleta
        beard(F, J, mat('BarbaCentauro', (58, 40, 28), 0, 0.85, TX + 'pelo.jpg'), 0, -1.15, None)
        F.cyl(Vector((x0 - 0.27, y0 + 0.35, z0 - 0.2)), Vector((x0 + 0.27, y0 + 0.35, z0 - 0.2)), 0.04, 0.04, cuC, 10)               # cincha
        spear(F, J, madera, acero(), 2.4); shield(F, J, 'redondo', esc('centauro'), cuC, madera, 0.95)
    arma(F, J, f); fists(F, J)
    return F.done()

FIDS = ['aldric', 'varn', 'thalyr', 'eldwen', 'durnhal', 'khardun', 'myrr', 'saltmar', 'umbral', 'troll', 'gigante', 'hada', 'triton', 'centauro']
UNITS = ['lan', 'arq', 'bal', 'cab', 'amo', 'cpe', 'gua', 'cle', 'exp']
if os.environ.get('SOLO'): FIDS = os.environ['SOLO'].split(',')
if os.environ.get('UNITS'): UNITS = os.environ['UNITS'].split(',')
DIR = os.path.dirname(os.path.abspath(OUT)) if OUT.endswith('.glb') else OUT; os.makedirs(DIR, exist_ok=True)
def export(path, sel):
    if not sel: return
    bpy.ops.object.select_all(action='DESELECT')
    for o in sel: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='AUTO', export_vertex_color='ACTIVE')
for f in FIDS:   # tropas/<reino>.glb: objetos <reino>_<tropa>
    objs = [build(f, u) for u in UNITS]
    export(os.path.join(DIR, f + '.glb'), objs)
    for o in objs: bpy.data.objects.remove(o)
    for blk in (bpy.data.meshes, bpy.data.images):
        for d in list(blk):
            if d.users == 0: blk.remove(d)
