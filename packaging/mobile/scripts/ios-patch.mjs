// Ajusta el proyecto iOS que genera Capacitor (ios/ no se guarda en el repo):
//  - el enlace com.valdmora.game://auth vuelve a la app después de entrar con Google o con el correo
//  - nombre visible "Valdmora", sin cifrado propio (evita la pregunta de exportación en cada subida)
//  - versión (VALD_VERSION_NAME o package.json) y número de compilación (VALD_VERSION_CODE)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'capacitor.config.json'), 'utf8'));
const pkg = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));
const scheme = cfg.appId;

const plistPath = join(here, 'ios/App/App/Info.plist');
let pl = readFileSync(plistPath, 'utf8');
const add = (key, xml) => {
  if (pl.includes(`<key>${key}</key>`)) return;
  const i = pl.lastIndexOf('</dict>');
  pl = pl.slice(0, i) + `\t<key>${key}</key>\n\t${xml}\n` + pl.slice(i);
};
add('CFBundleURLTypes', `<array>\n\t\t<dict>\n\t\t\t<key>CFBundleURLName</key>\n\t\t\t<string>${scheme}</string>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array>\n\t\t\t\t<string>${scheme}</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>`);
add('ITSAppUsesNonExemptEncryption', '<false/>');
pl = pl.replace(/(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/, `$1${cfg.appName}$2`);
writeFileSync(plistPath, pl);

const code = process.env.VALD_VERSION_CODE || '1';
const name = process.env.VALD_VERSION_NAME || pkg.version;
const pbx = join(here, 'ios/App/App.xcodeproj/project.pbxproj');
let p = readFileSync(pbx, 'utf8');
p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${name};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${code};`);
writeFileSync(pbx, p);

console.log(`iOS listo: ${scheme}://auth, versión ${name} (${code})`);
