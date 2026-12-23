# Junta los modelos que hace Codex (3d/unidades/codex/<facción>_<unidad>.glb) en tropas/codex.glb, con el desgaste común:
# oclusión en rendijas, suciedad que sube desde el suelo y una leve variación por pieza (acabado.mascaras, en COLOR_0).
# El mapa carga codex.glb después de los GLB de cada facción: un objeto aldric_arq de acá reemplaza al de tropas/aldric.glb.
# Uso: /tmp/bv/bin/python -I codex_juntar.py
import bpy, glob, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import acabado
bpy.ops.wm.read_factory_settings(use_empty=True)
objs = []
for f in sorted(glob.glob(os.path.join(AQUI, 'codex', '*.glb'))):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f)
    for o in [o for o in bpy.data.objects if o not in antes]:
        if o.type == 'MESH' and re.fullmatch(r'[a-z]+_[a-z]+(\.\d+)?', o.name):
            o.name = o.name.split('.')[0]; o.data.name = o.name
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
        elif o.type != 'MESH': bpy.data.objects.remove(o)
out = os.path.join(AQUI, 'tropas', 'codex.glb'); acabado.exportar(out, objs); print('->', out, os.path.getsize(out))
