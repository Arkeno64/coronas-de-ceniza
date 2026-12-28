# Valdmora

Versión web del juego (un solo index.html). Se publica en valdmora.com (valdmora.online, www y la dirección vieja corone.emilianomaza.com redirigen allí).

## Preprod y producción

- `main` es producción: lo que se publica en valdmora.com.
- `preprod` es la versión de prueba: se publica en https://pre.valdmora.com, que pide usuario y contraseña y no se indexa.
- Todo cambio sale de `preprod` y su PR apunta a `preprod`. Se publica en pre.valdmora.com y se prueba ahí.
- Para pasar a producción: PR de `preprod` a `main` con **merge commit** (no squash, así las ramas no se separan) y título `vNNN: …`. Después se publica valdmora.com.
- Un arreglo urgente puede ir directo a `main`; enseguida se fusiona `main` en `preprod`.
- En pre.valdmora.com (`VALD_PRE` en index.html) no se mandan métricas, no se anotan resultados en el ranking y no se puede comprar. Las cuentas y las partidas en la nube son las mismas que en producción.

## Música de terceros

- Introducción narrada de la campaña (`campana/intro/narrada-*.mp3`): fragmentos de «Into The Wilds», «Fate and Fortune» y «Memories Of Stone», de Scott Buckley (www.scottbuckley.com.au), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recortados y mezclados con la voz. El crédito aparece en la pantalla final de la introducción y no se puede quitar.
- Música épica de la partida (`musica/wilds|forge|fate|stone|summoning|juggernaut|mountains.mp3`): «Into The Wilds», «Song Of The Forge», «Fate and Fortune», «Memories Of Stone», «The Summoning», «Juggernaut» y «Path Through The Mountains», de Scott Buckley, CC BY 4.0, con el volumen emparejado. El crédito está en Configuración → Sonido y no se puede quitar.
- Música ambiental: `musica/absolution.mp3` es «Absolution», de Scott Buckley, CC BY 4.0, con el mismo crédito. El resto (`musica/tchaikovsky-*|brahms|grieg|beethoven.mp3`) son pasajes de grabaciones de Musopen, dominio público, con el volumen emparejado.
