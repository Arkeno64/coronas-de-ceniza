# B12 · Identidad del mando

En el piloto de Pre ?prueba=B15, solitario fuera de campaña, a.mando12
identifica al general dentro de la partida. state.generales12[id] guarda
nombre, casa, pueblo (clave de raza), relato (índice de los cuatro orígenes
existentes del Gran Cerrojo) y puesto (nombre observado al asumir el mando
en tierra propia, nunca lugar de nacimiento). Si falta evidencia, puesto es null.
El texto localizado se compone en ficha12(a) para la ficha propia.
En partidas previas se conserva origenGeneral y se registra la identidad
al consultar la ficha o transferir el mando. Se guarda con el próximo guardado.
La legión que se divide conserva el mando y la nueva obtiene identidad al ascender.
En la unión se transfiere la clave del mando elegido por genMix y se conserva
el registro anterior. Este registro no prueba victorias, parentescos ni muertes.

Para arte, reutilizar genPic(a) y a.av de la ficha propia. No exponer el
registro global en capas de mapa ni resolver un retrato por nombre solamente.
No hay cambios a habilidades, retratos, crónicas ni reglas. Las crónicas
anteriores siguen identificando por nombre, sin atribución retroactiva por ID.

Desde pruebas aisladas de Jugar ya ejecutar
`B12=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu`.
Repetir con B18 en lugar de B12 para la batalla y su historial.
