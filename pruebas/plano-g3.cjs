// G3 · Paridad del plano (CIUDAD3.plano, modo hueco) con la escena que dibuja ciudad3.armar.
// Corre ciudad3.js tal cual en node: lienzo 2D por software (el mismo para las dos corridas), WebGL de mentira y las piezas reales
// de img/ciudad3. Compara el plano hueco contra s.plano y s.items de la escena completa, y verifica huellas, esquinas, calles y coste.
// Uso: node pruebas/plano-g3.cjs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = path.join(__dirname, '..'), H = require(path.join(RAIZ, 'huellas.js'));
let ok = 0, mal = 0; const va = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA', m); } };
const cerca = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

// ---------- lienzo 2D por software: relleno no-cero y trazo redondo, muestreando el centro de cada píxel ----------
function lienzo() {
  const cv = { width: 300, height: 150 }; let g = null;
  cv.getContext = tipo => { if (tipo === 'webgl2') return GL; if (!g) g = ctx(cv); return g; };
  cv.addEventListener = () => { };
  return cv;
}
function ctx(cv) {
  let T = [1, 0, 0, 1, 0, 0], pila = [], camino = [], sub = null, datos = null;
  const buf = () => (datos && datos.length === cv.width * cv.height * 4 ? datos : (datos = new Uint8ClampedArray(cv.width * cv.height * 4)));
  const tp = (x, y) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]];
  const pinta = (i, j) => { if (i >= 0 && j >= 0 && i < cv.width && j < cv.height) buf()[(j * cv.width + i) * 4 + 3] = 255; };
  function rellena(P) {
    const B = buf(), W = cv.width, Hh = cv.height, L = P.filter(s => s.length > 2); if (!L.length) return; let y0 = 1e9, y1 = -1e9;
    for (const s of L) for (const q of s) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(Hh - 1, Math.ceil(y1)); j++) { const y = j + 0.5, X = [];
      for (const s of L) for (let k = 0; k < s.length; k++) { const a = s[k], b = s[(k + 1) % s.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push([a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); }
      X.sort((u, v) => u[0] - v[0]); let w = 0;
      for (let k = 0; k < X.length - 1; k++) { w += X[k][1]; if (!w) continue; const i0 = Math.max(0, Math.ceil(X[k][0] - 0.5)), i1 = Math.min(W - 1, Math.ceil(X[k + 1][0] - 0.5) - 1); for (let i = i0; i <= i1; i++) B[(j * W + i) * 4 + 3] = 255; } }
  }
  function traza(P, r) {
    for (const s of P) { const n = s.cerrado ? s.length : s.length - 1; for (let k = 0; k < n; k++) { const a = s[k], b = s[(k + 1) % s.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
      for (let j = Math.floor(Math.min(a[1], b[1]) - r); j <= Math.ceil(Math.max(a[1], b[1]) + r); j++) for (let i = Math.floor(Math.min(a[0], b[0]) - r); i <= Math.ceil(Math.max(a[0], b[0]) + r); i++) {
        const px = i + 0.5, py = j + 0.5, t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2)) : 0, ex = a[0] + dx * t - px, ey = a[1] + dy * t - py; if (ex * ex + ey * ey <= r * r) pinta(i, j); } } }
  }
  const g = {
    lineWidth: 1, lineJoin: 'miter', lineCap: 'butt', fillStyle: '#000', strokeStyle: '#000', imageSmoothingEnabled: true, imageSmoothingQuality: 'low',
    setTransform(a, b, c, d, e, f) { T = [a, b, c, d, e, f]; },
    transform(a, b, c, d, e, f) { const [A, B, C, D, E, F] = T; T = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F]; },
    scale(x, y) { g.transform(x, 0, 0, y, 0, 0); },
    save() { pila.push([T.slice(), g.lineWidth]); }, restore() { const q = pila.pop(); if (q) { T = q[0]; g.lineWidth = q[1]; } },
    clearRect() { buf().fill(0); }, fillRect() { }, drawImage() { },
    beginPath() { camino = []; sub = null; }, moveTo(x, y) { sub = [tp(x, y)]; camino.push(sub); },
    lineTo(x, y) { if (!sub) { sub = []; camino.push(sub); } sub.push(tp(x, y)); }, closePath() { if (sub) sub.cerrado = true; },
    ellipse(x, y, rx, ry, rot, a0, a1) { for (let i = 0; i <= 32; i++) { const t = a0 + (a1 - a0) * i / 32; g.lineTo(x + rx * Math.cos(t), y + ry * Math.sin(t)); } },
    fill(p) { if (p) throw new Error('Path2D no soportado en la prueba'); rellena(camino); },
    stroke() { traza(camino, g.lineWidth * Math.sqrt(Math.abs(T[0] * T[3] - T[1] * T[2])) / 2); },
    getImageData(x, y, w, h) { if (x || y || w !== cv.width || h !== cv.height) throw new Error('getImageData parcial'); return { data: buf().slice() }; },
    createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; }, putImageData(im) { buf().set(im.data); }
  };
  return g;
}
// WebGL2 de mentira: todo existe y no hace nada
let llamadasGL = 0;
const GL = new Proxy({}, { get(t, k) { if (typeof k !== 'string') return undefined; if (/^[A-Z0-9_]+$/.test(k)) return 1; return (...a) => { llamadasGL++; if (k === 'getParameter') return 16384; if (/^get(Shader|Program)Parameter$/.test(k)) return true; if (/^(create|getUniformLocation|getExtension)/.test(k)) return {}; if (k === 'checkFramebufferStatus') return 1; return undefined; }; } });

// ---------- ciudad3.js en un contexto propio (cada contexto arranca sin piezas en memoria) ----------
const FUENTE = fs.readFileSync(path.join(RAIZ, 'ciudad3.js'), 'utf8');
// armar() sube s.fijo a la GPU y lo suelta (s.fijo = null) antes de devolver la escena. Para comparar anclas sin cambiar el juego,
// la copia que corre la prueba avisa justo antes de soltarlo y se guarda lo mínimo de cada pieza dibujada: nombre, ancla y escala.
// Sólo se instrumenta esa línea; si deja de existir (o aparece más de una vez) la prueba falla en vez de comparar contra nada.
const SUELTA = 's.fijo = null;', nSuelta = FUENTE.split(SUELTA).length - 1;
const FUENTE_PRUEBA = FUENTE.replace(SUELTA, 'testigoFijo(s); ' + SUELTA);
function entorno() {
  const leidas = [], fijos = new WeakMap();
  const fetch = async u => { const f = path.join(RAIZ, String(u).split('?')[0]); leidas.push(path.basename(f)); if (!fs.existsSync(f)) return { ok: false }; const b = fs.readFileSync(f); return { ok: true, json: async () => JSON.parse(b), blob: async () => new Blob([b]) }; };
  class Image { set src(v) { this._s = v; if (v && !String(v).startsWith('data:')) setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } constructor() { this.width = 1024; this.height = 1024; } }
  const w = { innerWidth: 1400, innerHeight: 900, matchMedia: () => ({ matches: false }), performance, setTimeout, clearTimeout, console, fetch, Image, Blob, Math, JSON,
    URL: { createObjectURL: () => 'blob:prueba', revokeObjectURL: () => { } }, document: { createElement: () => lienzo() },
    bVer: p => p.b, desgasteVisual: () => 0,
    testigoFijo: s => fijos.set(s, (s.fijo || []).map(e => ({ n: e.q ? e.q.n : null, a: e.a, b: e.b, k: e.k }))) };
  w.window = w; w.self = w; const c = vm.createContext(w); vm.runInContext(FUENTE_PRUEBA, c, { filename: 'ciudad3.js' }); c.leidas = leidas; c.fijoDe = s => fijos.get(s) || null; return c;
}

// ---------- ciudades de prueba: planos del mapa (como citySprite) armados a mano, fijos ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ciudad(id, o) {
  const R = o.R, n = 18, az = mulberry32(id * 7 + 1), outline = Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, q = R * (0.82 + 0.12 * az()); return [Math.cos(t) * q, Math.sin(t) * q * 0.92]; });
  const gatePts = [2, 8, 13].map(i => outline[i].slice()), items = [];
  (o.kinds || []).forEach((k, i) => { const t = i * 2.39996, q = R * (0.25 + 0.5 * ((i * 0.618) % 1)); items.push({ m: { k, x: Math.cos(t) * q, y: Math.sin(t) * q * 0.9 } }); });
  const p = { id, pop: o.pop, capital: !!o.capital, city: true, terrain: 'llano', b: { muro: o.muro || 0, prod: 1, establo: 1 }, coast: false };
  const r = { R, site: { x: 0, y: 0 }, outline, gatePts, items, port: null, far: null };
  return { p, r, arte: o.arte, centro: o.centro || 0 };
}
const CASOS = [
  ciudad(11, { R: 26, pop: 24, capital: true, arte: 'aldric', muro: 3, kinds: ['templo', 'mercado', 'academia', 'casa', 'casa', 'posada', 'gremio', 'cuartel', 'casa2', 'plaza', 'taller', 'almacen'] }),
  ciudad(12, { R: 16, pop: 9, arte: 'eldwen', centro: 5, kinds: ['templo', 'mercado', 'casa', 'casa', 'almacen', 'capilla'] }),
  ciudad(13, { R: 20, pop: 15, arte: 'khardun', centro: 2, muro: 2, kinds: ['templo', 'mercado', 'casa', 'posada', 'taller', 'establo', 'casa'] })
];
const opciones = (c, seguir = () => true) => ({ rnd: mulberry32(c.p.id * 131 + 5), seguir, wet: () => false, arte: c.arte, gente: c.arte, centro: c.centro });

(async () => {
  const t0 = Date.now();
  va(nSuelta === 1, `ciudad3.js suelta s.fijo en un solo lugar ("${SUELTA}" aparece ${nSuelta} veces): sin eso no hay anclas que comparar`);
  for (const c of CASOS) {
    const nom = `${c.arte}#${c.p.id}${c.p.capital ? ' capital' : ''}`;
    // 1) modo hueco en un contexto limpio: sin WebGL y sin bajar texturas
    const E1 = entorno(); llamadasGL = 0; const th = Date.now(); const P = await E1.CIUDAD3.plano(c.p, c.r, opciones(c)); const msHueco = Date.now() - th;
    va(P && P.v === 1, nom + ': hay plano'); if (!P) continue;
    va(llamadasGL === 0, nom + ': el hueco no toca WebGL (' + llamadasGL + ')');
    va(E1.leidas.every(f => /\.json$/.test(f)) && E1.leidas.includes(c.arte + '.json'), nom + ': el hueco sólo baja el JSON del reino: ' + E1.leidas.join());
    va(!E1.CIUDAD3.listo, nom + ': el hueco no crea contexto WebGL');
    // 2) la escena completa (otro contexto, WebGL de mentira): s.plano y s.items
    const E2 = entorno(); const tr = Date.now(); const s = await E2.CIUDAD3.armar(c.p, c.r, Object.assign(opciones(c), {qaPlano:1})); const msRender = Date.now() - tr;
    va(s && s.plano, nom + ': la escena guarda su plano'); if (!s || !s.plano) continue;
    const a = JSON.stringify(P), b = JSON.stringify(s.plano);
    va(a === b, nom + ': plano hueco === plano de la escena (posiciones, esquinas, calles, caminos, puertas)');
    // 3) el hueco con las piezas ya cargadas por la escena (usa ARTE en vez de bajar el JSON)
    const P3 = await E2.CIUDAD3.plano(c.p, c.r, opciones(c)); va(JSON.stringify(P3) === a, nom + ': hueco con arte en memoria === hueco limpio');
    // 4) determinismo y semilla: repetir da lo mismo; otra semilla cambia las casas
    const P4 = await E1.CIUDAD3.plano(c.p, c.r, opciones(c)); va(JSON.stringify(P4) === a, nom + ': determinista');
    const P5 = await E1.CIUDAD3.plano(c.p, c.r, Object.assign(opciones(c), { rnd: mulberry32(999) })); va(JSON.stringify(P5.edificios) !== JSON.stringify(P.edificios), nom + ': depende de la semilla (no es maqueta fija)');
    // 5) cada edificio del plano es un item de la escena, con la misma caja (los clics/fuego del render)
    const items = s.items.filter(it => !(it.m && it.m.k === 'centro'));
    va(items.length === P.edificios.length, nom + `: ${P.edificios.length} edificios = ${items.length} items`);
    P.edificios.forEach((e, i) => { const it = items[i]; va(it && [it.x, it.y, it.hx, it.hy].every((v, j) => cerca(v, e.item[j], 6e-4)), nom + ': caja del edificio ' + i); });
    // 6) esquinas: el pie de la pieza, escalado y girado, alrededor del ancla donde se dibuja la pieza (s.fijo, capturado antes de soltarlo)
    const fijo = E2.fijoDe(s);
    va(s.fijo === null, nom + ': la escena soltó s.fijo como siempre (la prueba no lo retiene)');
    va(Array.isArray(fijo) && fijo.length > 0, nom + ': hay piezas dibujadas capturadas antes de soltar s.fijo (' + (fijo ? fijo.length : 'ninguna') + ')');
    if (!fijo) continue;
    for (const e of P.edificios) {
      const f = fijo.find(f => f.n === e.pieza && cerca(f.a, e.ancla[0], 6e-4) && cerca(f.b, e.ancla[1], 6e-4));
      va(!!f && cerca(f.k, e.esc, 1e-9), nom + ': ' + e.pieza + ' se dibuja en su ancla con su escala');
      const [x0, x1, y0, y1] = e.pie, [ax, ay] = [(e.ancla[0] - e.ancla[1]) * Math.SQRT1_2, (e.ancla[0] + e.ancla[1]) * Math.SQRT1_2]; // aM: metros -> ejes de edificio
      [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], j) => { const q = H.aP(ax + x * e.esc, ay + y * e.esc); va(cerca(q[0], e.M[j][0], 2e-3) && cerca(q[1], e.M[j][1], 2e-3), nom + ': esquina ' + j + ' de ' + e.pieza); va(cerca(e.L[j][0], e.M[j][0] / P.K, 2e-3) && cerca(e.L[j][1], -e.M[j][1] / P.K, 2e-3), nom + ': esquina local ' + j); });
      // sólido adentro, libre afuera (1 % más allá de cada esquina)
      const cx = e.L.reduce((q, v) => q + v[0], 0) / 4, cy = e.L.reduce((q, v) => q + v[1], 0) / 4;
      va(H.dentro(e, cx, cy), nom + ': centro de ' + e.pieza + ' sólido');
      e.L.forEach(([x, y]) => va(!H.dentro(e, cx + (x - cx) * 1.01, cy + (y - cy) * 1.01), nom + ': afuera de la esquina de ' + e.pieza));
    }
    // 7) edificio central: mismo pie y mismas esquinas que HUELLAS.centro (palacio/villa del piloto) y que la pieza dibujada
    const hc = H.centro({ capital: c.p.capital, arte: c.arte, pop: c.p.pop, outline: c.r.outline, centro: c.centro });
    va(!!P.centro && P.centro.k === hc.k, nom + ': central ' + (P.centro && P.centro.k));
    va(P.centro.pie.every((v, i) => cerca(v, hc.pie[i], 1e-9)), nom + ': pie central = tabla PIE');
    P.centro.M.forEach((q, i) => va(cerca(q[0], hc.M[i][0], 2e-3) && cerca(q[1], hc.M[i][1], 2e-3), nom + ': esquina central ' + i + ' = HUELLAS.centro'));
    va(fijo.some(f => f.n === P.centro.pieza && cerca(f.a, P.centro.ancla[0], 1e-3) && cerca(f.b, P.centro.ancla[1], 1e-3) && cerca(f.k, P.centro.esc, 1e-9)), nom + ': la pieza central se dibuja donde dice el plano');
    va(H.bloquea(P, 0, 0) === 0, nom + ': (0,0) cae en el edificio central');
    // 8) calles: la paridad ya está en el JSON; acá se informa qué tramos pisan una huella (el render no lo prohíbe: dato para G4, no falla)
    const cruces = H.callesCruzadas(P), alCentro = cruces.filter(q => q.solido === 0).length;
    va(P.calles.length > 0 && P.calles.every(L => L.length >= 2), nom + ': calles con tramos');
    va(cruces.every(q => Number.isInteger(q.solido) && q.solido >= 0), nom + ': callesCruzadas bien formada');
    // 9) coste: largo en metros si el tramo está libre, Infinity si pisa una huella; igual con el plano de la escena
    const S = H.solidos(P), dentroAlguno = [];
    for (const e of S.slice(0, 6)) { const cx = e.L.reduce((q, v) => q + v[0], 0) / 4, cy = e.L.reduce((q, v) => q + v[1], 0) / 4; dentroAlguno.push([cx, cy]); }
    const lejos = [P.rango[0] / P.K * 0.98, 0];
    for (const [x, y] of dentroAlguno) { va(H.coste(P, lejos[0], lejos[1], x, y) === Infinity, nom + ': coste infinito hacia un edificio'); va(H.coste(s.plano, lejos[0], lejos[1], x, y) === H.coste(P, lejos[0], lejos[1], x, y), nom + ': coste igual en escena y hueco'); }
    const y1 = P.rango[2] / P.K * -0.98; va(cerca(H.coste(P, lejos[0], y1, lejos[0], y1 + 0.5), 0.5 * P.K, 1e-9) || H.cruzaPlano(P, lejos[0], y1, lejos[0], y1 + 0.5) >= 0, nom + ': coste de un tramo libre = largo en metros');
    console.log(`${nom}: ${P.edificios.length} edificios, ${P.calles.length} calles, ${P.caminos.length} caminos, ${cruces.length} tramos de calle/camino sobre huellas (${alCentro} sobre el central); hueco ${msHueco} ms, escena ${msRender} ms, plano ${(a.length / 1024).toFixed(1)} KB`);
  }
  // 10) cortar a mitad: seguir() = false devuelve null y no deja plano a medias
  { const c = CASOS[1], E = entorno(); let n = 0; const P = await E.CIUDAD3.plano(c.p, c.r, opciones(c, () => ++n < 3)); va(P === null, 'seguir() corta el hueco'); }
  // 11) contrato textual: el corte del hueco está después de los astilleros y antes de dibujar la primera pieza
  { const i = FUENTE.indexOf('if (hueco) return PL;'), j = FUENTE.indexOf('PV.astilleros || []'), k = FUENTE.indexOf('for (const e of E) { const [a, b] = aP(e.x - e.cx'); va(j > 0 && i > j && k > i, 'corte del hueco entre la colocación y el dibujo'); }
  console.log(`${ok} comprobaciones OK, ${mal} fallas (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
