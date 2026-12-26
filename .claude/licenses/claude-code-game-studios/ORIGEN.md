# Origen de balance-check

`.claude/skills/balance-check/` es una **versión adaptada** de la guía del mismo nombre de
https://github.com/Donchitos/Claude-Code-Game-Studios
(commit abc0de79d6ceb0b5d7aa693945849b3937afbe6a, licencia MIT, ver `LICENSE`).

La original no funciona sola: al abrirse llama a un script de ese repositorio y lee sus
documentos de diseño y su `project.yaml`.

- Se mantuvo: no dar por bueno lo que no se pudo medir, la lista de problemas a buscar en
  combate, economía y progresión, y los veredictos.
- Se cambió: los datos salen de `index.html` y del simulador de partidas de Valdmora.
- Se agregó: facciones e IA.
- Se quitó: el script, los documentos de diseño, los menús de preguntas, el modelo fijo,
  la parte de botín (el juego no tiene) y las referencias a otros comandos.

No se copió nada más de ese repositorio. Quedaron afuera:

- `perf-profile`: estima el rendimiento leyendo el código, sin medirlo.
  `performance-optimization` cubre lo mismo y pide medir. También depende de su script.
- `cut`: funciona con scripts propios, un resumen del juego y una lista de
  funciones con su formato. Sin eso no hace nada.
