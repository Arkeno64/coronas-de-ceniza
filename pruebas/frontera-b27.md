# P0 · Muro provincial

Chrome local desde Jugar ya, semilla 1072035217, escenario controlado.
B27=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu

En la frontera 157 → 134, el escenario asigna una muralla de nivel 2 intacta
al lado de Umbral. El segmento se obtiene de sharedWallPts, a 25,12 unidades
del paso de pasoMuro. Se ordena a 26 lanceros atravesar la normal del segmento
en seco. La distancia firmada del centro pasa de −2,40 a +0,39 en el tercer
paso y provAt cambia de 157 a 134. La huella de tacDim es 9,19 × 4,22.
No es una medición de la captura del día 32 ni una prueba de GPU.

wallBlocks rechaza el acceso estratégico, pero tacMuros devuelve null fuera
de ciudades. La validación táctica de suelo permite la trayectoria seca.
Antes de publicar, validar segmentos de frontera en órdenes y desplazamientos
contra la geometría de sharedWallPts, con pasoMuro, permisos y brechas.
No confundir ese trabajo con la huella de las filas ni cambiar el renderer.

## B28 desde Pre 41b3e89, sin el balance de B27

Ejecutar B28=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu.
Cada caso restaura su partida aislada. La guardia de segmento sólo opera
en mando15. Comprueba el cambio de celda provincial y el cruce geométrico
contra el borde compartido, incluso si se salta una celda. Se frena en
el punto anterior. Para el paso se usa un radio lógico de 2 unidades
tácticas y permiso del dueño o alianza en cada lado fortificado. La rotura
corresponde a sharedWallPts.broken, no a los huecos decorativos.
No valida ancho visual ni colisiones con edificios individuales. La ciudad
de la pelea mantiene la colisión urbana B2. No se añade búsqueda de portón.

## B29 · Repliegue urbano separado

Añadir REPLIEGUE29=1 al comando. Tras seis pasos de asedio después de abrir
brecha, centroVivo antes de retreat da (1033.33,554.91) y armyPos después
da (1020.56,561.34), distancia 14.30. El caso falla deliberadamente si
supera 0.1. En retreat, invierte conserva el progreso estratégico congelado
y se borra tac. Aún hay que validar una ruta de salida desde el punto
táctico por la brecha, sin saltar sobre un edificio o pared. No proyectar
al centro ni inferir que el mismo fallo explica toda victoria.
La ocupación de edificios concretos no tiene aquí una máscara lógica
independiente de la escena. Falta reproducir el caso urbano de Emi.
