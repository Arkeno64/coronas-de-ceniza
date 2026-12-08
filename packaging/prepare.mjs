// Valdmora: copia el juego web (raíz del repo) a una carpeta lista para empaquetar.
// Uso: node packaging/prepare.mjs <destino>
//  - copia index.html, snd.js, iconos y privacidad
//  - descarga supabase-js y lo deja local (el juego abre sin internet; las cuentas lo usan si hay red)
//  - desactiva el service worker (en la app de escritorio/móvil no hace falta y puede dejar versiones viejas en caché)
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dest = resolve(process.argv[2] || join(root, 'packaging', 'build', 'web'));
const FILES = ['index.html', 'snd.js', 'favicon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'privacidad.html'];

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
for (const f of FILES) if (existsSync(join(root, f))) cpSync(join(root, f), join(dest, f));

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
html = html.replace(/'serviceWorker' in navigator && \(/g, "false && (");

// marca para que el juego sepa que corre como app instalada
html = html.replace('<head>', '<head><script>window.VALDMORA_APP=true;</script>');

writeFileSync(join(dest, 'index.html'), html);
console.log('Juego preparado en', dest);
