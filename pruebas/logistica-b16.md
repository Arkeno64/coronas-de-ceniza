# Datos para caravanas y depósitos · B16
B16=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu

En solitario, consultar al abrir la ficha o al actualizar la logística B11. Evitar llamadas por fotograma. No guardar las vistas ni inferir rutas de caravana a partir de la distancia.

- deposito16(p) devuelve null para terceros. id, activo, horas restantes de consolidación, tropas quietas propias, min, asedio. Una guarnición provisional puede abandonar la base antes del plazo y desactivarla. No implica inventario local.
- suministro16(a) devuelve null para terceros. id de zona compartida, carga redondeada, cap, extra en grano por día para toda la zona, saltos efectivos limitados a 3 y obras para el recargo, neto diario del reino, reserva y base propia si existe. No sumar el extra por ejército ni restarlo de nuevo del neto. La red B11 no identifica un proveedor concreto.
- Respetar visibilidad y memoria B13 antes de representar datos en mapa. Sin destinos enemigos ni posiciones de caravanas en estas vistas.
