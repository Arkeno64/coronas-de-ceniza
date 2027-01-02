// Campaña corta de los trolls: «Lo que el agua recuerda» (guion aprobado por Emiliano 2026-12-24).
// Cuatro misiones: cuidar la ciénaga (barro y noche), llevar a Thokk al monumento, tomar el dique sin romperlo y resistir el contraataque.
// El motor (diálogos, tarjeta, fin, seguir jugando) está en campana.js; acá solo va lo propio de esta campaña.
CAMP.add(K => {
  'use strict';
  const { T, C, pv, mine, cityN, sc, link, own, army, scene } = K, ID = K.pvId;
  // provincias sin nombre de la ciénaga, por su lugar en el mapa
  const at = (x, y) => { const pts = CAMPGEO.model().pts; let b = -1, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (!p.wild && d < bd) { bd = d; b = i; } }); return b; };
  let PLC = null;
  const L = () => PLC || (PLC = { norte: at(738, 658), sur: at(733, 773), este: at(803, 665), lago: at(831, 696), senda: at(793, 629), loma: at(804, 581), hoguera: at(843, 593), costado: at(858, 628), juncal: at(700, 671), junto: at(711, 633), pasto: at(745, 619), prado: at(769, 591), zanja: at(683, 748), canal: at(678, 713), esclusaO: at(653, 790), ribera: at(773, 778), charca: at(827, 750), cerro: at(868, 663), vera: at(625, 757), oeste: at(606, 718) });
  const swamp = () => [L().norte, L().sur, L().este, L().lago];
  const gates = () => [L().canal, L().zanja, L().esclusaO];
  const night = () => { const h = state.time % 24; return h >= 20 || h < 6; };
  const dead = id => !state.armies.some(a => a.id === id);
  const get = id => state.armies.find(a => a.id === id);
  const MUD = { day: 1.2, night: 1.6 };

  function setup(d) {
    newGame('troll', { mode: 'single', sp: 'real', pace: 'rapida', dif: d, tut: false, obj: false, live: false, outFix: ['aldric', 'thalyr', 'eldwen', 'khardun', 'durnhal', 'myrr', 'saltmar'] }, ['troll']);
    K.blank();
    const l = L(), zone = K.zoneOf(['dique troll', 'varn dique', 'vegas varn', 'vado vegas'], [[738, 658], [803, 665], [831, 696], [793, 629], [804, 581], [843, 593], [858, 628], [700, 671], [711, 633], [745, 619], [769, 591], [653, 790], [827, 750], [773, 778], [868, 663], [631, 597], [606, 718], [625, 757]]);
    state.camp = { id: 'troll', v: 1, m: 0, zone, open: false, ban: [ID('varn'), ID('dique')], still: ['varn'], st: {}, cl: {}, rel: {} };
    state.umb.wake = 1e9; state.home = {};
    for (const i of [...link('vegas varn'), ...link('varn dique'), l.juncal, l.junto, l.pasto, l.prado, l.senda, l.loma, l.hoguera, l.costado, l.cerro, l.vera, l.oeste, l.esclusaO]) own('varn', i);
    own('varn', ID('varn'), 1, { prod: 2, muro: 3, cuartel: 1, establo: 1 }); own('varn', ID('vegas'), 0, { prod: 2, muro: 1 }); own('varn', ID('vado'), 0, { muro: 1 }); own('varn', ID('dique'), 0, { muro: 1 });
    own('troll', ID('troll'), 1, { prod: 2, muro: 1, cuartel: 1, establo: 1, mercado: 1 }); for (const i of [...swamp(), l.ribera, l.charca]) own('troll', i);
    const n = v => Math.max(1, Math.round(v * sc()));
    army('troll', ID('troll'), { lan: 10, arq: 5 }, T('Los de Murga', 'Murga\'s Own', 'Os de Murga')); army('troll', l.norte, { lan: 5, arq: 2 }, T('Guardia de los juncos', 'Reed Guard', 'Guarda dos juncos'));
    army('varn', ID('varn'), { lan: n(12), arq: n(6), cab: n(4) }); army('varn', ID('vegas'), { lan: n(7), arq: n(4) }); army('varn', ID('vado'), { lan: n(6), arq: n(3) }); army('varn', ID('dique'), { lan: n(8), arq: n(6) });
    for (const i of zone) { const p = state.provs[i]; if (p.owner === 'neutral') K.wildMen(p, 0.8); }
    Object.assign(state.factions.troll.res, { grano: 300, madera: 320, hierro: 200, oro: 220, piedra: 160 }); state.factions.umbral.alive = true;
    for (const i of zone) if (P(i).name === 'Velo Gris') P(i).name = T('Charca Honda', 'Deep Pool', 'Charco Fundo'); // el Velo Gris de la historia está en Brumalia
    ROADV++; state.dirty = true;
  }

  const M = () => [null,
    { t: T('Lo que queda', 'What Is Left', 'O que resta'), img: 'esc-lodo' },
    { t: T('El monumento', 'The Monument', 'O monumento'), img: 'esc-monumento' },
    { t: 'Dique Viejo', img: 'esc-dique' },
    { t: T('La piedra del medio', 'The Middle Stone', 'A pedra do meio'), img: 'esc-piedra' }];

  const INTRO = () => [null, [
    [null, T('Grumvald es lo último que queda de una ciénaga que hace cien años llegaba hasta Varnholt. Casa Varn la secó para sembrar trigo, y obligó a los trolls a cavar las zanjas.', 'Grumvald is the last of a swamp that a hundred years ago reached all the way to Varnholt. House Varn drained it to sow wheat, and forced the trolls to dig the ditches.', 'Grumvald é o último pedaço de um pântano que há cem anos chegava até Varnholt. A Casa Varn o secou para plantar trigo, e obrigou os trolls a cavar as valas.')],
    ['ulda', T('¡Jefa! Vienen cavadores de Varn, con palas y con guardias. Quieren secar lo que nos queda.', 'Chief! Diggers from Varn are coming, with shovels and guards. They want to drain what we have left.', 'Chefa! Vêm cavadores de Varn, com pás e com guardas. Querem secar o que nos resta.')],
    ['murga', T('¿De día o de noche?', 'By day or by night?', 'De dia ou de noite?')],
    ['ulda', T('De día. Los hombres no caminan por el barro cuando no ven dónde pisan.', 'By day. Men do not walk through mud when they cannot see where they step.', 'De dia. Os homens não andam na lama quando não veem onde pisam.')],
    ['murga', T('Entonces rómpeles los tablones del camino y que se les haga de noche. En el barro y a oscuras, cada troll vale por dos.', 'Then break the planks on the road and let night catch them. In the mud and in the dark, every troll is worth two.', 'Então quebre as tábuas do caminho e deixe a noite pegá-los. Na lama e no escuro, cada troll vale por dois.')],
  ], [
    ['thokk', T('Me muero, Murga. No pongas esa cara, ya era hora. Quiero ver el campo otra vez.', 'I am dying, Murga. Do not make that face, it was about time. I want to see the field once more.', 'Estou morrendo, Murga. Não faça essa cara, já era hora. Quero ver o campo mais uma vez.')],
    ['murga', T('¿El Campo de las Hogueras? Eso está en tierra de Varn.', 'The Field of Bonfires? That is on Varn\'s land.', 'O Campo das Fogueiras? Isso fica em terra de Varn.')],
    ['thokk', T('Hace dos siglos sostuve ahí la línea contra los grauls, las bestias de la ceniza. Doscientos trolls. Volvimos nueve. Los hombres levantaron un monumento, y nunca fui a leerlo.', 'Two centuries ago I held the line there against the grauls, the beasts of the ash. Two hundred trolls. Nine of us came back. The men raised a monument, and I never went to read it.', 'Há dois séculos segurei a linha ali contra os grauls, as feras da cinza. Duzentos trolls. Voltamos nove. Os homens ergueram um monumento, e nunca fui lê-lo.')],
    [null, T('Lleva al grupo de Thokk hasta el Campo de las Hogueras y tráelo de vuelta a Grumvald. Los guardias de Varn recorren ese camino: conviene limpiarlo antes con otro ejército.', 'Take Thokk\'s group to the Field of Bonfires and bring it back to Grumvald. Varn\'s guards patrol that road: it is wise to clear it first with another army.', 'Leve o grupo de Thokk até o Campo das Fogueiras e traga-o de volta a Grumvald. Os guardas de Varn percorrem esse caminho: convém limpá-lo antes com outro exército.')],
  ], [
    [null, T('Thokk murió esa noche, junto al agua. Antes de dormirse le contó a Murga cómo se construyó Dique Viejo, el muro que mantiene seca la tierra de Varn.', 'Thokk died that night, beside the water. Before he slept he told Murga how Dique Viejo was built, the wall that keeps Varn\'s land dry.', 'Thokk morreu naquela noite, junto à água. Antes de dormir contou a Murga como se construiu Dique Viejo, o muro que mantém seca a terra de Varn.')],
    ['murga', T('Lo levantó mi abuelo, a latigazos. Todo el dique se apoya en una sola piedra, la del medio. Varn no lo sabe.', 'My grandfather built it, under the whip. The whole dam rests on a single stone, the middle one. Varn does not know.', 'Meu avô o ergueu, sob o chicote. O dique inteiro se apoia numa só pedra, a do meio. Varn não sabe.')],
    ['ulda', T('¿Lo rompemos?', 'Do we break it?', 'Vamos quebrá-lo?')],
    ['murga', T('Si se rompe ahora, el agua baja de golpe y nos ahoga también a nosotros. Lo quiero entero. Primero las compuertas, para que baje la presión. Después el dique.', 'If it breaks now, the water comes down all at once and drowns us too. I want it whole. First the sluices, to ease the pressure. Then the dam.', 'Se ele quebrar agora, a água desce de uma vez e afoga a nós também. Eu o quero inteiro. Primeiro as comportas, para baixar a pressão. Depois o dique.')],
  ], [
    [null, T('El dique es de los trolls por primera vez en cien años. Río abajo están Vegas Altas, los campos de trigo y miles de personas que duermen sin saber quién tiene la mano en la piedra.', 'For the first time in a hundred years the dam belongs to the trolls. Downstream lie Vegas Altas, the wheat fields and thousands of people asleep, not knowing whose hand is on the stone.', 'Pela primeira vez em cem anos o dique é dos trolls. Rio abaixo estão Vegas Altas, os campos de trigo e milhares de pessoas que dormem sem saber quem tem a mão na pedra.')],
    ['roderic', T('Troll, ahí abajo hay niños. Devuélveme el dique y te doy lo que pidas.', 'Troll, there are children down there. Give me back the dam and I will grant whatever you ask.', 'Troll, lá embaixo há crianças. Devolva-me o dique e eu lhe dou o que pedir.')],
    ['murga', T('Quiero la ciénaga.', 'I want the swamp.', 'Quero o pântano.')],
    ['roderic', T('Pide otra cosa.', 'Ask for something else.', 'Peça outra coisa.')],
    ['murga', T('Entonces ven a buscarlo.', 'Then come and get it.', 'Então venha buscá-lo.')],
  ]];

  // ---------- Columnas de Varn que manda la historia: salen de un lugar y van a una meta ----------
  function column(from, to, u, name) {
    const n = {}; for (const k in u) n[k] = Math.max(1, Math.round(u[k] * sc()));
    const a = army('varn', from, n, name); a.path = findPath('varn', from, to, a.u, true) || []; state.dirty = true;
    return { id: a.id, to, t: state.time };
  }
  // empuja a cada columna a su meta; devuelve las que siguen en pie
  function march(cols, max = 96) {
    return cols.filter(c => { const a = get(c.id); if (!a) return false; if (state.time - c.t > max) { a.u = zero(); return false; }
      if (c.hold > state.time) { if (a.at === null) a.prog = Math.min(a.prog, c.pr); } else if (a.at !== null && a.at !== c.to && !a.path.length && !armiesAt(a.at).some(b => b.f === 'troll')) { const q = findPath('varn', a.at, c.to, a.u, true); if (q && q.length) orderMove(a, canEnter('varn', a.u, P(q[0])) ? q[0] : c.to); }
      return true; });
  }
  const holdAll = (cols, h) => { for (const c of cols) { const a = get(c.id); if (!a) continue; c.hold = state.time + h; if (a.at === null) c.pr = a.prog; else { a.path = []; } } };

  function start(m, s, c) {
    const l = L(), n = v => Math.max(1, Math.round(v * sc()));
    c.rel = { varn: 'guerra' };
    if (m === 1) { s.w = 0; s.next = state.time + K.calm(10); s.col = []; s.dry = 0; s.done = 0; }
    if (m === 2) {
      const a = army('troll', ID('troll'), { lan: 6 }, T('Thokk y su escolta', 'Thokk and His Escort', 'Thokk e sua escolta')); s.tk = a.id; s.end = state.time + K.ease(24 * 11); s.at = a.at; s.z = { k: 1, d: K.tar.trip.len(ID('troll'), [l.hoguera, ID('troll')]) };
      s.pat = [[l.prado, l.loma, l.senda], [l.costado, l.hoguera, l.loma]].map((r, i) => ({ id: army('varn', r[0], { lan: n(5), arq: n(i ? 3 : 2) }, T('Patrulla de Varn', 'Varn Patrol', 'Patrulha de Varn')).id, r, k: 0 }));
    }
    if (m === 3) {
      c.ban = [ID('varn')]; s.crack = 0; s.next = state.time + 40; s.rl = 0; s.col = [];
      for (const i of gates()) { if (state.provs[i].owner !== 'troll') { own('varn', i); if (!armiesAt(i).some(a => a.f === 'varn')) army('varn', i, { lan: n(5), arq: n(2) }, T('Guardia de la compuerta', 'Sluice Guard', 'Guarda da comporta')); } }
    }
    if (m === 4) { s.w = 0; s.next = state.time + 26; s.col = []; s.agua = 2; }
  }

  // --- misión 1: cuadrillas que vienen a secar la ciénaga
  const CREW = [[{ lan: 5 }], [{ lan: 6, arq: 3 }], [{ lan: 8, arq: 4 }], [{ lan: 7, arq: 3 }, { lan: 7, arq: 4 }]], CREWS = 5;
  function tick1(s) {
    if (s.w < CREW.length && state.time >= s.next) {
      const tg = swamp().filter(i => mine(state.provs[i])); if (!tg.length) tg.push(ID('troll'));
      CREW[s.w].forEach((u, i) => { const to = tg[(s.w + i) % tg.length], from = to === L().sur ? L().zanja : to === L().norte ? L().junto : to === L().lago ? L().cerro : L().senda; s.col.push(column(from, to, u, T('Cavadores de Varn', 'Varn\'s Diggers', 'Cavadores de Varn'))); K.toastBad(`${T('Una cuadrilla de Varn viene a secar', 'A Varn crew is coming to drain', 'Uma turma de Varn vem secar')} ${P(to).name}.`); });
      s.w++; s.next = state.time + K.calm(34, 8);
    }
    for (const c of s.col) { const a = get(c.id); if (!a || a.at !== c.to) continue; const p = P(c.to);
      if (p.owner === 'varn') { c.dg = c.dg || state.time; if (state.time - c.dg > K.ease(16)) { dryUp(p); s.dry++; a.u = zero(); K.toastBad(`${p.name}: ${T('la ciénaga se secó. Ya no hay barro que te ayude ahí.', 'the swamp has dried up. No mud will help you there any more.', 'o pântano secou. Ali já não há lama que ajude você.')}`); } } else c.dg = 0; }
    const b = s.col.length; s.col = march(s.col); s.done += b - s.col.length;
    if (s.dry >= 3) return K.fail(T('Varn secó casi toda la ciénaga. Sin barro donde esconderse, los clanes tuvieron que irse de Grumvald.', 'Varn drained almost the whole swamp. With no mud to hide in, the clans had to leave Grumvald.', 'Varn secou quase todo o pântano. Sem lama onde se esconder, os clãs tiveram que deixar Grumvald.'));
    if (s.done >= CREWS && !s.col.length) win1(s);
  }
  function dryUp(p) { p.trait = null; p.terrain = p.ter0 = 'llanura'; K.redraw(); }
  function wet(p) { p.trait = 'pantano'; p.terrain = p.ter0 = 'bosque'; K.redraw(); }
  function win1(s) {
    K.addRes({ madera: 100, grano: 80, hierro: 60 });
    scene({ title: T('Los cavadores se fueron', 'The Diggers Are Gone', 'Os cavadores foram embora'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-lodo', lines: [
      ['brandt', T('¡Me rindo! Yo solo cumplo órdenes. Dicen que con este pedazo se completa el campo.', 'I yield! I only follow orders. They say this piece completes the field.', 'Eu me rendo! Só cumpro ordens. Dizem que com este pedaço se completa o campo.')],
      ['murga', T('¿Y tú qué ves aquí? ¿Un campo?', 'And what do you see here? A field?', 'E o que você vê aqui? Um campo?')],
      ['brandt', T('Barro.', 'Mud.', 'Lama.')],
      ['murga', T('Debajo de ese barro está mi madre. Vete, y cuéntaselo a tu señor.', 'My mother lies beneath that mud. Go, and tell that to your lord.', 'Debaixo dessa lama está a minha mãe. Vá, e conte isso ao seu senhor.')],
      [null, `${s.dry ? `${T('Provincias de ciénaga perdidas: ', 'Swamp provinces lost: ', 'Províncias de pântano perdidas: ')}${s.dry}. ` : T('No se perdió ni un charco. ', 'Not a single puddle was lost. ', 'Não se perdeu nem uma poça. ')}${T('Con lo que dejaron tirado recibes +100 de madera, +80 de grano y +60 de hierro.', 'From what they left behind you get +100 wood, +80 grain and +60 iron.', 'Com o que deixaram para trás você recebe +100 de madeira, +80 de grão e +60 de ferro.')}`]] }, () => K.startMission(2));
  }

  // --- misión 2: llevar a Thokk y traerlo
  function thokk(s) { // si su grupo se une a otro ejército, Thokk sigue con ese ejército
    let a = get(s.tk); if (!a) { a = state.armies.find(x => x.f === 'troll' && (x.at === s.at || x.at === null && (x.to === s.at || x.from === s.at))); if (a) s.tk = a.id; }
    if (a) s.at = a.at === null ? a.to : a.at; return a;
  }
  function tick2(s) {
    const a = thokk(s), h = L().hoguera, home = ID('troll');
    if (!a) return K.fail(T('Thokk cayó en el camino. El último troll que recordaba la batalla murió sin leer el monumento.', 'Thokk fell on the road. The last troll who remembered the battle died without reading the monument.', 'Thokk caiu no caminho. O último troll que se lembrava da batalha morreu sem ler o monumento.'));
    if (state.time > s.end) return K.fail(T('A Thokk se le acabó el tiempo antes de volver a casa.', 'Thokk ran out of time before he got home.', 'O tempo de Thokk acabou antes de ele voltar para casa.'));
    for (const p of s.pat) { const x = get(p.id); if (!x || x.at === null || x.path.length || armiesAt(x.at).some(b => b.f === 'troll') || state.time < (p.w || 0)) continue; p.k = (p.k + 1) % p.r.length; p.w = state.time + 8; const to = p.r[p.k]; if (GEO.adj[x.at].includes(to)) x.path = [to]; else { const q = findPath('varn', x.at, to, x.u, true); if (q) x.path = q; } }
    if (s.hunt) s.hunt = march(s.hunt.map(c => ({ ...c, to: s.at })), 72);
    if (s.z) tar.trip.tick(s.z, 0, a, s.at);
    if (a.at === null || armiesAt(a.at).some(b => hostile('troll', b.f))) return;
    if (!s.seen && a.at === h) { s.seen = 1; monument(s); } else if (s.seen && a.at === home) win2(s);
  }
  function monument(s) {
    const hunt = () => { s.hunt = [column(ID('vado'), s.at, { lan: 7, arq: 3, cab: 3 }, T('Jinetes de Vado Real', 'Riders of Vado Real', 'Cavaleiros de Vado Real'))]; K.toastBad(T('Los jinetes de Vado Real salieron a buscarte.', 'The riders of Vado Real are out looking for you.', 'Os cavaleiros de Vado Real saíram à sua procura.')); renderAll(); };
    scene({ title: T('El monumento', 'The Monument', 'O monumento'), sub: T('Campo de las Hogueras', 'Field of Bonfires', 'Campo das Fogueiras'), img: 'esc-monumento', lines: [
      ['ulda', T('Aquí están los nombres de Varn, los de Aldric, los de los enanos… De los trolls no dice nada.', 'Here are the names from Varn, from Aldric, from the dwarves… Of the trolls it says nothing.', 'Aqui estão os nomes de Varn, os de Aldric, os dos anões… Dos trolls não diz nada.')],
      ['thokk', T('Los grauls no nos miraban, Murga. Empujaban para pasar.', 'The grauls never looked at us, Murga. They were pushing to get through.', 'Os grauls não olhavam para nós, Murga. Empurravam para passar.')],
      ['murga', T('¿Y por qué no los dejaste?', 'Then why did you not let them?', 'E por que você não os deixou?')],
      ['thokk', T('Porque nadie me dijo adónde iban.', 'Because no one told me where they were going.', 'Porque ninguém me disse aonde iam.')]],
      ch: [
        { t: T('Tallar los nombres de los trolls', 'Carve the trolls\' names', 'Talhar os nomes dos trolls'), d: T('Tarda hasta la noche: Thokk pierde 12 horas de las que le quedan. Al saberlo, 8 trolls de los montes vienen a pelear contigo.', 'It takes until nightfall: Thokk loses 12 of the hours he has left. When word spreads, 8 trolls from the hills come to fight for you.', 'Leva até a noite: Thokk perde 12 das horas que lhe restam. Ao saber disso, 8 trolls dos montes vêm lutar com você.'), go: () => { C().mon = 'tallar'; s.end -= 12; army('troll', ID('troll'), { lan: 8 }, T('Trolls de los montes', 'Hill Trolls', 'Trolls dos montes')); hunt(); } },
        { t: T('Derribar el monumento', 'Tear the monument down', 'Derrubar o monumento'), d: T('Es rápido y te llevas la piedra: +250. Varn manda más hombres a Dique Viejo.', 'It is quick and you take the stone: +250. Varn sends more men to Dique Viejo.', 'É rápido e você leva a pedra: +250. Varn manda mais homens a Dique Viejo.'), go: () => { C().mon = 'derribar'; K.addRes({ piedra: 250 }); army('varn', ID('dique'), { lan: Math.round(4 * sc()), arq: Math.round(2 * sc()) }); hunt(); } }] });
  }
  function win2(s) {
    const a = get(s.tk); if (a) a.name = T('La escolta de Thokk', 'Thokk\'s Escort', 'A escolta de Thokk');
    for (const c of s.hunt || []) { const x = get(c.id); if (x) x.u = zero(); }
    K.addRes({ oro: 80, grano: 80 });
    scene({ title: T('De vuelta en Grumvald', 'Back in Grumvald', 'De volta a Grumvald'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-lodo', lines: [
      ['thokk', T('Ya está. Ahora escucha, que esto no se lo conté a nadie: yo cargué la piedra del medio.', 'It is done. Now listen, for I have told this to no one: I carried the middle stone.', 'Pronto. Agora escute, que isto eu nunca contei a ninguém: fui eu que carreguei a pedra do meio.')],
      ['murga', T('¿Qué piedra?', 'What stone?', 'Que pedra?')],
      ['thokk', T('La que sostiene todas las demás.', 'The one that holds up all the others.', 'A que sustenta todas as outras.')],
      [null, T('Los clanes trajeron regalos para despedir a Thokk: +80 de oro y +80 de grano.', 'The clans brought gifts to bid Thokk farewell: +80 gold and +80 grain.', 'Os clãs trouxeram presentes para se despedir de Thokk: +80 de ouro e +80 de grão.')]] }, () => K.startMission(3));
  }

  // --- misión 3: tomar el dique sin romperlo
  const RATE = [7, 4, 2, 0], openGates = () => gates().filter(i => mine(state.provs[i])).length;
  const onDam = () => state.armies.some(a => a.f === 'troll' && (a.at === ID('dique') || a.atWall === ID('dique')));
  function tick3(s) {
    const p = pv('dique'), n = openGates(); tar.siege.tick(s.z = s.z || {}, () => 0);
    if (p.owner !== 'troll' && onDam()) { const v = RATE[n]; if (v) { const b = s.crack; s.crack = Math.min(100, s.crack + v); if (b < 50 && s.crack >= 50) K.toastBad(T('El dique cruje. Retírate y toma más compuertas antes de seguir.', 'The dam is groaning. Pull back and take more sluices before you go on.', 'O dique está rangendo. Recue e tome mais comportas antes de continuar.')); } }
    else s.crack = Math.max(0, s.crack - 0.5);
    if (s.crack >= 100) return K.fail(T('El dique se partió con toda el agua detrás. Se llevó las vegas de Varn y también Grumvald.', 'The dam broke with all the water behind it. It swept away Varn\'s lowlands, and Grumvald with them.', 'O dique se partiu com toda a água atrás. Levou as várzeas de Varn e também Grumvald.'));
    if (state.time >= s.next && s.rl < 4) { const g = gates().filter(i => mine(state.provs[i])); if (g.length) { const to = g[s.rl % g.length]; s.col.push(column(ID('varn'), to, { lan: 5, arq: 2, cab: 1 + s.rl }, T('Refuerzo de Varnholt', 'Relief from Varnholt', 'Reforço de Varnholt'))); s.rl++; s.next = state.time + 36; K.toastBad(`${T('Varn manda hombres a recuperar la compuerta de', 'Varn is sending men to win back the sluice at', 'Varn manda homens para retomar a comporta de')} ${P(to).name}.`); } }
    s.col = march(s.col, 80);
    if (mine(p) && p.mem === 'raze') return K.fail(T('Tus trolls arrasaron el dique y el agua bajó de golpe. Se llevó las vegas de Varn y también Grumvald.', 'Your trolls razed the dam and the water came down all at once. It swept away Varn\'s lowlands, and Grumvald with them.', 'Os seus trolls arrasaram o dique e a água desceu de uma vez. Levou as várzeas de Varn e também Grumvald.'));
    if (mine(p) && !p.conq) { K.addRes({ oro: 100, piedra: 100, hierro: 50 });
      for (const c of s.col) { const x = get(c.id); if (x) x.u = zero(); }
      scene({ title: T('El dique, entero', 'The Dam, Whole', 'O dique, inteiro'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-dique', lines: [
        ['ulda', T('Encontré la piedra del medio, jefa. Tiene una mano marcada. Una mano nuestra.', 'I found the middle stone, chief. It has a handprint on it. One of ours.', 'Achei a pedra do meio, chefa. Tem a marca de uma mão. Uma mão nossa.')],
        ['murga', T('Es la de Thokk. Que nadie la toque hasta que yo lo diga.', 'It is Thokk\'s. Let no one touch it until I say so.', 'É a de Thokk. Que ninguém a toque até eu mandar.')],
        [null, T('En los depósitos del dique encuentras +100 de oro, +100 de piedra y +50 de hierro.', 'In the dam\'s stores you find +100 gold, +100 stone and +50 iron.', 'Nos depósitos do dique você encontra +100 de ouro, +100 de pedra e +50 de ferro.')]] }, () => K.startMission(4)); }
  }

  // --- misión 4: resistir con la mano en la piedra
  const BACK = [[{ lan: 8, arq: 4, cab: 2 }], [{ lan: 10, arq: 5, cab: 4 }], [{ lan: 10, arq: 6, cab: 4 }, { lan: 7, arq: 4, cab: 2 }]];
  function tick4(s) {
    const p = pv('dique'), l = L();
    if (!mine(p)) { s.lost = s.lost || state.time; if (state.time - s.lost > 30) return K.fail(T('Varn recuperó el dique y cambió la guardia. Nadie más volverá a acercarse a la piedra del medio.', 'Varn retook the dam and changed the guard. No one will ever get near the middle stone again.', 'Varn retomou o dique e trocou a guarda. Ninguém mais voltará a chegar perto da pedra do meio.')); } else s.lost = 0;
    if (s.w < 3 && !s.col.length && state.time >= s.next) {
      BACK[s.w].forEach((u, i) => s.col.push(column(i ? l.vera : ID('varn'), ID('dique'), u, [T('Vanguardia de Varn', 'Varn\'s Vanguard', 'Vanguarda de Varn'), T('Lanzas de Varnholt', 'Spears of Varnholt', 'Lanças de Varnholt'), T('La mesnada de Roderic', 'Roderic\'s Host', 'A hoste de Roderic')][s.w])));
      s.w++; K.toastBad(`${T('Varn ataca Dique Viejo', 'Varn is attacking Dique Viejo', 'Varn ataca Dique Viejo')} (${s.w}/3)`);
    }
    tar.fort.tick(s.z = s.z || {}, p.id, s.col.map(c => get(c.id)));
    const b = s.col.length; s.col = march(s.col, 90); if (b && !s.col.length) { s.next = state.time + 20; if (s.w === 3 && !s.lost) return win4(s); }
    if (s.w === 3 && !s.col.length && !s.lost) win4(s);
  }
  function flood() { // abrir una compuerta: el agua se lleva parte de las columnas que vienen por las zanjas
    const s = C().st; if (!s.agua || !s.col.length) return; s.agua--; SND.play('select');
    for (const c of s.col) { const a = get(c.id); if (a) for (const k in a.u) a.u[k] = Math.floor(a.u[k] * 0.6); } holdAll(s.col, 9); state.dirty = true;
    K.toastGood(s.agua ? T('El agua corrió por las zanjas: la columna perdió cuatro de cada diez hombres y se detuvo.', 'Water rushed down the ditches: the column lost four men in ten and halted.', 'A água correu pelas valas: a coluna perdeu quatro em cada dez homens e parou.') : T('El agua volvió a correr por las zanjas y llegó a las primeras casas de Vegas Altas. Ya no puedes repetirlo sin abrir todo el dique.', 'Water ran down the ditches again and reached the first houses of Vegas Altas. You cannot do it again without opening the whole dam.', 'A água correu de novo pelas valas e chegou às primeiras casas de Vegas Altas. Não dá para repetir sem abrir o dique inteiro.')); K.hud(true); renderAll();
  }
  function win4(s) {
    if (s.end) return; s.end = 1;
    scene({ title: T('La piedra del medio', 'The Middle Stone', 'A pedra do meio'), sub: T('La decisión', 'The Decision', 'A decisão'), img: 'esc-piedra', lines: [
      [null, T('Varn se queda sin hombres. Es de noche, y desde el dique se ven las luces de las aldeas.', 'Varn has run out of men. It is night, and from the dam you can see the lights of the villages.', 'Varn ficou sem homens. É noite, e do dique dá para ver as luzes das aldeias.')],
      ['ulda', T('Un golpe, jefa. Uno solo, y vuelve todo lo que era nuestro.', 'One blow, chief. Just one, and everything that was ours comes back.', 'Um golpe, chefa. Um só, e volta tudo o que era nosso.')],
      ['murga', T('Con todo lo que hay encima.', 'With everything that stands on it.', 'Com tudo o que está em cima.')]],
      ch: [
        { t: T('Avisar y después abrir', 'Give warning, then open it', 'Avisar e depois abrir'), d: T('Las aldeas se van a tiempo. Recuperas la ciénaga hasta las zanjas, y Varn, que te debe la vida de su gente, pasa a ser tu aliado.', 'The villages leave in time. You win back the swamp as far as the ditches, and Varn, who owes you his people\'s lives, becomes your ally.', 'As aldeias partem a tempo. Você recupera o pântano até as valas, e Varn, que lhe deve a vida da sua gente, passa a ser seu aliado.'), go: () => decide('avisar') },
        { t: T('Abrir esta misma noche', 'Open it this very night', 'Abrir nesta mesma noite'), d: T('Recuperas el doble de tierra, también Vegas Altas. Varn sigue en guerra contigo y los demás reinos te tendrán miedo.', 'You win back twice the land, Vegas Altas included. Varn stays at war with you and the other realms will fear you.', 'Você recupera o dobro de terra, também Vegas Altas. Varn continua em guerra com você e os outros reinos terão medo de você.'), go: () => decide('abrir') }] });
  }
  function decide(d) {
    const c = C(), l = L(), v = link('vegas varn'), all = d === 'abrir', take = [l.zanja, l.canal, l.juncal, l.junto, l.pasto, l.norte, l.sur, l.este, l.lago, l.ribera, l.charca, l.esclusaO, ...(all ? [ID('vegas'), ...link('vado vegas').filter(i => i !== ID('vado')), ...v.filter(i => i !== ID('varn')), l.senda, l.prado] : [])];
    c.dec = d; for (const i of new Set(take)) { const p = state.provs[i]; state.armies = state.armies.filter(a => !(a.at === i && a.f !== 'troll')); if (p.owner !== 'troll') { p.owner = 'troll'; p.queue = []; p.siege = null; } delete p.conq; if (i !== ID('vegas')) { p.trait = 'pantano'; p.terrain = p.ter0 = 'bosque'; } else p.b.muro = 0; }
    c.st.col = []; for (const a of state.armies) if (a.f === 'varn' && a.at !== null && P(a.at).owner !== 'varn') a.u = zero(); state.armies = state.armies.filter(a => count(a.u) > 0);
    c.rel = { varn: all ? 'guerra' : 'alianza' }; K.forceRel(); K.redraw(); ROADV++;
    const lines = all ? [
      [null, T('El agua baja a oscuras. No hace ruido hasta que llega a la primera casa.', 'The water comes down in the dark. It makes no sound until it reaches the first house.', 'A água desce no escuro. Não faz barulho até chegar à primeira casa.')],
      ['roderic', T('Había niños, troll. Te lo dije.', 'There were children, troll. I told you.', 'Havia crianças, troll. Eu avisei.')],
      ['murga', T('También los había cuando la secaron.', 'There were children when you drained it, too.', 'Também havia quando vocês o secaram.')],
      [null, T('Al amanecer la ciénaga llega otra vez a las puertas de Varnholt. En todo Valdmora, nadie que viva junto a un río vuelve a dormir tranquilo.', 'At dawn the swamp reaches the gates of Varnholt once more. All over Valdmora, no one who lives by a river sleeps soundly again.', 'Ao amanhecer o pântano chega outra vez às portas de Varnholt. Em toda Valdmora, ninguém que viva junto a um rio volta a dormir tranquilo.')]]
      : [
        [null, T('Los trolls bajan a las aldeas de noche, sin armas, y golpean cada puerta. La gente grita, después entiende, y se va con lo que puede cargar.', 'The trolls go down to the villages at night, unarmed, and knock on every door. People scream, then understand, and leave with what they can carry.', 'Os trolls descem às aldeias à noite, sem armas, e batem em cada porta. As pessoas gritam, depois entendem, e vão embora com o que conseguem carregar.')],
        ['roderic', T('Podías haberlos ahogado a todos.', 'You could have drowned them all.', 'Você poderia ter afogado todos.')],
        ['murga', T('Ya hay bastantes muertos debajo de esa tierra. No quiero más encima.', 'There are enough dead beneath that land. I want no more on top.', 'Já há mortos demais debaixo dessa terra. Não quero mais em cima.')],
        [null, T('Dos días después, Murga saca la piedra del medio con las manos. La ciénaga vuelve despacio, sin llevarse a nadie.', 'Two days later, Murga pulls out the middle stone with her own hands. The swamp comes back slowly, and takes no one.', 'Dois dias depois, Murga tira a pedra do meio com as mãos. O pântano volta devagar, sem levar ninguém.')]];
    scene({ title: all ? T('El agua de noche', 'Water by Night', 'A água à noite') : T('Golpear cada puerta', 'Knocking on Every Door', 'Bater em cada porta'), sub: T('Final', 'Ending', 'Final'), img: all ? 'esc-abrir' : 'esc-avisar', lines }, () => letter(() => { c.cl.vegas = 1; K.clueScene('vegas', all ? 0.5 : 1, () => K.win({ mon: c.mon, letter: 1 })); }));
  }
  function letter(then) {
    scene({ title: T('Una carta con tres inviernos de atraso', 'A Letter Three Winters Late', 'Uma carta com três invernos de atraso'), sub: T('La carta del rey', 'The King\'s Letter', 'A carta do rei'), img: 'esc-cartas', lines: [
      ['ulda', T('Un mensajero de Valcorona dejó esto en la orilla y salió corriendo. Tiene el sello del rey Aldemar.', 'A messenger from Valcorona left this on the shore and ran. It bears King Aldemar\'s seal.', 'Um mensageiro de Valcorona deixou isto na margem e saiu correndo. Tem o selo do rei Aldemar.')],
      [null, T('«Murga, no te pido que perdones. Te pido que vengas a sentarte, y que grites desde ahí.»', '"Murga, I do not ask you to forgive. I ask you to come and take your seat, and to shout from there."', '«Murga, não peço que perdoe. Peço que venha se sentar, e que grite daí.»'), 0, T('Aldemar, rey de Valdmora', 'Aldemar, King of Valdmora', 'Aldemar, rei de Valdmora')],
      ['murga', T('Tres inviernos. ¿Quién la tuvo guardada?', 'Three winters. Who kept it hidden?', 'Três invernos. Quem a guardou?')]] }, then);
  }

  function goals(c, s, g) {
    const f = h => fmtH(Math.max(0, h)), where = a => a.at === null ? a.to : a.at;
    const mud = () => g.push({ t: night() ? T('Es de noche: en la ciénaga tus trolls pegan un 60 % más', 'It is night: in the swamp your trolls hit 60% harder', 'É noite: no pântano seus trolls batem 60 % mais') : `${T('En la ciénaga tus trolls pegan un 20 % más, y de noche un 60 %. Anochece en ', 'In the swamp your trolls hit 20% harder, 60% at night. Nightfall in ', 'No pântano seus trolls batem 20 % mais, e à noite 60 %. Anoitece em ')}${f(20 - state.time % 24)}`, info: 1 });
    if (c.m === 1) {
      const a = s.col[0] && get(s.col[0].id); g.push({ t: `${T('Echa a las cuadrillas de Varn', 'Drive off Varn\'s crews', 'Expulse as turmas de Varn')}: ${Math.min(s.done, CREWS)}/${CREWS}`, ok: s.done >= CREWS, go: a ? where(a) : ID('troll') });
      const dg = s.col.find(x => x.dg); g.push(dg ? { t: `${P(dg.to).name}: ${T('la están secando. Quedan ', 'being drained. Time left: ', 'estão secando. Restam ')}${f(K.ease(16) - state.time + dg.dg)}`, bad: 1, go: dg.to } : { t: `${T('No dejes secar tres provincias', 'Do not let three provinces be drained', 'Não deixe secar três províncias')}: ${s.dry}/3`, info: !s.dry, bad: s.dry > 0 });
      if (!s.col.length && s.w < CREW.length) g.push({ t: `${T('Próxima cuadrilla en ', 'Next crew in ', 'Próxima turma em ')}${f(s.next - state.time)}`, info: 1 }); mud();
    }
    if (c.m === 2) { const a = get(s.tk), w = a ? where(a) : ID('troll');
      g.push({ t: T('Lleva a Thokk al Campo de las Hogueras', 'Take Thokk to the Field of Bonfires', 'Leve Thokk ao Campo das Fogueiras'), ok: !!s.seen, go: s.seen ? null : L().hoguera }, { t: T('Tráelo de vuelta a Grumvald', 'Bring him back to Grumvald', 'Traga-o de volta a Grumvald'), ok: 0, go: ID('troll') }, { t: `${T('Thokk está en', 'Thokk is at', 'Thokk está em')} ${P(w).name}${a ? ` · ${Math.ceil(landN(a.u))} ${T('trolls con él', 'trolls with him', 'trolls com ele')}` : ''}`, go: w }, { t: `${T('Le quedan ', 'He has ', 'Restam a ele ')}${f(s.end - state.time)}${T(' de vida', ' left to live', ' de vida')}`, info: 1, bad: s.end - state.time < 48 }); }
    if (c.m === 3) { const n = openGates();
      gates().forEach((i, k) => g.push({ t: `${T('Toma la compuerta', 'Take the sluice', 'Tome a comporta')} ${k + 1}: ${P(i).name}`, ok: mine(P(i)), go: i }));
      g.push({ t: T('Toma Dique Viejo sin arrasarlo', 'Take Dique Viejo without razing it', 'Tome Dique Viejo sem arrasá-lo'), ok: mine(pv('dique')), go: ID('dique') }, { t: `${T('Grietas del dique', 'Cracks in the dam', 'Rachaduras do dique')}: ${Math.round(s.crack)}/100. ${n === 3 ? T('Con las tres compuertas, atacar ya no lo daña.', 'With all three sluices, attacking no longer harms it.', 'Com as três comportas, atacar já não o danifica.') : `${T('Cada hora de ataque suma', 'Each hour of attack adds', 'Cada hora de ataque soma')} ${RATE[n]}.`}`, info: 1, bad: s.crack >= 50 }); }
    if (c.m === 4) { g.push({ t: `${T('Defiende Dique Viejo', 'Defend Dique Viejo', 'Defenda Dique Viejo')}: ${Math.max(0, s.w - (s.col.length ? 1 : 0))}/3`, ok: 0, go: ID('dique') });
      if (s.lost) g.push({ t: `${T('¡Recupera el dique! Quedan ', 'Win back the dam! Time left: ', 'Retome o dique! Restam ')}${f(30 - state.time + s.lost)}`, bad: 1, go: ID('dique') }); else if (s.col.length) { const a = get(s.col[0].id); g.push({ t: T('Varn viene hacia el dique', 'Varn is marching on the dam', 'Varn vem em direção ao dique'), bad: 1, go: a ? where(a) : null }); } else if (s.w < 3) g.push({ t: `${T('Próximo ataque en ', 'Next attack in ', 'Próximo ataque em ')}${f(s.next - state.time)}`, info: 1 }); mud(); }
  }
  const tar = K.tar, plk = () => tar.grow({ madera: 50 });
  function planks() { const s = C().st; if (!s.col.length || s.pk === s.w || !tar.pay(plk())) return; s.pk = s.w; holdAll(s.col, 10); SND.play('coin'); K.toastGood(T('Rompiste los tablones: la cuadrilla queda atascada 10 horas.', 'You broke the planks: the crew is stuck for 10 hours.', 'Você quebrou as tábuas: a turma fica atolada por 10 horas.')); K.hud(true); renderBar(); }

  const fort = s => ({ ...tar.fort.btn(s.z = s.z || {}, ID('dique')), k: 'fort' });

  return {
    id: 'troll', me: 'murga', home: 'troll', keep: [], setup, M, INTRO, start, goals,
    art: ['ret-murga', 'ret-thokk', 'ret-ulda', 'ret-brandt', 'esc-lodo', 'esc-monumento', 'esc-dique', 'esc-piedra', 'esc-avisar', 'esc-abrir'],
    cast: () => ({
      murga: { n: T('Murga Musgo Viejo', 'Murga Oldmoss', 'Murga Musgo Velho'), r: T('Jefa de los clanes de Grumvald', 'Chief of the clans of Grumvald', 'Chefa dos clãs de Grumvald'), p: 'troll', me: 1 },
      thokk: { n: 'Thokk', r: T('El último que estuvo en la Primera Ceniza', 'The last survivor of the First Ash', 'O último que esteve na Primeira Cinza'), p: 'troll' },
      ulda: { n: 'Ulda', r: T('Vigía de los juncos', 'Watcher of the reeds', 'Vigia dos juncos'), p: 'troll' },
      brandt: { n: T('Capataz Brandt', 'Foreman Brandt', 'Capataz Brandt'), r: T('Jefe de los cavadores de Varn', 'Head of Varn\'s diggers', 'Chefe dos cavadores de Varn'), p: 'varn' },
    }),
    lee: () => ({ vegas: T('Siete granjas para siete soldados. Las siete están sobre tumbas de trolls.', 'Seven farms for seven soldiers. All seven stand on troll graves.', 'Sete fazendas para sete soldados. As sete estão sobre túmulos de trolls.'),
      osario: T('Thokk tenía razón. Querían llegar a algún lado, y nosotros les cerramos el paso.', 'Thokk was right. They were trying to get somewhere, and we stood in their way.', 'Thokk tinha razão. Queriam chegar a algum lugar, e nós fechamos o caminho.') }),
    place: () => T('en la ciénaga de Grumvald y las vegas de Varn', 'in the swamp of Grumvald and Varn\'s lowlands', 'no pântano de Grumvald e nas várzeas de Varn'),
    decName: d => d === 'avisar' ? T('avisar y después abrir el dique', 'give warning, then open the dam', 'avisar e depois abrir o dique') : T('abrir el dique de noche', 'open the dam by night', 'abrir o dique à noite'),
    focus: (m, s) => m === 1 ? 'troll' : m === 2 ? 'troll' : 'dique',
    tick: (m, s) => [null, tick1, tick2, tick3, tick4][m](s),
    lose: () => mine(pv('troll')) ? '' : T('Grumvald cayó. De la ciénaga solo queda un campo más de trigo.', 'Grumvald has fallen. All that is left of the swamp is one more wheat field.', 'Grumvald caiu. Do pântano só resta mais um campo de trigo.'),
    swamp: f => f === 'troll' ? 1.5 : 0, // los trolls no se hunden en su barro
    pow: (f, p) => f === 'troll' && p.trait === 'pantano' ? night() ? MUD.night : MUD.day : 1,
    acts: (c, s) => c.m === 1 && s.col.length && s.pk !== s.w ? [{ k: 'planks', keep: 1, dis: !tar.can(plk()), t: `${T('Romper los tablones', 'Break the planks', 'Quebrar as tábuas')} · ${tar.tag(plk())}`, d: T('Detiene 10 horas a la cuadrilla que viene.', 'Holds up the coming crew for 10 hours.', 'Detém por 10 horas a turma que vem.') }]
      : c.m === 4 && s.agua ? [{ k: 'flood', keep: 1, dis: !s.col.length, t: `${T('Abrir una compuerta', 'Open a sluice', 'Abrir uma comporta')} · ${s.agua}`, d: T('El agua se lleva cuatro de cada diez hombres de la columna que viene.', 'The water takes four men in ten from the coming column.', 'A água leva quatro em cada dez homens da coluna que vem.') }, fort(s)] : c.m === 4 && s.w < 3 ? [fort(s)] : c.m === 2 && s.z ? [{ ...tar.trip.btn(s.z), k: 'trip' }] : c.m === 3 && !mine(pv('dique')) ? [{ ...tar.siege.btn(s.z = s.z || {}, ID('dique')), k: 'siege' }] : [],
    act: a => a === 'planks' ? planks() : a === 'flood' ? flood() : a === 'fort' ? tar.fort.open(C().st.z, ID('dique'), M()[4].t) : a === 'trip' ? C().st.z.m || tar.trip.open(C().st.z, M()[2].t) : a === 'siege' ? tar.siege.open(C().st.z, ID('dique'), { pact: 0 }) : 0,
    end: c => { const e = c.dec === 'avisar'; return { lede: T('Lo que el agua recuerda · Campaña de los trolls completa', 'What the Water Remembers · Troll campaign complete', 'O que a água lembra · Campanha dos trolls completa'), board: T('Siete soldados cobraron por volver sin el rey. ¿Quién lo ordenó?', 'Seven soldiers were paid to return without the king. Who gave the order?', 'Sete soldados foram pagos para voltar sem o rei. Quem deu a ordem?'), cards: [
      [T('Tu decisión', 'Your decision', 'Sua decisão'), e ? T('Avisaste antes de abrir', 'You gave warning first', 'Você avisou antes de abrir') : T('Abriste el dique de noche', 'You opened the dam by night', 'Você abriu o dique à noite'), e ? T('Varn es tu aliado.', 'Varn is your ally.', 'Varn é seu aliado.') : T('Tienes el doble de tierra y muchos enemigos.', 'You have twice the land and many enemies.', 'Você tem o dobro de terra e muitos inimigos.')],
      [T('El monumento', 'The monument', 'O monumento'), c.mon === 'tallar' ? T('Tallaste los nombres', 'You carved the names', 'Você talhou os nomes') : T('Lo derribaste', 'You tore it down', 'Você o derrubou'), T('Lo último que dijo Thokk sirve para el resto de la historia.', 'Thokk\'s last words will matter in the rest of the story.', 'As últimas palavras de Thokk servirão no resto da história.')]] }; },
    world: c => ({ fear: c.dec === 'abrir' ? 30 : 0, line: ['murga', T('Thokk murió sin saber adónde iban los grauls. Alguien, en alguno de esos reinos, lo sabe.', 'Thokk died without knowing where the grauls were going. Someone, in one of those realms, does.', 'Thokk morreu sem saber aonde iam os grauls. Alguém, em algum desses reinos, sabe.')] }),
  };
});
