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
    return { sx, sy, d: 0.6, arboles: TERR.filter(t => /oak|pine|forest/.test(t.kind) && cerca(t.x, t.y, 12)).map(t => [t.x - sitio.x, t.y - sitio.y, t.kind === 'pine' ? 'pino' : 'frondoso']),
      caminos: buildRoads().filter(r => r.ids.includes(p.id)).map(r => { const P = r.pts.map(q => [q[0] - sitio.x, q[1] - sitio.y]); if (r.ids[0] !== p.id) P.reverse(); const o = []; for (const q of P) if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > 5) o.push(q); return o; }) };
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
  function limpia() { for (const s of E.values()) CIUDAD3.soltar(s); E.clear(); pide = null; visto = []; }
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
    visto.sort((a, b) => lejos(b, ...centro()) - lejos(a, ...centro())); if (visto.length && real < 400) { len = len * 0.94 + real * 0.06; if (len > 55 && esc > 0.5) { esc *= 0.8; len = 25; } }
  }
  const guarda = {};
  function fondo() { // encima del suelo pintado: las ciudades vivas, con el borde fundido
    if (!visto.length) return; const lim = viewW < 700 ? 1.6e6 : 4e6, D = Math.min(DPR, Math.sqrt(lim / (viewW * viewH))) * (LIGHT ? 0.5 : esc), w = Math.round(viewW * D), h = Math.round(viewH * D), [x, y] = centro();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; const L = visto.some(tapa) ? [visto.find(tapa)] : visto;
    if (LIGHT) { // sin placa de video: la ciudad se redibuja pocas veces por segundo, para que el resto del juego responda
      const k = [cam.x, cam.y, cam.z, w, h, L.length].join(), t = performance.now(); if (guarda.k === k && t - guarda.t < 600 && L.every(s => fuerza(s) === 1)) { ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
      guarda.c = guarda.c || document.createElement('canvas'); guarda.c.width = w; guarda.c.height = h; guarda.k = k; const g = guarda.c.getContext('2d'); for (const s of L) if (CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1 }, T, 0, 0, w, h)) { g.globalAlpha = fuerza(s); g.drawImage(CIUDAD3.cv, 0, 0); } guarda.t = performance.now(); ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
    for (const s of L) { if (!CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1 }, T, 0, 0, w, h)) continue; ctx.globalAlpha = fuerza(s); ctx.drawImage(CIUDAD3.cv, 0, 0, cv.width, cv.height); } ctx.restore();
  }
  // lo pintado que ya no va donde está la ciudad viva: se recorta su lugar
  function sin(f) { const L = visto.filter(s => fuerza(s) > 0.5); if (!L.length) return f(); ctx.save(); ctx.beginPath(); ctx.rect(cam.x - 50, cam.y - 50, viewW / cam.z + 100, viewH / cam.z + 100); for (const s of L) { ctx.moveTo(s.sitio.x + s.SX * 0.9, s.sitio.y); ctx.ellipse(s.sitio.x, s.sitio.y, s.SX * 0.9, s.SY * 0.9, 0, 0, Math.PI * 2, true); } ctx.clip('evenodd'); try { return f(); } finally { ctx.restore(); } }
  return {
    cuadro, fondo, sin, limpia, get E() { return E; }, get visto() { return visto; },
    vive: p => { const s = visto.find(s => s.pid === p.id); return s ? fuerza(s) : 0; }, // cuánto reemplaza a la ciudad pintada
    llena: () => visto.some(tapa), vivo: () => visto.length > 0 || !!vuelo,
    tope, vuela, puede: p => activo() && !falla && (!window.CIUDAD || CIUDAD.hay(p))
  };
})();
