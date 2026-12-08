# Subir Valdmora a Steam (SteamPipe)

1. En Steamworks crea la app y anota el **App ID** y los tres **Depot ID** (Windows, macOS, Linux).
2. Cambia `TU_APP_ID` y `TU_DEPOT_*` en `app_build.vdf` y en los `depot_*.vdf`.
3. En GitHub, Actions > Apps > Run workflow. Al terminar, descarga `steam-Windows`, `steam-macOS` y `steam-Linux`
   y descomprímelos en `content/windows/`, `content/mac/` y `content/linux/` (junto a estos archivos).
4. Con el SDK de Steamworks: `steamcmd +login TU_USUARIO +run_app_build ../packaging/steam/app_build.vdf +quit`
5. En Steamworks, en la ficha de la app, configura las opciones de lanzamiento:
   - Windows: `Valdmora.exe`
   - macOS: `Valdmora.app`
   - Linux: `valdmora` (marca "Steam Linux Runtime" como herramienta de compatibilidad)

El juego activa Steam solo cuando Steam lo lanza (Steam pone la variable `SteamAppId`; también sirve un `steam_appid.txt` junto al ejecutable).
Para probar fuera de Steam: `VALDMORA_STEAM_APPID=480 ./valdmora` (480 es la app de pruebas de Valve).

Logros: crea los logros en Steamworks y, desde el juego, llama
`window.valdmoraSteam && valdmoraSteam.achievement('ID_DEL_LOGRO')`.
