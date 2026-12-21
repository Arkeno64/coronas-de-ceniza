# Detalle de alta resolución horneado sobre el modelo liviano (como en los juegos):
#  1) detalle(m): a cada material de la figura "alta" le suma relieve procedural según de qué está hecho
#     (anillos de cota, tejido, poros, grano de cuero y madera, hebras de pelo, abolladuras y rayas en el metal)
#     y color de uso: bordes gastados que brillan, huecos con mugre.
#  2) hornear(hi, lo): pasa color, rugosidad, metal, relieve (normal map) y oclusión de la figura alta
#     a una sola textura por figura sobre el modelo liviano (UV propia), con un único material glTF.
import bpy, os, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); TX = HERE + '/texturas/'
RES = int(os.environ.get('BAKE_RES', '1024'))

def kind(name):
    n = name.lower()
    if n.startswith('escudo_') or n.startswith('emblema_') or n.startswith('llama') or n in ('ranura', 'sombra'): return None
    if any(k in n for k in ('malla', 'cota')): return 'cota'
    if any(k in n for k in ('acero', 'bronce', 'oro', 'plata', 'hierro', 'astaplata', 'nervio')): return 'metal'
    if any(k in n for k in ('barba', 'pelo', 'melena', 'crin', 'penacho', 'trenza')): return 'pelo'
    if any(k in n for k in ('piel',)) and 'blanca' not in n: return 'piel'
    if 'pielblanca' in n or 'pelaje' in n: return 'pelaje'
    if any(k in n for k in ('cuero', 'suela', 'soga', 'correa', 'cincha', 'vendas')): return 'cuero'
    if any(k in n for k in ('madera',)): return 'madera'
    if any(k in n for k in ('hueso',)): return 'hueso'
    if any(k in n for k in ('escamas', 'coral')): return 'escama'
    if any(k in n for k in ('peana', 'tierra')): return 'piedra'
    if 'ala' in n: return None
    return 'tela'

def detalle(m):
    k = kind(m.name)
    if not k: return
    nt = m.node_tree; N = nt.nodes; Lk = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    def mapping(sc, rot=(0, 0, 0)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sc; mp.inputs['Rotation'].default_value = rot; Lk.new(tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']
    def noise(sc, det=4, rough=0.6, vec=None):
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = rough
        if vec is not None: Lk.new(vec, t.inputs['Vector'])
        return t.outputs['Fac']
    def wave(sc, axis='X', dist=4, vec=None):
        t = N.new('ShaderNodeTexWave'); t.wave_type = 'BANDS'; t.bands_direction = axis; t.inputs['Scale'].default_value = sc; t.inputs['Distortion'].default_value = dist; t.inputs['Detail'].default_value = 3
        if vec is not None: Lk.new(vec, t.inputs['Vector'])
        return t.outputs['Fac']
    def math_(op, a, bb=None, v=None):
        t = N.new('ShaderNodeMath'); t.operation = op
        (Lk.new(a, t.inputs[0]) if not isinstance(a, (int, float)) else t.inputs[0].__setattr__('default_value', a))
        if bb is not None: (Lk.new(bb, t.inputs[1]) if not isinstance(bb, (int, float)) else t.inputs[1].__setattr__('default_value', bb))
        return t.outputs[0]
    def bump(h, strength, dist=0.002):
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist; Lk.new(h, bp.inputs['Height']); Lk.new(bp.outputs['Normal'], b.inputs['Normal'])
    def img(path, sc):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True); t.image.colorspace_settings.name = 'Non-Color'; t.projection = 'BOX'; t.projection_blend = 0.3
        Lk.new(mapping((sc, sc, sc)), t.inputs['Vector']); return t.outputs['Color']
    # relieve
    if k == 'cota': bump(math_('MULTIPLY', img(TX + 'malla_h.png', 9.0), 1.0), 0.9, 0.003)
    elif k == 'metal':
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 26; Lk.new(tc.outputs['Object'], vo.inputs['Vector'])
        dents = math_('POWER', vo.outputs['Distance'], 0.5)
        scr = wave(160, 'Z', 18, mapping((1, 1, 0.2)))
        bump(math_('ADD', math_('MULTIPLY', dents, 0.7), math_('MULTIPLY', scr, 0.12)), 0.35, 0.002)
    elif k == 'tela': bump(math_('MULTIPLY', wave(420, 'X', 0.3), wave(420, 'Z', 0.3)), 0.35, 0.0012)
    elif k == 'cuero': bump(math_('ADD', noise(260, 6, 0.7), math_('MULTIPLY', noise(30, 3), 0.5)), 0.3, 0.0015)
    elif k == 'piel': bump(math_('ADD', noise(900, 3, 0.5), math_('MULTIPLY', noise(70, 2), 0.4)), 0.12, 0.0008)
    elif k == 'pelo': bump(wave(260, 'X', 8, mapping((1, 1, 0.15))), 0.8, 0.003)
    elif k == 'pelaje': bump(noise(500, 8, 0.8), 0.5, 0.0015)
    elif k == 'madera': bump(wave(90, 'X', 6, mapping((1, 1, 0.1))), 0.35, 0.0015)
    elif k == 'hueso': bump(math_('ADD', noise(120, 6), math_('MULTIPLY', noise(14, 2), 0.6)), 0.3, 0.0015)
    elif k == 'escama': pass   # la textura de escamas ya tiene su dibujo; el color de uso abajo le da volumen
    elif k == 'piedra': bump(noise(60, 8, 0.7), 0.5, 0.004)
    # color: bordes gastados y huecos con mugre (curvatura de la malla alta)
    src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].is_linked else None
    base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = b.inputs['Base Color'].default_value
    col = src or base.outputs[0]
    geo = N.new('ShaderNodeNewGeometry'); pt = geo.outputs['Pointiness']
    def ramp(a, lo, hi):
        r = N.new('ShaderNodeMapRange'); Lk.new(a, r.inputs['Value']); r.inputs['From Min'].default_value = lo; r.inputs['From Max'].default_value = hi; r.clamp = True; return r.outputs['Result']
    wear = {'metal': 0.55, 'cota': 0.3, 'cuero': 0.25, 'madera': 0.2, 'hueso': 0.25, 'escama': 0.3}.get(k, 0.12)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'SCREEN'
    Lk.new(math_('MULTIPLY', ramp(pt, 0.52, 0.6), wear), mx.inputs['Factor']); Lk.new(col, mx.inputs['A']); mx.inputs['B'].default_value = (0.75, 0.72, 0.66, 1)
    mx2 = N.new('ShaderNodeMix'); mx2.data_type = 'RGBA'; mx2.blend_type = 'MULTIPLY'
    Lk.new(math_('MULTIPLY', ramp(pt, 0.49, 0.43), 0.6), mx2.inputs['Factor']); Lk.new(mx.outputs['Result'], mx2.inputs['A']); mx2.inputs['B'].default_value = (0.32, 0.27, 0.22, 1)
    out = mx2.outputs['Result']
    if k == 'piel':   # piel viva: manchas rojizas suaves
        mx3 = N.new('ShaderNodeMix'); mx3.data_type = 'RGBA'; mx3.blend_type = 'MULTIPLY'; Lk.new(math_('MULTIPLY', noise(9, 3), 0.35), mx3.inputs['Factor'])
        Lk.new(out, mx3.inputs['A']); mx3.inputs['B'].default_value = (1.0, 0.72, 0.68, 1); out = mx3.outputs['Result']
    if k == 'metal':   # metal: zonas mates y zonas pulidas en la rugosidad
        rr = math_('ADD', math_('MULTIPLY', noise(18, 4), 0.35), b.inputs['Roughness'].default_value - 0.15); Lk.new(rr, b.inputs['Roughness'])
    Lk.new(out, b.inputs['Base Color'])

def _img(name, color):
    im = bpy.data.images.new(name, RES, RES, alpha=False, float_buffer=False); im.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
    im.generated_color = (0.5, 0.5, 1, 1) if name.endswith('_n') else (0, 0, 0, 1); return im

def hornear(hi, lo):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = 0.03; bk.max_ray_distance = 0.07; bk.margin = 6
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = 0.12   # oclusión de contacto (pliegues, juntas), no sombras de la lanza
    # UV propia del liviano
    bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    while len(lo.data.uv_layers): lo.data.uv_layers.remove(lo.data.uv_layers[0])
    lo.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.003, scale_to_bounds=True); bpy.ops.object.mode_set(mode='OBJECT')
    lo.data.materials.clear(); M = bpy.data.materials.new('Bake_' + lo.name); M.use_nodes = True; lo.data.materials.append(M)
    tgt = M.node_tree.nodes.new('ShaderNodeTexImage'); M.node_tree.nodes.active = tgt
    bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    mats = [m for m in hi.data.materials if m and m.use_nodes]
    def emit_from(inp):   # cada material de la alta emite el valor de esa entrada (color, rugosidad o metal) sin luces
        saved = []
        for m in mats:
            nt = m.node_tree; b = nt.nodes.get('Principled BSDF'); o = nt.nodes.get('Material Output')
            if not b or not o: continue
            e = nt.nodes.new('ShaderNodeEmission'); s = b.inputs[inp]
            if s.is_linked: nt.links.new(s.links[0].from_socket, e.inputs['Color'])
            else:
                v = s.default_value; e.inputs['Color'].default_value = tuple(v) if inp == 'Base Color' else (v, v, v, 1)
            old = o.inputs['Surface'].links[0].from_socket; nt.links.new(e.outputs['Emission'], o.inputs['Surface']); saved.append((nt, o, old, e))
        return saved
    def restore(saved):
        for nt, o, old, e in saved: nt.links.new(old, o.inputs['Surface']); nt.nodes.remove(e)
    out = {}
    for key, inp, color in (('c', 'Base Color', True), ('r', 'Roughness', False), ('m', 'Metallic', False)):
        im = _img(lo.name + '_' + key, color); tgt.image = im; sc.cycles.samples = 1; sv = emit_from(inp)
        bpy.ops.object.bake(type='EMIT'); restore(sv); out[key] = im
    im = _img(lo.name + '_n', False); tgt.image = im; sc.cycles.samples = 1; bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT'); out['n'] = im
    im = _img(lo.name + '_ao', False); tgt.image = im; sc.cycles.samples = 24; bpy.ops.object.bake(type='AO'); out['ao'] = im
    # combinar: color × oclusión suave; ORM (G rugosidad, B metal)
    if os.environ.get('BAKE_DUMP'):
        for k2, im2 in out.items(): print('RAW', k2, np.array(im2.pixels[:], dtype=np.float32).reshape(-1, 4)[:, :3].mean(0))
    px = lambda im: np.array(im.pixels[:], dtype=np.float32).reshape(RES, RES, 4)
    c, r, m, ao = px(out['c']), px(out['r']), px(out['m']), px(out['ao'])
    a = ao[..., :1]; c[..., :3] *= (0.42 + 0.58 * a)   # (pixels sRGB guardados como lineales en el buffer de bytes: factor directo)
    fin = bpy.data.images.new(lo.name + '_color', RES, RES); fin.colorspace_settings.name = 'sRGB'; fin.pixels.foreach_set(c.ravel()); fin.update()   # el espacio de color antes: cambiarlo después regenera la imagen en negro
    orm = np.ones((RES, RES, 4), np.float32); orm[..., 1] = r[..., 0]; orm[..., 2] = m[..., 0]
    ormi = bpy.data.images.new(lo.name + '_orm', RES, RES); ormi.colorspace_settings.name = 'Non-Color'; ormi.pixels.foreach_set(orm.ravel()); ormi.update()
    for im in (fin, ormi, out['n']): im.pack()
    # material final glTF
    nt = M.node_tree; N = nt.nodes; Lk = nt.links; nt.nodes.remove(tgt); b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexImage'); tc.image = fin; Lk.new(tc.outputs['Color'], b.inputs['Base Color'])
    to = N.new('ShaderNodeTexImage'); to.image = ormi; sp = N.new('ShaderNodeSeparateColor'); Lk.new(to.outputs['Color'], sp.inputs['Color'])
    Lk.new(sp.outputs['Green'], b.inputs['Roughness']); Lk.new(sp.outputs['Blue'], b.inputs['Metallic'])
    tn = N.new('ShaderNodeTexImage'); tn.image = out['n']; nm = N.new('ShaderNodeNormalMap'); Lk.new(tn.outputs['Color'], nm.inputs['Color']); Lk.new(nm.outputs['Normal'], b.inputs['Normal'])
    for k in ('c', 'r', 'm', 'ao'): bpy.data.images.remove(out[k])
    if os.environ.get('BAKE_DUMP'):
        d = os.environ['BAKE_DUMP']; os.makedirs(d, exist_ok=True)
        for im in (fin, ormi, out['n']): im.filepath_raw = os.path.join(d, im.name + '.png'); im.file_format = 'PNG'; im.save()
    return lo
