# B19 · Datos de cicatrices para Claude · #42

Solo piloto ?prueba=B15 en Pre, solitario. Consultar window.Niebla13?.cicatrices?.() ?? [] al abrir la capa, cambiar visión o cerrar una batalla. Son copias efímeras del registro state.battles existente, limitado a 80 entradas. No hay marcadores nuevos ni cambios al terreno. No persistir otra lista ni guardar resultados en texturas estáticas. Al cambiar de partida o perder visión descartar toda copia local.

Cada elemento expone id de batalla en esta partida, provincia, x e y del último contacto registrado en coordenadas del mapa, inicio en horas de juego, bajas totales redondeadas y fuente (ruta o frente). Es el punto lógico de encuentro, no la posición de cada baja. Usar id para asociar el efecto al marcador existente. No añadir otro icono, ni inferir tipo de daño, incendios, duración o bando. El icono actual tiene desplazamiento de pantalla que no se aplica al terreno.

Solo grandes batallas resueltas con bajas >= 12, posición terrestre en la provincia confirmada y procedencia comprobable. Sin reconstrucción retroactiva, centros provinciales aproximados, encuentros en agua ni cierres forzados. Con niebla se exige observación durante el combate y al cierre, y visión actual. No dibujar en zonas exploradas sin visión. No usar el historial completo como alternativa. Sin soporte NET ni campaña.

Prueba aislada desde Jugar ya en Chrome automatizado con B19=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu.
