# Acabado común para los modelos 3D (barcos, tropas, edificios), según las guías de .claude/skills:
#   materials           -> materiales MAT_<Superficie>_<Detalle>, valores PBR plausibles, máscaras en colores de vértice
#   asset-optimization  -> limpieza (vértices duplicados, sueltos, normales), presupuesto de triángulos y materiales, informe
#   export-pipeline     -> validación antes de exportar y comprobación del GLB exportado
# Los colores de vértice (COLOR_0) multiplican el color base en el mapa 3D (map3d.js packObj pone vertexColors).
import bpy, bmesh, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# ---------- materials: valores PBR por superficie (tabla de la guía) ----------
PBR = {
    'metal_pulido': (1.0, 0.25), 'metal_cepillado': (1.0, 0.5), 'metal_pintado': (0.0, 0.45), 'oro': (1.0, 0.32),
    'madera': (0.0, 0.7), 'madera_aceitada': (0.0, 0.55), 'tela': (0.0, 0.82), 'vela': (0.0, 0.8), 'cuero': (0.0, 0.7),
    'piedra': (0.0, 0.88), 'hueso': (0.0, 0.6), 'hielo': (0.0, 0.3), 'cuerda': (0.0, 0.85),
}
def pbr(m, sup):
    """pone metálico y rugosidad de la tabla de la guía en un material Principled"""
    b = m.node_tree.nodes.get('Principled BSDF')
    if b and sup in PBR: b.inputs['Metallic'].default_value, b.inputs['Roughness'].default_value = PBR[sup]
    return m

# ---------- materials: máscaras en color de vértice ----------
def _dirs(n, seed=5):
    rnd = random.Random(seed); d = []
    while len(d) < n:
        v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0, 1)))
        if 0.05 < v.length <= 1: d.append(v.normalized())
    return d

def mascaras(o, ao_dist=0.25, rayos=12, agua=None, suciedad=(0.0, 0.5), variacion=None, seed=3, tablas=None, fuerza=0.45, tinte=None):
    """Hornea en COLOR_0: oclusión ambiente (rendijas y uniones), suciedad que sube desde el suelo,
    mancha de agua en la línea de flotación (agua=(z, alto)) y variación de valor por tabla/pieza
    (variacion = {índice de material: amplitud}). Todo multiplica (<= 1), como pide la guía (AO invertida x suciedad)."""
    me = o.data; b = bmesh.new(); b.from_mesh(me); b.faces.ensure_lookup_table(); tree = BVHTree.FromBMesh(b); D = _dirs(rayos, seed)
    col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); cache = {}; rnd = random.Random(seed)
    # variación por "isla" de caras conectadas del mismo material (una tabla, una pieza)
    var = {}
    if variacion:
        seen = set()
        for f in b.faces:
            if f.index in seen or f.material_index not in variacion: continue
            amp = variacion[f.material_index]; k = 1 - amp + 2 * amp * rnd.random(); st = [f]; seen.add(f.index)
            while st:
                g = st.pop(); var[g.index] = k
                for e in g.edges:
                    for h in e.link_faces:
                        if h.index not in seen and h.material_index == g.material_index and abs(h.normal.angle(g.normal, 0)) < 0.35:
                            seen.add(h.index); st.append(h)
    if tablas:   # tablas del casco: franjas horizontales (tracas) de alto tablas[1], cada una con su tono, cortadas cada tablas[2] de largo
        mi, alto, largo = tablas
        for f in b.faces:
            if f.material_index not in mi: continue
            c = f.calc_center_median(); r = random.Random(hash((int(c.z // alto), int((c.y + 50 * (c.z // alto)) // largo), seed)))
            var[f.index] = 0.84 + 0.22 * r.random()
    z0, z1 = suciedad
    for f in b.faces:
        n = f.normal; rot = Vector((0, 0, 1)).rotation_difference(n) if n.length > 0 else None
        for l in f.loops:
            key = (l.vert.index, round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if key not in cache:
                p = l.vert.co + n * 0.003; hit = 0
                if rot:
                    for d in D:
                        r = tree.ray_cast(p, rot @ d, ao_dist)
                        if r[0] is not None: hit += 1 - (r[3] / ao_dist) * 0.5
                ao = 1 - fuerza * hit / len(D); z = l.vert.co.z
                if z1 > z0: ao *= 0.88 + 0.12 * min(1, max(0, (z - z0) / (z1 - z0)))
                c = [ao, ao, ao]
                if agua:
                    za, h = agua; t = 1 - min(1, max(0, (z - za) / h))      # 1 bajo el agua, 0 arriba de la franja
                    if t > 0: c = [c[0] * (1 - 0.38 * t), c[1] * (1 - 0.3 * t), c[2] * (1 - 0.36 * t)]   # oscuro y algo verdoso
                cache[key] = [max(0.25, min(1.0, v)) for v in c]
            v = cache[key]; k = var.get(f.index, 1.0); t = (tinte or {}).get(f.material_index, (1, 1, 1))
            col.data[l.index].color = (min(1, v[0] * k * t[0]), min(1, v[1] * k * t[1]), min(1, v[2] * k * t[2]), 1)
    # a 8 bits por canal (como el resto de los modelos): en float el GLB pesa 12 bytes más por vértice
    vals = [c for x in col.data for c in x.color]; me.color_attributes.remove(col)
    cb = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); cb.data.foreach_set('color', vals); me.color_attributes.active_color = cb; b.free()

def fundir_materiales(o, destino, quedan):
    """blender-game-optimization: menos llamadas de dibujo. Todas las caras cuyos materiales no estén en `quedan`
    pasan al material `destino` (su color ya quedó en COLOR_0 con mascaras(tinte=...))."""
    me = o.data; nuevos = [destino] + [m for m in me.materials if m and m.name in quedan]; idx = {m.name: i for i, m in enumerate(nuevos)}
    viejo = [m.name if m else '' for m in me.materials]
    nuevo_idx = [idx.get(viejo[p.material_index], 0) for p in me.polygons]
    me.materials.clear()                     # ojo: clear() pone todos los índices en 0, por eso se asignan después
    for m in nuevos: me.materials.append(m)
    for p, i in zip(me.polygons, nuevo_idx): p.material_index = i

# ---------- asset-optimization: limpieza y auditoría ----------
def limpiar(o, dist=1e-4):
    """une vértices duplicados, borra geometría suelta, recalcula normales, aplica transformaciones"""
    me = o.data; b = bmesh.new(); b.from_mesh(me)
    antes = len(b.verts)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=dist)
    sueltos = [v for v in b.verts if not v.link_faces]; bmesh.ops.delete(b, geom=sueltos, context='VERTS')
    bmesh.ops.dissolve_degenerate(b, dist=dist * 0.1, edges=b.edges)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    # blender-asset-qa: caras con UV de área cero (cuerdas finas, aristas proyectadas de canto) -> un cuadradito de textura
    uv = b.loops.layers.uv.active
    if uv:
        for f in b.faces:
            P = [l[uv].uv for l in f.loops]; a = 0.5 * abs(sum(P[i].x * P[i - 1].y - P[i - 1].x * P[i].y for i in range(len(P))))
            if a < 1e-8:   # proyecta en el plano de la propia cara, agrandada para que tome un trozo de textura
                f.normal_update(); t = f.normal.orthogonal().normalized(); bt = f.normal.cross(t); c0 = f.calc_center_median()
                for l in f.loops: d = l.vert.co - c0; l[uv].uv = (0.5 + 4 * d.dot(t), 0.5 + 4 * d.dot(bt))
    b.to_mesh(me); b.free()
    if o.matrix_world != o.matrix_world.Identity(4):
        me.transform(o.matrix_world); o.matrix_world.identity()
    # quita ranuras de material sin uso
    usados = {p.material_index for p in me.polygons}
    for i in reversed(range(len(me.materials))):
        if i not in usados and len(me.materials) > 1:
            for p in me.polygons:
                if p.material_index > i: p.material_index -= 1
            me.materials.pop(index=i)
    return antes - len(me.vertices)

def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def auditar(objs, max_tris, max_mats, titulo):
    """informe con la plantilla de la guía (asset-optimization): triángulos, materiales, estado por objeto"""
    filas = []; tot = 0; mats = set(); fallas = 0
    for o in objs:
        t = tris(o); tot += t; ms = [m.name for m in o.data.materials if m]; mats.update(ms)
        malos = [m for m in ms if not m.startswith('MAT_')]
        ok = t <= max_tris and len(ms) <= max_mats and not malos and 'Color' in o.data.color_attributes and tuple(o.scale) == (1, 1, 1)
        fallas += not ok; filas.append(f'| {o.name} | {t} | {len(ms)} | {"PASA" if ok else "FALLA " + ",".join(malos)} |')
    r = [f'## Informe de optimización: {titulo}', '', f'**Triángulos totales:** {tot} (presupuesto por objeto: {max_tris})',
         f'**Materiales distintos:** {len(mats)} (máximo por objeto: {max_mats})', f'**Objetos:** {len(objs)}  **Fallan:** {fallas}', '',
         '| Objeto | Tris | Materiales | Estado |', '|---|---|---|---|'] + filas
    return '\n'.join(r), fallas

# ---------- export-pipeline: exportar y comprobar el GLB ----------
def exportar(path, objs, **kw):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_image_format=kw.get('img', 'AUTO'), export_vertex_color='ACTIVE')

def verificar_glb(path, nombres, max_mats, min_mats=1):
    """lee el GLB exportado (sin Blender) y comprueba: objetos, COLOR_0, materiales por malla, eje arriba"""
    import json, struct
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])
    nodos = {x.get('name'): x for x in j['nodes']}; malos = []
    for nm in nombres:
        x = nodos.get(nm)
        if not x or 'mesh' not in x: malos.append(nm + ': falta'); continue
        if x.get('scale', [1, 1, 1]) != [1, 1, 1] and 'scale' in x: malos.append(nm + ': escala sin aplicar')
        prims = j['meshes'][x['mesh']]['primitives']
        if not min_mats <= len(prims) <= max_mats: malos.append(f'{nm}: {len(prims)} materiales')
        if not all('COLOR_0' in p['attributes'] for p in prims): malos.append(nm + ': sin COLOR_0')
    return malos, len(d)
