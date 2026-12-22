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

No se actualizan solas. Para actualizarlas, revisar los cambios del repositorio
original y volver a copiar las carpetas.

El juego usa three.js r149 y las guías threejs-* apuntan a r187: no actualizar la versión
solo por seguirlas. En r149 no existe `THREE.Timer` en el núcleo y las luces usan otra escala (cambió en r155).
