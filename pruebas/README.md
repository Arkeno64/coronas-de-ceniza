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

**No cubre:** multijugador, cuentas y nube reales, pagos, el mapa 3D, sonido ni el rendimiento. Tampoco reemplaza
probar en un teléfono de verdad.
