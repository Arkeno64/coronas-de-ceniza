# Junta los modelos que hace Codex (3d/unidades/codex/<facción>_<unidad>.glb) en tropas/codex.glb, con el desgaste común:
# oclusión en rendijas, suciedad que sube desde el suelo y una leve variación por pieza (acabado.mascaras, en COLOR_0).
# El mapa carga codex.glb después de los GLB de cada facción: un objeto aldric_arq de acá reemplaza al de tropas/aldric.glb.
# Codex entrega las figuras con las manos vacías (vacíos mano_der / mano_izq) y el escudo aparte: acá se le pone el arma
# en la mano derecha, el escudo en el brazo izquierdo (o a la espalda, el pavés del ballestero) y todo queda en UNA malla.
# Salida: tropas/codex_<facción>.glb. Uso: /tmp/bv/bin/python -I codex_juntar.py
import bpy, bmesh, glob, math, os, re, sys
from mathutils import Matrix, Vector
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import acabado

def mat(nombre, rgb, rough, metal=0.0):
    m = bpy.data.materials.get(nombre) or bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*[(c / 255) ** 2.2 for c in rgb], 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return m

class Arma:   # piezas sueltas en coordenadas de Blender (Z arriba, el frente de la figura mira a -Y)
    def __init__(s): s.bm = bmesh.new(); s.mats = []
    def _m(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def _add(s, bm2, m):
        i = s._m(m); me = bpy.data.meshes.new('t'); bm2.to_mesh(me); bm2.free()
        for p in me.polygons: p.material_index = i
        s.bm.from_mesh(me); bpy.data.meshes.remove(me)
    def cil(s, a, b, r, m, n=8, r2=None):
        a, b = Vector(a), Vector(b); d = b - a; bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length)
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        bmesh.ops.transform(bm, matrix=Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4(), verts=bm.verts); s._add(bm, m)
    def caja(s, c, t, m, rz=0.0, rx=0.0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*t, 1)), verts=bm.verts); s._add(bm, m)
    def obj(s, nombre):
        me = bpy.data.meshes.new(nombre); s.bm.to_mesh(me); s.bm.free(); o = bpy.data.objects.new(nombre, me)
        for m in s.mats: me.materials.append(m)
        bpy.context.scene.collection.objects.link(o); return o

def arma(u, h, k=1.0, hi=None):   # h = centro de la palma derecha, k = alto de la figura / 1,75 m, hi = palma izquierda
    x, y, z = h; A = Arma()
    if u in ('lan', 'exp'):   # lanza (corta para el explorador)
        top = (2.35 if u == 'lan' else 1.85) * k
        A.cil((x, y, 0.03), (x, y, top), 0.016, MAD); A.cil((x, y, top - 0.02), (x, y, top + 0.05), 0.022, ACE)
        A.cil((x, y, top + 0.05), (x, y, top + 0.3), 0.04, ACE, 4, 0.002)
    elif u == 'gua':   # alabarda: hacha, pico y punta
        top = 2.25 * k; A.cil((x, y, 0.03), (x, y, top), 0.018, MAD); A.cil((x, y, top), (x, y, top + 0.32), 0.03, ACE, 4, 0.002)
        A.caja((x - 0.11, y, top - 0.06), (0.2, 0.012, 0.24), ACE); A.cil((x + 0.01, y, top - 0.06), (x + 0.16, y, top - 0.1), 0.022, ACE, 4, 0.002)
        A.cil((x, y, top - 0.22), (x, y, top - 0.18), 0.026, ORO)
    elif u == 'cle':   # báculo con el sol de Aldric
        top = 1.95 * k; A.cil((x, y, 0.03), (x, y, top), 0.017, MAD); A.cil((x, y, top - 0.04), (x, y, top + 0.02), 0.03, ORO)
        A.cil((x, y - 0.01, top + 0.14), (x, y + 0.01, top + 0.14), 0.1, ORO, 16)
        for k in range(12):
            a = k * math.pi / 6; A.cil((x + math.cos(a) * 0.1, y, top + 0.14 + math.sin(a) * 0.1), (x + math.cos(a) * 0.17, y, top + 0.14 + math.sin(a) * 0.17), 0.016, ORO, 4, 0.002)
    elif u == 'bal':   # ballesta al costado, apuntando al frente
        A.caja((x, y - 0.18, z + 0.03), (0.05, 0.62, 0.06), MAD); A.caja((x, y - 0.46, z + 0.05), (0.62, 0.035, 0.035), ACE)
        A.cil((x - 0.3, y - 0.45, z + 0.05), (x, y - 0.12, z + 0.06), 0.004, MAD, 4); A.cil((x + 0.3, y - 0.45, z + 0.05), (x, y - 0.12, z + 0.06), 0.004, MAD, 4)
        A.caja((x, y - 0.3, z + 0.075), (0.015, 0.34, 0.015), ACE)
    elif u == 'arq' and hi is not None:   # arco largo en la mano izquierda, la cuerda hacia el cuerpo
        bx, by, bz = hi; L = 0.78 * k; pts = [(bx + 0.02 + 0.1 * k * math.cos(t * math.pi / 2), by, bz + L * math.sin(t * math.pi / 2)) for t in [i / 6 - 1 for i in range(13)]]
        for a, b in zip(pts, pts[1:]): A.cil(a, b, 0.012, MAD, 6)
        A.cil(pts[0], pts[-1], 0.003, MAD, 4); A.cil((bx + 0.12 * k, by, bz - 0.05), (bx + 0.12 * k, by, bz + 0.05), 0.017, ORO, 6)
    else: return None
    return A.obj('arma')

bpy.ops.wm.read_factory_settings(use_empty=True)
MAD, ACE, ORO = mat('ArmaMadera', (110, 74, 44), 0.8), mat('ArmaAcero', (200, 205, 212), 0.35, 0.85), mat('ArmaOro', (226, 178, 70), 0.35, 0.9)
objs = []
base_n = lambda o: o.name.split('.')[0]
def juntar(raiz, piezas, mano, u, escudo):
    nom = base_n(raiz); bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(v) for o in [raiz] + piezas for v in o.bound_box]
    H = max(p.z for p in pts); k = H / 1.75; atras = max(p.y for p in pts)
    if escudo:   # escudo: en el brazo izquierdo, delante; el pavés del ballestero, a la espalda
        c = sum((escudo.matrix_world @ Vector(v) for v in escudo.bound_box), Vector()) / 8
        if u == 'bal': M = Matrix.Translation((0.0, atras + 0.1, H * 0.58)) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation(-c)
        else:
            mi = mano.get('mano_izq', Vector((0.41, -0.02, 0.94)))
            M = Matrix.Translation((mi.x + 0.02, mi.y - 0.2, mi.z + 0.09)) @ Matrix.Rotation(0.3, 4, 'Z') @ Matrix.Translation(-c)
        escudo.matrix_world = M @ escudo.matrix_world; piezas.append(escudo)
        nt = acabado.tris(escudo)
        if nt > 2500:   # el escudo de Codex trae ~15.000 triángulos: a la distancia del mapa sobran
            md = escudo.modifiers.new('dec', 'DECIMATE'); md.ratio = 2500 / nt
            for o in bpy.data.objects: o.select_set(False)
            bpy.context.view_layer.objects.active = escudo; escudo.select_set(True); bpy.ops.object.modifier_apply(modifier='dec')
    if 'mano_der' in mano:
        a = arma(u, mano['mano_der'], k, mano.get('mano_izq'))
        if a: piezas.append(a)
    ref = raiz.data.color_attributes[0] if raiz.data.color_attributes else None
    for o in piezas:   # todas con el mismo atributo de color que la figura (blanco donde no tenían): si no, el arma saldría negra
        if ref and ref.name not in o.data.color_attributes:
            ca = o.data.color_attributes.new(ref.name, ref.data_type, ref.domain); ca.data.foreach_set('color', [1.0] * (len(ca.data) * 4))
    for o in bpy.data.objects: o.select_set(False)
    for o in piezas + [raiz]: o.select_set(True)
    bpy.context.view_layer.objects.active = raiz
    if piezas: bpy.ops.object.join()
    o = raiz; o.parent = None; o.name = nom; o.data.name = nom
    me = o.data; base = None
    if me.color_attributes:   # Codex pinta los colores en COLOR_0: el desgaste se multiplica sobre ellos, no los reemplaza
        ca = me.color_attributes.active_color or me.color_attributes[0]
        if ca.domain == 'CORNER': base = [c for x in ca.data for c in x.color]
        else: base = [c for li in me.loops for c in ca.data[li.vertex_index].color]
        for x in list(me.color_attributes): me.color_attributes.remove(x)
    acabado.mascaras(o, ao_dist=0.12, rayos=14, suciedad=(0.0, 0.45), variacion={i: 0.07 for i in range(len(o.material_slots))}, fuerza=0.5)
    if base:
        ca = me.color_attributes.active_color; w = [c for x in ca.data for c in x.color]
        ca.data.foreach_set('color', [w[i] * base[i] if i % 4 != 3 else 1.0 for i in range(len(w))])
    objs.append(o); print('codex:', o.name, acabado.tris(o), 'tris')
for f in sorted(glob.glob(os.path.join(AQUI, 'codex', '*.glb'))):   # <facción>_<unidad>.glb (una figura) o <facción>.glb (varias)
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); nuevos = [o for o in bpy.data.objects if o not in antes]
    bpy.context.view_layer.update()
    raices = [o for o in nuevos if o.parent is None and o.type == 'MESH' and re.fullmatch(r'[a-z]+_[a-z]{3}', base_n(o))]
    sueltos = {base_n(o): o for o in nuevos if o.parent is None and o.type == 'MESH'}
    for raiz in raices:
        nom = base_n(raiz); u = nom.split('_')[1]; desc = list(raiz.children_recursive)
        mano = {base_n(o): o.matrix_world.translation.copy() for o in desc if o.type == 'EMPTY'}
        esc = sueltos.get(nom + '_escudo') or (sueltos.get('escudo') if len(raices) == 1 else None)
        juntar(raiz, [o for o in desc if o.type == 'MESH'], mano, u, esc)
    for o in list(bpy.data.objects):   # vacíos y piezas que quedaron sueltas
        if o not in objs: bpy.data.objects.remove(o)
for o in list(bpy.data.objects):
    if o not in objs: bpy.data.objects.remove(o)
for fac in sorted({o.name.split('_')[0] for o in objs}):   # un archivo por facción: el mapa carga solo las que están en juego
    out = os.path.join(AQUI, 'tropas', 'codex_' + fac + '.glb'); acabado.exportar(out, [o for o in objs if o.name.split('_')[0] == fac]); print('->', out, os.path.getsize(out))
