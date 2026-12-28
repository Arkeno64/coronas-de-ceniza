// Valdmora: copia el juego web (raíz del repo) a una carpeta lista para empaquetar.
// Uso: node packaging/prepare.mjs <destino>
//  - copia index.html, i18n.js, ciudad.js, snd.js, casas.js, img/ e iconos
//  - descarga supabase-js y lo deja local (el juego abre sin internet; las cuentas lo usan si hay red)
//  - desactiva el service worker (en la app de escritorio/móvil no hace falta y puede dejar versiones viejas en caché)
// El juego detecta solo que corre en la app de Android (VALD_APP en index.html): oculta compras y cambia el login.
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dest = resolve(process.argv[2] || join(root, 'packaging', 'build', 'web'));
// lo que el juego carga en tiempo de ejecución (el 3D y las páginas web se quedan en valdmora.com)
const FILES = ['index.html', 'i18n.js', 'ciudad.js', 'ciudad3.js', 'ejercitos.js', 'mundo.js', 'snd.js', 'casas.js', 'campana', 'musica', 'manifest.webmanifest', 'favicon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'img'];

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
// atlas del mapa y de las tropas (arte/mapa.*.js, arte/tropas.*.js)
if (!FILES.includes('arte')) FILES.push('arte');
for (const f of FILES) {
  if (!existsSync(join(root, f))) throw new Error('Falta ' + f + ' en la raíz del repo');
  cpSync(join(root, f), join(dest, f), { recursive: true });
}

let html = readFileSync(join(dest, 'index.html'), 'utf8');

// supabase-js local
const m = html.match(/<script src="(https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[^"]+)"><\/script>/);
if (m) {
  // primero el paquete npm (dependencia de desktop/ y mobile/), si no, el CDN
  let local = null;
  try { local = createRequire(join(process.cwd(), 'package.json')).resolve('@supabase/supabase-js/dist/umd/supabase.js'); } catch { }
  if (local) cpSync(local, join(dest, 'supabase.min.js'));
  else {
    const res = await fetch(m[1]);
    if (!res.ok) throw new Error('No se pudo descargar supabase-js: ' + res.status);
    writeFileSync(join(dest, 'supabase.min.js'), Buffer.from(await res.arrayBuffer()));
  }
  html = html.replace(m[0], '<script src="supabase.min.js"></script>');
}

// sin service worker
const sw = html.replace(/'serviceWorker' in navigator && \(/g, "false && (");
if (sw === html) console.warn('Aviso: no encontré el registro del service worker');
html = sw;


writeFileSync(join(dest, 'index.html'), html);
console.log('Juego preparado en', dest);
