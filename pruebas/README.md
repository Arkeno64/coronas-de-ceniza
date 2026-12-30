# Prueba automática del juego

Juega una partida corta en tamaño compu (español) y celular (inglés): menú, partida nueva, tocar el mapa,
reclutar, fundar una ciudad, decidir un evento, comerciar, mandar un espía, guardar, recargar la página y Continuar. Tarda cerca de un minuto. Falla si algún paso no funciona, si hay
errores de JavaScript, si falta un archivo, si aparece «undefined», «NaN» o «[object Object]», o si algo
se sale del ancho de la pantalla.

    cd pruebas && npm ci     # solo la primera vez; además hace falta playwright con Chromium
    node jugar.cjs           # las dos pantallas
    node jugar.cjs celular   # solo una

Las capturas quedan en `pruebas/capturas/`; si algo falla, la del momento es `*-fallo.jpg`.
La prueba no se conecta a internet: no toca Supabase, ni las métricas, ni el ranking.

**Cuándo corre:** solo en cambios grandes. En GitHub corre sola si el PR cambia 80 líneas o más del código
del juego, o si se le pone la etiqueta `probar`. En cambios chicos no hace falta correrla.

**Agregar un paso:** sumar una entrada al objeto `pasos` de `jugar.cjs`. Usar los botones reales
(`tocar('#id')`) y buscar por id o `data-*`, no por texto, porque la prueba corre en dos idiomas.

**No cubre:** multijugador, cuentas y nube reales, pagos, el mapa 3D, sonido ni el rendimiento en la prueba estándar. Tampoco reemplaza
probar en un teléfono de verdad.

## Rendimiento del mapa

Para comparar versiones, ejecutá las pantallas por separado en el mismo equipo, sin otras pruebas simultáneas.
Con Chrome instalado en macOS se puede medir así desde la raíz del repositorio.

    CHROME=1 MEDIR=1 RETINA=1 node pruebas/jugar.cjs compu
    CHROME=1 MEDIR=1 node pruebas/jugar.cjs celular

Sin CHROME se usa Chromium de Playwright. Con SIN_COMPRESOR=1 se prueba la ruta sin compresión en segundo plano.
Cada ejecución empieza en un contexto nuevo. La medición de espera llega hasta después del fundido y de cerrar el objetivo.
El recorrido mueve la cámara durante 90 ciclos por tramo. Arranca pausado y activa el reloj en el segundo tramo.
Termina con arrastre y rueda reales del navegador. Se informan cuadros del juego por segundo, percentil 95 y máximo
en milisegundos, intervalos de más de 50 ms, tareas largas y errores. Los cuadros pendientes al finalizar un tramo
pueden completarse al soltar el zoom. El archivo exige que se vacíe la cola al terminar los gestos.
La prueba corre con recursos locales y mide intervalos de dibujo del juego, sin incluir el tiempo de descarga del servidor
ni confirmar la presentación física de cada cuadro en pantalla. La pantalla móvil es emulada.

Para comprobar que se pueden leer las imágenes de terreno después de jugar, usá
`CHROME=1 CACHE_MAPA=1 node pruebas/jugar.cjs`. Se inspeccionan hasta seis imágenes antes de recargar.
La última prueba reúne ocho ejércitos en una capital local y comprueba pérdidas, formación y cantidades válidas
después de 40 pasos de combate. No prueba el equilibrio de las facciones ni las partidas en línea.

### Nitidez del mapa

Para repetir el recorrido en Chrome con mundos de 230 y 684 provincias, ejecutar desde la raíz del proyecto.

```sh
CHROME=1 DETALLE=1072362209 node pruebas/jugar.cjs
CHROME=1 DETALLE=3220149897 node pruebas/jugar.cjs
```

La primera línea de cada dispositivo registra provincias, semilla y milisegundos desde omitir el tutorial hasta terminar la entrada. Luego se recorre una provincia neutral lejana, la capital, la misma provincia y dos escalas. Cada fila contiene zoom, velocidad, ms hasta la selección, ms hasta completar el terreno conocido visible con 150 ms de estabilidad, piezas pendientes, fotogramas del juego por segundo, p95 del intervalo en ms y MB de imágenes del mapa. Los contadores se inyectan solo en el servidor de prueba. El recorrido centra la cámara y llama al controlador del mapa, por lo que excluye la latencia del sistema de entrada. La medición cubre el fondo regional y excluye la composición final de la GPU y los modelos de ciudad. Usar el mismo equipo y comparar varias rondas.
