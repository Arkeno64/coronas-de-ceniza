# G3 · Huellas duras deterministas (primer módulo: palacio y villa)

Estado: **parcial**. Sólo el edificio central (palacio de capital, villa de pueblo)
tiene huella dura. El resto de los edificios NO está corregido (ver «Falta»).

## Qué hay

- `huellas.js` (UMD: `window.HUELLAS` en el navegador, `require` en node). Sin DOM,
  sin cámara, sin LOD, sin escena y sin azar.
- `PIE`: copia del `pie` real de `img/ciudad3/<reino>.json`
  (`p["palacio.0.0"].pie`, `p["villa.N.0"].pie`), 15 reinos.
  La prueba compara la tabla contra los JSON: si se regeneran las piezas, falla.
- `escala({pop, outline, campo})` → `{gen, K, Rm, kp}` con las mismas fórmulas
  de `ciudad3.armar` (poblada, `K = 2.8·(1+0.34·gen)`, `Rm` = radio medio del
  contorno en metros o 90 en campo, `kp = clamp(Rm/112, 0.55, 1+0.16·gen)`).
  La prueba verifica textualmente que esas líneas sigan iguales en ciudad3.js.
- `centro({capital, arte, pop, outline, centro, campo, pie?})` → huella o `null`.
  - Palacio: `pie·kp`, ancla `PAL` = `[0,0]`, o `[0, 12.5·kp]` m en reinos con
    dársena (saltmar). Kelias (B29) es capital sin dársena: ancla (0,0).
  - Villa: variante `centro % nVillas` (el `centro` que ciudad.js pasa a armar:
    `(p.id*5 + WSEED%8) % 8`), escala 1, ancla (0,0).
  - Campo sin capital: `null` (ciudad3 no pone villa). Campo con capital:
    palacio con Rm = 90, igual que ciudad3.
  - Devuelve `M` (4 esquinas en metros a,b), `L` (4 esquinas locales),
    `centroL`, `anclaM`, `K`, `kp`, `variante`, `pie`.
- Coordenadas locales: `x` respecto de citySite, `y = (mundoY − citySite.y)/CY`;
  desde metros: `x = a/K`, `y = −b/K` (inversa de `m2`).
- `dentro(h, x, y, margen=0)` y `cruza(h, x0, y0, x1, y1, margen=0)` (exacto,
  recorte Cyrus–Beck contra el rectángulo girado). `margen>0` agranda.
- `ciudad3.js`: una línea nueva tras poner palacio/villa deja `s.huella` calculada
  con el `pie` ya cargado por el render (misma función). No consume `rnd`, no
  mueve piezas. Queda `null` mientras `huellas.js` no esté cargado en la página
  (cargarlo exige tocar index.html/ciudad.js: fuera de alcance de este bloque).

## Prueba

`node pruebas/huellas-g3.cjs` (la corrida queda para Kywo; en esta sesión no se
pudo ejecutar node). Cubre: tabla = JSON, fórmulas = ciudad3.js, esquinas en
metros y locales calculadas a mano, esquina sólida y 1 % afuera libre, lados =
`pie·kp`, centro sólido, **(0,0) dentro del palacio** en todos los reinos sin
dársena (la orden local de B14 que llegó a distancia cero es un destino inválido),
saltmar corrido, villas 0–7 en todos los reinos, segmentos, determinismo y que
no se llame a `Math.random`.

## Falta (no declarado corregido)

1. Cargar `huellas.js` en la página y usarlo desde la lógica de index.html
   (asedio B14, despliegue, ataque, salida29) para validar destinos y segmentos;
   también en guardados sin escena (basta `citySprite` + `pop` + `capital` + reino).
2. Confirmar qué reino de piezas (`fac`: `ESTILO(p)` o triton en arrecife) usa
   la lógica para cada ciudad; hoy el llamador debe pasarlo.
3. Resto de edificios (casas, templo, mercado, academia, granjas, astilleros):
   sus posiciones salen de `acomoda` (260 vueltas, empuje contra máscaras
   rasterizadas) y de una siembra que consume `rnd`; no son reproducibles sin
   replicar ese proceso. Opción: exportar desde ciudad3 la lista final
   (`s.items` ya tiene x,y,hx,hy en ejes de edificio) y guardarla, o portar
   `armar` a una versión sin DOM. No se hizo.
4. Muelles, faro, grúas y dársena de saltmar; murallas y pasos libres (tacMuros
   sigue siendo la fuente para anillos y accesos).
5. `item()` del palacio en ciudad3 sigue usando la caja fija `24·kp`, no el
   `pie`; no se cambió para no alterar clics/fuego del render.
