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
    """junta piezas en un solo bmesh con índice de material y UV de caja"""
    def __init__(s): s.b = bmesh.new(); s.uv = s.b.loops.layers.uv.new('UVMap'); s.mats = []
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def faces(s, fs, m, uvk=1.0, keep_uv=False):
        i = s.mi(m)
        for f in fs:
            f.material_index = i
            if keep_uv: continue
            f.normal_update(); n = f.normal; a = max(range(3), key=lambda j: abs(n[j]))   # normal al día: las piezas recién giradas la traen vieja
            for l in f.loops: p = l.vert.co; u = (p.y, p.z) if a == 0 else (p.x, p.z) if a == 1 else (p.x, p.y); l[s.uv].uv = (u[0] * uvk, u[1] * uvk)
    def box(s, c, d, m, rz=0.0, rx=0.0):
        r = bmesh.ops.create_cube(s.b, size=1.0); vs = r['verts']
        M = Matrix.Translation(c) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*d, 1))
        for v in vs: v.co = M @ v.co
        s.faces({f for v in vs for f in v.link_faces}, m); return vs
    def cyl(s, a, b, r1, r2, m, seg=8):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length; r = bmesh.ops.create_cone(s.b, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=L); vs = r['verts']
        q = Vector((0, 0, 1)).rotation_difference(d.normalized()); M = Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4()
        for v in vs: v.co = M @ v.co
        s.faces({f for v in vs for f in v.link_faces}, m); return vs
    def grid(s, P, m, keep=False, uvs=None):
        """P: filas de puntos (lista de listas) -> superficie de cuadriláteros"""
        R = [[s.b.verts.new(p) for p in row] for row in P]; fs = []
        for i in range(len(R) - 1):
            for j in range(len(R[0]) - 1):
                f = s.b.faces.new((R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j])); fs.append(f)
                if uvs:
                    for l, (ii, jj) in zip(f.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))): l[s.uv].uv = uvs(ii, jj)
        s.faces(fs, m, keep_uv=bool(uvs)); return R
    def obj(s, name):
        me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.b.to_mesh(me); s.b.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
        for p in me.polygons: p.use_smooth = False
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

def hull(S, L, W, D, c, mw, mf):
    """casco por secciones: popa en +Y, proa en -Y; la borda sube en los extremos"""
    NS, NA = 18, 9; rows = []
    for i in range(NS + 1):
        t = i / NS; y = L / 2 - t * L
        w = W / 2 * (math.sin(math.pi * min(1, max(0, (t * 0.92 + 0.04)))) ** (0.55 if t < 0.5 else 0.8))
        if t > 0.97 or t < 0.02: w *= 0.25
        sheer = D * 0.35 * ((2 * t - 1) ** 4) * (1.6 if t > 0.5 else 1.0)
        top = D * 0.45 + sheer; keel = -D * 0.55 * (math.sin(math.pi * t) ** 0.3)
        row = []
        for j in range(NA + 1):
            th = -math.pi / 2 + math.pi * j / NA; x = math.sin(th) * w * (1 - 0.15 * (math.cos(th) ** 2))
            z = top + (keel - top) * (math.cos(th) ** 1.6)
            row.append((x, y, z))
        rows.append(row)
    # el casco va de borda a borda por abajo: invierto la fila para que las normales miren afuera
    S.grid(rows, mw, uvs=lambda i, j: (i * L / NS / 1.3, j / 8))   # una traca por fila: las tablas siguen el casco
    # cubierta un poco bajo la borda
    deck = []
    for i in range(1, NS):
        r = rows[i]; zt = min(r[0][2], r[-1][2]) - D * 0.12; deck.append([(r[0][0] * 0.94, r[0][1], zt), (r[-1][0] * 0.94, r[-1][1], zt)])
    S.grid(deck, mw, uvs=lambda i, j: (i * L / NS / 1.3, j * W * 0.9))   # tablas de cubierta a lo largo
    # franja de color a lo largo de la borda (las dos bandas)
    for side in (0, NA):
        band = []
        for i in range(NS + 1):
            p = rows[i][side]; q = rows[i][side + (1 if side == 0 else -1)]; o = 0.012 * (1 if p[0] >= 0 else -1)   # separada del casco: sin z-fighting
            band.append([(p[0] + o, p[1], p[2]), (p[0] + o + (q[0] - p[0]) * 0.35, p[1], p[2] + (q[2] - p[2]) * 0.35)])
        S.grid(band, mf)
    return rows

def sail(S, base, w, h, m, lateen=False, rag=False):
    """vela con algo de comba hacia proa; UV completa para que se vea el escudo entero"""
    NX, NY = 6, 6; P = []
    for i in range(NY + 1):
        v = i / NY; row = []
        for j in range(NX + 1):
            u = j / NX; x = (u - 0.5) * w * (1 - (0.85 * v if lateen else 0.12 * v)); z = v * h
            if lateen: x += w * 0.35 * v
            bul = -0.18 * w * math.sin(math.pi * u) * math.sin(math.pi * v); row.append((base[0] + x, base[1] + bul, base[2] + z))
        P.append(row)
    R = S.grid(P, m, uvs=lambda i, j: (j / NX, i / NY))
    if rag:   # velas rotas de Umbral: quito algunos paños
        import random; rnd = random.Random(int(base[1] * 100) + 7)
        for f in [f for f in S.b.faces if f.material_index == S.mi(m)]:
            if rnd.random() < 0.18: S.b.faces.remove(f)

def ship(f, k):
    c = CUL[FAC[f]]; L, W, D, masts, oars, castles = KIND[k]; S = Ship()
    cu = FAC[f]; M = MATSET(cu)
    mw, md, mo = M['madera'], M['oscura'], M['adorno']
    mf = mat('MAT_Franja_' + f, COL[f], tex=TX + 'tela_gris.jpg', sup='tela'); mv = mat('MAT_Vela_' + f, (255, 255, 255), tex=ESC + f + '.jpg', double=True, sup='vela')
    mc = md   # cuerdas y jarcias: misma madera oscura (fino, no se nota; ahorra un material)
    rows = hull(S, L, W, D, c, mw, mf); top = D * 0.45
    # proa
    pb = rows[-1][len(rows[-1]) // 2]; pt = Vector((0, -L / 2, top + D * 0.35))
    if c['prow'] in ('dragon', 'cisne'):
        pts = [Vector((0, -L / 2 + 0.05, top)), Vector((0, -L / 2 - 0.08, top + D * 0.5)), Vector((0, -L / 2 - 0.02, top + D * 0.95)), Vector((0, -L / 2 - 0.16, top + D * 1.15))]
        for a, b in zip(pts, pts[1:]): S.cyl(a, b, 0.05 * W, 0.04 * W, md if c['prow'] == 'dragon' else mo, 6)
        if c['prow'] == 'dragon': S.box(pts[-1] + Vector((0, -0.05, 0)), (0.07, 0.16, 0.07), md)
    elif c['prow'] == 'ariete': S.cyl((0, -L / 2 + 0.1, -D * 0.1), (0, -L / 2 - 0.25, -D * 0.12), 0.08 * W + 0.02, 0.02, md, 6)
    elif c['prow'] == 'hueso':
        for s2 in (-1, 1): S.cyl((s2 * 0.05, -L / 2 + 0.05, top), (s2 * 0.16, -L / 2 - 0.15, top + D * 0.7), 0.025, 0.008, mo, 5)
    elif c['prow'] == 'concha': S.cyl((0, -L / 2, top), (0, -L / 2 - 0.12, top + D * 0.5), 0.12 * W, 0.02, md, 8)
    else: S.cyl((0, -L / 2 + 0.05, top), (0, -L / 2 - 0.22, top + D * 0.3), 0.025, 0.02, mw, 6)   # bauprés
    # castillos de popa y proa
    if castles:
        for y0, lw in ((L / 2 - L * 0.12, 0.2), (-L / 2 + L * 0.14, 0.16)) [:castles]:
            S.box((0, y0, top + D * 0.2), (W * 0.78, L * lw, D * 0.45), mw); S.box((0, y0, top + D * 0.45), (W * 0.8, L * lw * 1.02, 0.05), mf)
            for s2 in (-1, 1): S.box((s2 * W * 0.39, y0, top + D * 0.5), (0.04, L * lw, 0.12), md)
        S.box((0, L / 2 - 0.02, top + D * 0.25), (W * 0.5, 0.04, D * 0.3), mo)   # espejo de popa dorado
    # escudos en la borda (vikingos, enanos, trolls, gigantes)
    if c['shields'] and k != 'bote':
        ms = mf   # escudos de la borda: el color de la franja
        for i in range(3, 16, 2):
            for side in (0, 9):
                p = Vector(rows[i][side]); S.cyl(p + Vector((0.02 * (1 if side else -1), 0, -0.05)), p + Vector((0.05 * (1 if side else -1), 0, -0.05)), 0.09 * min(1.4, W), 0.09 * min(1.4, W), ms, 10)
    # remos
    if oars:
        for i in range(oars):
            t = 0.25 + 0.5 * i / max(1, oars - 1); y = L / 2 - t * L
            for s2 in (-1, 1):
                x0 = s2 * W * 0.45; S.cyl((x0, y, top * 0.9), (s2 * (W * 0.45 + 0.9 * (L / 3.8)), y + 0.15, -0.05), 0.012, 0.01, mw, 5)
    # mástiles y velas
    for mI in range(masts):
        y = [0.0, -L * 0.18, L * 0.22][mI] if masts > 1 else (-L * 0.05); hgt = D * 2.6 + L * 0.35 * (1 if mI == 0 else 0.75)
        S.cyl((0, y, 0), (0, y, top + hgt), 0.035 * (1 + W * 0.3), 0.025, md, 8)
        sw = W * (1.35 if k != 'gal' else 1.5); sh2 = hgt * 0.62
        sail(S, (0, y - 0.04, top + hgt * 0.3), sw, sh2, mv, lateen=(k == 'gal'), rag=c.get('rag'))
        S.cyl((-sw / 2, y - 0.04, top + hgt * 0.3 + sh2), (sw / 2, y - 0.04, top + hgt * 0.3 + sh2), 0.015, 0.015, md, 5)   # verga
        for s2 in (-1, 1): S.cyl((0, y, top + hgt), (s2 * W * 0.46, y + 0.05, top), 0.006, 0.006, mc, 4)            # obenques
        if mI == 0: S.box((0, y, top + hgt + 0.12), (0.02, 0.28, 0.14), mf)   # banderín
    if k == 'tra':   # carga en cubierta
        for x, y in ((-0.18, 0.4), (0.15, 0.5), (0.0, -0.5)): S.box((x, y, top - D * 0.05), (0.24, 0.24, 0.2), mw)
    if k == 'lev': S.box((0, 0, top + 0.02), (W * 0.5, L * 0.5, 0.04), mo)   # cubierta adornada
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
inf, fallas = acabado.auditar(objs, max_tris=2500, max_mats=2, titulo='barcos (5 tipos x %d facciones)' % len(FIDS))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
acabado.exportar(OUT, objs)
malos, peso = acabado.verificar_glb(OUT, [o.name for o in objs if not o.name.endswith('_bote')], 2, min_mats=2)   # con vela: casco + vela
malos += acabado.verificar_glb(OUT, [o.name for o in objs if o.name.endswith('_bote')], 1)[0]                     # el bote no tiene vela
inf += f"\n\n**Exportación:** GLB {peso / 1e6:.2f} MB, +Y arriba, proa hacia -Z de three.js (-Y en Blender), escala 1, línea de agua z=0. Verificación: {'PASA' if not malos else 'FALLA ' + '; '.join(malos)}"
open(os.path.splitext(OUT)[0] + '-informe.md', 'w').write(inf + '\n')
print(inf.split('\n\n| Objeto')[0]); print('FALLAN', fallas, malos)
