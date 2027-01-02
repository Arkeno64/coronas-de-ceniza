# B22 · Cronología autorizada para #60

En Pre con ?prueba=B15 consultar `window.Niebla13?.cronica?.() ?? []`.
Sólo solitario sin campaña. Copias de hasta 80 hitos propios en orden
ascendente. Refrescar al abrir y al cambiar visión, jugador o partida.
No reutilizar resultados entre partidas. No consultar estado privado como
alternativa. Sin cámaras, animación ni narración.

- id identifica el hito en la partida. t son horas de simulación. n es el
  ordinal de su fuente para desempate, sin implicar causalidad entre fuentes.
- batalla procede de encuentros18. t indica inicio, gano indica victoria
  del bando propio. Un valor falso no acredita muerte ni retirada.
- conquista registra el cambio efectivo de propietario a favor del jugador.
  En ambos casos p es el ID provincial autorizado o null. No deducir punto
  de contacto, dueño histórico o nombre a partir del mapa actual.
- alianza registra una nueva alianza directa en makeAlliance. aliado es el
  identificador del otro reino en ese momento, sin estado diplomático actual.
- final recoge gano cuando la simulación declara el resultado en checkEnd.
  No cubre abandonos, finales de campaña ni partidas de red.

Se conservan 80 transiciones nuevas en hitos22 además de la fuente existente
B18. Sin reconstrucción desde textos de la bitácora, posesiones ni resultados
anteriores. Guardados sin B22 sólo aportan encuentros propios registrados.

Prueba con B22=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu.
Jugar ya con semilla fija, batalla B18 y captura. Alianzas controladas, niebla,
duplicados inyectados, recarga, reloj adelantado al límite de escaramuza y
final resuelto por stepSim. El límite se prueba con entradas sintéticas.
