# B21 · Cartografía conocida (#49)

En el piloto de Pre ?prueba=B15, solitario sin campaña, consultar
`window.Niebla13?.cartografia?.(id) ?? null` al seleccionar una provincia
o cambiar la visión. Descartar copias al cambiar de partida, jugador o visión.
Devuelve null si falta evidencia. Nunca completar con la provincia viva.

La copia contiene id, estado (visible o explored), hora de observación en horas
de juego, tipo y etiqueta localizada de TRAITS (ES/EN/PT). En explored
mostrar como última observación. Los tipos santuario, paso y puerto proceden
del rasgo provincial generado. No identifican un pueblo, fundador o religión.
No deducirlos del nombre, dueño ni capital. No se agregan gráficos.

La memoria B13 guarda sólo hito21 cuando procede. Una memoria antigua
sin esa clave requiere observar otra vez. Sin niebla se consulta el estado actual.
Sin soporte NET. No hay migración ni índice geográfico adicional.

Prueba desde Jugar ya con datos controlados tras el arranque:
`B21=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu`.
