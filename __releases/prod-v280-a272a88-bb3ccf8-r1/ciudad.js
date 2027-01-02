// Ver la ciudad de cerca (Emiliano 2026-12-28: «una miniatura de ciudad que respete el orden de los edificios que están en el mapa grande»).
// La ciudad es la misma del mapa: citySprite(p, V) decide qué edificios hay y dónde van, con la misma semilla, y acá se pintan a más
// tamaño (img/ciudad/*.webp, los mismos dibujos agrandados) con gente, animales, humo, banderas y sombras. Se carga recién al abrirla.
// Coordenadas: unidades del mapa desde el centro de la ciudad; «suelo» = (x, y) sin aplastar, en pantalla y * CY.
window.CIUDAD = (() => {
  const TAU = Math.PI * 2, VER = 'v1'+(window.VALD_ASSET_REV?'&build='+window.VALD_ASSET_REV:''), VER3 = window.M57 ? 'm57-g3e-g1' : 'v40-g3e-g1', CAP = 0.7; // CAP: el palacio se ve algo más chico que en el mapa, así no tapa los edificios; en el lugar que deja van más casas
  let el, cv, ctx, S = null, cam = { x: 0, y: 0, z: 10 }, raf = 0, last = 0, T = 0, night = 0, nightTo = 0, hover = null, pid = -1, checkT = 0, intro = 0, token = 0, dirtySize = true;
  const api = { on: false, open, close, get S() { return S; }, frame, cam };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const pause = () => new Promise(r => setTimeout(r, 0));

  // ---------- arte grande ----------
  let POS = null; const ATL = {};
  const loadImg = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const atlas = k => ATL[k] || (ATL[k] = loadImg(`img/ciudad/${k}.webp?${VER}`));
  async function artFor(keys) { // deja listos los atlas donde vive cada pieza y devuelve el buscador que usa citySprite
    if (!POS) POS = await fetch(`img/ciudad/pos.json?${VER}`).then(r => r.json()).catch(() => null);
    if (!POS) { const n = () => null; POS = null; return n; }
    const im = {}; await Promise.all([...new Set(keys.map(k => POS[k] && POS[k][0]).filter(Boolean))].map(async a => { im[a] = await atlas(a); }));
    return k => { const q = POS[k]; return q && im[q[0]] ? { im: im[q[0]], x: q[1], y: q[2], width: q[3], height: q[4] } : null; };
  }

  // ---------- gente y animales (dibujados, 8 cuadros de paso) ----------
  const INKC = 'rgba(38,26,16,0.9)', FH = 64;
  const shade = (c, f) => `rgb(${c.map(v => Math.round(clamp(v * f, 0, 255)))})`;
  function person(g, o, ph) { // de perfil hacia la derecha, alto 1, pies en (0,0)
    const st = o.still ? 0 : Math.sin(ph) * 0.13, b = o.still ? Math.sin(ph) * 0.006 : Math.abs(Math.cos(ph)) * 0.025, w = o.fat || 1; g.lineJoin = g.lineCap = 'round'; g.lineWidth = 0.028; g.strokeStyle = INKC;
    const leg = (dx, c) => { g.lineWidth = 0.1 * w; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0, -0.42); g.lineTo(dx, -0.03); g.stroke(); g.lineWidth = 0.062 * w; g.strokeStyle = c; g.stroke(); g.lineWidth = 0.028; g.strokeStyle = INKC; };
    if (!o.bare) { leg(-st, shade(o.pants, 0.7)); leg(st, shade(o.pants, 1)); }
    g.save(); g.translate(0, -b);
    if (o.wings) { g.fillStyle = 'rgba(190,235,250,0.65)'; const f = Math.sin(ph * 3) * 0.08; for (const s of [0, 1]) { g.beginPath(); g.ellipse(-0.17, -0.68 + s * 0.17, 0.2 - s * 0.05, 0.08 + f * (s ? -1 : 1) * 0.4 + 0.03, 0.5 - s * 0.9, 0, 7); g.fill(); g.stroke(); } }
    if (o.pack) { g.fillStyle = shade(o.pack, 1); g.beginPath(); g.ellipse(-0.15 * w, -0.62, 0.1, 0.13, 0.2, 0, 7); g.fill(); g.stroke(); }
    const len = o.skirt ? -0.12 : -0.33, body = () => { g.beginPath(); g.moveTo(-0.085 * w, -0.78); g.lineTo(0.085 * w, -0.78); g.lineTo(0.125 * w + (o.skirt ? 0.03 : 0), len); g.lineTo(-0.125 * w - (o.skirt ? 0.03 : 0), len); g.closePath(); };
    g.fillStyle = shade(o.tunic, 1); body(); g.fill(); g.fillStyle = 'rgba(20,12,8,0.24)'; g.beginPath(); g.moveTo(-0.085 * w, -0.78); g.lineTo(-0.02, -0.78); g.lineTo(-0.03, len); g.lineTo(-0.13 * w, len); g.fill(); body(); g.stroke();
    if (o.apron) { g.fillStyle = '#e8dcc0'; g.fillRect(0.005, -0.52, 0.1 * w, 0.32); }
    g.strokeStyle = shade(o.belt || [70, 46, 28], 1); g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.1 * w, -0.52); g.lineTo(0.1 * w, -0.52); g.stroke(); g.strokeStyle = INKC;
    // cabeza
    g.fillStyle = shade(o.skin, 1); g.lineWidth = 0.026; g.beginPath(); g.arc(0.015, -0.89, 0.085 * (o.head || 1), 0, 7); g.fill(); g.stroke();
    if (o.ears) { g.beginPath(); g.moveTo(-0.02, -0.9); g.lineTo(-0.15, -0.96); g.lineTo(-0.03, -0.85); g.fill(); g.stroke(); }
    if (o.hair) { g.fillStyle = shade(o.hair, 1); g.beginPath(); g.arc(0, -0.905, 0.092 * (o.head || 1), 2.3, 5.6); g.closePath(); g.fill(); if (o.skirt) { g.beginPath(); g.ellipse(-0.07, -0.83, 0.05, 0.11, 0.15, 0, 7); g.fill(); } }
    if (o.beard) { g.fillStyle = shade(o.beard, 1); g.beginPath(); g.moveTo(-0.03, -0.87); g.lineTo(0.11, -0.86); g.lineTo(0.08, -0.6); g.closePath(); g.fill(); g.stroke(); }
    if (o.hat === 'paja') { g.fillStyle = '#d9b765'; g.beginPath(); g.ellipse(0.01, -0.94, 0.17, 0.04, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0.01, -0.955, 0.075, Math.PI, 0); g.fill(); g.stroke(); }
    if (o.hat === 'punta') { g.fillStyle = shade(o.hatc, 1); g.beginPath(); g.moveTo(-0.11, -0.93); g.lineTo(0.12, -0.94); g.quadraticCurveTo(0, -1.05, -0.1, -1.3); g.closePath(); g.fill(); g.stroke(); }
    if (o.hat === 'capucha') { g.fillStyle = shade(o.hatc, 1); g.beginPath(); g.arc(0, -0.89, 0.115, 1.9, 6.0); g.lineTo(0.02, -0.76); g.closePath(); g.fill(); g.stroke(); }
    if (o.eyes) { g.fillStyle = o.eyes; g.beginPath(); g.arc(0.055, -0.9, 0.02, 0, 7); g.fill(); }
    if (o.hat === 'casco') { g.fillStyle = '#b9bec4'; g.beginPath(); g.arc(0.01, -0.91, 0.1, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke(); }
    // brazos y lo que lleva
    const arm = (ex, ey) => { g.lineWidth = 0.085; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0.01, -0.73); g.lineTo(ex, ey); g.stroke(); g.lineWidth = 0.05; g.strokeStyle = shade(o.tunic, 0.86); g.stroke(); g.fillStyle = shade(o.skin, 1); g.beginPath(); g.arc(ex, ey, 0.032, 0, 7); g.fill(); g.lineWidth = 0.028; g.strokeStyle = INKC; };
    if (o.spear) { g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.17, 0.0 + b); g.lineTo(0.17, -1.3); g.stroke(); g.lineWidth = 0.026; g.strokeStyle = '#9a6d3e'; g.stroke(); g.fillStyle = '#d5dae0'; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0.17, -1.46); g.lineTo(0.21, -1.32); g.lineTo(0.17, -1.26); g.lineTo(0.13, -1.32); g.closePath(); g.fill(); g.stroke(); arm(0.17, -0.62);
      g.fillStyle = shade(o.own, 1); g.lineWidth = 0.03; g.beginPath(); g.moveTo(-0.15, -0.74); g.lineTo(0.07, -0.74); g.lineTo(0.07, -0.5); g.quadraticCurveTo(0.05, -0.38, -0.04, -0.33); g.quadraticCurveTo(-0.14, -0.38, -0.15, -0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,200,0.85)'; g.fillRect(-0.06, -0.7, 0.035, 0.3); g.fillRect(-0.13, -0.6, 0.18, 0.035); }
    else if (o.tool) { const a = -0.9 + Math.sin(ph) * 0.75, ex = 0.12, ey = -0.62; g.save(); g.translate(ex, ey); g.rotate(a); g.lineWidth = 0.045; g.beginPath(); g.moveTo(-0.1, 0); g.lineTo(0.48, 0); g.stroke(); g.lineWidth = 0.022; g.strokeStyle = '#a87a48'; g.stroke(); g.fillStyle = '#aab0b6'; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0.44, -0.02); g.lineTo(0.5, 0.17); g.lineTo(0.55, -0.02); g.closePath(); g.fill(); g.stroke(); g.restore(); arm(ex, ey); }
    else if (o.carry) { arm(0.15, -0.6); g.fillStyle = shade(o.carry, 1); g.beginPath(); g.ellipse(0.19, -0.62, 0.11, 0.085, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0.09, -0.65); g.lineTo(0.29, -0.65); g.stroke(); }
    else arm(-st * 0.9 + 0.03, -0.47);
    g.restore();
  }
  function beast(g, o, ph) { // cuadrúpedo: oveja, vaca, caballo, perro, cabra
    const L = o.len, H = o.leg, B = o.body, s = o.still ? 0 : Math.sin(ph) * 0.11; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INKC;
    const leg = (x, d, k) => { g.lineWidth = o.lw + 0.035; g.strokeStyle = INKC; g.beginPath(); g.moveTo(x, -H - B * 0.25); g.lineTo(x + d * 0.4 + 0.015, -H * 0.5); g.lineTo(x + d, -0.02); g.stroke(); g.lineWidth = o.lw; g.strokeStyle = shade(o.legc, k); g.stroke(); };
    leg(-L * 0.34, s, 0.62); leg(L * 0.32, -s, 0.62);
    const yb = -H - B * 0.5; g.strokeStyle = INKC; g.lineWidth = 0.03;
    if (o.tail) { g.lineWidth = 0.075; g.strokeStyle = shade(o.tail, 1); g.beginPath(); g.moveTo(-L * 0.5, yb - B * 0.25); g.quadraticCurveTo(-L * 0.66, yb, -L * 0.6, yb + B * 0.7); g.stroke(); g.strokeStyle = INKC; g.lineWidth = 0.03; }
    if (o.wool) { g.fillStyle = shade(o.col, 1); g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.cos(a) * L * 0.46, y = yb + Math.sin(a) * B * 0.42; g.moveTo(x + 0.13, y); g.arc(x, y, 0.13, 0, 7); } g.stroke(); g.fill(); g.beginPath(); g.ellipse(0, yb, L * 0.5, B * 0.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(90,80,90,0.2)'; g.beginPath(); g.ellipse(0, yb + B * 0.25, L * 0.45, B * 0.25, 0, 0, 7); g.fill(); }
    else { // lomo con grupa, panza y pecho
      const body = () => { g.beginPath(); g.moveTo(-L * 0.52, yb + B * 0.1); g.bezierCurveTo(-L * 0.56, yb - B * 0.62, -L * 0.28, yb - B * 0.56, -L * 0.05, yb - B * 0.42); g.bezierCurveTo(L * 0.15, yb - B * 0.36, L * 0.3, yb - B * 0.6, L * 0.46, yb - B * 0.4); g.bezierCurveTo(L * 0.58, yb - B * 0.1, L * 0.52, yb + B * 0.42, L * 0.36, yb + B * 0.5); g.bezierCurveTo(L * 0.1, yb + B * 0.56, -L * 0.1, yb + B * 0.5, -L * 0.24, yb + B * 0.44); g.bezierCurveTo(-L * 0.42, yb + B * 0.62, -L * 0.5, yb + B * 0.4, -L * 0.52, yb + B * 0.1); g.closePath(); };
      g.fillStyle = shade(o.col, 1); body(); g.fill(); g.save(); body(); g.clip(); if (o.spot) { g.fillStyle = shade(o.spot, 1); g.beginPath(); g.ellipse(-L * 0.18, yb - B * 0.2, L * 0.17, B * 0.34, 0.4, 0, 7); g.ellipse(L * 0.24, yb + B * 0.12, L * 0.12, B * 0.3, 0.2, 0, 7); g.fill(); } g.fillStyle = 'rgba(24,14,10,0.26)'; g.fillRect(-L, yb + B * 0.12, 2 * L, B); g.restore(); body(); g.stroke(); }
    leg(-L * 0.42, -s, 1); leg(L * 0.4, s, 1); g.strokeStyle = INKC; g.lineWidth = 0.03;
    if (o.rider) { person2(g, o, ph, L, yb); return; }
    const gz = o.graze ? clamp(0.5 + 0.9 * Math.sin(ph), 0, 1) : 0, nx = L * 0.42, ny = yb - B * 0.18, hx = nx + o.neck * mix(0.62, 0.95, gz) + 0.02, hy = mix(ny - o.neck * 1.15, -o.snout * 1.1, gz), S1 = o.snout;
    g.fillStyle = shade(o.headc || o.col, 1);
    if (o.neck > 0.12) { const w = B * 0.36, dx = hx - nx, dy = hy - ny, d = Math.hypot(dx, dy), px = -dy / d, py = dx / d; g.beginPath(); g.moveTo(nx - px * -w - dx * 0.25, ny + py * w - dy * 0.25); g.lineTo(hx + px * S1 * 0.42, hy + py * S1 * 0.42); g.lineTo(hx - px * S1 * 0.42, hy - py * S1 * 0.42); g.lineTo(nx - px * w - dx * 0.25, ny - py * w - dy * 0.25); g.closePath(); g.stroke(); g.fill();
      if (o.mane) { g.strokeStyle = shade(o.tail, 1); g.lineWidth = 0.075; const q = py < 0 ? 1 : -1; g.beginPath(); g.moveTo(nx - dx * 0.05 + px * w * 0.8 * q, ny - dy * 0.05 + py * w * 0.8 * q); g.lineTo(hx + px * S1 * 0.4 * q, hy + py * S1 * 0.4 * q); g.stroke(); g.strokeStyle = INKC; g.lineWidth = 0.03; } }
    const an = mix(0.6, 1.15, gz); g.save(); g.translate(hx, hy); g.rotate(an); g.beginPath(); g.moveTo(-S1 * 0.55, -S1 * 0.45); g.quadraticCurveTo(S1 * 0.5, -S1 * 0.62, S1 * 1.4, -S1 * 0.26); g.quadraticCurveTo(S1 * 1.6, S1 * 0.16, S1 * 1.25, S1 * 0.3); g.quadraticCurveTo(S1 * 0.3, S1 * 0.62, -S1 * 0.55, S1 * 0.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(S1 * 0.25, -S1 * 0.2, 0.018, 0, 7); g.fill(); g.fillStyle = shade(o.headc || o.col, 0.8); g.beginPath(); g.ellipse(-S1 * 0.45, -S1 * 0.62, S1 * 0.17, S1 * 0.36, -0.5, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  function person2(g, o, ph, L, yb) { g.save(); g.translate(L * 0.4, yb + 0.38); g.scale(0.92, 0.92); person(g, Object.assign({}, o.rider, { still: true, bare: 1, skirt: 0 }), ph); g.restore(); } // torso de centauro
  // hoja de 8 cuadros mirando a la derecha
  function sheet(fn, o, w, h) { // w×h en unidades de la figura; fila de 8
    const cw = Math.ceil(w * FH), ch = Math.ceil(h * FH), c = mk(cw * 8, ch), g = c.getContext('2d');
    for (let i = 0; i < 8; i++) { g.setTransform(FH, 0, 0, FH, cw * (i + 0.5), ch - 3); fn(g, o, i / 8 * TAU); }
    return { c, cw, ch, w, h };
  }
  const ANIM = { oveja: { len: 0.62, leg: 0.2, body: 0.42, lw: 0.07, legc: [60, 50, 46], col: [238, 230, 212], headc: [72, 60, 54], neck: 0.1, snout: 0.12, wool: 1, graze: 1, still: 1 }, vaca: { len: 1.05, leg: 0.36, body: 0.52, lw: 0.1, legc: [150, 100, 66], col: [176, 116, 74], spot: [240, 228, 208], neck: 0.26, snout: 0.16, tail: [80, 50, 32], graze: 1, still: 1 },
    caballo: { len: 0.98, leg: 0.52, body: 0.42, lw: 0.09, legc: [98, 62, 38], col: [138, 86, 50], neck: 0.42, snout: 0.15, mane: 1, tail: [46, 30, 22], graze: 1, still: 1 }, perro: { len: 0.46, leg: 0.2, body: 0.2, lw: 0.055, legc: [120, 84, 52], col: [150, 104, 64], neck: 0.13, snout: 0.09, tail: [120, 84, 52] },
    gallina: null };
  function hen(g, o, ph) { const p = Math.max(0, Math.sin(ph)) * 0.09; g.lineWidth = 0.025; g.strokeStyle = '#c98a2a'; g.beginPath(); g.moveTo(-0.02, -0.1); g.lineTo(-0.02, 0); g.moveTo(0.04, -0.1); g.lineTo(0.04, 0); g.stroke(); g.strokeStyle = INKC; g.fillStyle = shade(o.col, 1); g.beginPath(); g.moveTo(-0.2, -0.32); g.quadraticCurveTo(-0.05, -0.2, 0.08, -0.3 + p); g.lineTo(0.16, -0.36 + p * 1.6); g.quadraticCurveTo(0.2, -0.1, 0, -0.08); g.quadraticCurveTo(-0.16, -0.08, -0.2, -0.32); g.fill(); g.stroke(); g.fillStyle = '#c8321e'; g.beginPath(); g.arc(0.13, -0.4 + p * 1.6, 0.035, 0, 7); g.fill(); g.fillStyle = '#e8a02a'; g.beginPath(); g.moveTo(0.17, -0.36 + p * 1.6); g.lineTo(0.25, -0.33 + p * 1.6); g.lineTo(0.17, -0.31 + p * 1.6); g.fill(); }
  const FOLK = { // porte de cada pueblo: piel, pelo, alto y ropa
    humano: { skin: [[226, 178, 140], [204, 150, 112], [170, 116, 82]], hair: [[70, 44, 26], [120, 76, 40], [40, 30, 26], [176, 128, 70]], h: 1, cloth: [[150, 92, 60], [98, 112, 74], [172, 140, 92], [112, 86, 120], [84, 104, 130], [168, 74, 58]] },
    elfo: { skin: [[236, 204, 170]], hair: [[226, 200, 140], [150, 96, 50], [210, 210, 214]], h: 1.08, fat: 0.85, ears: 1, cloth: [[86, 122, 74], [128, 142, 96], [196, 188, 156], [74, 112, 108]] },
    enano: { skin: [[222, 168, 130]], hair: [[150, 80, 36], [90, 60, 40], [196, 160, 96]], h: 0.76, fat: 1.45, head: 1.25, barba: 1, cloth: [[120, 80, 56], [96, 90, 96], [142, 66, 48], [82, 94, 116]] },
    gnomo: { skin: [[234, 180, 146]], hair: [[236, 232, 224], [170, 100, 50]], h: 0.62, fat: 1.35, head: 1.35, barba: 1, hat: 'punta', cloth: [[72, 108, 148], [150, 88, 52], [96, 130, 70]] },
    troll: { skin: [[122, 146, 94], [104, 130, 104]], hair: [[52, 50, 40]], h: 1.22, fat: 1.35, ears: 1, cloth: [[108, 82, 56], [84, 74, 56]] },
    gigante: { skin: [[168, 192, 212], [188, 204, 214]], hair: [[236, 240, 244], [150, 170, 190]], h: 1.42, fat: 1.25, cloth: [[92, 104, 124], [132, 112, 92]] },
    hada: { skin: [[240, 206, 186]], hair: [[232, 140, 170], [240, 210, 120], [150, 200, 220]], h: 0.66, fat: 0.85, wings: 1, cloth: [[214, 130, 170], [130, 180, 120], [150, 140, 210]] },
    centauro: { skin: [[204, 150, 112]], hair: [[60, 38, 26], [130, 80, 44]], h: 1.02, centaur: 1, cloth: [[150, 92, 60], [120, 110, 70]] },
    umbral: { skin: [[150, 140, 146]], hair: [[30, 26, 30]], h: 1, hat: 'capucha', eyes: '#ff5a2a', cloth: [[52, 46, 56], [70, 48, 50], [44, 42, 46]] } };
  const folkOf = f => ({ thalyr: 'elfo', eldwen: 'elfo', durnhal: 'enano', khardun: 'enano', gnomo: 'gnomo', troll: 'troll', gigante: 'gigante', hada: 'hada', centauro: 'centauro', umbral: 'umbral' }[f] || 'humano');
  function makeFolk(kind, own, rng) {
    const K = FOLK[kind], pick = a => a[Math.floor(rng() * a.length)], out = { all: [], farm: [], guard: [] };
    const build = (x) => { const w = rng() < 0.45, sk = pick(K.skin), hr = pick(K.hair), o = Object.assign({ skin: sk, hair: hr, fat: (K.fat || 1) * (0.95 + rng() * 0.12), head: K.head, ears: K.ears, wings: K.wings, eyes: K.eyes, tunic: pick(K.cloth).map(v => v * (0.85 + rng() * 0.3)), pants: pick([[92, 70, 50], [70, 60, 56], [110, 92, 66]]), skirt: w, beard: K.barba && !w ? hr : (!w && kind === 'humano' && rng() < 0.3 ? hr : null), hat: K.hat, hatc: K.hat === 'punta' ? pick([[190, 52, 40], [60, 120, 70], [60, 84, 150]]) : [46, 40, 48] }, x);
      const s = K.centaur ? sheet(beast, Object.assign({}, ANIM.caballo, { still: 0, graze: 0, rider: o, col: pick([[138, 86, 50], [92, 62, 44], [186, 168, 146]]) }), 1.9, 1.75) : sheet(person, o, 1.3, 1.6); s.H = K.h * (w ? 0.95 : 1) * (0.94 + rng() * 0.12); s.still = !!o.still; return s; };
    for (let i = 0; i < 12; i++) out.all.push(build(i % 4 === 1 ? { carry: pick([[176, 124, 70], [150, 60, 44], [120, 140, 80]]) } : i % 4 === 2 ? { pack: pick([[150, 112, 70], [190, 170, 130]]) } : i % 5 === 3 ? { apron: 1 } : i % 6 === 5 && !K.hat ? { hat: 'paja' } : {}));
    for (let i = 0; i < 4; i++) out.farm.push(build({ tool: 1, hat: K.hat || 'paja', still: false }));
    const g = { spear: 1, own, tunic: own, skirt: false, hat: K.hat === 'capucha' ? 'capucha' : 'casco', apron: 0 };
    out.guard.push(build(Object.assign({ still: true }, g))); out.guard.push(build(g)); return out;
  }

  // ---------- armado de la escena ----------
  const css = c => (typeof c === 'string' ? (c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number)) : c);
  // ---------- ciudades a escala real (ciudad3.js): mismo plano, con piezas sombreadas y WebGL ----------
  let C3 = null, cv3 = null, esc3 = 1, len3 = 0; const small3 = () => Math.min(innerWidth, innerHeight) < 600;
  const guion3 = () => C3 = C3 || new Promise((ok, no) => { const e = document.createElement('script'); e.src = window.VALD_ASSET_URL?window.VALD_ASSET_URL('ciudad3.js'):'ciudad3.js?' + VER3; e.onload = ok; e.onerror = () => { C3 = null; no(new Error('ciudad3')); }; document.head.appendChild(e); }), motor3 = () => guion3().then(() => CIUDAD3.motor()), adelanta = (f, preparar = false) => guion3().then(() => {
    const reino = ES3[AF(f)] ? AF(f) : 'aldric';
    CIUDAD3.adelanta(reino);
    if (preparar && CIUDAD3.motor()) return CIUDAD3.prepararArte(reino);
  }).catch(() => { }); // adelanta: baja las piezas de un reino antes de que hagan falta
  async function build3(p, tk, fac) {
    if (!await motor3() || tk !== token) return null; let r = null; const V = { px: 6, hi: () => null, cap: 1 }; for (let i = 0; i < 200 && !r; i++) { r = citySprite(p, V); if (!r) await new Promise(q => setTimeout(q, 50)); if (tk !== token) return null; } if (!r) return null; r.R = cityR(p) * CITY_SCALE;
    const s = await CIUDAD3.armar(p, r, { rnd: mulberry32(p.id * 131 + 5), seguir: () => tk === token, wet: (x, y) => wetAt(r.site.x + x, r.site.y + y * CY), arte: fac, gente: AF(artOwner(p)), centro: (p.id * 5 + (WSEED >>> 0) % 8) % 8 }); if (!s) return null; s.key = keyOf(p); s.fac = fac;
    if (!cv3) { cv3 = CIUDAD3.cv; cv3.className = 'cv3'; el.insertBefore(cv3, cv); } return s;
  }
  // para el mapa (mundo.js): la misma ciudad, sin abrir la vista aparte
  // la capital de los tritones está en medio del mar: el agua empieza al pie de la muralla y entra por un canal hasta el palacio
  function mojado(p, r) {
    if (!isReef(p.id)) return (x, y) => wetAt(r.site.x + x, r.site.y + y * CY); const O = r.outline.map(q => [q.x === undefined ? q[0] : q.x, q.y === undefined ? q[1] : q.y]), k = 1.07, dentro = (x, y) => { let c = false; for (let i = 0, j = O.length - 1; i < O.length; j = i++) { const [a, b] = O[i], [d, e] = O[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
    return (x, y) => !dentro(x / k, y / k);
  }
  // lo que recibe CIUDAD3.armar para la ciudad del mapa: la escena y el plano (G3) salen de esto mismo, con un azar nuevo de la misma semilla
  const opciones3 = (p, r, seguir, campo) => ({ rnd: mulberry32(p.id * 131 + 5), seguir, wet: mojado(p, r), arte: isReef(p.id) ? 'triton' : ESTILO(p), gente: AF(artOwner(p)), centro: (p.id * 5 + (WSEED >>> 0) % 8) % 8, prov: campo(p, r.site), rotos: m => !!(p.dmg && p.dmg[m.k === 'almacen' || m.k === 'granero' && !p.b.prod ? 'almacen' : BK[m.k]]) });
  async function sprite3(p, seguir) { const V = { px: 6, hi: () => null, cap: 1 }; let r = null; for (let i = 0; i < 200 && !r; i++) { r = citySprite(p, V); if (!r) await new Promise(q => setTimeout(q, 50)); if (!seguir()) return null; } if (!r) return null; r.R = cityR(p) * CITY_SCALE; return r; }
  let campoMapa = null; // el campo(p, sitio) de mundo.js, tal como lo pasa a escena
  async function escena(p, seguir, campo) {
    campoMapa = campo; if (!await motor3()) return 'no'; if (!seguir()) return null; const r = await sprite3(p, seguir); if (!r) return null;
    return CIUDAD3.armar(p, r, opciones3(p, r, seguir, campo));
  }
  // G3 · plano de la ciudad del mapa sin WebGL ni escena: edificios (huella = pie dibujado), palacio/villa, calles, caminos, puertas. Mismo armado que escena().
  // campo: el de mundo.js; si falta, el último que mundo.js pasó a escena. Sin ninguno no hay plano (los caminos y la rejilla dependen de él): null.
  const PLANOS = new Map();
  async function plano(p, campo = campoMapa) {
    if (!campo || !ES3[ESTILO(p)]) return null; await guion3(); const seguir = () => true, r = await sprite3(p, seguir); if (!r) return null;
    const C = opciones3(p, r, seguir, campo), V = C.prov || {}, k = [keyOf(p), JSON.stringify([V.sx, V.sy, V.caminos, V.muros, V.astilleros])].join('|'); // el plano cambia con la ciudad y con lo que la rodea (caminos, murallas, astilleros)
    if (PLANOS.has(k)) return PLANOS.get(k);
    const P = await CIUDAD3.plano(p, r, C); if (P) { P.clave = k; P.sitio = [r.site.x, r.site.y]; PLANOS.set(k, P); while (PLANOS.size > 48) PLANOS.delete(PLANOS.keys().next().value); } return P;
  }
  // campo abierto entre ciudades: una provincia sin plano de ciudad (mundo.js le pasa lo que hay en el mapa)
  async function campo(p, seguir, C, due) {
    if (!await motor3()) return 'no'; if (!seguir()) return null; const L = 1e4, r = { R: C.sx / 1.9, site: { x: C.x, y: C.y }, outline: [[L, L], [L + 1, L], [L, L + 1]], gatePts: [], items: [] };
    return CIUDAD3.armar({ ...p, capital: false, city: false, pop: 5, breach: false }, r, { rnd: mulberry32(p.id * 977 + 3), seguir, wet: C.mar && seguir.foto ? () => true : (x, y) => wetAt(C.x + x, C.y + y * CY), arte: ES3[AF(due)] ? AF(due) : 'aldric', gente: AF(due), campo: C, prov: C });
  }
  function draw3() { // el lienzo de siempre queda arriba, transparente, y recibe el mouse
    const tope = small3() ? 1.6e6 : 4e6, D = Math.min(2, devicePixelRatio || 1, Math.sqrt(tope / (el.clientWidth * el.clientHeight))) * esc3; if (dirtySize) { cv.width = cv.height = 1; dirtySize = false; bound(); }
    CIUDAD3.dibujar(S, { x: cam.x, y: cam.y, z: cam.z * D }, T, night, hover ? hover.id : 0, Math.round(el.clientWidth * D), Math.round(el.clientHeight * D));
  }
  const ESTILO = p => { const f = AF(artOwner(p)); return ES3[f] ? f : PRESTA[f] || f; }, PRESTA = { neutral: 'myrr', troll: 'khardun', gigante: 'khardun', gnomo: 'durnhal', hada: 'eldwen', centauro: 'varn', triton: 'saltmar' }; // prestado hasta que tengan su propio arte
  // las ciudades libres usan el arte de Myrr, que es el más parecido a su dibujo del mapa
  const ES3 = { saltmar: 1, aldric: 1, eldwen: 1, khardun: 1, durnhal: 1, thalyr: 1, umbral: 1, varn: 1, myrr: 1, hada: 1, troll: 1, gnomo: 1, gigante: 1, triton: 1, centauro: 1 }; // reinos con el arte ya dibujado

  async function build(p, tk) {
    const fac = ESTILO(p), reef = isReef(p.id), sty = [];
    if (ES3[fac] && !reef && !api.sin3) { try { const s = await build3(p, tk, fac); if (s || tk !== token) return s; } catch (e) { console.error(e); } if (tk !== token) return null; }
    { const race = cityRace(p), bs = czStyle(p, race, Math.random); for (const k of Object.keys(CZI)) if (k.startsWith(bs + '-') || k.startsWith(fac + '-') || (reef && k.startsWith('reef-')) || k === 'espias-' + fac) sty.push(k); sty.push('cap-' + (reef ? 'triton-reef' : fac)); for (let i = 0; i < 8; i++) sty.push(`cen-${centroFac(p)}-${i}`); }
    const hi = await artFor(sty); if (tk !== token) return null;
    const R0 = cityR(p) * CITY_SCALE, small = Math.min(innerWidth, innerHeight) < 600, SX = R0 * 1.72 + 6, SY = R0 * 1.14 + 6;
    const px = Math.min(small ? 26 : 40, Math.sqrt((small ? 6e6 : 12e6) / (4 * SX * SY)));
    const V = { px, hi, cap: CAP }; let r = null; for (let i = 0; i < 200 && !r; i++) { r = citySprite(p, V); if (!r) await new Promise(q => setTimeout(q, 50)); if (tk !== token) return null; }
    if (!r) return null;
    if (r.artW && !reef) { const w = r.artW, f = mulberry32(p.id * 71 + 9); r.drop(0, -w * 0.05, w * 0.95, w * 0.75); r.take(0, -w * 0.05 * CAP, w * 0.98 * CAP, w * 0.8 * CAP); // mismo orden de edificios: solo se rellena el hueco
      for (let i = 0; i < 1400; i++) { const x = (f() - 0.5) * w * 1.05, y = (f() - 0.55) * w * 0.9, W = 3.7 * (0.9 + f() * 0.25), pool = r.homes[f() < 0.45 ? 0 : 1]; if (!czInPoly(x, y, r.inner) || r.street(x, y) || r.inPort(x, y, 0.8) || !r.free(x, y, W * 0.95, W * 0.85)) continue; if (r.spr(pool[Math.floor(f() * pool.length)], x, y, W)) r.take(x, y, W * 0.95, W * 0.85); } r.items.sort((a, b) => a.y - b.y); }
    await pause();
    const rng = mulberry32(p.id * 131 + 5), W = Math.ceil(2 * SX * px), H = Math.ceil(2 * SY * px), OY = -R0 * 0.1; // el centro de la escena queda un poco arriba de la ciudad: los edificios suben
    const s = { p, key: keyOf(p), px, W, H, SX, SY, OY, r, R: R0, own: css(r.own), items: [], ents: [], smoke: [], flags: [], lights: [], fac, folk: folkOf(fac), reef };
    const terr = p.terrain, snow = terr === 'nieve' || fac === 'gigante', ash = terr === 'ceniza' || fac === 'umbral'; s.snow = snow; s.ash = ash;
    const X = x => (x + SX) * px, Y = y => (y - OY + SY) * px, wet = (x, y) => !reef && wetAt(r.site.x + x, r.site.y + y * CY), rim = r.far ? r.far.pts : r.outline;
    const rad = (x, y) => { const h = Math.hypot(x, y); return h < 0.01 ? -99 : h - czPolyRad(rim, (Math.atan2(y, x) + TAU) % TAU); }; // distancia al borde de la ciudad (afuera > 0)
    const gates = r.far ? r.far.gates : r.gatePts;
    // --- suelo ---
    const G = s.ground = mk(W, H), g = G.getContext('2d'); g.setTransform(px, 0, 0, px, SX * px, (SY - OY) * px); g.lineCap = g.lineJoin = 'round';
    const x0 = -SX, y0 = OY - SY, w0 = 2 * SX, h0 = 2 * SY, land = !reef && czLandClip(r.site, SX * 1.6), hb = r.port && r.port.h, nearSea = !reef && land;
    const tex = (n, unit, mode, al) => { const im = GROUND.img && GROUND.img[n]; if (!im || !im.complete || !im.naturalWidth) return; const q = g.createPattern(im, 'repeat'), k = unit / im.naturalWidth; q.setTransform(new DOMMatrix([k, 0, 0, k * CY, -r.site.x % unit, -r.site.y % unit])); g.save(); g.globalCompositeOperation = mode; g.globalAlpha = al; g.fillStyle = q; g.fillRect(x0, y0, w0, h0); g.restore(); };
    const sea = reef ? [84, 160, 166] : hb ? harborSea(p, hb) : harborSea(p, Object.assign({ a: 1.2, x: r.site.x + 60, y: r.site.y + 60 }));
    const seaC = sea.map((v, i) => v * [0.8, 0.98, 1.04][i]);
    g.fillStyle = `rgb(${seaC})`; g.fillRect(x0, y0, w0, h0); tex('ilu_mar', 70, 'overlay', 0.9);
    let seaCopy = null; if (V.dock) { seaCopy = mk(W, H); seaCopy.getContext('2d').drawImage(G, 0, 0); }
    if (reef) { const im = await loadImg(REEFSUELO); if (im) { const q = g.createPattern(im, 'repeat'), k = 60 / im.naturalWidth; q.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); g.fillStyle = q; g.globalAlpha = 0.85; g.fillRect(x0, y0, w0, h0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(126,196,202)'; g.fillRect(x0, y0, w0, h0); g.globalCompositeOperation = 'source-over'; } }
    else {
      g.save();
      if (nearSea) { g.lineWidth = 5; g.strokeStyle = 'rgba(190,226,218,0.22)'; g.stroke(land); g.lineWidth = 2.4; g.strokeStyle = 'rgba(206,234,224,0.35)'; g.stroke(land); g.lineWidth = 0.5; g.strokeStyle = 'rgba(250,252,244,0.75)'; g.stroke(land); g.clip(land); }
      const C = ash ? [84, 76, 78] : snow ? [218, 224, 228] : { bosque: [122, 134, 82], colina: [158, 148, 98], montana: [154, 146, 116], costa: [184, 170, 116], llanura: [156, 152, 90] }[terr] || [156, 152, 90];
      g.fillStyle = `rgb(${C})`; g.fillRect(x0, y0, w0, h0); tex(ash ? 'ilu_ceniza' : 'ilu_' + ({ bosque: 'bosque', colina: 'colina', montana: 'montana', costa: 'costa' }[terr] || 'llanura'), 64, 'overlay', snow ? 0.35 : 0.8);
      // manchas de pasto y tierra
      for (let i = 0; i < 150; i++) { const x = x0 + rng() * w0, y = y0 + rng() * h0, q = 3 + rng() * 9, c = ash ? (rng() < 0.5 ? [58, 50, 54] : [112, 100, 98]) : snow ? (rng() < 0.6 ? [246, 249, 252] : [186, 196, 204]) : rng() < 0.62 ? [98, 122, 56] : [178, 152, 98], gr = g.createRadialGradient(0, 0, 0, 0, 0, q); gr.addColorStop(0, `rgba(${c},${0.2 + rng() * 0.18})`); gr.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(x, y); g.scale(1.3, CY); g.fillStyle = gr; g.fillRect(-q, -q, 2 * q, 2 * q); g.restore(); }
      if (nearSea) { g.lineWidth = 3.4; g.strokeStyle = ash ? 'rgba(104,92,86,0.55)' : 'rgba(214,196,148,0.55)'; g.stroke(land); g.lineWidth = 1.5; g.strokeStyle = ash ? 'rgba(128,114,104,0.8)' : 'rgba(224,208,164,0.8)'; g.stroke(land); }
      g.restore();
    }
    await pause(); if (tk !== token) return null;
    // caminos: salen de cada puerta hacia afuera
    s.roads = []; const roadW = 1.5;
    if (!reef) { const paths = [];
      for (const [gx, gy] of gates) { const a0 = Math.atan2(gy, gx), pts = [[gx * 0.93, gy * 0.93], [gx * 1.07, gy * 1.07]]; let a = a0, x = pts[1][0], y = pts[1][1], ok = true; const bend = (rng() - 0.5) * 0.12;
        for (let i = 0; i < 60 && ok; i++) { a += (rng() - 0.5) * 0.22 + bend * Math.min(1, i / 8); a = a0 + clamp(a - a0, -0.75, 0.75); const nx = x + Math.cos(a) * 2, ny = y + Math.sin(a) * 2; if (wet(nx, ny) || wet(nx + Math.cos(a) * 2, ny + Math.sin(a) * 2)) { ok = false; break; } x = nx; y = ny; pts.push([x, y]); if (Math.abs(x) > SX + 2 || y * CY < y0 - 2 || y * CY > y0 + h0 + 2) break; }
        paths.push({ pts, out: ok }); }
      s.roads = paths; const line = P => { g.beginPath(); P.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y * CY); const n = P[i + 1]; n ? g.quadraticCurveTo(x, y * CY, (x + n[0]) / 2, (y + n[1]) / 2 * CY) : g.lineTo(x, y * CY); }); };
      const rc = ash ? [70, 60, 58] : snow ? [196, 190, 182] : [186, 158, 112];
      for (const o of paths) { g.save(); line(o.pts); g.strokeStyle = `rgba(${rc.map(v => v * 0.72)},0.35)`; g.lineWidth = roadW * 1.55; g.stroke(); g.strokeStyle = `rgb(${rc})`; g.lineWidth = roadW; g.stroke(); g.strokeStyle = `rgba(${rc.map(v => v * 0.8)},0.55)`; g.lineWidth = 0.16; for (const d of [-0.32, 0.32]) { g.save(); g.translate(d * 0.8, d * 0.6); line(o.pts); g.stroke(); g.restore(); } g.restore(); } }
    const roadD = (x, y) => { let d = 1e9; for (const o of s.roads) for (let i = 1; i < o.pts.length; i++) d = Math.min(d, czSegDist(x, y, o.pts[i - 1][0], o.pts[i - 1][1], o.pts[i][0], o.pts[i][1])); return d; };
    // la ciudad: su piso, calles y dársena salen del mismo dibujo del mapa
    if (!reef) { const gr = g.createRadialGradient(0, 0, R0 * 0.5, 0, 0, R0 * 1.3), c = ash ? [60, 52, 52] : snow ? [200, 196, 190] : [176, 150, 108]; gr.addColorStop(0, `rgba(${c},0.75)`); gr.addColorStop(0.72, `rgba(${c},0.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.save(); if (land) g.clip(land); g.scale(1, CY); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R0 * 1.3, 0, 7); g.fill(); g.restore(); }
    g.drawImage(r.c, -r.Mx, -r.top, r.c.width / px, r.c.height / px);
    if (V.dock) { const P = r.port, D = V.dock; // dársena: la misma agua del mar, orilla de piedra y muelles de tablas
      g.save(); if (land) g.clip(land); g.lineWidth = 3; g.strokeStyle = ash ? 'rgba(92,80,76,0.8)' : snow ? 'rgba(226,228,228,0.8)' : 'rgba(214,196,148,0.7)'; g.stroke(D); g.lineWidth = 1.1; g.strokeStyle = '#8d8372'; g.stroke(D); g.lineWidth = 0.95; g.strokeStyle = '#b9ae98'; g.stroke(D); g.setLineDash([0.07, 0.6]); g.strokeStyle = 'rgba(60,48,36,0.6)'; g.stroke(D); g.restore();
      g.save(); g.clip(D); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(seaCopy, 0, 0); g.restore(); seaCopy.width = 0;
      g.save(); if (land) g.clip(land); g.clip(D); for (const [w, c] of [[4.5, 'rgba(190,226,218,0.16)'], [2, 'rgba(206,234,224,0.24)'], [0.45, 'rgba(20,50,60,0.4)']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(D); } g.restore();
      g.save(); g.lineCap = 'butt'; for (let i = 0; i < 4; i++) { const a = P.a + Math.PI + (i - 1.5) * 0.55, q = k => [P.x + Math.cos(a) * P.r * k, (P.y + Math.sin(a) * P.r * 0.92 * k) * CY], A = q(1.04), B = q(0.42), line = (dy, w, c, dash) => { g.setLineDash(dash || []); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(A[0], A[1] + dy); g.lineTo(B[0], B[1] + dy); g.stroke(); };
        line(0.55, 1.1, 'rgba(16,40,48,0.35)'); line(0.2, 1.05, '#3b2716'); line(0, 1.05, '#3b2716'); line(0, 0.92, '#96704a'); line(0, 0.92, 'rgba(50,32,18,0.55)', [0.06, 0.3]); g.setLineDash([]); const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L;
        for (const k of [0.35, 0.68, 1]) for (const o of [-0.55, 0.55]) { const x = mix(A[0], B[0], k) + nx * o, y = mix(A[1], B[1], k) + ny * o; g.fillStyle = '#5b3d24'; g.strokeStyle = 'rgba(38,24,12,0.9)'; g.lineWidth = 0.05; g.fillRect(x - 0.12, y - 0.4, 0.24, 0.75); g.strokeRect(x - 0.12, y - 0.4, 0.24, 0.75); } } g.restore(); }
    if (!reef) { // tierra pisada: manchas, piedritas y pastos dentro del recinto
      const dirt = ash ? [[74, 64, 64], [44, 38, 40], [112, 98, 94]] : snow ? [[226, 226, 226], [160, 150, 138], [240, 244, 248]] : [[206, 180, 134], [138, 110, 72], [126, 138, 78]];
      for (let i = 0; i < R0 * 5; i++) { const x = (rng() * 2 - 1) * R0 * 1.1, y = (rng() * 2 - 1) * R0 * 1.1; if (rad(x, y) > 1 || r.inPort(x, y, 1.5)) continue; const c = dirt[Math.floor(rng() * 3)], q = 1 + rng() * 3; g.save(); g.translate(x, y * CY); g.scale(1.4, CY); const gr = g.createRadialGradient(0, 0, 0, 0, 0, q); gr.addColorStop(0, `rgba(${c},${0.16 + rng() * 0.2})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(-q, -q, 2 * q, 2 * q); g.restore(); }
      for (let i = 0; i < R0 * R0 * 2.2; i++) { const x = (rng() * 2 - 1) * R0 * 1.1, y = (rng() * 2 - 1) * R0 * 1.1; if (rad(x, y) > 0 || r.inPort(x, y, 0.3)) continue; const c = dirt[Math.floor(rng() * 3)], q = 0.05 + rng() * 0.1; g.fillStyle = `rgba(${c.map(v => v * 0.86 | 0)},0.65)`; g.beginPath(); g.ellipse(x, y * CY, q * 1.4, q * 0.8, 0, 0, 7); g.fill(); } }
    if (!reef) { // empedrado de las calles y la plaza
      g.save(); const pal = ash ? [96, 86, 88] : snow ? [206, 204, 200] : [204, 186, 150];
      for (const [gx, gy] of r.gatePts) { const L = Math.hypot(gx, gy); for (let d = 0; d < L * 1.02; d += 0.34) for (let k = -2; k <= 2; k++) { const u = d / L, o = (k + (Math.round(d / 0.34) % 2) / 2 - 0.25) * 0.36, x = gx * u - gy / L * o, y = gy * u + gx / L * o; if (r.inPort(x, y, 0.2)) continue; const v = 0.78 + rng() * 0.36; g.fillStyle = `rgba(${pal.map(q => q * v | 0)},0.9)`; g.strokeStyle = 'rgba(60,44,28,0.35)'; g.lineWidth = 0.035; g.beginPath(); g.ellipse(x + (rng() - 0.5) * 0.08, y * CY, 0.17, 0.105, 0, 0, 7); g.fill(); g.stroke(); } }
      g.restore(); }
    // --- campos y corrales según lo construido ---
    const used = [], place = (rr, dmin, dmax, tries = 260) => { for (let t = 0; t < tries; t++) { const a = rng() * TAU, d = dmin + rng() * (dmax - dmin), e = czPolyRad(rim, a), x = Math.cos(a) * (e + d + rr), y = Math.sin(a) * (e + d + rr) * 1.0; if (Math.abs(x) > SX * 0.94 - rr * 0.6 || Math.abs(y * CY - OY) > SY * 0.92 - rr * CY * 0.6) continue; if (roadD(x, y) < rr + 1 || r.inPort(x, y, rr + 1) || used.some(o => Math.hypot(o[0] - x, o[1] - y) < o[2] + rr + 0.8)) continue;
      let bad = false; for (let i = 0; i < 12 && !bad; i++) { const q = i / 12 * TAU, X1 = x + Math.cos(q) * rr, Y1 = y + Math.sin(q) * rr; if (wet(X1, Y1) || wet(X1 + Math.cos(q), Y1 + Math.sin(q)) || rad(X1, Y1) < 0.8) bad = true; for (const f of [0.35, 0.7, 1]) if (r.busy(x + Math.cos(q) * rr * f, y + Math.sin(q) * rr * f)) bad = true; } if (bad) continue; used.push([x, y, rr]); return [x, y]; } return null; };
    const lvP = p.b.prod || 0, fields = [];
    if (!reef && !ash) for (let i = 0; i < 3 + lvP * 1.6; i++) { const rr = 5.4 + rng() * 2, q = place(rr, 0.8, R0 * 0.8); if (!q) continue; const o = { x: q[0], y: q[1], a: Math.PI / 4 + (rng() - 0.5) * 0.16, w: rr * (0.85 + rng() * 0.15), h: rr * (0.62 + rng() * 0.2), t: snow ? 2 : [0, 1, 0, 2, 0, 3][i % 6] }; fields.push(o); field(g, o, rng, snow); }
    s.pens = []; const lvE = p.b.establo || 0;
    if (!reef && !ash) for (let i = 0; i < 1 + (lvP > 1 ? 1 : 0) + Math.min(3, lvE); i++) { const rr = 3.1, q = place(rr, 0.6, R0 * 0.5); if (!q) continue; const k = i && i <= lvE ? 'caballo' : i % 2 ? 'vaca' : 'oveja'; s.pens.push({ x: q[0], y: q[1], r: rr, k }); g.save(); g.scale(1, CY); g.fillStyle = snow ? 'rgba(170,150,126,0.6)' : 'rgba(164,132,86,0.85)'; g.beginPath(); for (let j = 0; j <= 26; j++) { const a = j / 26 * TAU, e = rr * (0.96 + rng() * 0.06); g.lineTo(q[0] + Math.cos(a) * e, q[1] + Math.sin(a) * e); } g.fill(); g.restore(); }
    // graneros, molinos y granjas junto a los campos, tantos como el nivel de granjas y talleres
    if (!reef && !ash) for (let i = 0; i < lvP + 1; i++) { const q = place(2.7, 0.5, R0 * 0.6); if (q && r.spr(['granja', 'molino', 'granero', 'quinta', 'granja', 'molino'][i], q[0], q[1], 5.6)) used[used.length - 1][2] = 2.4; }
    r.items.sort((a, b) => a.y - b.y);
    // pastitos y piedras sueltas
    if (!reef) { const N = Math.round(SX * SY * 1.6); for (let i = 0; i < N; i++) { const x = x0 + rng() * w0, y = (y0 + rng() * h0) / CY; if (rad(x, y) < 0.4 || wet(x, y) || r.busy(x, y) || r.inPort(x, y, 1) || roadD(x, y) < 0.9 || used.some(o => Math.hypot(o[0] - x, o[1] - y) < o[2])) continue;
      if (rng() < 0.12) { const q = 0.12 + rng() * 0.22; g.fillStyle = ash ? '#4a4246' : '#a39a88'; g.strokeStyle = 'rgba(50,38,26,0.55)'; g.lineWidth = 0.04; g.beginPath(); g.ellipse(x, y * CY, q, q * 0.66, 0, 0, 7); g.fill(); g.stroke(); continue; }
      const c = ash ? ['#3a3236', '#5e4a44'] : snow ? ['#b4bfc4', '#8f9a86'] : ['#75853f', '#93934c', '#5f7436', '#b09a50']; g.strokeStyle = c[Math.floor(rng() * c.length)]; g.lineWidth = 0.055; g.beginPath(); for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.09; g.moveTo(x + d, y * CY); g.lineTo(x + d * 2.2, y * CY - 0.18 - rng() * 0.2); } g.stroke(); } }
    await pause(); if (tk !== token) return null;
    // --- piezas de la ciudad, cada una en su lienzo ---
    const lo = 2, L = mk(2 * SX * lo, 2 * SY * lo), lg = L.getContext('2d', { willReadFrequently: true }); lg.setTransform(lo, 0, 0, lo, SX * lo, (SY - OY) * lo);
    const put = (y, bx, by, bw, bh, draw, m) => { const X0 = Math.floor(X(bx)), Y0 = Math.floor(Y(by)), w = Math.ceil(bw * px) + 2, h = Math.ceil(bh * px) + 2, c = mk(w, h), q = c.getContext('2d'); q.setTransform(px, 0, 0, px, SX * px - X0, (SY - OY) * px - Y0); draw(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'soft-light'; q.globalAlpha = 0.4; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; s.items.push({ y, c, X: X0, Y: Y0, w, h, m }); };
    let n = 0;
    for (const it of r.items) {
      const m = it.m; let bx, by, bw, bh;
      if (m) { const e = m.W * 0.08; bx = m.x - m.W / 2 - e; bw = m.W + 2 * e; const foot = m.k === 'centro' ? m.W * 0.3 : m.y * CY + m.W * 0.27; by = foot - m.H - e; bh = m.H + 2 * e; }
      else { r.into(lg); lg.clearRect(-SX, OY - SY, 2 * SX, 2 * SY); it.f(); const d = lg.getImageData(0, 0, L.width, L.height).data; let a = 1e9, b = 1e9, c = -1, e = -1; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i]) { const x = k % L.width, y = k / L.width | 0; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } if (c < 0) continue; bx = (a - 1) / lo - SX; by = (b - 1) / lo - SY + OY; bw = (c - a + 3) / lo; bh = (e - b + 3) / lo; }
      put(it.y, bx, by, bw, bh, q => { r.into(q); it.f(); }, m && Object.assign({ foot: m.y }, m)); if (++n % 40 === 0) { await pause(); if (tk !== token) return null; }
    }
    // árboles alrededor
    if (!reef) { const T = trees(), kinds = ash ? ['dead'] : snow ? ['pine', 'pine', 'dead'] : terr === 'bosque' || fac === 'eldwen' || fac === 'thalyr' ? ['oak', 'pine', 'oak', 'bush'] : terr === 'costa' ? ['bush', 'oak', 'bush'] : ['oak', 'bush', 'oak', 'pine'], dens = terr === 'bosque' ? 1.7 : terr === 'montana' ? 1.2 : ash ? 0.5 : 0.9, want = Math.round(SX * SY / 13 * dens);
      const clumps = Array.from({ length: Math.round(9 * dens) + 3 }, () => { const a = rng() * TAU; return [Math.cos(a) * SX * (0.72 + rng() * 0.3), (OY + Math.sin(a) * SY * (0.76 + rng() * 0.3)) / CY, 4 + rng() * 7]; });
      for (let i = 0, k = 0; i < want * 4 && k < want; i++) { let x, y; if (rng() < 0.8) { const c = clumps[Math.floor(rng() * clumps.length)], a = rng() * TAU, d = Math.sqrt(rng()) * c[2]; x = c[0] + Math.cos(a) * d * 1.3; y = c[1] + Math.sin(a) * d; } else { x = x0 + rng() * w0; y = (y0 + rng() * h0) / CY; }
        if (wet(x, y) || wet(x + 1.2, y) || wet(x - 1.2, y) || rad(x, y) < 2.2 || r.busy(x, y) || roadD(x, y) < 1.7 || used.some(o => Math.hypot(o[0] - x, o[1] - y) < o[2] + 0.9) || (r.port && Math.hypot(x - r.port.x, y - r.port.y) < r.port.r * 2)) continue; if (used.some(o => o[3] && Math.hypot(o[0] - x, o[1] - y) < 0.9)) continue;
        const kd = kinds[Math.floor(rng() * kinds.length)], A = T[kd]; if (!A || !A.length) continue; const im = A[Math.floor(rng() * A.length)], hh = (kd === 'bush' ? 1.8 : kd === 'pine' ? 5.6 : 4.8) * (0.8 + rng() * 0.45), ww = hh * im.width / im.height; k++;
        const fl = rng() < 0.5; put(y, x - ww / 2, y * CY - hh * 0.96, ww, hh, q => { if (fl) { q.translate(2 * x, 0); q.scale(-1, 1); } q.imageSmoothingQuality = 'high'; q.drawImage(im, x - ww / 2, y * CY - hh * 0.96, ww, hh); if (snow && kd === 'pine') { q.globalCompositeOperation = 'source-atop'; const gr = q.createLinearGradient(0, y * CY - hh, 0, y * CY); gr.addColorStop(0, 'rgba(248,251,255,0.85)'); gr.addColorStop(0.8, 'rgba(240,246,252,0.12)'); q.fillStyle = gr; q.fillRect(x - ww, y * CY - hh, ww * 2, hh); } }, { k: 'arbol', x, y, W: ww, H: hh }); used.push([x, y, 0.1, 1]); }
    }
    // cercos de los corrales: atrás y adelante de los animales
    for (const c of s.pens) { const post = (q, a0, a1) => { q.lineCap = 'round'; for (const lay of [0, 1, 2]) { q.strokeStyle = ['rgba(46,30,18,0.9)', '#8c6a42', '#a98456'][lay]; q.lineWidth = [0.34, 0.24, 0.1][lay]; for (const hh of [0.28, 0.62]) { q.beginPath(); for (let i = 0; i <= 18; i++) { const a = mix(a0, a1, i / 18); q.lineTo(c.x + Math.cos(a) * c.r, (c.y + Math.sin(a) * c.r) * CY - hh - (i % 2) * 0.06); } q.stroke(); } } for (let i = 0; i <= 11; i++) { const a = mix(a0, a1, i / 11), x = c.x + Math.cos(a) * c.r, y = (c.y + Math.sin(a) * c.r) * CY; q.strokeStyle = 'rgba(46,30,18,0.95)'; q.lineWidth = 0.24; q.beginPath(); q.moveTo(x, y); q.lineTo(x, y - 0.95); q.stroke(); q.strokeStyle = '#7a5836'; q.lineWidth = 0.14; q.stroke(); } };
      put(c.y - c.r, c.x - c.r - 0.4, (c.y - c.r) * CY - 1.3, c.r * 2 + 0.8, c.r * CY + 2, q => post(q, Math.PI, TAU)); put(c.y + c.r, c.x - c.r - 0.4, c.y * CY - 1.3, c.r * 2 + 0.8, c.r * CY + 2, q => post(q, 0, Math.PI)); }
    // adentro de la muralla: árboles, barriles, carros y pilas de leña en los huecos
    if (!reef) { const T = trees(), KT = ash ? T.dead : snow ? T.pine : T.oak.concat(T.bush, T.bush), n = Math.round(R0 * (ash ? 0.5 : fac === 'eldwen' || fac === 'thalyr' || fac === 'hada' ? 2.4 : 1.3));
      for (let i = 0, k = 0; i < n * 14 && k < n; i++) { const x = (rng() * 2 - 1) * R0, y = (rng() * 2 - 1) * R0, prop = rng() < 0.45, q = prop ? 1.1 : 1.7; if (!czInPoly(x, y, r.inner) || r.street(x, y) || r.inPort(x, y, 0.8) || !r.free(x, y, q, q)) continue; k++; r.take(x, y, prop ? 1 : 0.6, prop ? 0.8 : 0.6);
        if (prop) { const kd = Math.floor(rng() * 4); put(y, x - 1.2, y * CY - 1.6, 2.4, 2.2, g2 => props(g2, kd, x, y * CY, rng)); continue; }
        const im = KT[Math.floor(rng() * KT.length)]; if (!im) continue; const hh = (KT === T.dead ? 3 : T.bush.includes(im) ? 1.3 : 3.1) * (0.85 + rng() * 0.35), ww = hh * im.width / im.height; put(y, x - ww / 2, y * CY - hh * 0.96, ww, hh, g2 => { g2.imageSmoothingQuality = 'high'; g2.drawImage(im, x - ww / 2, y * CY - hh * 0.96, ww, hh); }, { k: 'arbol', x, y, W: ww, H: hh }); } }
    // astillero, en el mismo lugar que en el mapa
    if (!reef && p.b.puerto && hb) { const lv = p.b.puerto, sup = !!p.b.superastillero, w = sup ? 9 : 6.2 + lv * 0.3, h = yardPos(p, hb, w), dx = Math.cos(h.a), dy = Math.sin(h.a), view = dy < -0.45 ? 'atras' : Math.abs(dx) > 0.62 ? 'lado' : 'frente', nm = `${czStyle(p, cityRace(p), mulberry32(p.id * 31 + 7))}-${sup ? 'superastillero' : 'astillero'}-${view}`, big = (await artFor(['ay-' + nm]))('ay-' + nm), im = AYI[nm], q = big || (im && im.naturalWidth && { im, x: 0, y: 0, width: im.naturalWidth, height: im.naturalHeight }); if (tk !== token) return null;
      if (q) { const ww = w * (view === 'frente' ? 1 : 0.86) * 1.15, hh = ww * q.height / q.width, x = h.x - r.site.x, y = h.y - r.site.y, fl = view === 'lado' ? dx > 0 : view === 'atras' && p.id % 2 === 1; if (Math.abs(x) < SX && Math.abs(y - OY) < SY) put((y + hh * 0.3) / CY, x - ww / 2, y - hh * 0.62, ww, hh, g2 => { if (fl) { g2.translate(2 * x, 0); g2.scale(-1, 1); } g2.drawImage(q.im, q.x, q.y, q.width, q.height, x - ww / 2, y - hh * 0.62, ww, hh); }, { k: 'astillero', x, y: (y + hh * 0.2) / CY, W: ww, H: hh }); } }
    s.items.sort((a, b) => a.y - b.y); await pause(); if (tk !== token) return null;
    // senderos gastados: por donde más camina la gente
    navOf(s, { wet, rad });
    if (!reef) { const N = s.nav, c = ash ? [104, 92, 92] : snow ? [172, 160, 146] : [206, 182, 138]; g.save(); g.lineJoin = g.lineCap = 'round';
      if (N.inC.length) for (let i = 0; i < 34; i++) { const at = k => N.P(k % N.GWx, k / N.GWx | 0), a = at(N.inC[Math.floor(rng() * N.inC.length)]), o = N.inC, b = i % 3 === 0 ? gates[i / 3 % gates.length] : at(o[Math.floor(rng() * o.length)]), P = route(N, a[0], a[1], b[0], b[1]); if (!P || P.length < 6) continue;
        g.beginPath(); g.moveTo(P[0][0], P[0][1] * CY); for (let k = 3; k < P.length; k += 3) { const m = P[k - 1], e = P[Math.min(k + 1, P.length - 1)]; g.quadraticCurveTo(m[0], m[1] * CY, (m[0] + e[0]) / 2, (m[1] + e[1]) / 2 * CY); } g.strokeStyle = `rgba(${c},0.1)`; for (const w of [1.5, 1.1, 0.75, 0.4]) { g.lineWidth = w; g.stroke(); } if (i % 12 === 11) { await pause(); if (tk !== token) { g.restore(); return null; } } } g.restore(); }
    // --- sombras largas: cada pieza proyecta su silueta sobre el suelo ---
    if (!reef) { const sh = mk(W / 2, H / 2), q = sh.getContext('2d'), tmp = mk(16, 16), tg = tmp.getContext('2d');
      { q.save(); q.setTransform(px / 2, 0, 0, px / 2, SX * px / 2, (SY - OY) * px / 2); q.fillStyle = '#1c1430'; const M = p.b.muro || 0, rings = M ? [[r.outline, 1.3 + M * 0.32]] : []; if (r.far) rings.push([r.far.pts, 3.7]); const quad = (a, b, h) => { q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.lineTo(b[0] + h * 0.8, b[1] + h * 0.2); q.lineTo(a[0] + h * 0.8, a[1] + h * 0.2); q.closePath(); q.fill(); };
        for (const [P, h] of rings) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (!r.inPort((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.4)) quad([a[0], a[1] * CY], [b[0], b[1] * CY], h); if (!r.inPort(a[0], a[1], -0.6)) { const w = h * 0.48; quad([a[0], a[1] * CY - w * 0.5], [a[0], a[1] * CY + w * 0.5], h * 2.6); } } q.restore(); }
      for (const it of s.items) { const m = it.m, wall = !m; if (wall && it.w > px * 2.6) continue; const foot = (m ? (m.k === 'centro' ? Y(m.W * 0.1) : Y(m.y * CY + (m.k === 'arbol' ? -0.1 : m.W * 0.06))) : it.Y + it.h - px * (it.h / px < 4 ? 0.7 : 1)) / 2;
        const w = Math.max(1, it.w >> 1), h = Math.max(1, it.h >> 1); if (tmp.width < w || tmp.height < h) { tmp.width = Math.max(tmp.width, w); tmp.height = Math.max(tmp.height, h); } tg.globalCompositeOperation = 'copy'; tg.drawImage(it.c, 0, 0, w, h); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#1c1430'; tg.fillRect(0, 0, tmp.width, tmp.height);
        const yo = it.Y / 2, k = wall ? 0.62 : 0.72; q.save(); q.setTransform(1, 0, -k, -0.16, k * foot, foot * 1.16); q.drawImage(tmp, 0, 0, w, h, it.X / 2, yo, w, h); q.restore(); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.5; g.drawImage(G, 0, 0); g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.42; g.imageSmoothingQuality = 'high'; g.drawImage(sh, 0, 0, W, H); g.restore(); }
    // composición fija
    const F = s.full = G; { const q = F.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0);
      for (const it of s.items) { if (it.m && it.m.k === 'arbol') { q.fillStyle = 'rgba(30,22,30,0.25)'; q.beginPath(); q.ellipse(X(it.m.x), Y(it.m.y * CY), it.m.W * 0.3 * px, it.m.W * 0.13 * px, 0, 0, 7); q.fill(); } q.drawImage(it.c, it.X, it.Y); } }
    // índice por columnas para tapar a quien pasa por detrás
    s.cell = px * 5; s.cols = []; for (const it of s.items) for (let k = Math.floor(it.X / s.cell); k <= Math.floor((it.X + it.w) / s.cell); k++) (s.cols[k] = s.cols[k] || []).push(it);
    s.X = X; s.Y = Y; await pause(); if (tk !== token) return null;
    life(s, { rng, wet, rad, roadD, gates, fields, used });
    return s;
  }
  const trees = () => Object.fromEntries(Object.entries({ pine: ['t1', 't2', 't3', 't4', 't5', 't7'], oak: ['o1', 'o2', 'o3', 'o4'], bush: ['b1', 'b2'], dead: ['d1', 'd2'] }).map(([k, a]) => [k, a.map(n => MTNIM[n]).filter(i => i && i.naturalWidth)]));
  function field(g, o, rng, snow) { // parcela pintada: trigo, brotes, tierra arada o segada
    const P = [[[196, 156, 62], [226, 190, 92], [160, 118, 42]], [[112, 140, 62], [148, 168, 84], [82, 104, 46]], [[136, 102, 68], [160, 124, 84], [104, 76, 50]], [[206, 178, 104], [226, 204, 136], [172, 140, 76]]][o.t], c = Math.cos(o.a), s = Math.sin(o.a), at = (u, v) => [o.x + c * u - s * v, (o.y + s * u + c * v) * CY];
    const poly = e => { g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => g.lineTo(...at(a * (o.w + e), b * (o.h + e)))); g.closePath(); };
    g.save(); poly(0.45); g.fillStyle = 'rgba(120,92,56,0.45)'; g.fill(); poly(0); g.fillStyle = `rgb(${P[0]})`; g.fill(); g.strokeStyle = 'rgba(70,48,26,0.45)'; g.lineWidth = 0.1; g.stroke();
    const rows = Math.round(o.h * 2 / 0.42);
    for (let i = 0; i <= rows; i++) { const v = -o.h + i * 2 * o.h / rows; g.strokeStyle = `rgba(${P[2]},0.75)`; g.lineWidth = 0.13; g.beginPath(); g.moveTo(...at(-o.w, v)); g.lineTo(...at(o.w, v)); g.stroke();
      if (o.t === 2) { if (snow) { g.strokeStyle = 'rgba(244,248,252,0.7)'; g.lineWidth = 0.16; g.stroke(); } continue; }
      for (let u = -o.w; u < o.w; u += 0.17) { const [x, y] = at(u + rng() * 0.1, v + (rng() - 0.5) * 0.12), h = (o.t === 0 ? 0.5 : o.t === 1 ? 0.3 : 0.14) * (0.8 + rng() * 0.5); g.strokeStyle = `rgb(${P[rng() < 0.55 ? 1 : rng() < 0.5 ? 0 : 2]})`; g.lineWidth = 0.085; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.05, y - h); g.stroke(); } }
    if (o.t === 3) for (let i = 0; i < 6; i++) { const [x, y] = at((rng() * 1.6 - 0.8) * o.w, (rng() * 1.5 - 0.75) * o.h); g.fillStyle = '#d9b65a'; g.strokeStyle = 'rgba(80,54,24,0.8)'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(x - 0.42, y); g.quadraticCurveTo(x - 0.3, y - 0.9, x, y - 1.05); g.quadraticCurveTo(x + 0.3, y - 0.9, x + 0.42, y); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  }

  function props(g, k, x, y, rng) { // barriles, leña, carro o aljibe
    g.lineJoin = 'round'; g.lineWidth = 0.05; g.strokeStyle = INKC; const barrel = (a, b) => { g.fillStyle = '#9a6c3e'; g.beginPath(); g.moveTo(a - 0.2, b - 0.5); g.quadraticCurveTo(a - 0.29, b - 0.25, a - 0.2, b); g.lineTo(a + 0.2, b); g.quadraticCurveTo(a + 0.29, b - 0.25, a + 0.2, b - 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c49a64'; g.beginPath(); g.ellipse(a, b - 0.5, 0.2, 0.09, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(a - 0.25, b - 0.3); g.lineTo(a + 0.25, b - 0.3); g.stroke(); };
    if (k === 0) { barrel(x - 0.3, y - 0.15); barrel(x + 0.25, y - 0.1); if (rng() < 0.6) barrel(x, y + 0.15); }
    else if (k === 1) { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { g.fillStyle = i % 2 ? '#a9794a' : '#c0905c'; g.beginPath(); g.arc(x - 0.5 + i * 0.32 + j * 0.16, y - j * 0.26 - 0.1, 0.16, 0, 7); g.fill(); g.stroke(); } }
    else if (k === 2) { g.fillStyle = '#d9b65a'; g.beginPath(); g.ellipse(x - 0.05, y - 0.72, 0.6, 0.26, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#8c6038'; g.beginPath(); g.moveTo(x - 0.75, y - 0.72); g.lineTo(x + 0.65, y - 0.72); g.lineTo(x + 0.55, y - 0.36); g.lineTo(x - 0.65, y - 0.36); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 0.6, y - 0.55); g.lineTo(x + 1.1, y - 0.1); g.stroke(); g.fillStyle = '#6a4626'; g.beginPath(); g.arc(x - 0.1, y - 0.26, 0.28, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c49a64'; g.beginPath(); g.arc(x - 0.1, y - 0.26, 0.08, 0, 7); g.fill(); }
    else { g.fillStyle = '#a8a094'; g.beginPath(); g.moveTo(x - 0.42, y - 0.5); g.lineTo(x - 0.42, y - 0.08); g.quadraticCurveTo(x, y + 0.16, x + 0.42, y - 0.08); g.lineTo(x + 0.42, y - 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3f6f7c'; g.beginPath(); g.ellipse(x, y - 0.5, 0.42, 0.18, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#6a4626'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(x - 0.38, y - 0.5); g.lineTo(x - 0.38, y - 1.2); g.moveTo(x + 0.38, y - 0.5); g.lineTo(x + 0.38, y - 1.2); g.stroke(); g.strokeStyle = INKC; g.lineWidth = 0.05; g.fillStyle = '#8a4a34'; g.beginPath(); g.moveTo(x - 0.6, y - 1.1); g.lineTo(x, y - 1.55); g.lineTo(x + 0.6, y - 1.1); g.closePath(); g.fill(); g.stroke(); }
  }

  // ---------- vida ----------
  function navOf(s, { wet, rad }) { // por dónde se puede caminar
    const r = s.r, p = s.p, SX = s.SX, cs = 0.55;
    const gx0 = -SX, gy0 = (s.OY - s.SY) / CY, GWx = Math.ceil(2 * SX / cs), GHy = Math.ceil(2 * s.SY / CY / cs), free = new Uint8Array(GWx * GHy), P = (i, j) => [gx0 + (i + 0.5) * cs, gy0 + (j + 0.5) * cs];
    const rings = [{ pts: r.outline, g: r.gatePts }]; if (r.far) rings.push({ pts: r.far.pts, g: r.far.gates });
    const walled = (p.b.muro || 0) > 0, trees = s.items.filter(q => q.m && q.m.k === 'arbol').map(q => q.m);
    if (!s.reef) for (let j = 0; j < GHy; j++) for (let i = 0; i < GWx; i++) { const [x, y] = P(i, j), street = r.street(x, y); if (r.busy(x, y) && !street) continue; if (r.inPort(x, y, 0.5) || wet(x, y)) continue;
      let ok = true; if (walled || r.far) for (const R of rings) if (ok && !R.g.some(q => Math.hypot(q[0] - x, q[1] - y) < 0.95)) for (let k = 0; k < R.pts.length; k++) { const a = R.pts[k], b = R.pts[(k + 1) % R.pts.length]; if (czSegDist(x, y, a[0], a[1], b[0], b[1]) < 1.15) { ok = false; break; } }
      if (ok && s.pens.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 0.4)) ok = false; if (ok) free[j * GWx + i] = street ? 2 : 1; }
    for (const t of trees) { const i = Math.floor((t.x - gx0) / cs), j = Math.floor((t.y - gy0) / cs); if (i >= 0 && j >= 0 && i < GWx && j < GHy) free[j * GWx + i] = 0; }
    // zonas conectadas: cada uno camina dentro de la suya; los rincones cerrados no cuentan
    const comp = new Uint16Array(free.length); let nc = 0; for (let k0 = 0; k0 < free.length; k0++) { if (!free[k0] || comp[k0]) continue; const stack = [k0], all = [k0]; comp[k0] = ++nc;
      while (stack.length) { const k = stack.pop(), i = k % GWx; for (const d of [1, -1, GWx, -GWx]) { const n = k + d; if (n < 0 || n >= free.length || comp[n] || !free[n] || (d === 1 && i === GWx - 1) || (d === -1 && !i)) continue; comp[n] = nc; stack.push(n); all.push(n); } }
      if (all.length < 90) for (const k of all) comp[k] = free[k] = 0; }
    const inC = [], outC = []; for (let k = 0; k < comp.length; k++) if (comp[k]) { const [x, y] = P(k % GWx, k / GWx | 0), d = rad(x, y); if (d < -0.5) inC.push(k); else if (d < s.R * 0.45 && Math.abs(x) < SX * 0.92) outC.push(k); }
    s.nav = { free, comp, GWx, GHy, P, inC, outC };
  }
  function life(s, E) {
    const { rng, wet, rad, gates, fields } = E, r = s.r, p = s.p, SX = s.SX, px = s.px, { free, GWx, P, inC, outC } = s.nav;
    const pick = a => a[Math.floor(rng() * a.length)], folk = makeFolk(s.folk, s.own, rng), HU = 1.25 * clamp(s.R / 25, 1, 1.28); // en las ciudades grandes la gente se agranda un poco para que se vea
    const add = o => { s.ents.push(o); return o; };
    if (!s.reef && inC.length) {
      const pop = p.pop ?? 5, N = Math.round(clamp((s.ash ? 12 : 26) + pop * 3, 16, innerWidth < 600 ? 56 : 100));
      for (let i = 0; i < N; i++) { const k = pick(rng() < 0.72 || !outC.length ? inC : outC), [x, y] = P(k % GWx, k / GWx | 0); add({ t: 'w', sh: pick(folk.all), x, y, h: HU, v: (0.55 + rng() * 0.35) * (s.folk === 'enano' || s.folk === 'gnomo' ? 0.8 : 1), ph: rng() * 8, dir: rng() < 0.5 ? 1 : -1, wait: rng() * 9, path: null }); }
      for (const [gx, gy] of gates) { const L = Math.hypot(gx, gy), nx = gx / L, ny = gy / L; for (const q of [-1, 1]) add({ t: 'g', sh: folk.guard[0], x: gx + nx * 1.5 - ny * q * 1.35, y: gy + ny * 1.5 + nx * q * 1.35, h: HU * 1.1, ph: rng() * 8, dir: q }); }
      const patrol = clamp(Math.round((p.b.cuartel || 0) * 1.5), 0, 6); for (let i = 0; i < patrol; i++) { const k = pick(inC), [x, y] = P(k % GWx, k / GWx | 0); add({ t: 'w', sh: folk.guard[1], x, y, h: HU * 1.08, v: 0.6, ph: rng() * 8, dir: 1, wait: rng() * 3, path: null, guard: 1 }); }
      for (const f of fields) for (let i = 0; i < 2 + (rng() < 0.5 ? 1 : 0); i++) { const c = Math.cos(f.a), q = Math.sin(f.a), u = (rng() * 1.5 - 0.75) * f.w, v = (rng() * 1.5 - 0.75) * f.h; add({ t: 'f', sh: pick(folk.farm), x: f.x + c * u - q * v, y: f.y + q * u + c * v, h: HU, ph: rng() * 8, dir: rng() < 0.5 ? 1 : -1, f, u, vv: v, go: rng() * 6 }); }
      const AH = { oveja: 1.15, vaca: 1.35, caballo: 1.5 }, sheets = {}; for (const c of s.pens) { sheets[c.k] = sheets[c.k] || sheet(beast, ANIM[c.k], 2.1, 1.65); for (let i = 0; i < (c.k === 'oveja' ? 6 : 3); i++) { const a = rng() * TAU, d = Math.sqrt(rng()) * (c.r - 0.9); add({ t: 'a', sh: sheets[c.k], x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, h: AH[c.k], ph: rng() * 8, dir: rng() < 0.5 ? 1 : -1, pen: c, go: rng() * 8 }); } add({ t: 'g', sh: folk.farm[0], x: c.x + (c.r + 0.8) * 0.8, y: c.y + (c.r + 0.8) * 0.6, h: HU, ph: rng() * 8, dir: -1 }); }
      if (!s.ash) { const hs = [[236, 226, 206], [170, 92, 50], [70, 56, 50]].map(col => sheet(hen, { col }, 0.7, 0.6)); for (let i = 0; i < 12; i++) { const k = pick(rng() < 0.6 ? inC : outC.length ? outC : inC), [x, y] = P(k % GWx, k / GWx | 0); add({ t: 'h', sh: pick(hs), x, y, h: 1.15, ph: rng() * 8, dir: rng() < 0.5 ? 1 : -1, hx: x, hy: y, go: rng() * 4 }); }
        const dg = sheet(beast, ANIM.perro, 1.2, 0.8); for (let i = 0; i < 3; i++) { const k = pick(inC), [x, y] = P(k % GWx, k / GWx | 0); add({ t: 'w', sh: dg, x, y, h: 1, v: 1.2, ph: 0, dir: 1, wait: rng() * 5, path: null }); } }
      if (window.ROADFOLK && ROADFOLK.mercante) for (let i = 0, n = 0; i < 160 && n < 2; i++) { const a = [(rng() * 2 - 1) * SX, s.OY + (rng() * 2 - 1) * s.SY * 0.95], q = rng() * TAU, L = 12 + rng() * 26, b = [a[0] + Math.cos(q) * L, a[1] + Math.sin(q) * L * 0.5]; let ok = Math.abs(b[0]) < SX && Math.abs(b[1] - s.OY) < s.SY; for (let k = 0; k <= 14 && ok; k++) { const x = mix(a[0], b[0], k / 14), y = mix(a[1], b[1], k / 14); if (!wet(x, y / CY) || !wet(x + 2.6, y / CY) || !wet(x - 2.6, y / CY) || !wet(x, y / CY - 3)) ok = false; } if (!ok) continue; n++; const im = new Image(); im.src = ROADFOLK.mercante; add({ t: 'b', im, a, b, L, q: rng(), h: 6, x: a[0], y: a[1] / CY, v: 0.8, dir: 1, ph: rng() * 9 }); }
      // carretas y viajeros por los caminos
      const RF = window.ROADFOLK, outs = s.roads.filter(o => o.out && o.pts.length > 5); if (RF && outs.length) for (let i = 0; i < Math.min(5, outs.length + 1); i++) { const im = new Image(), k = ['carreta', 'caminantes', 'mula'][i % 3]; im.src = RF[k]; add({ t: 'r', im, road: outs[i % outs.length].pts, q: rng(), back: i % 2 === 1, h: { carreta: 2.5, caminantes: 1.4, mula: 1.75 }[k], x: 0, y: 0, v: 0.75 + rng() * 0.2, dir: 1, ph: rng() * 9 }); }
    }
    // chimeneas: el punto más alto de algunas casas
    const top = it => { const w = it.w, h = Math.max(1, Math.round(it.h * 0.4)), c = mk(w / 2, h / 2), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(it.c, 0, 0, w, h, 0, 0, c.width, c.height); const d = q.getImageData(0, 0, c.width, c.height).data; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 190) return [it.X + (k % c.width) * 2, it.Y + (k / c.width | 0) * 2]; return null; };
    const HOUSE = /^(casa|dospisos|mansion|esquina|albergue|choza|colonos|posada|taller|comercio|quinta|granja|cuartel)/, inUni = (X, Y) => [X / px - SX, Y / px - s.SY + s.OY];
    for (const it of s.items) { const m = it.m; if (!m || s.reef) continue; if (HOUSE.test(m.k) && rng() < (m.k === 'taller' ? 1 : 0.3)) { const t = top(it); if (t) { const [x, y] = inUni(...t); s.smoke.push({ x, y: y + 0.1, y0: m.y, big: m.k === 'taller' ? 1.5 : 1, ph: rng() * 9, dark: s.ash }); } }
      if (m.k !== 'arbol' && m.k !== 'plaza' && m.k !== 'huerto') { const c = it.c, q = mk(Math.min(80, c.width), Math.max(1, Math.round(Math.min(80, c.width) * c.height / c.width))), z = q.getContext('2d', { willReadFrequently: true }); z.drawImage(c, 0, 0, q.width, q.height); const d = z.getImageData(0, 0, q.width, q.height).data, want = m.k === 'centro' ? 26 : 3, got = []; // ventanas: manchitas oscuras en las paredes
        for (let t = 0; t < 900 && got.length < want; t++) { const x = 4 + Math.floor(rng() * (q.width - 8)), y = Math.floor((m.k === 'centro' ? 0.25 : 0.42) * q.height + rng() * q.height * (m.k === 'centro' ? 0.6 : 0.4)), lum = (a, b) => { const i = (b * q.width + a) * 4; return d[i + 3] < 200 ? 999 : d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1; }; const a = lum(x, y); if (a > 82 || Math.min(lum(x - 4, y), lum(x + 4, y)) < a + 34 || lum(x + 4, y) > 900 || lum(x - 4, y) > 900) continue; if (got.some(o => Math.hypot(o[0] - x, o[1] - y) < 7)) continue; got.push([x, y]); }
        for (const [x, y] of got) { const [ux, uy] = inUni(it.X + x / q.width * it.w, it.Y + y / q.width * it.w); s.lights.push({ x: ux, y: uy, r: m.k === 'centro' ? 1.0 : 0.8, ph: rng() * 9 }); } } }
    for (const [gx, gy] of gates) { const L = Math.hypot(gx, gy), nx = gx / L, ny = gy / L; for (const q of [-1, 1]) { const x = gx + nx * 1.1 - ny * q * 2.1, y = gy + ny * 1.1 + nx * q * 2.1; s.flags.push({ x, y, h: 4.4, ph: rng() * 9 }); s.lights.push({ x: x * 0.99, y: y * CY - 1.2, r: 2.2, ph: rng() * 9, fire: 1 }); } }
    s.birds = Array.from({ length: s.reef ? 0 : 2 }, () => ({ x: (rng() * 2 - 1) * SX, y: s.OY + (rng() * 2 - 1) * s.SY * 0.7, a: rng() * TAU, n: 5 + Math.floor(rng() * 5), v: 3.4 + rng(), ph: rng() * 9, dark: s.ash }));
    s.clouds = Array.from({ length: 4 }, () => ({ x: (rng() * 2 - 1) * SX * 1.4, y: s.OY + (rng() * 2 - 1) * s.SY, r: 12 + rng() * 14 }));
    s.fish = s.reef ? Array.from({ length: 26 }, () => ({ x: (rng() * 2 - 1) * SX, y: s.OY + (rng() * 2 - 1) * s.SY, v: 0.8 + rng() * 1.2, dir: rng() < 0.5 ? 1 : -1, c: pick(['#f2a03c', '#f4d85a', '#e8688a', '#8fd0f0']), ph: rng() * 9 })) : [];
    s.flakes = s.snow || s.ash ? Array.from({ length: 130 }, () => [rng(), rng(), 0.4 + rng() * 0.8, rng() * 9]) : [];
  }
  function route(N, ax, ay, bx, by) { // A* corto sobre la rejilla
    const { free, comp, GWx, GHy, P } = N, id = (x, y) => { const [x0, y0] = P(0, 0); return Math.round((y - y0) / 0.55) * GWx + Math.round((x - x0) / 0.55); }, a = id(ax, ay), b = id(bx, by); if (!comp[b] || comp[a] !== comp[b]) return null;
    const gS = new Float32Array(free.length).fill(1e9), from = new Int32Array(free.length).fill(-1), heap = [], bi = b % GWx, bj = b / GWx | 0, hf = k => Math.hypot(k % GWx - bi, (k / GWx | 0) - bj);
    const push = (f, k) => { let i = heap.push([f, k]) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    gS[a] = 0; push(hf(a), a); let n = 0;
    while (heap.length && n++ < 9000) { const [, k] = pop(); if (k === b) { const out = []; for (let q = b; q !== a && q >= 0; q = from[q]) out.push(P(q % GWx, q / GWx | 0)); return out.reverse(); } const i = k % GWx, j = k / GWx | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= GWx || y >= GHy) continue; const q = y * GWx + x; if (!free[q] || (dx && dy && (!free[j * GWx + x] || !free[y * GWx + i]))) continue; const c = gS[k] + (dx && dy ? 1.42 : 1) * (free[q] === 2 ? 0.7 : 1); if (c < gS[q]) { gS[q] = c; from[q] = k; push(c + hf(q) * 0.7, q); } } }
    return null;
  }
  let planned = 0;
  function step(s, dt) {
    planned = 0; const N = s.nav;
    for (const e of s.ents) { e.ph += dt * (e.t === 'w' || e.t === 'r' ? (e.path || e.t === 'r' ? 9 * (e.v || 1) / 0.7 : 0) : e.t === 'f' ? (e.mv ? 8 : 3.4) : e.t === 'h' ? (e.mv ? 14 : 5) : 1.6);
      if (e.t === 'w') { if (!e.path) { if ((e.wait -= dt) > 0 || planned) continue; planned = 1; const L = Math.random() < 0.7 || !N.outC.length ? N.inC : N.outC; let best = null; for (let i = 0; i < 4; i++) { const k = L[Math.floor(Math.random() * L.length)], q = N.P(k % N.GWx, k / N.GWx | 0), d = Math.hypot(q[0] - e.x, q[1] - e.y); if (d < 16) { best = q; break; } if (i === 3 && Math.random() < 0.35) best = q; } e.path = best && route(N, e.x, e.y, best[0], best[1]); e.i = 0; if (!e.path || !e.path.length) { e.path = null; e.wait = 1 + Math.random() * 3; } continue; }
        const q = e.path[e.i], dx = q[0] - e.x, dy = q[1] - e.y, d = Math.hypot(dx, dy), m = e.v * dt; if (Math.abs(dx) > 0.12) e.dir = dx > 0 ? 1 : -1; if (d <= m) { e.x = q[0]; e.y = q[1]; if (++e.i >= e.path.length) { e.path = null; e.ph = 0; e.wait = (e.guard ? 2 : 1.5) + Math.random() * 9; } } else { e.x += dx / d * m; e.y += dy / d * m; } }
      else if (e.t === 'f') { e.go -= dt; if (e.go < 0) { e.mv = !e.mv; e.go = e.mv ? 1.5 + Math.random() * 2 : 4 + Math.random() * 7; e.dir = Math.random() < 0.5 ? 1 : -1; } if (e.mv) { e.u = clamp(e.u + e.dir * dt * 0.5, -e.f.w * 0.85, e.f.w * 0.85); const c = Math.cos(e.f.a), q = Math.sin(e.f.a); e.x = e.f.x + c * e.u - q * e.vv; e.y = e.f.y + q * e.u + c * e.vv; } }
      else if (e.t === 'a' || e.t === 'h') { e.go -= dt; if (e.go < 0) { e.mv = !e.mv; e.go = e.mv ? 1 + Math.random() * 2 : 3 + Math.random() * 7; e.an = Math.random() * TAU; if (e.mv) e.dir = Math.cos(e.an) > 0 ? 1 : -1; } if (e.mv) { const v = (e.t === 'h' ? 0.7 : 0.3) * dt, x = e.x + Math.cos(e.an) * v, y = e.y + Math.sin(e.an) * v, ok = e.pen ? Math.hypot(x - e.pen.x, y - e.pen.y) < e.pen.r - 0.75 : Math.hypot(x - e.hx, y - e.hy) < 1.1 && N.free[Math.round((y - N.P(0, 0)[1]) / 0.55) * N.GWx + Math.round((x - N.P(0, 0)[0]) / 0.55)]; if (ok) { e.x = x; e.y = y; } else e.go = 0; } }
      else if (e.t === 'b') { e.q += dt * e.v / e.L * (e.back ? -1 : 1); if (e.q > 1) { e.q = 1; e.back = true; } if (e.q < 0) { e.q = 0; e.back = false; } e.x = mix(e.a[0], e.b[0], e.q); e.y = mix(e.a[1], e.b[1], e.q) / CY; e.dir = (e.b[0] > e.a[0]) !== !!e.back ? 1 : -1; }
      else if (e.t === 'r') { const L = (e.road.length - 2) * 2; e.q += dt * e.v / L * (e.back ? -1 : 1); if (e.q > 1) e.q = 1, e.back = true; if (e.q < 0) e.q = 0, e.back = false; const u = 1 + e.q * (e.road.length - 2.001), i = Math.floor(u), a = e.road[i], b = e.road[i + 1] || a, x = mix(a[0], b[0], u - i), y = mix(a[1], b[1], u - i); if (Math.abs(x - e.x) > 1e-4) e.dir = x > e.x ? 1 : -1; e.x = x; e.y = y; e.fade = Math.min(1, e.q * 14); } }
    const wx = 0.5 * dt; for (const c of s.clouds) { c.x += wx * 2.4; c.y += wx * 0.5; if (c.x > s.SX * 1.5) c.x = -s.SX * 1.5; if (c.y > s.OY + s.SY * 1.3) c.y = s.OY - s.SY * 1.3; }
    for (const b of s.birds) { b.a += Math.sin(T * 0.3 + b.ph) * dt * 0.25; b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt * 0.7; const h = Math.hypot(b.x, b.y - s.OY); if (h > s.SX * 1.15) b.a = Math.atan2(s.OY - b.y, -b.x) + 0.5; }
    for (const f of s.fish) { f.x += f.v * f.dir * dt; if (Math.abs(f.x) > s.SX) f.dir *= -1; }
  }

  // ---------- dibujo ----------
  let GLOW = null, PUFF = null, CLOUD = null; const dot = (n, a) => { const c = mk(n, n), g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [o, k] of a) q.addColorStop(o, k); g.fillStyle = q; g.fillRect(0, 0, n, n); return c; };
  function draw() {
    if (!S) return; const s = S, D = Math.min(2, devicePixelRatio || 1);
    if (dirtySize) { cv.width = Math.round(el.clientWidth * D); cv.height = Math.round(el.clientHeight * D); dirtySize = false; bound(); }
    GLOW = GLOW || dot(64, [[0, 'rgba(255,206,110,0.95)'], [0.25, 'rgba(255,160,60,0.5)'], [1, 'rgba(255,110,20,0)']]); PUFF = PUFF || dot(48, [[0, 'rgba(236,230,222,0.85)'], [0.6, 'rgba(226,220,214,0.4)'], [1, 'rgba(220,216,212,0)']]); CLOUD = CLOUD || dot(128, [[0, 'rgba(24,20,44,0.5)'], [0.55, 'rgba(24,20,44,0.32)'], [1, 'rgba(24,20,44,0)']]);
    const z = cam.z * D, W = cv.width, H = cv.height, c = ctx, sx = x => (x - cam.x) * z + W / 2, sy = y => (y - cam.y) * z + H / 2, k = z / s.px;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingQuality = k < 0.8 ? 'medium' : 'low'; c.fillStyle = s.ash ? '#2a2426' : s.reef ? '#3e7a80' : '#4a4a30'; c.fillRect(0, 0, W, H);
    const ox = sx(-s.SX), oy = sy(s.OY - s.SY); c.drawImage(s.full, ox, oy, s.W * k, s.H * k);
    // resaltado del edificio bajo el cursor
    if (hover) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.28; c.drawImage(hover.c, ox + hover.X * k, oy + hover.Y * k, hover.w * k, hover.h * k); c.restore(); }
    // brillos del agua
    if (s.glints === undefined) { s.glints = []; if (!s.reef) for (let i = 0; i < 1400 && s.glints.length < 170; i++) { const x = (Math.random() * 2 - 1) * s.SX, y = s.OY + (Math.random() * 2 - 1) * s.SY; if (wetAt(s.r.site.x + x, s.r.site.y + y) || s.r.inPort(x, y / CY, -0.3)) s.glints.push([x, y, Math.random() * 9]); } }
    c.strokeStyle = 'rgba(244,252,250,0.75)'; c.lineWidth = Math.max(1, z * 0.07); c.lineCap = 'round'; for (const [x, y, ph] of s.glints) { const a = Math.sin(T * 1.1 + ph); if (a < 0.25) continue; c.globalAlpha = (a - 0.25) * 0.7; const X = sx(x + Math.sin(T * 0.3 + ph) * 0.3), Y = sy(y), w = z * 0.45 * a; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X, Y - w * 0.3, X + w, Y); c.stroke(); } c.globalAlpha = 1;
    for (const f of s.fish) { const X = sx(f.x), Y = sy(f.y + Math.sin(T + f.ph) * 0.3), q = z * 0.5; c.save(); c.translate(X, Y); c.scale(f.dir, 1); c.fillStyle = f.c; c.strokeStyle = 'rgba(30,40,50,0.6)'; c.lineWidth = Math.max(0.7, z * 0.04); c.beginPath(); c.moveTo(q, 0); c.quadraticCurveTo(0, -q * 0.6, -q * 0.7, 0); c.lineTo(-q * 1.15, -q * 0.35 + Math.sin(T * 9 + f.ph) * q * 0.1); c.lineTo(-q * 1.15, q * 0.35); c.lineTo(-q * 0.7, 0); c.quadraticCurveTo(0, q * 0.6, q, 0); c.fill(); c.stroke(); c.restore(); }
    // personajes, animales y banderas de atrás hacia adelante; lo que está delante los tapa
    const L = s.ents.concat(s.flags).sort((a, b) => a.y - b.y), shA = 0.34 * (1 - night * 0.6);
    for (const e of L) {
      const X = sx(e.x), Y = sy(e.y * CY); let bx, by, bw, bh;
      if (e.t) { const im = e.im || e.sh.c; if (e.im && !(im.complete && im.naturalWidth)) continue; const hh = e.im ? e.h : e.h * e.sh.h * (e.sh.H || 1), ww = e.im ? e.h * im.naturalWidth / im.naturalHeight : e.h * e.sh.w * (e.sh.H || 1); bw = ww * z; bh = hh * z; bx = X - bw / 2; by = Y - bh + (e.im ? 0.06 * bh : 3 / e.sh.ch * bh); if (bx > W || by > H || bx + bw < 0 || by + bh < 0) continue;
        c.fillStyle = `rgba(24,16,36,${shA})`; c.globalAlpha = e.fade ?? 1; c.beginPath(); const q = e.t === 'b' ? 0 : e.im ? bw * 0.34 : bw * 0.2; if (q) { c.ellipse(X + q * 0.9, Y - q * 0.08, q * 1.25, q * 0.36, 0, 0, 7); c.fill(); }
        c.save(); if (e.dir < 0) { c.translate(2 * X, 0); c.scale(-1, 1); }
        if (e.im) { const b = Math.abs(Math.sin(e.ph * 0.5)) * bh * 0.02; c.drawImage(im, bx, by - b, bw, bh); } else { const fr = Math.floor(((e.ph % TAU + TAU) % TAU) / TAU * 8) % 8; c.drawImage(im, fr * e.sh.cw, 0, e.sh.cw, e.sh.ch, bx, by, bw, bh); } c.restore(); c.globalAlpha = 1; }
      else { bw = 3.4 * z; bh = (e.h + 0.6) * z; bx = X - 0.4 * z; by = Y - bh; if (bx > W || by > H || bx + bw < 0 || by + bh < 0) continue; const top = Y - e.h * z, fw = 2.1 * z, fh = 1.15 * z; c.lineCap = 'round'; c.strokeStyle = 'rgba(40,26,16,0.95)'; c.lineWidth = 0.2 * z; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, top - 0.2 * z); c.stroke(); c.strokeStyle = '#9a7446'; c.lineWidth = 0.1 * z; c.stroke(); c.fillStyle = '#e8c25a'; c.beginPath(); c.arc(X, top - 0.25 * z, 0.14 * z, 0, 7); c.fill();
        const wv = u => Math.sin(T * 5 - u * 5 + e.ph) * 0.16 * u * z, n = 8; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(X + fw * i / n, top + wv(i / n)); c.lineTo(X + fw * 0.8, top + fh * 0.5 + wv(0.8)); for (let i = n; i >= 0; i--) c.lineTo(X + fw * i / n, top + fh + wv(i / n)); c.closePath(); c.fillStyle = `rgb(${s.own})`; c.fill(); c.save(); c.clip(); for (let i = 0; i < n; i++) { const q = Math.cos(T * 5 - i / n * 5 + e.ph); c.fillStyle = q > 0 ? `rgba(255,255,255,${q * 0.16})` : `rgba(0,0,0,${-q * 0.2})`; c.fillRect(X + fw * i / n, top - z, fw / n + 1, fh + 2 * z); } c.restore(); c.strokeStyle = 'rgba(40,26,16,0.9)'; c.lineWidth = Math.max(0.8, 0.06 * z); c.stroke(); }
      // tapar
      const X0 = (bx - ox) / k, X1 = (bx + bw - ox) / k, Y0 = (by - oy) / k, Y1 = (by + bh - oy) / k, seen = [];
      for (let q = Math.max(0, Math.floor(X0 / s.cell)); q <= Math.floor(X1 / s.cell); q++) for (const it of s.cols[q] || []) if (it.y > e.y && it.X < X1 && it.X + it.w > X0 && it.Y < Y1 && it.Y + it.h > Y0 && !seen.includes(it)) seen.push(it);
      if (seen.length) { seen.sort((a, b) => a.y - b.y); for (const it of seen) { const a = Math.max(0, Math.floor(X0 - it.X)), b = Math.max(0, Math.floor(Y0 - it.Y)), a1 = Math.min(it.w, Math.ceil(X1 - it.X)), b1 = Math.min(it.h, Math.ceil(Y1 - it.Y)); if (a1 > a && b1 > b) c.drawImage(it.c, a, b, a1 - a, b1 - b, ox + (it.X + a) * k, oy + (it.Y + b) * k, (a1 - a) * k, (b1 - b) * k); } }
    }
    // humo
    for (const m of s.smoke) for (let i = 0; i < 5; i++) { const t = ((T * 0.16 + m.ph + i / 5) % 1), q = (0.35 + t * 1.5) * m.big * z, x = sx(m.x + t * 1.5 + Math.sin(T * 0.7 + m.ph + t * 3) * 0.22), y = sy(m.y - t * 3.6 * m.big); c.globalAlpha = Math.sin(Math.min(1, t * 4) * Math.PI / 2) * (1 - t) * 0.95 * (1 - night * 0.6); c.drawImage(PUFF, x - q / 2, y - q / 2, q, q); } c.globalAlpha = 1;
    // sombras de nubes
    if (!s.reef) for (const o of s.clouds) { c.globalAlpha = 0.5 * (1 - night); const q = o.r * z; c.drawImage(CLOUD, sx(o.x) - q, sy(o.y) - q * 0.5, q * 2, q); c.drawImage(CLOUD, sx(o.x + o.r * 0.7) - q * 0.7, sy(o.y + 2) - q * 0.4, q * 1.4, q * 0.8); } c.globalAlpha = 1;
    // luz: tarde dorada desde la izquierda, o noche con ventanas y antorchas
    if (night < 1) { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, `rgba(255,214,140,${0.26 * (1 - night)})`); gr.addColorStop(0.5, 'rgba(255,214,140,0)'); gr.addColorStop(1, `rgba(40,34,84,${0.26 * (1 - night)})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    if (night > 0.01) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${[98, 112, 176].map(v => Math.round(mix(255, v, night)))})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; for (const l of s.lights) { const q = l.r * z * (l.fire ? 1 + Math.sin(T * 11 + l.ph) * 0.08 + Math.sin(T * 17 + l.ph * 2) * 0.06 : 1), x = sx(l.x), y = sy(l.y); if (x < -q || y < -q || x > W + q || y > H + q) continue; c.globalAlpha = night * (l.fire ? 0.9 : 0.8); c.drawImage(GLOW, x - q, y - q, q * 2, q * 2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    for (const b of s.birds) { c.strokeStyle = b.dark ? '#120c10' : 'rgba(40,34,40,0.85)'; c.lineWidth = Math.max(1, 0.09 * z); for (let i = 0; i < b.n; i++) { const r = (i + 1) >> 1, sd = i % 2 ? 1 : -1, x = sx(b.x - Math.cos(b.a) * r * 1.2 - Math.sin(b.a) * r * sd), y = sy(b.y - Math.sin(b.a) * r * 0.9 + Math.cos(b.a) * r * sd * 0.7), f = Math.sin(T * 9 + i + b.ph) * 0.22 * z, w = 0.42 * z; c.beginPath(); c.moveTo(x - w, y - f); c.quadraticCurveTo(x - w * 0.3, y - f * 0.4 - 0.05 * z, x, y); c.quadraticCurveTo(x + w * 0.3, y - f * 0.4 - 0.05 * z, x + w, y - f); c.stroke(); } }
    if (s.flakes.length) { c.fillStyle = s.ash ? 'rgba(255,140,70,0.75)' : 'rgba(255,255,255,0.85)'; for (const [a, b, v, ph] of s.flakes) { const x = ((a * W + Math.sin(T * 0.8 + ph) * 26 * D + T * 9 * D) % W), y = s.ash ? H - ((b * H + T * 26 * v * D) % H) : (b * H + T * 34 * v * D) % H; c.beginPath(); c.arc(x, y, (s.ash ? 1 : 1.5) * v * D, 0, 7); c.fill(); } }
    { const q = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.56); q.addColorStop(0, 'rgba(18,10,6,0)'); q.addColorStop(1, 'rgba(18,10,6,0.5)'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
  }
  function frame(t) { // t en ms; las pruebas lo llaman a mano
    const dt = clamp((t - last) / 1000 || 0, 0, 0.05); last = t; T += dt; night += clamp(nightTo - night, -dt * 1.2, dt * 1.2);
    if (intro > 0) { intro = Math.max(0, intro - dt / 1.6); const e = 1 - Math.pow(intro, 3); cam.z = mix(fit() * 0.86, fit() * 1.12, e); bound(); }
    if (!S) return; if ((checkT += dt) > 1) { checkT = 0; refresh(); } if (!S) return; if ((OB.t += dt) > 0.5) { OB.t = 0; taller(); } ubicar();
    if (S.m3) { if (CIUDAD3.perdido) { CIUDAD3.perdido = false; const id = pid; close(); return open(id); } CIUDAD3.paso(S, dt, T); draw3(); return; }
    step(S, dt); draw();
  }
  function loop(t) { if (!api.on) return; raf = requestAnimationFrame(loop); if (t - last < 15 && last) return;
    if (S && S.m3 && last) { const d = t - last; len3 = d > 400 ? len3 : len3 * 0.94 + d * 0.06; if (len3 > 42 && esc3 > 0.55) { esc3 *= 0.8; len3 = 20; } } frame(t); }

  // ---------- cámara ----------
  const fit = () => Math.max(Math.min(el.clientWidth / (S.R * 2.5), el.clientHeight / (S.R * 1.95)) / (S.aire || 1), zmin()), zmin = () => Math.max(el.clientWidth / (2 * S.SX), el.clientHeight / (2 * S.SY)), zmax = () => Math.max(S.px * (S.m3 ? 1.9 : 1.5), fit() * 1.6);
  function bound() { if (!S) return; cam.z = clamp(cam.z, zmin(), zmax()); const w = el.clientWidth / 2 / cam.z, h = el.clientHeight / 2 / cam.z; cam.x = clamp(cam.x, -S.SX + w, S.SX - w); cam.y = clamp(cam.y, S.OY - S.SY + h, S.OY + S.SY - h); }
  function zoomAt(f, mx, my) { intro = 0; const w = el.clientWidth / 2, h = el.clientHeight / 2, wx = cam.x + (mx - w) / cam.z, wy = cam.y + (my - h) / cam.z; cam.z = clamp(cam.z * f, zmin(), zmax()); cam.x = wx - (mx - w) / cam.z; cam.y = wy - (my - h) / cam.z; bound(); }

  // ---------- nombres al pasar el dedo o el mouse ----------
  const BK = { cuartel: 'cuartel', fortin: 'supercuartel', establo: 'establo', espias: 'espias', mercado: 'mercado', gremio: 'mercado', almacen: 'almacen', taller: 'prod', granero: 'prod', molino: 'prod', granja: 'prod', quinta: 'prod', torre: 'atalaya', academia: 'biblio', templo: 'santua', capilla: 'hospital', puerto: 'puerto' };
  const HN = { plaza: 'Plaza', posada: 'Posada', capilla: 'Capilla', comercio: 'Tienda', mansion: 'Mansión', casagremio: 'Casa de gremio', albergue: 'Albergue', casataller: 'Casa taller', huerto: 'Huerto', granja: 'Granja', quinta: 'Casa de campo', ribera: 'Casa de la ribera', choza: 'Choza', choza2: 'Choza' };
  function nameOf(m, p) { if (m.k === 'centro') return p.capital ? _t('Palacio de ') + p.name : _t('Centro de ') + p.name; const b = llave(m); if (b && b !== 'puerto' && p.b[b]) return BLD[b].n + (BLD[b].max > 1 ? ` · ${_t('nivel')} ${p.b[b]}` : ''); if (m.k === 'astillero') return `${BLD.puerto.n} · ${_t('nivel')} ${p.b.puerto}`; return _t(HN[m.k] || 'Casa'); }
  function pickAt(mx, my) { if (!S) return null; if (S.m3) return CIUDAD3.tocar(S, cam.x + (mx - el.clientWidth / 2) / cam.z, cam.y + (my - el.clientHeight / 2) / cam.z); const k = cam.z / S.px, X = (mx - el.clientWidth / 2) / k + (cam.x + S.SX) * S.px, Y = (my - el.clientHeight / 2) / k + (cam.y - S.OY + S.SY) * S.px; for (let i = S.items.length - 1; i >= 0; i--) { const it = S.items[i]; if (!it.m || it.m.k === 'arbol' || X < it.X || Y < it.Y || X >= it.X + it.w || Y >= it.Y + it.h) continue; it.hit = it.hit || it.c.getContext('2d').getImageData(0, 0, it.w, it.h).data; if (it.hit[((Y - it.Y | 0) * it.w + (X - it.X | 0)) * 4 + 3] > 120) return it; } return null; }
  function tip(mx, my) { const it = pickAt(mx, my), t = el.querySelector('.cvtip'); hover = it; if (!it) { t.hidden = true; return; } t.textContent = nameOf(it.m, S.p); t.hidden = false; const w = t.offsetWidth; t.style.left = clamp(mx - w / 2, 8, el.clientWidth - w - 8) + 'px'; t.style.top = Math.max(60, my - 46) + 'px'; }

  // ---------- obras desde la vista cercana (Emiliano 2026-12-28: «que se maneje de ambos lados, seleccionando la ciudad por fuera o con la vista cercana») ----------
  // Es el mismo taller del panel de la provincia (cityWork) y las mismas órdenes (cmd): acá solo se muestra de otra forma.
  // Cada edificio tiene su cartel con el nivel; la barra de abajo tiene todas las obras, también las que todavía no existen.
  const OB = { ver: true, barra: true, car: new Map(), ficha: null, t: 0, press: false, html: {}, nuevo: {}, lv: null };
  const mia = () => { const p = state && P(pid); return p && playing && p.owner === state.player && isCity(p) ? p : null; };
  const almacenes = () => S.alm === undefined ? S.alm = (S.items.find(i => i.m && i.m.k === 'almacen') || S.items.find(i => i.m && i.m.k === 'granero') || {}).m || null : S.alm; // sin dibujo propio, los almacenes son el primer granero de la ciudad
  const llave = m => S.p.b.almacen && m === almacenes() ? 'almacen' : m.k === 'centro' ? '' : m.k === 'astillero' ? 'puerto' : BK[m.k] || '';
  const sube = p => k => { const c = buildCost(p, k); return !!c && !queuedBuild(p, k) && afford(state.factions[state.player].res, c); };
  function lugar(it) { // punto de la ciudad (unidades de la cámara) donde se apoya el cartel: arriba del techo
    if (S.m3) { const H = Math.SQRT1_2, a = (it.x + it.y) * H, b = (it.y - it.x) * H; return [a / S.K, -(b * CIUDAD3.SE + it.z * CIUDAD3.CE) / S.K]; }
    return [(it.X + it.w / 2) / S.px - S.SX, it.Y / S.px - S.SY + S.OY];
  }
  function puestos(p) { // un cartel por obra: el edificio más cercano al centro de los que la muestran, y la puerta para las murallas
    const o = new Map(); for (const it of S.items) { const k = it.m && llave(it.m); if (!k || !(p.b[k] > 0 || (p.dmg && p.dmg[k]))) continue; const [x, y] = lugar(it), d = Math.hypot(x, y), v = o.get(k); if (!v || d < v.d) o.set(k, { x, y, d, it }); }
    if (p.b.muro > 0 && !S.reef) { const g = S.r.gatePts.reduce((a, b) => b[1] > a[1] ? b : a, S.r.gatePts[0] || [0, S.R]); o.set('muro', { x: g[0], y: S.m3 ? g[1] * CIUDAD3.SE - 3.4 : g[1] * CY - 3.4, it: null }); }
    return o;
  }
  const poner = (q, h, n) => { if (OB.html[n] === h) return; OB.html[n] = h; const w = q.querySelector('.wts'), x = w ? w.scrollLeft : 0, y = q.scrollTop; q.innerHTML = h; const z = q.querySelector('.wts'); if (z) z.scrollLeft = x; q.scrollTop = y; };
  function carteles(p) { // qué dice cada uno
    const caja = el.querySelector('.cvk'), L = p && OB.ver ? OB.puestos || (OB.puestos = puestos(p)) : new Map(), si = p && sube(p);
    for (const [k, e] of OB.car) if (!L.has(k)) { e.remove(); OB.car.delete(k); }
    for (const [k, o] of L) { let e = OB.car.get(k); if (!e) { e = document.createElement('button'); e.className = 'cvq'; e.dataset.q = k; e.onpointerenter = v => { if (v.pointerType === 'mouse') { hover = o.it; el.querySelector('.cvtip').hidden = true; } }; e.onpointerleave = () => { hover = null; }; caja.appendChild(e); OB.car.set(k, e); }
      const q = p.queue.find(q => q.kind === 'build' && q.k === k), i = q ? p.queue.indexOf(q) : -1, dm = p.dmg && p.dmg[k], n = BLD[k].max > 1 ? p.b[k] || dm || '' : '', up = !q && si(k);
      const h = `<b>${q ? ico('hammer') : n || '★'}</b><span>${esc(BSH[k] || BLD[k].n)}</span>${q ? `<i>${i ? _t('en espera') : fmtH(q.left)}</i>` : up ? '<u>▲</u>' : ''}`; if (e.h !== h) { e.h = h; e.innerHTML = h; e.w0 = 0; }
      e.className = 'cvq' + (q ? ' obra' : '') + (up ? ' up' : '') + (dm ? ' dmg' : '') + (OB.ficha === k ? ' on' : '') + (OB.nuevo[k] > T ? ' nuevo' : '') + (e.corto ? ' corto' : ''); e.setAttribute('aria-label', `${BLD[k].n}${n ? `, ${_t('nivel')} ${n}` : ''}`); }
  }
  function ubicar() { // cada cuadro: siguen a su edificio; si dos se pisan, primero pierde el nombre y después se corre uno
    if (!OB.car.size || !OB.puestos) return; const W = el.clientWidth, H = el.clientHeight, L = [], chico = cam.z < fit() * (W < 700 ? 1.5 : 0.9);
    for (const [k, e] of OB.car) { const o = OB.puestos.get(k); if (!o) continue; if (!e.w0) { e.classList.remove('corto'); e.w0 = e.offsetWidth; e.classList.add('corto'); e.w1 = e.offsetWidth; e.classList.remove('corto'); e.corto = false; } L.push({ e, x: (o.x - cam.x) * cam.z + W / 2, y: (o.y - cam.y) * cam.z + H / 2 - 16 }); }
    L.sort((a, b) => a.y - b.y); const ya = [], choca = (x, y, w) => ya.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 + 3 && Math.abs(r[1] - y) < 29);
    for (const q of L) { const fuera = q.x < -20 || q.y < -20 || q.x > W + 20 || q.y > H + 20; let corto = chico && !/obra|on/.test(q.e.className), w = corto ? q.e.w1 : q.e.w0; if (!fuera) { if (!corto && choca(q.x, q.y, w)) { corto = true; w = q.e.w1; } for (let i = 0; i < 4 && choca(q.x, q.y, w); i++) q.y += 15; ya.push([q.x, q.y, w]); }
      if (q.e.corto !== corto) { q.e.corto = corto; q.e.classList.toggle('corto', corto); } q.e.style.visibility = fuera ? 'hidden' : ''; q.e.style.transform = `translate(${Math.round(q.x - w / 2)}px,${Math.round(q.y - 13)}px)`; }
  }
  function ficha(k) { OB.ficha = k && mia() ? k : null; taller(true); if (k && el.clientWidth < 700) { OB.barra = false; taller(true); } }
  function taller(ya) { // carteles, recursos, barra y ficha; se llama cada medio segundo y después de cada orden
    if (!el || !(api.on || MAPA.on)) return; const p = S && mia(), w = el.querySelector('.cvw'), f = el.querySelector('.cvf'), r = el.querySelector('.cvr'), b = el.querySelector('[data-c=o]'); el.classList.toggle('mia', !!p); b.hidden = r.hidden = !p;
    if (!p) { w.hidden = f.hidden = true; OB.ficha = null; carteles(null); return; } if (OB.press && !ya) return;
    const lv = JSON.stringify(p.b); if (OB.lv && OB.lv !== lv) { const v = JSON.parse(OB.lv); for (const k in p.b) if ((p.b[k] || 0) > (v[k] || 0) && BLD[k]) { OB.nuevo[k] = T + 12; toastea(p, k); } } OB.lv = lv;
    const R = state.factions[state.player].res; poner(r, RES.map(k => `<span title="${RES_N[k]}">${ico(k)}${Math.floor(R[k])}</span>`).join(''), 'r');
    b.classList.toggle('on', OB.barra); b.setAttribute('aria-pressed', OB.barra); w.hidden = !OB.barra; if (OB.barra) { const q = cityWork(p); poner(w, `${p.queue.length ? q.queue : ''}${q.html}`, 'w'); }
    if (S && !OB.alto === OB.barra) { const h = OB.barra ? w.offsetHeight : 0; cam.y += (h - OB.alto) / 2 / cam.z; OB.alto = h; bound(); } // la ciudad se corre para que la barra no la tape
    f.hidden = !OB.ficha; if (OB.ficha) { const k = OB.ficha, q = p.queue.findIndex(q => q.kind === 'build' && q.k === k), c = buildCost(p, k), ok = sube(p)(k), n = bLvl(p, k), dm = p.dmg && p.dmg[k];
      poner(f, `<button class="cvfx" data-act="cerrar" aria-label="${_t('Cerrar')}">✕</button><div class="htip">${bldTipHtml(p, k)}</div>${q >= 0 ? `<button class="gbtn" data-act="unq" data-i="${q}">${_t('Cancelar (vuelve la mitad)')}</button>` : c ? `<button class="gbtn gold" data-act="build" data-k="${k}"${ok ? '' : ' disabled'}>${dm ? _t('Reparar') : n && BLD[k].max > 1 ? `${_t('Mejorar a nivel ')}${n + 1}` : _t('Construir')}</button>` : ''}`, 'f'); }
    carteles(p);
  }
  function toastea(p, k) { const t = el.querySelector('.cvn'); t.textContent = `${BLD[k].n}${BLD[k].max > 1 ? ` · ${_t('nivel')} ${p.b[k]}` : ''}: ${_t('obra terminada')}`; t.hidden = false; clearTimeout(OB.tn); OB.tn = setTimeout(() => { t.hidden = true; }, 5000); }
  function orden(b) { // las mismas órdenes del panel
    const p = mia(), act = b.dataset.act; if (act === 'cerrar') return ficha(null); if (!p) return;
    if (act === 'ctab') cityTab = b.dataset.t; else if (act === 'rqty') recQty = b.dataset.n === 'max' ? 'max' : +b.dataset.n;
    else { let r = false; if (act === 'build') r = cmd({ k: 'build', p: p.id, b: b.dataset.k }); if (act === 'rec') r = cmd({ k: 'rec', p: p.id, t: b.dataset.t, n: +b.dataset.n }); if (act === 'unq') r = cmd({ k: 'unq', p: p.id, i: +b.dataset.i }); if (act === 'conq') { r = cmd({ k: 'conq', p: p.id, m: b.dataset.m }); tintDirty = true; }
      SND.play(act === 'rec' ? 'recruit' : act === 'build' ? 'build' : 'click'); void r; renderPanel(); renderBar(); }
    taller(true);
  }

  // ---------- pantalla ----------
  const keyOf = p => [WSEED, p.id, p.owner, JSON.stringify(bVer(p)), p.dmg ? Object.keys(p.dmg).join() : '', Math.round(cityLevel(p) * 2), p.breach ? 1 : 0, desgasteVisual(p), p.capital ? 1 : 0].join('|');
  function ui() {
    if (el) return; el = document.createElement('div'); el.id = 'cview'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<style>#cview{position:fixed;inset:0;z-index:150;background:#1a130c;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#cview[hidden]{display:none}#cview canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}#cview .cv3[hidden]{display:none}#cview.drag canvas{cursor:grabbing}
#cview .cvh{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));max-width:calc(100% - 140px);padding:9px 18px 10px;background:linear-gradient(rgba(38,29,20,.93),rgba(22,16,11,.93));border:1px solid var(--gold-dim);border-radius:6px;color:var(--parch);box-shadow:0 3px 14px rgba(0,0,0,.45);pointer-events:none}#cview .cvh h2{margin:0;font-size:clamp(20px,3vw,27px);line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cview .cvh p{margin:3px 0 0;font-size:14px;opacity:.85}
#cview .cvb{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));display:flex;gap:8px}#cview .cvb button{width:46px;height:46px;border-radius:50%;border:1px solid var(--gold-dim);background:linear-gradient(#3d3226,#1f1913);color:var(--parch);font-size:21px;line-height:1;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.45)}#cview .cvb button:hover,#cview .cvb button:focus-visible{border-color:#e8c06a;color:#ffe7ae}
#cview .cvtip{position:absolute;padding:6px 12px;background:rgba(20,14,9,.94);border:1px solid var(--gold-dim);border-radius:5px;color:var(--parch);font-size:15px;white-space:nowrap;pointer-events:none}#cview .cvtip[hidden]{display:none}#cview .cvl{position:absolute;inset:0;display:grid;place-items:center;background:#1a130c;color:var(--parch);font-size:18px;transition:opacity .6s;pointer-events:none}#cview .cvl.out{opacity:0}
#cview .cvk{position:absolute;inset:0;pointer-events:none;overflow:hidden}#cview .cvq{position:absolute;left:0;top:0;display:flex;align-items:center;height:26px;padding:0;border:0;border-radius:4px;background:rgba(24,17,11,.88);color:var(--parch);font-family:inherit;font-size:13px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;pointer-events:auto;box-shadow:0 2px 7px rgba(0,0,0,.45);will-change:transform}#cview .cvq::after{content:'';position:absolute;inset:-7px}
#cview .cvq b{display:grid;place-items:center;min-width:24px;height:26px;padding:0 4px;box-sizing:border-box;border-radius:4px 0 0 4px;background:#efe2c2;color:#24190b;font-size:14px}#cview .cvq span{padding:0 9px 0 8px}#cview .cvq i{padding-right:9px;font-style:normal;color:#f6cf7a}#cview .cvq u{padding-right:8px;text-decoration:none;color:#9bd66f;font-size:11px}#cview .cvq.corto span{display:none}#cview .cvq.corto u{padding:0 6px}#cview .cvq.corto i{padding-left:7px}#cview .cvq.corto b:last-child{border-radius:4px}
#cview .cvq.obra b{background:#e2a93c}#cview .cvq .ic{width:15px;height:15px}#cview .cvq.dmg b{background:#d0663f;color:#fff}#cview .cvq:hover,#cview .cvq:focus-visible,#cview .cvq.on{outline:2px solid #ffe7ae;z-index:3}#cview .cvq.nuevo{animation:cvnuevo 1s ease-in-out infinite alternate}@keyframes cvnuevo{to{box-shadow:0 0 0 3px #f1c75b,0 0 20px #f1c75b}}
#cview .cvr{display:flex;flex-wrap:wrap;gap:3px 13px;margin-top:7px;font-size:14px;font-weight:600}#cview .cvr[hidden]{display:none}#cview .cvr span{display:inline-flex;align-items:center;gap:4px}#cview .cvr .ic{width:17px;height:17px}#cview .cvb [data-c=o] .ic{width:22px;height:22px}#cview .cvb [data-c=o].on{border-color:#e8c06a;color:#ffe7ae;background:linear-gradient(#6a5030,#3a2a18)}#cview .cvb [hidden]{display:none}
#cview .cvw{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(1120px,calc(100% - 24px));max-height:46%;overflow:auto;box-sizing:border-box;padding:10px 14px;background:rgba(24,17,11,.94);border:1px solid var(--gold-dim);border-radius:8px;color:var(--parch);box-shadow:0 6px 24px rgba(0,0,0,.55);touch-action:pan-y}#cview .cvw[hidden],#cview .cvf[hidden],#cview .cvn[hidden]{display:none}#cview .cvw .cwq{margin-bottom:8px}#cview .cvw .cwork .cwtabs{display:flex}#cview .cvw .trow.off,#cview .cvw .tlb{display:none}@media (min-width:761px){#cview .cvw>.cwq{position:absolute;right:14px;top:6px;max-width:calc(100% - 420px);margin:0}}
#cview .cvf{position:absolute;right:max(14px,env(safe-area-inset-right));top:calc(max(12px,env(safe-area-inset-top)) + 58px);width:320px;max-width:calc(100% - 28px);max-height:calc(100% - 90px);overflow:auto;box-sizing:border-box;padding:13px 14px;background:rgba(24,17,11,.96);border:1px solid var(--gold-dim);border-radius:8px;color:var(--parch);font-size:14px;line-height:1.4;box-shadow:0 6px 24px rgba(0,0,0,.55);touch-action:pan-y}#cview .cvf>.gbtn{width:100%;height:42px;margin-top:12px;font-size:16px}#cview .cvfx{position:absolute;right:6px;top:6px;width:34px;height:34px;border:0;background:none;color:var(--parch);font-size:17px;cursor:pointer}#cview .cvf .ht-h{padding-right:30px}#cview .cvf .ic{width:15px;height:15px;vertical-align:-2px}
#cview .cvn{position:absolute;left:50%;top:max(16px,env(safe-area-inset-top));transform:translateX(-50%);padding:9px 18px;background:rgba(24,17,11,.95);border:1px solid #e8c06a;border-radius:6px;color:#ffe7ae;font-size:16px;font-weight:600;white-space:nowrap;pointer-events:none}
@media (max-width:760px){#cview .cvh{max-width:calc(100% - 200px);padding:7px 11px 8px}#cview .cvh p{display:none}#cview .cvr{gap:3px 9px;font-size:13px}#cview .cvw{max-height:44%;padding:8px 9px}#cview .cvf{top:auto;bottom:max(12px,env(safe-area-inset-bottom));right:12px;width:calc(100% - 24px);max-height:56%}#cview .cvn{top:120px;font-size:14px}}
@media (max-height:520px){#cview .cvw{max-height:52%}#cview .cvh p{display:none}}</style>
<canvas></canvas><div class="cvk"></div><div class="cvh"><h2></h2><p></p><div class="cvr" hidden></div></div><div class="cvb"><button data-c="o" hidden>${ico('hammer')}</button><button data-c="n"></button><button data-c="x">✕</button></div><div class="cvtip" hidden></div><div class="cvw" hidden></div><div class="cvf" hidden></div><div class="cvn" role="status" hidden></div><div class="cvl"></div>`;
    document.body.appendChild(el); cv = el.querySelector('canvas'); ctx = cv.getContext('2d');
    el.addEventListener('click', e => { const o = e.target.closest('.cvw [data-act],.cvf [data-act]'); if (o) { if (!o.disabled) orden(o); return; } const c = e.target.closest('.cvq'); if (c) { SND.play('select'); ficha(OB.ficha === c.dataset.q ? null : c.dataset.q); return; }
      const b = e.target.closest('[data-c]'); if (!b) return; if (window.SND) try { SND.play('click'); } catch (_) { } if (b.dataset.c === 'x') close(); else if (b.dataset.c === 'o') { OB.barra = !OB.barra; if (OB.barra && el.clientWidth < 700) OB.ficha = null; taller(true); } else { nightTo = nightTo ? 0 : 1; label(); } });
    for (const q of ['.cvw', '.cvf']) el.querySelector(q).addEventListener('pointerdown', () => { OB.press = true; }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { OB.press = false; }, 0)); // no se redibuja bajo el dedo
    addEventListener('resize', () => { dirtySize = true; for (const e of OB.car.values()) e.w0 = 0; });
    document.addEventListener('keydown', e => { if (!api.on) return; if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); if (OB.ficha) ficha(null); else close(); } else if (/^(Arrow|[+-]$)/.test(e.key)) { e.stopPropagation(); e.preventDefault(); intro = 0; const d = 60 / cam.z; if (e.key === '+') zoomAt(1.2, el.clientWidth / 2, el.clientHeight / 2); else if (e.key === '-') zoomAt(1 / 1.2, el.clientWidth / 2, el.clientHeight / 2); else { cam.x += (e.key === 'ArrowRight') * d - (e.key === 'ArrowLeft') * d; cam.y += (e.key === 'ArrowDown') * d - (e.key === 'ArrowUp') * d; bound(); } } }, true);
    const pt = new Map(); let moved = 0;
    cv.addEventListener('pointerdown', e => { if (!S) return; cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) moved = 0; intro = 0; });
    cv.addEventListener('pointermove', e => { if (!S) return; const o = pt.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') tip(e.clientX, e.clientY); return; } const n = [e.clientX, e.clientY];
      if (pt.size === 1) { const dx = n[0] - o[0], dy = n[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { el.classList.add('drag'); hover = null; el.querySelector('.cvtip').hidden = true; cam.x -= dx / cam.z; cam.y -= dy / cam.z; bound(); } }
      else { moved = 99; const q = [...pt].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(n[0] - q[0], n[1] - q[1]), mx = (n[0] + q[0]) / 2, my = (n[1] + q[1]) / 2; cam.x -= (mx - (o[0] + q[0]) / 2) / cam.z; cam.y -= (my - (o[1] + q[1]) / 2) / cam.z; zoomAt(d1 / (d0 || 1), mx, my); }
      pt.set(e.pointerId, n); });
    const up = e => { if (pt.delete(e.pointerId) && !pt.size) { el.classList.remove('drag'); if (moved <= 6 && e.type === 'pointerup') { const it = pickAt(e.clientX, e.clientY), k = it && llave(it.m), p = k && mia(); if (p && (p.b[k] > 0 || (p.dmg && p.dmg[k]))) { SND.play('select'); el.querySelector('.cvtip').hidden = true; ficha(k); } else { if (OB.ficha) ficha(null); tip(e.clientX, e.clientY); } } } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (e.target.closest('.cvw,.cvf')) return; e.preventDefault(); if (S) { zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), e.clientX, e.clientY); hover = null; el.querySelector('.cvtip').hidden = true; } }, { passive: false });
  }
  function label() { const b = el.querySelector('[data-c=n]'), t = nightTo ? _t('Ver de día') : _t('Ver de noche'); b.textContent = nightTo ? '☀' : '☾'; b.title = t; b.setAttribute('aria-label', t); const x = el.querySelector('[data-c=x]'); x.title = _t('Volver al mapa'); x.setAttribute('aria-label', x.title); const o = el.querySelector('[data-c=o]'); o.title = _t('Construir y reclutar'); o.setAttribute('aria-label', o.title); }
  function head(p) { el.querySelector('.cvh h2').textContent = p.name; el.querySelector('.cvh p').textContent = `${p.owner === 'neutral' ? _t('Neutral') : F[p.owner].name}${known(p.id) && p.pop != null ? ` · ${p.pop.toFixed(1)} ${_t('mil habitantes')}` : ''}`; }
  async function open(id) {
    enMapa(null); const p = P(id); if (!p || !isCity(p)) return; ui(); const tk = ++token; pid = id; S = null; hover = null; el.hidden = false; api.on = true; nightTo = night = 0; cam.x = 0; cam.y = 0; label(); head(p); Object.assign(OB, { ficha: null, puestos: null, nuevo: {}, lv: null, html: {}, barra: innerWidth >= 700 && innerHeight >= 520 }); taller(true);
    const l = el.querySelector('.cvl'); l.textContent = _t('Abriendo las puertas de la ciudad…'); l.classList.remove('out'); el.querySelector('.cvtip').hidden = true; el.querySelector('[data-c=x]').focus({ preventScroll: true });
    let s = null; try { s = await build(p, tk); } catch (e) { console.error(e); } if (tk !== token) return; if (!s) return close();
    S = s; cam.y = -s.R * 0.12; intro = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; dirtySize = true; cam.z = fit() * 1.12; bound(); last = 0; if (cv3) cv3.hidden = !s.m3; l.classList.add('out'); OB.alto = 0; taller(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  // ---------- la ciudad vista en el propio mapa (mundo.js): mismos carteles, nombres y fichas, sin pantalla aparte ----------
  const MAPA = { on: false, el: null, vieja: null, t: 0 };
  function panel() { const v = innerWidth < 760 ? -1 : pid; if (selProv !== v || selArmy !== -1) { selProv = v; selArmy = -1; tintDirty = true; renderPanel(); } } // en el celular la ficha y el panel no entran juntos
  function capa() { ui(); const q = MAPA.el = document.createElement('div'); q.id = 'mcity'; q.hidden = true;
    q.innerHTML = '<div class="cvk"></div><div class="cvtip" hidden></div><div class="cvf" hidden></div><div class="cvn" role="status" hidden></div><div class="cvw" hidden></div><div class="cvr" hidden></div><button data-c="o" hidden></button>'; const m = document.getElementById('map'); m.after(q);
    const st = el.querySelector('style'); st.textContent = st.textContent.replace(/#cview (?=\.cv[qkfnt])/g, ':is(#cview,#mcity) ') + '#mcity{position:absolute;inset:0;pointer-events:none;overflow:hidden}#mcity[hidden]{display:none}#mcity .cvf{pointer-events:auto;right:84px;top:150px;max-height:calc(100% - 470px);min-height:200px}#mcity .cvn{top:96px}@media (max-width:760px){#mcity .cvf{right:64px;left:12px;width:auto;top:172px;bottom:auto;min-height:0;max-height:60%}#mcity .cvn{top:170px}}';
    q.addEventListener('click', e => { const o = e.target.closest('.cvf [data-act]'); if (o) { if (!o.disabled) orden(o); return; } const c = e.target.closest('.cvq'); if (c) { SND.play('select'); panel(); ficha(OB.ficha === c.dataset.q ? null : c.dataset.q); } });
    q.addEventListener('wheel', e => { if (e.target.closest('.cvf')) return; e.preventDefault(); const r = m.getBoundingClientRect(); globalThis.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0016)); }, { passive: false }); q.querySelector('.cvf').addEventListener('pointerdown', () => { OB.press = true; }); }
  function enMapa(s, x, y, z) { // cada cuadro: la ciudad que se está mirando y la cámara del mapa medida desde su centro
    if (api.on) return; if (!s) { if (MAPA.on) { MAPA.on = false; OB.ficha = null; for (const e of OB.car.values()) e.remove(); OB.car.clear(); MAPA.el.hidden = true; el = MAPA.vieja; S = null; hover = null; } return; }
    if (!MAPA.on) { if (!MAPA.el) capa(); MAPA.on = true; MAPA.vieja = el; el = MAPA.el; el.hidden = false; S = null; }
    if (S !== s) { const otra = pid !== s.pid || !S; S = s; pid = s.pid; hover = null; OB.puestos = null; if (otra) { for (const e of OB.car.values()) e.remove(); OB.car.clear(); Object.assign(OB, { ficha: null, nuevo: {}, lv: null, html: {}, barra: false, alto: 0 }); } MAPA.t = 0; }
    cam.x = x; cam.y = y; cam.z = z; const t = performance.now(); if (t - MAPA.t > 500) { T += Math.min(1, (t - MAPA.t) / 1000); MAPA.t = t; taller(); } ubicar();
  }
  function enMapaToca(mx, my) { // un toque en el mapa: abre la ficha del edificio, o dice qué casa es
    if (!MAPA.on || !S) return false; const it = pickAt(mx, my), k = it && it.m && llave(it.m), p = k && mia(), q = el.querySelector('.cvtip');
    if (p && (p.b[k] > 0 || (p.dmg && p.dmg[k]))) { q.hidden = true; panel(); ficha(k); return true; } if (OB.ficha) ficha(null); tip(mx, my); clearTimeout(MAPA.tq); MAPA.tq = setTimeout(() => { q.hidden = true; }, 2200); return false;
  }
  function enMapaSobre(mx, my) { if (!MAPA.on || !S) return false; tip(mx, my); clearTimeout(MAPA.tq); return !!hover; }
  const enMapaFuera = () => { if (MAPA.on) { hover = null; el.querySelector('.cvtip').hidden = true; } };
  let busy = false;
  async function refresh() { // si se termina una obra o cambia de dueño, la ciudad se rehace sin cerrar la vista
    const p = state && P(pid); if (!p || !playing || !isCity(p)) return close(); head(p); if (busy || !S || keyOf(p) === S.key) return; busy = true; const tk = token; try { const s = await build(p, tk); if (s && tk === token) { const v = S; S = s; hover = null; OB.puestos = null; if (v && v.m3) CIUDAD3.soltar(v); if (cv3) cv3.hidden = !s.m3; dirtySize = true; bound(); taller(true); } } catch (e) { console.error(e); } busy = false;
  }
  function close() { token++; api.on = false; cancelAnimationFrame(raf); if (S && S.m3) { CIUDAD3.soltar(S); if (cv3) cv3.width = cv3.height = 1; } S = null; hover = null; busy = false; OB.ficha = null; htHide(); for (const e of OB.car.values()) e.remove(); OB.car.clear(); if (el) { el.hidden = true; cv.width = cv.height = 1; } needFrame = true; }
  Object.assign(api, { motor3, adelanta, enMapa, enMapaToca, enMapaSobre, enMapaFuera, escena, plano, campo, clave: p => keyOf(p), hay: p => !!ES3[ESTILO(p)] }); return api;
})();
