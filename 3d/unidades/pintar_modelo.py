# Pinta un modelo blanco (malla sin texturas, p. ej. de una IA de imagen a 3D) con las texturas de los soldados
# y lo pone como una tropa en el archivo de su facción (Emiliano 2026-12-21: «Pintarlo y usarlo como lancero»).
# Uso: blender python -I pintar_modelo.py -- modelo.glb tropas/aldric.glb aldric_lan
# Zonas por posición (modelo de pie, frente = -Y, ~2 m de alto con la lanza): lanza a la derecha, escudo a la izquierda.
import bpy, bmesh, sys, os, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, DST, NAME = sys.argv[-3], sys.argv[-2], sys.argv[-1]
HERE = os.path.dirname(os.path.abspath(__file__)); TX = HERE + '/texturas/'; ESC = HERE + '/escudos/'
bpy.ops.wm.read_factory_settings(use_empty=True)
lin = lambda c: tuple(((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92 for v in c)
def mat(name, rgb, metal, rough, tex):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(tex)
    if rgb != (255, 255, 255):
        mx = m.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        mx.inputs['A'].default_value = (*lin(rgb), 1); m.node_tree.links.new(n.outputs['Color'], mx.inputs['B']); m.node_tree.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    else: m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    return m
M = {'acero': mat('AceroAldric', (215, 222, 238), 0.72, 0.5, TX + 'acero.jpg'), 'oscuro': mat('AceroOscuro', (150, 150, 160), 0.6, 0.6, TX + 'acero_oscuro.jpg'),
     'tabardo': mat('TabardoAldric', (40, 76, 160), 0, 0.95, TX + 'tela_gris.jpg'), 'cuero': mat('Cuero', (255, 255, 255), 0, 0.75, TX + 'cuero.jpg'),
     'madera': mat('Madera', (255, 255, 255), 0, 0.7, TX + 'madera.jpg'), 'penacho': mat('PenachoAzul', (40, 76, 160), 0, 0.9, TX + 'tela_gris.jpg'),
     'escudo': mat('Escudo_aldric', (255, 255, 255), 0.1, 0.55, ESC + 'aldric.jpg'), 'oro': mat('Oro', (230, 180, 80), 0.8, 0.4, TX + 'oro.jpg'),
     'peana': mat('Peana', (255, 255, 255), 0, 0.9, TX + 'peana.jpg')}
bpy.ops.import_scene.gltf(filepath=SRC)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = o.data; zmin = min(v.co.z for v in me.vertices); zmax = max(v.co.z for v in me.vertices); H = zmax - zmin
for v in me.vertices: v.co.z += 0.04 - zmin     # pies sobre la peana
me.materials.clear(); keys = list(M); [me.materials.append(M[k]) for k in keys]
b = bmesh.new(); b.from_mesh(me); uvl = b.loops.layers.uv.new('UVMap'); k = lambda z: (z - 0.04) / H * 2 - 1   # z normalizado -1..1 como al mirarlo
sh = [f for f in b.faces if f.calc_center_median().x < (-0.31 if k(f.calc_center_median().z) > 0.15 else -0.26) and -0.55 < k(f.calc_center_median().z) < 0.45]
shf = sh
sx0, sx1 = min(v.co.x for f in shf for v in f.verts), max(v.co.x for f in shf for v in f.verts)
sz0, sz1 = min(v.co.z for f in shf for v in f.verts), max(v.co.z for f in shf for v in f.verts)
for f in b.faces:
    c = f.calc_center_median(); z = k(c.z); n = f.normal; ax = abs(c.x)
    if c.x > 0.33 and not (0.04 < z < 0.25 and c.x < 0.46): r = 'acero' if z > 0.6 else 'madera'           # lanza: punta y asta
    elif f in sh: r = 'escudo' if n.y < -0.35 else 'oscuro'                                                # escudo: cara pintada, canto y dorso
    elif z > 0.78: r = 'penacho'
    elif -0.01 < z < 0.11 and ax < 0.3: r = 'cuero'                                                        # cinturón
    elif c.x > 0.2 and z < -0.02 and c.y > 0.06: r = 'cuero'                                              # vaina a la espalda
    elif ax < 0.15 and -0.47 < z < -0.01 and abs(n.x) < 0.7: r = 'tabardo'                                                     # faldón
    elif ax < 0.15 and 0.14 < z < 0.34 and n.y < -0.25: r = 'tabardo'                                     # tabardo sobre el pecho
    elif z < -0.82: r = 'cuero'                                                                             # botas
    else: r = 'acero'
    f.material_index = keys.index(r)
    for l in f.loops:
        p = l.vert.co
        if r == 'escudo': l[uvl].uv = ((p.x - sx0) / (sx1 - sx0), (p.z - sz0) / (sz1 - sz0))
        else: a = max(range(3), key=lambda i: abs(n[i])); uv = (p.y, p.z) if a == 0 else (p.x, p.z) if a == 1 else (p.x, p.y); l[uvl].uv = (uv[0] * 2.2, uv[1] * 2.2)
# peana como las demás tropas
bm2 = bmesh.ops.create_cone(b, cap_ends=True, segments=32, radius1=0.42, radius2=0.4, depth=0.04)
for v in bm2['verts']: v.co.z += 0.02
for f in {f for v in bm2['verts'] for f in v.link_faces}:
    f.material_index = keys.index('peana')
    for l in f.loops: l[uvl].uv = (l.vert.co.x + 0.5, l.vert.co.y + 0.5)
b.to_mesh(me); b.free()
# sombra de contacto horneada en colores de vértice (igual que bake_ao de soldados.py)
b = bmesh.new(); b.from_mesh(me); tree = BVHTree.FromBMesh(b); rnd = random.Random(5); dirs = []
while len(dirs) < 14:
    v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0, 1)))
    if 0.05 < v.length <= 1: dirs.append(v.normalized())
col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); cache = {}
for f in b.faces:
    nrm = f.normal; rot = Vector((0, 0, 1)).rotation_difference(nrm)
    for l in f.loops:
        kk = (l.vert.index, round(nrm.x, 1), round(nrm.y, 1), round(nrm.z, 1))
        if kk not in cache:
            p = l.vert.co + nrm * 0.003; hit = 0
            for d in dirs:
                r = tree.ray_cast(p, rot @ d, 0.15)
                if r[0] is not None: hit += 1 - (r[3] / 0.15) * 0.5
            ao = (1 - 0.65 * hit / 14) * (0.75 + 0.25 * min(1, max(0, (l.vert.co.z - 0.07) / 0.45)))
            cache[kk] = max(0.3, min(1.0, ao))
        col.data[l.index].color = (cache[kk],) * 3 + (1,)
me.color_attributes.active_color = col; b.free()
bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
for m in o.modifiers: bpy.ops.object.modifier_apply(modifier=m.name)
o.name = NAME
# reemplaza la tropa en el archivo de la facción
keep = o; bpy.ops.import_scene.gltf(filepath=DST)
for x in list(bpy.data.objects):
    if x.name.startswith(NAME) and x is not keep: bpy.data.objects.remove(x)
keep.name = NAME
bpy.ops.object.select_all(action='DESELECT')
for x in bpy.data.objects:
    if x.type == 'MESH': x.select_set(True)
bpy.ops.export_scene.gltf(filepath=DST, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='AUTO', export_vertex_color='ACTIVE')
print('OK', NAME, len(keep.data.polygons))
