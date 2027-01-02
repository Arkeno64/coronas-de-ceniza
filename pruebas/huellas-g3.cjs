// G3 · Prueba del módulo huellas.js (palacio y villa). Sin navegador: node pruebas/huellas-g3.cjs
const fs = require('fs'), path = require('path'), assert = require('assert');
const RAIZ = path.join(__dirname, '..'), H = require(path.join(RAIZ, 'huellas.js'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const cerca = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// 1) La tabla PIE es copia exacta de img/ciudad3/<reino>.json (la misma fuente que dibuja ciudad3.js)
const dir = path.join(RAIZ, 'img', 'ciudad3');
const reinos = fs.readdirSync(dir).filter(f => /^[a-z]+\.json$/.test(f) && !/^(adornos|bichos)\.json$/.test(f)).map(f => f.slice(0, -5));
for (const r of reinos) {
  const J = JSON.parse(fs.readFileSync(path.join(dir, r + '.json'))); if (!J.p || !J.p['palacio.0.0']) continue;
  assert.deepStrictEqual(H.PIE.palacio[r], J.p['palacio.0.0'].pie, `pie del palacio de ${r}`); n++;
  const vs = Object.keys(J.p).filter(q => /^villa\.\d+\.0$/.test(q)).sort((a, b) => a.split('.')[1] - b.split('.')[1]);
  ok(vs.length === H.PIE.villa[r].length, `cantidad de villas de ${r}`);
  vs.forEach((q, i) => { assert.deepStrictEqual(H.PIE.villa[r][i], J.p[q].pie, `pie de ${q} en ${r}`); n++; });
}
ok(Object.keys(H.PIE.palacio).length === 15, 'quince reinos con palacio');

// 2) Las fórmulas de escala y ancla siguen siendo las de ciudad3.js (si alguien las cambia allá, esto falla)
const src = fs.readFileSync(path.join(RAIZ, 'ciudad3.js'), 'utf8');
for (const frag of [
  'const poblada = p => clamp(((p.pop || 0) - 5) / 23, 0, 1);',
  'K = K0 * (1 + 0.34 * gen)',
  'K0 = 2.8,',
  'm2 = q => [q[0] * K, -q[1] * K]',
  'Rm = C.campo ? 90 : muro.reduce((q, v) => q + Math.hypot(...v), 0) / muro.length, kp = clamp(Rm / 112, 0.55, 1 + 0.16 * gen), PAL = dar ? [0, 12.5 * kp] : [0, 0];',
  'aP = (x, y) => [(x + y) * H2, (y - x) * H2]',
  "if (cap) { const e = pon(A.k.palacio[0][0], PAL[0], PAL[1], { k: kp })",
  'if (!cap && !CA) { const vs = A.k.villa, e = pon(vs[(C.centro || 0) % vs.length][0], 0, 0);',
  "saltmar: { dar: 1,"
]) ok(src.includes(frag), 'ciudad3.js conserva: ' + frag);
ok((src.match(/dar: 1/g) || []).length === 1, 'solo un reino con dársena (H.DAR)');

// 3) Palacio de capital sin dársena (Kelias en B29: PAL = [0,0]); contorno circular de 30 u, pop 20
const aro = (R, m = 24) => Array.from({ length: m }, (_, i) => [Math.cos(i / m * 2 * Math.PI) * R, Math.sin(i / m * 2 * Math.PI) * R]);
const sinAzar = f => { const r = Math.random; Math.random = () => { throw new Error('huellas.js no debe usar azar'); }; try { return f(); } finally { Math.random = r; } };
for (const arte of Object.keys(H.PIE.palacio)) {
  const o = { capital: true, arte, pop: 20, outline: aro(30) }, h = sinAzar(() => H.centro(o)), e = H.escala(o);
  assert.deepStrictEqual(sinAzar(() => H.centro(o)), h, 'determinista'); n++;
  ok(h.k === 'palacio' && h.escalaPieza === e.kp, 'palacio escala kp');
  const [x0, x1, y0, y1] = H.PIE.palacio[arte], kp = e.kp, K = e.K, r2 = Math.SQRT1_2, yA = H.DAR[arte] ? 12.5 * kp : 0;
  // esquinas a mano: ancla + aP(pie·kp), y locales = (a/K, -b/K)
  [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], i) => {
    const a = (x + y) * r2 * kp, b = yA + (y - x) * r2 * kp;
    ok(cerca(h.M[i][0], a) && cerca(h.M[i][1], b), `${arte} esquina ${i} en metros`);
    ok(cerca(h.L[i][0], a / K) && cerca(h.L[i][1], -b / K), `${arte} esquina ${i} local`);
    ok(H.dentro(h, ...h.L[i], 1e-9), `${arte} esquina ${i} cuenta como sólida`);
    const [cx, cy] = h.centroL, f = 1.01; ok(!H.dentro(h, cx + (h.L[i][0] - cx) * f, cy + (h.L[i][1] - cy) * f), `${arte} apenas afuera de la esquina ${i}`);
  });
  // lados = pie·kp (rectángulo girado 45°, sin deformar)
  const lado = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  ok(cerca(lado(h.M[0], h.M[1]), (x1 - x0) * kp, 1e-9) && cerca(lado(h.M[1], h.M[2]), (y1 - y0) * kp, 1e-9), `${arte} lados del pie`);
  ok(H.dentro(h, ...h.centroL), `${arte} centro sólido`);
  if (!H.DAR[arte]) ok(H.dentro(h, 0, 0), `${arte}: la orden local (0,0) de B14 cae dentro del palacio`);
  else { ok(cerca(h.anclaM[1], 12.5 * kp), 'saltmar: palacio corrido por la dársena'); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; ok(cerca(h.centroL[1], -(12.5 * kp + (cy - cx) * r2 * kp) / K), 'saltmar: centro local'); }
  // segmentos
  ok(H.cruza(h, -40, 0, 40, 0), `${arte} segmento que atraviesa`);
  ok(!H.cruza(h, -40, 25, 40, 25), `${arte} segmento lejos`);
  ok(H.cruza(h, 0, 0, 0, 0), `${arte} segmento de largo cero en el centro`);
}

// 4) Kelias a mano (aldric, pop 20, contorno 30 u): números fijos para detectar cambios
{
  const h = H.centro({ capital: true, arte: 'aldric', pop: 20, outline: aro(30) }), e = H.escala({ pop: 20, outline: aro(30) });
  ok(cerca(e.gen, 15 / 23) && cerca(e.K, 2.8 * (1 + 0.34 * 15 / 23)), 'gen y K');
  ok(cerca(e.Rm, 30 * e.K, 1e-9) && cerca(e.kp, Math.min(Math.max(30 * e.K / 112, 0.55), 1 + 0.16 * 15 / 23)), 'Rm y kp');
  console.log('Kelias (aldric) K=%s kp=%s esquinas locales %j', e.K.toFixed(4), e.kp.toFixed(4), h.L.map(q => q.map(v => +v.toFixed(3))));
}

// 5) Villa de pueblo: variante = centro % cantidad, escala 1, ancla (0,0)
for (const arte of Object.keys(H.PIE.villa)) for (let c = 0; c < 8; c++) {
  const o = { capital: false, arte, pop: 8, outline: aro(12), centro: c }, h = sinAzar(() => H.centro(o)), vs = H.PIE.villa[arte], v = c % vs.length, [x0, x1, y0, y1] = vs[v], K = H.escala(o).K, r2 = Math.SQRT1_2;
  ok(h.k === 'villa' && h.variante === v && h.escalaPieza === 1, `${arte} villa ${c}`);
  [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], i) => { const a = (x + y) * r2, b = (y - x) * r2; ok(cerca(h.L[i][0], a / K) && cerca(h.L[i][1], -b / K), `${arte} villa esquina ${i}`); });
  ok(H.dentro(h, 0, 0) && H.dentro(h, ...h.centroL), `${arte} villa centro sólido`);
}

// 6) Sin edificio central en campo abierto; reino desconocido cae en aldric (como ciudad.js adelanta)
ok(H.centro({ campo: true, capital: false, arte: 'aldric' }) === null, 'campo sin villa');
{ const h = H.centro({ campo: true, capital: true, arte: 'aldric', pop: 5 }); ok(h.k === 'palacio' && cerca(h.kp, 90 / 112), 'campo con capital: palacio con Rm = 90 (ciudad3 línea del palacio no mira CA)'); }
ok(H.centro({ capital: true, arte: 'nadie', pop: 10, outline: aro(25) }).arte === 'aldric', 'reino desconocido → aldric');
// 7) el pie que trae el render tiene prioridad (misma función para ambos lados)
{ const p = [-1, 1, -1, 1], h = H.centro({ capital: true, arte: 'aldric', pop: 10, outline: aro(25), pie: p }); ok(h.pie === p, 'usa el pie del render'); }

console.log(`huellas-g3: ${n} comprobaciones OK`);
