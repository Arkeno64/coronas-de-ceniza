// Valdmora para escritorio (Windows, macOS, Linux) con Electron.
// El juego se sirve desde los archivos locales pero con el origen https://valdmora.com,
// así las partidas guardadas, Supabase y el regreso del inicio de sesión usan la misma dirección que la web.
const { app, BrowserWindow, protocol, net, shell, ipcMain, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const HOST = 'valdmora.com';
const WEB = path.join(__dirname, 'web');

// --- Steam (opcional) -------------------------------------------------------
// Se activa cuando hay un App ID: la variable SteamAppId (Steam la pone al lanzar el juego), steam_appid.txt junto al ejecutable
// o la variable VALDMORA_STEAM_APPID. Sin Steam el juego funciona igual.
let steam = null;
function steamAppId() {
  const env = process.env.VALDMORA_STEAM_APPID || process.env.SteamAppId;
  if (env) return Number(env);
  for (const p of [path.join(path.dirname(process.execPath), 'steam_appid.txt'), path.join(__dirname, 'steam_appid.txt')]) {
    try { const n = Number(fs.readFileSync(p, 'utf8').trim()); if (n) return n; } catch { }
  }
  return 0;
}
function initSteam() {
  const id = steamAppId();
  if (!id) return;
  try {
    const sw = require('steamworks.js');
    steam = sw.init(id);
    sw.electronEnableSteamOverlay();
    console.log('Steam listo para', steam.localplayer.getName());
  } catch (e) { console.warn('Steam no disponible:', e.message); steam = null; }
}
// --- rendimiento -----------------------------------------------------------
// En compus con dos placas (notebooks con gráfica dedicada) pedir la dedicada, usar la GPU aunque el
// driver esté en la lista negra de Chromium y rasterizar el canvas en la GPU.
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
// sin la marca "Electron" en el agente: Google no deja iniciar sesión desde apps que la llevan
app.userAgentFallback = app.userAgentFallback.replace(/\s?(Electron|valdmora)\/\S+/gi, '');

// Steam necesita sus ajustes antes de que arranque Electron
initSteam();
// En Linux, dentro del runtime de Steam, el sandbox de Chromium no puede usar setuid: se desactiva solo ahí
if (process.platform === 'linux' && (steam || process.env.SteamAppId)) app.commandLine.appendSwitch('no-sandbox');

ipcMain.handle('app:gpu', () => ({ status: app.getGPUFeatureStatus(), ua: app.userAgentFallback }));
ipcMain.handle('steam:info', () => steam ? { ok: true, name: steam.localplayer.getName(), lang: steam.apps.currentGameLanguage() } : { ok: false });
ipcMain.handle('steam:achievement', (_e, name) => { try { return !!steam && steam.achievement.activate(String(name)); } catch { return false; } });
ipcMain.handle('steam:clearAchievement', (_e, name) => { try { return !!steam && steam.achievement.clear(String(name)); } catch { return false; } });

// --- servir el juego -------------------------------------------------------
// Archivos locales con su tipo y con rangos (la música mp3 los usa); lo que no está en la app
// (páginas de privacidad, términos…) se abre en el navegador, y lo demás vuelve al juego.
const WEB_PAGES = /^\/(privacy|terms|refunds|pricing|game|juego|jogo|portales)(\/|$|\.html)/;
function serveLocal(req) {
  const u = new URL(req.url);
  const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.normalize(path.join(WEB, rel));
  if (file.startsWith(WEB) && fs.existsSync(file) && fs.statSync(file).isFile()) return net.fetch(pathToFileURL(file).toString(), { headers: req.headers });
  if (req.method === 'GET' && WEB_PAGES.test(u.pathname)) { shell.openExternal(req.url); return new Response(null, { status: 204 }); }
  return net.fetch(pathToFileURL(path.join(WEB, 'index.html')).toString());
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 600,
    backgroundColor: '#1d1610', title: 'Valdmora', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: true },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  // enlaces externos (p. ej. la web o la política de privacidad) en el navegador del sistema
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (_e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) win.setFullScreen(!win.isFullScreen());
  });
  win.loadURL(`https://${HOST}/`);
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
  // el resto de https (Supabase, Google, fuentes) va a internet como siempre
  protocol.handle('https', req => new URL(req.url).hostname === HOST ? serveLocal(req) : net.fetch(req, { bypassCustomProtocolHandlers: true }));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
