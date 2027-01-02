// Mapa y ciudades fusionados: al acercar el mapa, la ciudad viva de ciudad3.js toma el lugar de la pintada,
// con la misma cámara y el mismo sitio. Lo llaman render(), drawBase() y zoomAt() de index.html.
window.MUNDO = (() => {
  let LEJOS = true; try { LEJOS = localStorage.getItem('valdmora-lejos') !== '0' && !/[?&]ilustrado/.test(location.search); } catch (e) { } // el mismo mapa en todos los zoom: de lejos, con fotos de la tierra viva; false = de lejos queda el mapa ilustrado
  let ENTRA = LEJOS ? 3 : 2, LLENA = LEJOS ? 3.7 : 2.8; const CERCA = 88, CAMPO = innerWidth < 700 ? 5 : 3.8 * Math.max(1, innerWidth / 1500, innerHeight / 950), MAX = innerWidth < 700 ? 7 : 16, TX = 120, TY = 84, SOBRA = 14; // el campo va en cuadros de TX x TY, que se pisan SOBRA para fundirse // zoom en que aparece y en que ya se ve entera; zoom más cercano; ciudades en memoria
  const E = new Map(); let pide = null, falla = false, T = 0, antes = 0, esc = 1, len = 0, visto = [];
  const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let malas = 0; const mal = () => { falla = true; if (malas++ < 6) setTimeout(() => { falla = false; busca.q = estampa.q = 0; needFrame = true; }, 3000 * malas); }; // una descarga cortada (celular con poca señal) se vuelve a intentar
  const activo = () => !falla && EMUNDO && playing && !polView() && !valView() && !GLOBE.on && !(window.CIUDAD && CIUDAD.on);
  const centro = () => [cam.x + viewW / cam.z / 2, cam.y + viewH / cam.z / 2];
  const lejos = (s, x, y) => { const u = Math.abs(wdx(x - s.sitio.x)) / s.SX, v = Math.abs(y - s.sitio.y) / s.SY; if (s.campo) return Math.max(u, v); return Math.pow(u * u * u * u + v * v * v * v, 0.25); }; // 0 en el centro, 1 en el borde
  const fuerza = s => (s.campo ? suave(CAMPO, CAMPO + 1.2, cam.z) : isReef(s.pid) ? suave(5, 6, cam.z) : suave(ENTRA, LLENA, cam.z)) * Math.min(1, (T - s.nace) / 0.7);
  const tapa = s => fuerza(s) > 0.999 && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => lejos(s, cam.x + i * viewW / cam.z, cam.y + j * viewH / cam.z) < (s.campo ? 0.82 : 0.72));
  const cubierto = () => { const L = visto.filter(s => fuerza(s) > 0.999); if (!L.length) return false; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const x = cam.x + i / 6 * viewW / cam.z, y = cam.y + j / 4 * viewH / cam.z; if (!L.some(s => lejos(s, x, y) < (s.campo ? 0.86 : 0.72))) return false; } return true; };
  // G2 (#79) · niebla cartográfica. Sólo con la flag optativa ?nieblaVisual=G2 (en Pre, o en local para las pruebas) y con B13
  // activa. Sin la flag todo queda como B13. Con la flag, sólo lo VISIBLE tiene escena viva o foto nueva. Lo explorado conserva
  // la foto tomada mientras se veía (recuerdo congelado) o, si no la hay, el mapa pintado, que ya lee mapa13(). Lo desconocido lo tapa niebla.js.
  const G2 = !!window.Niebla13 && (!!window.VALD_PRE || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && new URLSearchParams(location.search).get('nieblaVisual') === 'G2';
  const g2 = () => G2 && window.Niebla13.activa();
  const vivo13 = id => !g2() || Niebla13.zona(id) === 'visible';
  const vivoF = p => p.tile ? p.mar || p.L.every(o => !o[0] || o[0].id < 0 || vivo13(o[0].id)) : vivo13(p.id);
  // G2 · tiles de borde: un cuadro que toca algo no visible no tiene escena viva, pero si toca algo conocido puede tener una foto de
  // terreno hecha SOLO con geografía estática (SEEDS, TERR, ríos) y con mapa13() (ciudades observadas). Nada de muros, obras, caminos,
  // casas, astilleros, nieve ni ceniza vivos, ni el dueño actual. Nunca reemplaza una foto recordada ni se rehace con datos vivos.
  const tr2 = o => (SEEDS[o.id] || [])[3] || o.terrain, hechas = new Set();
  const bordeOk = p => g2() && !!p.tile && !p.mar && !vivoF(p) && p.L.some(o => o[0] && o[0].id >= 0 && Niebla13.zona(o[0].id) !== 'unknown');
  const bordeF = p => bordeOk(p) && (!notaG2(idF(p)) || hechas.has(idF(p))) && (f => !f || !!f.borde)(FOTOS.get(idF(p)));
  const modoF = p => vivoF(p) ? 1 : bordeF(p) ? 2 : 0; // 1 foto viva, 2 foto de borde (sólo estático y observado), 0 recuerdo
  const claveB = p => { const M = mapa13(); return 'b1/' + p.L.map(([o]) => o.id < 0 ? '' : o.id).join() + '/' + state.provs.filter(q => !q.sea && Math.abs(wdx(q.x - p.x)) < TX / 2 + 150 && Math.abs(q.y - p.y) < TY / 2 + 130 && (M[q.id].city || M[q.id].capital)).map(q => q.id).join(); };
  const conviene = p => (p.city || p.capital) && known(p.id) && vivo13(p.id) && CIUDAD.hay(p);
  if (G2 && !window.NIEBLA_G2) { const s = document.createElement('script'); s.src = 'niebla.js?g2-4'; s.async = true; document.head.appendChild(s); }

  // el campo abierto, en cuadros: monte, sembrados, ríos, caminos, cerros y casas, según lo que hay en el mapa
  const TIERRA = { bosque: [0.12, 1, 0.25, 2.4], llanura: [1, 3, 1, 0.5], costa: [0.6, 2, 0.8, 0.8], colina: [0.45, 2, 0.6, 1.3], montana: [0.1, 1, 0, 1.2], nieve: [0.1, 1, 0.2, 1.4], ceniza: [0, 0, 0, 0.2] }; // sembrados, corrales, granjas y monte
  const prov = (x, y) => { const i = provAt(wmod(x), y); return i >= 0 && i < NL ? P(i) : null; }, CUAD = new Map();
  function cuadro1(i, j) { // un cuadro del mapa: qué provincias toca
    const n = Math.round(W / TX); i = ((i % n) + n) % n; const id = 't' + i + ',' + j; let q = CUAD.get(id); if (!q) { q = { id, tile: 1, x: (i + 0.5) * TX, y: (j + 0.5) * TY, L: [] }; const c = new Map(); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const o = prov(q.x + a * TX * 0.24, q.y + b * TY * 0.24); if (o) c.set(o, (c.get(o) || 0) + 1); } q.L = [...c].sort((a, b) => b[1] - a[1]); if (!q.L.length) { q.mar = true; q.L = [[{ id: -1, terrain: 'costa', owner: 'neutral' }, 1]]; } CUAD.set(id, q); } return q;
  }
  // el bioma del mundo entero en una lámina chica (un punto cada 10 unidades): nieve, ceniza, seco y verde. Va borroneada, para que una provincia se funda con la otra
  const BP = 10; let BD = null, bFirma = '';
  function seco(p) { const s = SEEDS[p.id] || [], t = s[3], sur = Math.max(0, Math.min(1, (p.y / H - 0.7) / 0.12)); return p.trait === 'arido' ? 1 : p.trait === 'pantano' ? 0 : t === 'costa' ? 0.38 + 0.2 * sur : t === 'llanura' ? 0.12 + 0.62 * sur : t === 'colina' ? 0.24 + 0.4 * sur : 0; }
  const verde = p => { const t = (SEEDS[p.id] || [])[3]; return p.trait === 'pantano' ? 0.95 : t === 'bosque' ? 1 : t === 'montana' ? 0.05 : t === 'colina' ? 0.36 : t === 'costa' ? 0.5 : p.trait === 'fertil' ? 0.66 : 0.52; };
  function biomas() {
    if (!window.CIUDAD3 || !CIUDAD3.listo) return; const f = state.provs.map(p => Math.round((p.snow || 0) * 8) + '' + Math.round((p.ash || 0) * 8) + p.terrain[0]).join(''); if (f === bFirma && !biomas.mal) return; if (bFirma && !biomas.mal && T - biomas.t < 3) return; biomas.t = T; biomas.mal = false; if (bFirma && f !== bFirma) { BRUMA.m = null; BASE.dirty = true; } bFirma = f;
    const w = Math.round(W / BP), h = Math.round(H / BP), A = new Float32Array(w * h * 5), G = biomas.g && biomas.g.m === WSEED ? biomas.g : (biomas.g = { m: WSEED, p: Int16Array.from({ length: w * h }, (_, i) => { const q = prov((i % w + 0.5) * BP, ((i / w | 0) + 0.5) * BP); return q ? q.id : -1; }) }), V = state.provs.map(p => [p.terrain === 'nieve' ? Math.max(0.35, p.snow || 0) : p.snow || 0, p.terrain === 'ceniza' ? Math.max(0.35, p.ash || 0) : p.ash || 0, seco(p), verde(p)]);
    for (let i = 0; i < w * h; i++) { const v = V[G.p[i]]; if (v) { for (let c = 0; c < 4; c++) A[i * 5 + c] = v[c]; A[i * 5 + 4] = 1; } }
    let a = A, b = new Float32Array(a.length); for (let n = 0; n < 6; n++) { const v = n % 2, r = n < 4 ? 2 : 4; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 5; c++) { let s = 0; for (let k = -r; k <= r; k++) s += v ? a[(Math.min(h - 1, Math.max(0, y + k)) * w + x) * 5 + c] : a[(y * w + (x + k + w) % w) * 5 + c]; b[(y * w + x) * 5 + c] = s / (2 * r + 1); } [a, b] = [b, a]; }
    BD = { w, h, d: new Uint8Array(w * h * 4) }; for (let i = 0; i < w * h; i++) { const k = a[i * 5 + 4]; for (let c = 0; c < 4; c++) BD.d[i * 4 + c] = k > 0.001 ? Math.round(255 * Math.min(1, a[i * 5 + c] / k)) : c === 3 ? 128 : 0; }
    CIUDAD3.bioma(BD.d, w, h, W, H); needFrame = true;
  }
  const bEn = (x, y) => { if (!BD) return null; const i = (Math.min(BD.h - 1, Math.max(0, y / BP | 0)) * BD.w + (wmod(x) / BP | 0) % BD.w) * 4; return [BD.d[i] / 255, BD.d[i + 1] / 255, BD.d[i + 2] / 255, BD.d[i + 3] / 255]; };
  const clima = q => { let s = 0, c = 0, n = 0; for (const [p, k] of q.L) { s += (p.snow || (p.terrain === 'nieve' ? 1 : 0)) * k; c += Math.max(p.ash || 0, p.terrain === 'ceniza' ? 1 : 0) * k; n += k; } return [Math.round(s / n * 4) / 4, Math.round(c / n * 4) / 4]; };
  // murallas de frontera que pasan por un recuadro del mapa, y una firma para rehacer la escena cuando se levantan, crecen o caen
  let mT = -1, mL = [], mF = ''; const MUR = () => { if (mT !== T) { mT = T; mL = sharedWallPts(); mF = SHARED_KEY + state.provs.map(p => p.b.muro ? (p.b.supermuro ? 6 : p.b.muro)+':'+desgasteVisual(p) : p.city ? '.' : '').join(''); } return mL; }; // una sola vez por cuadro
  const murosEn = (x, y, sx, sy) => MUR().flatMap(o => wrapOffs(x - sx, x + sx).filter(d => o.x1 + d > x - sx && o.x0 + d < x + sx && o.y1 > y - sy && o.y0 < y + sy).map(d => [o, d]));
  // En el borde compartido sigue en pie el lado mejor conservado.
  const desgasteM = o => o.broken ? 0 : Math.min(3,...[P(o.e.a),P(o.e.b)].filter(p=>p.owner!=='neutral' && p.b.muro && !p.breach).map(desgasteVisual));
  const nivelM = o => Math.max(...[P(o.e.a), P(o.e.b)].map(q => q.owner === 'neutral' ? 0 : q.b.supermuro ? 6 : q.b.muro || 0));
  function firmaM(q, x, y, sx, sy) { const L = murosEn(x, y, sx, sy).map(([o]) => o.e.a + '-' + o.e.b + ':' + nivelM(o) + (o.broken ? 'x' : desgasteM(o) ? 'd'+desgasteM(o) : '')); return L.length ? '|' + L.join() : ''; }
  const muros = (x, y, sx, sy) => murosEn(x, y, sx + 8, sy + 10).map(([o, d]) => ({ pts: o.e.pts.map(q => [q[0] + d - x, (q[1] - y) / CY]), nivel: nivelM(o), desgaste: desgasteM(o), roto: o.broken, pasos: (q => q ? [[wdx(q[0] - x), (q[1] - y) / CY]] : [])(pasoMuro(o.e.a, o.e.b)) }));
  // las chacras se juntan alrededor de las ciudades y en las tierras de labranza (fértiles o con grano); en el resto queda alguna suelta
  function chacras(x, y, o, M) { // M: mapa13() en las fotos de borde (ciudades observadas, radio fijo); sin M, lo vivo de siempre
    let m = o.trait === 'fertil' || DEPOSITS[o.id] === 'grano' ? 0.85 : 0.05; for (const q of state.provs) if ((M ? M[q.id].city || M[q.id].capital : q.city || q.capital) && Math.abs(q.y - y) < 150 && Math.abs(wdx(q.x - x)) < 120) { const c = M ? { x: q.x, y: q.y - 2 } : citySite(q), R = (M ? 20 : cityR(q)) * CITY_SCALE, l = Math.hypot(wdx(c.x - x), (c.y - y) / CY); m = Math.max(m, 1 - suave(R * 1.5, R * 1.5 + 34, l)); }
    return m * (0.75 + 0.35 * Math.sin(x * 0.09 + 2 * Math.sin(y * 0.05)) * Math.cos(y * 0.11 + 1.3));
  }
  // astilleros que caen en un recuadro del mapa: [x, y, súper, id]. Siempre en la misma orilla, se mire desde la ciudad o desde el campo
  const astill = p => !p.sea && !isReef(p.id) && (p.b.puerto || p.b.superastillero) ? (h => [h.x, h.y])(yardPos(p, harborPos(p), 6.5)) : null;
  const astillerosEn = (x, y, sx, sy) => state.provs.flatMap(p => { if (!p.coast || Math.abs(wdx(p.x - x)) > sx + 190 || Math.abs(p.y - y) > sy + 130) return []; const h = astill(p); return h && Math.abs(wdx(h[0] - x)) < sx + 6 && Math.abs(h[1] - y) < sy + 6 ? [[wdx(h[0] - x), (h[1] - y) / CY, p.b.superastillero ? 1 : 0, p.id]] : []; });
  // lo construido en las provincias sin ciudad: si cambia, la foto y la escena del cuadro se rehacen
  const obras = q => (q.ob = q.ob || state.provs.filter(p => !p.sea && Math.abs(wdx(p.x - q.x)) < TX / 2 + 190 && Math.abs(p.y - q.y) < TY / 2 + 130)).map(p => p.b.puerto || p.b.superastillero ? 'a' + p.id + (p.b.superastillero ? '+' : '') : '').join('') + '/' + q.L.map(([o]) => o.id < 0 || isCity(o) ? '' : [Math.min(5, o.b.prod || 0), o.b.atalaya ? 1 : 0, o.b.muro ? 1 : 0].join('')).join();
  const claveCampo = q => { if (q.mar) return 'mar'; MUR(); if (q.fk !== mF) { q.fk = mF; q.fm = firmaM(q, q.x, q.y, TX / 2 + SOBRA, TY / 2 + SOBRA) + '/' + state.provs.filter(p => p.city && Math.abs(wdx(p.x - q.x)) < 150 && Math.abs(p.y - q.y) < 130).length; } return 'c,' + artOwner(q.L[0][0]) + q.fm + '/' + obras(q); };
  const FMC = new Map(), claveCiudad = p => { MUR(); const v = FMC.get(p.id); if (v && v[0] === mF + CIUDAD.clave(p)) return v[1]; const s = citySite(p), R = cityR(p) * CITY_SCALE; const k = CIUDAD.clave(p); FMC.set(p.id, [mF + k, k + firmaM(p, s.x, s.y, R * 2.1, R * 1.42)]); return FMC.get(p.id)[1]; };
  function abierto(p, B) {
    const M = B ? mapa13() : null, tr = o => B ? tr2(o) : o.terrain;
    const sx = TX / 2 + SOBRA, sy = TY / 2 + SOBRA, cerca = (x, y, m) => Math.abs(wdx(x - p.x)) < sx + m && Math.abs(y - p.y) < sy + m, X = x => wdx(x - p.x), Y = y => (y - p.y) / CY, pe = i => p.L.reduce((s, [o, k]) => s + (TIERRA[tr(o)] || TIERRA.colina)[i] * (o.trait === 'arido' ? 0.4 : o.trait === 'pantano' && i === 3 ? 2 : 1) * k, 0) / p.L.reduce((s, o) => s + o[1], 0);
    let den = 0; if (!p.mar) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = p.x + i * sx / 3.5, y = p.y + j * sy / 3.5, o = prov(x, y); if (o && !isReef(o.id)) den += chacras(x, y, o, M) / 49; }
    const casas = []; for (const [o] of p.L) { if (B || o.id < 0 || o.city || o.capital || isReef(o.id)) continue; if (!czLeft) ruralPlan(o); for (const e of (RURAL.get(o.id) || {}).items || []) if (cerca(e.x, e.y, -4)) casas.push([X(e.x), Y(e.y), e.name]); }
    return { x: p.x, y: p.y, mar: p.mar, sx, sy, d: 0.8, campos: p.mar ? 0 : Math.round(pe(0) * 28 * den), corrales: p.mar ? 0 : Math.round(pe(1) * 1.4 * den), granjas: p.mar ? 0 : Math.round(pe(2) * 4 * den), muros: p.mar || B ? [] : muros(p.x, p.y, sx, sy), monte: pe(3), edif: casas, clima: B ? clima({ L: p.L.map(([o, k]) => [{ snow: 0, ash: 0, terrain: tr2(o) }, k]) }) : clima(p), bioma: B ? (x, y) => { const b = bEn(p.x + x, p.y + y * CY), o = prov(p.x + x, p.y + y * CY), t = o && tr2(o); return b && [t === 'nieve' ? 0.5 : 0, t === 'ceniza' ? 0.35 : 0, b[2], b[3]]; } : (x, y) => bEn(p.x + x, p.y + y * CY),
      siembra: (x, y) => { const o = prov(p.x + x, p.y + y * CY); return !!o && !isReef(o.id) && Math.min(1, (TIERRA[tr(o)] || TIERRA.colina)[0] * 1.6) * chacras(p.x + x, p.y + y * CY, o, M) > 0.02 + 0.75 * mulberry32((x * 7 + y * 13) | 0)(); },
      arboles: TERR.filter(t => /oak|pine|forest/.test(t.kind) && cerca(t.x, t.y, 12)).map(t => [X(t.x), Y(t.y), t.kind === 'pine' ? 'pino' : 'frondoso']),
      cerros: TERR.filter(t => /peak|hill|volc/.test(t.kind) && cerca(t.x, t.y, 34)).map(t => [X(t.x), Y(t.y), t.w, t.kind === 'hill' ? 'bajo' : t.kind === 'volc' || (t.x * 7.31 + t.y * 3.17) % 1 < 0.45 ? 'medio' : 'alto', (t.x * 13.7 + t.y * 5.3) % 1]),
      astilleros: p.mar || B ? [] : astillerosEn(p.x, p.y, sx, sy),
      claros: (B ? [] : astillerosEn(p.x, p.y, sx + 30, sy + 30)).map(q => [q[0], q[1], 16]).concat(state.provs.filter(o => !o.sea && cerca(o.x, o.y, 40)).map(o => { const c = M ? M[o.id].city || M[o.id].capital : o.city || o.capital, q = c ? (M ? { x: o.x, y: o.y - 2 } : citySite(o)) : null, u = B ? [o.x,o.y+15] : campo0(o); return c ? [X(q.x), Y(q.y), (M ? 20 : cityR(o)) * CITY_SCALE * 1.25 * 2.8] : [X(u[0]), Y(u[1]), 30]; })),
      vias: B ? [] : buildRoads().flatMap(r => { const o = []; let t = []; for (const [x, y] of r.pts) { if (cerca(x, y, 40)) t.push([X(x), Y(y)]); else { if (t.length > 1) o.push(t); t = []; } } if (t.length > 1) o.push(t); return o; }),
      rios: (RIVPOLY || []).flatMap(o => wrapOffs(p.x - sx - 10, p.x + sx + 10).filter(d => o.x1 + d > p.x - sx - 6 && o.x0 + d < p.x + sx + 6 && o.y1 > p.y - sy - 6 && o.y0 < p.y + sy + 6).map(d => ({ path: o.path, x: p.x - d, y: p.y }))),
      caminos: B ? [] : buildRoads().flatMap(r => { const o = []; let t = []; for (const [x, y] of r.pts) { if (cerca(x, y, 8)) { const u = [X(x), Y(y)], v = t[t.length - 1]; if (!v || Math.hypot(u[0] - v[0], u[1] - v[1]) > 5) t.push(u); } else { if (t.length > 1) o.push(t); t = []; } } if (t.length > 1) o.push(t); return o; }) };
  }
  function campo(p, sitio) { // lo que rodea a la ciudad, tal como está en el mapa: bosques y caminos
    const R = cityR(p) * CITY_SCALE, sx = R * 2.1, sy = R * 1.42, cerca = (x, y, m) => Math.abs(x - sitio.x) < sx + m && Math.abs(y - sitio.y) < sy + m;
    return { sx, sy, d: 0.6, astilleros: astillerosEn(sitio.x, sitio.y, sx * 0.9, sy * 0.9).map(q => [q[0], q[1], q[2], q[3] === p.id]), muros: muros(sitio.x, sitio.y, sx, sy), bioma: (x, y) => bEn(sitio.x + x, sitio.y + y * CY), arboles: TERR.filter(t => /oak|pine|forest/.test(t.kind) && cerca(t.x, t.y, 12)).map(t => [t.x - sitio.x, (t.y - sitio.y) / CY, t.kind === 'pine' ? 'pino' : 'frondoso']),
      caminos: buildRoads().filter(r => r.ids.includes(p.id)).map(r => { const P = r.pts.map(q => [q[0] - sitio.x, (q[1] - sitio.y) / CY]); if (r.ids[0] !== p.id) P.reverse(); const o = []; for (const q of P) if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > 5) o.push(q); return o; }) };
  }
  const arma = (p, sigue, B) => p.tile ? CIUDAD.campo({ id: p.x * 31 + p.y | 0, owner: 'neutral', terrain: B ? tr2(p.L[0][0]) : p.L[0][0].terrain, b: {} }, sigue, abierto(p, B), p.mar ? fotos.ar || 'aldric' : B ? ((SEEDS[p.L[0][0].id]||[])[4] || 'neutral') : artOwner(p.L[0][0])) : CIUDAD.escena(p, sigue, campo);
  // ---------- de lejos: cada cuadro y cada ciudad viva se arma una sola vez, se le saca una foto y se suelta. La foto va en el fondo del mapa (paintBase), así mirar de lejos no cuesta más que antes ----------
  const CEL = innerWidth < 700 || matchMedia('(pointer: coarse)').matches, PPU = CEL ? 5 : 6, NIV = [1.25, 2.5, PPU], FOTOS = new Map(), TOPEF = CEL ? 5e7 : 1.6e8, MASC = new Map(); let bytes = 0, roto = false, saca = false, aire = 0, nuevas = [], abre = 0;
  const lejosOn = () => LEJOS && VIEW.style === 'clasico' && !roto && EMUNDO && playing && !GLOBE.on && !(window.CIUDAD && CIUDAD.on) && (LIGHT !== 'soft' || !!window.CAMPOYA);
  const nivelF = () => { const z = cam.z * Math.min(DPR, 2) * 0.75; return NIV.find(n => n >= z) || PPU; };
  const db = (() => { let d = null; const abre = () => d = d || new Promise(ok => { try { const q = indexedDB.open(window.M57?'valdmora-fotos-m57':'valdmora-fotos', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => ok(null); q.onsuccess = () => { const b = q.result; try { const st = b.transaction('f', 'readwrite').objectStore('f'), n = st.count(); n.onsuccess = () => { if (n.result <= 2600) return;
          // Recortar mundos anteriores primero, sin borrar la partida activa de golpe.
          const keys = st.getAllKeys();
          keys.onsuccess = () => {
            const actual = String(WSEED) + '|';
            const lista = keys.result.sort((a,b)=>Number(String(a).startsWith(actual))-Number(String(b).startsWith(actual)));
            for (const k of lista.slice(0,lista.length-2400)) st.delete(k);
          }; }; } catch (e) { } ok(b); }; } catch (e) { ok(null); } });
    return { lee: async k => { const b = await abre(); return b ? new Promise(ok => { try { const q = b.transaction('f').objectStore('f').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } }) : null; }, guarda: async (k, v) => { const b = await abre(); try { b && b.transaction('f', 'readwrite').objectStore('f').put(v, k); } catch (e) { } } }; })();
  const caja = p => { if (p.tile) return { x: p.x, y: p.y, sx: TX / 2 + SOBRA, sy: TY / 2 + SOBRA }; const s = citySite(p), R = cityR(p) * CITY_SCALE; return { x: s.x, y: s.y, sx: R * 2.1, sy: R * 1.42 }; };
  const claveF = p => { if (p.tile && !p.mar && G2 && modoF(p) === 2) return claveB(p); if (!p.tile) return (isReef(p.id) ? 'sumergida1/' : '') + claveCiudad(p); if (p.mar) return 'mar3'; const k = claveCampo(p), c = clima(p).join(); if (p.rv !== ROADS.sig) { p.rv = ROADS.sig; p.rn = buildRoads().filter(r => r.x1 > p.x - TX / 2 && r.x0 < p.x + TX / 2 && r.y1 > p.y - TY / 2 && r.y0 < p.y + TY / 2).length; } return k + '/' + c + '/' + p.rn; };
  function mascara(w, h, tile, u) { // el borde se funde: en los cuadros, solo la franja que pisa al vecino; en las ciudades, un óvalo ancho
    const k = [w, h, tile].join(); let m = MASC.get(k); if (m) return m; m = document.createElement('canvas'); m.width = w; m.height = h; const g = m.getContext('2d'), I = g.createImageData(w, h), b = SOBRA * u * 0.92;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a; if (tile) a = suave(0, b, Math.min(x, w - 1 - x)) * suave(0, b, Math.min(y, h - 1 - y)); else { const p = x / w * 2 - 1, q = y / h * 2 - 1; a = suave(0.97, 0.72, Math.pow(p * p * p * p + q * q * q * q, 0.25)); } I.data[(y * w + x) * 4 + 3] = a * 255; } g.putImageData(I, 0, 0); if (MASC.size > 24) MASC.clear(); MASC.set(k, m); return m;
  }
  function revela(f, im, n) { // deja la foto lista en el tamaño que pide el zoom
    const w = Math.max(2, Math.round(f.sx * 2 * n)), h = Math.max(2, Math.round(f.sy * 2 * n)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(mascara(w, h, f.tile, n), 0, 0);
    if (f.cv) { bytes -= f.cv.width * f.cv.height * 4; dropCv(f.cv); } if (!f.cv0 && !f.a1) { f.a = 0; f.t0 = -1; } f.cv0 = 1; f.cv = c; f.n = n; f.uso = T; bytes += w * h * 4; nuevas.push(f);
    if (bytes > TOPEF) for (const o of [...FOTOS.values()].filter(o => o.cv && o !== f && !o.mar && o.uso < T - 1).sort((a, b) => a.uso - b.uso)) { bytes -= o.cv.width * o.cv.height * 4; dropCv(o.cv); o.cv = null; if (bytes < TOPEF * 0.85) break; }
  }
  // cada foto entra con un fundido, y las que llegan juntas entran juntas: el mapa se enfoca de a poco en lugar de armarse por cuadros
  const sueltaF = f => { if (f.ant) { bytes -= f.ant.width * f.ant.height * 4; dropCv(f.ant); f.ant = null; } }, repinta = f => tintRects.push([f.x - f.sx, f.y - f.sy, f.x + f.sx, f.y + f.sy]); let entran = [];
  // Componer el lote una vez, fuera de pantalla. La mezcla se hace al
  // presentar los dos fondos completos, sin rasterizar cada paso del fundido.
  // La vista regional puede abarcar más de cien cuadros. Revelar sólo
  // anillos completos para no depender de la última esquina del mapa.
  const amplia = () => !CEL && viewW*viewH/(cam.z*cam.z) > 48*TX*TY;
  const anillo = (p,x,y) => Math.floor(Math.hypot(wdx(p.x-x),p.y-y)/TX);
  function presentar(visible, pendiente) {
    let cambia = false;
    entran = entran.filter(f => {
      if (!f.cv || FOTOS.get(f.id)!==f) return false;
      const enVista = visible(f);
      if (enVista && f.tile && pendiente(f)) return true;
      f.a = f.a1 = 1;
      f.t0 = 0;
      sueltaF(f);
      if (enVista) cambia = true;
      repinta(f);
      return false;
    });
    if (cambia) { BASE.loteMapa = true; needFrame = true; }
  }
  const idF = p => p.mar ? 'mar' + Math.abs(Math.round(p.x * 7 + p.y * 3)) % 3 : p.id, dibuja = b => window.createImageBitmap ? createImageBitmap(b) : new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); });
  async function agranda(f, n) {
    if (f.abriendo) return;
    f.abriendo = true; abre++;
    let im;
    try {
      const b = f.blob; im = await dibuja(b);
      if (f.cv) await esperaCamara(() => FOTOS.get(f.id) === f);
      if (FOTOS.get(f.id) === f && f.blob === b && (!f.cv || f.n < n)) revela(f, im, n);
    } catch { f.blob = null; f.key = ''; }
    finally { if (im && im.close) im.close(); f.abriendo = false; abre--; needFrame = true; }
  }
  async function esperaCamara(sigue) {
    while (moviendo && sigue() && performance.now() < reposo + 100) await new Promise(ok => setTimeout(ok, 50));
  }
  // Consultar las últimas vistas por separado: una ciudad nueva no bloquea las ya guardadas.
  let enProceso = null;
  const leyendo = new Set(), sinVista = new Set();
  // G2: toda clave de memoria lleva la partida y el jugador (sin gid, un id de sesión: nunca se reaprovecha tras recargar). Sin la flag, igual que antes.
  const SES = G2 ? Math.random().toString(36).slice(2) : '', quien = () => state ? (state.gid || 'sg' + SES) + '|' + state.player : '';
  const ultima = (p, id) => (G2 ? [WSEED, quien(), id] : [WSEED, id]).concat(!p.tile && isReef(p.id) ? 'sumergida1' : 'ultima').join('|');
  // G2: la nota de la última foto tomada mientras el lugar era VISIBLE, por partida y jugador. Va en la misma caché de fotos
  // (no en la partida guardada): tras recargar, lo explorado vuelve con esa foto si la nota no es posterior a la memoria B13.
  // Sin gid real no se guarda ni se lee nota: una partida sin identidad no puede heredar recuerdos de otra.
  const notaG2 = id => state && state.gid ? [WSEED, 'g2', quien(), id].join('|') : null;
  const anotaG2 = (nk, dk, c, t, b) => { if (nk) db.guarda(nk, { dk, t, b: b ? 1 : 0, c: { x: c.x, y: c.y, sx: c.sx, sy: c.sy } }); }; // nk se fija al empezar la foto: si luego cambia la partida, la nota va a la suya
  const vacia = () => { for (const f of FOTOS.values()) { sueltaF(f); if (f.cv) dropCv(f.cv); } FOTOS.clear(); sinVista.clear(); bytes = 0; nuevas = []; entran = []; consultadas.clear(); hechas.clear(); BASE.dirty = true; needFrame = true; };
  const horaOk = (p, t) => (p.tile ? p.L.map(o => o[0]).filter(q => q && q.id >= 0) : [p]).every(q => { const d = Niebla13.provincia(q.id); return d.status === 'visible' || (d.status === 'explored' && d.hora != null && d.hora >= t); });
  const consultadas = new Set(); let consultaDe = null;
  function recuerda(R) { // lo explorado a la vista: la foto congelada sigue nítida (se decodifica otra vez la misma, nunca se rehace)
    if (consultaDe !== state) { consultaDe = state; consultadas.clear(); hechas.clear(); }
    const n = nivelF();
    for (const p of R) {
      const id = idF(p), f = FOTOS.get(id);
      if (f) { f.uso = T; if (f.blob && (!f.cv || f.n < n) && abre < 2 && !f.abriendo) agranda(f, n); continue; }
      if (consultadas.has(id)) continue; consultadas.add(id); if (!notaG2(id)) hechas.add(id); const m = WSEED, st = state;
      const nk = notaG2(id), q = quien(); if (!nk) continue;
      db.lee(nk).then(async o => {
        if (!o || !o.dk || !o.c || q !== quien() || m !== WSEED || st !== state || FOTOS.has(id) || !lejosOn() || !g2() || vivoF(p) || !(o.b || horaOk(p, o.t))) return;
        const blob = await db.lee(o.dk); if (!blob || q !== quien() || m !== WSEED || st !== state || FOTOS.has(id) || vivoF(p)) return;
        const f = { id, key: '', vista: 1, recuerdo: 1, borde: !!o.b, tile: !!p.tile, mar: p.mar, ...o.c, blob, cv: null, n: 0, uso: T }; FOTOS.set(id, f); agranda(f, nivelF());
      }).finally(() => { if (m === WSEED && st === state && q === quien()) { hechas.add(id); fotos.revisa = 0; needFrame = true; } });
    }
  }
  function anticipa(L, x, y) {
    if (abre || leyendo.size || document.hidden) return;
    const m = WSEED, q = G2 ? quien() : '', candidatos = L.filter(p => !FOTOS.has(idF(p)) && !sinVista.has(idF(p)));
    if (!candidatos.length) return;
    const rango = p => Math.abs(wdx(p.x - x)) + Math.abs(p.y - y);
    candidatos.sort((a,b) => rango(a)-rango(b));
    for (const p of candidatos.slice(0, moviendo ? 1 : 2)) {
      const id = idF(p), k = ultima(p, id);
      if (leyendo.has(k) || id === enProceso) continue;
      leyendo.add(k);
      db.lee(k).then(async blob => {
        if (WSEED !== m || (G2 && quien() !== q) || !lejosOn() || FOTOS.has(id)) return;
        if (!blob) { sinVista.add(id); return; }
        const f = { id, key: '', vista: 1, tile: !!p.tile, mar: p.mar, ...caja(p), blob, uso: T };
        FOTOS.set(id, f);
        await agranda(f, moviendo ? NIV[0] : nivelF());
      }).finally(() => leyendo.delete(k));
    }
  }
  // Enviar la copia al trabajador libera la cámara mientras se comprime para IndexedDB.
  let codificador, secuencia = 0;
  const guardando = new Map();
  function cerrarCodificador() {
    codificador?.terminate();
    codificador = null;
    for (const fin of guardando.values()) fin(null);
    guardando.clear();
  }
  function preparaCodificador() {
    if (codificador !== undefined) return codificador;
    if (!window.Worker || !window.OffscreenCanvas || !OffscreenCanvas.prototype.transferToImageBitmap ||
        !OffscreenCanvas.prototype.convertToBlob) return codificador = null;
    const fuente = `onmessage = async ({data:[id, foto]}) => {
      let b = null;
      try {
        const cv = new OffscreenCanvas(foto.width, foto.height);
        cv.getContext('2d').drawImage(foto, 0, 0);
        b = await cv.convertToBlob({type:'image/jpeg', quality:.88});
      } catch {} finally { foto.close(); postMessage([id,b]); }
    }`;
    const url = URL.createObjectURL(new Blob([fuente], {type:'text/javascript'}));
    try {
      codificador = new Worker(url);
      codificador.onmessage = ({data:[id,b]}) => {
        const fin = guardando.get(id);
        guardando.delete(id);
        if (fin) fin(b);
      };
      codificador.onerror = codificador.onmessageerror = cerrarCodificador;
    } catch { cerrarCodificador(); }
    finally { URL.revokeObjectURL(url); }
    return codificador;
  }
  function guardaFoto(o, fin) {
    if (codificador && guardando.size < 2 && o.transferToImageBitmap) {
      const id = ++secuencia;
      let bitmap;
      try {
        bitmap = o.transferToImageBitmap();
        guardando.set(id, fin);
        codificador.postMessage([id, bitmap], [bitmap]);
        return;
      } catch {
        bitmap?.close();
        guardando.delete(id);
        cerrarCodificador();
        if (bitmap) return fin(null);
      }
    }
    if (o.convertToBlob) o.convertToBlob({type:'image/jpeg', quality:.88}).then(fin, () => fin(null));
    else o.toBlob(fin, 'image/jpeg', .88);
  }
  function enRadio(c) {
    const [x,y]=centro();
    return Math.abs(wdx(c.x-x)) <= viewW/(2*cam.z)+3*TX+c.sx &&
      Math.abs(c.y-y) <= viewH/(2*cam.z)+3*TY+c.sy;
  }
  // G1: las fotos con mar cambian de contrato (gastan el azar de los botes como la escena viva). Sólo esas se rehacen; el resto de la caché M57 sigue valiendo.
  // Por exceso: cualquier mar o costa en el vecindario del cuadro. El mar abierto ('mar3') no tiene cultivos ni monte y no cambia.
  const costaG1 = p => { if (p.mar) return false; if (!p.tile) return !!(p.coast || isReef(p.id)); if (p.g1 === undefined) p.g1 = state.provs.some(o => (o.sea || o.coast) && Math.abs(wdx(o.x - p.x)) < TX / 2 + 190 && Math.abs(o.y - p.y) < TY / 2 + 130); return p.g1; };
  async function retrata(p) {
    const t0 = performance.now(); let t1 = t0; saca = true; enProceso = idF(p); const m = WSEED, id = idF(p), q0 = G2 ? quien() : '', nk = G2 && !p.mar ? notaG2(id) : null, M = p.tile && !p.mar ? modoF(p) : 1, key = claveF(p), c = caja(p), sigue = () => m === WSEED && !!state && lejosOn() && cam.z <= CAMPO && (!!inicio || p.mar || enRadio(c)) && (p.mar || modoF(p) === M) && (!G2 || quien() === q0); sigue.foto = 1; let tG2 = state.time; /* G2: si se deja de ver a mitad de la foto, no se termina */ const dk = (G2 ? [m, 'g2', q0, id, key, PPU, costaG1(p) ? 'v2g1' : 'v2'] : [m, id, key, PPU, costaG1(p) ? 'v2g1' : 'v2']).join('|'), ult = ultima(p, id), pone = async (blob, im) => { const v = FOTOS.get(id), f = { id, key, tile: !!p.tile, mar: p.mar, ...c, blob, cv: null, n: 0, uso: T, borde: M === 2 }; if (v) { sueltaF(v); if (v.cv) f.ant = v.cv; } FOTOS.set(id, f); if (im) revela(f, im, nivelF()); else await agranda(f, nivelF()); return f; };
    let s = null, hecha = false; try {
      const g = await db.lee(dk); if (g) { if (sigue()) { await pone(g); anotaG2(nk, dk, c, state.time, M === 2); } hecha = true; db.guarda(ult, g); }
      else { const v = FOTOS.get(id); if (!sinVista.has(id) && !(v && v.cv) && !(v && v.vista)) { const o = await db.lee(ult); if (o) { if (sigue()) { const f = await pone(o); f.key = ''; f.vista = 1; } hecha = true; return; } } // la última foto de este lugar, aunque algo haya cambiado: se ve enseguida y se rehace después, sin que se note
 if (!CIUDAD.hay(p) && !p.tile) { FOTOS.set(id, { id, key, no: 1 }); hecha = true; return; } await esperaCamara(sigue); if (!sigue()) return; s = await arma(p, sigue, M === 2); tG2 = state.time; await esperaCamara(sigue); t1 = performance.now(); if (s === 'no') { falla = roto = true; s = null; return; } if (!s || !sigue()) return; s.r.site.x = c.x; s.r.site.y = c.y; for (const k of ['movil', 'gente', 'quietos', 'pasto', 'humo', 'aves']) if (s[k]) s[k] = []; // la foto va sin nada que se mueva: barcos, gente, animales, humo
        const w = Math.round(c.sx * 2 * PPU), h = Math.round(c.sy * 2 * PPU), z = Math.min(1, 1600 / w); if (!CIUDAD3.dibujar(s, { x: 0, y: 0, z: PPU * z, tropas: [] }, T, 0, 0, Math.round(w * z), Math.round(h * z))) return;
        const o = retrata.libre || (preparaCodificador() ? new OffscreenCanvas(1, 1) : document.createElement('canvas')); retrata.libre = null;
        if (o.width !== CIUDAD3.cv.width) o.width = CIUDAD3.cv.width;
        if (o.height !== CIUDAD3.cv.height) o.height = CIUDAD3.cv.height;
         const copia = o.getContext('2d'); copia.globalCompositeOperation = 'copy'; copia.drawImage(CIUDAD3.cv, 0, 0); const f = await pone(null, o); hecha = true; guardaFoto(o, b => { f.blob = b; if (!b && !f.cv) f.key = ""; if (!retrata.libre) retrata.libre = o; else dropCv(o); if (b) { db.guarda(dk, b); db.guarda(ult, b); anotaG2(nk, dk, c, tG2, M === 2); } }); }
    } catch (e) { console.error(e); mal(); } finally { if (s) { CIUDAD3.soltar(s); const van = CIUDAD3.podar(new Set([...visto.map(q => q.A), s.A])); if (van.length) for (const [i, q] of E) if (van.includes(q.A && q.A.raiz || q.A)) { CIUDAD3.soltar(q); E.delete(i); } } if (window.MEDIR) MEDIR.push([idF(p), Math.round(t0), Math.round(t1 - t0), Math.round(performance.now() - t1), s ? s.A.r : '-']); saca = false; enProceso = null; aire = performance.now() + (hecha ? (s && CEL && !inicio ? 12 : 0) : sigue() ? 500 : 0); needFrame = true;
      // Durante la carga no esperar al siguiente repintado del fondo para preparar otra pieza.
      if ((inicio || (amplia() && !moviendo && p.tile && !p.mar && !BASE.left)) && hecha && sigue() && !document.hidden) {
        const actual = inicio;
        setTimeout(() => { if (actual === inicio && !saca && sigue() && (actual || !moviendo)) fotos(); }, 0);
      } }
  }
  let cuadros = []; // los cuadros y ciudades del mapa entero, del mundo de turno
  let inicio = null;
  function entrada() {
    if (!activo() || !lejosOn() || NET || V3D.on) return;
    genShow();
    const intento = inicio = { partida: state };
    // No bloquear la partida si falla una descarga o se pierde el contexto gráfico.
    intento.timer = setTimeout(() => { if (inicio === intento) revelar(); }, 30000);
    fotos.revisa = 0;
    needFrame = true;
  }
  function revelar() {
    clearTimeout(inicio.timer);
    inicio = null;
    genHide();
    needFrame = true;
  }
  function fotos() {
    if (G2 && state && FOTOS.q !== quien()) { if (FOTOS.q !== undefined) vacia(); FOTOS.q = quien(); } // G2: otra partida u otro jugador no hereda ninguna imagen en memoria
    if (!lejosOn()) return; if (cuadros.m !== WSEED) { for (const f of FOTOS.values()) { sueltaF(f); if (f.cv) dropCv(f.cv); } FOTOS.clear(); sinVista.clear(); bytes = 0; nuevas = []; entran = []; cuadros = []; cuadros.m = WSEED; for (let j = 0; j < H / TY; j++) for (let i = 0; i < Math.round(W / TX); i++) cuadros.push(cuadro1(i, j)); }

    if (nuevas.length && !menuCovers() && performance.now() - (fotos.lote || 0) > 90) { fotos.lote = performance.now(); for (const f of nuevas) { if (f.t0 < 0) { if (inicio || f.mar) { f.a = f.a1 = 1; f.t0 = 0; sueltaF(f); } else { f.t0 = null; if (!entran.includes(f)) entran.push(f); continue; } } if (f.mar) { BASE.dirty = true; BASE.nuevoMar = true; } else repinta(f); } nuevas = []; needFrame = true; }
    // Las nuevas fotos quedan transparentes hasta completar la vista.
    if (!moviendo && entran.length) {
      const [cx, cy] = centro(), dx = viewW / (2 * cam.z), dy = viewH / (2 * cam.z);
      const visible = p => Math.abs(wdx(p.x - cx)) < dx + TX/2 && Math.abs(p.y - cy) < dy + TY/2;
      let limite = Infinity;
      const radial = amplia() && !inicio;
      for (const p of cuadros) {
        if (p.mar || !visible(p)) continue;
        const f = FOTOS.get(idF(p));
        if ((!f?.cv || f.t0 < 0) && !f?.no && p.L.some(o => known(o[0].id)) && modoF(p)) {
          limite = Math.min(limite, radial ? anillo(p,cx,cy) : 0);
          if (!limite) break;
        }
      }
      presentar(visible, f => anillo(f,cx,cy)>=limite);
    }
    if (!window.CIUDAD) { if (!fotos.q) { fotos.q = 1; cargaCiudad().then(() => { needFrame = true; }, () => { setTimeout(() => { fotos.q = 0; needFrame = true; }, 3000); }); } return; }
    if (cam.z > CAMPO || pide !== null) {
      // G2: al acercarse a una región fuera de visión, decodificar la MISMA
      // fotografía a su resolución original. No hay escena viva ni foto nueva.
      if (g2() && cam.z > CAMPO && pide === null && !moviendo && abre < 2) {
        const [x,y]=centro(), an=viewW/cam.z*.5, al=viewH/cam.z*.5;
        const cerca=p=>Math.abs(wdx(p.x-x))<an+TX&&Math.abs(p.y-y)<al+TY;
        const R=cuadros.filter(p=>!p.mar&&cerca(p)&&!vivoF(p)&&p.L.some(o=>known(o[0].id)));
        for(const p of state.provs)if(cerca(p)&&isCity(p)&&known(p.id)&&!isReef(p.id)&&!vivo13(p.id))R.push(p);
        recuerda(R);
      }
      return;
    }
    if (moviendo && performance.now() - (fotos.lectura || 0) < 120) return;
    fotos.lectura = performance.now();
    if (!inicio && fotos.revisa > performance.now() && fotos.pos === cam.x && fotos.alt === cam.y && fotos.zoom === cam.z) return;
    const [x, y] = centro(), an = viewW / cam.z * 0.5, al = viewH / cam.z * 0.5, n = nivelF(), quiere0 = p => p.tile ? p.mar || p.L.some(o => known(o[0].id)) : isCity(p) && known(p.id) && !isReef(p.id), R = [], quiere = p => quiere0(p) && (vivoF(p) || bordeF(p) || (R.push(p), false)); // G2: lo explorado va a R (sólo recuerdo)
    // Una franja adicional al detenerse. No competir con la entrada ni con los gestos.
    const margen = !inicio && !moviendo && !menuCovers() && !document.hidden &&
      performance.now() > reposo + 450 && !navigator.connection?.saveData && bytes < TOPEF * .82 ?
      Math.min(CEL ? 1 : 2, 1 + Math.floor((performance.now()-reposo-450)/1600)) : 0;
    const L = []; for (const p of cuadros) if (Math.abs(wdx(p.x - x)) < an + 90 + margen * TX && Math.abs(p.y - y) < al + 70 + margen * TY && quiere(p)) L.push(p); for (const p of state.provs) if (Math.abs(wdx(p.x - x)) < an + 60 + margen * TX && Math.abs(p.y - y) < al + 50 + margen * TY && quiere(p)) L.push(p);
    if (R.length) recuerda(R);
    if (inicio) {
      // Preparar la hoja propia antes de que el jugador se acerque por primera vez.
      if (!inicio.tropas && window.CIUDAD3?.listo && !navigator.connection?.saveData) {
        inicio.tropas = true;
        if (CIUDAD3.CON_TROPA.has(state.player)) CIUDAD3.hojaTropa(state.player);
      }
      const visibles = L.filter(p => {
        const c = caja(p);
        return Math.abs(wdx(c.x - x)) < an + (p.tile ? TX / 2 : c.sx) &&
          Math.abs(c.y - y) < al + (p.tile ? TY / 2 : c.sy);
      });
      const listas = visibles.filter(p => {
        const f = FOTOS.get(idF(p));
        return f && (f.no || (f.cv && f.a === 1 && f.key === claveF(p)));
      }).length;
      genAvance(listas / Math.max(1, visibles.length));
      // Pintar el fondo completo una sola vez detrás de la cortina.
      if (listas === visibles.length && !inicio.pintar) {
        inicio.pintar = true;
        BASE.dirty = true;
      }
      if (listas === visibles.length && !BASE.left && !BASE.dirty) revelar();
      else { L.length = 0; L.push(...visibles); needFrame = true; }
    }
    if (moviendo || saca) anticipa(L, x, y);
    if (moviendo || saca || CEL && BASE.enfoque > 0 && performance.now()-BASE.enfoque < 145) return;
    // Una vista de mayor resolución sirve al alejarse. Solo se descarta
    // por presión de memoria; acercarse otra vez no requiere decodificarla.
    const d = p => Math.hypot(wdx(p.x - x), p.y - y), falta = [];
    L.sort((a,b)=>d(a)-d(b));
    for (const p of L) {
      const f = FOTOS.get(idF(p)); if (f && f.cv && (f.n <= n || bytes < TOPEF * .9) && Math.abs(wdx(f.x-x)) <= an+f.sx && Math.abs(f.y-y) <= al+f.sy) f.uso = T; if (f && f.no) continue;
      const cerca = Math.abs(wdx(p.x-x)) < an+TX/2 && Math.abs(p.y-y)<al+TY/2;
      if (!cerca && !inicio && bytes>TOPEF*.85 && !p.mar) continue;
      const firma=claveF(p);
      if (!f || f.key !== firma || (!f.cv && !f.blob && !f.abriendo)) falta.push(p);
      if (f && f.blob && (!f.cv || f.n < n) && abre < 2 && f.key && f.key === firma) agranda(f, n);
    }
    const central = p => { if (p.mar) return false; const c = caja(p); return Math.abs(wdx(c.x - x)) <= c.sx * 0.86 && Math.abs(c.y - y) <= c.sy * 0.86; };
    if (falla) return;
    if (fotos.pre !== WSEED && falta.length) { fotos.pre = WSEED; const c = new Map(); for (const p of falta) if (!p.mar) { const q = artOwner(p.tile ? p.L[0][0] : p); c.set(q, (c.get(q) || 0) + 1); } [...c].sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(q => CIUDAD.adelanta(q[0])); }
    if (!falta.length) {
      fotos.pos = cam.x; fotos.alt = cam.y; fotos.zoom = cam.z;
      fotos.revisa = performance.now() + (abre ? 40 : 300);
      return;
    }
    fotos.revisa = 0;
    if (performance.now() < aire) { if (!fotos.w) fotos.w = setTimeout(() => { fotos.w = 0; needFrame = true; }, aire - performance.now() + 5); return; }
    const visible = p => Math.abs(wdx(p.x - x)) < an + TX / 2 && Math.abs(p.y - y) < al + TY / 2;
    const radial = amplia() && !inicio;
    const ar = p => p.mar ? fotos.ar || '-' : artOwner(p.tile ? p.L[0][0] : p), hayAgua = ['mar0', 'mar1', 'mar2'].some(i => FOTOS.get(i)), v = p => (visible(p) ? 0 : 5e5) + (!p.tile && p.capital && p.owner === state.player && !FOTOS.has(p.id) ? -3e5 : 0) + (central(p) ? -2e5 : 0) + (p.mar && !hayAgua && FOTOS.size ? -1e5 : 0) + (radial && p.tile && !p.mar ? 500*anillo(p,x,y) : 0) + d(p) + (ar(p) && ar(p) !== fotos.ar ? 160 : 0) + ((FOTOS.get(idF(p)) || {}).cv ? 1e4 : 0), p = falta.reduce((mejor, q) => { const coste = v(q); return coste < mejor.coste ? { q, coste } : mejor; }, { coste: Infinity }).q; if (leyendo.has(ultima(p,idF(p)))) { needFrame=true; return; }
    fotos.ar = ar(p) || fotos.ar; retrata(p); anticipa(L,x,y); // de a un reino por vez: cambiar de arte cuesta
  }
  // el color de cada reino, como un lavado que se junta en la frontera: con las fotos tapando el suelo pintado, así se sigue viendo de quién es cada tierra
  const TIN = { v: -1, cv: null };
  function tinte() {
    if (TIN.v === tintVer || !ownDist) return TIN.cv; TIN.v = tintVer; const w = GW >> 1, h = GH >> 1; if (!TIN.cv || TIN.cv.width !== w || TIN.cv.height !== h) { TIN.cv = document.createElement('canvas'); TIN.cv.width = w; TIN.cv.height = h; }
    const g = TIN.cv.getContext('2d', { willReadFrequently: true }), I = g.createImageData(w, h), d = I.data, ids = GEO.ids, C = (G2 && typeof mapa13 === 'function' ? mapa13() : state.provs).map(p => p.owner === 'neutral' || !F0(p.owner) ? null : F0(p.owner));
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) { const i = y * 2 * GW + x * 2, id = ids[i]; if (id < 0) continue; const c = C[id], s = id === selProv; if (!c) { if (s) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = 34; } continue; } const a = 0.1 + 0.45 * Math.pow(Math.max(0, 1 - ownDist[i] / 22), 1.6); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255 * a; if (s) { d[j] += (255 - d[j]) * 0.5; d[j + 1] += (255 - d[j + 1]) * 0.5; d[j + 2] += (240 - d[j + 2]) * 0.5; d[j + 3] = Math.max(d[j + 3], 60); } }
    g.putImageData(I, 0, 0); return TIN.cv;
  }
  const F0 = f => F[f] && F[f].rgb;
  function lamina(c, x0, y0, x1, y1) { // la llama paintBase para cada celda del fondo, en unidades del mapa
    if (!lejosOn() || cuadros.m !== WSEED) return; const L = [[], [], []], agua = ['mar0', 'mar1', 'mar2'].map(i => FOTOS.get(i)).find(f => f && f.cv);
    // Filas contiguas en orden de mapa. El eje horizontal puede cruzar la costura.
    const columnas = Math.round(W/TX);
    const ini = Math.max(0, Math.ceil((y0-SOBRA)/TY)-1)*columnas;
    const fin = Math.min(cuadros.length,(Math.floor((y1+SOBRA)/TY)+1)*columnas);
    for (let i=ini; i<fin; i++) {
      const p=cuadros[i];
      if (p.y + TY / 2 + SOBRA < y0 || p.y - TY / 2 - SOBRA > y1 || Math.abs(wdx(p.x - (x0+x1)/2)) > (x1-x0+TX)/2 + SOBRA) continue;
      let f = FOTOS.get(idF(p)); if (p.mar && !(f && f.cv)) f = agua; // el mar es siempre el mismo: con una foto ya se cubre todo
      if (p.mar || !f?.cv || f.a < 1) {
        const mar = p.mar ? f : agua;
        if (mar?.cv) L[0].push([p, mar]);
      }
      if (!p.mar && f?.cv) L[1].push([p, f]);
    }
    for (const p of state.provs) { const f = FOTOS.get(p.id); if (f && f.cv && isCity(p) && !isReef(p.id)) L[2].push([f, f]); }
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = moviendo ? 'low' : 'high';
    // Una sola base continua, también debajo de los bordes transparentes.
    c.fillStyle = '#2c6672';
    c.fillRect(x0, y0, x1-x0, y1-y0);
    // El mar cubre también las costas aún sin foto. El relieve y las ciudades
    // quedan encima, sin recortar el agua por los límites de cada zona.
    for (const G of L) {
      if (G === L[1]) previa(c, x0, y0, x1-x0, y1-y0);
      for (const [q, f] of G) for (const o of WRAP ? [-W, 0, W] : [0]) { const x = q.x + o - f.sx, y = q.y - f.sy; if (x < x1 && x + f.sx * 2 > x0 && y < y1 && y + f.sy * 2 > y0) { if (f.ant) c.drawImage(f.ant, x, y, f.sx * 2, f.sy * 2); c.globalAlpha = f.a; c.drawImage(f.cv, x, y, f.sx * 2, f.sy * 2); c.globalAlpha = 1; } }
    }
    // Mantener la lectura del bioma tras enfocar y retirarla al acercarse a los edificios.
    const peso = 1 - suave(0.65, 2.6, cam.z);
    if (peso > 0) { c.globalAlpha = peso * .36; previa(c, x0, y0, x1-x0, y1-y0); }
    const t = tinte(), a = (1 - .38*peso) * (1 - suave(CAMPO * 0.7, CAMPO, cam.z)); if (t && a > 0) { c.globalAlpha = a; c.drawImage(t, 0, 0, W, H); } c.restore();
  }
  // donde la foto todavía no llegó va una bruma pareja: el mapa ilustrado no se ve nunca (Emiliano 2026-12-29)
  // No es un color liso: es el mismo mundo desenfocado (el tono de cada tierra, los montes, las sierras y las ciudades), así cada foto que llega parece que enfoca y no que aparece un mosaico
  const BRUMA = { m: null, cv: null }, TONO = { arrecife: [43, 103, 111], bosque: [33, 91, 57], llanura: [163, 164, 78], costa: [202, 174, 106], colina: [164, 117, 59], montana: [105, 105, 119], nieve: [216, 232, 246], ceniza: [87, 62, 69] }; function bruma() {
    if (BRUMA.m === WSEED) return BRUMA.cv; BRUMA.m = WSEED; const w = GW >> 1, h = GH >> 1, c = BRUMA.cv = BRUMA.cv || document.createElement('canvas'), ids = GEO.ids, k = 12, a = GW / k | 0, b = GH / k | 0, m = document.createElement('canvas'), t = document.createElement('canvas'); c.width = m.width = w; c.height = m.height = h; t.width = a; t.height = b; const g = c.getContext('2d'), gm = m.getContext('2d'), gt = t.getContext('2d');
    const T0 = state.provs.map(p => { const q = TONO[p.ash > 0.5 ? 'ceniza' : p.snow > 0.5 ? 'nieve' : p.terrain] || TONO.llanura; return p.ash > 0.5 || p.snow > 0.5 ? q : p.trait === 'arido' ? [212,151,71] : p.trait === 'pantano' ? [49,110,95] : q; }), I = gt.createImageData(a, b), A = new Float32Array(a * b * 3), N = new Uint8Array(a * b); for (let i = 0; i < a * b; i++) { const v = T0[ids[((i / a | 0) * k + 6) * GW + (i % a) * k + 6]]; if (v) { N[i] = 1; A.set(v, i * 3); } }
    for (let i = 0; i < a * b; i++) { let r = 0, e = 0, z = 0, n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const X = i % a + x, Y = (i / a | 0) + y; if (X < 0 || Y < 0 || X >= a || Y >= b || !N[Y * a + X]) continue; const q = (Y * a + X) * 3; r += A[q]; e += A[q + 1]; z += A[q + 2]; n++; } if (n) { const peso = N[i] ? 0.65 : 0;
        I.data[i * 4] = r / n * (1-peso) + A[i*3]*peso;
        I.data[i * 4 + 1] = e / n * (1-peso) + A[i*3+1]*peso;
        I.data[i * 4 + 2] = z / n * (1-peso) + A[i*3+2]*peso; } else { I.data[i * 4] = 124; I.data[i * 4 + 1] = 118; I.data[i * 4 + 2] = 66; } I.data[i * 4 + 3] = 255; } gt.putImageData(I, 0, 0);
    const M = gm.createImageData(w, h); for (let y = 0, j = 3; y < h; y++) for (let x = 0; x < w; x++, j += 4) if (ids[y * 2 * GW + x * 2] >= 0) M.data[j] = 255; gm.putImageData(M, 0, 0); gm.globalCompositeOperation = 'source-in'; gm.imageSmoothingEnabled = true; gm.drawImage(t, 0, 0, w, h);
    gm.globalCompositeOperation = 'source-atop'; const u = w / W; for (const [re, col, rx, ry] of [[/peak|volc/, 'rgba(92,84,68,.42)', 11, 6], [/hill/, 'rgba(104,94,58,.30)', 8, 4], [/oak|pine|forest/, 'rgba(46,56,22,.38)', 5, 3.4]]) { gm.fillStyle = col; gm.beginPath(); for (const e of TERR) if (re.test(e.kind)) { const x = e.x * u, y = e.y * u; gm.moveTo(x + rx * u, y); gm.ellipse(x, y, rx * u, ry * u, 0, 0, 7); } gm.fill(); }
    // Relieve fijo, trazado una sola vez a partir de los accidentes del mundo.
    gm.save(); gm.scale(u, u);
    for (const e of TERR) {
      const x = e.x, y = e.y, r = Math.min(17, Math.max(4, e.w * .38));
      if (/peak|volc/.test(e.kind)) {
        gm.fillStyle = '#57545b'; gm.beginPath(); gm.moveTo(x-r,y); gm.lineTo(x,y-r); gm.lineTo(x+r,y); gm.fill();
        gm.fillStyle = '#bab49c'; gm.beginPath(); gm.moveTo(x-r,y); gm.lineTo(x,y-r); gm.lineTo(x-r*.22,y); gm.fill();
        gm.fillStyle = '#e7e6db'; gm.beginPath(); gm.moveTo(x-r*.34,y-r*.66); gm.lineTo(x,y-r); gm.lineTo(x+r*.36,y-r*.64); gm.fill();
      } else if (/pine|oak|forest/.test(e.kind)) {
        gm.fillStyle = '#163f30aa'; gm.beginPath(); gm.ellipse(x,y,4,3,0,0,7); gm.fill();
        gm.fillStyle = '#87a85d99'; gm.beginPath(); gm.ellipse(x-1,y-1,2.5,1.8,0,0,7); gm.fill();
      }
    }
    gm.lineWidth = 1.6; gm.strokeStyle = '#497f89'; gm.beginPath();
    for (const rio of RIVERS) rio.forEach(([x,y],i) => i ? gm.lineTo(x,y) : gm.moveTo(x,y));
    gm.stroke(); gm.restore();
    for (const p of state.provs) if (isCity(p) && known(p.id) && !isReef(p.id)) { gm.fillStyle = 'rgba(176,122,88,.75)'; const s = citySite(p), R = cityR(p) * CITY_SCALE * 0.8 * u; gm.beginPath(); gm.ellipse(s.x * u, s.y * u, R, R * CY, 0, 0, 7); gm.fill(); }
    g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.globalAlpha = 0.25; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(m, x, y); g.globalAlpha = 1; g.drawImage(m, 0, 0); dropCv(m); return c; }
  const enFoto = p => { if (isReef(p.id) || !lejosOn()) return 0; if (p.city || p.capital) { const f = FOTOS.get(p.id); return f && f.no ? 0 : 1; } return 1; };
  // La vista previa cubre el mundo completo. Las fotos nunca bloquean los controles.
  function telon() {
    const on = lejosOn() && !polView() && !valView();
    if (telon.on !== on) { BASE.dirty = true; telon.on = on; }
    if (on && telon.m !== WSEED) { bruma(); telon.m = WSEED; }
  }
  function previa(c, x, y, w, h) {
    const b = bruma(), x0 = Math.max(0, x), y0 = Math.max(0, y);
    const dx = Math.min(W, x + w) - x0, dy = Math.min(H, y + h) - y0;
    if (dx <= 0 || dy <= 0) return;
    c.drawImage(b, x0 * b.width / W, y0 * b.height / H, dx * b.width / W, dy * b.height / H, x0, y0, dx, dy);
  }
  let moviendo = false, reposo = 0;
  function gesto() {
    const t = performance.now();
    if (gesto.x !== cam.x || gesto.y !== cam.y || gesto.z !== cam.z) {
      if (gesto.m === WSEED) reposo = t + 135;
      gesto.m = WSEED; gesto.x = cam.x; gesto.y = cam.y; gesto.z = cam.z;
    }
    moviendo = t < reposo;
    if (moviendo) needFrame = true;
  }
  async function trae(p) { // arma la escena de una ciudad sin frenar el mapa
    const ab = !!p.tile, key = ab ? claveCampo(p) : claveCiudad(p); pide = p.id; let s = null;
    try { s = await arma(p, () => pide === p.id && !!state); if (s && s !== 'no') { s.campo = ab; if (ab) { s.r.site.x = p.x; s.r.site.y = p.y; } } } catch (e) { console.error(e); mal(); }
    if (pide === p.id) pide = null; if (!s) return; if (s === 'no') { falla = roto = true; return; }
    const v = E.get(p.id); s.key = key; s.pid = p.id; s.sitio = { x: s.r.site.x, y: s.r.site.y }; s.nace = v ? v.nace : T; s.uso = T; if (v) { if (!s.campo && s.poblar && v.alarma) CIUDAD3.hereda(s, v); CIUDAD3.soltar(v); } E.set(p.id, s); needFrame = true; { const viendo = new Set([s, ...visto].map(q => q.A)), van = CIUDAD3.podar(viendo); if (van.length) for (const [i, q] of E) if (van.includes(q.A && q.A.raiz || q.A)) { CIUDAD3.soltar(q); E.delete(i); } }
    while (E.size > MAX) { const q = [...E.values()].filter(o => o !== s).sort((a, b) => a.uso - b.uso)[0]; CIUDAD3.soltar(q); E.delete(q.pid); }
  }
  function busca() { // la ciudad más cercana al centro de la pantalla, y las de al lado
    if (pide !== null || saca || cam.z < ENTRA * 0.8) return; const [x, y] = centro(), an = viewW / cam.z * 0.5, al = viewH / cam.z * 0.5, cerca = (a, b) => Math.hypot(wdx(a.x - x), a.y - y) - Math.hypot(wdx(b.x - x), b.y - y);
    if (!window.CIUDAD) { if (!busca.q) { busca.q = 1; cargaCiudad().catch(mal); } return; }
    const L = state.provs.filter(p => Math.abs(wdx(p.x - x)) < an + 25 && Math.abs(p.y - y) < al + 20 && conviene(p)).sort(cerca).slice(0, 3);
    if (cam.z > CAMPO * 0.8 && (LIGHT !== 'soft' || window.CAMPOYA)) { const T = []; for (let i = Math.floor((x - an - SOBRA) / TX); i <= Math.floor((x + an + SOBRA) / TX); i++) for (let j = Math.max(0, Math.floor((y - al - SOBRA) / TY)); j <= Math.min(H / TY - 1, Math.floor((y + al + SOBRA) / TY)); j++) { const q = cuadro1(i, j); if ((q.mar || q.L.some(o => known(o[0].id))) && vivoF(q)) T.push(q); } L.push(...T.sort(cerca).slice(0, MAX - 1 - L.length)); }
    const p = L.find(q => { const s = E.get(q.id); if (s) s.uso = T; return !s || s.key !== (q.tile ? claveCampo(q) : claveCiudad(q)); }); if (p) trae(p);
  }
  // lo que se ve de un asedio en la ciudad: ciudad3.js esconde a la gente, prende los incendios y mueve las máquinas
  function sitiada(s) {
    if (T - (s.tsit || -9) < 0.4) { if (s.sit) s.sit.corre = state.speed > 0; return; } s.tsit = T; const p = P(s.pid), antes = s.sit; s.sit = null; if (!p || !canSee(p.id)) return;
    const L = wallMen(p), X = state.armies.filter(a => (a.at === p.id ? !a.path.length : p.breach && a.at === null && a.to === p.id && a.prog > 0.8) && hostile(a.f, p.owner) && LANDU.some(t => a.u[t] >= 0.5)), pelea = X.length && (p.siege || X.some(a => a.at === null) || p.battle && state.time - p.battle < 2); if (!L.length && !pelea) return;
    const Q = L.length ? L : X, j = Q.reduce((a, b) => count(b.u) > count(a.u) ? b : a), as = L.some(a => isAssault(a, p, L)), d = wallMax(p) ? Math.min(1, (p.wallDmg || 0) / wallMax(p)) : 1; let dir = antes ? antes.dir : -Math.PI / 2; if (L.length) { const [a, b] = local(s, ...dpos(j)); dir = Math.atan2(b, a); }
    s.sit = { f: j.f, dir, as, b: !L.length, d, eng: engSum(Q), n: L.length ? as ? 1 + Math.round(d * 5) : 0 : p.siege ? 6 : 4, corre: state.speed > 0, tapado: (a, b) => { for (const r of R.values()) if (r.s === s.pid && T - r.vez < 2) for (const q of r.bl) if (enBloque(q, a, b, 3)) return true; return false; } };
  }
  function limpia() { for (const s of E.values()) CIUDAD3.soltar(s); E.clear(); R.clear(); CUAD.clear(); pide = null; visto = []; }
  // vuelo de cámara hasta una ciudad; cualquier gesto del jugador lo corta
  let vuelo = null; Object.defineProperty(vuela, 'on', { get: () => !!vuelo }); const corta = () => { vuelo = null; }; for (const ev of ['pointerdown', 'wheel', 'keydown']) addEventListener(ev, corta, { capture: true, passive: true });
  function vuela(p) { if (viewW < 700) setSelMin(true); else { selProv = -1; renderPanel(); } calcPads(); const s = citySite(p), R = cityR(p) * CITY_SCALE; vuelo = { x: s.x, y: s.y, z: Math.min(CERCA * 0.5, Math.min((viewW - PADS.l - PADS.r) / (R * 2.3), (viewH - PADS.t - PADS.b) / (R * 1.6))), t: 0 }; needFrame = true; }
  function vuelta(dt) {
    vuelo.t += dt; const q = 1 - Math.exp(-dt * 4), k = cam.z, mx = PADS.l + (viewW - PADS.l - PADS.r) / 2, my = PADS.t + (viewH - PADS.t - PADS.b) / 2, x = cam.x + mx / k, y = cam.y + my / k;
    const nx = x + wdx(vuelo.x - x) * q, ny = y + (vuelo.y - y) * q; cam.z = Math.min(k * Math.pow(vuelo.z / k, q * 0.7), Math.max(k, tope(vuelo.x, vuelo.y))); cam.x = nx - mx / cam.z; cam.y = ny - my / cam.z; clampCam();
    if (vuelo.t > 25 || (Math.abs(Math.log(vuelo.z / cam.z)) < 0.01 && Math.hypot(wdx(vuelo.x - nx), vuelo.y - ny) * cam.z < 2)) vuelo = null; needFrame = true;
  }
  function tope(x, y) { const b = zMax(); let m = b; if (activo() && (LIGHT !== 'soft' || window.CAMPOYA)) return CERCA; // a cualquier lugar: lo que no se conoce lo tapa la niebla
    if (activo()) for (const s of E.values()) m = Math.max(m, b * Math.pow(CERCA / b, (s.campo ? suave(1, 0.9, lejos(s, x, y)) : suave(1, 0.6, lejos(s, x, y))))); return m; } // hasta dónde se puede acercar en ese lugar
  function iniciaMundo() {
    if (cuadro.mundo === WSEED) return;
    cuadro.mundo = WSEED; limpia(); moviendo = false; reposo = aire = 0;
    bFirma = ''; BD = null; fotos.revisa = 0;
  }
  // Mientras el jugador elige el tutorial se puede preparar el mapa sin mover el reloj.
  function preparaCapital() {
    const partida = state;
    function adelantar() {
      if (partida !== state || !playing || !menuCovers() || !activo() || !lejosOn() || document.hidden) return;
      iniciaMundo(); telon(); biomas(); fotos();
      if (FOTOS.size < 24) setTimeout(adelantar, 80);
    }
    requestAnimationFrame(adelantar);
  }
  function cuadro() { // una vez por cuadro, antes de dibujar el mapa
    const t = performance.now() / 1000, dt = Math.min(0.05, Math.max(0, t - antes)), real = (t - antes) * 1000; antes = t; T += dt; visto = [];
    iniciaMundo(); if (inicio && (inicio.partida !== state || !activo() || !lejosOn() || cam.z > CAMPO)) revelar(); if (!activo()) { moviendo = false; telon(); carteles(); return; } if (window.CIUDAD3 && CIUDAD3.perdido) { CIUDAD3.perdido = false; E.clear(); biomas.mal = true; if (CIUDAD3.caidas > 1) { falla = roto = true; limpia(); needFrame = true; return; } } // si la placa se cae dos veces, en ese aparato queda el mapa pintado
    if (noche !== aNoche) { noche += Math.max(-dt * 1.2, Math.min(dt * 1.2, aNoche - noche)); needFrame = true; }
    if (g2() && E.size) for (const [i, s] of E) { const q = s.campo ? CUAD.get(s.pid) : P(s.pid); if (q && !vivoF(q)) { CIUDAD3.soltar(s); E.delete(i); needFrame = true; } } // G2: al perder la visión, la escena viva se va
    if (vuelo) vuelta(dt); gesto(); telon(); if (!moviendo) { biomas(); if (!inicio && (cam.z > ENTRA || performance.now() > reposo + 700)) busca(); } fotos(); if (cam.z <= ENTRA) { carteles(); return; }
    const [mx, my] = centro(); for (const s of E.values()) if (fuerza(s) > 0 && Math.abs(wdx(s.sitio.x - mx)) < s.SX + viewW / cam.z / 2 && Math.abs(s.sitio.y - my) < s.SY + viewH / cam.z / 2) { s.uso = T; visto.push(s); if (!s.campo) sitiada(s); CIUDAD3.paso(s, dt, T); }
    visto.sort((a, b) => (b.campo ? 1 : 0) - (a.campo ? 1 : 0) || lejos(b, ...centro()) - lejos(a, ...centro()));
    TODOS.length = 0; sendas = 0; for (const s of [...visto].reverse()) tropas(s, Math.min(0.5, real / 1000));
    for (const s of visto) { const M = new Map(); for (const [f, q, x, y, S] of TODOS) { let v = q; if (S !== s) { const [a, b] = local(s, x, y); if (Math.abs(a) > s.SX * s.K || Math.abs(b) > s.SY * s.K / CY) continue; v = [q[0], q[1], q[2], a, b, q[5], q[6]]; } let L = M.get(f); if (!L) M.set(f, L = []); L.push(v); } s.tropas = [...M]; }
    if (R.size > 60) for (const [i, r] of R) if (T - r.vez > 20 && !state.armies.some(a => a.id === i)) R.delete(i);
    if (visto.length && real < 400) { len = len * 0.94 + real * 0.06; if (len > 55 && esc > 0.5) { esc *= 0.8; len = 25; } } carteles();
  }
  // ---------- tropas a escala real: pelotones de 7 o 10 soldados, formados en bloques o en columna si marchan ----------
  const TODOS = [], FIG = { lan: 'lancero', arq: 'arquero', gua: 'guardia', cab: 'caballero',
    // Representaciones provisionales: siempre en la lámina del reino del ejército.
    exp: 'caballero', bal: 'arquero', amo: 'caballero', cpe: 'caballero', cle: 'guardia'
  }, PERFIL = { exp: 1, bal: 2, amo: 3, cpe: 4, cle: 5 }, FILA = { gua: 0, lan: 1, arq: 2, cab: 3, exp: 4, bal: 5, amo: 6, cpe: 7, cle: 8 }, R = new Map();
  const nada = a => RACE(a.f) === 'triton'; // los tritones cruzan el agua nadando
  const conTropa = a => CIUDAD3.CON_TROPA.has(a.f) && (!inGar(a) || tacOf(a)) && (!afloat(a) || nada(a)) && LANDU.some(t => a.u[t] >= 0.5);
  function bloquesDe(a) { // [{ t, n, h, cols, esp, w, l }] en metros
    const u = LANDU.filter(t => a.u[t] >= 0.5).map(t => [t, Math.ceil(a.u[t])]).sort((p, q) => FILA[p[0]] - FILA[q[0]]), o = [];
    for (const [t, n] of u) { const m = TAC_JIN[t], h = figurasPeloton(t, n), ex = m ? 1.7 : TAC_TIRO[t] ? 1.35 : 1.05, ey = m ? 3.3 : TAC_TIRO[t] ? 1.7 : 1.35, cols = Math.max(4, Math.ceil(Math.sqrt(h * 2.2 * ey / ex))); o.push({ t, n, h, cols, ex, ey, w: cols * ex, l: Math.ceil(h / cols) * ey }); }
    return o;
  }
  const enBloque = (b, a, y, m) => { const x = a - b.a, z = y - b.b; return Math.abs(x * b.fb - z * b.fa) < b.w / 2 + m && Math.abs(x * b.fa + z * b.fb) < b.l / 2 + m; };
  // en qué escena cae un punto del mapa: manda la ciudad, y si no, el cuadro de campo que lo tiene en su centro
  const duenia = (x, y) => { let q = null; for (const s of visto) { if (s.campo) { if (!q && Math.abs(wdx(x - s.sitio.x)) <= TX / 2 && Math.abs(y - s.sitio.y) <= TY / 2) q = s; } else if (lejos(s, x, y) <= 0.8) return s; } return q; };
  const local = (s, x, y) => [wdx(x - s.sitio.x) * s.K, -(y - s.sitio.y) * s.K / CY];
  const donde = (s, a, b) => { const x = s.sitio.x + a / s.K, y = s.sitio.y - b * CY / s.K, S = duenia(x, y); return S === s ? [s, a, b] : S ? [S, ...local(S, x, y)] : null; };
  const ajenos = (s, r) => [...R.values()].filter(q => q !== r && q.s === s.pid && !q.marcha).flatMap(q => q.bl);
  // el lugar fijo del ejército acampado, aunque su marca todavía se esté corriendo
  const base = a => { const d = DISP.get(a.id); return d && d.tx != null && (a.at !== null || cercando(a)) ? [d.tx, d.ty] : dpos(a); };
  const macizo = (s, a, b) => { const D = donde(s, a, b); return !!D && !!D[0].poblar.pisa && D[0].poblar.pisa(D[1], D[2]); }; // edificio, cerro o muralla
  const vado = (s, a, b) => { const D = donde(s, a, b); return !!D && D[0].poblar.dw(D[1], D[2]) < 0.8 && D[0].poblar.dk(D[1], D[2]) > 3; };
  const cruza = (s, a, b, x, y) => { const n = Math.ceil(Math.hypot(x - a, y - b) / 1.2); for (let i = 1; i < n; i++) { const u = a + (x - a) * i / n, v = b + (y - b) * i / n; if (macizo(s, u, v) || vado(s, u, v)) return true; } return false; };
  function senda(s, S, F) { // el camino más corto a pie entre edificios y por las puertas (en metros de la escena)
    const C = 2.4, M = 70, x0 = Math.min(S[0], F[0]) - M, y0 = Math.min(S[1], F[1]) - M, w = Math.ceil((Math.abs(S[0] - F[0]) + 2 * M) / C), h = Math.ceil((Math.abs(S[1] - F[1]) + 2 * M) / C); if (w * h > 60000) return null;
    const N = w * h, g = new Float32Array(N).fill(1e9), pv = new Int32Array(N).fill(-1), mal = new Uint8Array(N), cel = q => Math.floor((q[1] - y0) / C) * w + Math.floor((q[0] - x0) / C), pt = i => [x0 + (i % w + 0.5) * C, y0 + (((i / w) | 0) + 0.5) * C], s0 = cel(S), t0 = cel(F), tx = t0 % w, ty = (t0 / w) | 0, H = [], est = i => Math.hypot(i % w - tx, ((i / w) | 0) - ty);
    const push = e => { H.push(e); let i = H.length - 1; while (i) { const j = (i - 1) >> 1; if (H[j][0] <= H[i][0]) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } }, pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[i], H[m]] = [H[m], H[i]]; i = m; } } return t; };
    g[s0] = 0; push([est(s0), s0, 0]); while (H.length) { const [, i, c] = pop(); if (c > g[i] + 0.01) continue; if (i === t0) break; const x = i % w, y = (i / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const j = ny * w + nx; if (!mal[j]) { const q = pt(j); mal[j] = macizo(s, ...q) || vado(s, ...q) ? 2 : 1; } if (mal[j] === 2 && j !== t0) continue; const d = c + (dx && dy ? 1.414 : 1); if (d < g[j] - 1e-3) { g[j] = d; pv[j] = i; push([d + est(j), j, d]); } } }
    if (g[t0] > 1e8) return null; const L = []; for (let i = t0; i >= 0; i = pv[i]) L.push(pt(i)); L.reverse(); L[0] = S; L[L.length - 1] = F; const o = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 50); while (j > i + 1 && cruza(s, ...L[i], ...L[j])) j--; o.push(L[j]); i = j; } return o;
  }
  let sendas = 0; // como mucho dos por cuadro
  function guia(s, r) { // para cada tropa que tiene que ir lejos y tiene algo en medio, por dónde ir
    for (const b of r.bl) { if (b.vt && T - b.vt < 2.5 && b.va && Math.hypot(b.va[0] - b.a, b.va[1] - b.b) < 6) continue; let x = 0, y = 0, n = 0; for (const g of r.G) if (g.bl === b && g.a === g.a) { x += g.a; y += g.b; n++; } if (!n) continue; x /= n; y /= n; if (Math.hypot(x - b.a, y - b.b) < 7) { b.vias = null; continue; }
      if (sendas >= 2) return; sendas++; b.vt = T; b.va = [b.a, b.b]; b.vias = cruza(s, x, y, b.a, b.b) ? senda(s, [x, y], [b.a, b.b]) : null; b.vn = (b.vn || 0) + 1; }
  }
  function esquiva(s, g, x, y, l, p, dt) { // un paso hacia allá sin meterse en nada; si hay algo, lo bordea por el mismo lado
    const ux = x / l, uy = y / l, q = Math.max(p, 0.8), libre = (c, z) => !macizo(s, g.a + (ux * c - uy * z) * q, g.b + (ux * z + uy * c) * q); if (libre(1, 0)) { g.tr = Math.max(0, (g.tr || 0) - dt); if (!g.tr) g.la = 0; return [ux, uy]; }
    if (macizo(s, g.a, g.b) || (g.tr || 0) > 9) return [ux, uy]; if (l < 3.5) return null; g.tr = (g.tr || 0) + dt; const L = g.la || (g.z > 0 ? 1 : -1); for (const k of [L, -L]) for (const an of [0.55, 1.1, 1.6, 2.1]) { const c = Math.cos(an), z = Math.sin(an) * k; if (libre(c, z)) { g.la = k; return [ux * c - uy * z, ux * z + uy * c]; } } return null;
  }
  function sirve(s, b, q, otros, L) { // ¿entra la tropa en ese lugar? q: qué tan exigente es (0 nada debajo, 1 firme, 2 bajo los árboles, 3 también pisa sembrados)
    if (q < 2 && s.poblar.arboles.some(e => enBloque(b, e[0], e[1], 1.6))) return false;
    for (let i = -1; i <= 1.001; i += Math.min(1, 7 / b.w)) for (let j = -1; j <= 1.001; j += Math.min(1, 7 / b.l)) { const u = i * b.w / 2, v = j * b.l / 2, A = b.a + b.fb * u + b.fa * v, B = b.b - b.fa * u + b.fb * v, D = donde(s, A, B); if (!D) return false; const [S, a1, b1] = D, o = S.poblar; if (b.pv != null && provAt(s.sitio.x + A / s.K, s.sitio.y - B * CY / s.K) !== b.pv) return false; // nadie queda del otro lado de la muralla
      if (o.dm(a1, b1) < 7 || o.dw(a1, b1) < 4 || !(q > 2 || (q ? o.firme(a1, b1) : o.libre(a1, b1))) || (q < 2 && o.dk(a1, b1) < 3.5) || otros.some(e => enBloque(e, A, B, 2.5)) || L.some(e => e !== b && e.ok && enBloque(e, A, B, 2))) return false; } return true;
  }
  // el jugador puede mandar cada tropa a otro lugar dentro de este radio (en unidades del mapa) alrededor de su ejército
  const radio = a => radio0(a) * (genSk(a, 'don') ? 1.6 : 1), radio0 = a => { const s = visto.find(q => q.pid === (R.get(a.id) || {}).s); return s && !s.campo && lejos(s, ...dpos(a)) < 0.5 ? Math.max(46, s.poblar.Rm / s.K + 26) : 46; };
  function ordena(L) { // infantería adelante, tiradores detrás, jinetes al costado
    const pie = L.filter(b => b.t !== 'arq' && b.t !== 'cab'), tir = L.filter(b => b.t === 'arq'), cab = L.filter(b => b.t === 'cab'), ancho = l => l.reduce((q, b) => q + b.w + 4, -4), hondo = Math.max(0, ...pie.map(b => b.l)), W0 = Math.max(ancho(pie), ancho(tir), 0);
    const pon = (l, atras) => { let u = -ancho(l) / 2; for (const b of l) { b.u = u + b.w / 2; b.v = -atras - b.l / 2; u += b.w + 4; } }; pon(pie, 0); pon(tir, pie.length ? hondo + 4 : 0); cab.forEach(b => { b.u = W0 ? W0 / 2 + 5 + b.w / 2 : 0; b.v = -b.l / 2; });
  }
  const puesto = (b, q) => { const fi = Math.floor(q / b.cols), en = Math.min(b.cols, b.h - fi * b.cols); return [(q % b.cols - (en - 1) / 2) * b.ex + (fi % 2) * b.ex * 0.3, b.l / 2 - (fi + 0.5) * b.ey]; };
  const acampa = a => { const r = R.get(a.id); return r && !r.marcha && r.at === a.at && r.bl.length && !(DISP.get(a.id) || {}).moving ? r : null; };
  const campoT = T => [T.o[0], T.o[1]], enMapaT = (T, b) => [T.o[0] + b[0], T.o[1] + b[1] * CY]; // batalla en vivo (tacStep en index.html): del campo al mapa
  const enTierra = (s, b, q, T) => { const pose = poseTactica(q); b.avanza = pose !== q && (Math.hypot(q[0]-pose[0], q[1]-pose[1]) > 0.001); [b.a, b.b] = local(s, ...enMapaT(T, pose)); b.fa = Math.cos(pose[2]); b.fb = -Math.sin(pose[2]); b.fl = q[3]; b.eng = q[4]; b.est = tacHuye(q) ? 'h' : q[7] > 0.35 ? 'c' : T.m && T.m[b.t] === 'agu' ? 'a' : ''; b.ok = 1; };
  function sitioDe(a) { const V = tacOf(a) || preparacion(a); if (V) { const L = Object.keys(V.b); if (L.length) { const [x, y] = dpos(a), q = L.map(k => enMapaT(V, poseTactica(V.b[k]))); return [wdx(q.reduce((u, v) => u + v[0], 0) / L.length - x), q.reduce((u, v) => u + v[1], 0) / L.length - y]; } } const r = acampa(a); if (!r) return null; const [x, y] = dpos(a), n = r.bl.reduce((q, b) => q + b.h, 0), [cx, cy] = aMapa(r, r.bl.reduce((q, b) => q + b.a * b.h, 0) / n, r.bl.reduce((q, b) => q + b.b * b.h, 0) / n, x); return [cx - x, cy - y]; } // dónde está parado, medido desde su provincia: es el mismo a cualquier zoom
  function forma(s, a, r) { // acampado: cada tropa en su lugar, en terreno libre y sin pisar a las demás
    const o = s.poblar, K = s.K, [x, y] = base(a), pv = MUR().some(q => q.e.a === a.at || q.e.b === a.at) ? a.at : null, pa = wdx(x - s.sitio.x) * K, pb = -(y - s.sitio.y) * K / CY, propia = a.f === s.duenio, en = Math.hypot(pa, pb) < o.Rm * 0.9; let an;
    const cer = cercando(a), [ex, ey] = cer ? [0, 0] : EJER.estima(a), ca0 = pa + ex * K, cb0 = pb - ey * K / CY; let ca = ca0, cb = cb0; an = cer ? Math.atan2(-pb, -pa) : en ? Math.atan2(cb, ca) : -Math.PI / 2; // arranca donde ya se veía de lejos, así no se corre al acercarse
    const fr = cer || propia || !en ? 1 : -1, fa = Math.cos(an) * fr, fb = Math.sin(an) * fr, L = r.bl; ordena(L);
    const otros = ajenos(s, r), fijo = a.pos && a.pos.at === a.at ? a.pos : {};
    for (const b of L) { const f = fijo[b.t]; b.pv = pv; b.ok = f ? 1 : 0; if (f) { b.a = f[0] * K + pa; b.b = -f[1] * K / CY + pb; b.fa = Math.cos(f[2]); b.fb = Math.sin(f[2]); } } let ja = 0, jb = 0; // cada tropa busca cerca de donde quedó la anterior
    const arr = nada(a) && isReef(a.at), mar = nada(a) && (arr || o.dw(pa, pb) < 0.8); // en el agua entran en cualquier lado; junto a una ciudad del arrecife, del lado de afuera de la muralla
    if (arr) for (let i = 0; i < 40 && L.some(b => [0, b.h >> 1, b.h - 1].some(q => { const [u, v] = puesto(b, q), X = ca + fb * (b.u + u) + fa * (b.v + v), Y = cb - fa * (b.u + u) + fb * (b.v + v); return o.dw(X, Y) > 0.6 || o.dm(X, Y) < 7; })); i++) { ca += Math.cos(an) * 5; cb += Math.sin(an) * 5; }
    for (const b of L) { if (b.ok) continue; if (mar) { b.fa = fa; b.fb = fb; b.a = ca + fb * b.u + fa * b.v; b.b = cb - fa * b.u + fb * b.v; b.ok = 1; continue; } b.fa = fa; b.fb = fb; const a0 = ca + fb * b.u + fa * b.v + ja, b0 = cb - fa * b.u + fb * b.v + jb; bus: for (const [q, G] of [[0, 14], [1, 20], [0, 60], [1, 100], [2, 140]]) for (let g = 0; g < G; g += 4) for (let i = 0, n = g ? Math.ceil(g * 0.9) + 4 : 1; i < n; i++) { const t = i / n * 6.2832; b.a = a0 + Math.cos(t) * g; b.b = b0 + Math.sin(t) * g; if (sirve(s, b, q, otros, L)) { b.ok = 1; ja += (b.a - a0) * 0.7; jb += (b.b - b0) * 0.7; break bus; } } }
    r.bl = L.filter(b => b.ok);
  }
  // los que caen en batalla quedan tendidos un rato donde peleaban
  const CAIDOS = [];
  function caen(s, a, G, n) { const L = G.filter(g => g.a === g.a && g.bl && g.bl.eng); if (!L.length) return; const f = Math.min(1, 60 / n); for (let i = 0; i < n; i++) { if (Math.random() > f) continue; const g = L[Math.random() * Math.min(L.length, L.length * 0.7) | 0], [x, y] = [s.sitio.x + g.a / s.K, s.sitio.y - g.b * CY / s.K]; CAIDOS.push([a.f, FIG[g.bl.t] || 'lancero', x, y, g.d, T]); } while (CAIDOS.length > 400) CAIDOS.shift(); }
  function tropas(s, dt) { // mueve a los soldados de esta escena y arma la lista para dibujar
    const K = s.K, o = s.poblar, sal = new Map(); s.duenio = s.campo ? null : P(s.pid).owner; s.lista = [];
    for (const a of [...visArmies(), ...tacMil().filter(m => canSee(m.at))]) { if (!conTropa(a)) continue; const VT = tacOf(a) || preparacion(a), [x, y] = VT ? campoT(VT) : dpos(a), pa = wdx(x - s.sitio.x) * K, pb = -(y - s.sitio.y) * K / CY; if (duenia(x, y) !== s || !CIUDAD3.hojaTropa(a.f)) continue; const r0 = R.get(a.id); if (r0 && r0.vez === T && r0.s !== s.pid) continue; // si dos escenas se pisan, lo dibuja una sola
      const V = VT, d = DISP.get(a.id) || {}, m = !!d.moving && !V, com = LANDU.map(t => a.u[t]>=.5 ? Math.ceil(a.u[t]) : 0).join(), ciu = a.at !== null && !m && conviene(P(a.at)); if (!V && ciu && !r0 && !visto.some(q => q.pid === a.at)) continue; const clave = (ciu ? 'c' + Math.round(cityR(P(a.at)) / 4) : '') + '|' + com + '|' + a.at + '|' + m + '|' + a.f + '|' + (V ? 'V' : a.pos ? JSON.stringify(a.pos) : '') + (a.esp ? a.esp.join() : ''); let r = r0;
      if (!r) { r = { s: s.pid, G: null, ras: [] }; R.set(a.id, r); }
      if (r.s !== s.pid) { const cx = wdx(r.sx - s.sitio.x), cy = r.sy - s.sitio.y, k0 = r.K, pasa = (u, v) => [(cx + u / k0) * K, -(cy - v * CY / k0) * K / CY]; if (r.G) for (const g of r.G) [g.a, g.b] = pasa(g.a, g.b); r.ras = r.ras.map(q => pasa(...q)); for (const b of r.bl) { [b.a, b.b] = pasa(b.a, b.b); } r.s = s.pid; r.K = K; r.sx = s.sitio.x; r.sy = s.sitio.y; }
      if (r.clave !== clave) { r.clave = clave; r.marcha = m; r.at = a.at; r.bl = bloquesDe(a); if (V) r.bl = r.bl.filter(b => V.b[b.t] && (enTierra(s, b, V.b[b.t], V), 1)); else if (!m) forma(s, a, r); const n = r.bl.reduce((q, b) => q + b.h, 0), G = r.G || [];  r.cut = a.cut; r.nuevo = !r.G; r.larga = r.larga && m || r.nuevo; r.G = G; G.length = Math.min(G.length, n); while (G.length < n) G.push({ a: NaN, b: 0, f: Math.random() * 10, d: 0 }); let i = 0; r.bl.forEach(b => { for (let q = 0; q < b.h; q++) { const g = G[i++]; g.bl = b; g.i = q; g.z = (Math.sin(i * 91.7) * 4375.5) % 1; g.y = (Math.sin(i * 47.3) * 9341.7) % 1; } }); }
      if (V) for (const b of r.bl) if (V.b[b.t]) { enTierra(s, b, V.b[b.t], V); let visual;
        if(costaPiloto37&&V.ciudad14!=null&&costa37(P(V.ciudad14))){
          visual=q=>{const x=V.o[0]+q[0],y=V.o[1]+q[1]*CY,[u,v]=local(s,x,y),D=donde(s,u,v);if(!D)return true;const [S,X,Y]=D;return (S.poblar.dw(X,Y)>=.8||S.campo&&!wetAt(x,y)||S.puente&&Math.abs(X-S.puente[0])<9&&Math.abs(Y-S.puente[1])<5)&&!S.poblar.pisa?.(X,Y);};visual.key=s.pid+'|'+visto.map(v=>v.pid+':'+v.K+':'+v.nace).sort().join(',');
        }
        const puestos=formacion37(a,b.t,V,V.b[b.t],visual); b.puestos37=puestos&&puestos.length===b.h?puestos:null;b.visual37=visual;
      }
      r.vez = T; r.a = pa; r.b = pb; const ras = r.ras, u = ras[0]; if (m && (!u || Math.hypot(u[0] - pa, u[1] - pb) > 1.2)) { ras.unshift([pa, pb]); if (ras.length > 400) ras.pop(); } if (!m) ras.length = 0;
      const col = r.G.length > 320 ? 8 : 5; let av = 0, tr = 0, La = pa, Lb = pb, seg = 0; const hx = d.hx || 0, hy = -(d.hy || 0) / CY, dir0 = [];
      // Cada fila toma su distancia exacta sobre la polilínea, incluso si
      // varias filas caen en el mismo tramo durante un fotograma largo.
      let ux = hx, uy = hy;
      const camino = q => {
        while (seg < ras.length && tr < q) {
          const e = ras[seg++], dx = La - e[0], dy = Lb - e[1], l = Math.hypot(dx, dy);
          if (l > 1e-6) { ux = dx / l; uy = dy / l; }
          tr += l; La = e[0]; Lb = e[1];
        }
        const h = Math.hypot(ux, uy) || 1;
        ux /= h; uy /= h;
        const f = q - tr, X = La - ux * f, Y = Lb - uy * f, D = donde(s, X, Y), pu = D && (D[0].puertas || []).length ? Math.min(...D[0].puertas.map(e => Math.hypot(e.a - D[1], e.b - D[2]))) : 99; return [X, Y, ux, uy, pu < 13 ? 0.62 : 1]; }; if (!m && !V) guia(s, r);
      let nb = null, fila = -1, pos = null, L = sal.get(a.f); if (!L) sal.set(a.f, L = []); r.ca = r.cb = 0; let vis = 0; const orden = m ? r.G.slice().sort((p, q) => (q.bl.t === 'cab') - (p.bl.t === 'cab')) : r.G;
      for (const g of orden) { const b = g.bl; let ta, tb, fa = b.fa, fb = b.fb;
        if (m) { const c = b.t === 'cab' ? 3 : col, fi = Math.floor(g.i / c), l = b.t === 'cab' ? 3.4 : 1.5; if (nb !== b) { if (nb) av += 3; nb = b; fila = -1; } if (fi !== fila) { fila = fi; av += l; pos = camino(av); } if (!pos) { ta = g.a; tb = g.b; fa = Math.cos(g.d * 0.7854); fb = Math.sin(g.d * 0.7854); } else { const la = ((g.i % c - (c - 1) / 2) * (b.t === 'cab' ? 1.5 : 1) + g.z * 0.15) * pos[4]; fa = pos[2]; fb = pos[3]; ta = pos[0] + fb * la + g.z * 0.12; tb = pos[1] - fa * la; if (macizo(s, ta, tb)) { ta = pos[0]; tb = pos[1]; } } }
        else { const fi = Math.floor(g.i / b.cols), en = Math.min(b.cols, b.h - fi * b.cols), v = b.l / 2 - (fi + 0.5) * b.ey + g.z * b.ey * 0.2, uu = (g.i % b.cols - (en - 1) / 2) * b.ex + g.y * b.ex * 0.2 + (fi % 2) * b.ex * 0.3; ta = b.a + fb * uu + fa * v; tb = b.b - fa * uu + fb * v; }
        // B37 piloto: un pelotón se acomoda en los huecos reales de una ciudad costera.
        // No reducir figuras; distribuirlas sobre las posiciones de suelo calculadas.
        if(V && b.puestos37){const q=b.puestos37[g.i];if(q){[ta,tb]=local(s,V.o[0]+q[0],V.o[1]+q[1]*CY);}}
        if (g.a !== g.a || r.nuevo) { g.a = ta; g.b = tb; } let x = ta - g.a, y = tb - g.b, l = Math.hypot(x, y); if (!m && !V && b.vias && l > 6) { if (g.vn !== b.vn) { g.vn = b.vn; g.w = 0; } while (g.w < b.vias.length - 1 && Math.hypot(b.vias[g.w][0] - g.a, b.vias[g.w][1] - g.b) < 4) g.w++; if (g.w < b.vias.length - 1) { x = b.vias[g.w][0] + g.z - g.a; y = b.vias[g.w][1] + g.y - g.b; l = Math.max(l, Math.hypot(x, y)); const h = Math.hypot(x, y) || 1; x *= l / h; y *= l / h; } } const p = l > 0.02 ? Math.min(l, dt * (V ? state.speed > 0 ? Math.min(18, (0.8 + l * 0.16) * Math.max(1, state.speed)) : 0 : m ? 2 + l * 1.4 : Math.min(9, 0.9 + l * 0.48))) : 0; let quieto = false; if(V&&b.puestos37){
          // No saltar entre dos asignaciones de fila: seguir la meta por tramos
          // cortos libres. Mantener la pausa y conservar cada figura.
          if(state.speed>0&&l>.02){const [gx,gy]=aMapa(r,g.a,g.b,V.o[0]),desde=[wdx(gx-V.o[0]),(gy-V.o[1])/CY],meta=b.puestos37[g.i],avance=Math.min(l,dt*Math.min(90,14+l*1.8)*Math.max(1,state.speed))/K,pt=meta&&pasoFigura37(a,V,desde,meta,avance,b.visual37);
            if(pt){const pos=local(s,V.o[0]+pt[0],V.o[1]+pt[1]*CY);x=pos[0]-g.a;y=pos[1]-g.b;g.a=pos[0];g.b=pos[1];quieto=Math.hypot(x,y)<.001;}}
        }else if (V || m) { g.a=ta; g.b=tb; } else if (p) { const e = esquiva(s, g, x, y, l, p, dt); if (e) { g.a += e[0] * p; g.b += e[1] * p; x = e[0] * l; y = e[1] * l; } else quieto = true; } const anda = quieto ? false : V ? (b.avanza || l > 1.2) && state.speed > 0 :  l > 0.25 || (m && pos && state.speed > 0); if (anda) { g.f += dt * Math.min(m ? 15 : 8, Math.max(m ? 8 : 4, (p / Math.max(dt, 0.001)) * 4)); g.d = l > 0.6 ? CIUDAD3.rumbo(x, y, g.d) : CIUDAD3.rumbo(fa, fb, g.d); } else g.d = CIUDAD3.rumbo(fa, fb, g.d);
        r.ca += g.a; r.cb += g.b; const D = donde(s, g.a, g.b); if (!D) continue; const o = D[0].poblar, qa = D[1], qb = D[2], sw = nada(a) && o.dw(qa, qb) < 0.4 ? 1 : 0; if (!sw && o.dw(qa, qb) < 0.8 && !(D[0].campo && !wetAt(s.sitio.x + g.a / K, s.sitio.y - g.b * CY / K)) && !(s.puente && D[0] === s && Math.abs(qa - s.puente[0]) < 9 && Math.abs(qb - s.puente[1]) < 5)) continue; const dm = o.dm(qa, qb); /* B37: los puestos tácticos ya se validan contra el plano real; la máscara legacy descartaba soldados dentro de ciudades. */ if (!(V && b.puestos37) && dm < 3.5 && o.dc(qa, qb) > (dm > -4 ? 2.5 : 4)) continue; vis++;
        if (V && !anda && b.eng) { const J = CIUDAD3.hojaTropa(a.f).J.p, k = FIG[b.t]; if (state.speed > 0) g.f += dt * 3.5 * (0.8 + Math.abs(g.z) * 0.4); const ti = TAC_TIRO[b.t], e = state.speed > 0 && !ti ? Math.max(0, Math.sin(g.f * 0.55 + g.z * 6)) * 0.55 : 0; L.push([J[k + '.a'] ? k + '.a' : k + '.q', g.f | 0, g.d, g.a + fa * e, g.b + fb * e, sw, PERFIL[b.t]]); continue; } // pelea: la pose de ataque, y un paso adelante con cada golpe
        L.push([FIG[b.t] + (anda ? '' : '.q'), g.f | 0, g.d, g.a, g.b, sw, PERFIL[b.t]]); }
      const n = r.G.length || 1; r.ca = m ? pa : r.ca / n; r.cb = m ? pb : r.cb / n; r.vis = vis; r.nuevo = false; if (vis) s.lista.push(a.id); r.K = K; r.sx = s.sitio.x; r.sy = s.sitio.y; }
    for (let i = CAIDOS.length; i--;) { const [f, k, x, y, g, t] = CAIDOS[i]; if (T - t > 45) { CAIDOS.splice(i, 1); continue; } const H = duenia(x, y) === s && CIUDAD3.hojaTropa(f); if (H && H.J.p[k + '.x']) { const [a, b] = local(s, x, y); TODOS.push([f, [k + '.x', Math.min(9, (T - t) * 7 | 0), g, a, b], x, y, s]); } }
    for (const [f, L] of sal) for (const q of L) TODOS.push([f, q, s.sitio.x + q[3] / K, s.sitio.y - q[4] * CY / K, s]); if (sal.size) needFrame = true;
  }
  const aMapa = (r, a, b, x) => [x + wdx(r.sx + a / r.K - x), r.sy - b * CY / r.K];
  // Misma proyección vertical que pintarTropa. Solo presentación y selección:
  // las órdenes, rutas y distancias de combate permanecen en el suelo.
  const cosElevacion = Math.cos(38.3 * Math.PI / 180);
  function enPantalla(s, r, a, b, x) {
    const p = aMapa(r, a, b, x);
    if (s.RE) p[1] -= s.alto(a, b) * cosElevacion / r.K;
    return p;
  }
  // lo que ejercitos.js necesita para poner el estandarte y las placas: cuánto se ve en real, dónde está su centro y cada tropa
  function tropa(a) { const r = R.get(a.id); if (!r || r.vez !== T || !r.vis) return null; const s = visto.find(q => q.pid === r.s); if (!s) return null; const f = fuerza(s); if (f <= 0) return null; const [x] = dpos(a); return { f, marcha: r.marcha, c: enPantalla(s, r, r.ca, r.cb, x), bl: r.marcha ? [] : r.bl.map(b => { const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (b.w / 2 + 1.6), v = j * (b.l / 2 + 1.6); return enPantalla(s, r, b.a + b.fb * u + b.fa * v, b.b - b.fa * u + b.fb * v, x); }); return { t: b.t, n: b.n, fl: b.fl || 0, est: b.est || '', e, c: enPantalla(s, r, b.a, b.b, x) }; }) }; }
  function toca(sx, sy) { // qué ejército hay bajo el dedo, tocando cualquiera de sus tropas
    if (!visto.length) return null; const m = innerWidth < 700 ? 14 : 8; for (const a of visArmies()) { const q = tropa(a); if (!q || q.f < 0.6) continue; for (const b of q.bl) { const X = b.e.map(e => camRel(e[0]) * cam.z), Y = b.e.map(e => (e[1] - cam.y) * cam.z); if (sx > Math.min(...X) - m && sx < Math.max(...X) + m && sy > Math.min(...Y) - m - 6 && sy < Math.max(...Y) + m) return a; } } return null;
  }
  // ---------- mover cada tropa por separado: se arrastra, o se toca la tropa y después el lugar ----------
  let eleg = null, mano = null; // tropa elegida { id, t } y tropa que se está arrastrando { a, t, b, ok }
  const mio = a => a.f === state.player && (tacOf(a) || a.at !== null && !(DISP.get(a.id) || {}).moving) && !state.over && playing;
  function cual(sx, sy) { if (!visto.length) return null; const m = innerWidth < 700 ? 12 : 5; let q = null, d = 1e9; for (const a of visArmies()) { if (!mio(a)) continue; const T = tropa(a); if (!T || T.f < 0.6) continue; for (const b of T.bl) { const X = b.e.map(e => camRel(e[0]) * cam.z), Y = b.e.map(e => (e[1] - cam.y) * cam.z), l = Math.hypot(camRel(b.c[0]) * cam.z - sx, (b.c[1] - cam.y) * cam.z - sy); if (sx > Math.min(...X) - m && sx < Math.max(...X) + m && sy > Math.min(...Y) - m - 6 && sy < Math.max(...Y) + m && l < d) { d = l; q = { a, t: b.t }; } } } return q; }
  function lugar(a, t, x, y, busco) { // el sitio libre más cercano a donde apunta el jugador, dentro del radio
    const r = R.get(a.id), s = r && visto.find(q => q.pid === r.s), v = r && r.bl.find(b => b.t === t); if (!s || !v) return null;
    const V = tacOf(a); if (V) { let dx = wdx(x - V.o[0]), dy = (y - V.o[1]) / CY; const h = Math.hypot(dx, dy), Rd = radio154(a,V); if (h > Rd) { dx *= Rd / h; dy *= Rd / h; } const [a0, b0] = local(s, ...enMapaT(V, [dx, dy])), an = Math.atan2(b0 - v.b, a0 - v.a); return { b: { ...v, a: a0, b: b0, fa: Math.cos(an), fb: Math.sin(an) }, ok: (mando15() && RACE(a.f)==="triton") || !wetAt(...enMapaT(V, [dx, dy])), dx, dy, r }; } // en batalla no busca hueco: va a pelear ahí
    const [cx, cy] = base(a), Rd = radio(a); let dx = wdx(x - cx), dy = (y - cy) / CY; const h = Math.hypot(dx, dy); if (h > Rd) { dx *= Rd / h; dy *= Rd / h; }
    const [pa, pb] = local(s, cx, cy), a0 = pa + dx * s.K, b0 = pb - dy * s.K, l = Math.hypot(a0 - v.a, b0 - v.b), an = l > 3 ? Math.atan2(b0 - v.b, a0 - v.a) : Math.atan2(v.fb, v.fa), b = { ...v, fa: Math.cos(an), fb: Math.sin(an), a: a0, b: b0 }, L = r.bl.filter(q => q !== v), O = ajenos(s, r);
    for (const e of [1, 3]) for (let g = 0; g <= busco; g += 4) for (let i = 0, n = g ? Math.ceil(g * 0.9) + 4 : 1; i < n; i++) { const w = i / n * 6.2832; b.a = a0 + Math.cos(w) * g; b.b = b0 + Math.sin(w) * g; if (sirve(s, b, e, O, L)) return { b, ok: true, an, dx: (b.a - pa) / s.K, dy: -(b.b - pb) * CY / s.K, r }; } b.a = a0; b.b = b0; return { b, ok: false, r };
  }
  function manda(a, t, x, y) {
    const T=tacOf(a);
    if(T && mando15() && Math.hypot(wdx(x-T.o[0]),(y-T.o[1])/CY)>radio154(a,T)){
      toast(texto16("Fuera de alcance. Marcá un destino más cerca.","Out of range. Choose a closer point.","Fora de alcance. Escolha um ponto mais perto."),"bad");return false;
    }
    const q = lugar(a, t, x, y, 40); if (!q || !q.ok) { toast(T&&mando15()?texto16('Elegí terreno seco y despejado.','Choose clear, dry ground.','Escolha terreno seco e livre.'):_t('Ahí no entra esa tropa'), 'bad'); return false; } if (tacOf(a)) { const ok = cmd({ k: 'tac', a: a.id, t, x: q.dx, y: q.dy }); if(!ok&&mando15())toast(texto16('Revisá la posición del pelotón y los accesos de la muralla.','Check the formation and wall entrances.','Confira a posição e os acessos da muralha.'),'bad');if (ok && window.SND) SND.play('march'); needFrame = true; return !!ok; } const v = R.get(a.id).bl, [cx, cy] = base(a), s = visto.find(e => e.pid === R.get(a.id).s), [pa, pb] = local(s, cx, cy), P = a.pos && a.pos.at === a.at ? { ...a.pos } : { at: a.at }; for (const b of v) if (!P[b.t]) P[b.t] = [(b.a - pa) / s.K, -(b.b - pb) * CY / s.K, Math.atan2(b.fb, b.fa)]; // las demás se quedan donde están
    P[t] = [q.dx, q.dy, q.an]; for (const k in P) if (k !== 'at') P[k] = P[k].map(n => Math.round(n * 1000) / 1000); a.pos = P; needFrame = true; if (window.SND) SND.play('march'); return true; }
  function clic(sx, sy) { // devuelve true si el toque ya quedó atendido
    if (selGroup.length) { eleg = null; return false; } const h = cual(sx, sy), a = state.armies.find(q => q.id === selArmy && q.f === state.player); if (eleg && (!a || eleg.id !== a.id)) eleg = null;
    if (h) { if (eleg && a === h.a && eleg.t === h.t) { eleg = null; return false; } const nueva = !eleg; eleg = { id: h.a.id, t: h.t }; selArmy = h.a.id; pendingWar = null; if (viewW < 700 && tacOf(h.a)) setSelMin(true); if (nueva) toast(tacOf(h.a) ? _t('Toca una tropa enemiga para atacarla, o un lugar para ir. De costado pega 25 % más; por detrás, 50 %.') : _t('Toca un lugar dentro del círculo, o arrastra la tropa, para moverla sola.'), 'me'); renderPanel(); needFrame = true; return true; }
    if (!eleg && !a && !toca(sx, sy) && window.CIUDAD && CIUDAD.enMapaToca && CIUDAD.enMapaToca(sx, sy)) return true;
    if (eleg && a && tacOf(a)) { const V = tacOf(a), [x, y] = toWorld(sx, sy), b = toca(sx, sy); if (b && !hostile(b.f, a.f)) return false; if (!mando15() && Math.hypot(wdx(x - V.o[0]), (y - V.o[1]) / CY) > tacR(a)) return false; manda(a, eleg.t, x, y); return true; }
    if (!eleg || toca(sx, sy)) return false; const [x, y] = toWorld(sx, sy), [cx, cy] = dpos(a); if (Math.hypot(wdx(x - cx), (y - cy) / CY) > radio(a)) return false; manda(a, eleg.t, x, y); return true;
  }
  const agarra = (sx, sy, dedo) => { let h = cual(sx, sy); if (h) { const q = tropa(h.a).bl.find(b => b.t === h.t), X = q.e.map(e => e[0] * cam.z), Y = q.e.map(e => e[1] * cam.z); if (dedo && !(eleg && eleg.id === h.a.id && eleg.t === h.t) || Math.max(...X) - Math.min(...X) > viewW * 0.6 || Math.max(...Y) - Math.min(...Y) > viewH * 0.5) h = null; } // con el dedo se arrastra solo la tropa ya elegida; si no, se mueve el mapa
    mano = h ? { ...h, sx, sy, va: false } : null; return !!mano; };
  function lleva(sx, sy) { if (!mano) return; if (!mano.va && Math.hypot(sx - mano.sx, sy - mano.sy) < 7) return; mano.va = true; const q = lugar(mano.a, mano.t, ...toWorld(sx, sy), 12); if (q) { mano.q = q; mano.p = toWorld(sx, sy); } needFrame = true; }
  function suelta(vale) { const m = mano; mano = null; needFrame = true; if (!m || !m.va) return false; if (vale && m.p && mio(m.a)) { manda(m.a, m.t, ...m.p); if (selArmy === m.a.id) eleg = { id: m.a.id, t: m.t }; } return true; }
  function marcas(c, a, px, now) { // el radio de movimiento, la tropa elegida y dónde va a quedar la que se arrastra
    const m = mano && mano.va && mano.a.id === a.id ? mano : null, el = eleg && eleg.id === a.id && selArmy === a.id ? eleg : null; if (!m && !el) return; const V = tacOf(a), r = R.get(a.id), [x, y] = V ? campoT(V) : dpos(a), Rd = V ? tacR(a) : radio(a); if (!r) return; const s = visto.find(q => q.pid === r.s); if (!s) return;
    const pol = b => { c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], n) => { const u = i * (b.w / 2 + 1.6), v = j * (b.l / 2 + 1.6), q = enPantalla(s, r, b.a + b.fb * u + b.fa * v, b.b - b.fa * u + b.fb * v, x); n ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); };
    c.save(); c.beginPath(); c.ellipse(x, y, Rd, Rd * CY, 0, 0, Math.PI * 2); c.lineWidth = 5 * px; c.strokeStyle = 'rgba(20,14,8,.45)'; c.stroke(); c.lineWidth = 2.4 * px; c.strokeStyle = '#f6e3a8'; c.setLineDash([12 * px, 8 * px]); c.lineDashOffset = -now * 14 * px; c.stroke(); c.setLineDash([]);
    const v = r.bl.find(b => b.t === (m || el).t); if (v) { pol(v); c.fillStyle = 'rgba(255,236,170,.30)'; c.fill(); c.lineWidth = 3.4 * px; c.strokeStyle = '#fff3cf'; c.stroke(); }
    if (m && m.q) { pol(m.q.b); c.fillStyle = m.q.ok ? 'rgba(110,200,90,.38)' : 'rgba(214,60,40,.38)'; c.fill(); c.lineWidth = 3 * px; c.strokeStyle = m.q.ok ? '#c9f5a8' : '#ff9a86'; c.stroke(); if (v) { c.beginPath(); c.moveTo(...enPantalla(s, r, v.a, v.b, x)); c.lineTo(...enPantalla(s, r, m.q.b.a, m.q.b.b, x)); c.setLineDash([7 * px, 6 * px]); c.stroke(); } }
    if (V && v && V.q[v.t]) { const q = V.q[v.t]; let p = null; if (typeof q[0] === 'string') { for (const e of tacTodos()) { const W = tacOf(e); if (W) for (const k in W.b) if (e.id + k === q[0]) p = enMapaT(W, poseTactica(W.b[k])); } } else p = enMapaT(V, q[q.length - 1]); if (p) { c.beginPath(); c.moveTo(...enPantalla(s, r, v.a, v.b, x)); c.lineTo(...enPantalla(s, r, ...local(s, ...p), x)); c.setLineDash([7 * px, 6 * px]); c.lineWidth = 3 * px; c.strokeStyle = '#ffd98a'; c.stroke(); } } // adónde va
    c.restore();
  }
  let noche = 0, aNoche = 0; // 0 de día, 1 de noche
  function carteles() { // de cerca, los edificios de la ciudad que se mira muestran su nivel y su ficha
    const [x, y] = centro(), s = cam.z > (innerWidth < 700 ? 8 : 10) && [...visto].reverse().find(q => !q.campo && fuerza(q) > 0.9 && lejos(q, x, y) < 0.85); if (window.CIUDAD && CIUDAD.enMapa) CIUDAD.enMapa(s || null, s ? wdx(x - s.sitio.x) : 0, s ? y - s.sitio.y : 0, cam.z);
    const b = document.getElementById('znoche'); if (b) { const v = visto.length > 0; if (b.hidden === v) b.hidden = !v; } }
  function sobre(sx, sy) { if (!window.CIUDAD || !CIUDAD.enMapaSobre) return false; if (cual(sx, sy) || toca(sx, sy)) { CIUDAD.enMapaFuera(); return false; } return CIUDAD.enMapaSobre(sx, sy); }
  const guarda = {};
  function fondo() { // encima del suelo pintado: las ciudades vivas, con el borde fundido
    if (noche > 0 && FOTOS.size && lejosOn()) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = noche; ctx.fillStyle = '#4a5f96'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
    if (!visto.length) return; const lim = viewW < 700 ? 1.2e6 : 4e6, D = Math.min(moviendo ? 1 : DPR, Math.sqrt(lim * (moviendo ? 0.45 : 1) / (viewW * viewH))) * (LIGHT ? 0.5 : esc), w = Math.round(viewW * D), h = Math.round(viewH * D), [x, y] = centro();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; const q = visto.filter(s => fuerza(s) === 1 && tapa(s)).pop(), L = q ? visto.slice(visto.indexOf(q)) : visto;
    if (LIGHT) { // sin placa de video: la ciudad se redibuja pocas veces por segundo, para que el resto del juego responda
      const k = [cam.x, cam.y, cam.z, w, h, L.length, noche].join(), t = performance.now(); if (guarda.k === k && t - guarda.t < 600 && L.every(s => fuerza(s) === 1)) { ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
      guarda.c = guarda.c || document.createElement('canvas'); guarda.c.width = w; guarda.c.height = h; guarda.k = k; const g = guarda.c.getContext('2d'); for (const s of L) if (CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1, tropas: s.tropas }, T, noche, 0, w, h)) { g.globalAlpha = fuerza(s); g.drawImage(CIUDAD3.cv, 0, 0); } guarda.t = performance.now(); ctx.drawImage(guarda.c, 0, 0, cv.width, cv.height); ctx.restore(); return; }
    for (const s of L) { if (!CIUDAD3.dibujar(s, { x: wdx(x - s.sitio.x), y: y - s.sitio.y, z: cam.z * D, funde: 1, tropas: s.tropas }, T, noche, 0, w, h)) continue; const [X, Y, A, B] = CIUDAD3.zona, fx = cv.width / w, fy = cv.height / h; if (A < 1 || B < 1) continue; ctx.globalAlpha = fuerza(s); ctx.drawImage(CIUDAD3.cv, X, Y, A, B, X * fx, Y * fy, A * fx, B * fy); } ctx.restore();
  }
  // lo pintado que ya no va donde está la ciudad viva: se recorta su lugar
  function sin(f) { if (lejosOn() && cam.z <= CAMPO) return; const L = visto.filter(s => fuerza(s) > 0.5); if (!L.length) return f(); ctx.save(); for (const s of L) { ctx.beginPath(); ctx.rect(cam.x - 50, cam.y - 50, viewW / cam.z + 100, viewH / cam.z + 100); const x = cam.x + wdx(s.sitio.x - cam.x); if (s.campo) ctx.rect(x - TX / 2, s.sitio.y - TY / 2, TX, TY); else { ctx.moveTo(x + s.SX * 0.9, s.sitio.y); ctx.ellipse(x, s.sitio.y, s.SX * 0.9, s.SY * 0.9, 0, 0, Math.PI * 2, true); } ctx.clip('evenodd'); } try { return f(); } finally { ctx.restore(); } }
  return {
    get mano() { return mano; }, sobre, carteles, get noche() { return noche; }, noches() { aNoche = aNoche ? 0 : 1; needFrame = true; return aNoche; }, clic, agarra, lleva, suelta, marcas, manda, cual, radio,
    quitarGrupo(id,t) {
      if(eleg?.id===id && eleg.t===t)eleg=null;
      if(mano?.a.id===id && mano.t===t)mano=null;
      const r=R.get(id);
      if(r){r.bl=r.bl.filter(b=>b.t!==t);r.clave=null;}
      needFrame=true;
    },
    elegida: () => eleg, elige(id, t) { eleg = t ? { id, t } : null; needFrame = true; },
    cuadro, fondo, sin, limpia, preparaCapital, get E() { return E; }, get visto() { return visto; },
    campo, // G3E: lo que rodea a una ciudad en el mapa (caminos, murallas, astilleros), para CIUDAD.plano sin haber abierto su escena

    vive: p => { const s = visto.find(s => s.pid === p.id) || (p.city || p.capital ? null : visto.find(s => s.campo && lejos(s, p.x, p.y) < 0.86)); return Math.max(s ? fuerza(s) : 0, enFoto(p)); }, lejos(v) { LEJOS = v; ENTRA = v ? 3 : 2; LLENA = v ? 3.7 : 2.8; }, lamina, previa, moviendo: () => moviendo, conFotos: lejosOn, entrada, tapado: () => !!inicio, preparando: () => inicio && !inicio.pintar && lejosOn(), ocupado: () => saca, adelanta: (f, preparar = false) => { if (LEJOS && EMUNDO && f && !(navigator.connection && navigator.connection.saveData)) cargaCiudad().then(() => CIUDAD.adelanta(f, preparar)).catch(() => { }); }, get fotos() { return FOTOS; }, g2: () => G2, fotoDe: p => FOTOS.get(idF(p)),
    bordesQA: () => G2 ? cuadros.filter(p=>bordeOk(p)&&FOTOS.get(idF(p))?.borde).map(p=>{
      const B=abierto(p,true), f=FOTOS.get(idF(p));
      return {id:p.id,key:claveB(p),foto:f,config:JSON.stringify([B,Array.from({length:9},(_,i)=>{const x=(i%3-1)*B.sx*.7,y=(Math.floor(i/3)-1)*B.sy*.7;return [B.siembra(x,y),B.bioma(x,y)];})])};
    }) : [], // G2: para pruebas
 // cuánto reemplaza a la ciudad pintada
    llena: cubierto, vivo: () => visto.length > 0 || !!vuelo,
    fija: () => activo() && (LIGHT !== 'soft' || !!window.CAMPOYA), sitioDe, soldados: a => { const r = R.get(a.id); return r && r.G ? r.G.filter(g => g.a === g.a).map(g => aMapa(r, g.a, g.b, dpos(a)[0])) : null; },
    // para la batalla: puertas de la ciudad viva y si un punto del mapa es macizo (null si su escena no está cargada)
    puertas: p => { const s = visto.find(q => !q.campo && q.pid === p.id); return s ? (s.puertas || []).filter(q => q.k === 'puerta').map(q => [s.sitio.x + q.a / s.K, s.sitio.y - q.b * CY / s.K]) : null; },
    pisa: (p, x, y) => { const s = duenia(x, y); return s && s.poblar.pisa ? s.poblar.pisa(...local(s, x, y)) : null; }, tropa, toca, tope, vuela, puede: p => activo() && !falla && (!window.CIUDAD || CIUDAD.hay(p))
  };
})();
