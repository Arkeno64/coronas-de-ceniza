# B24 · Selección de Pre

- https://pre.valdmora.com/ y https://pre.valdmora.com/?prueba=B15 activan
  el conjunto B15 actualizado, incluido B12.1 y B21 a B23.
- https://pre.valdmora.com/?prueba=B11 conserva el comportamiento anterior
  B11 + M57 sin el conjunto. Es una selección de funciones del mismo código,
  no una copia histórica. El arreglo de retratos también está en B11.
- Sin prueba explícita, zona=B8, asedio=B14, niebla=B13, logistica=B10,
  logistica=B16 y mapa=M53 conservan las selecciones aisladas anteriores.
  Un parámetro de versión como v=M52 no selecciona otro conjunto.
- El selector depende de VALD_PRE. No cambia el alcance de los modos,
  la simulación ni el formato del guardado. Para cambiar, guardar y volver
  al menú antes de abrir la otra URL en la misma pestaña.

Prueba local de Jugar ya en Chrome con VALD_PRE simulado y semilla fija.
Ejecutar B24=normal RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu
y repetir con B24=B15 y B24=B11. Comprueba etiqueta, selección, primer
paso, niebla y recarga. Campaña y NET sólo con variables simuladas.
