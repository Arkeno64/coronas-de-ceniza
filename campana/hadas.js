// Campaña corta de las hadas: «Dos secretos» (guion aprobado por Emiliano 2026-12-24).
// Cuatro misiones: perder a los hombres en la niebla sin matar a ninguno, colarse en Valcorona (recuerdo), cuidar el tocón y escuchar a tres invitados.
// El motor (diálogos, tarjeta, fin, seguir jugando) está en campana.js; acá solo va lo propio de esta campaña.
CAMP.add(K => {
  'use strict';
  const { T, C, S, pv, mine, sc, own, army, scene } = K, ID = K.pvId;
  const near = (x, y) => { const pts = CAMPGEO.model().pts; let b = -1, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (!p.wild && d < bd) { bd = d; b = i; } }); return b; };
  let PLC = null;
  const L = () => PLC || (PLC = { // el bosque de Brumalia
    puerta: near(273, 373), lirios: near(207, 376), norte: near(212, 340), alba: near(265, 336), linde: near(308, 358), colina: near(171, 337), loma: near(167, 384),
    helechos: near(232, 487), cruce: near(288, 498), sur: near(273, 528), sauces: near(233, 535), poniente: near(189, 499),
    campoN: near(343, 373), campoE: near(323, 483), campoS: near(263, 563),
    // alrededor del Primer Árbol
    t1: near(574, 436), t2: near(611, 425), t3: near(640, 447), t4: near(652, 483), t5: near(643, 528), t6: near(608, 558), t7: near(573, 573), t8: near(551, 541), t9: near(512, 551), t10: near(539, 480),
    kharO: near(536, 438), kharE: near(698, 460), varnE: near(658, 562), varnO: near(631, 597) });
  const forest = () => { const l = L(); return [ID('hada'), l.puerta, l.lirios, l.norte, l.alba, l.linde, l.colina, l.loma, l.helechos, l.cruce, l.sur, l.sauces, l.poniente]; };
  const ring = () => { const l = L(); return [l.t1, l.t2, l.t3, l.t4, l.t5, l.t6, l.t7, l.t8, l.t9, l.t10]; };
  const groves = () => [L().lirios, L().alba, L().helechos, L().sauces];
  const get = id => state.armies.find(a => a.id === id);

  function setup(d) {
    newGame('hada', { mode: 'single', sp: 'real', pace: 'rapida', dif: d, tut: false, obj: false, live: false, outFix: ['aldric', 'thalyr', 'eldwen', 'durnhal', 'myrr', 'saltmar'] }, ['hada', 'antorcha']);
    K.blank();
    const l = L(), base = forest();
    state.camp = { id: 'hada', v: 1, m: 0, zone: [...base, l.campoN, l.campoE, l.campoS], open: false, ban: [l.campoN, l.campoE, l.campoS, l.kharO, l.kharE, l.varnE, l.varnO, ID('oeste')], still: ['antorcha', 'varn', 'khardun'], st: {}, cl: {}, rel: {}, zv: 1, fog: {}, burnt: {} };
    state.umb.wake = 1e9; state.home = {};
    for (const i of base) own('hada', i); own('hada', ID('hada'), 1, { prod: 2, muro: 1, cuartel: 1, establo: 1, mercado: 1 });
    for (const i of [l.campoN, l.campoE, l.campoS]) own('antorcha', i);
    army('hada', ID('hada'), { lan: 6, arq: 6 }, T('Guardia del rocío', 'Dew Guard', 'Guarda do orvalho'));
    Object.assign(state.factions.hada.res, { grano: 260, madera: 260, hierro: 180, oro: 260, piedra: 120 }); state.factions.umbral.alive = true; state.factions.antorcha.alive = false;
    ROADV++; state.dirty = true;
  }

  const M = () => [null,
    { t: T('El bosque arde', 'The Forest Burns', 'O bosque arde'), img: 'esc-bosque' },
    { t: T('La noche que hablamos', 'The Night We Spoke', 'A noite em que falamos'), img: 'esc-ventana', go: T('Entrar en Valcorona', 'Enter Valcorona', 'Entrar em Valcorona') },
    { t: T('Los anillos', 'The Rings', 'Os anéis'), img: 'esc-tocon' },
    { t: T('Un solo oído', 'A Single Ear', 'Um só ouvido'), img: 'esc-concilio', go: T('Escuchar', 'Listen', 'Escutar') }];

  const INTRO = () => [null, [
    [null, T('Hace tres inviernos murió el rey Aldemar. En los pueblos de los hombres corre un rumor: que lo envenenaron, y que el veneno salió de las flores de Brumalia, el bosque de las hadas.', 'King Aldemar died three winters ago. In the towns of men there is a rumour: that he was poisoned, and that the poison came from the flowers of Brumalia, the forest of the fairies.', 'Há três invernos morreu o rei Aldemar. Nos povoados dos homens corre um boato: que o envenenaram, e que o veneno saiu das flores de Brumalia, o bosque das fadas.')],
    ['lirien', T('Mi reina, vienen hombres con antorchas. Dicen que van a quemar todas las flores.', 'My queen, men with torches are coming. They say they will burn every flower.', 'Minha rainha, vêm homens com tochas. Dizem que vão queimar todas as flores.')],
    ['selene', T('No hubo ningún veneno.', 'There was no poison.', 'Não houve veneno nenhum.')],
    ['lirien', T('¿Cómo lo sabes?', 'How do you know?', 'Como você sabe?')],
    ['selene', T('Porque sé adónde fue el rey. Levanten la niebla. Que se pierdan y vuelvan a sus casas. Que no muera ninguno: ya cargo con uno.', 'Because I know where the king went. Raise the mist. Let them lose their way and go home. Let none of them die: I already carry one.', 'Porque sei aonde o rei foi. Levantem a névoa. Que se percam e voltem para casa. Que não morra nenhum: já carrego um.')],
    [null, T('Toca una provincia tuya y usa «Echar niebla». La columna que entra en la niebla se da la vuelta. A la segunda vez que se pierde, se rinde y se va.', 'Tap one of your provinces and use "Raise mist". A column that walks into the mist turns around. The second time it gets lost, it gives up and leaves.', 'Toque numa província sua e use «Lançar névoa». A coluna que entra na névoa dá meia-volta. Na segunda vez que se perde, desiste e vai embora.')],
  ], [
    ['lirien', T('Se fueron. ¿Vas a decirme ahora adónde fue el rey?', 'They are gone. Will you tell me now where the king went?', 'Foram embora. Vai me dizer agora aonde o rei foi?')],
    ['selene', T('Fue hace tres inviernos, en Valcorona. Entré por su ventana para contarle algo que nadie más sabía. Fue la última vez que le hablé a un hombre.', 'It was three winters ago, in Valcorona. I came in through his window to tell him something no one else knew. It was the last time I spoke to a man.', 'Foi há três invernos, em Valcorona. Entrei pela janela dele para contar algo que ninguém mais sabia. Foi a última vez que falei com um homem.')],
    [null, T('Esto es un recuerdo. Lleva a Selene hasta la ventana del rey sin que la guardia la vea.', 'This is a memory. Bring Selene to the king\'s window without the guards seeing her.', 'Isto é uma lembrança. Leve Selene até a janela do rei sem que a guarda a veja.')],
  ], [
    [null, T('El Primer Árbol era el más viejo de Valdmora. Los hombres lo talaron para hacer un trono. Queda el tocón, y las hadas todavía le cuentan los anillos.', 'The First Tree was the oldest in Valdmora. Men cut it down to make a throne. Only the stump remains, and the fairies still count its rings.', 'A Primeira Árvore era a mais velha de Valdmora. Os homens a derrubaram para fazer um trono. Resta o toco, e as fadas ainda contam os seus anéis.')],
    ['lirien', T('Khar-Dun baja del norte a tomar Puerto Oeste, y Varn sale a cortarle el paso. Los dos ejércitos van a cruzarse justo aquí.', 'Khar-Dun is marching down from the north to take Puerto Oeste, and Varn is moving to cut them off. The two armies will cross right here.', 'Khar-Dun desce do norte para tomar Puerto Oeste, e Varn sai para cortar o caminho. Os dois exércitos vão se cruzar bem aqui.')],
    ['selene', T('Entre las raíces hay algo enterrado, más viejo que cualquier reino. No dejen que pisen el tocón.', 'Something is buried among the roots, older than any realm. Do not let them trample the stump.', 'Entre as raízes há algo enterrado, mais velho do que qualquer reino. Não deixem que pisem no toco.')],
    [null, T('El tocón sufre cuando un ejército ocupa las provincias que lo rodean o pelea en ellas. Usa la niebla para desviar las columnas, y a tus tropas para recuperar el terreno: en la niebla pegan más fuerte.', 'The stump suffers when an army holds or fights in the provinces around it. Use the mist to turn columns away, and your troops to win back ground: they hit harder in the mist.', 'O toco sofre quando um exército ocupa as províncias em volta ou luta nelas. Use a névoa para desviar as colunas, e as suas tropas para retomar o terreno: na névoa elas batem mais forte.')],
  ], [
    [null, T('Lo que había entre las raíces eran urnas, cientos, de un pueblo que nadie recuerda. Selene hace lo que no hacía desde aquella noche: invita a los hombres a Brumalia.', 'What lay among the roots were urns, hundreds of them, from a people no one remembers. Selene does what she has not done since that night: she invites men to Brumalia.', 'O que havia entre as raízes eram urnas, centenas, de um povo que ninguém lembra. Selene faz o que não fazia desde aquela noite: convida os homens a Brumalia.')],
    ['selene', T('Tengo dos secretos. El primero: por qué falla el Gran Cerrojo, la puerta que encierra a la ceniza. El segundo: el rey dejó una hija, y sé dónde vive.', 'I have two secrets. The first: why the Great Lock, the door that holds back the ash, is failing. The second: the king left a daughter, and I know where she lives.', 'Tenho dois segredos. O primeiro: por que falha o Grande Ferrolho, a porta que prende a cinza. O segundo: o rei deixou uma filha, e sei onde ela vive.')],
    ['lirien', T('¿Y a quién se los vas a contar?', 'And whom will you tell?', 'E a quem você vai contar?')],
    ['selene', T('Primero quiero saber qué haría cada uno. Que duerman aquí esta noche. Nosotras escuchamos.', 'First I want to know what each of them would do. Let them sleep here tonight. We will listen.', 'Primeiro quero saber o que cada um faria. Que durmam aqui esta noite. Nós escutamos.')],
  ]];

  // ---------- Niebla ----------
  const FOG_H = 12, FOG_MAX = 3, FOG_R = 8;
  const foggy = i => (C().fog || {})[i] > state.time;
  function stepFog() { const c = C(); for (const i in c.fog) if (c.fog[i] <= state.time) { delete c.fog[i]; needFrame = true; } if (c.dew < FOG_MAX && state.time >= c.dewT) { c.dew++; c.dewT = state.time + FOG_R; } if (c.dew >= FOG_MAX) c.dewT = state.time + FOG_R; }
  const fogOkAt = i => i != null && i >= 0 && i < NL && !foggy(i) && i !== ID('hada') && (C().m === 1 ? forest() : ring()).includes(i);
  function cast() {
    const c = C(), i = selProv; if (!c.dew || !fogOkAt(i)) return; c.dew--; c.fog[i] = state.time + FOG_H; SND.play('select'); needFrame = true;
    for (const x of c.st.col || []) { const a = get(x.id); if (a && a.at === i) lose(x, a); } K.hud(true); renderAll();
  }
  // la columna entró en la niebla: vuelve sobre sus pasos y, a la segunda, se rinde
  function lose(x, a) {
    x.lost++; x.brn = 0; const war = C().m === 3; if (war) for (const k in a.u) a.u[k] = Math.floor(a.u[k] * 0.75);
    if (x.lost >= 2) { x.gone = 1; a.u = zero(); C().st.out++; state.dirty = true; return K.toastGood(war ? T('Una columna se perdió en la niebla y se volvió por donde vino.', 'A column got lost in the mist and went back the way it came.', 'Uma coluna se perdeu na névoa e voltou por onde veio.') : T('Una columna se rindió: los hombres vuelven a sus casas.', 'A column has given up: the men are going home.', 'Uma coluna desistiu: os homens voltam para casa.')); }
    const back = x.path[Math.max(0, x.k - 1)]; a.at = back; a.from = a.to = null; a.prog = 0; a.path = []; a.atWall = null; x.k = Math.max(0, x.k - 1); x.wait = state.time + 9; state.dirty = true;
    K.toastGood(T('Se perdieron en la niebla. Una vez más y se rinden.', 'They got lost in the mist. Once more and they will give up.', 'Eles se perderam na névoa. Mais uma vez e desistem.'));
  }
  function column(f, path, u, name) {
    const n = {}; for (const k in u) n[k] = Math.max(1, Math.round(u[k] * sc())); const a = army(f, path[0], n, name); state.dirty = true;
    return { id: a.id, path, k: 0, lost: 0, wait: 0, t: state.time };
  }
  function step(x) { // devuelve la provincia donde está parada, o null
    const a = get(x.id); if (!a || x.gone) return null; if (a.at === null) return null;
    const j = x.path.indexOf(a.at); if (j >= 0) x.k = j; if (foggy(a.at) && a.at !== x.path[0] && x.fogAt !== x.k + '@' + C().fog[a.at]) { x.fogAt = x.k + '@' + C().fog[a.at]; lose(x, a); return null; }
    if (state.time < x.wait) return a.at; if (!a.path.length && x.k < x.path.length - 1 && !(a.f !== P(a.at).owner && canAttack(a.f, P(a.at))) && !armiesAt(a.at).some(b => hostile(a.f, b.f))) a.path = [x.path[x.k + 1]];
    return a.at;
  }

  // --- misión 1: los hombres de las antorchas
  const RAIDS = () => { const l = L(), N = l.campoN, E = l.campoE, W = l.campoS; return [
    [[N, l.linde, l.alba]], [[E, l.cruce, l.helechos]], [[N, l.linde, l.puerta, l.lirios]], [[W, l.sauces]], [[E, l.cruce, l.sur, l.sauces], [N, l.linde, l.alba]], [[W, l.sur, l.helechos], [N, l.linde, l.puerta, l.lirios]]]; };
  const NR = 8, BURN = 10, live = () => groves().filter(i => !C().burnt['g' + i]);
  function start(m, s, c) {
    const l = L(); c.fog = {}; c.dew = FOG_MAX; c.dewT = state.time + FOG_R;
    if (m === 1) { c.rel = { antorcha: 'alianza', varn: 'paz', khardun: 'paz' }; s.w = 0; s.next = state.time + 8; s.col = []; s.out = 0; }
    if (m === 2) { s.lv = 0; s.seen = 0; load(s); }
    if (m === 3) {
      c.zone = [...forest(), l.campoN, l.campoE, l.campoS, ...ring(), l.kharO, l.kharE, l.varnE, l.varnO, ID('oeste')]; c.zv = 2; c.rel = { varn: 'guerra', khardun: 'guerra' }; const vk = rel('varn', 'khardun'); if (vk) { vk.st = 'guerra'; vk.op = -60; }
      for (const i of ring()) own('hada', i); for (const i of [l.varnE, l.varnO, ID('oeste')]) own('varn', i); for (const i of [l.kharO, l.kharE]) own('khardun', i);
      const p = P(l.t1); p.city = true; p.name = T('Campamento del Tocón', 'Stump Camp', 'Acampamento do Toco'); Object.assign(p.b, { prod: 1, muro: 1, cuartel: 1 }); p.pop = popInit(p);
      army('hada', l.t1, { lan: 8, arq: 6 }, T('Guardianas del tocón', 'Keepers of the Stump', 'Guardiãs do toco')); army('hada', l.t5, { lan: 6, arq: 5 }, T('Vigías del claro', 'Clearing Watch', 'Vigias da clareira'));
      for (const [f, i] of [['varn', l.varnE], ['varn', l.varnO], ['varn', ID('oeste')], ['khardun', l.kharO], ['khardun', l.kharE]]) army(f, i, { lan: 9, arq: 5 });
      s.hp = 100; s.w = 0; s.next = state.time + 14; s.col = []; s.out = 0;
    }
    if (m === 4) { s.left = 5; s.got = {}; s.say = {}; }
  }
  function tick1(s) {
    const R = RAIDS();
    if (s.w < R.length && state.time >= s.next) { for (const p of R[s.w]) s.col.push(column('antorcha', p, { lan: 5 + s.w, arq: 2 }, T('Hombres con antorchas', 'Men with Torches', 'Homens com tochas'))); s.w++; s.next = state.time + Math.round(17 / Math.sqrt(sc())); K.toastBad(`${T('Entran hombres con antorchas al bosque', 'Men with torches are entering the forest', 'Homens com tochas entram no bosque')} (${s.w}/${R.length})`); }
    for (const x of s.col) { const at = step(x), a = get(x.id); if (at == null || !a || x.gone) continue; const g = x.path[x.path.length - 1];
      if (at === g) { if (C().burnt['g' + g]) { x.gone = 1; a.u = zero(); s.out++; continue; } x.brn = x.brn || state.time; if (state.time - x.brn >= BURN) { C().burnt['g' + g] = 1; x.gone = 1; a.u = zero(); s.out++; needFrame = true; state.dirty = true; K.toastBad(`${P(g).name}: ${T('las flores ardieron.', 'the flowers have burned.', 'as flores queimaram.')}`); } } }
    s.col = s.col.filter(x => !x.gone && get(x.id));
    if (live().length < 2) return K.fail(T('Se quemaron tres de los cuatro claros. Sin flores no hay rocío, y sin rocío no hay niebla: Brumalia queda a la vista de todos.', 'Three of the four glades have burned. Without flowers there is no dew, and without dew there is no mist: Brumalia lies open for all to see.', 'Três das quatro clareiras queimaram. Sem flores não há orvalho, e sem orvalho não há névoa: Brumalia fica à vista de todos.'));
    if (s.w >= R.length && !s.col.length) { C().groves = live().length; K.addRes({ madera: 200, oro: 200, grano: 150 });
      scene({ title: T('Nadie murió en la niebla', 'No One Died in the Mist', 'Ninguém morreu na névoa'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-bosque', lines: [
        ['lirien', T('El último salió llorando. Dice que su reina de las hadas le habló con la voz de su madre.', 'The last one came out crying. He says the fairy queen spoke to him with his mother\'s voice.', 'O último saiu chorando. Diz que a rainha das fadas falou com ele com a voz da mãe.')],
        ['selene', T('Solo le dije por dónde se salía.', 'I only told him the way out.', 'Só disse a ele por onde se saía.')],
        [null, `${T('Claros de flores a salvo: ', 'Flower glades saved: ', 'Clareiras de flores a salvo: ')}${live().length}/4. ${T('Recibes +200 de madera, +200 de oro y +150 de grano.', 'You receive +200 wood, +200 gold and +150 grain.', 'Você recebe +200 de madeira, +200 de ouro e +150 de grão.')}`]] }, () => K.startMission(2)); }
  }

  // --- misión 2: el recuerdo. Un tablero por turnos: te mueves una casilla y después se mueve la guardia
  // # techo · . calle · b seto (escondite) · S entrada · X salida. Cada guardia recorre su ronda de ida y vuelta y ve tres casillas adelante
  const LV = () => [
    { t: T('La muralla', 'The Wall', 'A muralha'), g: ['#########', '#S..b...#', '#.##.##.#', '#....b..#', '#.##.##.#', '#...b..X#', '#########'], r: [[[3, 3], [3, 1]], [[5, 7], [5, 1]].reverse(), [[1, 7], [3, 7]]] },
    { t: T('Los patios', 'The Courtyards', 'Os pátios'), g: ['###########', '#S...b...b#', '#.##.#.##.#', '#.b..#.#..#', '#.##.....b#', '#..b.#.##.#', '##.#.#...X#', '###########'], r: [[[5, 3], [5, 1]], [[2, 4], [6, 4]], [[1, 9], [1, 6]], [[4, 9], [4, 6]]] },
    { t: T('La torre del rey', 'The King\'s Tower', 'A torre do rei'), g: ['###########', '#S.b..#..X#', '#.#.#...#.#', '#.#.#.#.#.#', '#..b..#.b.#', '##.##.#.#.#', '#..#..b...#', '###########'], r: [[[4, 1], [4, 5]], [[1, 5], [6, 5]], [[6, 7], [2, 7]], [[1, 9], [6, 9]]] }];
  const cellOf = (lv, y, x) => (lv.g[y] || '')[x] || '#';
  // ronda completa casilla por casilla, ida y vuelta
  function tour(w) { const o = [w[0]]; for (let i = 1; i < w.length; i++) { let [y, x] = o[o.length - 1]; const [ty, tx] = w[i]; while (y !== ty || x !== tx) { y += Math.sign(ty - y); x += y === ty || Math.sign(ty - y) === 0 ? Math.sign(tx - x) : 0; o.push([y, x]); } } return [...o, ...o.slice(1, -1).reverse()]; }
  const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1], wait: [0, 0] };
  function guard(lv, i, n) { const t = tour(lv.r[i]), a = t[n % t.length], b = t[(n + 1) % t.length]; return { y: a[0], x: a[1], dy: Math.sign(b[0] - a[0]), dx: Math.sign(b[1] - a[1]) }; }
  function sight(lv, n, zz) { const v = new Set(); lv.r.forEach((_, i) => { if (zz && zz.i === i && n < zz.n) return; const g = guard(lv, i, n - (zz && zz.i === i ? zz.n - zz.at : 0)); v.add(g.y + ',' + g.x); for (let k = 1; k <= 3; k++) { const y = g.y + g.dy * k, x = g.x + g.dx * k; if (cellOf(lv, y, x) === '#') break; v.add(y + ',' + x); } }); return v; }
  function load(s) { const g = LV()[s.lv].g; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === 'S') { s.y = y; s.x = x; } s.n = 0; s.zz = null; s.dust = 1; s.msg = ''; }
  function spotted(s) { const lv = LV()[s.lv]; return cellOf(lv, s.y, s.x) !== 'b' && sight(lv, s.n, s.zz).has(s.y + ',' + s.x); }
  function hop(dy, dx) {
    const s = S(), lv = LV()[s.lv], ch = cellOf(lv, s.y + dy, s.x + dx); if (ch === '#') return; s.y += dy; s.x += dx; s.msg = '';
    if (spotted(s)) return caught(s); s.n++; if (ch === 'X') { SND.play('coin'); if (s.lv >= 2) return king(s); s.lv++; load(s); return stealth(); }
    if (spotted(s)) return caught(s); SND.play('click'); stealth();
  }
  function caught(s) { s.seen++; const l = s.lv; load(s); s.lv = l; s.msg = T('Un guardia te vio. Selene se deshace en niebla y vuelve a empezar.', 'A guard saw you. Selene melts into mist and starts over.', 'Um guarda viu você. Selene se desfaz em névoa e recomeça.'); SND.play('bad'); stealth(); }
  function dust(i) { const s = S(); if (!s.dust) return; s.dust = 0; s.zz = { i, at: s.n, n: s.n + 6 }; SND.play('select'); stealth(); }
  function stealth() {
    const s = S(), lv = LV()[s.lv], see = sight(lv, s.n, s.zz), G = {}; lv.r.forEach((_, i) => { const zz = s.zz && s.zz.i === i, sl = zz && s.n < s.zz.n, g = guard(lv, i, sl ? s.zz.at : s.n - (zz ? s.zz.n - s.zz.at : 0)); G[g.y + ',' + g.x] = { ...g, i, sl }; });
    let h = ''; lv.g.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x], k = y + ',' + x, me = s.y === y && s.x === x, g = G[k], adj = c !== '#' && Math.abs(y - s.y) + Math.abs(x - s.x) === 1;
      const cls = `${c === '#' ? 'r' : c === 'b' ? 'b' : c === 'X' ? 'x' : ''}${see.has(k) && c !== '#' ? ' s' : ''}${adj ? ' a' : ''}`;
      h += `<button class="${cls}" ${adj || g ? `data-cp="x" ${g && s.dust && !adj ? `data-z="${g.i}"` : adj ? `data-y="${y - s.y}" data-x="${x - s.x}"` : 'disabled'}` : 'tabindex="-1" disabled'}>${me ? '<i class="me"></i>' : g ? `<i class="gd${g.sl ? ' zz' : ''}" style="--a:${g.dx > 0 ? 0 : g.dy > 0 ? 90 : g.dx < 0 ? 180 : 270}deg"></i>` : ''}</button>`; } });
    K.box(`<div class="cpin cpst2"><header><small>${T('Misión 2 · Recuerdo', 'Mission 2 · Memory', 'Missão 2 · Lembrança')} · ${s.lv + 1}/3</small><h1>Valcorona: ${lv.t}</h1></header>
      <div class="hsw"><div class="hsg" style="--c:${lv.g[0].length}">${h}</div><div class="hsd">
      <p>${T('Llega a la ventana iluminada. Tú te mueves una casilla y después se mueve la guardia. En lo amarillo te ven; en los setos no.', 'Reach the lit window. You move one square, then the guards move. In the yellow they see you; in the hedges they do not.', 'Chegue à janela iluminada. Você se move uma casa e depois a guarda se move. No amarelo eles veem você; nas sebes não.')}</p>
      <p class="${s.msg ? 'cpwarn' : 'hint'}">${s.msg || (s.dust ? T('Una vez por barrio puedes dormir a un guardia durante seis turnos: tócalo.', 'Once per district you can put a guard to sleep for six turns: tap them.', 'Uma vez por bairro você pode adormecer um guarda por seis turnos: toque nele.') : T('Ya usaste el polvo de sueño en este barrio.', 'You have used the sleeping dust in this district.', 'Você já usou o pó do sono neste bairro.'))}</p>
      <div class="hsk"><span></span><button class="gbtn" data-cp="x" data-y="-1" data-x="0" aria-label="${T('Arriba', 'Up', 'Cima')}">▲</button><span></span><button class="gbtn" data-cp="x" data-y="0" data-x="-1" aria-label="${T('Izquierda', 'Left', 'Esquerda')}">◀</button><button class="gbtn" data-cp="x" data-y="0" data-x="0">${T('Esperar', 'Wait', 'Esperar')}</button><button class="gbtn" data-cp="x" data-y="0" data-x="1" aria-label="${T('Derecha', 'Right', 'Direita')}">▶</button><span></span><button class="gbtn" data-cp="x" data-y="1" data-x="0" aria-label="${T('Abajo', 'Down', 'Baixo')}">▼</button><span></span></div></div></div></div>`, 'wide');
  }
  function king(s) {
    K.close(); C().quiet = s.seen;
    scene({ title: T('La ventana del rey', 'The King\'s Window', 'A janela do rei'), sub: T('Hace tres inviernos', 'Three winters ago', 'Há três invernos'), img: 'esc-ventana', lines: [
      ['rey', T('No grites, que hay guardias. ¿O la que tiene que gritar soy yo?', 'Do not shout, there are guards. Or am I the one who should shout?', 'Não grite, há guardas. Ou sou eu que deveria gritar?')],
      ['selene', T('El Gran Cerrojo se está abriendo, Aldemar. Hace dos siglos los gnomos dijeron que lo habían cerrado para siempre. Mintieron. Solo se cierra desde adentro, y alguien se quedó ahí para sostenerlo. Ya no golpea.', 'The Great Lock is opening, Aldemar. Two centuries ago the gnomes said they had shut it for good. They lied. It only closes from the inside, and someone stayed there to hold it. They no longer knock.', 'O Grande Ferrolho está se abrindo, Aldemar. Há dois séculos os gnomos disseram que o tinham fechado para sempre. Mentiram. Só se fecha por dentro, e alguém ficou ali para segurá-lo. Já não bate.')],
      ['rey', T('Entonces hay que relevarlo. No para siempre: hasta que hagamos una puerta mejor. ¿Quién más sabe esto?', 'Then someone must take their place. Not forever: only until we build a better door. Who else knows?', 'Então é preciso rendê-lo. Não para sempre: até fazermos uma porta melhor. Quem mais sabe disso?')],
      ['selene', T('Tú y yo.', 'You and I.', 'Você e eu.')],
      [null, T('Selene lo vio partir antes del alba, con siete soldados. Diez días después volvieron siete jinetes. El rey no estaba. Valcorona anunció que había muerto de fiebre.', 'Selene watched him leave before dawn with seven soldiers. Ten days later, seven riders came back. The king was not among them. Valcorona announced he had died of a fever.', 'Selene o viu partir antes do amanhecer, com sete soldados. Dez dias depois voltaram sete cavaleiros. O rei não estava. Valcorona anunciou que ele tinha morrido de febre.')],
      ['selene', T('Y yo no se lo dije a nadie.', 'And I told no one.', 'E eu não contei a ninguém.')]] }, () => K.startMission(3));
  }

  // --- misión 3: el tocón
  const WAVES = () => { const l = L(), W = [l.varnO, l.t7, l.t8, l.t9, l.t10, l.kharO], E = [l.varnE, l.t5, l.t4, l.t3, l.kharE], r = x => [...x].reverse(); return [
    [['varn', W, { lan: 8, arq: 4 }], ['khardun', r(W), { lan: 7, arq: 4 }]], [['khardun', r(E), { lan: 10, arq: 6 }], ['varn', E, { lan: 8, arq: 4 }]],
    [['varn', W, { lan: 13, arq: 7 }], ['khardun', r(E), { lan: 12, arq: 7 }]], [['varn', E, { lan: 15, arq: 8 }], ['khardun', r(W), { lan: 15, arq: 8 }], ['varn', W, { lan: 10, arq: 5 }]]]; };
  function tick3(s) {
    const Wv = WAVES(), R = ring();
    if (s.w < Wv.length && state.time >= s.next) { for (const [f, p, u] of Wv[s.w]) s.col.push(column(f, p, u, f === 'varn' ? T('Lanzas de Varn', 'Spears of Varn', 'Lanças de Varn') : T('Hachas de Khar-Dun', 'Axes of Khar-Dun', 'Machados de Khar-Dun'))); s.w++; s.next = state.time + 34; K.toastBad(`${T('Varn y Khar-Dun entran al claro', 'Varn and Khar-Dun are entering the clearing', 'Varn e Khar-Dun entram na clareira')} (${s.w}/${Wv.length})`); if (s.w === 2) urns(); }
    for (const x of s.col) { const a = get(x.id); if (!a) { x.gone = 1; continue; } const at = step(x); if (x.gone) continue; if (at === x.path[x.path.length - 1]) { x.gone = 1; a.u = zero(); state.dirty = true; } else if (state.time - x.t > 130) { x.gone = 1; a.u = zero(); } }
    s.col = s.col.filter(x => !x.gone);
    let d = 0; for (const i of R) { if (P(i).owner !== 'hada') d += 0.32; if (armiesAt(i).some(a => a.f !== 'hada' && armiesAt(i).some(b => hostile(a.f, b.f)))) d += 0.6; }
    s.hit = d; s.hp = Math.max(0, Math.min(100, s.hp - d * sc() + (d ? 0 : 0.15)));
    if (s.hp <= 0) return K.fail(T('Los ejércitos pasaron por encima del tocón. De los anillos no quedó nada que contar.', 'The armies trampled the stump. Nothing was left of the rings to count.', 'Os exércitos passaram por cima do toco. Dos anéis não restou nada para contar.'));
    if (s.w >= Wv.length && !s.col.length) { C().stump = Math.round(s.hp); C().rel = { varn: 'paz', khardun: 'paz' }; K.forceRel(); for (const i of R) { const p = P(i); if (p.owner !== 'hada') { state.armies = state.armies.filter(a => a.at !== i || a.f === 'hada'); p.owner = 'hada'; p.siege = null; } } ROADV++; K.addRes({ oro: 250, madera: 150 });
      scene({ title: T('Los anillos', 'The Rings', 'Os anéis'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-tocon', lines: [
        ['lirien', T('Terminamos de contar los anillos. El árbol ya estaba aquí cuando enterraron las urnas. Los que las trajeron venían del otro lado de la puerta.', 'We have finished counting the rings. The tree already stood here when the urns were buried. Those who brought them came from the other side of the door.', 'Terminamos de contar os anéis. A árvore já estava aqui quando enterraram as urnas. Os que as trouxeram vinham do outro lado da porta.')],
        ['selene', T('Entonces no era un ejército. Era un entierro.', 'Then it was not an army. It was a funeral.', 'Então não era um exército. Era um enterro.')],
        [null, T('Varn y Khar-Dun se retiran a sus tierras. Los reinos preguntan qué guardan las hadas en ese claro: +250 de oro y +150 de madera en regalos.', 'Varn and Khar-Dun withdraw to their lands. The realms ask what the fairies keep in that clearing: +250 gold and +150 wood in gifts.', 'Varn e Khar-Dun se retiram para suas terras. Os reinos perguntam o que as fadas guardam naquela clareira: +250 de ouro e +150 de madeira em presentes.')]] }, () => K.startMission(4)); }
  }
  function urns() { scene({ title: T('Entre las raíces', 'Among the Roots', 'Entre as raízes'), sub: T('Los anillos', 'The Rings', 'Os anéis'), img: 'esc-tocon', lines: [
    ['lirien', T('Una bota levantó la tierra y asomó una urna. Debajo hay otra, y otra. Son más viejas que Valcorona, más viejas que cualquier reino.', 'A boot turned up the soil and an urn showed through. Beneath it there is another, and another. They are older than Valcorona, older than any realm.', 'Uma bota revirou a terra e apareceu uma urna. Debaixo há outra, e outra. São mais velhas do que Valcorona, mais velhas do que qualquer reino.')],
    ['selene', T('Tápenlas. Todavía faltan soldados por cruzar.', 'Cover them. There are still soldiers to come.', 'Cubram-nas. Ainda faltam soldados para atravessar.')]] }); }

  // --- misión 4: qué haría cada invitado con el secreto
  const WOULD = () => ({
    todos: T('Contarlo a todos, aunque le cueste su casa', 'Tell everyone, even at the cost of her house', 'Contar a todos, mesmo que custe a sua casa'),
    vender: T('Venderlo al que pague más', 'Sell it to the highest bidder', 'Vendê-lo a quem pagar mais'),
    cerrar: T('Mandar a alguien a cerrar la puerta y no decirle que no va a volver', 'Send someone to shut the door and not tell them they will never return', 'Mandar alguém fechar a porta e não lhe dizer que não vai voltar'),
    quemar: T('Quemarlo y hacer como si no lo supiera', 'Burn it and pretend not to know', 'Queimá-lo e fingir que não sabe') });
  const GUESTS = () => ({
    maren: { n: 'Maren Aldric', w: 'todos', o: [
      [T('Escuchar detrás de su puerta', 'Listen at her door', 'Escutar atrás da porta'), T('Ensaya en voz baja, sola: «Mi familia mintió. Mi padre mintió». Lo repite hasta que no le tiembla la voz.', 'She rehearses under her breath, alone: "My family lied. My father lied." She repeats it until her voice stops shaking.', 'Ensaia em voz baixa, sozinha: «Minha família mentiu. Meu pai mentiu». Repete até a voz parar de tremer.')],
      [T('Mirar qué quema en la chimenea', 'See what she burns in the hearth', 'Ver o que ela queima na lareira'), T('Quema un papel. No se alcanza a leer. Podría ser una prueba, o un borrador.', 'She burns a sheet of paper. It cannot be read. It could be evidence, or a draft.', 'Queima um papel. Não dá para ler. Pode ser uma prova, ou um rascunho.')],
      [T('Preguntarle a su escolta', 'Ask her escort', 'Perguntar à escolta dela'), T('Su capitán cuenta que trajo seis cartas en la montura y que piensa entregarlas en mano, una por una.', 'Her captain says she brought six letters in her saddlebag and means to deliver them by hand, one by one.', 'O capitão dela conta que trouxe seis cartas na sela e que pensa entregá-las em mãos, uma por uma.')]] },
    valeria: { n: 'Valeria de Myrr', w: 'vender', o: [
      [T('Escuchar detrás de su puerta', 'Listen at her door', 'Escutar atrás da porta'), T('Le reza a alguien que perdió. Llora un rato. Después pide más velas.', 'She prays to someone she lost. She weeps for a while. Then she asks for more candles.', 'Reza por alguém que perdeu. Chora um pouco. Depois pede mais velas.')],
      [T('Leer su cuaderno', 'Read her notebook', 'Ler o caderno dela'), T('Una lista de casas y, al lado de cada una, un número. Al final escribió: «¿Cuánto valdrá lo de las hadas?».', 'A list of houses and, beside each one, a number. At the bottom she wrote: "How much would the fairies\' news be worth?"', 'Uma lista de casas e, ao lado de cada uma, um número. No fim escreveu: «Quanto valerá o segredo das fadas?».')],
      [T('Seguir a su mensajero', 'Follow her messenger', 'Seguir o mensageiro dela'), T('Lleva dos notas iguales, a dos reinos enemigos. Las dos dicen: «Haga su oferta».', 'He carries two identical notes to two enemy realms. Both say: "Make your offer."', 'Leva dois bilhetes iguais, a dois reinos inimigos. Os dois dizem: «Faça a sua oferta».')]] },
    thrain: { n: 'Thrain de Durnhal', w: 'cerrar', o: [
      [T('Escuchar detrás de su puerta', 'Listen at his door', 'Escutar atrás da porta'), T('Habla con su segundo: «Hay que cerrarla. Uno alcanza. Elige a alguien sin hijos, y no le cuentes el final».', 'He speaks to his second: "It must be shut. One is enough. Choose someone without children, and do not tell them how it ends."', 'Fala com o seu segundo: «É preciso fechá-la. Um basta. Escolha alguém sem filhos, e não conte o final».')],
      [T('Mirar qué dibuja', 'See what he is drawing', 'Ver o que ele desenha'), T('Dibuja la puerta del Cerrojo, muchas veces. Del lado de adentro pone siempre una figura muy chica.', 'He draws the door of the Lock, many times. On the inside he always puts a very small figure.', 'Desenha a porta do Ferrolho, muitas vezes. Do lado de dentro põe sempre uma figura bem pequena.')],
      [T('Beber con sus guardias', 'Drink with his guards', 'Beber com os guardas dele'), T('Cantan que su señor nunca dejó a nadie atrás. Es una canción muy vieja, y nadie se la sabe entera.', 'They sing that their lord never left anyone behind. It is a very old song, and no one knows all of it.', 'Cantam que o senhor deles nunca deixou ninguém para trás. É uma canção muito velha, e ninguém a sabe inteira.')]] } });
  function listen() {
    const s = S(), Gs = GUESTS(), W = WOULD(), all = Object.keys(Gs).every(k => s.say[k]);
    K.box(`<div class="cpin cpnight cpear"><header><small>${T('Misión 4', 'Mission 4', 'Missão 4')}</small><h1>${T('Un solo oído', 'A Single Ear', 'Um só ouvido')}</h1></header>
      <p>${T('Tienes cinco averiguaciones para esta noche. Úsalas para descubrir qué haría cada invitado si supiera tus secretos, y elige una respuesta para cada uno. Necesitas acertar al menos dos.', 'You have five chances to listen tonight. Use them to find out what each guest would do if they knew your secrets, and choose an answer for each. You need at least two right.', 'Você tem cinco averiguações para esta noite. Use-as para descobrir o que cada convidado faria se soubesse os seus segredos, e escolha uma resposta para cada um. É preciso acertar pelo menos duas.')}</p>
      <div class="cpbars"><span>${T('Averiguaciones', 'Chances to listen', 'Averiguações')} <b>${s.left}</b></span></div>
      <div class="cppl">${Object.entries(Gs).map(([k, g]) => `<article class="${s.say[k] ? 'ok' : ''}"><div class="hgh">${K.art('ret-' + k, '')}<h3>${esc(g.n)}</h3></div>${g.o.map((o, i) => s.got[k + i] ? `<p class="hgr">${esc(o[1])}</p>` : `<button class="gbtn" data-cp="x" data-g="${k}" data-i="${i}" ${s.left ? '' : 'disabled'}>${esc(o[0])}</button>`).join('')}
        <label>${T('¿Qué haría?', 'What would they do?', 'O que faria?')}</label><div class="hgo">${Object.keys(W).map(w => `<button class="gbtn${s.say[k] === w ? ' on' : ''}" data-cp="x" data-g="${k}" data-w="${w}">${esc(W[w])}</button>`).join('')}</div></article>`).join('')}</div>
      <div class="btns"><button class="btn" data-cp="x" data-done="1" ${all ? '' : 'disabled'}>${T('Llamarlos al concilio', 'Call them to council', 'Chamá-los ao concílio')}</button></div></div>`, 'wide');
  }
  function council() {
    const s = S(), Gs = GUESTS(), hit = Object.keys(Gs).filter(k => s.say[k] === Gs[k].w); C().ear = hit.length; K.close();
    if (hit.length < 2) return K.fail(T('Hablaste creyendo conocerlos, y te equivocaste. Los invitados se fueron antes del alba y los secretos llegaron a cada reino torcidos.', 'You spoke believing you knew them, and you were wrong. The guests left before dawn, and the secrets reached every realm twisted.', 'Você falou achando que os conhecia, e se enganou. Os convidados partiram antes do amanhecer, e os segredos chegaram tortos a cada reino.'));
    scene({ title: T('El concilio', 'The Council', 'O concílio'), sub: `${T('Acertaste', 'You got right', 'Você acertou')} ${hit.length}/3`, img: 'esc-concilio', lines: [
      ['thrain', T('Hiciste venir a tres casas que se odian. Habla.', 'You brought together three houses that hate each other. Speak.', 'Você fez vir três casas que se odeiam. Fale.')],
      ['selene', T('La última vez que dije la verdad, siete hombres volvieron a casa y uno no.', 'The last time I told the truth, seven men came home and one did not.', 'Da última vez que falei a verdade, sete homens voltaram para casa e um não.')],
      ['thrain', T('¿Y callarte a cuántos te lleva costados?', 'And how many has your silence cost?', 'E quantos o seu silêncio já custou?')],
      ['maren', T('Si es sobre el rey, quiero saberlo. Aunque sea mi padre.', 'If it is about the king, I want to know. Even if it is my father.', 'Se é sobre o rei, quero saber. Mesmo que seja o meu pai.')],
      ['valeria', T('Yo puedo esperar afuera, si el precio es bueno.', 'I can wait outside, if the price is right.', 'Eu posso esperar lá fora, se o preço for bom.')]],
      ch: [
        { t: T('Contarles los dos secretos a todos', 'Tell both secrets to everyone', 'Contar os dois segredos a todos'), d: T('Pierdes lo único con lo que podías negociar, y nadie puede usarlos contra nadie. Aldric y Durnhal pasan a ser tus aliados.', 'You lose the only thing you had to bargain with, and no one can use them against anyone. Aldric and Durnhal become your allies.', 'Você perde a única coisa com que podia negociar, e ninguém pode usá-los contra ninguém. Aldric e Durnhal passam a ser seus aliados.'), go: () => decide('contar') },
        { t: T('Vendérselos de a uno', 'Sell them one by one', 'Vendê-los um a um'), d: T('Cada casa te paga por separado: +700 de oro. La hija del rey deja de estar a salvo, y cuando las casas comparen lo que saben, no te lo van a perdonar.', 'Each house pays you separately: +700 gold. The king\'s daughter is no longer safe, and when the houses compare notes they will not forgive you.', 'Cada casa lhe paga em separado: +700 de ouro. A filha do rei deixa de estar a salvo, e quando as casas compararem o que sabem, não vão perdoar você.'), go: () => decide('vender') }] });
  }
  function decide(d) {
    const c = C(); c.dec = d; if (d === 'vender') K.addRes({ oro: 700 });
    const lines = d === 'contar' ? [
      ['selene', T('El Cerrojo solo se cierra desde adentro. El rey fue a cerrarlo, y nadie volvió por él. Y tiene una hija de tres años, en una isla sin nombre.', 'The Lock only closes from the inside. The king went to shut it, and no one went back for him. And he has a daughter, three years old, on an island without a name.', 'O Ferrolho só se fecha por dentro. O rei foi fechá-lo, e ninguém voltou para buscá-lo. E ele tem uma filha de três anos, numa ilha sem nome.')],
      ['valeria', T('¿Sabes lo que acabas de regalar?', 'Do you know what you have just given away?', 'Você sabe o que acabou de dar de graça?')],
      ['selene', T('Sí. Por eso lo dije delante de los tres.', 'Yes. That is why I said it in front of all three.', 'Sim. Por isso falei diante dos três.')],
      [null, T('Nadie duerme en Brumalia esa noche. Al amanecer, por primera vez en tres inviernos, Maren de Aldric y Thrain de Durnhal salen del bosque por el mismo camino.', 'No one sleeps in Brumalia that night. At dawn, for the first time in three winters, Maren of Aldric and Thrain of Durnhal leave the forest by the same road.', 'Ninguém dorme em Brumalia naquela noite. Ao amanhecer, pela primeira vez em três invernos, Maren de Aldric e Thrain de Durnhal saem do bosque pelo mesmo caminho.')]]
      : [
        [null, T('Los recibe de a uno, en tres claros distintos. A cada uno le cuenta la mitad, y le jura que es la única mitad que existe.', 'She receives them one at a time, in three separate glades. She tells each one half, and swears it is the only half there is.', 'Ela os recebe um a um, em três clareiras diferentes. A cada um conta a metade, e jura que é a única metade que existe.')],
        ['valeria', T('Un placer. Las hadas aprenden rápido.', 'A pleasure. Fairies learn fast.', 'Um prazer. As fadas aprendem rápido.')],
        ['lirien', T('¿Y la niña?', 'And the child?', 'E a menina?')],
        ['selene', T('Que alguien vigile esa isla.', 'Have someone watch that island.', 'Que alguém vigie aquela ilha.')],
        [null, T('Tres barcos salen esa semana de tres puertos distintos. Los tres buscan una isla que no figura en los mapas.', 'That week three ships leave three different ports. All three are looking for an island that is on no map.', 'Naquela semana três navios partem de três portos diferentes. Os três procuram uma ilha que não está nos mapas.')]];
    scene({ title: d === 'contar' ? T('Delante de todos', 'In Front of Everyone', 'Diante de todos') : T('De a uno', 'One by One', 'Um a um'), sub: T('Final', 'Ending', 'Final'), img: d === 'contar' ? 'esc-contar' : 'esc-vender', lines }, () => scene({ title: T('Una carta con tres inviernos de atraso', 'A Letter Three Winters Late', 'Uma carta com três invernos de atraso'), sub: T('La carta del rey', 'The King\'s Letter', 'A carta do rei'), img: 'esc-cartas', lines: [
      ['maren', T('Esto es tuyo. Mi padre lo tenía guardado. Es la única de las cartas que abrió.', 'This is yours. My father kept it hidden. It is the only one of the letters he opened.', 'Isto é seu. Meu pai a tinha guardada. É a única das cartas que ele abriu.')],
      [null, T('«Selene, no fue culpa tuya. Me contaste dónde estaba la puerta. Caminar, caminé yo.»', '"Selene, it was not your fault. You told me where the door was. The walking was mine."', '«Selene, não foi culpa sua. Você me contou onde estava a porta. Quem caminhou fui eu.»'), 0, T('Aldemar, rey de Valdmora', 'Aldemar, King of Valdmora', 'Aldemar, rei de Valdmora')]] }, () => { c.cl.aldric = 1; K.clueScene('aldric', 1, () => K.win({ groves: c.groves, stump: c.stump, letter: 1 })); }));
  }

  function goals(c, s, g) {
    const f = h => fmtH(Math.max(0, h)), nm = i => P(i).name;
    const cols = () => (s.col || []).slice(0, 3).forEach(x => { const a = get(x.id); if (!a) return; const i = a.at === null ? a.to : a.at, nx = a.at === null ? a.to : x.path[Math.min(x.k + 1, x.path.length - 1)], who = a.f === 'varn' ? 'Varn' : a.f === 'khardun' ? 'Khar-Dun' : T('Antorchas', 'Torches', 'Tochas');
      g.push(x.brn ? { t: `${nm(i)}: ${T('queman las flores. Quedan ', 'burning the flowers. Time left: ', 'queimam as flores. Restam ')}${f(BURN - state.time + x.brn)}`, bad: 1, go: i } : { t: `${who} → ${nm(nx)}${x.lost ? ` · ${T('perdidos', 'lost', 'perdidos')} ${x.lost}/2` : ''}`, go: nx }); });
    if (c.m === 1) { g.push({ t: `${T('Pierde a las columnas en la niebla', 'Lose the columns in the mist', 'Perca as colunas na névoa')}: ${s.out}/${NR}`, ok: s.out >= NR }, { t: `${T('Claros de flores a salvo', 'Flower glades safe', 'Clareiras de flores a salvo')}: ${live().length}/4 (${T('mínimo 2', 'at least 2', 'mínimo 2')})`, info: 1, bad: live().length < 3 }); cols(); if (!s.col.length && s.w < 6) g.push({ t: `${T('Llegan en ', 'They arrive in ', 'Chegam em ')}${f(s.next - state.time)}`, info: 1 }); }
    if (c.m === 2) g.push({ t: T('Llega a la ventana del rey sin que te vean', 'Reach the king\'s window unseen', 'Chegue à janela do rei sem ser vista'), ok: 0 });
    if (c.m === 3) { g.push({ t: `${T('Protege el tocón', 'Protect the stump', 'Proteja o toco')}: ${Math.round(s.hp)}/100`, ok: 0, bad: s.hp < 45, go: L().t1 }); const lost = ring().find(i => !mine(P(i))); if (lost != null) g.push({ t: `${T('Recupera', 'Win back', 'Recupere')} ${nm(lost)}`, bad: 1, go: lost }); cols(); if (s.w < 4) g.push({ t: `${T('Próximos ejércitos en ', 'Next armies in ', 'Próximos exércitos em ')}${f(s.next - state.time)} (${s.w}/4)`, info: 1 }); }
    if (c.m === 4) g.push({ t: T('Averigua qué haría cada invitado', 'Find out what each guest would do', 'Descubra o que cada convidado faria'), ok: 0 });
  }

  // ---------- Dibujo sobre el mapa: niebla, claros de flores y tocón ----------
  const PUFF = (() => { const z = document.createElement('canvas'); z.width = z.height = 128; const c = z.getContext('2d'), g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(240,238,250,.85)'); g.addColorStop(0.55, 'rgba(226,222,244,.5)'); g.addColorStop(1, 'rgba(220,214,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return z; })();
  function draw(x) {
    const c = C(); if (c.m === 1) for (const i of groves()) { const p = P(i), b = c.burnt['g' + i]; x.save(); for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 26 + (k * 37 % 46), X = p.x + Math.cos(a) * r * 1.25, Y = p.y + 14 + Math.sin(a) * r * 0.7; x.fillStyle = b ? '#3a2f2a' : ['#e79bd0', '#f4d3ee', '#b98be6', '#f7e08a'][k % 4]; x.beginPath(); for (let q = 0; q < 5; q++) { const t = q * 1.257; x.moveTo(X, Y); x.arc(X + Math.cos(t) * 3.4, Y + Math.sin(t) * 3.4, 2.7, 0, 7); } x.fill(); if (!b) { x.fillStyle = '#fff6c9'; x.beginPath(); x.arc(X, Y, 1.7, 0, 7); x.fill(); } } x.restore(); }
    for (const i in c.fog) { if (c.fog[i] <= state.time) continue; const p = P(+i); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = k ? 34 + (k * 29 % 44) : 0, z = 120 + (k * 31 % 50); x.drawImage(PUFF, p.x + Math.cos(a) * r * 1.4 - z / 2, p.y + Math.sin(a) * r * 0.8 - z / 2, z, z); } }
  }

  function click(d) {
    const s = S(), m = C().m;
    if (m === 2) { if (d.z != null) return dust(+d.z); if (d.y != null) return hop(+d.y, +d.x); }
    if (m === 4) { if (d.done) return council(); if (d.w) { s.say[d.g] = d.w; SND.play('click'); } else if (d.i != null && s.left && !s.got[d.g + d.i]) { s.left--; s.got[d.g + d.i] = 1; SND.play('select'); } else return; const y = document.getElementById('campOv').scrollTop; listen(); document.getElementById('campOv').scrollTop = y; }
  }

  return {
    id: 'hada', me: 'selene', home: 'hada', keep: ['antorcha', 'varn', 'khardun'], hush: ['aldric'], setup, M, INTRO, start, goals, draw, click,
    art: ['ret-selene', 'ret-rey', 'ret-valeria', 'ret-thrain', 'esc-bosque', 'esc-ventana', 'esc-tocon', 'esc-concilio', 'esc-contar', 'esc-vender'],
    cast: () => ({
      maren: { n: 'Maren Aldric', r: T('Hija del regente de Valcorona', 'Daughter of the regent of Valcorona', 'Filha do regente de Valcorona'), p: 'aldric' },
      selene: { n: 'Selene', r: T('Reina de las hadas de Brumalia', 'Queen of the fairies of Brumalia', 'Rainha das fadas de Brumalia'), p: 'hada', me: 1 },
      lirien: { n: 'Lirien', r: T('Capitana de la niebla', 'Captain of the mist', 'Capitã da névoa'), p: 'hada' },
      rey: { n: 'Aldemar', r: T('Rey de Valdmora', 'King of Valdmora', 'Rei de Valdmora'), p: 'aldric' },
      valeria: { n: 'Valeria de Myrr', r: T('Señora de los puertos de Myrr', 'Lady of the ports of Myrr', 'Senhora dos portos de Myrr'), p: 'myrr' },
      thrain: { n: 'Thrain de Durnhal', r: T('Señor de los enanos del este', 'Lord of the eastern dwarves', 'Senhor dos anões do leste'), p: 'durnhal' },
    }),
    lee: () => ({ aldric: T('Osric abrió una sola de las seis cartas: la mía. Sabía por qué se fue el rey, y no mandó a nadie.', 'Osric opened only one of the six letters: mine. He knew why the king had left, and he sent no one.', 'Osric abriu só uma das seis cartas: a minha. Sabia por que o rei tinha partido, e não mandou ninguém.'),
      gnomo: T('Lo sabíamos desde el primer día. Las hadas vimos entrar al aprendiz, y también nos callamos.', 'We knew from the very first day. We fairies saw the apprentice go in, and we kept silent too.', 'Sabíamos desde o primeiro dia. Nós, as fadas, vimos o aprendiz entrar, e também nos calamos.') }),
    place: () => T('en el bosque de Brumalia y el Primer Árbol', 'in the forest of Brumalia and around the First Tree', 'no bosque de Brumalia e na Primeira Árvore'),
    decName: d => d === 'contar' ? T('contar los dos secretos a todos', 'tell both secrets to everyone', 'contar os dois segredos a todos') : T('vender los secretos de a uno', 'sell the secrets one by one', 'vender os segredos um a um'),
    focus: m => m === 1 ? L().puerta : m === 3 ? L().t1 : null,
    after: m => { if (m === 2) stealth(); if (m === 4) listen(); },
    tick: (m, s) => { if (m === 1 || m === 3) stepFog(); if (m === 1) tick1(s); if (m === 3) tick3(s); },
    lose: () => mine(pv('hada')) ? '' : T('Brumalia cayó. Los secretos de las hadas son ahora de cualquiera.', 'Brumalia has fallen. The fairies\' secrets now belong to anyone.', 'Brumalia caiu. Os segredos das fadas agora são de qualquer um.'),
    pow: (f, p) => f === 'hada' && foggy(p.id) ? 1.6 : 1,
    key: k => { const d = C().m === 2 && { ArrowUp: DIRS.up, ArrowDown: DIRS.down, ArrowLeft: DIRS.left, ArrowRight: DIRS.right, ' ': DIRS.wait }[k]; if (d) { hop(...d); return true; } },
    acts: (c, s) => c.m === 1 || c.m === 3 ? [{ k: 'fog', keep: 1, dis: !c.dew || !fogOkAt(selProv), t: `${fogOkAt(selProv) ? `${T('Echar niebla en', 'Raise mist at', 'Lançar névoa em')} ${esc(P(selProv).name)}` : T('Echar niebla: elige una provincia', 'Raise mist: pick a province', 'Lançar névoa: escolha uma província')} · ${c.dew}/${FOG_MAX}`, d: c.dew < FOG_MAX ? `${T('Más rocío en ', 'More dew in ', 'Mais orvalho em ')}${fmtH(Math.max(0, c.dewT - state.time))}.` : T('La niebla dura 12 horas.', 'The mist lasts 12 hours.', 'A névoa dura 12 horas.') }]
      : c.m === 2 ? [{ k: 'memo', keep: 1, t: T('Volver a Valcorona', 'Back to Valcorona', 'Voltar a Valcorona') }] : c.m === 4 ? [{ k: 'ear', keep: 1, t: T('Escuchar a los invitados', 'Listen to the guests', 'Escutar os convidados') }] : [],
    act: a => a === 'fog' ? cast() : a === 'memo' ? stealth() : a === 'ear' ? listen() : 0,
    end: c => { const e = c.dec === 'contar'; return { lede: T('Dos secretos · Campaña de las hadas completa', 'Two Secrets · Fairy campaign complete', 'Dois segredos · Campanha das fadas completa'), board: T('El Cerrojo solo se cierra desde adentro. ¿Quién sigue ahí?', 'The Lock only closes from the inside. Who is still there?', 'O Ferrolho só se fecha por dentro. Quem ainda está lá?'), cards: [
      [T('Tu decisión', 'Your decision', 'Sua decisão'), e ? T('Contaste la verdad', 'You told the truth', 'Você contou a verdade') : T('Vendiste los secretos', 'You sold the secrets', 'Você vendeu os segredos'), e ? T('Aldric y Durnhal son tus aliados.', 'Aldric and Durnhal are your allies.', 'Aldric e Durnhal são seus aliados.') : T('+700 de oro, y tres casas que desconfían de ti.', '+700 gold, and three houses that distrust you.', '+700 de ouro, e três casas que desconfiam de você.')],
      [T('Lo que cuidaste', 'What you protected', 'O que você protegeu'), `${c.groves}/4 ${T('claros', 'glades', 'clareiras')} · ${T('tocón', 'stump', 'toco')} ${c.stump}/100`, T('La niebla volverá a servir en el resto de la historia.', 'The mist will be needed again in the rest of the story.', 'A névoa voltará a servir no resto da história.')]] }; },
    world: c => ({ still: ['antorcha'], rel: c.dec === 'contar' ? { aldric: 'alianza', durnhal: 'alianza' } : {}, cold: c.dec === 'vender' ? ['aldric', 'durnhal', 'myrr'] : [], line: ['selene', T('Callé tres inviernos. Ahora que empecé a hablar, quiero oír lo que callan los demás.', 'I kept silent for three winters. Now that I have begun to speak, I want to hear what the others are not saying.', 'Fiquei calada por três invernos. Agora que comecei a falar, quero ouvir o que os outros calam.')] }),
    css: `
.cpst2 .hsw{display:flex;gap:22px;align-items:flex-start}.hsg{flex:none;display:grid;grid-template-columns:repeat(var(--c),1fr);gap:2px;width:min(620px,58vw);padding:8px;border-radius:8px;background:#0b0d16}.hsg button{position:relative;aspect-ratio:1;min-width:0;padding:0;border:0;border-radius:3px;background:#39415c;cursor:default}
.hsg .r{background:linear-gradient(135deg,#1a1e2e 48%,#232841 50%)}.hsg .b{background:radial-gradient(circle at 30% 35%,#4f8a55 0 22%,transparent 24%),radial-gradient(circle at 68% 30%,#3f7546 0 26%,transparent 28%),radial-gradient(circle at 50% 70%,#356a3d 0 34%,transparent 36%),#27432f}.hsg .x{background:radial-gradient(circle,#ffe9a6 0 26%,#c98f35 60%,#39415c 100%)}
.hsg .s{box-shadow:inset 0 0 0 99px rgba(244,200,74,.55)}.hsg .b.s{box-shadow:inset 0 0 0 99px rgba(244,200,74,.16)}.hsg .a{cursor:pointer;outline:2px solid rgba(214,190,255,.75);outline-offset:-2px}.hsg [data-z]{cursor:pointer}
.hsg i{position:absolute;inset:14%;display:block;border-radius:50%}.hsg .me{background:radial-gradient(circle at 50% 40%,#fff 0 24%,#cbb2ff 45%,#8a5fe0 100%);box-shadow:0 0 14px 4px rgba(190,150,255,.85)}.hsg .gd{background:#8d3426;border:2px solid #f1c79a;transform:rotate(var(--a))}.hsg .gd:after{content:'';position:absolute;right:-32%;top:50%;transform:translateY(-50%);border:7px solid transparent;border-left-color:#f1c79a}.hsg .zz{background:#4b4f63;opacity:.75}.hsg .zz:after{display:none}
.hsd{flex:1;display:flex;flex-direction:column;gap:12px}.hsk{display:grid;grid-template-columns:repeat(3,minmax(56px,88px));gap:6px;justify-content:center}#campOv .hsk .gbtn{min-height:46px;padding:4px}
.cpear .cppl{grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}.cpear article{display:flex;flex-direction:column;gap:8px}.hgh{display:flex;align-items:center;gap:12px}.hgh img{width:64px;height:72px;object-fit:cover;object-position:50% 18%;border-radius:6px;border:1px solid var(--gold-dim)}.cpear label{font-size:15px;font-weight:700;color:var(--gold);margin-top:4px}.hgo{display:grid;gap:6px}#campOv .cpear .gbtn{text-align:left;line-height:1.35}#campOv .hgo .gbtn.on{border-color:#8fc36a;background:linear-gradient(#3f5a2e,#25361b)}.hgr{padding-left:10px;border-left:3px solid var(--gold-dim)}
@media (max-width:760px),(max-height:520px){.cpst2 .hsw{flex-direction:column;align-items:center;gap:10px}.hsg{width:min(100%,56vh);box-sizing:border-box;padding:5px}.hsk{order:-1}.cpst2 p{font-size:15.5px;line-height:1.4}}`,
    _t: { LV, tour, sight, cellOf, GUESTS },
  };
});
