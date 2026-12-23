# Origen de las guías blender-*

Las 28 carpetas `.claude/skills/blender-*` son copias sin cambios de
https://github.com/el4cteo/blender-skills
(versión 2.1.2, commit 04fbfe6f4e93a9c9df623144e4ba64e43645a58b, licencia MIT).
No se copiaron sus instaladores, plugins, ejemplos ni documentación. No se actualizan solas.

## Cómo usarlas en Valdmora

Traen herramientas para Blender 5.2/5.3 que funcionan sin ventana. Con `bpy` de pip alcanza:
`.claude/herramientas/blender-bpy` (hecho para este repositorio) reemplaza al programa Blender.

    python3 -m venv ~/bv && ~/bv/bin/pip install bpy numpy      # Python 3.13
    export PATH=~/bv/bin:$PATH
    export BLENDER_EXE="$PWD/.claude/herramientas/blender-bpy"
    python3 .claude/skills/blender-core/scripts/run_in_blender.py --list

- En los ejemplos, cambiar `skills/...` por `.claude/skills/...`.
- `review_shots` necesita EGL: `apt-get install libegl1 libgl1-mesa-dri libgles2`.
- `check_addon` y `track_camera` no funcionan así: piden Blender instalado o con ventana.
- Para exportar al mapa 3D (three.js r149) usar el preset `gltf`. El preset `web` comprime
  la malla y el cargador necesita los decodificadores.
- Si una guía blender-* y una general (materials, rigging, animation, asset-optimization,
  export-pipeline) dicen cosas distintas, seguir la blender-*, que trae comprobaciones medibles.
