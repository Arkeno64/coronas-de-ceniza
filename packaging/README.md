# Valdmora: instaladores y tiendas

El juego sigue siendo el `index.html` de la raíz. Esta carpeta lo empaqueta sin tocarlo:

| Carpeta | Qué hace | Sale |
|---|---|---|
| `desktop/` | Electron + Steamworks (steamworks.js) | Windows `.exe` (instalador) y `.zip`, macOS `.dmg` universal (Intel y Apple), Linux `.AppImage`, `.deb`, `.tar.gz` |
| `mobile/` | Capacitor | Android `.apk` de prueba y `.aab` para Google Play; iOS para App Store / TestFlight |
| `steam/` | Plantillas de SteamPipe | Lo que se sube a Steam |
| `prepare.mjs` | Copia el juego, deja supabase-js local y quita el service worker | — |

## Compilar

Todo se compila en GitHub: **Actions > Apps > Run workflow** (o al crear una etiqueta `v0.2.0`).
Los instaladores aparecen como archivos descargables al final de la ejecución.

En tu computadora (Node 24):

```bash
cd packaging/desktop && npm ci && npm start          # abrir el juego en una ventana
npm run dist:win   # o dist:mac / dist:linux          # instaladores en packaging/desktop/dist
cd packaging/mobile && npm ci && npm run android:add && npx cap open android   # abre Android Studio
npm run ios:add && npx cap open ios                    # abre Xcode (solo en Mac)
```

Cada vez que cambie el juego, `npm run sync` en `mobile/` (o `npm run dist` en `desktop/`) toma el `index.html` nuevo.

## Lo que necesita tu mano

| Para | Qué | Costo | Secretos de GitHub (Settings > Secrets > Actions) |
|---|---|---|---|
| Steam | Cuenta de Steamworks, pago por app, App ID y 3 depots | USD 100 por juego (se recupera tras USD 1.000 de ventas) | — (la subida se hace con `steamcmd`, ver `steam/README.md`) |
| Google Play | Cuenta de desarrollador y verificación de identidad | USD 25 una vez | `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` |
| App Store | Apple Developer Program | USD 99 al año | `APPLE_TEAM_ID`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`, `APPLE_API_KEY_P8` |
| macOS fuera de Steam sin avisos | Certificado "Developer ID Application" (incluido en Apple Developer) + notarización | incluido | `MAC_CSC_LINK` (.p12 en base64), `MAC_CSC_KEY_PASSWORD` + los `APPLE_API_*` |
| Windows sin aviso de SmartScreen | Certificado de firma de código (opcional; Steam no lo exige) | ~USD 100-400 al año | `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` |
| Fichas de tienda | Capturas, icono 1024, tráiler, textos, política de privacidad (ya está `privacidad.html`), clasificación por edades | — | — |

Clave de Android (una sola vez, guárdala bien; con Play App Signing se puede reemplazar si se pierde):

```bash
keytool -genkey -v -keystore valdmora-upload.jks -alias valdmora -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 valdmora-upload.jks   # esto va en ANDROID_KEYSTORE_BASE64
```

## Pendientes conocidos

- **Inicio de sesión en las apps.** En escritorio el juego usa la misma dirección que la web, así que "Jugar sin cuenta" y Supabase funcionan, pero Google no deja iniciar sesión dentro de ventanas embebidas y el enlace por correo abre el navegador. En móvil pasa lo mismo. Solución prevista: abrir el login en el navegador del sistema y volver con un enlace profundo (`valdmora://`), o usar la cuenta de Steam en la versión de Steam.
- **Apple y juegos web:** Apple acepta apps Capacitor, pero pide que se sientan nativas (sin enlaces a "la versión web", con compras dentro de la app si se vende algo). Habrá que esconder esos textos cuando `window.VALDMORA_APP` es verdadero.
- **Logros de Steam:** el puente `window.valdmoraSteam.achievement(id)` ya existe; falta decidir los logros y llamarlos desde el juego.
