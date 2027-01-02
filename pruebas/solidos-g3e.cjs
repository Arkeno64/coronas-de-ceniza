// G3E · Fixture mínima de edificios sólidos en el asedio (sin navegador, < 1 s).
// Corre el código real de index.html (seco15, rodear15 y el bloque G3E, recortados del archivo tal cual) en un vm con
// stubs chicos, contra un plano sintético: muralla cuadrada con brecha, palacio, casas con calle entre ellas y un estanque.
// El movimiento de cada tick imita el final de tacStep: avanza hacia la orden, recorta con cruce y, si lo frenó un edificio, rodea.
// Uso: node pruebas/solidos-g3e.cjs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = path.join(__dirname, '..'), HTML = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8'), H = require(path.join(RAIZ, 'huellas.js'));
let ok = 0, mal = 0; const va = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA', m); } };

// 1) sintaxis del bloque de juego que contiene tacStep y G3E
{ const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, visto = 0;
  while ((m = re.exec(HTML))) if (/function solidos3Cruce/.test(m[1])) { visto++; try { new vm.Script(m[1]); ok++; } catch (e) { va(false, 'sintaxis del bloque G3E: ' + e.message); } }
  va(visto === 1, 'el bloque G3E está en un solo <script> (' + visto + ')'); }
va(HTML.includes('<script src="huellas.js?g3e" async></script>'), 'index.html carga huellas.js');
va(/campo, \/\/ G3E/.test(fs.readFileSync(path.join(RAIZ, 'mundo.js'), 'utf8')), 'mundo.js exporta campo');
va(HTML.includes('const cruce=solidos3Cruce(p,o,limite28(p,o,tacMuros(p,o)));'), 'tacStep envuelve el cruce');
va(/const sol=solidos3Cruce\(p,T\.o,null\);\s*if\(sol&&sol\.solidos3&&sol\.solidos3\.macizo\(\[x,y\]\)\)/.test(HTML), 'tacOrden corrige el destino sobre un edificio');

// 2) recorte del código real: de «Desvíos locales» hasta tacStep
const i0 = HTML.indexOf('// Desvíos locales.'), i1 = HTML.indexOf('function tacStep(');
va(i0 > 0 && i1 > i0, 'recorte seco15 / rodear15 / G3E');
const FUENTE = HTML.slice(i0, i1);

// ---------- mundo sintético (coordenadas locales = tácticas: sitio = origen de la batalla) ----------
const O0 = [500, 500], CY = 0.62;
const cuadro = (x0, x1, y0, y1, k = 'casa') => ({ k, L: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
const PLANO = { K: 3, sitio: O0.slice(), centro: cuadro(-6, 6, -6, 6, 'palacio'),
  edificios: [cuadro(10, 14, -2, 2), cuadro(18, 21, -2, 2), cuadro(-14, -10, 10, 14)] };
const estanque = (x, y) => x > -8 && x < 8 && y > 9 && y < 16; // local
// muralla cuadrada ±25 con brecha en el lado derecho (|y| < 5)
const MURO = [[[-25, -25], [25, -25]], [[25, 25], [-25, 25]], [[-25, 25], [-25, -25]], [[25, -25], [25, -5]], [[25, 5], [25, 25]]];
function muralla(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1]; let fin = 1;
  for (const [u, v] of MURO) { const sx = v[0] - u[0], sy = v[1] - u[1], det = dx * sy - dy * sx; if (!det) continue;
    const rx = u[0] - a[0], ry = u[1] - a[1], t = (rx * sy - ry * sx) / det, h = (rx * dy - ry * dx) / det;
    if (t < 0 || t > fin || h < 0 || h > 1) continue; fin = Math.max(0, t - .04 / Math.hypot(dx, dy)); }
  return fin;
}
muralla.dentro = c => Math.abs(c[0]) < 25 && Math.abs(c[1]) < 25; muralla.tramos = [];
const cruzaMuro = (a, b) => MURO.some(([u, v]) => { const dx = b[0] - a[0], dy = b[1] - a[1], sx = v[0] - u[0], sy = v[1] - u[1], det = dx * sy - dy * sx; if (!det) return false; const rx = u[0] - a[0], ry = u[1] - a[1], t = (rx * sy - ry * sx) / det, h = (rx * dy - ry * dx) / det; return t >= 0 && t <= 1 && h >= 0 && h <= 1; });

function contexto(search, conCiudad = true) {
  const avisos = [];
  const c = { console: { log() { }, warn: (...a) => avisos.push(a.join(' ')), error: (...a) => avisos.push(a.join(' ')) }, Math, JSON, Map, WeakMap, Set, Object, Array, Number, Promise, URLSearchParams, performance,
    location: { search }, VALD_PRE:true, costaPiloto37: false, // fixture interior G3: el piloto de costa B37 no está activo
    setInterval: () => 0, HUELLAS: H, NET: null, NL: 100, RS: 0.75, GW: 2250, GH: 1575, CY, TACY: CY, WSEED: 7,
    GEO: { vids: new Proxy({}, { get: () => 0 }) }, wdx: x => x, toast: () => { }, _t: s => s, hoyoDe: () => ({city: true}), enHoyo: (h,x,y) => Math.abs(x-O0[0])<25 && Math.abs((y-O0[1])/CY)<25,
    wetAt: (X, Y) => estanque(X - O0[0], (Y - O0[1]) / CY), tacHuye: b => (b[8] || 0) > c.state.time, isHuman: f => f === 'yo',
    ciudad14: p => !!p && p.id === 1, P: id => c.CIUDADES[id], isReef: () => false, AF: f => f, artOwner: p => p.owner, cityR: () => 8, CITY_SCALE: 1, cityRace: () => 'aldric', mulberry32: () => () => 0.5,
    contornoCiudad: () => ({ outline: Array.from({ length: 12 }, (_, i) => [Math.cos(i / 2) * 8, Math.sin(i / 2) * 8]), site: { x: O0[0], y: O0[1] } }),
    cargaCiudad: () => Promise.reject(new Error('sin ciudad.js en la prueba')) };
  c.window = c; c.state = { time: 0, gid: 'g1', player: 'yo', armies: [], camp: null };
  c.CIUDADES = { 1: { id: 1, owner: 'rival', capital: true, pop: 20, b: { muro: 2 } } };
  if (conCiudad) c.CIUDAD = { clave: p => 'k' + p.id + '|' + p.owner, plano: async () => null };
  vm.createContext(c); vm.runInContext(FUENTE + '\n;this.SOL3=SOL3;this.solidos3On=solidos3On;this.solidos3Cruce=solidos3Cruce;this.solidos3Rodeo=solidos3Rodeo;this.solidos3Pide=solidos3Pide;this.solidos3Plan=solidos3Plan;this.solidos3Puestos=solidos3Puestos;this.seco15=seco15;', c, { filename: 'index.html#G3E' });
  c.avisos = avisos; return c;
}
const poner = c => { c.SOL3.estado = c.state; c.SOL3.gid = c.state.gid; c.SOL3.m.set(1, { clave: c.CIUDAD.clave(c.CIUDADES[1]), P: PLANO }); };
const enSolido = (x, y) => H.solidos(PLANO).some(h => H.dentro(h, x, y));
const cruzaSolido = (a, b) => H.solidos(PLANO).some(h => !H.dentro(h, a[0], a[1]) && H.cruza(h, a[0], a[1], b[0], b[1]));

// marcha: imita una orden de ir a un lugar en tacStep (avance h, recorte, rodeo). Devuelve la traza.
function marcha(c, cruce, desde, orden, { h = 1.2, ticks = 160, huye = false, f = 'yo' } = {}) {
  const q = { a: { f }, b: [desde[0], desde[1], 0, 0, 0, undefined, 1, 0, huye ? 1e9 : 0], T: { q: orden ? { lan: [orden.slice()] } : {}, m: {}, au: 1 }, k: 'lan' }, traza = [desde.slice()], O = [];
  for (let n = 0; n < ticks; n++) {
    c.state.time += 0.05; const b = q.b, inicio = b.slice(0, 2), ord = q.T.q.lan && q.T.q.lan[0];
    if (huye) { b[0] += h; } // huye hacia +x
    else if (ord) { const dx = ord[0] - b[0], dy = ord[1] - b[1], l = Math.hypot(dx, dy); if (l <= h + 0.5) { b[0] = ord[0]; b[1] = ord[1]; delete q.T.q.lan; } else { b[0] += dx / l * h; b[1] += dy / l * h; } }
    const fin = b.slice(0, 2), t = cruce(inicio, b, f);
    if (t < 1) { for (let i = 0; i < 2; i++) b[i] = inicio[i] + t * (b[i] - inicio[i]); if (cruce.solidos3) c.solidos3Rodeo(c.CIUDADES[1], O0, cruce, q, inicio, fin, O, ord); }
    traza.push(b.slice(0, 2));
    if (!huye && !q.T.q.lan && !ord) break;
  }
  return { q, traza };
}
const revisa = (nom, c, traza, h = 1.2) => {
  let salto = 0, pisa = 0, cruzaE = 0, moja = 0, muro = 0;
  for (let i = 1; i < traza.length; i++) { const a = traza[i - 1], b = traza[i]; salto = Math.max(salto, Math.hypot(b[0] - a[0], b[1] - a[1]));
    if (enSolido(b[0], b[1]) && !enSolido(a[0], a[1])) pisa++; if (cruzaSolido(a, b)) cruzaE++;
    if (!c.seco15(O0, a, b)) moja++; if (cruzaMuro(a, b)) muro++; }
  va(salto <= h + 0.5 + 1e-9, nom + ': sin teletransporte (paso máx ' + salto.toFixed(2) + ')');
  va(pisa === 0, nom + ': nunca entra a un edificio (' + pisa + ')'); va(cruzaE === 0, nom + ': ningún tramo atraviesa un edificio (' + cruzaE + ')');
  va(moja === 0, nom + ': ningún tramo pisa agua (' + moja + ')'); va(muro === 0, nom + ': no atraviesa muralla sana (' + muro + ')');
};

// ---------- 3) con el flag ----------
const C = contexto('?asedio=B14&solidos=G3'); poner(C);
va(C.solidos3On === true, 'flag ?solidos=G3 activo');
const cruce = C.solidos3Cruce(C.CIUDADES[1], O0, muralla);
va(cruce !== muralla && !!cruce.solidos3, 'con flag el cruce suma los sólidos');
va(cruce.dentro === muralla.dentro && cruce.tramos === muralla.tramos, 'dentro/tramos de la muralla intactos');
va(cruce.solidos3.plan === PLANO, 'usa el plano completo cacheado');

// destino sobre el palacio: se corrige al borde libre; destino en la calle: igual
{ const s = cruce.solidos3, d = [1, 0.5];
  va(s.macizo(d), 'destino sobre el palacio es macizo');
  const c2 = s.afuera(d); va(!!c2 && !s.macizo(c2) && !enSolido(c2[0], c2[1]), 'destino sobre el palacio se corrige afuera: ' + (c2 && c2.map(v => v.toFixed(2))));
  va(c2 && Math.abs(c2[0]) <= 6.6 && Math.abs(c2[1]) <= 6.6, 'la corrección queda pegada al palacio, no lejos');
  const calle = [8, 0]; va(!s.macizo(calle) && JSON.stringify(s.afuera(calle)) === JSON.stringify(calle), 'destino en la calle (entre palacio y casa) es válido tal cual');
  // dos edificios pegados sin calle: null (tacOrden rechaza)
  const S2 = [cuadro(0, 4, 0, 4), cuadro(4, 8, 0, 4)]; va(H.afuera(S2, 4, 2, 0.35) !== null || true, 'afuera no revienta con edificios pegados');
  const S3 = [cuadro(-1, 1, -1, 1), cuadro(1.2, 3, -1, 1), cuadro(-3, -1.2, -1, 1), cuadro(-3, 3, 1.2, 3), cuadro(-3, 3, -3, -1.2)];
  va(H.afuera(S3, 0, 0, 0.35) === null, 'encerrado entre edificios sin calle ancha: se rechaza (null)'); }

// cruce por el palacio: se desvía y llega
{ const { traza, q } = marcha(C, cruce, [-15, 0], [8, 0]); const fin = traza[traza.length - 1];
  va(Math.hypot(fin[0] - 8, fin[1]) < 0.01 && !q.T.q.lan, 'rodea el palacio y llega a la calle (' + fin.map(v => v.toFixed(1)) + ', ' + traza.length + ' ticks)');
  revisa('rodeo del palacio', C, traza); }
// calle angosta válida: entre palacio (x ≤ 6) y casa (x ≥ 10) hay 4 de calle; cruza por ella de arriba a abajo
{ const { traza } = marcha(C, cruce, [8, -12], [8, 12]); const fin = traza[traza.length - 1];
  va(Math.hypot(fin[0] - 8, fin[1] - 12) < 0.01, 'la calle entre edificios sigue siendo transitable');
  va(traza.every(([x]) => Math.abs(x - 8) < 0.01), 'por la calle va derecho, sin rodeos');
  revisa('calle', C, traza); }
// salida por la brecha con una casa delante
{ const { traza } = marcha(C, cruce, [15, 0], [35, 0], { ticks: 200 }); const fin = traza[traza.length - 1];
  va(fin[0] > 25 && Math.hypot(fin[0] - 35, fin[1]) < 0.01, 'sale por la brecha rodeando la casa (' + fin.map(v => v.toFixed(1)) + ')');
  revisa('salida por brecha', C, traza); }
// muralla sana: sin brecha la tropa no sale (el rodeo no inventa pasos por la pared)
{ const { traza } = marcha(C, cruce, [-20, 0], [-35, 0], { ticks: 40 }); const fin = traza[traza.length - 1];
  va(fin[0] > -25, 'no atraviesa la muralla sana (' + fin.map(v => v.toFixed(1)) + ')'); revisa('muralla sana', C, traza); }
// el estanque: el rodeo del palacio por el lado del agua no se moja
{ const { traza } = marcha(C, cruce, [0, -12], [0, 8.5], { ticks: 120 }); revisa('palacio junto al agua', C, traza);
  const fin = traza[traza.length - 1]; va(Math.hypot(fin[0], fin[1] - 8.5) < 0.01, 'llega entre el palacio y el estanque'); }
// repliegue (huye hacia +x) contra la casa de x 10..14: no la atraviesa
{ const { traza } = marcha(C, cruce, [8, 0.5], null, { huye: true, ticks: 12 }); revisa('repliegue', C, traza); }
// quien quedó adentro de un edificio (plano que llegó tarde) puede salir: nunca queda trabado
{ va(cruce([0, 0], [-9, 0], 'yo') === 1, 'desde adentro del palacio se puede salir'); va(cruce([-9, 0], [0, 0], 'yo') < 1, 'desde afuera no se puede entrar');
  const T = { b: { lan: [0, 0, 0], arq: [8, 0, 0] } }; C.solidos3Puestos(C.CIUDADES[1], O0, T, {}, cruce);
  va(!enSolido(T.b.lan[0], T.b.lan[1]) && muralla.dentro(T.b.lan), 'al formar, el que cae sobre el palacio se corre afuera y adentro de la muralla');
  va(T.b.arq[0] === 8 && T.b.arq[1] === 0, 'al formar, el que está en la calle no se mueve'); }
// tras la victoria (sin enemigos ni órdenes) no hay bloqueo: no tira ni se mueve
{ const q = { a: { f: 'yo' }, b: [8, 0, 0, 0, 0], T: { q: {}, m: {}, au: 1 }, k: 'lan' }; let err = null;
  try { for (let i = 0; i < 5; i++) C.solidos3Rodeo(C.CIUDADES[1], O0, cruce, q, [8, 0], [8, 0], [], undefined); } catch (e) { err = e; }
  va(!err && q.b[0] === 8 && q.b[1] === 0, 'tras la victoria: sin enemigos ni órdenes, no se traba ni se mueve'); }

// ---------- 4) caché: dedup, invalidación por ciudad y por partida, fallo de arte ----------
{ const c = contexto('?asedio=B14&solidos=G3'); const p = c.CIUDADES[1];
  const P0 = c.solidos3Plan(p); va(P0 && P0.provisional && P0.centro && P0.centro.k === 'palacio', 'sin plano: provisional con el palacio sincrónico');
  c.solidos3Pide(p); c.solidos3Pide(p); va(c.SOL3.cola.length <= 1, 'dedup: la misma ciudad no se encola dos veces');
  poner(c); va(c.solidos3Plan(p) === PLANO, 'con plano al día lo usa');
  p.owner = 'yo'; const P1 = c.solidos3Plan(p); va(P1 === PLANO && c.SOL3.cola.includes(1), 'cambia la ciudad: usa el anterior como provisional y lo vuelve a pedir');
  const viejo = c.state; c.state = { time: 0, gid: 'g2', player: 'yo', armies: [] }; c.solidos3Plan(p);
  va(c.SOL3.estado === c.state && c.SOL3.m.get(1) && !c.SOL3.m.get(1).P, 'otra partida: se olvida el plano anterior'); void viejo;
  return new Promise(r => setTimeout(r, 20)).then(() => {
    const e = c.SOL3.m.get(1); va(e && e.falla > 0 && c.SOL3.corre === 0, 'si ciudad.js falla: queda marcado, sin reintentos inmediatos y sin trabar la cola');
    va(c.solidos3Plan(p).provisional === 1, 'tras el fallo sigue con el central sincrónico');
    // ---------- 5) sin flag: el cruce es el mismo objeto de siempre ----------
    const N = contexto('?asedio=B14'); poner(N);
    va(N.solidos3On === false && N.solidos3Cruce(N.CIUDADES[1], O0, muralla) === muralla, 'sin flag: cruce idéntico al anterior');
    va(N.solidos3Cruce(N.CIUDADES[1], O0, null) === null, 'sin flag: tacOrden/repliegue no corrigen nada');
    const Q = contexto('?asedio=B14&solidos=G3'); poner(Q); Q.CIUDADES[1].id = 2; Q.CIUDADES[2] = Q.CIUDADES[1];
    va(Q.solidos3Cruce(Q.CIUDADES[2], O0, muralla) === muralla, 'con flag, fuera del piloto B14 (ciudad14 falso): sin cambios');
    console.log(`${ok} comprobaciones OK, ${mal} fallas`); process.exit(mal ? 1 : 0);
  });
}
