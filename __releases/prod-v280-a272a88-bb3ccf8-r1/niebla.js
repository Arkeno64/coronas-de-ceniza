// G2 (#79) · Niebla de guerra ilustrada sobre el contrato B13 (pruebas/niebla-b13.md, pruebas/niebla-g2.md).
// La carga mundo.js sólo si existe window.Niebla13 (piloto ?niebla=B13 o conjunto Pre). No toca index.html:
// envuelve paintFog (se repinta al cambiar la visión) y drawFog (cada cuadro).
//  · DESCONOCIDO: pergamino opaco. El tono de vitela va en el mundo; el grano, las fibras y los glifos de tinta
//    van en trama de pantalla con nivel de detalle (cada punto de la trama mide 1–2 px del aparato a cualquier zoom),
//    así no se estiran ni se desenfocan. El borde sale de una máscara fina de la vista y de un contorno vectorial.
//    Nada de esto sale de la geografía ni del estado: sólo de zona(id) sobre GEO.ids/GEO.sids y de ruido de semilla fija.
//  · EXPLORADO: recuerdo en sepia (desaturado + lavado + grano de papel + línea de tinta en el límite). Debajo queda lo
//    que mundo.js deja: la foto tomada mientras se veía (congelada) o el mapa pintado desde mapa13(); nunca la escena viva.
//  · VISIBLE: sin capa. Al cambiar la visión, las capas se funden en 0,65 s.
// El dibujo en pantalla se guarda por cámara: quieto, cuesta tres blits por cuadro; al moverse se rehace a media resolución.
// Fuera de B13 activa (campaña, red, sin niebla) se usa la niebla de siempre.
(() => {
  const N = window.Niebla13;
  if (!N || window.NIEBLA_G2 || typeof paintFog !== 'function' || typeof drawFog !== 'function') return;
  const orig = { paint: window.paintFog, draw: window.drawFog };
  const CEL = innerWidth < 700 || matchMedia('(pointer: coarse)').matches, MSC = 6, DUR = 650, KD = 1.1;
  const DPX = () => Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const vuelta = () => typeof WRAP !== 'undefined' && !!WRAP;
  const sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  // ruido de valor periódico en x (el mundo da la vuelta): semilla fija, sin relación con el mapa
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263 + 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function pn(x, y, P, Q) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), x0 = ((xi % P) + P) % P, x1 = (x0 + 1) % P, y0 = Q ? ((yi % Q) + Q) % Q : yi, y1 = Q ? (y0 + 1) % Q : yi + 1, a = hs(x0, y0), b = hs(x1, y0), c = hs(x0, y1), d = hs(x1, y1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  const fbm = (x, y, P, o, Q) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * pn(x, y, P, Q); t += a; x *= 2; y *= 2; P *= 2; if (Q) Q *= 2; a *= 0.5; } return s / t; };
  // el mismo ruido, en unidades del mapa, para la máscara gruesa y la fina: el borde coincide en los dos niveles
  const nz = (x, y) => fbm(x * 24 / W, y * 24 / W, 24, 2) - 0.5, nf = (x, y) => fbm(x * 160 / W, y * 160 / W, 160, 2) - 0.5;
  function blur(A, w, h, r, envuelve) { // caja separable; en x envuelve sólo si la máscara cubre el mundo entero
    if (r < 1) return; const B = new Float32Array(A.length), n = 2 * r + 1, ix = envuelve ? (x => ((x % w) + w) % w) : (x => Math.min(w - 1, Math.max(0, x)));
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let k = -r; k <= r; k++) s += A[o + ix(k)]; for (let x = 0; x < w; x++) { B[o + x] = s / n; s += A[o + ix(x + r + 1)] - A[o + ix(x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let k = -r; k <= r; k++) s += B[Math.min(h - 1, Math.max(0, k)) * w + x]; for (let y = 0; y < h; y++) { A[y * w + x] = s / n; s += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } }
  }
  const zonaEn = (ST, xw, yw) => { // estado de zona en un punto del mapa, sólo con la geometría fija
    let gx = Math.floor(xw * RS); gx = vuelta() ? ((gx % GW) + GW) % GW : Math.min(GW - 1, Math.max(0, gx));
    const gi = Math.min(GH - 1, Math.max(0, Math.floor(yw * RS))) * GW + gx; let id = GEO.ids[gi];
    if (id < 0) { const k = GEO.sids ? GEO.sids[gi] : -1; id = k >= 0 ? NL + k : -1; } return id < 0 ? 2 : ST[id];
  };

  // ---------- texturas: una vez por tamaño de mundo y densidad de pantalla ----------
  let TX = null;
  function texturas() {
    const d = DPX(); if (TX && TX.W === W && TX.d === d) return TX;
    // vitela: sólo tono y manchas de té, a escala del mundo (es suave: se puede estirar sin que se note)
    const LW = Math.round(W / 8), LH = Math.round(H / 8), man = lienzo(LW, LH), gm = man.getContext('2d'), I = gm.createImageData(LW, LH), D = I.data;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const j = (y * LW + x) * 4, m = fbm(x / (LW / 8), y / (LW / 8), 8, 3), t0 = fbm(x / (LW / 20) + 7, y / (LW / 20), 20, 2), som = sst(0.6, 0.86, m) * 0.1, t = 1 + (m - 0.5) * 0.16 + (t0 - 0.5) * 0.06;
      D[j] = 218 * t * (1 - som); D[j + 1] = 198 * t * (1 - som * 1.25); D[j + 2] = 156 * t * (1 - som * 1.7); D[j + 3] = 255;
    }
    gm.putImageData(I, 0, 0);
    // grano: trama de 512 px del aparato, sin costuras; manchitas, fibras claras y oscuras
    const GT = 512, gr = lienzo(GT, GT), gg = gr.getContext('2d'), J = gg.createImageData(GT, GT), E = J.data;
    for (let y = 0; y < GT; y++) for (let x = 0; x < GT; x++) {
      const j = (y * GT + x) * 4, n = fbm(x / 32, y / 32, 16, 3, 16) - 0.5, s = hs(x, y + 31) - 0.5, v = n * 0.9 + s * 0.35;
      if (v > 0) { E[j] = 255; E[j + 1] = 246; E[j + 2] = 222; } else { E[j] = 96; E[j + 1] = 66; E[j + 2] = 38; } E[j + 3] = Math.min(255, Math.abs(v) * 150);
    }
    gg.putImageData(J, 0, 0); gg.lineCap = 'round';
    const en = (x, y, f) => { for (const ox of [-GT, 0, GT]) for (const oy of [-GT, 0, GT]) f(x + ox, y + oy); };
    for (let i = 0; i < 520; i++) {
      const x = hs(i, 1) * GT, y = hs(i, 2) * GT, L = (6 + hs(i, 3) * 26) * d / 2, a = hs(i, 4) * 6.283, c = (hs(i, 5) - 0.5) * L * 0.6, osc = hs(i, 6) < 0.55;
      gg.strokeStyle = osc ? `rgba(92,62,34,${0.07 + hs(i, 7) * 0.08})` : `rgba(255,248,228,${0.1 + hs(i, 7) * 0.12})`; gg.lineWidth = 0.6 + hs(i, 8) * 0.5;
      en(x, y, (X, Y) => { gg.beginPath(); gg.moveTo(X, Y); gg.quadraticCurveTo(X + Math.cos(a) * L / 2 - Math.sin(a) * c, Y + Math.sin(a) * L / 2 + Math.cos(a) * c, X + Math.cos(a) * L, Y + Math.sin(a) * L); gg.stroke(); });
    }
    // glifos de cartógrafo: trama de 1024 px del aparato, tinta sepia a pluma. Adorno puro: no dicen qué hay debajo
    const GL = 1024, gl = lienzo(GL, GL), g = gl.getContext('2d'), u = d; g.lineCap = 'round'; g.lineJoin = 'round';
    const tinta = a => `rgba(66,42,22,${a})`;
    const monte = (X, Y, s, k) => { // monte visto de costado, con sombreado a plumilla del lado de la sombra (la luz viene de arriba a la izquierda)
      g.fillStyle = 'rgba(255,246,222,.35)'; g.beginPath(); g.moveTo(X - s, Y); g.lineTo(X - s * 0.08, Y - s * 1.3); g.lineTo(X + s * 0.15, Y); g.fill();
      g.strokeStyle = tinta(0.7); g.lineWidth = 1.05 * u; g.beginPath(); g.moveTo(X - s, Y); g.lineTo(X - s * 0.08, Y - s * 1.3); g.lineTo(X + s, Y); g.stroke();
      g.lineWidth = 0.7 * u; g.strokeStyle = tinta(0.5); g.beginPath(); for (let h = 1; h <= 4 + (k * 3 | 0); h++) { const t = h / (5.5 + k * 3); g.moveTo(X - s * 0.08 + s * t * 1.05, Y - s * 1.3 * (1 - t)); g.lineTo(X - s * 0.08 + s * t * 0.55, Y - s * 1.3 * (1 - t) * 0.55); } g.stroke();
    };
    const arbol = (X, Y, s, k) => {
      g.strokeStyle = tinta(0.62); g.lineWidth = 0.9 * u;
      if (k < 0.5) { g.fillStyle = 'rgba(92,70,40,.16)'; g.beginPath(); g.arc(X, Y - s * 0.75, s * 0.42, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(X, Y - s * 0.33); g.lineTo(X, Y); g.stroke(); g.beginPath(); g.arc(X + s * 0.1, Y - s * 0.7, s * 0.2, -0.3, 1.6); g.stroke(); }
      else { g.beginPath(); g.moveTo(X, Y - s * 1.2); g.lineTo(X - s * 0.38, Y - s * 0.2); g.lineTo(X + s * 0.38, Y - s * 0.2); g.closePath(); g.fillStyle = 'rgba(92,70,40,.14)'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(X, Y - s * 0.2); g.lineTo(X, Y + s * 0.05); g.stroke(); }
    };
    const rosa = (X, Y, s) => { // rosa de rumbos con líneas que se apagan
      for (let a = 0; a < 16; a++) { const t = a * Math.PI / 8, L = s * 9, gr2 = g.createLinearGradient(X, Y, X + Math.cos(t) * L, Y + Math.sin(t) * L); gr2.addColorStop(0, tinta(a % 2 ? 0.16 : 0.24)); gr2.addColorStop(1, tinta(0)); g.strokeStyle = gr2; g.lineWidth = 0.6 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(t) * L, Y + Math.sin(t) * L); g.stroke(); }
      g.strokeStyle = tinta(0.6); g.lineWidth = 0.9 * u; g.beginPath(); g.arc(X, Y, s * 0.55, 0, 7); g.stroke();
      for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4 - Math.PI / 2, L = a % 2 ? s * 0.7 : s * 1.15, w = s * 0.16; g.beginPath(); g.moveTo(X + Math.cos(t) * L, Y + Math.sin(t) * L); g.lineTo(X + Math.cos(t + Math.PI / 2) * w, Y + Math.sin(t + Math.PI / 2) * w); g.lineTo(X + Math.cos(t - Math.PI / 2) * w, Y + Math.sin(t - Math.PI / 2) * w); g.closePath(); g.fillStyle = a % 2 ? 'rgba(255,246,222,.5)' : tinta(0.55); g.fill(); g.stroke(); }
    };
    const punteado = (X, Y, s) => { g.fillStyle = tinta(0.35); for (let q = 0; q < 26; q++) { const r = s * Math.sqrt(hs(X * 3 + q, Y)), t = hs(q, X + Y) * 6.283; g.beginPath(); g.arc(X + Math.cos(t) * r * 1.6, Y + Math.sin(t) * r * 0.7, 0.55 * u, 0, 7); g.fill(); } };
    const dibuja = (f, X, Y, ...r) => { for (const ox of [-GL, 0, GL]) for (const oy of [-GL, 0, GL]) if (X + ox > -140 * u && X + ox < GL + 140 * u && Y + oy > -140 * u && Y + oy < GL + 140 * u) f(X + ox, Y + oy, ...r); };
    for (let i = 0; i < 26; i++) {
      const x0 = hs(i, 11) * GL, y0 = hs(i, 13) * GL, k = hs(i, 17), n = 2 + (hs(i, 19) * 4 | 0), s0 = (7 + hs(i, 23) * 5) * u;
      if (k < 0.05) { dibuja(rosa, x0, y0, 15 * u); continue; }
      if (k < 0.16) { dibuja(punteado, x0, y0, 16 * u); continue; }
      const P = []; for (let q = 0; q < n; q++) P.push([x0 + (hs(i * 7 + q, 29) - 0.5) * s0 * 6, y0 + (hs(i * 7 + q, 31) - 0.5) * s0 * 2.6, s0 * (0.7 + hs(i * 7 + q, 37) * 0.6), hs(i * 7 + q, 41)]);
      P.sort((a, b) => a[1] - b[1]); for (const [x, y, s, kk] of P) dibuja(k < 0.6 ? monte : arbol, x, y, k < 0.6 ? s : s * 0.8, kk);
    }
    TX = { W, d, man, gr, gl, pMan: null, pGr: null, pGl: null, ctx: null };
    return TX;
  }
  const trama = (g, T, nombre) => { if (T.ctx !== g) { T.ctx = g; T.pMan = T.pGr = T.pGl = null; } return T[nombre] || (T[nombre] = g.createPattern(T[nombre === 'pMan' ? 'man' : nombre === 'pGr' ? 'gr' : 'gl'], 'repeat')); };
  // trama con nivel de detalle: dos niveles fundidos, cada punto de la trama entre 1 y 2 px del aparato (a = px del aparato por unidad del mapa)
  function nivel(g, pat, a, alpha, x, y, w, h, gira) {
    const L = Math.log2(a), n = Math.floor(L), fr = L - n;
    for (const [q, p] of [[2 ** -n, 1 - fr], [2 ** -(n + 1), fr]]) {
      if (p < 0.03) continue; const m = new DOMMatrix([q, 0, 0, q, 0, 0]); if (gira) m.rotateSelf(gira); pat.setTransform(m);
      g.globalAlpha = alpha * p; g.fillStyle = pat; g.fillRect(x, y, w, h);
    }
    g.globalAlpha = 1;
  }

  // ---------- capas del mapa: gruesa (mundo entero) y fina (la vista), a partir de los campos U (desconocido) y X (explorado) ----------
  const MS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [3, 1], [0, 1], [3, 0], []];
  function contorno(F, w, h, t, ox, oy, d, salta) { // marching squares: segmentos en unidades del mapa
    const p = new Path2D();
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = F[j * w + i], b = F[j * w + i + 1], c = F[(j + 1) * w + i + 1], e = F[(j + 1) * w + i], q = (a > t) | (b > t) << 1 | (c > t) << 2 | (e > t) << 3;
      if (!q || q === 15 || (salta && salta(j * w + i))) continue;
      const pt = k => k === 0 ? [i + (t - a) / (b - a), j] : k === 1 ? [i + 1, j + (t - b) / (c - b)] : k === 2 ? [i + (t - e) / (c - e), j + 1] : [i, j + (t - a) / (e - a)], L = MS[q];
      for (let s = 0; s < L.length; s += 2) { const [x1, y1] = pt(L[s]), [x2, y2] = pt(L[s + 1]); p.moveTo(ox + (x1 + 0.5) * d, oy + (y1 + 0.5) * d); p.lineTo(ox + (x2 + 0.5) * d, oy + (y2 + 0.5) * d); }
    }
    return p;
  }
  function capas(U, X, w, h, ox, oy, d, fino) {
    const A = new Float32Array(w * h), EX = new Float32Array(w * h), UV = fino ? new Float32Array(w * h) : null, XV = fino ? new Float32Array(w * h) : null;
    const mk = () => new ImageData(w, h), am = mk(), bu = mk(), sh = mk(), gy = mk(), mu = mk(), xm = mk();
    for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i++) {
      const wx = ox + (x + 0.5) * d, wy = oy + (j + 0.5) * d, r = nz(wx, wy) + (fino ? nf(wx, wy) * 0.5 : 0), k = i * 4;
      const uv = U[i] + r * 0.32, a = sst(0.34, 0.58, uv), b = U[i] > 0.02 ? Math.exp(-(((uv - 0.5) / 0.075) ** 2)) : 0;
      const sombra = sst(0.04, 0.44, uv) * (1 - a), ex = sst(0.15, 0.7, X[i]) * (1 - a), xv = X[i] + r * 0.16, borde = !fino && X[i] > 0.02 ? Math.exp(-(((xv - 0.5) / 0.08) ** 2)) * (1 - a) : 0;
      A[i] = a; EX[i] = ex; if (fino) { UV[i] = uv; XV[i] = xv; }
      am.data[k] = am.data[k + 1] = am.data[k + 2] = 255; am.data[k + 3] = a * 255;
      bu.data[k] = 92; bu.data[k + 1] = 56; bu.data[k + 2] = 26; bu.data[k + 3] = 200 * b;
      sh.data[k] = 34; sh.data[k + 1] = 22; sh.data[k + 2] = 12; sh.data[k + 3] = 120 * sombra;
      gy.data[k] = gy.data[k + 1] = gy.data[k + 2] = 128; gy.data[k + 3] = 200 * ex;
      const m = Math.min(1, borde * 1.3); mu.data[k] = 236 - 110 * m; mu.data[k + 1] = 216 - 118 * m; mu.data[k + 2] = 176 - 108 * m; mu.data[k + 3] = 255 * Math.max(ex * 0.82, borde * 0.5);
      xm.data[k] = xm.data[k + 1] = xm.data[k + 2] = 255; xm.data[k + 3] = 255 * ex;
    }
    const cv = {}; for (const [n, I] of [['a', am], ['b', bu], ['sh', sh], ['g', gy], ['m', mu], ['x', xm]]) { cv[n] = lienzo(w, h); cv[n].getContext('2d').putImageData(I, 0, 0); }
    const out = { A, EX, cv };
    if (fino) { out.pu = contorno(UV, w, h, 0.46, ox, oy, d); out.px = contorno(XV, w, h, 0.5, ox, oy, d, i => U[i] > 0.22 || U[i + w + 1] > 0.22); }
    return out;
  }
  function muestrea(ST, w, h, ox, oy, d, sub) {
    const U = new Float32Array(w * h), X = new Float32Array(w * h), k = 1 / (sub.length * sub.length);
    for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i++) {
      let u = 0, e = 0; for (const sy of sub) for (const sx of sub) { const s = zonaEn(ST, ox + (x + sx) * d, oy + (j + sy) * d); if (s === 0) u += k; else if (s === 1) e += k; }
      U[i] = u; X[i] = e;
    }
    return [U, X];
  }

  let MW = 0, MH = 0, ST = null, firma = '', cur = null, prev = null, t0 = 0, ms = 0, msD = 0, espera = 0, ultimo = 0, A1 = null, X1 = null, serie = 0;
  function rehace() {
    espera = 0; if (!state || !N.activa() || !GEO || !GEO.ids) return;
    const T = texturas(), mw = Math.ceil(GW / MSC), mh = Math.ceil(GH / MSC); if (mw !== MW || mh !== MH) { MW = mw; MH = mh; cur = prev = null; firma = ''; }
    const n = NL + SEAZ.length, nuevo = new Uint8Array(n);
    for (let id = 0; id < n; id++) { const z = N.zona(id); nuevo[id] = z === 'visible' ? 2 : z === 'explored' ? 1 : 0; }
    const sig = MW + ':' + nuevo.join(''); if (sig === firma) return; const t = performance.now(); ultimo = t;
    recuerdaCaminos(ST, nuevo); ST = nuevo;
    // máscara gruesa: 1/6 de la rejilla, 2×2 submuestras (como antes: la prueba de B13/G2 lee A1/X1 con tapa())
    const d = MSC / RS, [U, X] = muestrea(ST, MW, MH, 0, 0, d, [1 / MSC, (MSC - 2) / MSC]);
    blur(U, MW, MH, 2, true); blur(U, MW, MH, 1, true); blur(X, MW, MH, 2, true); blur(X, MW, MH, 1, true);
    const C = capas(U, X, MW, MH, 0, 0, d, false); A1 = C.A; X1 = C.EX;
    // para el minimapa y el globo: la hoja entera a la escala de la vitela
    const w = lienzo(T.man.width, T.man.height), gw = w.getContext('2d'); gw.imageSmoothingEnabled = true;
    gw.drawImage(T.man, 0, 0); gw.globalCompositeOperation = 'destination-in'; gw.drawImage(C.cv.a, 0, 0, w.width, w.height);
    gw.globalCompositeOperation = 'source-atop'; gw.drawImage(C.cv.b, 0, 0, w.width, w.height); gw.globalCompositeOperation = 'destination-over'; gw.drawImage(C.cv.sh, 0, 0, w.width, w.height);
    const S = { n: ++serie, ST, cv: C.cv, w, D: null, P: null };
    if (cur && performance.now() - t0 < DUR && prev) soltarP(prev); // un cambio en medio de un fundido: el más viejo se va
    prev = cur; cur = S; t0 = performance.now(); firma = sig; ms = performance.now() - t; needFrame = true;
  }
  // máscara fina de la vista (y un margen): la rejilla entera o cada 2–4 celdas, según cuánto se ve
  function detalle(S, vx, vy, vw, vh) {
    const D = S.D; if (D && D.okEn(vx, vy, vw, vh)) return D;
    const t = performance.now(), m = 0.35, rx = vx - vw * m, ry = vy - vh * m, rw = vw * (1 + 2 * m), rh = vh * (1 + 2 * m);
    const celdas = rw * rh * RS * RS, paso = Math.max(1, Math.ceil(Math.sqrt(celdas / (CEL ? 70000 : 130000)))); if (paso >= MSC - 1) return S.D = null;
    const d = paso / RS, w = Math.ceil(rw / d) + 1, h = Math.ceil(rh / d) + 1, [U, X] = muestrea(S.ST, w, h, rx, ry, d, paso <= 2 ? [0.5] : [0.25, 0.75]);
    const r1 = Math.round(2 * MSC / paso), r2 = Math.round(MSC / paso); blur(U, w, h, r1, false); blur(U, w, h, r2, false); blur(X, w, h, r1, false); blur(X, w, h, r2, false);
    const C = capas(U, X, w, h, rx, ry, d, true), x1 = rx + w * d, y1 = ry + h * d;
    S.D = { x0: rx, y0: ry, x1, y1, d, paso, cv: C.cv, pu: C.pu, px: C.px, A: C.A, w, h,
      okEn(x, y, ww, hh) { // la vista entra en la región (en cualquier vuelta del mundo) y la finura sigue sirviendo
        const p = Math.max(1, Math.ceil(Math.sqrt(ww * hh * (1 + 2 * m) ** 2 * RS * RS / (CEL ? 70000 : 130000)))); if (p !== paso) return false;
        let rx0 = x - this.x0; if (vuelta()) rx0 = ((rx0 % W) + W) % W; return rx0 >= 0 && rx0 + ww <= this.x1 - this.x0 && y >= this.y0 && y + hh <= this.y1;
      } };
    S.P = null; msD = performance.now() - t; return S.D;
  }

  // ---------- en pantalla: se guarda por cámara ----------
  let Q = null, R = null; const rasca = (c, w, h) => { if (!c || c.width !== w || c.height !== h) c = lienzo(w, h); return c; };
  const soltarP = S => { if (S && S.P) { for (const k of ['o', 'sat', 'mul']) { const c = S.P[k]; if (c) c.width = c.height = 0; } S.P = null; } };
  function capa(g, S, D, nombre, a, em, f, offs) { // la capa del mundo entero y, encima, la fina de la vista
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.imageSmoothingEnabled = true;
    for (const j of offs) { g.setTransform(a, 0, 0, a, em + j * W * a, f); g.drawImage(S.cv[nombre], 0, 0, W, H); }
    if (D) for (const j of offs) { g.setTransform(a, 0, 0, a, em + j * W * a, f); g.clearRect(D.x0, D.y0, D.x1 - D.x0, D.y1 - D.y0); g.drawImage(D.cv[nombre], D.x0, D.y0, D.x1 - D.x0, D.y1 - D.y0); }
  }
  function pantalla(S, T, cw, ch, rf, leve) {
    const a = T.a * rf, f = T.f * rf, Wa = W * a, e0 = T.e * rf, em = vuelta() ? ((e0 % Wa) + Wa) % Wa : e0, w = Math.round(cw * rf), h = Math.round(ch * rf);
    const vx = -em / a, vy = -f / a, vw = w / a, vh = h / a, D = cam.z >= KD ? detalle(S, vuelta() ? ((vx % W) + W) % W : vx, vy, vw, vh) : null;
    const key = [em.toFixed(2), f.toFixed(2), a.toFixed(5), w, h, D ? D.x0 : '-', leve ? 1 : 0].join('|'); if (S.P && S.P.key === key) return S.P;
    const t = performance.now(), TT = texturas(), offs = vuelta() ? [-1, 0, 1].filter(j => em + j * Wa < w && em + (j + 1) * Wa > 0) : [0], P = S.P || {};
    P.o = rasca(P.o, w, h); const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1); P.mul = rasca(P.mul, hw, hh); P.sat = leve ? null : rasca(P.sat, hw, hh);
    Q = rasca(Q, w, h); R = rasca(R, w, h);
    const q = Q.getContext('2d'), r = R.getContext('2d'), o = P.o.getContext('2d'), ar = a * hw / w;
    // lo explorado: tono y multiplicación a media resolución (son suaves); el desaturado se salta en aparatos leves
    capa(P.mul.getContext('2d'), S, D, 'm', ar, em * hw / w, f * hw / w, offs); if (P.sat) capa(P.sat.getContext('2d'), S, D, 'g', ar, em * hw / w, f * hw / w, offs);
    // lo desconocido (Q): máscara → vitela → grano → glifos → quemado del borde
    capa(q, S, D, 'a', a, em, f, offs); q.setTransform(a, 0, 0, a, em, f);
    q.globalCompositeOperation = 'source-in'; const pm = trama(q, TT, 'pMan'); pm.setTransform(new DOMMatrix([W / TT.man.width, 0, 0, H / TT.man.height, 0, 0])); q.fillStyle = pm; q.fillRect(vx, vy, vw, vh);
    q.globalCompositeOperation = 'source-atop'; nivel(q, trama(q, TT, 'pGr'), a, leve ? 0.8 : 1, vx, vy, vw, vh); nivel(q, trama(q, TT, 'pGl'), a, 0.95, vx, vy, vw, vh);
    capa(r, S, D, 'b', a, em, f, offs); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(R, 0, 0);
    // el recuerdo (O): papel tenue con grano sobre lo explorado, la sombra de la hoja, la hoja y las líneas de tinta
    capa(o, S, D, 'x', a, em, f, offs); o.setTransform(a, 0, 0, a, em, f); o.globalCompositeOperation = 'source-in'; const pm2 = trama(o, TT, 'pMan'); pm2.setTransform(new DOMMatrix([W / TT.man.width, 0, 0, H / TT.man.height, 0, 0])); o.globalAlpha = 0.34; o.fillStyle = pm2; o.fillRect(vx, vy, vw, vh); o.globalAlpha = 1;
    o.globalCompositeOperation = 'source-atop'; nivel(o, trama(o, TT, 'pGr'), a, 1, vx, vy, vw, vh);
    capa(r, S, D, 'sh', a, em, f, offs); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.drawImage(R, 0, 0); o.drawImage(Q, 0, 0);
    if (D) { const px = DPX() * rf; o.lineCap = o.lineJoin = 'round'; for (const j of offs) { o.setTransform(a, 0, 0, a, em + j * Wa, f);
      o.strokeStyle = 'rgba(54,32,14,.78)'; o.lineWidth = 1.25 * px / a; o.stroke(D.pu); o.strokeStyle = 'rgba(255,244,214,.35)'; o.lineWidth = 0.8 * px / a; o.translate(-0.9 * px / a, -0.9 * px / a); o.stroke(D.pu);
      o.setTransform(a, 0, 0, a, em + j * Wa, f); o.strokeStyle = 'rgba(70,44,20,.6)'; o.lineWidth = 1 * px / a; o.setLineDash([3.2 * px / a, 2.4 * px / a]); o.stroke(D.px); o.setLineDash([]); } }
    o.setTransform(1, 0, 0, 1, 0, 0);
    P.key = key; P.em = em; P.rf = rf; S.P = P; medidas.hace.push(performance.now() - t); if (medidas.hace.length > 240) medidas.hace.shift(); return P;
  }

  const listo = () => { try { return N.activa() && !!cur; } catch (e) { return false; } };
  function pide(ya) { // a lo sumo una reconstrucción cada 250 ms; la última siempre llega
    if (espera) return; const falta = 250 - (performance.now() - ultimo);
    if (ya || falta <= 0) return rehace(); espera = setTimeout(() => { espera = 0; rehace(); }, falta);
  }
  let deQuien = null, quien = null, apagada = false, camT = '', movT = 0, aviso = 0;
  const olvida = () => { soltarP(cur); soltarP(prev); cur = prev = null; firma = ''; ST = null; memCam.clear(); memMur.k = ''; clearTimeout(espera); espera = 0; };
  window.paintFog = function () { const r = orig.paint.apply(this, arguments); try { if (N.activa()) { const q = state.player + '|' + (state.seed ?? '') + '|' + (state.gid ?? ''); if (q !== deQuien || quien !== state) { deQuien = q; quien = state; olvida(); } pide(!cur); } } catch (e) { console.warn('niebla G2', e); } return r; };
  const medidas = { hace: [], dib: [] };
  window.drawFog = function (c, w, h) {
    if (apagada || !listo() || quien !== state) return orig.draw(c, w, h);
    const t = performance.now(), k = prev ? Math.min(1, (t - t0) / DUR) : 1, leve = CEL || (typeof LIGHT !== 'undefined' && !!LIGHT), sets = k < 1 ? [[prev, 1 - k], [cur, k]] : [[cur, 1]];
    const principal = typeof cv !== 'undefined' && c.canvas === cv && w === W;
    c.save(); c.imageSmoothingEnabled = true;
    if (!principal) { // minimapa y globo: las capas del mundo entero
      for (const [S, al] of sets) { c.globalAlpha = al; if (!leve) { c.globalCompositeOperation = 'saturation'; c.drawImage(S.cv.g, 0, 0, w, h); } c.globalCompositeOperation = 'multiply'; c.drawImage(S.cv.m, 0, 0, w, h); c.globalCompositeOperation = 'source-over'; c.drawImage(S.w, 0, 0, w, h); }
    } else {
      const T = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height, ck = [T.a, T.f, vuelta() ? ((T.e % (W * T.a)) + W * T.a) % (W * T.a) : T.e].map(v => v.toFixed(3)).join();
      if (ck !== camT) { camT = ck; movT = t; } const mueve = t - movT < 160, base = Math.min(1, Math.sqrt((leve ? 2.2e6 : 4.6e6) / (cw * ch))), rf = mueve ? base * 0.5 : base;
      if (mueve) { clearTimeout(aviso); aviso = setTimeout(() => { needFrame = true; }, 180); }
      const x0 = T.e, x1 = T.e + W * T.a; // esta vuelta del mundo: cada llamada pinta sólo su franja
      for (const [S, al] of sets) {
        const P = pantalla(S, T, cw, ch, rf, leve); c.setTransform(1, 0, 0, 1, 0, 0);
        if (vuelta()) { c.beginPath(); c.rect(Math.max(0, x0), 0, Math.min(cw, x1) - Math.max(0, x0), ch); c.clip(); }
        c.globalAlpha = al; if (P.sat) { c.globalCompositeOperation = 'saturation'; c.drawImage(P.sat, 0, 0, cw, ch); }
        c.globalCompositeOperation = 'multiply'; c.drawImage(P.mul, 0, 0, cw, ch); c.globalCompositeOperation = 'source-over'; c.drawImage(P.o, 0, 0, cw, ch);
      }
    }
    c.restore(); if (k < 1) needFrame = true; else if (prev) { soltarP(prev); prev = null; }
    medidas.dib.push(performance.now() - t); if (medidas.dib.length > 240) medidas.dib.shift();
  };

  // ---------- para index.html (contrato en pruebas/niebla-g2.md; el parche no está aplicado) ----------
  // caminos: lo visible va vivo; lo explorado, tal como se vio por última vez; lo desconocido, nada
  const memCam = new Map(); let camSig = null, camOut = null;
  function recuerdaCaminos(antes, ahora) {
    if (typeof buildRoads !== 'function') return; let L; try { L = buildRoads(); } catch (e) { return; }
    for (const r of L) if (r.ids.every(id => ahora[id] === 2) || (antes && r.ids.every(id => antes[id] === 2))) memCam.set(r.ids.join('-'), r);
    camSig = null;
  }
  function caminos(L) {
    if (!listo() || !ST) return L; const sig = firma + '|' + memCam.size; if (camSig === sig && camOut && camOut.src === L) return camOut;
    const vivos = L.filter(r => r.ids.every(id => ST[id] === 2)), claves = new Set(vivos.map(r => r.ids.join('-')));
    const out = vivos.concat([...memCam].filter(([k, r]) => !claves.has(k) && r.ids.every(id => ST[id] >= 1) && !r.ids.every(id => ST[id] === 2)).map(e => e[1]));
    out.src = L; camSig = sig; camOut = out; return out;
  }
  // muros compartidos para DIBUJAR (no para las reglas: conMuro() sigue con sharedWallPts()): salen de mapa13()
  const memMur = { k: '', L: null };
  function muros() {
    if (!listo() || typeof mapa13 !== 'function' || typeof BORD === 'undefined') return null;
    const M = mapa13(), k = M.map(p => p.b && p.b.muro > 0 && p.owner !== 'neutral' ? p.id + p.owner + (p.breach ? 'x' : '') : '').join(',') + BORD.length;
    if (k === memMur.k) return memMur.L; const L = [], muro = M.map(p => !!p.b && p.owner !== 'neutral' && p.b.muro > 0);
    for (const e of BORD) { if (e.a >= NL || e.b >= NL) continue; const A = M[e.a], B = M[e.b], same = A.owner === B.owner;
      if (same ? !(muro[e.a] && muro[e.b]) : !(muro[e.a] || muro[e.b])) continue;
      const broken = [A, B].filter(q => muro[q.id]).every(q => q.breach), Rr = []; let carry = 0;
      for (let i = 1; i < e.pts.length; i++) { const [ax, ay] = e.pts[i - 1], [bx, by] = e.pts[i], Ln = Math.hypot(bx - ax, by - ay); if (!Ln) continue; const ux = (bx - ax) / Ln, uy = (by - ay) / Ln;
        for (let dd = carry; dd < Ln; dd += 2) Rr.push([ax + ux * dd, ay + uy * dd, ux, uy]); carry = (carry - Ln) % 2; if (carry < 0) carry += 2; }
      L.push({ e, R: Rr, broken, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }); }
    memMur.k = k; memMur.L = L; return L;
  }
  const vivo = id => !listo() || N.zona(id) === 'visible'; // chispas, viajeros e incendios: sólo lo que se ve ahora

  // para las pruebas: cuánto tapa la capa en un punto del mapa (0..1), sin leer píxeles
  const pct = (L, p) => { if (!L.length) return 0; const s = [...L].sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3); };
  window.NIEBLA_G2 = Object.freeze({
    version: 'g2-2', listo, ms: () => ms, msDetalle: () => msD, firma: () => firma, rehace: () => { firma = ''; ultimo = 0; rehace(); },
    tapa(x, y) { if (!A1) return null; const i = Math.min(MH - 1, Math.max(0, (y * RS / MSC) | 0)) * MW + Math.min(MW - 1, Math.max(0, (((x % W) + W) % W * RS / MSC) | 0)); return { desconocido: A1[i], recuerdo: X1[i] }; },
    fino(x, y) { const D = cur && cur.D; if (!D) return null; let dx = x - D.x0; if (vuelta()) dx = ((dx % W) + W) % W; const i = Math.floor(dx / D.d), j = Math.floor((y - D.y0) / D.d); if (i < 0 || j < 0 || i >= D.w || j >= D.h) return null; return { desconocido: D.A[j * D.w + i], paso: D.paso }; },
    mascara: () => A1 && X1 ? A1.reduce((s, v, i) => (s * 31 + Math.round(v * 255) * 7 + Math.round(X1[i] * 255)) >>> 0, 7) : null,
    medidas: () => ({ construye: { p50: pct(medidas.hace, 0.5), p95: pct(medidas.hace, 0.95), n: medidas.hace.length }, dibuja: { p50: pct(medidas.dib, 0.5), p95: pct(medidas.dib, 0.95), n: medidas.dib.length }, detalle: +msD.toFixed(2), rehace: +ms.toFixed(2) }),
    limpiaMedidas: () => { medidas.hace.length = medidas.dib.length = 0; },
    apagar: v => { apagada = !!v; needFrame = true; },
    caminos, muros, vivo
  });
  try { if (state) { quien = state; deQuien = state.player + '|' + (state.seed ?? '') + '|' + (state.gid ?? ''); } if (N.activa()) pide(true); } catch (e) { }
})();
