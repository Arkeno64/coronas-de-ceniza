# Ciudad viva del menú

El fondo del menú es una imagen renderizada con una capa de vida en WebGL encima (`img/menu/ciudad.js`). El navegador no carga modelos 3D.

- `base.py`: mallas, materiales, cámara y luz. `edificios.py` (humanos y objetos comunes), `pueblos.py` (elfos, gnomos, enanos), `flora.py`, `gente.py` (lámina de vecinos caminando).
- `ciudad.py <raza> <carpeta>/c_<raza> [ancho] [muestras]`: arma la ciudad y escribe `color.png`, `datos.png` (R altura, G follaje, B ventanas) y `escena.json`. Borrador: `1280 16` (1 min). Final: `2560 32`.
- `gente.py <raza> <carpeta>/g_<raza>.png`
- `aves.py <raza> <carpeta>/a_<raza>.png`: lámina de aves (palomas, garzas, gansos, cuervos) con el ciclo de aleteo.
- `banderas.py`: arma las telas de `telas/` a partir de las banderas pintadas.
- `empaquetar.py <carpeta>`: pasa todo a `img/menu/` y anota los nombres. Se corre con las cuatro ciudades juntas.

Hace falta Python 3.13 con `pip install bpy pillow numpy OpenEXR`.

Para ver una en particular: `?ciudad=elfos` (humanos, elfos, gnomos, enanos) y `&hora=22` para la noche.
