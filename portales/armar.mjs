// Arma las versiones de Valdmora para portales de juegos a partir del index.html de la web.
//   node portales/armar.mjs itch  <carpeta de salida>
//   node portales/armar.mjs crazy <carpeta de salida>
// Los portales muestran el juego dentro de un iframe suyo: ahí no funciona el inicio de sesión con Google y
// varios prohíben cuentas, pagos y enlaces propios. Sin la librería de Supabase el juego ya funciona solo
// (guardado local, sin ranking, tienda ni multijugador), así que alcanza con sacar etiquetas y ajustar detalles.
//   itch:  conserva las métricas anónimas (source=itch) y el enlace a valdmora.com.
//   crazy: sin métricas ni enlaces, con el SDK de CrazyGames (inicio y pausa de juego, silenciar).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [portal, salida] = process.argv.slice(2);
if (!['itch', 'crazy'].includes(portal) || !salida) { console.error('Uso: node portales/armar.mjs itch|crazy <carpeta de salida>'); process.exit(1); }
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), dir = join(resolve(salida), portal);
let html = readFileSync(join(raiz, 'index.html'), 'utf8');

// cada cambio tiene que encontrar su texto exactamente una vez: si el juego cambió, se corta acá y no sale un paquete roto
function cambiar(que, busca, pone) {
  const n = typeof busca === 'string' ? html.split(busca).length - 1 : (html.match(new RegExp(busca.source, busca.flags + 'g')) || []).length;
  if (n !== 1) throw new Error(`«${que}» apareció ${n} veces (se esperaba 1): revisar portales/armar.mjs`);
  html = html.replace(busca, () => pone);
}

cambiar('Tag Manager', /<script async src="https:\/\/www\.googletagmanager\.com[^>]*><\/script>\s*<script>\s*window\.dataLayer[\s\S]*?<\/script>/, '');
cambiar('Tag Manager sin JS', /<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->/, '');
cambiar('datos para buscadores', /<link rel="canonical"[\s\S]*?<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
cambiar('texto para buscadores', /<div class="seo-intro">.*?<\/div>/, '');
cambiar('aviso sin JS', / or read <a href="\/game\/"[^>]*>how to play<\/a>/, '');
cambiar('manifest', '<link rel="manifest" href="manifest.webmanifest">', '');
cambiar('service worker', "if ('serviceWorker' in navigator &&", 'if (false &&');
cambiar('instalar como app', 'can: () => !standalone() && (!!prompt || ios),', 'can: () => false,');
cambiar('librería de Supabase', /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase[^>]*><\/script>/, '');

let css = '.yabout,.yabout+.ysep,.ylogo+.ysep{display:none!important}', fin = '';
if (portal === 'itch') {
  cambiar('origen de las métricas', 'let utm = {}; try {', "let utm = { source: 'itch' }; try {");
  cambiar('botón de cuenta', "l.addEventListener('click', () => window.ONLINE.login(ov))", "l.addEventListener('click', () => open('https://valdmora.com/?utm_source=itch', '_blank', 'noopener'))");
  // invitación a seguir la partida en la web (itchNotice, itchEnd). WEB=<dirección> cambia el destino, para probar
  cambiar('destino de la invitación', 'var VALD_VER=', `var VALD_ITCH=${JSON.stringify(process.env.WEB || 'https://valdmora.com/')},VALD_VER=`);
  cambiar('enlace al juego', '<a href="https://valdmora.com" target="_blank"', '<a href="https://valdmora.com/?utm_source=itch" target="_blank"');
} else {
  cambiar('métricas', /<script>window\.CORONAS_CFG=\{.*?\};<\/script>/, '');
  css += '#loginBtn,.kcard.locked,.klock{display:none!important}.ylogo{pointer-events:none!important}';
  const I18N = `<script>document.write('<script src="i18n.js?' + VALD_VER + '"><\\/script>')</script>`;
  cambiar('SDK', I18N, '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>' + I18N);
  fin = `<script>
(async () => {
  const S = window.CrazyGames && window.CrazyGames.SDK; if (!S) return;
  try { await S.init(); } catch (e) { return; }
  if (S.environment === 'disabled') return;
  const ll = f => { try { f(); } catch (e) { } };
  // el portal puede pedir silencio: manda sobre el volumen del juego
  let mudo = false;
  const AC = window.AudioContext || window.webkitAudioContext;
  const callar = () => ll(() => { mudo = !!(S.game.settings && S.game.settings.muteAudio); (window.__acs || []).forEach(a => mudo ? a.suspend() : a.resume()); });
  ll(() => S.game.addSettingsChangeListener(callar)); callar(); setInterval(() => { if (mudo) callar(); }, 1000);
  // jugando = hay partida y el menú está cerrado
  let antes = false;
  setInterval(() => { const ov = document.getElementById('overlay'), ya = typeof playing !== 'undefined' && !!playing && !!ov && ov.hidden; if (ya !== antes) { antes = ya; ll(() => ya ? S.game.gameplayStart() : S.game.gameplayStop()); } }, 500);
})();
</script>`;
  // se anotan los contextos de audio que crea el juego para poder silenciarlos
  cambiar('inicio del cuerpo', '</script></head><body>', `</script><script>window.__acs=[];for(const k of ['AudioContext','webkitAudioContext']){const A=window[k];if(A)window[k]=class extends A{constructor(...a){super(...a);window.__acs.push(this);}};}</script></head><body>`);
}
// la web guarda al abrir el menú y al salir solo si está la parte online: acá se guarda siempre que se deja la página
fin += `<script>
(() => {
  const guardar = () => { try { if (typeof playing !== 'undefined' && playing && state && !state.over) save(); } catch (e) { } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardar(); });
  addEventListener('pagehide', guardar);
})();
</script>`;
cambiar('estilos del portal', '</head><body>', `<style>${css}</style></head><body>`);
cambiar('cierre', /<\/body><\/html>\s*$/, `${fin}</body></html>\n`);

rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
mkdirSync(join(dir, 'img'));
writeFileSync(join(dir, 'index.html'), html);
for (const f of ['i18n.js', 'ciudad.js', 'ciudad3.js', 'ejercitos.js', 'mundo.js', 'snd.js', 'favicon.png', 'apple-touch-icon.png', 'img/agua_rio.webp']) copyFileSync(join(raiz, f), join(dir, f));
for (const d of ['img/tienda', 'img/gala', 'img/fin', 'img/centros', 'img/ciudad', 'img/ciudad3', 'img/ejercitos', 'img/prov', 'img/escudo', 'img/gnomo', 'img/espias', 'img/conq', 'img/arte', 'img/menu', 'img/tropas', 'arte', 'campana', 'musica']) cpSync(join(raiz, d), join(dir, d), { recursive: true }); // arte de la Tienda y de las pantallas finales
console.log(`${portal}: listo en ${dir} (${(html.length / 1e6).toFixed(1)} MB de index.html)`);
