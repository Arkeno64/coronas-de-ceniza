# Valdmora

Versión web del juego (un solo index.html). Se publica en valdmora.com (valdmora.online, www y la dirección vieja corone.emilianomaza.com redirigen allí).

## Preprod y producción

- `main` es producción: lo que se publica en valdmora.com.
- `preprod` es la versión de prueba: se publica en https://pre.valdmora.com, que pide usuario y contraseña y no se indexa.
- Todo cambio sale de `preprod` y su PR apunta a `preprod`. Se publica en pre.valdmora.com y se prueba ahí.
- Para pasar a producción: PR de `preprod` a `main` con **merge commit** (no squash, así las ramas no se separan) y título `vNNN: …`. Después se publica valdmora.com.
- Un arreglo urgente puede ir directo a `main`; enseguida se fusiona `main` en `preprod`.
- En pre.valdmora.com (`VALD_PRE` en index.html) no se mandan métricas, no se anotan resultados en el ranking y no se puede comprar. Las cuentas y las partidas en la nube son las mismas que en producción.
