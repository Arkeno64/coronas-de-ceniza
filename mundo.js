// Mapa y ciudades fusionados: al acercar el mapa, la ciudad viva de ciudad3.js toma el lugar de la pintada,
// con la misma cámara y el mismo sitio. Lo llaman render(), drawBase() y zoomAt() de index.html.
window.MUNDO = (() => {
  const ENTRA = 2, LLENA = 2.8, CERCA = 88, MAX = innerWidth < 700 ? 1 : 3; // zoom en que aparece y en que ya se ve entera; zoom más cercano; ciudades en memoria
  const E = new Map(); let pide = null, falla = false, T = 0, antes = 0, esc = 1, len = 0, visto = [];
  const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const activo = () => !falla && EMUNDO && playing && !polView() && !valView() && !GLOBE.on && !(window.CIUDAD && CIUDAD.on);
  const centro = () => [cam.x + viewW / cam.z / 2, cam.y + viewH / cam.z / 2];
  const lejos = (s, x, y) => { const u = Math.abs(wdx(x - s.sitio.x)) / s.SX, v = Math.abs(y - s.sitio.y) / s.SY; return Math.pow(u * u * u * u + v * v * v * v, 0.25); }; // 0 en el centro, 1 en el borde
  const fuerza = s => suave(ENTRA, LLENA, cam.z) * Math.min(1, (T - s.nace) / 0.7);
  const tapa = s => fuerza(s) > 0.999 && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => lejos(s, cam.x + i * viewW / cam.z, cam.y + j * viewH / cam.z) < 0.72);
  const conviene = p => (p.city || p.capital) && known(p.id) && CIUDAD.hay(p);

  function campo(p, sitio) { // lo que rodea a la ciudad, tal como está en el mapa: bosques y caminos
    const R = cityR(p) * CITY_SCALE, sx = R * 2.1, sy = R * 1.42, cerca = (x, y, m) => Math.abs(x - sitio.x) < sx + m && Math.abs(y - sitio.y) < sy + m;
    return { sx, sy, d: 0.6, arboles: TERR.filter(t => /oak|pine|forest/.test(t.kind) && cerca(t.x, t.y, 12)).map(t => [t.x - sitio.x, (t.y - sitio.y) / CY, t.kind === 'pine' ? 'pino' : 'frondoso']),
      caminos: buildRoads().filter(r => r.ids.includes(p.id)).map(r => { const P = r.pts.map(q => [q[0] - sitio.x, (q[1] - sitio.y) / CY]); if (r.ids[0] !== p.id) P.reverse(); const o = []; for (const q of P) if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > 5) o.push(q); return o; }) };
  }
  async function trae(p) { // arma la escena de una ciudad sin frenar el mapa
    const key = CIUDAD.clave(p); pide = p.id; let s = null;
    try { s = await CIUDAD.escena(p, () => pide === p.id && !!state, campo); } catch (e) { console.error(e); falla = true; }
    if (pide === p.id) pide = null; if (!s) return; if (s === 'no') { falla = true; return; }
    const v = E.get(p.id); s.key = key; s.pid = p.id; s.sitio = { x: s.r.site.x, y: s.r.site.y }; s.nace = v ? v.nace : T; s.uso = T; if (v) CIUDAD3.soltar(v); E.set(p.id, s); needFrame = true;
    while (E.size > MAX) { const q = [...E.values()].filter(o => o !== s).sort((a, b) => a.uso - b.uso)[0]; CIUDAD3.soltar(q); E.delete(q.pid); }
  }
  function busca() { // la ciudad más cercana al centro de la pantalla, y las de al lado
    if (pide !== null || cam.z < ENTRA * 0.8) return; const [x, y] = centro(), an = viewW / cam.z * 0.5, al = viewH / cam.z * 0.5;
    if (!window.CIUDAD) { if (!busca.q) { busca.q = 1; cargaCiudad().catch(() => { falla = true; }); } return; }
    const L = state.provs.filter(p => Math.abs(wdx(p.x - x)) < an + 25 && Math.abs(p.y - y) < al + 20 && conviene(p)).sort((a, b) => Math.hypot(wdx(a.x - x), a.y - y) - Math.hypot(wdx(b.x - x), b.y - y)).slice(0, MAX);
    const p = L.find(q => { const s = E.get(q.id); return !s || s.key !== CIUDAD.clave(q); }); if (p) trae(p);
  }
  function limpia() { for (const s of E.values()) CIUDAD3.soltar(s); E.clear(); R.clear(); pide = null; visto = []; }
  // vuelo de cámara hasta una ciudad; cualquier gesto del jugador lo corta
  let vuelo = null; const corta = () => { vuelo = null; }; for (const ev of ['pointerdown', 'wheel', 'keydown']) addEventListener(ev, corta, { capture: true, passive: true });
  function vuela(p) { if (viewW < 700) setSelMin(true); else { selProv = -1; renderPanel(); } calcPads(); const s = citySite(p), R = cityR(p) * CITY_SCALE; vuelo = { x: s.x, y: s.y, z: Math.min(CERCA * 0.5, Math.min((viewW - PADS.l - PADS.r) / (R * 2.3), (viewH - PADS.t - PADS.b) / (R * 1.6))), t: 0 }; needFrame = true; }
  function vuelta(dt) {
    vuelo.t += dt; const q = 1 - Math.exp(-dt * 4), k = cam.z, mx = PADS.l + (viewW - PADS.l - PADS.r) / 2, my = PADS.t + (viewH - PADS.t - PADS.b) / 2, x = cam.x + mx / k, y = cam.y + my / k;
    const nx = x + wdx(vuelo.x - x) * q, ny = y + (vuelo.y - y) * q; cam.z = Math.min(k * Math.pow(vuelo.z / k, q * 0.7), Math.max(k, tope(vuelo.x, vuelo.y))); cam.x = nx - mx / cam.z; cam.y = ny - my / cam.z; clampCam();
    if (vuelo.t > 25 || (Math.abs(Math.log(vuelo.z / cam.z)) < 0.01 && Math.hypot(wdx(vuelo.x - nx), vuelo.y - ny) * cam.z < 2)) vuelo = null; needFrame = true;
  }
  function tope(x, y) { const b = zMax(); let m = b; if (activo()) for (const s of E.values()) m = Math.max(m, b * Math.pow(CERCA / b, suave(1, 0.6, lejos(s, x, y)))); return m; } // hasta dónde se puede acercar en ese lugar
  function cuadro() { // una vez por cuadro, antes de dibujar el mapa
    const t = performance.now() / 1000, dt = Math.min(0.05, Math.max(0, t - antes)), real = (t - antes) * 1000; antes = t; T += dt; visto = [];
    if (cuadro.mundo !== WSEED) { cuadro.mundo = WSEED; limpia(); } if (!activo()) return; if (window.CIUDAD3 && CIUDAD3.perdido) { CIUDAD3.perdido = false; E.clear(); }
    if (vuelo) vuelta(dt); busca(); if (cam.z <= ENTRA) return;
    const [mx, my] = centro(); for (const s of E.values()) if (Math.abs(wdx(s.sitio.x - mx)) < s.SX + viewW / cam.z / 2 && Math.abs(s.sitio.y - my) < s.SY + viewH / cam.z / 2) { s.uso = T; visto.push(s); CIUDAD3.paso(s, dt, T); }
    for (const s of visto) tropas(s, Math.min(0.5, real / 1000)); if (R.size > 60) for (const [i, r] of R) if (T - r.vez > 20) R.delete(i);
    visto.sort((a, b) => lejos(b, ...centro()) - lejos(a, ...centro())); if (visto.length && real < 400) { len = len * 0.94 + real * 0.06; if (len > 55 && esc > 0.5) { esc *= 0.8; len = 25; } }
  }
  // ---------- tropas a escala real: cada unidad del juego son 20 soldados, formados en bloques o en columna si marchan ----------
  const HOMBRES = 20, TOPE = viewW < 700 ? 500 : 1000, FIG = { lan: 'lancero', arq: 'arquero', gua: 'guardia', cab: 'caballero' }, FILA = { gua: 0, lan: 1, arq: 2, cab: 3 }, R = new Map();
  const conTropa = a => a.f !== 'neutral' && CIUDAD3.CON_TROPA.has(a.f) && !inGar(a) && !afloat(a) && LANDU.some(t => a.u[t] >= 0.5);
  function bloquesDe(a) { // [{ t, n, h, cols, esp, w, l }] en metros
    const u = LANDU.filter(t => a.u[t] >= 0.5).map(t => [t, Math.ceil(a.u[t])]).sort((p, q) => FILA[p[0]] - FILA[q[0]]), tot = u.reduce((s, q) => s + q[1], 0), hx = Math.min(HOMBRES, TOPE / tot), o = [];
    for (const [t, n] of u) { const m = t === 'cab', h = Math.max(6, Math.round(n * hx * (m ? 0.5 : 1))), ex = m ? 1.7 : t === 'arq' ? 1.35 : 1.05, ey = m ? 3.3 : t === 'arq' ? 1.7 : 1.35, cols = Math.max(4, Math.ceil(Math.sqrt(h * 2.2 * ey / ex))); o.push({ t, n, h, cols, ex, ey, w: cols * ex, l: Math.ceil(h / cols) * ey }); }
    return o;
  }
  const enBloque = (b, a, y, m) => { const x = a - b.a, z = y - b.b; return Math.abs(x * b.fb - z * b.fa) < b.w / 2 + m && Math.abs(x * b.fa + z * b.fb) < b.l / 2 + m; };
  function forma(s, a, r) { // acampado: cada tropa en su lugar, en terreno libre y sin pisar a las demás
    const o = s.poblar, K = s.K, [x, y] = dpos(a), pa = wdx(x - s.sitio.x) * K, pb = -(y - s.sitio.y) * K / CY, propia = a.f === s.duenio, en = Math.hypot(pa, pb) < o.Rm * 0.9; let an;
    if (en) { const g = o.puertas.length ? o.puertas.reduce((q, v) => v[1] < q[1] ? v : q) : [0, -1]; an = propia ? Math.atan2(g[1], g[0]) : -Math.PI / 2 + ((a.id * 0.618) % 1 - 0.5) * 3.6; } else an = Math.atan2(pb, pa);
    const fr = propia || !en ? 1 : -1, fa = Math.cos(an) * fr, fb = Math.sin(an) * fr, L = r.bl, pie = L.filter(b => b.t !== 'arq' && b.t !== 'cab'), tir = L.filter(b => b.t === 'arq'), cab = L.filter(b => b.t === 'cab'), ancho = l => l.reduce((q, b) => q + b.w + 4, -4), hondo = Math.max(0, ...pie.map(b => b.l)), W0 = Math.max(ancho(pie), ancho(tir), 0), d0 = o.Rm + 22 + hondo, ca = en ? Math.cos(an) * d0 : pa, cb = en ? Math.sin(an) * d0 : pb;
    const pon = (l, atras) => { let u = -ancho(l) / 2; for (const b of l) { b.u = u + b.w / 2; b.v = -atras - b.l / 2; u += b.w + 4; } }; pon(pie, 0); pon(tir, pie.length ? hondo + 4 : 0); cab.forEach(b => { b.u = W0 ? W0 / 2 + 5 + b.w / 2 : 0; b.v = -b.l / 2; });
    const otros = [...R.values()].filter(q => q !== r && q.s === s.pid && !q.marcha).flatMap(q => q.bl), limA = s.SX * K * 0.86, limB = s.SY * K / CY * 0.86;
    const sirve = (b, q) => { if (q < 2 && o.arboles.some(e => enBloque(b, e[0], e[1], 1.6))) return false; for (let i = -1; i <= 1.001; i += Math.min(1, 7 / b.w)) for (let j = -1; j <= 1.001; j += Math.min(1, 7 / b.l)) { const u = i * b.w / 2, v = j * b.l / 2, A = b.a + b.fb * u + b.fa * v, B = b.b - b.fa * u + b.fb * v; if (Math.pow(Math.abs(A) / limA, 3) + Math.pow(Math.abs(B) / limB, 3) > 1 || o.dm(A, B) < 7 || o.dw(A, B) < 4 || !(q ? o.firme(A, B) : o.libre(A, B)) || (q < 2 && o.dk(A, B) < 3.5) || otros.some(e => enBloque(e, A, B, 2.5)) || L.some(e => e !== b && e.ok && enBloque(e, A, B, 2))) return false; } return true; };
    for (const b of L) b.ok = 0; let ja = 0, jb = 0; // cada tropa busca cerca de donde quedó la anterior
    for (const b of L) { b.fa = fa; b.fb = fb; const a0 = ca + fb * b.u + fa * b.v + ja, b0 = cb - fa * b.u + fb * b.v + jb; bus: for (let q = 0; q < 3; q++) for (let g = 0; g < [80, 100, 140][q]; g += 4) for (let i = 0, n = g ? Math.ceil(g * 0.9) + 4 : 1; i < n; i++) { const t = i / n * 6.2832; b.a = a0 + Math.cos(t) * g; b.b = b0 + Math.sin(t) * g; if (sirve(b, q)) { b.ok = 1; ja += (b.a - a0) * 0.7; jb += (b.b - b0) * 0.7; break bus; } } }
    r.bl = L.filter(b => b.ok);
  }
  function tropas(s, dt) { // mueve a los soldados de esta escena y arma la lista para dibujar
    const K = s.K, o = s.poblar, sal = new Map(); s.duenio = P(s.pid).owner; s.lista = [];
    for (const a of visArmies()) { if (!conTropa(a)) continue; const [x, y] = dpos(a), pa = wdx(x - s.sitio.x) * K, pb = -(y - s.sitio.y) * K / CY; if (Math.abs(pa) > s.SX * K * 0.9 || Math.abs(pb) > s.SY * K / CY * 0.9 || !CIUDAD3.hojaTropa(a.f)) continue; const r0 = R.get(a.id); if (r0 && r0.vez === T && r0.s !== s.pid) continue; // si dos escenas se pisan, lo dibuja una sola
      const d = DISP.get(a.id) || {}, m = !!d.moving, com = LANDU.map(t => Math.ceil(a.u[t] || 0)).join(), clave = s.key + '|' + com + '|' + a.at + '|' + m + '|' + a.f + '|' + s.duenio; let r = r0;
      if (!r || r.s !== s.pid) { r = { s: s.pid, G: null, ras: [] }; R.set(a.id, r); }
      if (r.clave !== clave) { r.clave = clave; r.marcha = m; r.bl = bloquesDe(a); if (!m) forma(s, a, r); const n = r.bl.reduce((q, b) => q + b.h, 0), G = r.G || []; r.nuevo = !r.G; r.larga = r.nuevo; r.G = G; G.length = Math.min(G.length, n); while (G.length < n) G.push({ a: NaN, b: 0, f: Math.random() * 10, d: 0 }); let i = 0; r.bl.forEach(b => { for (let q = 0; q < b.h; q++) { const g = G[i++]; g.bl = b; g.i = q; g.z = (Math.sin(i * 91.7) * 4375.5) % 1; g.y = (Math.sin(i * 47.3) * 9341.7) % 1; } }); }
      r.vez = T; r.a = pa; r.b = pb; const ras = r.ras, u = ras[0]; if (m && (!u || Math.hypot(u[0] - pa, u[1] - pb) > 1.2)) { ras.unshift([pa, pb]); if (ras.length > 400) ras.pop(); } if (!m) ras.length = 0;
      const col = r.G.length > 320 ? 8 : 5; let av = 0, tr = 0, La = pa, Lb = pb, seg = 0; const hx = d.hx || 0, hy = -(d.hy || 0) / CY, dir0 = [];
      const camino = q => { while (seg < ras.length && tr < q) { const e = ras[seg++], l = Math.hypot(e[0] - La, e[1] - Lb); tr += l; La = e[0]; Lb = e[1]; } let ux = hx, uy = hy; if (seg > 1 && seg < ras.length) { ux = ras[seg - 1][0] - ras[seg][0]; uy = ras[seg - 1][1] - ras[seg][1]; } const h = Math.hypot(ux, uy) || 1; ux /= h; uy /= h; const f = Math.max(0, q - tr); if (f > 2 && !r.larga) return null; return [La - ux * f, Lb - uy * f, ux, uy]; };
      let nb = null, fila = -1, pos = null, L = sal.get(a.f); if (!L) sal.set(a.f, L = []); r.ca = r.cb = 0; let vis = 0; const orden = m ? r.G.slice().sort((p, q) => (q.bl.t === 'cab') - (p.bl.t === 'cab')) : r.G;
      for (const g of orden) { const b = g.bl; let ta, tb, fa = b.fa, fb = b.fb;
        if (m) { const c = b.t === 'cab' ? 3 : col, fi = Math.floor(g.i / c), l = b.t === 'cab' ? 3.4 : 1.5; if (nb !== b) { if (nb) av += 3; nb = b; fila = -1; } if (fi !== fila) { fila = fi; av += l; pos = camino(av); } if (!pos) { ta = g.a; tb = g.b; fa = Math.cos(g.d * 0.7854); fb = Math.sin(g.d * 0.7854); } else { const la = (g.i % c - (c - 1) / 2) * (b.t === 'cab' ? 1.5 : 1) + g.z * 0.15; fa = pos[2]; fb = pos[3]; ta = pos[0] + fb * la + g.z * 0.12; tb = pos[1] - fa * la; } }
        else { const fi = Math.floor(g.i / b.cols), en = Math.min(b.cols, b.h - fi * b.cols), v = b.l / 2 - (fi + 0.5) * b.ey + g.z * b.ey * 0.2, uu = (g.i % b.cols - (en - 1) / 2) * b.ex + g.y * b.ex * 0.2 + (fi % 2) * b.ex * 0.3; ta = b.a + fb * uu + fa * v; tb = b.b - fa * uu + fb * v; }
        if (g.a !== g.a || r.nuevo) { g.a = ta; g.b = tb; } const x = ta - g.a, y = tb - g.b, l = Math.hypot(x, y), p = l > 0.02 ? Math.min(l, dt * (2 + l * 1.4)) : 0; if (p) { g.a += x / l * p; g.b += y / l * p; } const anda = l > 0.25 || (m && pos && state.speed > 0); if (anda) { g.f += dt * Math.min(15, Math.max(8, (p / Math.max(dt, 0.001)) * 5)); g.d = l > 0.6 ? CIUDAD3.rumbo(x, y, g.d) : CIUDAD3.rumbo(fa, fb, g.d); } else g.d = CIUDAD3.rumbo(fa, fb, g.d);
        r.ca += g.a; r.cb += g.b; if (o.dw(g.a, g.b) < 0.8 && !(s.puente && Math.abs(g.a - s.puente[0]) < 9 && Math.abs(g.b - s.puente[1]) < 5)) continue; const dm = o.dm(g.a, g.b); if (dm < 3.5 && o.dc(g.a, g.b) > (dm > -4 ? 2.5 : 4)) continue; vis++; L.push([FIG[b.t] + (anda ? '' : '.q'), g.f | 0, g.d, g.a, g.b]); }
      const n = r.G.length || 1; r.ca = m ? pa : r.ca / n; r.cb = m ? pb : r.cb / n; r.vis = vis; r.nuevo = false; if (vis) s.lista.push(a.id); r.K = K; r.sx = s.sitio.x; r.sy = s.sitio.y; }
    s.tropas = [...sal].filter(q => q[1].length); if (s.tropas.length) needFrame = true;
  }
  const aMapa = (r, a, b, x) => [x + wdx(r.sx + a / r.K - x), r.sy - b * CY / r.K];
  // lo que ejercitos.js necesita para poner el estandarte y las placas: cuánto se ve en real, dónde está su centro y cada tropa
  function tropa(a) { const r = R.get(a.id); if (!r || r.vez !== T || !r.vis) return null; const s = visto.find(q => q.pid === r.s); if (!s) return null; const f = fuerza(s); if (f <= 0) return null; const [x] = dpos(a); return { f, marcha: r.marcha, c: aMapa(r, r.ca, r.cb, x), bl: r.marcha ? [] : r.bl.map(b => { const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (b.w / 2 + 1.6), v = j * (b.l / 2 + 1.6); return aMapa(r, b.a + b.fb * u + b.fa * v, b.b - b.fa * u + b.fb * v, x); }); return { t: b.t, n: b.n, e, c: aMapa(r, b.a, b.b, x) }; }) }; }
  function toca(sx, sy) { // qué ejército hay bajo el dedo, tocando cualquiera de sus tropas
    if (!visto.length) return null; const m = innerWidth < 700 ? 14 : 8; for (const a of visArmies()) { const q = tropa(a); if (!q || q.f < 0.6) continue; for (const b of q.bl) { const X = b.e.map(e => camRel(e[0]) * cam.z), Y = b.e.map(e => (e[1] - cam.y) * cam.z); if (sx > Math.min(...X) - m && sx < Math.max(...X) + m && sy > Math.min(...Y) - m - 6 && sy < Math.max(...Y) + m) return a; } } return null;
  }
  const guarda = {};
  function fondo() { // encima del suelo pintado: las ciudades vivas, con el borde fundido
    if (!visto.length) return; const lim = viewW < 700 ? 1.6e6 : 4e6, D = Math.min(DPR, Math.sqrt(lim / (viewW * viewH))) * (LIGHT ? 0.5 : esc), w = Math.round(viewW * D), h = Math.round(viewH * D), [x, y] = centro();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; const L = visto.some(tapa) ? [visto.find(tapa)] : visto;
    if (LIGHT) { // sin placa de video: la ciudad se redibuja pocas veces por segundo, para que el resto del juego responda
      const k = [cam.x, cam.y, cam.z, w, h, L.length].join(), t = performance.now(); if (guarda.k === k && t - guarda.t < 600 && L.every(s => fuerza(s) === 1)) { ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
      guarda.c = guarda.c || document.createElement('canvas'); guarda.c.width = w; guarda.c.height = h; guarda.k = k; const g = guarda.c.getContext('2d'); for (const s of L) if (CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1, tropas: s.tropas }, T, 0, 0, w, h)) { g.globalAlpha = fuerza(s); g.drawImage(CIUDAD3.cv, 0, 0); } guarda.t = performance.now(); ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
    for (const s of L) { if (!CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1, tropas: s.tropas }, T, 0, 0, w, h)) continue; ctx.globalAlpha = fuerza(s); ctx.drawImage(CIUDAD3.cv, 0, 0, cv.width, cv.height); } ctx.restore();
  }
  // lo pintado que ya no va donde está la ciudad viva: se recorta su lugar
  function sin(f) { const L = visto.filter(s => fuerza(s) > 0.5); if (!L.length) return f(); ctx.save(); ctx.beginPath(); ctx.rect(cam.x - 50, cam.y - 50, viewW / cam.z + 100, viewH / cam.z + 100); for (const s of L) { ctx.moveTo(s.sitio.x + s.SX * 0.9, s.sitio.y); ctx.ellipse(s.sitio.x, s.sitio.y, s.SX * 0.9, s.SY * 0.9, 0, 0, Math.PI * 2, true); } ctx.clip('evenodd'); try { return f(); } finally { ctx.restore(); } }
  return {
    cuadro, fondo, sin, limpia, get E() { return E; }, get visto() { return visto; },
    vive: p => { const s = visto.find(s => s.pid === p.id); return s ? fuerza(s) : 0; }, // cuánto reemplaza a la ciudad pintada
    llena: () => visto.some(tapa), vivo: () => visto.length > 0 || !!vuelo,
    tropa, toca, tope, vuela, puede: p => activo() && !falla && (!window.CIUDAD || CIUDAD.hay(p))
  };
})();
