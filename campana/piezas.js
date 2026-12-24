// Piezas de las campañas cortas: con ellas cada facción cuenta su historia sin repetir código (Emiliano 2026-12-24: «subamos todas las campañas»).
// CAMP.tale(spec) arma la campaña entera. Una misión es una lista de piezas (parts); se gana cuando todas están hechas.
//   take   tomar lugares               hold   resistir oleadas en un lugar     go    llevar a alguien, parada por parada
//   save   llegar a tiempo a cada sitio (evacuar, apagar, avisar)             ask   averiguar con agentes sin levantar sospechas
//   talk   una reunión que se puede ir de las manos                           maze  escabullirse por turnos, casilla por casilla
//   stock  juntar materiales y pagarlos por partes                            pick  una decisión en medio de la misión
// Un lugar se escribe 'varn' (id del mapa), [x, y] (la provincia más cercana) o '~2' (arrecife de Nerath). after: n espera a que termine la pieza n.
(function () {
  'use strict';
  const PARTS = {};
  const K = CAMP.kit, { T, C, S, pv, mine, sc, army, scene, box } = K;
  const H = h => fmtH(Math.max(0, h));
  let MEMO = {}, REEFS_ = null;
  function id(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string') { if (v[0] === '≈') { if (MEMO[v] != null) return MEMO[v]; const [w, n] = v.slice(1).split(':'), [a, b] = w.split(' '); return MEMO[v] = seaWay(id(a), id(b))[+n]; } // en mar abierto, entre dos puertos
      if (v[0] === '~') { REEFS_ = REEFS_ && state.provs[REEFS_[0]].terrain === 'arrecife' ? REEFS_ : state.provs.filter(p => p.terrain === 'arrecife').map(p => p.id); return REEFS_[+v.slice(1) % REEFS_.length]; } const w = v.split(':'); return w[1] !== undefined ? K.link(w[0])[+w[1]] : K.pvId(v); }
    const k = v.join(); if (MEMO[k] != null) return MEMO[k];
    const pts = CAMPGEO.model().pts; let b = -1, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p.x - v[0], p.y - v[1]); if (!p.wild && d < bd) { bd = d; b = i; } }); return MEMO[k] = b;
  }
  const PV = v => P(id(v)), nm = v => PV(v).name, get = i => state.armies.find(a => a.id === i), where = a => a.at === null ? a.to : a.at;
  const me = () => state.player, foes = i => armiesAt(i).filter(a => hostile(me(), a.f));
  const n1 = v => Math.max(1, Math.round(v * sc()));
  const txt = v => typeof v === 'function' ? v() : v;
  const lead = (n, i) => T(`Lleva a ${n} a ${i}`.replace('a el ', 'al '), `Take ${n} to ${i}`, `Leve ${n} a ${i}`);

  // ---------- Columnas que manda la historia ----------
  // siege: 1 marcha por el mar si hace falta; todas llevan nombre propio y se deshacen si no llegan
  function column(q) {
    const u = {}; for (const k in q.u) u[k] = n1(q.u[k]); const from = id(q.from), a = army(q.f, from, u, txt(q.name)), to = id(q.to); state.dirty = true;
    if (P(from).owner !== q.f && !P(from).sea && !q.guest) { state.armies = state.armies.filter(x => x === a || !(x.at === from && x.f === 'neutral')); if (P(from).owner !== me()) { P(from).owner = q.f; ROADV++; } }
    a.path = findPath(q.f, from, to, a.u, true) || []; state.armies = state.armies.filter(x => x.f !== 'neutral' || !a.path.includes(x.at)); return { id: a.id, to, f: q.f, t: state.time };
  }
  function march(cols, max = 110) {
    return cols.filter(c => { const a = get(c.id); if (!a) return false; c.n = c.n || landN(a.u); if (landN(a.u) < Math.max(1, c.n * 0.3) && !a.meet) { a.u = zero(); state.dirty = true; return false; } if (state.time - c.t > max) { a.u = zero(); state.dirty = true; return false; }
      // ante una muralla no se quedan a esperar que la ciudad muera de hambre: a las 12 horas la rompen y se pelea
      if (a.at === null && a.atWall != null && a.atWall === a.to) { const p = P(a.to); p.food = Math.max(foodMax(p), 24); if (p.hg) p.hg.st = 0; if (!c.w) { c.w = state.time; if (mine(p)) K.toastBad(`${a.name}: ${T('llegaron a la muralla de', 'have reached the wall of', 'chegaram à muralha de')} ${p.name}.`); } if (state.time - c.w > 12 && !p.breach) { p.breach = true; p.wallDmg = wallMax(p); state.dirty = true; if (mine(p)) K.toastBad(`${T('Rompieron la muralla de', 'They have broken the wall of', 'Quebraram a muralha de')} ${p.name}.`); } }
      // una columna rechazada que se queda a rumiar en el camino se retira: si no, la misión siguiente tarda días en llegar
      if (a.at === null || a.at !== c.sa || c.hold > state.time || foesOf(c.f, a.at)) { c.sa = a.at; c.st = state.time; }
      else if (state.time - c.st > 18 && (c.w || landN(a.u) < c.n)) { a.u = zero(); state.dirty = true; return false; }
      if (c.hold > state.time) { if (a.at === null) a.prog = Math.min(a.prog, c.pr); else a.path = []; }
      else if (a.at !== null && a.at !== c.to && !a.path.length && !foesOf(c.f, a.at)) { const q = findPath(c.f, a.at, c.to, a.u, true); if (q && q.length) orderMove(a, canEnter(c.f, a.u, P(q[0])) ? q[0] : c.to); }
      return true; });
  }
  const foesOf = (f, i) => armiesAt(i).some(b => hostile(f, b.f));
  const allCols = () => (C().st.q || []).flatMap(x => x.col || []);
  const mission = () => TALES[C().id].missions[C().m - 1];
  const partOn = (q, i) => (q[i].after == null || [].concat(q[i].after).every(j => S().q[j].done));

  // ---------- take: tomar lugares ----------
  PARTS.take = {
    init(s, q) { s.got = {}; s.col = []; s.t0 = state.time; s.rl = 0; },
    tick(s, q) {
      for (const v of q.at) { const i = id(v), p = P(i); if (s.got[i]) continue;
        if (mine(p) && p.mem === 'raze' && q.whole) return K.fail(txt(q.whole));
        if (mine(p) && !p.conq) { s.got[i] = 1; if (p.mem === 'sack') s.sack = (s.sack || 0) + 1; const l = q.on && q.on[v]; if (l) scene({ title: p.name, sub: txt(mission().t), lines: txt(l) }); } }
      relief(s, q); s.col = march(s.col);
      if (q.by && state.time - s.t0 > q.by && !this.ok(s, q)) return K.fail(txt(q.late));
    },
    ok: (s, q) => Object.keys(s.got).length >= (q.need || q.at.length),
    goals(s, q, g) {
      if (q.t) g.push({ t: txt(q.t) + (q.at.length > 1 ? ` ${Object.keys(s.got).length}/${q.need || q.at.length}` : ''), ok: this.ok(s, q), go: id(q.at.find(v => !s.got[id(v)]) ?? q.at[0]) });
      if (!q.t || q.at.length > 1 && q.at.length < 5) for (const v of q.at) g.push({ t: `${T('Toma', 'Take', 'Tome')} ${nm(v)}`, ok: !!s.got[id(v)], go: id(v) });
      if (q.by) g.push({ t: `${T('Quedan ', 'Time left: ', 'Restam ')}${H(q.by - state.time + s.t0)}`, info: 1, bad: q.by - state.time + s.t0 < 24 }); colGoals(s, g);
    },
    marks: (s, q) => q.at.filter(v => !s.got[id(v)]).map(v => ({ i: id(v), c: '#ffd36a' })),
  };
  // refuerzos que salen a una hora fija de la misión: relief: [{ h, f, from, to, u, name }]
  function relief(s, q) { const R = q.relief || []; while (s.rl < R.length && state.time - s.t0 >= R[s.rl].h) { const r = R[s.rl++]; s.col.push(column(r)); K.toastBad(`${txt(r.name)}: ${T('van hacia', 'marching on', 'vão para')} ${nm(r.to)}.`); } }
  function colGoals(s, g) { for (const c of (s.col || []).slice(0, 3)) { const a = get(c.id); if (a) g.push({ t: `${a.name}: ${T('van hacia', 'marching on', 'vão para')} ${P(c.to).name}`, bad: 1, go: where(a) }); } }

  // ---------- hold: resistir oleadas ----------
  PARTS.hold = {
    init(s, q) { s.w = 0; s.col = []; s.next = state.time + (q.first ?? 16); },
    tick(s, q) {
      const at = q.at.map(id), lost = at.filter(i => !mine(P(i)));
      if (lost.length > (q.spare || 0)) { s.lost = s.lost || state.time; if (state.time - s.lost > (q.grace ?? 30)) return K.fail(txt(q.lost)); } else s.lost = 0;
      if (s.w < q.waves.length && !s.col.length && state.time >= s.next) { const W = [].concat(q.waves[s.w]); s.w++; for (const c of W) s.col.push(column(c)); s.wv = 1; K.toastBad(`${txt(W[0].name)} (${s.w}/${q.waves.length}): ${T('van hacia', 'marching on', 'vão para')} ${nm(W[0].to)}.`); }
      s.col = march(s.col, q.max || 100);
      if (s.wv && !s.col.length) { s.wv = 0; s.next = state.time + (q.gap ?? 20); const l = q.on && q.on[s.w]; if (l && !s.lost) scene({ title: nm(q.at[0]), sub: `${txt(mission().t)} · ${s.w}/${q.waves.length}`, ...(l.lines ? { ...l, lines: txt(l.lines), ch: l.ch && l.ch() } : { lines: txt(l) }) }); }
    },
    ok: (s, q) => s.w >= q.waves.length && !s.col.length && !s.lost,
    goals(s, q, g) {
      const at = q.at.map(id), bad = at.find(i => !mine(P(i))), n = q.waves.length;
      g.push({ t: `${txt(q.t) || `${T('Defiende', 'Defend', 'Defenda')} ${q.at.map(nm).join(T(' y ', ' and ', ' e '))}`}: ${Math.max(0, s.w - (s.col.length ? 1 : 0))}/${n}`, ok: this.ok(s, q), go: at[0] });
      if (s.lost) g.push({ t: `${T('¡Recupera', 'Win back', 'Retome')} ${P(bad).name}! ${T('Quedan ', 'Time left: ', 'Restam ')}${H((q.grace ?? 30) - state.time + s.lost)}`, bad: 1, go: bad });
      else if (s.col.length) colGoals(s, g); else if (s.w < n) g.push({ t: `${T('Próximo ataque en ', 'Next attack in ', 'Próximo ataque em ')}${H(s.next - state.time)}`, info: 1 });
    },
    marks: (s, q) => q.at.map(v => ({ i: id(v), c: mine(PV(v)) ? '#9fd0ff' : '#ff7a5c' })),
  };

  // ---------- go: llevar a alguien ----------
  // who: [{ n, at, u, stops: [lugar | { at, hrs, on }] }]; need: cuántos tienen que llegar
  const stop = v => v && typeof v === 'object' && !Array.isArray(v) ? v : { at: v };
  PARTS.go = {
    init(s, q) {
      s.t0 = state.time; s.rl = 0; s.col = [];
      s.g = q.who.map(w => { const a = army(me(), id(w.at), w.u, txt(w.n)); a.key = 1; return { id: a.id, at: a.at, i: 0, w: 0 }; });
      s.pat = (q.pat || []).map(r => ({ id: army(r.f, id(r.route[0]), Object.fromEntries(Object.entries(r.u).map(([k, v]) => [k, n1(v)])), txt(r.name)).id, r: r.route.map(id), k: 0, w: 0, f: r.f }));
    },
    find(x) { let a = get(x.id); if (!a) { a = state.armies.find(y => y.f === me() && (y.at === x.at || y.at === null && (y.to === x.at || y.from === x.at))); if (a) x.id = a.id; } if (a) x.at = where(a); return a; },
    tick(s, q) {
      for (const p of s.pat) { const x = get(p.id); if (!x || x.at === null || x.path.length || foesOf(p.f, x.at) || state.time < p.w) continue; p.k = (p.k + 1) % p.r.length; p.w = state.time + 8; const r = findPath(p.f, x.at, p.r[p.k], x.u, true); if (r) x.path = r; }
      relief(s, { relief: (q.relief || []).map(r => r.to === 'who' ? { ...r, to: (s.g.find(x => !x.ok && !x.dead) || s.g[0]).at } : r) });
      for (const c of s.col) if (q.hunt !== 0) { const t = s.g.find(x => !x.ok && !x.dead); if (t) c.to = t.at; } s.col = march(s.col, 72);
      s.g.forEach((x, k) => { if (x.ok || x.dead) return; const w = q.who[k], a = this.find(x);
        if (!a) { x.dead = 1; if (s.g.filter(y => !y.dead).length < (q.need || q.who.length)) return K.fail(txt(q.dead)); return K.toastBad(`${txt(w.n)}: ${T('no llegaron.', 'did not make it.', 'não chegaram.')}`); }
        const st = stop(w.stops[x.i]), i = id(st.at); if (a.at !== i || foes(i).length) { x.w = 0; return; }
        if (st.hrs) { x.w = x.w || state.time; if (state.time - x.w < st.hrs) return; }
        x.w = 0; x.i++; if (x.i >= w.stops.length) { x.ok = 1; if (w.stops.length === 1 && q.who.length > 1) K.toastGood(`${txt(w.n)}: ${T('llegaron a', 'reached', 'chegaram a')} ${P(i).name}.`); }
        if (st.on) { const l = txt(st.on); scene(l.lines ? l : { title: P(i).name, sub: txt(mission().t), lines: l }); } });
      if (q.limit && state.time - s.t0 > q.limit && !this.ok(s, q)) return K.fail(txt(q.late));
    },
    ok: (s, q) => s.g.filter(x => x.ok).length >= (q.need || q.who.length),
    goals(s, q, g) {
      s.g.forEach((x, k) => { const w = q.who[k], a = this.find(x); if (x.dead) return g.push({ t: `${txt(w.n)}: ${T('perdidos', 'lost', 'perdidos')}`, info: 1, bad: 1 });
        if (w.stops.length === 1) return g.push({ t: lead(txt(w.n), nm(stop(w.stops[0]).at)), ok: !!x.ok, go: x.ok ? null : a && where(a) !== id(stop(w.stops[0]).at) ? id(stop(w.stops[0]).at) : x.at });
        w.stops.forEach((v, j) => { if (j > x.i) return; const st = stop(v), r = st.hrs && x.w && j === x.i ? ` · ${T('faltan ', 'left: ', 'faltam ')}${H(st.hrs - state.time + x.w)}` : ''; g.push({ t: `${st.t ? txt(st.t) : lead(txt(w.n), nm(st.at))}${r}`, ok: j < x.i, go: id(st.at) }); });
        if (!x.ok && a) g.push({ t: `${txt(w.n)}: ${T('en', 'at', 'em')} ${P(where(a)).name} · ${Math.ceil(landN(a.u))}`, info: 1, go: where(a) }); });
      if (q.limit) g.push({ t: `${T('Quedan ', 'Time left: ', 'Restam ')}${H(q.limit - state.time + s.t0)}`, info: 1, bad: q.limit - state.time + s.t0 < 30 }); colGoals(s, g);
    },
    marks: (s, q) => s.g.flatMap((x, k) => x.ok || x.dead ? [] : [{ i: id(stop(q.who[k].stops[x.i]).at), c: '#ffd36a' }, { i: x.at, c: '#b9f0a0', s: 0.7 }]),
  };

  // ---------- save: llegar a tiempo a cada sitio ----------
  PARTS.save = {
    init(s, q) { s.t0 = state.time; s.ok = {}; s.no = {}; s.w = {}; for (const f of q.foe || []) army(f.f, id(f.at), Object.fromEntries(Object.entries(f.u).map(([k, v]) => [k, n1(v)])), txt(f.name)); },
    end: (s, q, k) => s.t0 + (q.first ?? 48) + k * (q.every ?? 20),
    tick(s, q) {
      q.at.forEach((v, k) => { const i = id(v); if (s.ok[i] || s.no[i]) return;
        if (state.time >= this.end(s, q, k)) { s.no[i] = 1; if (q.burn) { const p = P(i); p.fix = q.burn; p.terrain = q.burn; K.redraw(); } return K.toastBad(`${P(i).name}: ${txt(q.miss)}`); }
        if (!armiesAt(i).some(a => a.f === me()) || foes(i).length) { s.w[i] = 0; return; }
        s.w[i] = s.w[i] || state.time; if (state.time - s.w[i] >= (q.hrs ?? 6)) { s.ok[i] = 1; if (q.gain) K.addRes(q.gain); if (q.join) army(me(), i, q.join, txt(q.joinName)); const l = q.on && q.on[k]; K.toastGood(`${P(i).name}: ${txt(q.hit)}`); if (l) scene({ title: P(i).name, sub: txt(mission().t), lines: txt(l) }); } });
      if (Object.keys(s.no).length > q.at.length - (q.need || q.at.length)) return K.fail(txt(q.lost));
    },
    ok: (s, q) => Object.keys(s.ok).length + Object.keys(s.no).length >= q.at.length || (q.quick && Object.keys(s.ok).length >= (q.need || q.at.length)),
    goals(s, q, g) {
      const n = Object.keys(s.ok).length; g.push({ t: `${txt(q.t)}: ${n}/${q.at.length} (${T('mínimo', 'at least', 'mínimo')} ${q.need || q.at.length})`, ok: n >= (q.need || q.at.length), go: id(q.at.find(v => !s.ok[id(v)] && !s.no[id(v)]) ?? q.at[0]) });
      let c = 0; q.at.forEach((v, k) => { const i = id(v); if (s.ok[i] || s.no[i] || c++ > 2) return; const r = this.end(s, q, k) - state.time; g.push({ t: s.w[i] ? `${P(i).name}: ${T('listo en ', 'done in ', 'pronto em ')}${H((q.hrs ?? 6) - state.time + s.w[i])}` : `${P(i).name}: ${T('quedan ', 'time left ', 'restam ')}${H(r)}`, info: !(r < 20), bad: r < 20 && !s.w[i], go: i }); });
    },
    marks(s, q) { return q.at.flatMap((v, k) => { const i = id(v); return s.ok[i] || s.no[i] ? [] : [{ i, c: s.w[i] ? '#b9f0a0' : '#ff9a5c', p: Math.max(0, Math.min(1, (this.end(s, q, k) - state.time) / ((q.first ?? 48) + k * (q.every ?? 20)))) }]; }); },
  };

  // ---------- stock: juntar materiales y pagarlos por partes ----------
  PARTS.stock = {
    init(s) { s.n = 0; s.end = 0; s.t0 = state.time; },
    tick(s, q) { if (s.end && state.time >= s.end) { s.end = 0; s.n++; SND.play('coin'); const l = q.on && q.on[s.n]; if (l) scene({ title: txt(q.n), sub: `${s.n}/${q.steps}`, lines: txt(l) }); else K.toastGood(`${txt(q.n)}: ${s.n}/${q.steps}`); } if (q.by && state.time - s.t0 > q.by && s.n < q.steps) return K.fail(txt(q.late)); },
    ok: (s, q) => s.n >= q.steps,
    can: (s, q) => !s.end && s.n < q.steps && Object.keys(q.res).every(k => state.factions[me()].res[k] >= q.res[k]) && (!q.at || mine(PV(q.at))),
    goals(s, q, g) { g.push({ t: `${txt(q.t)}: ${s.n}/${q.steps}${s.end ? ` · ${H(s.end - state.time)}` : ''}`, ok: this.ok(s, q), go: q.at ? id(q.at) : null }); if (q.by) g.push({ t: `${T('Quedan ', 'Time left: ', 'Restam ')}${H(q.by - state.time + s.t0)}`, info: 1, bad: q.by - state.time + s.t0 < 24 }); },
    acts(s, q) { return s.n >= q.steps ? [] : [{ k: 'go', keep: 1, dis: !this.can(s, q), t: `${txt(q.n)} · ${Object.keys(q.res).map(k => ico(k) + q.res[k]).join(' ')}`, d: s.end ? `${T('En marcha. Quedan ', 'Under way. Time left: ', 'Em andamento. Restam ')}${H(s.end - state.time)}.` : txt(q.d) }]; },
    act(s, q) { if (!this.can(s, q)) return; const r = state.factions[me()].res; for (const k in q.res) r[k] -= q.res[k]; s.end = state.time + (q.hrs ?? 12); SND.play('coin'); K.hud(true); renderBar(); },
  };

  // ---------- pick: una decisión en medio de la misión ----------
  PARTS.pick = {
    init(s, q) { scene({ title: txt(q.title), sub: txt(mission().t), img: q.img, lines: txt(q.lines), ch: q.ch.map(o => ({ t: txt(o.t), d: txt(o.d), go: () => { s.done1 = 1; (C().pk = C().pk || {})[q.k] = o.k; if (o.fx) o.fx(HLP); renderAll(); } })) }); },
    tick(s, q) { if (!s.done1) this.init(s, q); }, ok: s => !!s.done1, goals() {},
  };

  // ---------- ask: averiguar con agentes ----------
  const ASK = { cost: 35, slow: 14, fast: 5, ss: 8, sf: 26 };
  PARTS.ask = {
    init(s) { s.sus = 0; s.ag = []; s.ev = {}; },
    n: (s, q) => Object.keys(s.ev).filter(k => (q.places[k] || {}).ev).length, hands: q => q.hands || 2,
    tick(s, q) {
      s.sus = Math.max(0, s.sus - 0.6); const back = s.ag.filter(x => x.end <= state.time); if (!back.length) return; s.ag = s.ag.filter(x => x.end > state.time);
      for (const x of back) { if (s.ev[x.k]) continue; const p = q.places[x.k]; s.ev[x.k] = 1; const n = this.n(s, q); scene({ title: txt(p.n), sub: p.end ? txt(mission().t) : p.ev ? `${T('Prueba', 'Evidence', 'Prova')} ${Math.min(n, q.need)}/${q.need}` : T('Nada útil', 'Nothing useful', 'Nada útil'), img: p.img, lines: p.lines ? txt(p.lines) : [[q.by, txt(p.r)], ...(p.ev && n === q.need && q.ready ? [[q.by, txt(q.ready)]] : [])] }); }
    },
    ok(s, q) { const e = Object.keys(q.places).find(k => q.places[k].end); return e ? !!s.ev[e] : this.n(s, q) >= q.need; },
    goals(s, q, g) { g.push({ t: `${txt(q.t)}: ${Math.min(q.need, this.n(s, q))}/${q.need}`, ok: this.n(s, q) >= q.need }); const e = Object.values(q.places).find(p => p.end); if (e) g.push({ t: txt(e.go || e.n), ok: this.ok(s, q) }); },
    acts(s, q) { return this.ok(s, q) ? [] : [{ k: 'open', keep: 1, t: `${txt(q.n)}${s.ag.length ? ` · ${s.ag.length}` : ''}` }]; },
    act(s, q) { SND.play('click'); this.show(s, q); },
    show(s, q) {
      const free = this.hands(q) - s.ag.length, gold = state.factions[me()].res.oro, lock = s.lock > state.time, n = this.n(s, q);
      box(`<div class="cpin cpnight"><header><small>${T('Misión', 'Mission', 'Missão')} ${C().m}</small><h1>${esc(txt(q.n))}</h1></header><p>${esc(txt(q.lede))}</p>
      <div class="cpbars"><span>${T('Pruebas', 'Evidence', 'Provas')} <b>${Math.min(q.need, n)}/${q.need}</b></span><span>${T('Agentes libres', 'Free agents', 'Agentes livres')} <b>${free}/${this.hands(q)}</b></span><span>${esc(txt(q.sus) || T('Sospecha', 'Suspicion', 'Suspeita'))} <b>${Math.round(s.sus)}/100</b><i class="cpbar"><i style="width:${Math.min(100, s.sus)}%"></i></i></span></div>
      ${lock ? `<p class="cpwarn">${esc(txt(q.shut))} ${T('Podrás seguir en ', 'You can go on in ', 'Você poderá continuar em ')}${H(s.lock - state.time)}.</p>` : ''}
      <div class="cppl">${Object.entries(q.places).map(([k, p]) => { const g = s.ag.find(a => a.k === k), got = s.ev[k], shut = p.end && n < q.need, dis = lock || free < 1 || gold < ASK.cost || shut;
        return `<article class="${got ? 'ok' : ''}${p.end ? ' off' : ''}"><h3>${esc(txt(p.n))}</h3>${got ? `<p>${esc(txt(p.r) || '')}</p>` : g ? `<p class="go">${T('Hay alguien ahí. Vuelve en ', 'Someone is there. Back in ', 'Há alguém ali. Volta em ')}${H(g.end - state.time)}.</p>` : `${p.d ? `<p>${esc(txt(p.d))}</p>` : ''}<div class="btns">${[0, 1].map(f => `<button class="gbtn" data-cp="x" data-k="${k}" data-f="${f}" ${dis ? 'disabled' : ''}>${f ? T('Rápido', 'Quickly', 'Rápido') : T('Con cuidado', 'Carefully', 'Com cuidado')} · ${ico('oro')}${ASK.cost} · ${fmtH(f ? ASK.fast : ASK.slow)} · +${f ? ASK.sf : ASK.ss}</button>`).join('')}</div>`}</article>`; }).join('')}</div>
      <p class="hint">${T('El número con + es la sospecha que suma. Baja sola con las horas.', 'The number with a + is the suspicion it adds. It fades by itself over time.', 'O número com + é a suspeita que soma. Ela baixa sozinha com as horas.')}</p>
      <div class="btns"><button class="btn" data-cp="close">${T('Volver al mapa', 'Back to the map', 'Voltar ao mapa')}</button></div></div>`, 'wide');
    },
    click(s, q, d) { const r = state.factions[me()].res, f = +d.f; if (!d.k || r.oro < ASK.cost || s.ag.length >= this.hands(q) || s.lock > state.time) return; r.oro -= ASK.cost; s.ag.push({ k: d.k, end: state.time + (f ? ASK.fast : ASK.slow) }); s.sus += f ? ASK.sf : ASK.ss; SND.play('coin'); if (s.sus >= 100) { s.sus = 55; s.lock = state.time + 24; s.ag = []; K.toastBad(txt(q.shut)); } this.show(s, q); renderBar(); },
  };

  // ---------- talk: una reunión tensa ----------
  // rounds: [{ say: [quién, texto], o: [{ t, c (cuánto calma o enoja), r: [quién, respuesta], k }] }]
  PARTS.talk = {
    init(s, q) { s.i = 0; s.calm = q.calm ?? 3; s.kk = []; s.r = null; }, auto: 1,
    tick() {}, ok: (s, q) => s.i >= q.rounds.length && !s.r,
    goals(s, q, g) { g.push({ t: `${txt(q.t)}: ${Math.min(s.i, q.rounds.length)}/${q.rounds.length}`, ok: this.ok(s, q) }); },
    acts(s, q) { return this.ok(s, q) ? [] : [{ k: 'open', keep: 1, t: txt(q.n) || T('Seguir hablando', 'Keep talking', 'Continuar a conversa') }]; },
    act(s, q) { if (this.ok(s, q)) return; SND.play('click'); this.show(s, q); },
    show(s, q) {
      const R = q.rounds[Math.min(s.i, q.rounds.length - 1)], L = s.r || R.say, who = CAMP.castOf(L[0]), max = q.max || 6, face = K.face(L[0]);
      box(`<div class="cpin cptk"><header><small>${esc(txt(mission().t))} · ${Math.min(s.i + 1, q.rounds.length)}/${q.rounds.length}</small><h1>${esc(txt(q.h || q.t))}</h1></header>
      <div class="cpbars"><span>${esc(txt(q.mood) || T('Calma', 'Calm', 'Calma'))} <b>${s.calm}/${max}</b><i class="cpcalm">${Array.from({ length: max }, (_, k) => `<i class="${k < s.calm ? 'on' : ''}"></i>`).join('')}</i></span></div>
      <div class="cptalk${who && who.me ? ' me' : ''}">${face}<div class="cptx">${who ? `<b>${esc(who.n)}</b><small>${esc(who.r || '')}</small>` : ''}<p>${esc(txt(L[1]))}</p></div></div>
      ${s.r ? `<div class="btns"><button class="btn" data-cp="x" data-n="1">${T('Seguir', 'Continue', 'Continuar')}</button></div>` : `<div class="cpans">${R.o.map((o, k) => `<button class="gbtn" data-cp="x" data-o="${k}">${esc(txt(o.t))}</button>`).join('')}</div>`}
      <p class="hint">${esc(txt(q.hint))}</p></div>`, 'wide');
    },
    click(s, q, d) {
      if (d.o != null && !s.r) { const o = q.rounds[s.i].o[+d.o]; s.calm = Math.min(q.max || 6, s.calm + o.c); if (o.k) s.kk.push(o.k); s.r = o.r; SND.play(o.c < 0 ? 'bad' : 'select'); s.i++; if (s.calm <= 0) s.bad = 1; return this.show(s, q); }
      if (d.n != null) { s.r = null; if (s.bad) { K.close(); return K.fail(txt(q.broke)); } if (s.i >= q.rounds.length) { C().talk = s.calm; return K.close(); } SND.play('click'); this.show(s, q); }
    },
  };

  // ---------- maze: escabullirse por turnos ----------
  // # pared · . suelo · b escondite · S entrada · X salida · o algo que hay que juntar antes de salir. r: rondas de los guardias, ida y vuelta
  const cell = (lv, y, x) => (lv.g[y] || '')[x] || '#';
  function tour(w) { const o = [w[0]]; for (let i = 1; i < w.length; i++) { let [y, x] = o[o.length - 1]; const [ty, tx] = w[i]; while (y !== ty || x !== tx) { if (y !== ty) y += Math.sign(ty - y); else x += Math.sign(tx - x); o.push([y, x]); } } return [...o, ...o.slice(1, -1).reverse()]; }
  function guard(lv, i, n) { const t = tour(lv.r[i]), a = t[n % t.length], b = t[(n + 1) % t.length]; return { y: a[0], x: a[1], dy: Math.sign(b[0] - a[0]), dx: Math.sign(b[1] - a[1]) }; }
  const gn = (s, i, n) => s.zz && s.zz.i === i ? n < s.zz.n ? s.zz.at : n - (s.zz.n - s.zz.at) : n;
  function sight(lv, s, n) { const v = new Set(); lv.r.forEach((_, i) => { if (s.zz && s.zz.i === i && n < s.zz.n) return; const g = guard(lv, i, gn(s, i, n)); v.add(g.y + ',' + g.x); for (let k = 1; k <= 3; k++) { const y = g.y + g.dy * k, x = g.x + g.dx * k; if (cell(lv, y, x) === '#') break; v.add(y + ',' + x); } }); return v; }
  const left = (lv, s) => lv.g.join('').split('o').length - 1 - Object.keys(s.it).length;
  PARTS.maze = {
    auto: 1,
    load(s, q) { q.levels[s.lv].g.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { s.y = y; s.x = x; } }); s.n = 0; s.zz = null; s.d = 1; s.it = {}; s.msg = ''; },
    init(s, q) { s.lv = 0; s.seen = 0; this.load(s, q); }, tick() {}, ok: s => !!s.out,
    goals(s, q, g) { g.push({ t: `${txt(q.t)}: ${s.lv}/${q.levels.length}`, ok: !!s.out }); },
    acts(s, q) { return s.out ? [] : [{ k: 'open', keep: 1, t: txt(q.n) }]; }, act(s, q) { if (s.out) return; SND.play('click'); this.show(s, q); },
    spot: (s, lv) => cell(lv, s.y, s.x) !== 'b' && sight(lv, s, s.n).has(s.y + ',' + s.x),
    hop(s, q, dy, dx) {
      const lv = q.levels[s.lv], c = cell(lv, s.y + dy, s.x + dx); if (c === '#') return; s.y += dy; s.x += dx; s.msg = '';
      const bust = () => { s.seen++; this.load(s, q); s.msg = txt(q.caught); SND.play('bad'); this.show(s, q); };
      if (this.spot(s, lv)) return bust(); if (c === 'o' && !s.it[s.y + ',' + s.x]) { s.it[s.y + ',' + s.x] = 1; SND.play('coin'); }
      s.n++; if (c === 'X' && !left(lv, s)) { SND.play('coin'); if (s.lv >= q.levels.length - 1) { s.out = 1; s.lv++; return K.close(); } s.lv++; this.load(s, q); return this.show(s, q); }
      if (this.spot(s, lv)) return bust(); SND.play('click'); this.show(s, q);
    },
    show(s, q) {
      const lv = q.levels[s.lv], see = sight(lv, s, s.n), G = {}; lv.r.forEach((_, i) => { const g = guard(lv, i, gn(s, i, s.n)); G[g.y + ',' + g.x] = { ...g, i, sl: s.zz && s.zz.i === i && s.n < s.zz.n }; }); const lf = left(lv, s);
      let h = ''; lv.g.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x], k = y + ',' + x, my = s.y === y && s.x === x, g = G[k], adj = c !== '#' && Math.abs(y - s.y) + Math.abs(x - s.x) === 1;
        h += `<button class="${c === '#' ? 'r' : c === 'b' ? 'b' : c === 'X' ? lf ? 'xx' : 'x' : ''}${see.has(k) && c !== '#' ? ' s' : ''}${adj ? ' a' : ''}" ${adj || g ? `data-cp="x" ${g && s.d && !adj ? `data-z="${g.i}"` : adj ? `data-y="${y - s.y}" data-x="${x - s.x}"` : 'disabled'}` : 'tabindex="-1" disabled'}>${my ? '<i class="me"></i>' : g ? `<i class="gd${g.sl ? ' zz' : ''}" style="--a:${g.dx > 0 ? 0 : g.dy > 0 ? 90 : g.dx < 0 ? 180 : 270}deg"></i>` : c === 'o' && !s.it[k] ? '<i class="it"></i>' : ''}</button>`; } });
      const B = (y, x, a, t) => `<button class="gbtn" data-cp="x" data-y="${y}" data-x="${x}" aria-label="${a}">${t || a}</button>`;
      box(`<div class="cpin cpst2 mz mz-${q.look || 'cueva'}"><header><small>${esc(txt(mission().t))} · ${s.lv + 1}/${q.levels.length}</small><h1>${esc(txt(lv.t))}</h1></header><div class="hsw"><div class="hsg" style="--c:${lv.g[0].length}">${h}</div><div class="hsd">
      <p>${esc(txt(q.lede))} ${T('Tú te mueves una casilla y después se mueven ellos. En lo amarillo te ven.', 'You move one square, then they move. In the yellow they see you.', 'Você se move uma casa e depois eles se movem. No amarelo eles veem você.')}</p>${lf ? `<p><b>${esc(txt(q.item))}: ${lf}</b></p>` : ''}
      <p class="${s.msg ? 'cpwarn' : 'hint'}">${esc(s.msg || (s.d ? txt(q.trick) : T('Ya usaste tu recurso en este tramo.', 'You have used your trick on this stretch.', 'Você já usou o seu recurso neste trecho.')))}</p>
      <div class="hsk"><span></span>${B(-1, 0, T('Arriba', 'Up', 'Cima'), '▲')}<span></span>${B(0, -1, T('Izquierda', 'Left', 'Esquerda'), '◀')}${B(0, 0, T('Esperar', 'Wait', 'Esperar'))}${B(0, 1, T('Derecha', 'Right', 'Direita'), '▶')}<span></span>${B(1, 0, T('Abajo', 'Down', 'Baixo'), '▼')}<span></span></div></div></div></div>`, 'wide');
    },
    click(s, q, d) { if (d.z != null) { if (!s.d) return; s.d = 0; s.zz = { i: +d.z, at: s.n, n: s.n + 6 }; SND.play('select'); return this.show(s, q); } if (d.y != null) this.hop(s, q, +d.y, +d.x); },
    key(s, q, k) { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], ' ': [0, 0] }[k]; if (d) { this.hop(s, q, ...d); return true; } },
  };

  // tableros del escondite, ya comprobados: todos tienen salida
  const MZ = [
    { g: ['#############', '#S..#...b.#.#', '##b.#.###...#', '#.#...o.#.#.#', '#.#.#.#b#...#', '#b....#....X#', '#############'], r: [[[5, 8], [5, 11]], [[2, 9], [5, 9]]] },
    { g: ['#############', '#S....o.#b..#', '#.#.#b#.#.###', '#...#...#...#', '##.##.#..##.#', '#o..#.#.b...#', '#.....#b###.#', '#.#.....#..X#', '#############'], r: [[[2, 7], [7, 7]], [[7, 4], [7, 7]], [[7, 3], [7, 7]]] },
    { g: ['#############', '#S#.......#.#', '#.b.###.o.#.#', '#.#b....#b..#', '#.###...#####', '#ob.#o#.....#', '###.####.##.#', '#..........X#', '#############'], r: [[[1, 5], [1, 9]], [[7, 4], [7, 10]], [[7, 4], [7, 10]], [[5, 7], [5, 11]]] },
    { g: ['#############', '#S....#.....#', '##b##b#.#.#.#', '#...#.ob....#', '#.####.#..#.#', '#..b.......X#', '#############'], r: [[[1, 11], [5, 11]], [[5, 6], [5, 11]]] },
    { g: ['#############', '#S.b..#.....#', '#####....#..#', '#.b.#..oob#.#', '###...#.#.#.#', '#b..#...#...#', '#.#####.#.#.#', '#.........#X#', '#############'], r: [[[2, 5], [2, 8]], [[7, 3], [7, 9]], [[4, 9], [7, 9]]] },
    { g: ['#############', '#S...b..b...#', '###.#######.#', '#.......o..o#', '#.#######.o##', '#b#.........#', '#.#.#.#..##.#', '#....b#....X#', '#############'], r: [[[1, 6], [1, 11]], [[3, 3], [3, 9]], [[7, 1], [7, 5]], [[1, 6], [1, 11]]] },
    { g: ['#############', '#S..#...b...#', '###.#.###.#.#', '#.#b....#.#.#', '#b..#.###...#', '#.......o.bX#', '#############'], r: [[[2, 3], [5, 3]], [[2, 11], [5, 11]]] },
    { g: ['#############', '#S..#o.b....#', '###.#.b##.#o#', '#.#.#...#.#.#', '#.#.#.##.b#.#', '#.#.#.....#.#', '#.#b#.#####.#', '#..........X#', '#############'], r: [[[5, 5], [5, 9]], [[5, 6], [5, 9]], [[7, 8], [7, 11]]] },
    { g: ['#############', '#S..#.......#', '#...#..##.#.#', '#.......b.#.#', '#.##....###.#', '#o#...#o..b.#', '#.#.###b###.#', '#....o.b#..X#', '#############'], r: [[[7, 2], [7, 7]], [[1, 6], [1, 11]], [[7, 2], [7, 7]], [[3, 4], [3, 9]]] },
  ];

  // la pieza de ese tipo que está activa: [estado, datos]
  function cur(k) { const q = mission().parts; for (let i = 0; i < q.length; i++) if (q[i].p === k && S().q[i].on && !S().q[i].done) return [S().q[i], q[i]]; return []; }

  P_EMB.gharrak = EMB.umbral; if (!PORTRAIT.gharrak) PORTRAIT.gharrak = PORTRAIT.umbral;

  // ---------- Recursos propios de cada facción (skills de la misión) ----------
  // fx: slow (frena columnas v horas) · hurt (les quita una parte v) · call (llega tropa u a un lugar) · o una función
  function useSkill(k) {
    const s = S(), q = (mission().skills || [])[k], w = s.sk[k]; if (!q || !skillOk(q, w)) return; const r = state.factions[me()].res; for (const x in q.cost || {}) r[x] -= q.cost[x];
    w.n--; w.cd = state.time + (q.cd || 0); SND.play('select'); const cols = allCols();
    if (q.fx === 'slow' || q.slow) for (const c of cols) { const a = get(c.id); if (!a) continue; c.hold = state.time + (q.slow || q.v); if (a.at === null) c.pr = a.prog; else a.path = []; }
    if (q.fx === 'hurt') for (const c of cols) { const a = get(c.id); if (a) for (const x in a.u) a.u[x] = Math.floor(a.u[x] * (1 - q.v)); }
    if (q.fx === 'call') army(me(), id(q.to), q.u, txt(q.name)); if (typeof q.fx === 'function') q.fx(HLP);
    state.armies = state.armies.filter(a => count(a.u) > 0); state.dirty = true; K.toastGood(txt(q.say)); K.hud(true); renderAll();
  }
  const skillOk = (q, w) => w.n > 0 && state.time >= w.cd && (!/slow|hurt/.test(q.fx) || allCols().length > 0) && Object.keys(q.cost || {}).every(x => state.factions[me()].res[x] >= q.cost[x]);
  const HLP = { army: (at, u, n) => army(me(), id(at), u, n), foe: (f, at, u, n) => army(f, id(at), Object.fromEntries(Object.entries(u).map(([k, v]) => [k, n1(v)])), n), res: o => K.addRes(o), id, P: PV, give(f, list) { for (const v of list) { const i = id(v), p = P(i); if (p.owner === f) continue; const b = p.owner; for (const a of state.armies) if (a.at === i && a.f !== f && hostile(f, a.f)) a.u = zero(); p.owner = f; p.queue = []; p.siege = null; delete p.conq; if (b === me()) for (const a of state.armies) if (a.f === b && (a.at === i || a.to === i)) { a.at = id(TALES[C().id].home || C().id); a.from = a.to = null; a.prog = 0; a.path = []; a.atWall = null; } } state.armies = state.armies.filter(a => count(a.u) > 0); ROADV++; K.redraw(); }, rel(o) { C().rel = { ...C().rel, ...o }; K.forceRel(); }, ter(list, t) { for (const v of list) { const p = PV(v); p.fix = t; p.terrain = t; } K.redraw(); }, C };

  // ---------- Armar una campaña ----------
  const TALES = {};
  function tale(Q) {
    TALES[Q.id] = Q; const MI = Q.missions, ME = Q.fac || Q.id; // fac: la facción que juega, cuando el capítulo es común a todas
    const others = () => Object.keys(Q.lands).filter(f => f !== ME);
    function setup(d) {
      newGame(ME, { mode: 'single', sp: 'real', pace: 'rapida', dif: d, tut: false, obj: false, live: false, umbAwake: !!Q.umb, outFix: BASE_FIDS.filter(f => f !== ME && f !== 'umbral' && !Q.lands[f]) }, [...new Set([ME, ...Object.keys(Q.lands), ...(Q.add || [])])].filter(f => typeof PUEBLOS !== 'undefined' && PUEBLOS[f]));
      MEMO = {}; REEFS_ = null; K.blank();
      const zone = [...new Set([...K.zoneOf(Q.zone.links || [], []), ...(Q.zone.at || []).map(id), ...Object.values(Q.lands).flatMap(l => [...(l.at || []), ...Object.keys(l.towns || {})].map(id)), ...Object.values(Q.lands).flatMap(l => (l.links || []).flatMap(K.link)), ...Q.armies.map(a => id(a[1])), ...places(Q), ...roads(Q)])].filter(i => i >= 0 && !(i < NL && CWILD[i]));
      for (const [a, b] of Q.zone.sea || []) for (const i of seaWay(id(a), id(b))) if (!zone.includes(i)) zone.push(i);
      state.camp = { id: Q.id, ...(Q.ctx ? { ctx: Q.ctx } : {}), tale: 1, v: 1, m: 0, zone, open: false, ban: [], still: [...others(), 'umbral'].filter(f => f !== ME), st: {}, cl: {}, rel: {} }; state.umb = state.umb || {}; state.umb.wake = state.umb.next = 1e9; if (ME === 'umbral') Object.assign(state.umb, { woke: true, at: -1e6 }); // jugada por la persona, Umbral está despierto
      state.home = {};
      for (const f in Q.lands) { const L = Q.lands[f]; for (const k of L.links || []) for (const i of K.link(k)) if (!CWILD[i]) K.own(f, i); for (const v of L.at || []) K.own(f, id(v));
        for (const k in L.towns || {}) { const b = L.towns[k], i = id(k), cap = k === L.cap; K.own(f, i, cap, b); if (!cap) { P(i).city = true; P(i).pop = popInit(P(i)); } } state.factions[f].alive = true; }
      for (const [f, v, u, n] of Q.armies) army(f, id(v), f === ME ? u : Object.fromEntries(Object.entries(u).map(([k, x]) => [k, n1(x)])), n && txt(n));
      for (const i of zone) { const p = state.provs[i]; if (p && p.owner === 'neutral' && p.terrain !== 'arrecife' && !armiesAt(i).length) K.wildMen(p, Q.wild ?? 0.8); }
      Object.assign(state.factions[ME].res, { grano: 320, madera: 300, hierro: 220, oro: 300, piedra: 180, ...(Q.res || {}) }); state.factions.umbral.alive = true;
      if (Q.after) Q.after(HLP); ROADV++; state.dirty = true;
    }
    function start(m, s, c) {
      const q = MI[m - 1]; c.rel = { ...(q.rel || {}) }; c.ban = (q.ban || []).map(id); s.q = q.parts.map(() => ({})); s.sk = (q.skills || []).map(k => ({ n: k.n || 1, cd: 0 })); if (q.begin) q.begin(HLP, c); K.forceRel();
      q.parts.forEach((x, i) => { if (partOn(q.parts, i) && x.p !== 'pick') { s.q[i].on = 1; PARTS[x.p].init(s.q[i], x); } });
    }
    const openAuto = () => { const q = mission().parts, i = q.findIndex((x, j) => S().q[j].on && !S().q[j].done && PARTS[x.p].auto); if (i >= 0 && !S().q[i].shown) { S().q[i].shown = 1; PARTS[q[i].p].show(S().q[i], q[i]); } };
    function tick(m, s) {
      const q = MI[m - 1]; if (s.won) return;
      for (let i = 0; i < q.parts.length; i++) { const x = q.parts[i], y = s.q[i], X = PARTS[x.p]; if (y.done) continue;
        if (!y.on) { if (!partOn(q.parts, i)) continue; y.on = 1; X.init(y, x); if (X.auto && !CAMP.busy()) openAuto(); continue; }
        X.tick(y, x); if (C().fail) return; if (X.ok(y, x)) { y.done = 1; for (const c of y.col || []) { const a = get(c.id); if (a) a.u = zero(); } if (x.then) txt(x.then); } }
      state.armies = state.armies.filter(a => count(a.u) > 0);
      if (s.q.every(y => y.done) && !CAMP.busy()) { s.won = 1; const w = q.win; if (w.res) K.addRes(w.res); if (w.fx) w.fx(HLP, C());
        if (m < 4) scene({ title: txt(w.title), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: w.img || q.img, lines: [...txt(w.lines), ...(w.res ? [[null, `${txt(w.why) || T('Recibes', 'You receive', 'Você recebe')}: ${Object.keys(w.res).map(k => `+${w.res[k]} ${RESN(k)}`).join(', ')}.`]] : [])] }, () => K.startMission(m + 1));
        else scene({ title: txt(w.title), sub: T('La decisión', 'The Decision', 'A decisão'), img: w.img || q.img, lines: txt(w.lines), ch: Object.keys(Q.ends).map(k => ({ t: txt(Q.ends[k].t), d: txt(Q.ends[k].d), go: () => decide(k) })) }); }
    }
    function decide(k) {
      const c = C(), e = Q.ends[k]; c.dec = k; if (e.res) K.addRes(e.res); if (e.fx) e.fx(HLP, c); K.forceRel(); K.redraw();
      const fin = () => K.win({ talk: c.talk }), let2 = () => Q.letter ? scene({ title: T('La carta del rey', 'The King\'s Letter', 'A carta do rei'), sub: T('Llegó con tres años de demora', 'It came three years late', 'Chegou com três anos de atraso'), img: 'esc-cartas', lines: txt(Q.letter) }, fin) : fin();
      scene({ title: txt(e.title), sub: T('Final', 'Ending', 'Final'), img: e.img, lines: txt(e.lines) }, () => Q.last ? Q.last(k, fin) : Q.clue ? (c.cl[Q.clue] = 1, K.clueScene(Q.clue, 1, let2)) : let2());
    }
    CAMP.add(() => ({
      id: Q.id, ctx: Q.ctx, me: Q.me, home: Q.home || Q.id, keep: [...others(), 'umbral'], hush: [Q.clue, ...(Q.hush || [])].filter(Boolean), setup, start, tick, art: Q.art, css: Q.css,
      M: () => [null, ...MI.map(q => ({ t: txt(q.t), img: q.img, go: q.go && txt(q.go) }))], INTRO: () => [null, ...MI.map(q => txt(q.intro))],
      goals(c, s, g) { MI[c.m - 1].parts.forEach((x, i) => { if (s.q[i] && s.q[i].on) { if (s.q[i].done) { const o = []; PARTS[x.p].goals(s.q[i], x, o); if (o[0]) g.push({ t: o[0].t, ok: 1 }); } else PARTS[x.p].goals(s.q[i], x, g); } }); if (!g.length) g.push({ t: txt(MI[c.m - 1].t), info: 1 }); },
      acts(c, s) { const q = MI[c.m - 1], o = []; q.parts.forEach((x, i) => { if (s.q[i].on && !s.q[i].done && PARTS[x.p].acts) for (const a of PARTS[x.p].acts(s.q[i], x)) o.push({ ...a, k: `p${i}` }); });
        (q.skills || []).forEach((k, i) => { const w = s.sk[i]; if (w.n > 0) o.push({ k: `s${i}`, keep: 1, dis: !skillOk(k, w), t: `${txt(k.t)}${Object.keys(k.cost || {}).map(r => ` · ${ico(r)}${k.cost[r]}`).join('')}${(k.n || 1) > 1 ? ` · ${w.n}` : ''}`, d: txt(k.d) }); }); return o; },
      act(a) { const i = +a.slice(1); if (a[0] === 's') useSkill(i); else { const x = mission().parts[i]; PARTS[x.p].act(S().q[i], x); } },
      click(d) { const q = mission().parts, i = q.findIndex((x, j) => S().q[j].on && !S().q[j].done && PARTS[x.p].click); if (i >= 0) PARTS[q[i].p].click(S().q[i], q[i], d); },
      key(k) { if (!S().q || !document.querySelector('#campOv .mz')) return; const [s, q] = cur('maze'); return s && PARTS.maze.key(s, q, k); },
      after: () => openAuto(), focus: m => { const f = MI[m - 1].focus; return f == null ? null : id(f); }, lose: () => mine(PV(Q.home || Q.id)) ? '' : txt(Q.lose),
      draw: x => marks(x), pow: Q.pow, swamp: Q.swamp, cast: () => txt(Q.cast), lee: () => txt(Q.lee || {}), place: () => txt(Q.place), decName: d => txt(Q.ends[d].name),
      end: c => ({ over: Q.over, lede: txt(Q.lede), board: txt(Q.board), cards: [[T('Tu decisión', 'Your decision', 'Sua decisão'), txt(Q.ends[c.dec].card[0]), txt(Q.ends[c.dec].card[1])], ...(Q.card ? [txt(Q.card)] : [])] }),
      world: c => ({ ...(Q.ends[c.dec].world || {}), line: txt(Q.line), still: Object.keys(Q.lands).filter(f => XTRA.includes(f)) }),
      _p: { PARTS, Q, id, cur, skillOk, useSkill, sight, tour, cell },
    }));
  }
  // las zonas de mar que unen dos puertos, por el camino más corto
  function seaWay(a, b) { const from = new Map(), q = [a]; from.set(a, -1); while (q.length) { const i = q.shift(); if (i === b) { const o = []; for (let c = from.get(b); c !== a && c !== undefined; c = from.get(c)) o.push(c); return o; } for (const n of GEO.adj[i]) if (!from.has(n) && (n >= NL || n === b)) { from.set(n, i); q.push(n); } } return []; }
  // todos los lugares que nombran las misiones tienen que quedar dentro del mapa de la campaña
  function places(Q) { const o = [], one = v => { if (v === 'who' || v == null) return; if (typeof v === 'object' && !Array.isArray(v)) return one(v.at); const i = id(v); if (i >= 0) o.push(i); }, many = v => Array.isArray(v) && typeof v[0] !== 'number' ? v.forEach(one) : one(v);
    for (const m of Q.missions) for (const p of m.parts) { many(p.at); for (const c of [...(p.waves || []).flat(), ...(p.relief || []), ...(p.foe || [])]) { one(c.from); one(c.to); one(c.at); } for (const r of p.pat || []) r.route.forEach(one); for (const w of p.who || []) { one(w.at); w.stops.forEach(one); } } return o; }
  // y también los caminos entre esos lugares, para que las columnas siempre puedan llegar
  function road(a, b) { if (a < 0 || b < 0 || a >= NL || b >= NL || a === b) return []; const from = new Map([[a, -1]]), q = [a]; while (q.length) { const i = q.shift(); if (i === b) { const o = []; for (let c = i; c !== -1; c = from.get(c)) o.push(c); return o.length < 16 ? o : []; } for (const n of GEO.adj[i]) if (n < NL && !from.has(n) && !CWILD[n]) { from.set(n, i); q.push(n); } } return []; }
  function roads(Q) { const o = [], R = (a, b) => a == null || b == null || a === 'who' || b === 'who' || o.push(...road(id(a), id(b)));
    for (const m of Q.missions) for (const p of m.parts) { for (const c of [...(p.waves || []).flat(), ...(p.relief || [])]) R(c.from, c.to === 'who' ? null : c.to); for (const r of p.pat || []) r.route.forEach((v, i) => i && R(r.route[i - 1], v)); for (const w of p.who || []) { let a = w.at; for (const v of w.stops) { const b = stop(v).at; R(a, b); a = b; } } if (/take|save|hold/.test(p.p)) for (const v of p.at) R(Q.home || Q.id, v); } return o; }
  const XTRA = ['osric', 'antorcha', 'gharrak'];
  const RESN = k => ({ grano: T('de grano', 'grain', 'de grão'), madera: T('de madera', 'wood', 'de madeira'), hierro: T('de hierro', 'iron', 'de ferro'), oro: T('de oro', 'gold', 'de ouro'), piedra: T('de piedra', 'stone', 'de pedra') })[k];

  // aros sobre el mapa: dónde hay que ir y cuánto tiempo queda
  function marks(x) {
    const c = C(), s = c.st, q = TALES[c.id] && TALES[c.id].missions[c.m - 1]; if (!q || !s.q) return; ring(x, q.parts.flatMap((p, i) => s.q[i].on && !s.q[i].done && PARTS[p.p].marks ? PARTS[p.p].marks(s.q[i], p) : []));
  }
  function ring(x, L) { const t = performance.now() / 1000, z = Math.max(1, 0.75 / cam.z); x.save(); x.lineCap = 'round'; for (const m of L) { const p = P(m.i); if (!p) continue; const r = (58 + Math.sin(t * 2.4) * 5) * (m.s || 1) * Math.min(1.6, z); x.beginPath(); x.ellipse(p.x, p.y + 6, r, r * 0.62, 0, 0, 7); x.strokeStyle = 'rgba(20,12,6,.55)'; x.lineWidth = 9 * z; x.stroke(); x.beginPath(); x.ellipse(p.x, p.y + 6, r, r * 0.62, 0, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (m.p ?? 1)); x.strokeStyle = m.c; x.lineWidth = 4.5 * z; x.stroke(); } x.restore(); }

  const css = document.createElement('style'); css.textContent = `
.cpans{display:grid;gap:9px}#campOv .cpans .gbtn{text-align:left;font-size:16.5px;line-height:1.4;padding:12px 15px}.cpcalm{display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle}.cpcalm i{width:16px;height:16px;border-radius:50%;background:rgba(0,0,0,.5);border:1px solid var(--gold-dim)}.cpcalm .on{background:radial-gradient(circle at 40% 35%,#ffe7a8,#d39a35)}
.hsg .it{inset:26%;border-radius:4px;transform:rotate(45deg);background:linear-gradient(135deg,#fff3c4,#e0a53a);box-shadow:0 0 10px 3px rgba(255,214,110,.6)}.hsg .xx{background:radial-gradient(circle,#8d7a55 0 26%,#5a4a30 60%,#39415c 100%)}
.mz-cueva .hsg{background:#0c0a08}.mz-cueva .hsg button{background:#4a4038}.mz-cueva .hsg .r{background:linear-gradient(135deg,#1c1713 48%,#2a221b 50%)}.mz-cueva .hsg .b{background:radial-gradient(circle at 32% 60%,#7b6a58 0 26%,transparent 28%),radial-gradient(circle at 66% 44%,#6a5a4a 0 28%,transparent 30%),#332b24}.mz-cueva .hsg .me{background:radial-gradient(circle at 50% 40%,#fff 0 24%,#ffd48a 45%,#c9782a 100%);box-shadow:0 0 14px 4px rgba(255,190,100,.8)}
.mz-ceniza .hsg{background:#0d0808}.mz-ceniza .hsg button{background:#4b3a38}.mz-ceniza .hsg .r{background:linear-gradient(135deg,#1d1212 48%,#33201c 50%)}.mz-ceniza .hsg .b{background:radial-gradient(circle at 40% 50%,#8a8580 0 30%,transparent 32%),#332626}.mz-ceniza .hsg .me{background:radial-gradient(circle at 50% 40%,#fff 0 20%,#c9c5c0 45%,#6d6864 100%);box-shadow:0 0 14px 4px rgba(255,140,80,.7)}
.mz-mar .hsg{background:#04141c}.mz-mar .hsg button{background:#1d5a6b}.mz-mar .hsg .r{background:linear-gradient(135deg,#0a2a35 48%,#103c49 50%)}.mz-mar .hsg .b{background:radial-gradient(circle at 34% 40%,#e08a7a 0 20%,transparent 22%),radial-gradient(circle at 64% 60%,#c9657a 0 26%,transparent 28%),#17424f}.mz-mar .hsg .me{background:radial-gradient(circle at 50% 40%,#fff 0 24%,#9df0e6 45%,#1f9c92 100%);box-shadow:0 0 14px 4px rgba(120,240,225,.8)}
.mz-hielo .hsg{background:#0b1520}.mz-hielo .hsg button{background:#5d7f97}.mz-hielo .hsg .r{background:linear-gradient(135deg,#1f3447 48%,#2c475e 50%)}.mz-hielo .hsg .b{background:radial-gradient(circle at 40% 50%,#eef7ff 0 32%,transparent 34%),#3f5d73}
@media (max-width:760px),(max-height:520px){#campOv .cpans .gbtn{font-size:15.5px;padding:10px 12px}}`; document.head.appendChild(css);
  CAMP.tale = tale; CAMP.pz = { PARTS, id, column, march, HLP, ring, army: army, txt, H, tour, sight, cell, MZ };
})();
