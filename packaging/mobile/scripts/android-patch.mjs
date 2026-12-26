// Ajusta el proyecto Android que genera Capacitor (android/ no se guarda en el repo):
//  - el enlace com.valdmora.game://auth vuelve a la app después de entrar con Google o con el correo
//  - versionCode / versionName (VALD_VERSION_CODE y VALD_VERSION_NAME, o los de package.json)
//  - nombre visible "Valdmora"
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'capacitor.config.json'), 'utf8'));
const pkg = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));
const scheme = cfg.appId;

const manPath = join(here, 'android/app/src/main/AndroidManifest.xml');
let man = readFileSync(manPath, 'utf8');
if (!man.includes(`android:scheme="${scheme}"`)) {
  const filter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="${scheme}" android:host="auth" />
            </intent-filter>
`;
  const i = man.indexOf('</activity>');
  if (i < 0) throw new Error('No encontré </activity> en AndroidManifest.xml');
  man = man.slice(0, i) + filter.trimStart().replace(/^/, '    ') + '        ' + man.slice(i);
  writeFileSync(manPath, man);
}

const code = process.env.VALD_VERSION_CODE || '1';
const name = process.env.VALD_VERSION_NAME || pkg.version;
const gPath = join(here, 'android/app/build.gradle');
let g = readFileSync(gPath, 'utf8');
g = g.replace(/versionCode \d+/, `versionCode ${code}`).replace(/versionName "[^"]*"/, `versionName "${name}"`);
writeFileSync(gPath, g);

console.log(`Android listo: ${scheme}://auth, versión ${name} (${code})`);
