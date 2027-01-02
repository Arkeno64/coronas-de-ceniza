// G3 · Huellas duras deterministas de los edificios principales (palacio de capital y villa de pueblo).
// Fuente única para render (ciudad3.js) y lógica (asedio, despliegue, salida, guardados sin escena):
// - sin cámara, sin LOD, sin escena WebGL y sin consumir azar (no llama a rnd: la distribución de ciudad3 no cambia);
// - la huella es el «pie» real de la pieza en img/ciudad3/<reino>.json (p["palacio.0.0"].pie, p["villa.N.0"].pie),
//   copiado en PIE y verificado contra los JSON por pruebas/huellas-g3.cjs (si se regeneran las piezas, la prueba falla).
// Coordenadas:
// - metros de ciudad3: a = derecha, b = hacia el fondo; m2(q) = [x*K, -y*K]
// - locales de citySprite: x respecto de citySite, y = (mundoY - citySite.y) / CY  →  x = a/K, y = -b/K
// - ejes de los edificios (pie = [x0, x1, y0, y1]): aP(x, y) = [(x+y)·H2, (y-x)·H2], escalados por k (kp en el palacio, 1 en la villa)
// centro() cubre palacio y villa sin escena ni JSON. El resto de los edificios (casas, templo, mercado, granjas, astilleros…) sale del plano
// que arma CIUDAD3.plano con el mismo armado del render (bloquea / cruzaPlano / coste / callesCruzadas). Murallas y árboles: ver pruebas/huellas-g3.md.
(function (raiz, hace) { const M = hace(); if (typeof module === 'object' && module.exports) module.exports = M; else raiz.HUELLAS = M; })(typeof self !== 'undefined' ? self : this, () => {
  const H2 = Math.SQRT1_2, K0 = 2.8, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const aP = (x, y) => [(x + y) * H2, (y - x) * H2];
  // reinos con dársena en el palacio (REINOS[r].dar en ciudad3.js): el palacio se corre 12,5·kp m hacia el fondo
  const DAR = { saltmar: 1 };
  const PIE = {
    palacio: {
      aldric: [-28.93, 28.93, -35.1, 28.93], centauro: [-25.559, 27.292, -27.098, 25.945], durnhal: [-28.475, 29.816, -29.88, 28.964],
      eldwen: [-26.9, 26.901, -28.2, 26.9], gigante: [-26.844, 27.259, -31.52, 26.789], gnomo: [-25.683, 25.605, -24.889, 22.113],
      hada: [-25.362, 27.082, -26.89, 25.746], khardun: [-28.051, 28.182, -30.801, 28.459], myrr: [-27.9, 27.9, -27.9, 27.9],
      saltmar: [-27.775, 27.775, -27.775, 27.775], thalyr: [-28.122, 29.172, -31.0, 28.404], triton: [-26.9, 26.9, -28.9, 26.884],
      troll: [-28.472, 28.606, -30.843, 28.869], umbral: [-28.666, 30.204, -29.88, 28.772], varn: [-27.769, 27.769, -28.543, 27.769]
    },
    villa: {
      aldric: [[-12.985, 12.985, -10.985, 9.985], [-6.387, 5.862, -11.985, 8.087], [-8.985, 8.985, -8.985, 8.985], [-11.985, 11.985, -8.985, 8.985], [-9.985, 11.985, -10.31, 4.65], [-12.0, 12.0, -12.0, 12.0], [-12.985, 12.985, -11.985, 8.985], [-8.0, 8.0, -8.0, 8.0]],
      centauro: [[-9.451, 9.446, -9.451, 9.446], [-7.84, 7.74, -7.548, 7.812], [-6.434, 6.749, -5.963, 5.796], [-7.553, 7.169, -4.953, 4.569], [-8.153, 8.153, -4.56, 3.4], [-6.759, 6.767, -6.436, 6.444], [-6.16, 11.439, -3.62, 3.62], [-6.802, 6.8, -6.8, 5.244]],
      durnhal: [[-12.69, 12.69, -12.69, 12.69], [-8.0, 8.0, -9.4, 8.0], [-8.59, 8.59, -8.59, 8.59], [-8.9, 8.9, -9.2, 8.9], [-9.408, 9.408, -9.408, 9.408], [-8.277, 8.24, -8.0, 8.466], [-7.485, 7.485, -10.985, 8.906], [-8.5, 8.5, -8.453, 8.453]],
      eldwen: [[-9.937, 7.286, -9.283, 7.833], [-11.481, 11.486, -11.205, 11.188], [-8.661, 8.837, -9.28, 8.878], [-7.381, 8.106, -9.838, 9.89], [-11.0, 11.0, -11.0, 11.0], [-9.684, 8.446, -11.343, 5.952], [-8.771, 8.761, -7.6, 7.6], [-13.1, 12.5, -7.697, 6.837]],
      gigante: [[-8.6, 8.6, -10.6, 8.6], [-8.2, 9.495, -8.2, 8.462], [-7.07, 7.189, -5.142, 4.822], [-7.32, 7.997, -7.99, 7.685], [-7.545, 8.422, -8.346, 5.236], [-7.8, 7.8, -9.45, 7.8], [-8.0, 8.0, -10.7, 8.0], [-7.725, 7.725, -9.308, 7.725]],
      gnomo: [[-9.309, 9.309, -9.309, 9.309], [-6.985, 6.985, -6.985, 6.985], [-7.155, 12.16, -4.57, 5.36], [-8.52, 8.52, -8.52, 8.52], [-11.441, 8.63, -11.389, 8.15], [-7.985, 7.985, -6.985, 6.985], [-8.92, 8.92, -8.92, 8.92], [-6.655, 8.708, -5.98, 4.16]],
      hada: [[-7.951, 6.319, -6.278, 6.278], [-8.6, 8.6, -8.6, 8.6], [-3.94, 4.179, -4.516, 4.462], [-6.557, 6.635, -6.402, 6.408], [-7.4, 7.4, -7.4, 7.4], [-8.5, 8.5, -8.5, 8.5], [-6.509, 6.509, -6.509, 6.509], [-8.079, 8.08, -7.58, 7.226]],
      khardun: [[-10.155, 10.976, -6.557, 6.134], [-8.3, 8.3, -8.3, 8.3], [-9.124, 9.125, -10.1, 6.625], [-6.038, 4.787, -6.608, 4.517], [-8.509, 8.509, -8.509, 8.509], [-5.9, 9.1, -8.077, 5.9], [-8.24, 8.908, -9.25, 6.24], [-8.856, 9.469, -10.934, 7.965]],
      myrr: [[-9.985, 9.985, -8.785, 8.785], [-9.485, 9.485, -9.485, 9.485], [-6.985, 6.985, -6.985, 6.985], [-12.985, 12.985, -11.985, 8.985], [-8.269, 8.657, -8.964, 8.61], [-11.0, 11.0, -11.0, 11.0], [-9.71, 8.91, -8.71, 6.892], [-8.917, 8.917, -8.917, 8.917]],
      saltmar: [[-12.985, 12.985, -12.1, 11.985]],
      thalyr: [[-6.909, 6.909, -6.909, 6.909], [-8.92, 8.92, -8.92, 8.92], [-8.985, 8.985, -11.985, 10.985], [-9.4, 9.4, -9.4, 9.4], [-9.309, 9.309, -9.309, 9.309], [-9.18, 9.195, -5.985, 5.985], [-8.4, 8.4, -8.4, 8.4], [-7.909, 7.909, -7.909, 7.909]],
      triton: [[-8.883, 8.6, -8.6, 8.6], [-9.11, 9.171, -8.4, 8.4], [-8.4, 8.4, -8.4, 8.4], [-7.773, 7.619, -7.6, 7.6], [-8.98, 8.6, -8.6, 8.6], [-8.8, 8.8, -8.8, 8.8], [-7.626, 7.6, -7.6, 7.6], [-8.859, 8.796, -8.6, 8.6]],
      troll: [[-8.22, 10.68, -10.68, 8.22], [-8.619, 10.36, -10.36, 8.619], [-6.74, 7.656, -8.152, 5.24], [-5.619, 5.619, -7.36, 5.619], [-8.92, 9.372, -8.59, 8.975], [-7.978, 7.883, -11.04, 7.351], [-11.379, 8.03, -8.03, 11.379], [-8.619, 8.619, -8.96, 8.219]],
      umbral: [[-6.916, 7.813, -7.325, 6.962], [-8.867, 12.124, -12.093, 8.867], [-6.985, 6.985, -11.35, 9.985], [-9.011, 8.68, -9.387, 9.502], [-8.876, 10.178, -11.133, 8.5], [-7.985, 7.985, -9.15, 8.637], [-9.246, 9.561, -9.952, 9.752], [-9.191, 7.5, -10.115, 7.098]],
      varn: [[-8.985, 8.985, -8.985, 8.985], [-8.985, 8.985, -11.485, 10.985], [-10.985, 10.985, -5.985, 5.985], [-6.65, 7.741, -10.85, 4.15], [-8.4, 8.4, -9.6, 7.4], [-8.985, 8.985, -7.485, 7.485], [-10.145, 9.0, -8.75, 4.1], [-7.709, 7.709, -7.709, 7.709]]
    }
  };
  const reinoDe = r => (PIE.palacio[r] ? r : 'aldric');
  const pt = q => (q.x === undefined ? [q[0], q[1]] : [q.x, q.y]);

  // Escala de ciudad3.armar, sin escena: mismas fórmulas que ciudad3.js (poblada, K, Rm, kp).
  // o = { pop, outline (citySprite r.outline, unidades locales), campo (bool) }
  function escala(o) {
    const gen = clamp(((o.pop || 0) - 5) / 23, 0, 1), K = K0 * (1 + 0.34 * gen);
    const L = (o.outline || []).map(pt), Rm = o.campo || !L.length ? 90 : L.reduce((s, q) => s + Math.hypot(q[0] * K, -q[1] * K), 0) / L.length;
    return { gen, K, Rm, kp: clamp(Rm / 112, 0.55, 1 + 0.16 * gen) };
  }

  // Huella del edificio central de una ciudad.
  // o = { capital, arte (reino de las piezas, el «fac» de ciudad.js), pop, outline, centro (índice de villa de ciudad.js), campo, pie? }
  // pie: opcional, el q.pie ya cargado por ciudad3 (render); sin él se usa PIE (lógica / guardados sin escena).
  // Devuelve null si no hay edificio central (campo abierto sin capital: ciudad3 no pone villa con CA; el palacio sí, con Rm = 90). Si no, {
  //   k: 'palacio'|'villa', arte, variante, pie, K, kp, escalaPieza,
  //   anclaM: [a, b] (metros), M: 4 esquinas en metros, L: 4 esquinas en unidades locales, centroL: [x, y] locales }
  function centro(o) {
    if (o.campo && !o.capital) return null;
    const arte = reinoDe(o.arte), e = escala(o), cap = !!o.capital;
    let pie, variante = 0, k, ancla;
    if (cap) { pie = o.pie || PIE.palacio[arte]; k = e.kp; ancla = [0, DAR[arte] ? 12.5 * e.kp : 0]; }
    else { const vs = PIE.villa[arte]; variante = (o.centro || 0) % vs.length; pie = o.pie || vs[variante]; k = 1; ancla = [0, 0]; }
    const [x0, x1, y0, y1] = pie;
    const M = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => { const q = aP(x * k, y * k); return [ancla[0] + q[0], ancla[1] + q[1]]; });
    const L = M.map(([a, b]) => [a / e.K, -b / e.K]);
    const c = aP((x0 + x1) / 2 * k, (y0 + y1) / 2 * k);
    return { k: cap ? 'palacio' : 'villa', arte, variante, pie, K: e.K, kp: e.kp, escalaPieza: k, anclaM: ancla, M, L, centroL: [(ancla[0] + c[0]) / e.K, -(ancla[1] + c[1]) / e.K] };
  }

  // Punto dentro de la huella (unidades locales). margen > 0 agranda la huella (m locales), < 0 la achica. Independiente del sentido de giro.
  // lados como semiplanos: d(x, y) = nx·x + ny·y + c, > 0 adentro (normal unitaria hacia adentro)
  function lados(h) {
    const P = h.L; let s = 0;
    for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; s += ax * by - bx * ay; }
    const sg = s > 0 ? 1 : -1;
    return P.map(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length], l = Math.hypot(bx - ax, by - ay) || 1, nx = -sg * (by - ay) / l, ny = sg * (bx - ax) / l; return [nx, ny, -(nx * ax + ny * ay)]; });
  }
  function dentro(h, x, y, margen = 0) {
    for (const [nx, ny, c] of lados(h)) if (nx * x + ny * y + c < -margen) return false;
    return true;
  }

  // ¿El segmento (x0,y0)-(x1,y1) toca la huella? Exacto (recorte Cyrus–Beck contra la huella convexa); margen como en dentro.
  function cruza(h, x0, y0, x1, y1, margen = 0) {
    let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
    for (const [nx, ny, c] of lados(h)) {
      const d0 = nx * x0 + ny * y0 + c + margen, dd = nx * dx + ny * dy; // d(t) = d0 + dd·t ≥ 0
      if (Math.abs(dd) < 1e-12) { if (d0 < 0) return false; continue; }
      const t = -d0 / dd; if (dd > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
    return true;
  }

  // ---------- G3 · plano completo (CIUDAD3.plano / CIUDAD.plano): todos los edificios colocados por armar, no sólo el central ----------
  // P = plano (ver pruebas/huellas-g3.md). Cada huella trae L (4 esquinas locales) y sirve tal cual para dentro/cruza.
  const solidos = P => (P.centro ? [P.centro] : []).concat(P.edificios || []);
  // índice de la primera huella que contiene (x, y) locales, o -1 (0 = edificio central si lo hay)
  function bloquea(P, x, y, margen = 0) { const S = solidos(P); for (let i = 0; i < S.length; i++) if (dentro(S[i], x, y, margen)) return i; return -1; }
  // índice de la primera huella que toca el segmento, o -1
  function cruzaPlano(P, x0, y0, x1, y1, margen = 0) { const S = solidos(P); for (let i = 0; i < S.length; i++) if (cruza(S[i], x0, y0, x1, y1, margen)) return i; return -1; }
  // coste a pie del tramo en metros: el largo si no toca ninguna huella, Infinity si la cruza
  const coste = (P, x0, y0, x1, y1, margen = 0) => cruzaPlano(P, x0, y0, x1, y1, margen) >= 0 ? Infinity : Math.hypot(x1 - x0, y1 - y0) * P.K;
  // tramos de calles/caminos (metros del plano) que pisan una huella: [{ tipo, i, j, solido }]
  function callesCruzadas(P, margen = 0) {
    const o = []; for (const tipo of ['calles', 'caminos']) (P[tipo] || []).forEach((L, i) => { for (let j = 1; j < L.length; j++) { const s = cruzaPlano(P, L[j - 1][0] / P.K, -L[j - 1][1] / P.K, L[j][0] / P.K, -L[j][1] / P.K, margen); if (s >= 0) o.push({ tipo, i, j, solido: s }); } }); return o;
  }

  // ---------- G3E · para la simulación del asedio (index.html, flag ?solidos=G3). Coordenadas locales, S = lista de huellas ----------
  // caja de cada huella (descarte rápido); se guarda aparte para no tocar el objeto del plano
  const CAJA = new WeakMap();
  function caja(h) { let c = CAJA.get(h); if (!c) { const X = h.L.map(q => q[0]), Y = h.L.map(q => q[1]); c = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; CAJA.set(h, c); } return c; }
  // t de entrada (0..1) del segmento en la huella agrandada por margen, o Infinity si no la toca (Cyrus–Beck, como cruza)
  function entrada(h, x0, y0, x1, y1, margen = 0) {
    const c = caja(h), m = Math.max(0, margen);
    if (Math.max(x0, x1) < c[0] - m || Math.min(x0, x1) > c[1] + m || Math.max(y0, y1) < c[2] - m || Math.min(y0, y1) > c[3] + m) return Infinity;
    let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
    for (const [nx, ny, k] of lados(h)) {
      const d0 = nx * x0 + ny * y0 + k + margen, dd = nx * dx + ny * dy;
      if (Math.abs(dd) < 1e-12) { if (d0 < 0) return Infinity; continue; }
      const t = -d0 / dd; if (dd > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return Infinity;
    }
    return t0;
  }
  // Primer choque del tramo contra las huellas. Las huellas que ya contienen el inicio no cuentan (quien quedó adentro puede salir,
  // nunca queda trabado). Devuelve { t: fracción libre 0..1 (1 = sin choque), i: índice del sólido o -1 }.
  function tramo(S, x0, y0, x1, y1, margen = 0) {
    let t = 1, i = -1;
    for (let j = 0; j < S.length; j++) { if (dentro(S[j], x0, y0, margen)) continue; const e = entrada(S[j], x0, y0, x1, y1, margen); if (e < t) { t = e; i = j; } }
    return { t: i < 0 ? 1 : t, i };
  }
  // Punto libre más cercano: si (x, y) cae en una huella (con margen) se corre al lado más próximo, un poco más afuera.
  // Repite por si el corrimiento cae en otra huella; null si no encuentra un punto libre (p. ej. entre dos edificios pegados).
  function afuera(S, x, y, margen = 0, holgura = 0.15) {
    for (let n = 0; n < 6; n++) {
      const j = S.findIndex(h => dentro(h, x, y, margen)); if (j < 0) return [x, y];
      let mejor = null;
      for (const [nx, ny, k] of lados(S[j])) { const d = nx * x + ny * y + k + margen; if (!mejor || d < mejor[0]) mejor = [d, nx, ny]; } // d ≥ 0 adentro: distancia al lado
      const [d, nx, ny] = mejor; x -= nx * (d + holgura); y -= ny * (d + holgura);
    }
    return S.some(h => dentro(h, x, y, margen)) ? null : [x, y];
  }

  return { PIE, DAR, escala, centro, dentro, cruza, aP, reinoDe, solidos, bloquea, cruzaPlano, coste, callesCruzadas, entrada, tramo, afuera };
});
