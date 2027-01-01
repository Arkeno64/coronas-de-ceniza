# B13 · Contrato para la niebla ilustrada (#79)

Piloto local de solitario con `?niebla=B13`. Para combinar con influencia usar `?niebla=B13&zona=B8`. Al retirar niebla=B13 se recupera B11. No pintar una capa desde esta API si activa() es falso.

```js
const vista = window.Niebla13;
if (vista?.activa()) {
  const p = vista.provincia(id);
  if (p.status === 'visible') dibujarActual(p);
  else if (p.status === 'explored' && p.hora != null) dibujarRecuerdo(p);
  else dibujarSinDatos(id);
  // Una vez por cuadro, fuera del bucle de provincias
  for (const a of vista.ejercitos()) dibujarGrupo(a);
}
```

- zona(id) devuelve unknown, explored o visible. Para la máscara usar la geometría estática y este estado. Consultar al actualizar la visión, no por píxel.
- provincia(id) devuelve una copia plana. Desconocida solo incluye id y status. Exploración antigua sin observación fiable incluye hora null. Nunca rellenar huecos desde P, state o V3DAPI.
- Con observación hay hora de juego, name, x, y, sea. En tierra se añaden owner, terrain, city, capital, muro, breach y valor. Al perder visión se usa el último muestreo de updateFog (aprox. 0,4 s), sin colas, espías ni planes. Sin recuerdo persistente de ejércitos. ejercitos() entrega id, f, provincia y cantidad solo de fuerzas visibles. Respetar la detección especial de hadas. El modo solo mapa oculto mantiene la visión permanente tras explorar.
- Guardado local mapa13[reino][id], una entrada por lugar observado. Una alianza da visión actual, sin importar recuerdos ajenos. La simulación y su guardado completo siguen siendo globales. Los avisos geográficos nuevos usan addLog con cuarto argumento id y filtran por observación al emitirse o participación. Eventos antiguos sin ubicación no se pueden reconstruir.
- Queda integrar los consumidores gráficos que leen directamente mundo.js, V3DAPI.state, caminos, ciudades y muros compartidos. No deducir edificios a partir de geometría dinámica de un sector oculto. Revisar también noticias sin ubicación y estadísticas globales antes de considerar completa la ocultación.
- NET y campaña fuera del piloto. packSnap y unpackInto transmiten dueño, obras, asedios y población de todo el mapa y el estado de ejércitos. Se excluye mapa13 del paquete. Para confidencialidad real el servidor debe proyectar el estado y los eventos por destinatario antes de transmitirlos. campOut limita la zona de campaña en el cliente, sin redacción del estado global.

Prueba local con `B13=1 DETALLE=1072362209 CHROME=1 node pruebas/jugar.cjs compu`. El coste medio incluye memoriza13 y mapa13 sobre 40 iteraciones, excluye cálculo de visión, GPU y dibujo.

En Chrome local, 230 provincias, 36 lugares observados por el jugador activo y dos memorias de facción, el promedio fue 0,070 ms y el total serializado de mapa13 fue 8.338 bytes.
