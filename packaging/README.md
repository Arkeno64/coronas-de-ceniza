# Valdmora: app de Android (y escritorio para más adelante)

El juego sigue siendo el `index.html` de la raíz. Esta carpeta lo empaqueta sin copiarlo a mano:

| Carpeta | Qué hace |
|---|---|
| `mobile/` | App de Android con Capacitor 9 (id `com.valdmora.game`). iOS queda preparado pero sin probar. |
| `desktop/` | Electron + Steam (para cuando toque Steam). |
| `steam/` | Plantillas de SteamPipe. |
| `prepare.mjs` | Copia `index.html`, `i18n.js`, `snd.js`, `casas.js`, `img/` e iconos; deja supabase-js dentro de la app y quita el service worker. El 3D y las páginas web (precios, términos…) se quedan en valdmora.com. |

## Qué cambia dentro de la app

`index.html` detecta solo que corre en la app (`VALD_APP`) y:
- **no muestra compras** (créditos ni Corona) ni el enlace a Precios. Los créditos que se ganan jugando y las compras hechas en la web siguen valiendo.
- **entra con Google o con el correo por el navegador del sistema** y vuelve a la app con `com.valdmora.game://auth`.
- abre en el navegador los enlaces a valdmora.com (privacidad, términos, sobre el juego) y usa `https://valdmora.com/?sala=…` en las invitaciones.

En la web no cambia nada.

## Compilar

GitHub: **Actions > Apps > Run workflow** (o una etiqueta `v1.0.0`). Del trabajo **Android** sale:
- `app-debug.apk`: se instala directo en un teléfono para probar.
- `app-release.aab`: lo que se sube a Google Play (solo si están los secretos de la clave, ver abajo).

Cada ejecución sube el `versionCode` (número de ejecución); Google Play exige que crezca en cada subida.

En una compu (Node 24, Android Studio): `cd packaging/mobile && npm ci && npm run android:add && npx cap open android`.

## Pasos antes de publicar en Google Play

1. **Supabase > Authentication > URL Configuration > Redirect URLs:** agregar `com.valdmora.game://auth`. Sin esto, entrar con Google desde la app vuelve a la web.
2. **Borrar cuenta:** Google pide que quien crea una cuenta en la app pueda borrarla desde la app y desde una página web ([política](https://support.google.com/googleplay/android-developer/answer/13327111)). El juego todavía no lo tiene.
3. **Cuenta de Google Play Console** (USD 25 una vez). Con cuenta personal nueva, prueba cerrada con al menos 12 personas durante 14 días seguidos antes de pasar a producción ([ayuda](https://support.google.com/googleplay/android-developer/answer/14151465)).
4. **Clave de subida** (una sola vez; con Play App Signing se puede reemplazar si se pierde):
   ```bash
   keytool -genkey -v -keystore valdmora-upload.jks -alias valdmora -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 valdmora-upload.jks
   ```
   Secretos en GitHub (Settings > Secrets and variables > Actions): `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`valdmora`), `ANDROID_KEY_PASSWORD`.
5. **Ficha de la tienda:** icono 512×512, gráfico destacado 1024×500, al menos 2 capturas de teléfono, descripción corta (80 caracteres) y larga en EN/ES/PT.
6. **Formularios de Play Console:** política de privacidad (`https://valdmora.com/privacy`), seguridad de los datos (cuentas con correo, partidas en la nube, métricas propias y Google Tag Manager), clasificación por edades (violencia de fantasía), anuncios: no, público objetivo (no infantil).

Nivel de API: Capacitor 9 compila para Android 17 (API 37); Google Play pide como mínimo API 36 en 2026 ([requisito](https://support.google.com/googleplay/android-developer/answer/11926878)).

## Escritorio y Steam

Ver `steam/README.md`. Las firmas de Windows y macOS son opcionales (`WIN_CSC_*`, `MAC_CSC_*`, `APPLE_*`).
