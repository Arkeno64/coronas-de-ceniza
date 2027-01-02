# G3 · Huellas duras deterministas

Estado: **plano completo de edificios y calles listo del lado de ciudad3/ciudad.js;
falta conectarlo a la lógica** (index.html, fuera de alcance: G4 está en otra rama).

Dos piezas:

1. `huellas.js → HUELLAS.centro(...)` (piloto 01e8563, validado por Kywo: 1241 OK).
   Palacio/villa sin JSON ni escena: sirve para guardados y lógica aunque nunca se
   haya abierto la ciudad.
2. **Plano (este bloque)**: `CIUDAD3.plano(p, r, C)` / `CIUDAD.plano(p)`. Es el
   mismo `armar` del render, corrido en «modo hueco»: sin WebGL, sin texturas, sin
   cámara ni LOD. Devuelve todos los edificios que coloca ciudad3 (casas, templo,
   mercado, academia, granjas, astilleros, central), calles y caminos.

## Cómo se garantiza que es la misma distribución

No hay segundo algoritmo. `armar(p, r, C)` con `C.hueco = 1`:

- no llama a `motor()` ni a `arte()`; carga sólo `img/ciudad3/<reino>.json`
  (`piezas()`), o reutiliza `ARTE[r].J/k` si el reino ya está en memoria. La tabla
  `A.k` sale de la misma función `indice(J)` en los dos casos;
- ejecuta **las mismas líneas** que la escena: máscaras (Canvas 2D), campos de
  distancia, calles, caminos, `nuevo` (variante y orientación con `rnd`), `crece`,
  granjas, `acomoda` (260 vueltas), poda de casas, relleno de casas y astilleros;
- corta justo después de los astilleros y **antes de dibujar la primera pieza**
  (`if (hueco) return PL;`). Hasta ahí ninguna línea lee WebGL ni texturas ni
  consume `rnd` distinto; lo que sigue (tono, humo, muros, corrales, cultivos,
  árboles, adornos, vida) sólo consume azar *después*, así que cultivos, semilla
  y M57 quedan exactamente como estaban.
- La escena guarda el mismo objeto en `s.plano` (se construye en el mismo punto).

El `C` del plano del mapa es el de `escena()`: ahora ambos salen de
`opciones3(p, r, seguir, campo)` en ciudad.js (misma semilla
`mulberry32(p.id*131+5)`, nueva en cada llamada, mismo `wet`/`mojado`, `arte`,
`gente`, `centro`, `prov = campo(p, r.site)`).

## API

- `CIUDAD3.plano(p, r, C)` → `Promise<plano | null>`; mismos argumentos que
  `armar`. `null` si `seguir()` corta.
- `CIUDAD.plano(p, campo?)` → plano de la ciudad del **mapa** (la de `escena`).
  `campo` es el `campo(p, sitio)` de mundo.js; si se omite usa el último que
  mundo.js pasó a `escena`. Sin ninguno devuelve `null` (los caminos y la rejilla
  dependen de él; mundo.js no se tocó). Cache propia (48 planos) por
  `keyOf(p)` + firma de `sx, sy, caminos, muros, astilleros` del campo: vive
  aunque la escena se haya soltado. Agrega `clave` y `sitio` (citySite).
- `HUELLAS.solidos(P)`, `bloquea(P, x, y, margen)`, `cruzaPlano(P, x0, y0, x1, y1, margen)`
  → índice del sólido (0 = central si lo hay) o −1;
  `coste(P, x0, y0, x1, y1)` → metros si el tramo está libre, `Infinity` si pisa
  una huella; `callesCruzadas(P)` → tramos de calle/camino sobre huellas
  (diagnóstico). Coordenadas **locales** (las de citySprite).

## Contrato del plano (`v: 1`, JSON plano, sin funciones)

```
{ v, reino, K, kp, Rm, gen, capital, campo,
  PAL: [a,b], rango: [ga, gb0, gb1],           // metros; la rejilla de la escena
  centro: huella & { reserva: [[a,b]x4], darsena?, variante? } | null,
  edificios: [ huella & { m: {k,x,y}|null, fuera, item: [x,y,hx,hy] } ],
  calles: [[[a,b],...]], caminos: [[[a,b],...]], puertas: [[a,b]], muro: [[a,b]] }
huella = { k, pieza: "casa.3.1", pie: [x0,x1,y0,y1], esc, ancla: [a,b],
           M: 4 esquinas en metros, L: 4 esquinas locales }
```

- Metros: `a` derecha, `b` fondo. Locales: `x = a/K`, `y = −b/K`
  (mundo: `sitio.x + x`, `sitio.y + y·CY`).
- Huella = el `pie` de la pieza **que se dibuja** (`pieza` = `reino.json` `p[...]`),
  por `esc` (1; `kp` en el palacio; 1,2/1,55 en astilleros), en ejes de edificio
  alrededor del ancla donde se dibuja, girada con `aP`. Esquinas en orden
  `(x0,y0) (x1,y0) (x1,y1) (x0,y1)`; redondeo a 1 mm. `K`, `kp` sin redondear.
- `item` = la caja de `s.items` (clic/fuego del render), para comparar.
- `reserva` = lo que el render marca macizo alrededor del central (`28·kp` /
  villa 15×14): no es la huella, es el hueco que las casas respetan.
- `calles` y `caminos` son los trazados que pinta el suelo (ya cortados por el agua).

## Pruebas

- `node pruebas/huellas-g3.cjs` — piloto palacio/villa (Kywo: 1241 OK).
- `node pruebas/plano-g3.cjs` — **nuevo**. Corre `ciudad3.js` sin tocarlo en un
  `vm` con un lienzo 2D por software y WebGL simulado, con las piezas reales de
  `img/ciudad3`, en tres ciudades (capital aldric con muro, villa eldwen 5,
  villa khardun 2). Verifica:
  - hueco sin llamadas WebGL, sin contexto, bajando sólo `<reino>.json`;
  - `JSON(plano hueco) === JSON(s.plano)` de la escena completa (posiciones,
    esquinas, calles, caminos, puertas), también con el arte ya en memoria;
  - determinismo, y que otra semilla cambia las casas (no es maqueta);
  - cada edificio = un item de la escena con la misma caja; cada huella se
    dibuja en su ancla con su escala; esquinas = `aP(ancla + pie·esc)`,
    locales = metros/K; centro sólido y 1 % afuera de cada esquina libre;
  - central = `HUELLAS.centro` (pie y esquinas) y la pieza central está en su ancla;
  - coste `Infinity` hacia cualquier edificio, igual en escena y hueco; tramo libre = largo;
  - `seguir()` corta el hueco; el corte está entre colocación y dibujo (textual).
  - Informa tiempos (hueco vs escena), tamaño del plano y tramos de calle que pisan huellas.
  - Anclas: `armar` suelta `s.fijo` (`s.fijo = null`) al subir los buffers, así
    que la escena terminada ya no lo tiene (primera corrida de Kywo: `TypeError`
    en `s.fijo.find`). La prueba instrumenta **sólo su copia en memoria** de
    `ciudad3.js`: antes de esa línea guarda `{n, a, b, k}` de cada pieza dibujada
    (nombre, ancla, escala). El juego no cambia ni retiene nada; la prueba falla
    si esa línea no aparece exactamente una vez y comprueba que `s.fijo` siga en `null`.
  - Corrida (2027-01-02, tras el arreglo): **1413 OK, 0 fallas, 15,9 s**.
    aldric#11 capital 59 edificios (hueco 1139 ms / escena 3905 ms, 31,4 KB);
    eldwen#12 11 (364 / 1443 ms, 9,3 KB); khardun#13 17 (599 / 2292 ms, 14,1 KB).
    Tramos de calle/camino sobre huellas: 76 (1 sobre el central), 64, 58 — dato
    para G4, el render no lo prohíbe.
- Paridad en el navegador (con una ciudad del mapa cargada), en consola:
  ```js
  const s = [...MUNDO.E.values()].find(q => !q.campo && q.plano), p = state.provs.find(o => o.id === s.pid);
  const P = await CIUDAD.plano(p), f = x => JSON.stringify([x.centro, x.edificios, x.calles, x.caminos, x.puertas]);
  f(P) === f(s.plano)   // true esperado
  ```

## Lo que falta (no declarado corregido)

1. **Conectar la lógica** (index.html: asedio B14, despliegue, ataque, salida29):
   pedir `CIUDAD.plano(p)` y validar destinos con `HUELLAS.bloquea` y tramos con
   `HUELLAS.cruzaPlano`/`coste`. El plano es asíncrono (ms a cientos de ms): la
   lógica debe pedirlo antes (al abrir la partida o al acercarse un ejército) y,
   mientras no esté, usar `HUELLAS.centro` (sincrónico) para el central.
   `huellas.js` todavía no está cargado en la página (hay que sumarlo a index.html).
2. **`campo` de mundo.js**: `CIUDAD.plano` necesita el `campo(p, sitio)` de
   mundo.js; hoy lo toma de la primera `escena()`. Para guardados sin ninguna
   escena, mundo.js debe exportar `campo` (una línea) o llamar a `CIUDAD.plano(p, campo)`.
3. **Canvas 2D**: las máscaras se rasterizan con Canvas 2D. Mismo navegador ⇒
   mismo plano que su render; entre motores (Safari/Chrome) puede moverse un
   borde de píxel (0,5 m) y con eso alguna casa. Para la lógica de partida en red
   no alcanza: habría que guardar el plano del anfitrión o portar el raster a JS puro.
4. **Campo abierto** (`CIUDAD.campo`, cuadros sin ciudad): no expuesto; su relieve
   usa `CHICO` (resolución distinta en celular). Tampoco la vista «Ver ciudad»
   (`build3`, sin `prov`: es otra distribución, no la del mapa).
5. Murallas, torres, puertas dibujadas, muelles, faro, grúas y corrales: se
   colocan después del corte; siguen en `tacMuros` / `s.puertas`. Las murallas
   consumen azar al caer (brechas): no se pueden adelantar sin mover cultivos.
6. `item()` del palacio sigue usando la caja fija `24·kp` (no el pie); no se cambió.
7. `pruebas/huellas-g3-pies.cjs` (sin versionar) es el script de exploración que
   sacó la tabla `PIE`; se puede borrar.


## B34 / G3E-F · integración piloto de Pre
- Sólo `?solidos=G3` en Pre, modo solitario, piloto de asedio de ciudad interior de un anillo. No NET, campaña, doble anillo ni costa.
- Plano precalculado por ciudad al acercarse el ejército; fallback central sincrónico, caché deduplicada y limitada en ciudad.js. No copiar el plano en escenas comunes: modo hueco o qaPlano explícito.
- Se conservan muro y agua; se desvía o corrige el destino sólido. Restricción de cuerda del tick evita el recorte visual en las esquinas; no se usa el hueco estratégico para bloquear el interior táctico.
- Prueba sintética: 68 controles, sin fallas. Plan y huellas: 1413 + 1241.
- `G3E=asedio B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu`: Kelias real (43–44 edificios), plano en 263–528 ms en pruebas locales, orden sobre palacio corregida, recorrido hacia calle en 8 ticks, distancia final 0; victorias manual y automática con brecha, captura y recarga, retirada sin salto.
- Sin flag: B28/B29, costa, muros, guardado, consolidación, Beldun (151 ciudades) pasan. No se declara resuelto para otros tipos de ciudad ni se activa por defecto.
