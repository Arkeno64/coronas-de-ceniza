# G2 · Niebla de guerra ilustrada (#79) sobre el contrato B13

Rama `claude/niebla-g2`, base preprod `41b3e89`. No se tocó `index.html`, ni las reglas de asedio, batalla, logística o captura, ni colisiones, guardados, el modo 3D experimental o el motor.
Solo se activa si `Niebla13.activa()` es verdadero: solitario, sin campaña, sin red y con niebla u ocultación, con `?niebla=B13` o el conjunto Pre. En cualquier otro caso queda la niebla de siempre, sin cambios.

## Qué cambia en pantalla

| Estado B13 | Antes (B13 en index.html) | G2 |
|---|---|---|
| DESCONOCIDO | Marrón liso `rgb(38,31,24)` al 96 %, con borde de píxel de 3 celdas | Pergamino opaco con manchas, fibras y curvas de nivel abstractas. Lleva glifos de cartógrafo (montes, bosquecillos y olas) y rumbos de portulano. El borde es tostado e irregular y tiene una sombra que lo despega del mapa. |
| EXPLORADO | Velo gris al 47 % y debajo **la escena viva**: ciudad 3D, fotos nuevas, tinte del dueño actual | Recuerdo en sepia: se desatura, se lava con sepia y se añade grano de papel. Debajo nunca hay escena viva, solo la foto tomada mientras se veía (congelada) o el mapa pintado de `mapa13()`. El límite con lo visible lleva una línea de tinta tenue. |
| VISIBLE | Sin capa | Sin capa. El render real es el de siempre. |
| Cambio de visión | Salto instantáneo | Fundido de 0,65 s entre la capa vieja y la nueva |

## Archivos

- `niebla.js` (nuevo): es un módulo gráfico independiente. Lo carga `mundo.js` solo si existe `window.Niebla13`. Envuelve `window.paintFog` y `window.drawFog`, que son funciones globales de index.html, sin editar index.html.
  - La máscara sale **solo** de `Niebla13.zona(id)` sobre `GEO.ids`/`GEO.sids`, que son geometría estática, a 1/6 de la rejilla con 2×2 submuestras y desenfoque de caja. Se mezcla con ruido de semilla fija. No lee `P`, `state.provs` ni `V3DAPI` para lo desconocido.
  - El pergamino se genera una vez, en tandas de 48 filas con `setTimeout`, y es periódico en x porque el mundo da la vuelta. Mide 2,5 unidades por punto en escritorio y 4 en celular.
  - Las capas se rehacen solo cuando cambia la firma de zonas, como mucho una vez cada 250 ms. Por cuadro hay 4 blits: saturación, multiplicar, grano y pergamino. En celular o con `LIGHT` se salta la saturación.
  - Si cambia la partida o el jugador se descarta la capa al momento y se rehace. Mientras tanto se usa la niebla B13 original, nunca la capa del otro jugador.
  - `window.NIEBLA_G2` expone lo que usan las pruebas: `listo()`, `ms()`, `firma()`, `rehace()`, `tapa(x,y)` y `mascara()`.
- `mundo.js`:
  - `vivo13`/`vivoF`: con B13 activa, una ciudad o un cuadro de campo solo tiene escena viva (`busca`) o **foto nueva** (`fotos`/`quiere`) si todo su suelo es VISIBLE. Las fotos que ya existen no se refrescan fuera de lo visible y quedan como recuerdo congelado.
  - `cuadro()`: al perder la visión, la escena viva de esa ciudad o cuadro se suelta. Recorre como mucho las 16 escenas de `E`, sin barrido global.
  - `tinte()`: el lavado del color de reino lee `mapa13()`, que usa el dueño recordado y deja neutral lo desconocido, en lugar de `state.provs`. Sin B13, `mapa13()` devuelve `state.provs`, así que no cambia nada.
  - La caché M57 (fotos, IndexedDB, `TOPEF`) y la semilla/geografía no se tocan.
- `pruebas/niebla-g2.cjs` + enganche en `pruebas/jugar.cjs` con `G2=1`.

## Prueba

```
B13=1 G2=1 DETALLE=1072362209 CHROME=1 node pruebas/jugar.cjs compu
B13=1 DETALLE=1072362209 CHROME=1 node pruebas/jugar.cjs compu   # regresión B13 sin G2
```

La prueba G2 comprueba lo siguiente:
- los tres estados en la capa, con `tapa()` sobre el centro de cada provincia;
- que la firma y la máscara no cambian al alterar dueño, nombre, muro y ejércitos de lo oculto;
- que no queda ninguna escena viva de `MUNDO.E` en una zona no visible;
- el coste de rehacer las capas y de `drawFog` por cuadro;
- que al apagar la niebla se vuelve a la original.

Deja `pruebas/capturas/g2-{visible,explorado,desconocido}-z{1.2,4}.png`.

**Estado:** sin ejecutar. En esta sesión la CLI no tenía permiso para correr `node`, ni siquiera `node --check`. Falta que Kywo corra las dos órdenes de arriba y revise las capturas.

## Límites conocidos (fuera de mundo.js/niebla.js: requieren index.html, coordinar con Codex)

Estas capas de `renderOver` se dibujan **antes** de `drawFog` con datos vivos. En lo explorado quedan bajo el sepia, pero siguen mostrando el presente:
1. `drawSharedWalls`: los muros compartidos actuales. Debería filtrar con `zona(id)==='visible'` o usar `mapa13()[id].muro`.
2. `roadFolk`/`buildRoads`: filtra con `known()`, que es verdadero en lo explorado con datos. Si los caminos dependen de obras, filtrar por visible.
3. `drawSparks` y `decor`: incendios y chispas de batalla en lo explorado.
4. Las fotos que `mundo.js` ya tenía de una zona antes de perder la visión son el recuerdo, pero tras recargar la partida no existen. La zona explorada se ve entonces con el mapa pintado de `mapa13()` y no con la foto. Es coherente, pero distinto de antes de recargar.
5. Cuadros de campo en el borde de la visión: si pisan una provincia no visible, se quedan sin foto nueva ni escena viva. Se ve una franja de mapa pintado de como mucho 1 cuadro (120×84) alrededor de lo visible. Es deliberado: la alternativa muestra muros y obras actuales del vecino explorado.

### Contrato mínimo para integrarlo oficialmente en index.html (cuando Codex lo tome)
- En `paintFog()`, al final: `window.NIEBLA_G2?.cambio?.()`.
- En `drawFog(c,w,h)`, al principio: `if (window.NIEBLA_G2?.dibujar?.(c,w,h)) return;`.
- Con eso, `niebla.js` deja de envolver las globales. Se puede cargar con `<script src="niebla.js" async>` o seguir cargándolo desde mundo.js.
- Los puntos 1 a 3 de arriba se resuelven pasando `zona13`/`mapa13()` a esos tres dibujos.

## Brief de arte para Gemini (lo envía Kywo en el hilo existente)

Dirección: diorama medieval del mockup `Valdmora_Mesa_de_mando_Gemini.webp`. La niebla es **el mapa del cartógrafo que todavía no se dibujó** sobre la mesa de mando. No es humo ni negro.

1. **Pergamino sin costuras** `pergamino.webp`, 1024×1024, que encaje en x y en y. Vitela cálida (#D7C297 de base), con manchas de té suaves, fibras y algún pliegue leve. Sin texto, sin costas, sin ríos y sin ningún rasgo geográfico reconocible. Iluminado desde arriba a la izquierda, con la misma luz que el diorama.
2. **Hoja de glifos** `glifos.webp`, atlas 8×4 con celdas de 128 px y fondo transparente. Tinta sepia #4A301C, grabado a pluma, estilo portulano del siglo XIV:
   - montes (3 variantes);
   - bosquecillo (3);
   - olas (3);
   - monstruo marino pequeño (2);
   - rosa de los vientos (1);
   - barco (2);
   - cartucho vacío sin texto (1);
   - el resto, variantes de relieve.
   Sin letras, porque el juego es multiidioma.
3. **Borde tostado** `borde.webp`, tira de 1024×64 que encaje en x. Degradé de papel chamuscado (marrón oscuro → transparente) con fibras deshilachadas, para el contorno de lo desconocido.
4. Opcional: **sello de recuerdo**, una textura de tinta sepia con grano, 512² sin costuras, para el velo de lo explorado.

Integración prevista: `hacePapel()` y `glifos()` en `niebla.js` se reemplazan por `drawImage` del archivo si carga. El generador procedural queda como respaldo y la máscara no cambia.

## Siguiente paso sugerido
1. Correr la prueba y mirar las capturas. Ajustar los umbrales `sst(0.34,0.58)` (borde) y la opacidad del sepia si el recuerdo queda demasiado oscuro sobre las fotos.
2. Coordinar con Codex los puntos 1 a 3 y el contrato de dos líneas.
3. Cargar el arte de Gemini.

## Validación 02/01/2027 10:16 ART

- Se corrigieron las capas de estado vivo en index.html de forma acotada con G2; los apartados anteriores describen el diseño inicial, no una lista vigente de pendientes.
- Chrome instalado, semilla 1072362209, 230 provincias. Ithilmar: foto ciudad 0,88–1,02 s; 46 fotos/43 tiles nítidos a 6,4–6,7 s, en lugar de bordes sin generar después de 22 s.
- 16 tiles de borde: configuración, clave y foto invariables tras modificar dueño, ciudad, capital, terreno, nieve, ceniza, muro, puerto en provincias no visibles. Foto exacta de ciudad preservada después de retirar el explorador.
- El perímetro de niebla sin explorar continúa como pergamino. El tile mixto contiene sólo terreno estático y datos observados; no dibuja construcciones, murallas, astilleros ni caminos vivos de fuera del campo visual.
- Debe rebasarse sobre preprod actual y repetir QA G2 y B13 sin flag, probar otros zooms, cambios de partida y regresiones antes de publicar. No habilitar por defecto.
