// El Gran Cerrojo en la parte abierta de la campaña (Emiliano 2026-12-27: «debería ser casi imposible que se pueda tomar por Umbral...
// Umbral debería atacar y atacar y atacar para poder tomarlo y debilitarlo»).
// La puerta frena a Umbral aunque la provincia no tenga dueño ni murallas. Umbral la golpea en oleadas con tropas de verdad: cada una se gasta
// contra el bronce y le saca un poco. Con soldados adentro aguanta mucho más, y entre oleadas se repara. Solo cuando llega a cero pueden pasar.
// Mientras está cerrada, Umbral tampoco sale por mar. Si maneja a Umbral una persona, no hay puerta que valga.
// Estado en state.camp.lock = { hp: 0 a 1, n: oleadas, next: próxima, w: aviso ya dado, t: desde cuándo está rota y sin grauls }. Ganchos: lockShut en index.html.
(() => {
  'use strict';
  const K = CAMP.kit, { T, C, wildMen } = K;
  const N = {
    gap: 24, both: 3,           // horas entre oleadas, y cuántas puede haber a la vez
    size: 24, grow: 0.7, max: 90, // tropas de una oleada: base, más por día de juego, tope
    min: 12, part: 0.45,        // con menos no sale; y nunca manda más de esta parte de sus tropas
    hit: 0.000022,              // daño por soldado y hora
    die: 0.05,                  // bajas por hora al pie de la puerta
    men: 25,                    // con esta tropa defendiendo, la mitad de daño y el doble de bajas
    rest: 0.25,                 // la oleada se deshace cuando le queda esta parte
    fix: 0.012, fixMen: 10, wild: 0.003, // reparación por día: con dueño y soldados, y sin ellos
    back: 0.25,                 // con cuánto vuelve a cerrarse al recuperarla
  };
  const id = () => campId('cerrojo'), ai = () => !isHuman('umbral');
  let E = { s: null, v: null };
  // las tierras de Umbral: todo lo que se alcanza a pie desde su Fortaleza sin pasar por la puerta
  function east() {
    if (E.s === GEO) return E.v;
    const v = new Set([UMBRAL_CAP]), q = [UMBRAL_CAP], L = id();
    while (q.length) for (const n of GEO.adj[q.pop()]) if (n < NL && n !== L && !CWILD[n] && !v.has(n)) { v.add(n); q.push(n); }
    E = { s: GEO, v }; return v;
  }
  const get = () => {
    const c = C(); if (!c || !c.open || !ai()) return null;
    if (!c.lock) c.lock = { hp: P(id()).owner === 'umbral' ? 0 : 1, n: 0, next: state.time + 12 }; // partidas guardadas de antes: si ya la tomó, quedó rota
    return c.lock;
  };
  // al abrirse el mapa: la puerta está cerrada y Umbral, del otro lado
  function start() {
    if (!ai()) return; const L = id(), v = east(); C().lock = { hp: 1, n: 0, next: state.time + 12 };
    for (const p of state.provs) if (p.owner === 'umbral' && !v.has(p.id)) { p.owner = 'neutral'; p.siege = null; p.queue = []; wildMen(p, 1.3); }
    state.armies = state.armies.filter(a => a.f !== 'umbral' || v.has(a.at !== null ? a.at : a.from));
  }
  const waves = () => state.armies.filter(a => a.f === 'umbral' && a.lk);
  const atDoor = a => a.at === null && a.to === id() && a.prog >= WALL_STOP - 1e-6;
  function send(l) {
    const u = east(), tot = troopsOf('umbral'), dif = difAI('umbral').umb, want = Math.min(N.max, (N.size + N.grow * state.time / 24) * dif, tot * N.part); if (want < N.min) return false;
    const idle = state.armies.filter(a => a.f === 'umbral' && !a.lk && a.at !== null && !a.path.length && u.has(a.at) && P(a.at).owner === 'umbral' && !armiesAt(a.at).some(b => hostile('umbral', b.f)) && landN(a.u) >= N.min).sort((a, b) => landN(b.u) - landN(a.u));
    for (const a of idle) {
      const L = id(), w = GEO.adj[L].filter(i => u.has(i)).map(i => findPath('umbral', a.at, i, a.u, true)).filter(Boolean).sort((x, y) => x.length - y.length)[0]; if (!w) continue; // hasta el pie de la puerta, y de ahí contra ella
      w.push(L);
      const n = landN(a.u), b = n > want * 1.2 ? splitArmy(a, want / n) || a : a;
      b.lk = 1; b.n0 = count(b.u); b.path = w; b.ord = []; l.n++; state.dirty = true;
      addLog(`${T('Umbral vuelve a marchar contra el Gran Cerrojo', 'Umbral marches on the Great Lock again', 'Umbral marcha de novo contra o Grande Ferrolho')}: ${Math.round(b.n0)} ${T('tropas', 'troops', 'tropas')}.`, 'me'); return true;
    }
    return false;
  }
  function warn(l) {
    const k = l.hp <= 0.1 ? 4 : l.hp <= 0.25 ? 3 : l.hp <= 0.5 ? 2 : l.hp <= 0.75 ? 1 : 0; if (k <= (l.w || 0)) { if (l.hp > [2, 0.85, 0.6, 0.35, 0.2][l.w || 0]) l.w = k; return; }
    l.w = k; const m = [null, T('El Gran Cerrojo tiene grietas', 'The Great Lock is cracking', 'O Grande Ferrolho tem rachaduras'), T('El Gran Cerrojo está a la mitad', 'The Great Lock is down to half', 'O Grande Ferrolho está pela metade'), T('El Gran Cerrojo cede', 'The Great Lock is giving way', 'O Grande Ferrolho está cedendo'), T('El Gran Cerrojo está por caer', 'The Great Lock is about to fall', 'O Grande Ferrolho está prestes a cair')][k];
    const tx = `${m}: ${T('le queda un', '', 'resta')} ${pct(l)} %${T('', ' left', '')}. ${T('Con un ejército adentro aguanta mucho más.', 'With an army inside it holds far longer.', 'Com um exército dentro resiste muito mais.')}`.replace(':  ', ': ');
    addLog(tx, 'bad'); toast(tx, 'bad');
  }
  // una vez por hora de juego
  function tick() {
    const l = get(); if (!l) return; const p = P(id());
    if (l.hp <= 0) { // rota: se vuelve a cerrar cuando la recupera un reino, o si los grauls no llegaron a tomarla
      const near = state.armies.some(a => a.f === 'umbral' && (a.at === p.id || (a.at === null && a.to === p.id)));
      if (p.owner === 'umbral' || near) { delete l.t; return; }
      if (l.t == null) l.t = state.time; if (state.time - l.t < 12) return;
      delete l.t; l.hp = N.back; l.w = 3; l.next = state.time + N.gap; state.dirty = true;
      const tx = T('El Gran Cerrojo vuelve a estar cerrado, pero muy dañado. Déjale un ejército para repararlo.', 'The Great Lock is shut again, but badly damaged. Leave an army there to repair it.', 'O Grande Ferrolho está fechado de novo, mas muito danificado. Deixe um exército ali para repará-lo.'); addLog(tx, 'good'); toast(tx, 'good'); return;
    }
    const D = state.armies.reduce((s, a) => s + (a.at === p.id && hostile('umbral', a.f) ? landN(a.u) : 0), 0), g = D / N.men; let hit = 0;
    for (const a of waves()) {
      if (atDoor(a)) {
        const n = count(a.u), d = n * Math.min(0.5, N.die * (1 + Math.min(3, g))); hit += n * N.hit / (1 + g);
        for (const k of UT) a.u[k] *= 1 - d / Math.max(0.01, n); tally('umbral', 'dead', d); if (p.owner !== 'neutral') tally(p.owner, 'kill', d);
        if (count(a.u) < a.n0 * N.rest) a.u = zero(); // la oleada se quebró contra la puerta
      } else if (a.at !== null && !a.path.length) delete a.lk; // quedó peleando por el camino: vuelve a ser una tropa más
    }
    if (hit) {
      l.hp = Math.max(0, l.hp - hit); p.battle = state.time; state.dirty = true;
      if (l.hp <= 0) { const tx = T('¡Cayó el Gran Cerrojo! La Hueste de Umbral cruza la puerta.', 'The Great Lock has fallen! The Host of Umbral is pouring through the door.', 'O Grande Ferrolho caiu! A Hoste de Umbral atravessa a porta.'); addLog(tx, 'bad'); toast(tx, 'bad'); SND.play('bad'); for (const a of waves()) delete a.lk; return; }
      warn(l);
    } else if (l.hp < 1) { l.hp = Math.min(1, l.hp + (p.owner !== 'neutral' && D >= N.fixMen ? N.fix : N.wild) / 24); warn(l); }
    if (state.time >= l.next && waves().length < N.both) l.next = state.time + (send(l) ? N.gap : 6);
  }
  const pct = l => Math.max(1, Math.round(l.hp * 100));
  const on = () => { const l = C() && C().open && ai() && C().lock; return l || null; };
  // línea para la ficha de la provincia
  function note(p) {
    const l = on(); if (!l || p.id !== id()) return '';
    return l.hp <= 0 ? ` · <b class="warn">${T('la puerta está rota', 'the door is broken', 'a porta está quebrada')}</b>` : ` · <b style="color:#e8c06a" title="${T('Umbral no puede pasar mientras la puerta resista. Con soldados adentro recibe menos daño y se repara más rápido.', 'Umbral cannot pass while the door holds. With soldiers inside it takes less damage and is repaired faster.', 'Umbral não pode passar enquanto a porta resistir. Com soldados dentro ela sofre menos dano e é reparada mais rápido.')}">${T('puerta', 'door', 'porta')} ${pct(l)} %</b>`;
  }
  const goal = () => { const l = on(); return l ? [{ t: `${T('El Gran Cerrojo', 'The Great Lock', 'O Grande Ferrolho')}: ${l.hp > 0 ? pct(l) + ' %' : T('roto', 'broken', 'quebrado')}`, info: 1, bad: l.hp <= 0.25 ? 1 : 0, go: id() }] : []; };
  // cuánto le queda, para la barra del mapa; -1 si no hay nada que mostrar
  const bar = p => { const l = on(); return l && l.hp > 0 && l.hp < 0.995 && p.id === id() ? l.hp : -1; };
  CAMP.lock = { start, tick, note, goal, bar, east, N };
})();
