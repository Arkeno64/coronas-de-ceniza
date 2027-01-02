# B31 · Cosméticos pausados hasta representación 3D

Pre: `CHROME=1 B24=normal SHOP31=1 RAPIDA=1 node pruebas/jugar.cjs compu`.
No se eliminan artículos ni IDs. Se ocultan los artículos de `estela:` y `gala:` sin compra previa, sus secciones si están vacías y los lotes que los incluyan. Compradores existentes conservan uso/quitar. Estandarte real `ejercito:gala` y demás cosméticos no cambian. `ONLINE.unlock` bloquea la venta por la interfaz, antes de llamar al RPC. Prueba exclusivamente con billetera simulada.

**Gate de Prod:** el servidor conserva el catálogo previo. Antes de publicar la release, verificar en el entorno autorizado que ambos tipos quedan inactivos para nuevas compras (el RPC `unlock_item` exige `active`; `equip_item` sólo verifica que esté en `wallet.unlocks`, por lo que no se pierde propiedad). Preparar/aprobar actualización de `shop_items.active` y verificar lotes y usuarios anteriores sin hacer compras reales. No ejecutar SQL sobre el catálogo compartido con producción desde Pre. Rehabilitar sólo al tener representación 3D y QA aprobado. No alterar precios, historiales, créditos ni nombres de IDs.
