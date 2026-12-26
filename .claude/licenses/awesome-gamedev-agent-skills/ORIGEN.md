# Origen de las guías de desarrollo de juegos

Estas carpetas de `.claude/skills/` son copias sin cambios de
https://github.com/gamedev-skills/awesome-gamedev-agent-skills
(versión 3.1.0, commit 2edd54a2af7234030770e862b155057df79988be, licencia Apache 2.0):

- threejs-scene-setup
- threejs-gltf-loading
- threejs-materials-lighting
- web-game-playtest
- itch-publish
- steam-publish
- game-visuals
- performance-optimization
- game-feel
- game-ui-ux

No se actualizan solas. Para actualizarlas, revisar los cambios del repositorio
original y volver a copiar las carpetas.

El juego usa three.js r149 y las guías threejs-* apuntan a r187: no actualizar la versión
solo por seguirlas. En r149 no existe `THREE.Timer` en el núcleo y las luces usan otra escala (cambió en r155).

Las cuatro últimas traen ejemplos para Godot, Unity y Unreal. En Valdmora sirve el método, no ese código:

- performance-optimization no explica cómo medir en un navegador: usar Playwright y las
  herramientas de Chrome. `assets/frame_stats.gd` es solo para Godot.
- game-visuals sí tiene una parte para three.js y Canvas (`references/renderers.md`), también para r187.
- game-feel: en multijugador, no frenar la simulación para dar impacto; usar solo efectos visuales locales.
- game-ui-ux: el tamaño de letra y los estilos del juego ya decididos van antes que los de la guía.
