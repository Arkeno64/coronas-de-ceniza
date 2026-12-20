# Valdmora 3D (prueba, fuera de producción)

Todo lo de esta carpeta es la versión 3D en desarrollo. No la usa `index.html` ni se despliega a valdmora.com.

- `mapa/`: mapa 3D (three.js r149). `map3d.js` es el código, `shell.html` la página, `logic.js` una copia de la lógica del juego para generar el mundo. Texturas en `tex/` (suelo), `texb/` (edificios y árboles), `texbn/` (normal maps), `tex-src/arboles/` (originales pintados a mano).
  - Armar: `python3 3d/mapa/build3d.py salida.html` (un solo HTML con todo embebido).
- `kit/`: piezas low-poly hechas en Blender por script. `assets.py` genera `assets.glb` (casas, torres, murallas, árboles, rocas). `kit-capital.glb` sale de `capital/capital.py --kit`. `nrm.py` hace los normal maps.
- `capital/`: capital al máximo (todos los edificios en nivel 5, doble muralla, Coloso). `capital.py` genera la escena; `strip.py` saca las texturas del GLB; `build.py` arma el visor.
- `unidades/`: lancero de Aldric (`modelo-lancero.py`, escudo con león, texturas).

Blender por script: `pip install bpy` (Python 3.13) y `python capital.py -- salida.glb`. Las rutas se resuelven desde esta carpeta (o la variable `H3D`).

## edificios/
Edificios basados en las láminas de Gemini (referencias 01-28): recursos de provincia con estandarte e icono
(mina de oro, aserradero, mina de hierro, cantera, granja), rasgos (rancho de caballos, santuario, puerto, bandidos),
almacén, talleres y casas de entramado. `estandartes.py` genera las texturas de los estandartes (tex/),
`edificios.py` exporta `kit-edificios.glb` (usa capital.py y kit_head.py). El mapa lo carga como KIT3_GLB.
