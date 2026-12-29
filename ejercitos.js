// Ejércitos con estandarte: de lejos se ve solo el estandarte; al acercar aparecen sus tropas y, más cerca,
// el ejército formado por unidades, cada una con su número. Usa las figuras y los ayudantes de index.html.
window.EJER = (() => {
  const V = 'v1', PROP = 0.5; // alto del paño respecto del ancho: 1 / PROP
  const TELA = {}, PANO = new Map(), SOMB = new Map();
  const TIRAN = new Set(['arq', 'bal', 'cle']), MONTAN = new Set(['cab', 'amo', 'cpe']);
  const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // a qué acercamiento empieza cada nivel; en pantallas muy densas el mapa se acerca menos
  const cortes = () => { const m = zMax(); return { tropas: Math.min(1.75, m * 0.45), formado: Math.min(3.3, m * 0.74) }; };

  function tela(f) {
    if (!(f in TELA)) {
      TELA[f] = null; const im = new Image(); im.onload = () => { TELA[f] = im; for (const k of PANO.keys()) if (k.startsWith(f + '|')) PANO.delete(k); needFrame = true; };
      if (f !== 'neutral') im.src = `img/ejercitos/${f}.webp?${V}`;
    }
    return TELA[f];
  }
  // el paño ondeando, en 12 cuadros que se dibujan una sola vez por reino y tamaño (w en píxeles de pantalla)
  function pano(f, w, i) {
    w = Math.max(8, Math.round(w / 6) * 6); const k = `${f}|${w}|${i}`; let q = PANO.get(k); if (q) return q;
    if (PANO.size > 260) PANO.clear();
    const im = tela(f), h = w / PROP, mg = w * 0.2; q = lienzo(w + mg * 2, h + 2); q.mg = mg; q.w = w; const g = q.getContext('2d'), N = Math.max(10, Math.min(48, Math.round(h / 3))), T = i / 12 * 6.2832; g.imageSmoothingQuality = 'high';
    for (let j = 0; j < N; j++) { const u = j / N, o = (Math.sin(T - u * 4.6) * 0.08 + Math.sin(T * 2 - u * 9) * 0.02) * w * u; if (im) g.drawImage(im, 0, u * im.height, im.width, im.height / N, mg + o, u * h, w, h / N + 0.7); else { g.fillStyle = fcol(f); g.fillRect(mg + o, u * h, w, h / N + 0.7); } }
    if (!im) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h + 2); g.lineTo(mg + w / 2, h * 0.8); g.lineTo(mg * 2 + w, h + 2); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'source-atop'; const l = g.createLinearGradient(mg, 0, mg + w, h * 0.18), d = Math.sin(T) * 0.07; // pliegues
    l.addColorStop(0, 'rgba(255,240,205,.22)'); l.addColorStop(0.26 + d, 'rgba(255,240,205,.04)'); l.addColorStop(0.5 + d, 'rgba(16,12,24,.2)'); l.addColorStop(0.72 + d, 'rgba(255,240,205,.12)'); l.addColorStop(1, 'rgba(16,12,24,.3)'); g.fillStyle = l; g.fillRect(0, 0, q.width, q.height);
    const s = g.createLinearGradient(0, 0, 0, h * 0.1); s.addColorStop(0, 'rgba(10,8,18,.45)'); s.addColorStop(1, 'rgba(10,8,18,0)'); g.fillStyle = s; g.fillRect(0, 0, q.width, h * 0.1);
    PANO.set(k, q); return q;
  }
  // x, y: pie del asta; h: alto (todo en unidades del mapa; e = píxeles de pantalla por unidad)
  function estandarte(c, a, x, y, h, e, now, borde) {
    const f = a.f === 'neutral' ? 'neutral' : AF(a.f), w = h * 0.36, L = w / PROP, yt = y - h * 0.94, i = Math.floor(now * 7 + a.id * 5) % 12, p = pano(f, w * e, (i + 12) % 12), r = w / p.w;
    const asta = (col, gr) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = gr; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); };
    c.save(); c.transform(1, 0, -0.75, -0.24, 0.75 * y, 1.24 * y); c.globalAlpha *= 0.24; asta('#10131c', h * 0.035); c.fillStyle = '#10131c'; c.fillRect(x - w / 2, yt, w, L * 0.9); c.restore(); // sombra sobre el suelo
    asta('rgba(20,13,7,.9)', h * 0.046); asta('#6b4826', h * 0.026);
    c.drawImage(p, x - w / 2 - p.mg * r, yt, p.width * r, p.height * r);
    c.lineWidth = h * 0.044; c.strokeStyle = 'rgba(20,13,7,.9)'; c.beginPath(); c.moveTo(x - w * 0.6, yt); c.lineTo(x + w * 0.6, yt); c.stroke(); c.lineWidth = h * 0.024; c.strokeStyle = borde; c.stroke();
    c.beginPath(); c.moveTo(x, y - h * 1.12); c.lineTo(x + h * 0.03, y - h * 1.04); c.lineTo(x, y - h * 0.97); c.lineTo(x - h * 0.03, y - h * 1.04); c.closePath(); c.fillStyle = borde; c.fill(); c.lineWidth = h * 0.012; c.strokeStyle = 'rgba(20,13,7,.9)'; c.stroke();
  }
  // sombra de cada figura: su silueta acostada hacia la derecha, guardada por reino y tipo
  function sombra(t, f) {
    const k = AF(f) + '-' + t; if (SOMB.has(k)) return SOMB.get(k); const im = sqImg(f, SQ_KEY[t]); if (!im) return null;
    const H = 60, s = H / im.height, w = im.width * s, q = lienzo(w + 90, 34), g = q.getContext('2d'); g.filter = 'blur(1.2px)'; g.setTransform(1, 0, -1.05, 0.3, 1.05 * H + 6, 32 - 0.3 * H); g.drawImage(im, 0, 0, w, H); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(16,19,28,.5)'; g.fillRect(0, 0, q.width, 34);
    q.ax = 6 + w / 2; q.ay = 31; q.H = H; SOMB.set(k, q); return q;
  }
  // cada cuadro de la figura, a su tamaño en pantalla y con más luz (de lejos el contorno la oscurece); se dibuja una vez
  const FIGU = new Map(); let FIGK = 0;
  function cuadro(t, f, H, e, mv, i) {
    const p = Math.max(8, Math.round(H * e / 2) * 2); if (p !== FIGK || FIGU.size > 900) { if (FIGU.size > 300) FIGU.clear(); FIGK = p; }
    const m = animOf(f, t), n = m ? m[mv][1] : 1, dur = m ? m[mv][7] : 1, j = m ? (i < 0 ? 0 : Math.floor(i / dur * n) % n) : 0, k = `${f}|${t}|${p}|${m ? mv + j : galaOn(f) ? 'g' : 'q'}`; let q = FIGU.get(k); if (q) return q;
    if (!m && !sqImg(f, SQ_KEY[t])) return null;
    const A = p * 1.5 * figAlto(f, SQ_KEY[t]), a = lienzo(A * 2.2, A * 1.5), g = a.getContext('2d'), s = p / 1.5, X = a.width / 2, Y = Math.round(A * 1.25); g.imageSmoothingQuality = 'high';
    if (!m || !figAnim(g, t, X, Y - s * 0.38, s, f, 1, mv, (j + 0.5) / n * dur)) figure(g, t, X, Y - s * 0.38, s, f, 1, 0, 0);
    q = lienzo(a.width, a.height); const o = q.getContext('2d'); o.filter = 'brightness(1.34) saturate(1.18) contrast(.94)'; o.drawImage(a, 0, 0); q.ax = X; q.ay = Y; q.e = p / H; q.p = p; FIGU.set(k, q); return q;
  }
  function placa(c, a, x, y, h, n, mine, texto) {
    c.save(); c.font = `800 ${h * 0.74}px "Alegreya Sans","Inter",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.max(h * 1.45, c.measureText(n).width + h * 0.8);
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.24); c.fillStyle = 'rgba(26,18,11,.92)'; c.fill(); c.lineWidth = h * 0.08; c.strokeStyle = borde(a, mine); c.stroke(); c.fillStyle = '#fff3d8'; c.fillText(n, x, y + h * 0.05);
    if (texto) { c.font = `700 ${h * 0.72}px "Alegreya Sans","Inter",system-ui,sans-serif`; c.lineJoin = 'round'; c.lineWidth = h * 0.22; c.strokeStyle = 'rgba(20,14,8,.85)'; c.strokeText(texto, x, y + h * 1.05); c.fillText(texto, x, y + h * 1.05); }
    c.restore();
  }
  const borde = (a, mine) => mine ? '#f1c75b' : state.player && a.f !== 'neutral' && hostile(a.f, state.player) ? '#e0503a' : '#d8ccb0';
  const unidades = a => { const u = LANDU.filter(t => a.u[t] >= 0.5 && SQ_KEY[t]).map(t => [t, Math.ceil(a.u[t])]).sort((p, q) => q[1] - p[1]); return u.length ? u : [[dominant(a.u), Math.ceil(count(a.u))]]; };

  // el ejército formado: infantería adelante, tiradores detrás, jinetes en los flancos
  function bloques(a, p, rot) {
    const u = unidades(a), sep = espSep(a.f), aire = p * 0.55;
    const bl = u.map(([t, n]) => { const m = MONTAN.has(t), v = figurasPeloton(t, n), cols = Math.ceil(Math.sqrt(v * (m ? 1.5 : 2.4))), sx = p * (m ? 0.86 : 0.56) * sep, sy = p * (m ? 0.42 : 0.34) * sep, filas = Math.ceil(v / cols); return { t, n, v, cols, filas, sx, sy, w: cols * sx, h: (filas - 1) * sy }; });
    const pie = bl.filter(b => !MONTAN.has(b.t) && !TIRAN.has(b.t)), tir = bl.filter(b => TIRAN.has(b.t)), ala = bl.filter(b => MONTAN.has(b.t)), ancho = l => l.reduce((s, b) => s + b.w + aire, -aire);
    const fila = (l, y) => { let x = -ancho(l) / 2; for (const b of l) { b.x = x + b.w / 2; b.y = y; x += b.w + aire; } };
    const hp = Math.max(0, ...pie.map(b => b.h)); if (pie.length && tir.length) { fila(tir, -hp - p * 1.05 - rot); fila(pie, 0); } else fila(pie.length ? pie : tir, 0);
    const wc = Math.max(0, pie.length ? ancho(pie) : 0, tir.length ? ancho(tir) : 0); let d = wc / 2 + aire, iz = -wc / 2 - aire;
    if (!wc) fila(ala, 0); else ala.forEach((b, i) => { b.y = -p * 0.3; if (i % 2) { b.x = iz - b.w / 2; iz -= b.w + aire; } else { b.x = d + b.w / 2; d += b.w + aire; } });
    return bl;
  }

  // acampado, el ejército se para al sur de la ciudad o de la aldea, siempre en el mismo punto del terreno: el zoom no lo corre
  function estima(a) { if (a.esp && a.esp[0] === a.at) return [0, 0]; // acampó en el punto que eligió el jugador
    const d = DISP.get(a.id), P0 = a.at !== null && a.at >= 0 && !(d && d.moving) ? P(a.at) : null; if (!P0) return [0, 0];
    const L = armiesAt(a.at), i = Math.max(0, L.findIndex(q => q.id === a.id)), n = L.length, ciu = P0.city || P0.capital, id = [a.at, n, i, ciu ? cityR(P0).toFixed(0) : 0].join(); if (d && d.bk === id) return d.bq;
    const [x, y] = dpos(a), s = ciu ? citySite(P0) : { x, y }, m = ciu ? cityR(P0) * CITY_SCALE * 0.66 + 9 : 5, l = (i - (n - 1) / 2) * 24, seco = (X, Y) => ![[0, 0], [8, 0], [-8, 0], [0, -5], [0, 5]].some(([u, v]) => wetAt(X + u, Y + v)); let q = [0, 0];
    bus: for (const g of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.14]) for (const f of [1, 1.25, 0.8]) { const X = s.x + Math.sin(g) * m * f / 0.66 + l * Math.cos(g), Y = s.y + Math.cos(g) * m * f; if (seco(X, Y)) { q = [wdx(X - x), Y - y]; break bus; } }
    if (d) { d.bk = id; d.bq = q; } return q;
  }
  function ancla(a, k) { const [x, y] = (window.MUNDO && MUNDO.sitioDe && MUNDO.sitioDe(a)) || estima(a), d = DISP.get(a.id); if (!d) return [x, y];
    // el estandarte camina hasta su lugar nuevo al llegar, al salir y al mudarse; nunca salta
    const t = performance.now() / 1000, dt = t - (d.ant || 0), X = d.x + x, Y = d.y + y, ex = d.ax == null ? 0 : wdx(X - d.ax), ey = d.ay == null ? 0 : Y - d.ay, l = Math.hypot(ex, ey); d.ant = t;
    if (d.ax == null || dt > 1 || !(l < 170) || l < 0.2) { d.ax = X; d.ay = Y; } else { const p = Math.min(1, dt * (d.moving ? 5 : 1.6)); d.ax += ex * p; d.ay += ey * p; needFrame = true; }
    d.anx = wdx(d.ax - d.x); d.any = d.ay - d.y; return [d.anx, d.any]; }
  // de cerca, sus soldados se ven a escala real en el terreno (mundo.js): acá van solo el estandarte, las placas y la marca de elegido
  function real(a, R, x, y, k, sel, mine, fighting, now, d, px, e) {
    const c = ctx, col = borde(a, mine), al0 = c.globalAlpha, K = cortes(), lejos = 1 - suave(4.5, 8, cam.z); if (R.marcha) [x, y] = R.c;
    if (sel || fighting) { c.globalAlpha = al0 * R.f; c.lineWidth = 2.4 * px; c.strokeStyle = fighting ? '#d63c28' : '#f1c75b'; for (const b of R.bl) { c.beginPath(); b.e.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = fighting ? 'rgba(214,60,40,.10)' : 'rgba(241,199,91,.14)'; c.fill(); c.setLineDash([9 * px, 5 * px]); c.lineDashOffset = -now * 26 * px; c.stroke(); } c.setLineDash([]); c.globalAlpha = al0; }
    if (mine) MUNDO.marcas(c, a, px, now);
    if (threatOf(a)) threatHalo(c, x, y, 34 * px, 18 * px, now);
    const h = (tacOf(a) && cam.z > 7 ? 34 : 46 + 22 * lejos) * px, by = y; estandarte(c, a, x, by, h, e, now, col); c.globalAlpha = al0;
    if (cam.z > 6) for (const b of R.bl) { const yb = Math.max(...b.e.map(q => q[1])); placa(c, a, b.c[0], yb + 9 * px, 14 * px, b.n, mine, cam.z > 10 ? U[b.t].n : ''); if ((b.fl || b.est) && fighting) { const ya = Math.min(...b.e.map(q => q[1])) - 7 * px, tx = b.est === 'h' ? _t('¡Huyen!') : b.est === 'c' ? _t('¡Carga!') : b.est === 'a' && !b.fl ? _t('Aguantan') : b.fl === 2 ? _t('Por detrás +50 %') : _t('De costado +25 %'); c.font = `700 ${12 * px}px "Alegreya Sans","Inter",system-ui,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 3.4 * px; c.strokeStyle = 'rgba(20,14,8,.9)'; c.strokeText(tx, b.c[0], ya); c.fillStyle = mine ? '#ffe08a' : '#ff9a86'; c.fillText(tx, b.c[0], ya); } }
    countPill(a, x, by + 9 * px, 13 * px, mine); engMark(a, x - 23 * px, by + 9 * px, 13 * px);
  }
  function dibujar(a, x, y, k0, sel, mine, fighting, now) {
    const k = Math.min(k0, zMax()), an = ancla(a, k0); x += an[0]; y += an[1]; // más cerca que el mapa pintado, las figuras ya no crecen
    const c = ctx, d = DISP.get(a.id) || { face: 1, faceS: 1, moving: false, walk: 0 }, px = 1 / k0, e = c.getTransform().a, K = cortes(), ES = window.MUNDO && MUNDO.estampa && k0 > 1.3 ? MUNDO.estampa(a) : null, n2 = ES ? 0 : suave(K.tropas - 0.2, K.tropas + 0.05, k), n3 = ES ? 0 : suave(K.formado - 0.25, K.formado + 0.05, k);
    const TR = window.MUNDO && MUNDO.tropa ? MUNDO.tropa(a) : null; if (TR) return real(a, TR, x, y, k, sel, mine, fighting, now, d, px, e);
    const chico = viewW < 700 ? 0.82 : 1, pop = d.born ? Math.min(1, (now - d.born) * 2.5) : 1, tot = Math.ceil(count(a.u)), cara = d.faceS === undefined ? d.face : d.faceS, col = borde(a, mine);
    const p = (n3 > 0 ? (18 + 4.4 * k) * chico * Math.min(0.46, 1.8 / Math.sqrt(Math.max(1, tot))) : 0) * px, pm = (24 + 7 * k) * px * chico, bl = n3 > 0 ? bloques(a, p, 27 * px) : [];
    // lo que ocupa en el suelo
    let x0 = -18 * px, x1 = 18 * px, y0 = 0; if (n3 > 0.5) for (const b of bl) { x0 = Math.min(x0, b.x - b.w / 2 - p * 0.3); x1 = Math.max(x1, b.x + b.w / 2 + p * 0.3); y0 = Math.min(y0, b.y - b.h); } else if (n2 > 0.5) { x0 = -pm * 1.25; x1 = pm * 1.25; }
    const cx = x + (x0 + x1) / 2, cy = y + y0 / 2, rw = (x1 - x0) / 2 + 6 * px, rh = Math.max(9 * px, -y0 / 2 + (n2 > 0.5 ? 13 : 8) * px), aro = m => { c.beginPath(); c.ellipse(cx, cy, rw * m, rh * m, 0, 0, 7); };
    if (ES) { const al = c.globalAlpha; c.globalAlpha = al * suave(1.3, 1.8, k0); c.imageSmoothingEnabled = true; c.drawImage(ES.c, x - an[0] + ES.x0, y - an[1] + ES.y0, ES.w, ES.h); c.globalAlpha = al; }
    if (threatOf(a)) threatHalo(c, cx, cy, rw * 1.3, rh * 1.4, now);
    if (sel) { aro(1); c.fillStyle = 'rgba(241,199,91,.2)'; c.fill(); c.setLineDash([9 * px, 5 * px]); c.lineDashOffset = -now * 26 * px; c.lineWidth = 2.6 * px; c.strokeStyle = '#f1c75b'; c.stroke(); c.setLineDash([]); }
    if (fighting) { const pr = (now * 1.4) % 1; aro(1 + pr * 0.25); c.strokeStyle = `rgba(214,60,40,${0.85 * (1 - pr)})`; c.lineWidth = 3 * px; c.stroke(); }
    if (d.moving && d.hx !== undefined && n2 < 0.5) { const ax = x + d.hx * 26 * px, ay = y + d.hy * 15 * px, u = 7 * px; c.beginPath(); c.moveTo(ax + d.hx * u, ay + d.hy * u); c.lineTo(ax - d.hy * u * 0.7, ay + d.hx * u * 0.7); c.lineTo(ax + d.hy * u * 0.7, ay - d.hx * u * 0.7); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = px; c.strokeStyle = 'rgba(28,22,16,.85)'; c.stroke(); }
    // estandarte: solo de lejos, detrás de las tropas de cerca
    const neu = a.f === 'neutral' ? 0.68 : 1, lejos = Math.min(60, 34 + 14 * k), h = neu * (lejos + (Math.min(118, 74 + 9 * k) - lejos) * n2) * px * pop, bam = d.moving ? Math.abs(Math.sin(d.walk * 0.9)) * 1.6 * px : 0, ex = x + (x0 - 8 * px) * n3, ey = y - 6 * px * n2 - (n3 > 0 ? -y0 * 0.35 * n3 : 0) - bam;
    estandarte(c, a, ex, ey, h, e, now, col);
    const foe = fighting ? enemyNear(a) : null; let fx = 0; if (foe) fx = dpos(foe)[0] - x;
    const cr = foe ? (fx >= 0 ? 1 : -1) : cara, F = [];
    const figura = (t, X, Y, H, i, al) => F.push([t, X, Y, H, i, al]);
    if (n2 > 0 && n3 < 1) { const L = unidades(a).slice(0, 3); L.forEach(([t], i) => figura(t, x + (i - (L.length - 1) / 2) * pm * 0.86 * espSep(a.f) + pm * 0.06, y + (L.length === 3 && i === 1 ? pm * 0.14 : 0), pm, i, n2 * (1 - n3))); }
    if (n3 > 0) for (const b of bl) for (let i = 0; i < b.v; i++) { const r = Math.floor(i / b.cols), q = Math.min(b.cols, b.v - r * b.cols), j = (Math.sin(i * 12.9 + b.n) * 43758.5) % 1; figura(b.t, x + b.x + (i % b.cols - (q - 1) / 2) * b.sx + j * p * 0.06 + (r % 2) * b.sx * 0.22, y + b.y - (b.filas - 1 - r) * b.sy + j * p * 0.05, p, i, n3); }
    F.sort((u, v) => u[2] - v[2]); const al0 = c.globalAlpha;
    for (const [t, X, Y, H, , al] of F) { const s = sombra(t, a.f); if (!s) continue; const r = H * figAlto(a.f, SQ_KEY[t]) / 1.5 / s.H * 1.05; c.globalAlpha = al0 * al; c.drawImage(s, X - s.ax * r, Y - s.ay * r, s.width * r, s.height * r); }
    for (const [t, X, Y, H, i, al] of F) {
      const s = H / 1.5 * pop, ph = d.moving ? Math.sin(d.walk + i * 1.9) : 0; c.globalAlpha = al0 * al;
const q = cuadro(t, a.f, H, e, d.moving ? 'c' : 'a', d.moving ? d.walk / 6.2832 + i * 0.27 : foe && state.speed > 0 ? now + i * 0.53 : -1); if (!q) continue;
      const r = H * pop / q.p; c.save(); c.translate(X, Y - Math.abs(ph) * s * 0.05); c.scale(cr * r, r); c.drawImage(q, -q.ax, -q.ay); c.restore();
    }
    if (n3 > 0.5) { c.globalAlpha = al0 * n3; const hp = 14 * px; for (const b of bl) placa(c, a, x + b.x, y + b.y + 11 * px, hp, b.n, mine, k > K.formado + 0.4 ? U[b.t].n : ''); }
    c.globalAlpha = al0; const R = (12 + 3 * n2) * px, py = n3 > 0.5 ? ey + 10 * px : y + (n2 > 0.5 ? pm * 0.14 + 12 * px : 9 * px), pxx = n3 > 0.5 ? ex : x;
    countPill(a, pxx, py, R, mine); engMark(a, pxx - R * 1.75, py, R);
  }
  // ---------- barcos: los mismos en todos los zoom, a escala real y con su gente a bordo (3d/ciudad/naves.py) ----------
  const NV = 'v1', KN = 3.2, CYN = 0.62, ANCHO = { tra: 11, gal: 15, nav: 13, lev: 18 }, LARGO = { tra: 24, gal: 32, nav: 32, lev: 50 }, GRANDES = { gigante: 1.45, troll: 1.2, centauro: 1.2, gnomo: 0.85, hada: 0.88 }, HOJA = new Map(), CHICO = matchMedia('(pointer: coarse)').matches; let NAVES = null, sinNaves = false;
  function hojaNave(r, k) {
    if (!NAVES) { NAVES = {}; fetch('img/ciudad3/naves.json?' + NV).then(q => q.json()).then(q => { NAVES = q; NAVES.ok = 1; needFrame = true; }).catch(() => { sinNaves = true; needFrame = true; }); } if (!NAVES.ok) return null; if (!NAVES[r]) r = 'neutral'; if (!NAVES[r]) return null;
    const id = r + '-' + k; let h = HOJA.get(id); if (!h) { h = { J: NAVES[r][k], im: null, mini: null }; HOJA.set(id, h); const im = new Image(); im.onload = () => { im.onload = null; const m = lienzo(im.width / 4, im.height / 4), g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, m.width, m.height); h.mini = m; if (CHICO) { const u = lienzo(im.width * 0.75, im.height * 0.75), w = u.getContext('2d'); w.imageSmoothingQuality = 'high'; w.drawImage(im, 0, 0, u.width, u.height); h.im = u; im.src = 'data:,'; } else h.im = im; needFrame = true; }; im.src = `img/ciudad3/nave-${id}.webp?${NV}`; }
    h.uso = performance.now(); if (HOJA.size > (CHICO ? 8 : 14)) for (const [q, v] of HOJA) if (v.uso < h.uso - 20000) { for (const w of [v.im, v.mini]) if (w) w.getContext ? (w.width = w.height = 0) : (w.src = 'data:,'); HOJA.delete(q); } return h.im ? h : null;
  }
  const ESPUMA = (() => { const q = lienzo(48, 48), g = q.getContext('2d'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 15, x = 24 + Math.cos(a) * r, y = 24 + Math.sin(a) * r, l = g.createRadialGradient(x, y, 0, x, y, 7); l.addColorStop(0, 'rgba(242,251,255,.34)'); l.addColorStop(1, 'rgba(242,251,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 48, 48); } return q; })();
  // un barco: x, y = centro en el agua; (hx, hy) = hacia dónde mira en el mapa; m = tamaño (1 = real); va = navegando
  function barco(c, r, k, x, y, hx, hy, m, k0, now, i, va) {
    const h = hojaNave(r, k); if (!h) return false; const fb = -hy / CYN, d = ((Math.round(Math.atan2(fb, hx) * 4 / Math.PI) % 8) + 8) % 8, v = h.J.v[d], z = m / KN / h.J.ppm, e = c.getTransform().a, L = LARGO[k] * (GRANDES[r] || 1) * m / KN, l = Math.hypot(hx, fb) || 1, ux = hx / l, uy = -fb / l * CYN, al = c.globalAlpha;
    if (va && L * k0 > 9) { // estela: dos bigotes que se abren desde la proa y la espuma que deja la popa
      const nx = fb / l, ny = hx / l * CYN, W = L * 0.2; c.lineCap = 'round';
      for (const q of [-1, 1]) for (let j = 0; j < 7; j++) { const t0 = j / 7, t1 = t0 + 0.12, o = 0.5 + 0.5 * Math.sin(now * 3 - j * 1.4 + i), P = t => [x + ux * L * (0.46 - t * 1.25) + nx * q * W * (0.12 + t * 1.5), y + uy * L * (0.46 - t * 1.25) + ny * q * W * (0.12 + t * 1.5)]; c.globalAlpha = al * (1 - t0) * (0.35 + 0.25 * o); c.strokeStyle = '#f2fbff'; c.lineWidth = L * (0.022 + 0.012 * o); c.beginPath(); c.moveTo(...P(t0)); c.lineTo(...P(t1)); c.stroke(); }
      for (let j = 0; j < 6; j++) { const t = ((now * 0.35 + j / 6 + i * 0.37) % 1), X = x - ux * L * (0.46 + t * 0.8), Y = y - uy * L * (0.46 + t * 0.8); c.globalAlpha = al * 0.6 * (1 - t); const w = L * (0.11 + t * 0.2); c.drawImage(ESPUMA, X - w, Y - w * CYN, w * 2, w * 2 * CYN); }
    }
    const b = Math.sin(now * 1.3 + i * 1.9), mini = z * e < 0.3, S = mini ? h.mini : h.im, q = mini ? 0.25 : CHICO ? 0.75 : 1; c.globalAlpha = al; c.imageSmoothingEnabled = true; c.save(); c.translate(x, y + b * 0.22 * m / KN); c.rotate(Math.sin(now * 0.9 + i * 2.3) * 0.012);
    c.drawImage(S, v[0] * q, v[1] * q, v[2] * q, v[3] * q, -v[4] * z, -v[5] * z, v[2] * z, v[3] * z); c.restore(); return true;
  }
  const deLejos = (k, L) => Math.max(1, Math.min(2.6, 25 / (L / KN * k))); // muy de lejos los barcos no se achican del todo
  const flotaDe = a => {
    const L = [];
    if (RACE(a.f) === 'triton') return L;
    for (const k of ['lev', 'nav', 'gal', 'tra']) {
      const n = a.u[k] >= 0.5 ? Math.ceil(a.u[k]) : 0;
      for (let i = 0; i < n; i++) L.push(k);
    }
    // Embarque sin flota propia necesita un transporte visual.
    if (!L.length && landN(a.u) >= 0.5 && afloat(a)) L.push('tra');
    return L;
  };
  // toda la flota en formación; aparte: solo los barcos, sin estandarte ni placa. Devuelve false si todavía no hay arte y hay que usar el dibujo viejo
  function flota(c, a, x, y, k0, sel, mine, fighting, now, aparte) {
    if (sinNaves) return false; const d = DISP.get(a.id) || {}, px = 1 / k0, r = a.f === 'neutral' ? 'neutral' : AF(a.f), gr = GRANDES[r] || 1; const L = flotaDe(a); if (!L.length) return true; const m = deLejos(k0, LARGO[L[L.length - 1]] * gr);
    let F = d.fl; if (!F || F.n !== L.join()) F = d.fl = { n: L.join(), q: [], an: aparte ? Math.atan2(-aparte[1] / CYN, aparte[0]) : Math.atan2(-(d.hy || 0) / CYN, d.hx || 1), t: now };
    const dt = Math.min(0.2, Math.max(0, now - F.t)), va = !!d.moving; F.t = now; if (va || aparte) { const an = aparte ? Math.atan2(-aparte[1] / CYN, aparte[0]) : Math.atan2(-(d.hy || 0) / CYN, d.hx || 1); let g = an - F.an; g = Math.atan2(Math.sin(g), Math.cos(g)); F.an += g * Math.min(1, dt * 1.5); }
    const ca = Math.cos(F.an), sb = Math.sin(F.an), cols = Math.max(1, Math.round(Math.sqrt(L.length * 0.8))), B = []; let v = 0; // filas de proa a popa, en metros
    for (let i = 0; i < L.length;) { const f = L.slice(i, i + cols), w = Math.max(...f.map(q => ANCHO[q])) * gr * 1.55, l = Math.max(...f.map(q => LARGO[q])) * gr * 1.12; f.forEach((q, j) => B.push([q, (j - (f.length - 1) / 2) * w, -v - l / 2 - (j % 2) * l * 0.24])); v += l; i += cols; }
    const P = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; B.forEach(([q, u, w], i) => { w += aparte ? v : v / 2; let X = (sb * u + ca * w) * m / KN, Y = -(-ca * u + sb * w) * CYN * m / KN; let t = 1; if (i || !aparte) for (; t > 0 && [-4, 0, 4].some(o => !wetAt(x + X * t + o, y + Y * t)); t -= 0.25); // ninguno sobre la tierra: se arriman al centro
      if (t <= 0) {
        // Busca agua alrededor de la costa sin descartar barcos de la formación.
        for (let j = 0; j < 32; j++) {
          const ang = (i + j) * 2.39996, radio = (6 + 3 * Math.sqrt(i + j)) * m;
          const dx = Math.cos(ang) * radio, dy = Math.sin(ang) * radio * CYN;
          if (wetAt(x + dx, y + dy) && !P.some(p => Math.hypot(p[1] - dx, p[2] - dy) < 3)) { X = dx; Y = dy; t = 1; break; }
        }
      }
      const e = F.q[i] || (F.q[i] = [X * t, Y * t]), s = Math.min(1, dt * 0.75);
      e[0] += (X * t - e[0]) * s; e[1] += (Y * t - e[1]) * s; P.push([q, e[0], e[1], i]); const R = LARGO[q] * gr * m / KN * 0.45; x0 = Math.min(x0, e[0] - R); x1 = Math.max(x1, e[0] + R); y0 = Math.min(y0, e[1] - R); y1 = Math.max(y1, e[1] + R * 0.6); });
    F.c = [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2];
    if (!aparte && (sel || fighting)) { c.save(); c.beginPath(); c.ellipse(x + F.c[0], y + F.c[1], F.c[2] * 1.14 + 7 * px, F.c[3] * 1.18 + 6 * px, 0, 0, 7); c.lineWidth = 2.4 * px; if (sel) { c.fillStyle = 'rgba(241,199,91,.10)'; c.fill(); c.setLineDash([9 * px, 6 * px]); c.lineDashOffset = -now * 22 * px; } c.strokeStyle = fighting ? '#d63c28' : '#f1c75b'; c.stroke(); c.restore(); }
    for (const [q, X, Y, i] of P.sort((p, q) => p[2] - q[2])) barco(c, r, q, x + X, y + Y, ca, -sb * CYN, m, k0, now, i, va); if (va || k0 > 2) needFrame = true; if (aparte) return true;
    const h = (a.f === 'neutral' ? 0.68 : 1) * (k0 < 4.5 ? Math.min(56, 34 + 9 * k0) : Math.max(44, 56 - (k0 - 4.5) * 2)) * px, f = P[0] || [0, 0, 0], by = y + F.c[1] - F.c[3] * 0.1; if (threatOf(a)) threatHalo(c, x, y, 34 * px, 18 * px, now); // estandarte y placa miden siempre lo mismo en la pantalla
    estandarte(c, a, x + F.c[0], by, h, c.getTransform().a, now, borde(a, mine)); countPill(a, x + F.c[0], by + 9 * px, 13 * px, mine); engMark(a, x + F.c[0] - 23 * px, by + 9 * px, 13 * px); return true;
  }
  const tocaFlota = (a, k) => { const F = (DISP.get(a.id) || {}).fl; if (sinNaves || !F || !F.c) return null; return [F.c[1] * k - 12, Math.max(28, Math.min(90, Math.max(F.c[2], F.c[3]) * k * 0.85)), F.c[0] * k]; };
  // dónde tocar para elegirlo, en píxeles desde su posición: [corrimiento vertical, radio]
  const toque = (a, k) => { const K = cortes(), d = DISP.get(a.id) || {}, b = (d.any || 0) * k, x = (d.anx || 0) * k; return k < K.tropas ? [b - 20, 28, x] : k < K.formado ? [b - 26, 40, x] : [b - 20, 58, x]; };
  return { dibujar, estima, toque, cortes, flotaDe, flota, barco, tocaFlota, deLejos: (k, t) => deLejos(k, LARGO[t]) };
})();
try { needFrame = true; } catch (e) { } // si el juego ya está abierto, que se vea enseguida
