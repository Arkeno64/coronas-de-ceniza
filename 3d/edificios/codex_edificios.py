# Junta los edificios de Codex que Emiliano eligió (3d/edificios/codex/<cultura>.glb) en kit-codex.glb.
# El mapa lo carga después de kit-edificios.glb: un c_<cultura>_templo de acá reemplaza al nuestro.
# Uso: /tmp/bv/bin/python -I codex_edificios.py -- tha,myr,...
import bpy, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
elegidas = sys.argv[sys.argv.index('--') + 1].split(',') if '--' in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True)
for c in elegidas: bpy.ops.import_scene.gltf(filepath=os.path.join(AQUI, 'codex', c + '.glb'))
for o in bpy.data.objects: o.select_set(True)
out = os.path.join(AQUI, 'kit-codex.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_vertex_color='ACTIVE')
print('->', out, os.path.getsize(out), [o.name for o in bpy.data.objects if o.parent is None])
