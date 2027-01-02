// G1 · Contrato estático de coherencia de LOD (sin navegador):   node pruebas/lod-g1.cjs
// La imagen lejana (armar con seguir.foto) y la escena viva tienen que gastar el mismo azar.
// Cada línea de relieve()/armar() que mencione la foto tiene que estar en la lista de abajo, con su motivo,
// y no puede llamar a rnd/U/elige salvo la de los botes. La prueba de coordenadas y colisiones es lod-g1-costa.cjs.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), src = fs.readFileSync(path.join(raiz, 'ciudad3.js'), 'utf8'), mun = fs.readFileSync(path.join(raiz, 'mundo.js'), 'utf8');
let mal = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FALLA ') + m); if (!c) mal++; };

for (const [n, t] of [['ciudad3.js', src], ['mundo.js', mun]]) { try { new Function(t); ok(true, n + ' compila'); } catch (e) { ok(false, n + ' compila: ' + e.message); } }

const ini = src.indexOf('async function relieve('), fin = src.indexOf('s.foto = foto;', ini);
ok(ini > 0 && fin > ini, 'se encuentran relieve() y armar()');
const lineas = src.slice(ini, fin).split('\n');

// Ramas por foto conocidas. Ninguna gasta azar salvo los botes, que gastan lo mismo en las dos escenas.
const PERMITIDAS = [
  [/if\(window\.M57 && C\.seguir\.foto\)\{$/, 'relieve M57: reordena vértices, misma altura'],
  [/const foto = !!C\.seguir\.foto;/, 'lee el modo'],
  [/if \(!foto\) A = await gentes\(/, 'sólo carga hojas de gente; A.k es el mismo (prototipo)'],
  [/else if \(mar\) \{ const b0 = .* if \(foto\) \{ s\.movil\.length = b0\[0\]; s\.mastil\.length = b0\[1\]; s\.humo\.length = b0\[2\]; \} \}$/, 'botes: mismo recorrido, la foto los quita después'],
  [/const fotoCampo = window\.M57 && foto && !!CA;/, 'bandera M57'],
  [/const dp = fotoCampo && !ocup\.length && !FR\.length \? new Float32Array\(N\)\.fill\(400\) : await medirDistancia\(/, 'atajo M57: máscara vacía = 400 en todo, sin azar'],
  [/if \(fotoCampo && !ce\.length\) dcf\.fill\(0\);/, 'atajo M57: sin campos idm=0 y dcf=0 igual, sin azar'],
  [/const dz = fotoCampo \? null :/, 'dz sólo se lee dentro de ciudad (dm<0); en campo no hay'],
  [/if\(fotoCampo\)\{$/, 'texturas M57 del suelo, sin azar'],
];
const AZAR = /\brnd\(\)|\bU\(|\belige\(/;
for (const [i, l] of lineas.entries()) {
  const t = l.trim(); if (!/foto/i.test(t) || t.startsWith('//')) continue; // comentarios: falso positivo, no ejecutan nada
  const p = PERMITIDAS.find(([re]) => re.test(t));
  ok(!!p, `línea ${i + 1} de relieve/armar con foto ${p ? '(' + p[1] + ')' : 'NO revisada: ' + t.slice(0, 120)}`);
  if (p && !/^botes/.test(p[1])) ok(!AZAR.test(t), `  sin azar en esa línea`);
}
ok(!/n < \(foto \?/.test(src), 'ningún bucle de azar con tope distinto para la foto');

// Caché: sólo las fotos con costa cambian de versión; el mar abierto y el interior siguen en v2.
ok(/const dk = \(G2 \? \[m, 'g2', q0, id, key, PPU, costaG1\(p\) \? 'v2g1' : 'v2'\] : \[m, id, key, PPU, costaG1\(p\) \? 'v2g1' : 'v2'\]\)\.join\('\|'\)/.test(mun), 'clave versionada sólo para costa; G2 conserva identidad');
ok(/const costaG1 = p => \{ if \(p\.mar\) return false;/.test(mun), 'mar abierto conserva su foto');
ok(/indexedDB\.open\(window\.M57\?'valdmora-fotos-m57':'valdmora-fotos', 1\)/.test(mun), 'misma base M57 (no se borra la caché)');

console.log(mal ? `G1 lod: ${mal} fallas` : 'G1 lod: todo bien'); process.exit(mal ? 1 : 0);
