# B32 · Campamentos de ciudades transitables
Caso reportado: Cumbres de Beldun (id 69, semilla 3219773410, 619 provincias).
Reconstrucción aislada, no copia de la partida privada. El campamento original
(1572, 1004.222752) está sobre montaña. El nuevo nodo (1572, 1020.222752)
es transitable y pertenece a la misma zona de influencia. No cambia terreno,
murallas ni la zona de conquista. Un nuevo ataque al mismo destino permite
recuperar un campamento antiguo inválido o periférico, exclusivamente con orden
explícita, sin combate, sin muralla cerrada y sin bloquear la retirada.
Una llegada por brecha conserva su posición interior y usa el nodo seguro para
comprobar el área. El panel muestra asedio real o el motivo de detención.
 
Prueba de regresión Chrome:
BELDUN=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu
- Llegada ordinaria por ruta, campamento válido, asedio y conquista.
- Campamento antiguo inválido no conquista ni se recupera con muralla intacta;
  nueva orden retoma el asedio cuando la brecha existe.
- 151 ciudades de la misma semilla: 18 nodos corregidos; 0 inválidos.
- B28/B29: murallas, agua, retiradas, despliegue y continuidad de marcha.
