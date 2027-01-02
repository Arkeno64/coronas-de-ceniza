# B29 · Salida urbana y reproducción del palacio

Chrome local, Jugar ya, semilla 1072035217.
B29=1 B28=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu

En el asedio de Kelias, seis pasos después de reanudar, invierte cambiaba
a la ruta estratégica congelada a 14,30 unidades. En el frente urbano B14
del atacante en marcha, salida29 conserva el centro vivo y busca conectar
por la brecha con esa ruta. Si no encuentra paso rechaza la retirada
antes de aplicar pérdidas. Si se cierra durante el trayecto, puede quedar
en espera hasta recuperar una salida. Mientras sale no admite otra marcha.
El guardado conserva los puntos restantes. No modifica la retirada de una
guarnición estacionada, los encuentros de camino o los casos fuera de B14.

## Pendiente para Claude · huellas duras

En pruebas/asedio-b14.cjs el modo palacio da a lanceros defensores la orden
local (0,0) durante preparación. Alcanzaron distancia cero en Kelias.
En ciudad3.js armar usa PAL=[0,0] para la capital sin dársena. El dato
confirma coincidencia con el ancla, sin medir la silueta en GPU.
tacMuros comprueba anillos y accesos. s.poblar.pisa depende de la escena
y mezcla edificios con otros obstáculos. No usarla para simular.

Se necesita un plano determinista independiente de cámara y LOD, con
polígonos sólidos de edificios principales y pasos libres en coordenadas
locales (x respecto de citySite, y respecto de citySite dividido por CY).
Excluir árboles y decoración. Compartir la distribución ya generada, sin
consumir azar adicional. Validar segmentos y destinos de despliegue,
ataque y salida contra el mismo plano, incluidos guardados sin escena.
