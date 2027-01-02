// Precio y riesgo de las tareas de campaña (Emiliano 2026-12-25: «las tareas son muy baratas… repensémosla» y eligió «Precio y riesgo según la tarea»).
// Cada tipo de tarea pide algo distinto, en proporción al depósito; cada campaña tiene su propio contratiempo; y siempre hay una salida sin pagar, más lenta o más peligrosa.
(function () {
  'use strict';
  const K = CAMP.kit, { T, C, sc, scene, box } = K;
  const me = () => state.player, bag = () => state.factions[me()].res, own = i => P(i).owner === me();
  // oro y madera escasean, el grano sobra: el mismo porcentaje no pesa igual en todos. Y al principio de la campaña el depósito está casi vacío
  const WT = { grano: 1, hierro: 0.6, piedra: 0.5, madera: 0.35, oro: 0.35 }, ST = [0.7, 0.4, 0.7, 0.9, 1.1];
  const r10 = v => Math.max(10, Math.round(v / 10) * 10), stage = () => (C().ctx ? 1.1 : ST[C().m] || 1) * Math.sqrt(sc());
  const cost = o => Object.fromEntries(Object.keys(o).map(k => [k, r10(o[k] * WT[k] * resCap(me()) * stage())]));
  const grow = o => { const m = Math.max(1, resCap(me()) / 2500 * stage()); return Object.fromEntries(Object.keys(o || {}).map(k => [k, r10(o[k] * m)])); }; // para precios que ya estaban escritos
  const can = c => Object.keys(c || {}).every(k => bag()[k] >= c[k]);
  function pay(c) { if (!can(c)) return false; const r = bag(); for (const k in c) r[k] -= c[k]; SND.play('coin'); K.hud(true); renderBar(); return true; }
  const tag = c => Object.keys(c).map(k => ico(k) + c[k]).join(' ');
  const half = o => Object.fromEntries(Object.keys(o || {}).map(k => [k, r10(o[k] / 2)])); // los premios de las misiones, a la mitad
  const RES = () => ({ grano: T('de grano', 'grain', 'de grão'), madera: T('de madera', 'wood', 'de madeira'), hierro: T('de hierro', 'iron', 'de ferro'), oro: T('de oro', 'gold', 'de ouro'), piedra: T('de piedra', 'stone', 'de pedra') });

  // ---------- Diálogo con las opciones de una tarea ----------
  let PL = null;
  function plan(q) {
    PL = q; const r = bag();
    box(`<div class="cpin cpnight cpplan"><header><small>${esc(q.sub || '')}</small><h1>${esc(q.t)}</h1></header><p>${esc(q.l)}</p><div class="cppl">${q.o.map((o, i) => { const c = o.cost || {}, ok = can(c) && !o.dis;
      return `<article><h3>${esc(o.t)}</h3><p>${esc(o.d)}</p><p class="cpcost">${Object.keys(c).length ? Object.keys(c).map(k => `<span class="${r[k] < c[k] ? 'no' : ''}">${ico(k)}<b>${c[k]}</b> <small>${T('tienes', 'you have', 'você tem')} ${Math.floor(r[k])}</small></span>`).join('') : `<span>${T('Sin costo', 'No cost', 'Sem custo')}</span>`}${o.h ? `<span>${fmtH(o.h)}</span>` : ''}${o.risk ? `<span>${T('riesgo', 'risk', 'risco')} ${o.risk} %</span>` : ''}</p><div class="btns"><button class="gbtn" data-cp="pl" data-i="${i}" ${ok ? '' : 'disabled'}>${ok || o.dis ? T('Elegir', 'Choose', 'Escolher') : T('No te alcanza', 'You cannot afford it', 'Não dá para pagar')}</button></div></article>`; }).join('')}</div>
      <p class="hint">${esc(q.free || '')}</p><div class="btns"><button class="btn" data-cp="close">${T('Volver al mapa', 'Back to the map', 'Voltar ao mapa')}</button></div></div>`, 'wide');
  }
  function pick(i) { const o = PL && PL.o[i]; if (!o || o.dis || !pay(o.cost || {})) return; PL = null; K.close(); o.go(); state.dirty = true; renderAll(); K.hud(true); }

  // ---------- Contratiempos: uno distinto en cada campaña ----------
  // res: con qué se arregla; si no se paga: lose (se pierde el envío), slow (horas de demora), men (parte de las tropas), op (opinión de los reinos), pop (gente que se va de tu tierra)
  const WOES = () => ({
    aldric: { t: T('Un peaje del regente', 'The Regent\'s Toll', 'Um pedágio do regente'), l: T('Los hombres de Osric pararon a tu gente y pidieron papeles que nadie tiene. Con oro, miran para otro lado.', 'Osric\'s men stopped your people and asked for papers no one has. For gold, they look the other way.', 'Os homens de Osric pararam a sua gente e pediram papéis que ninguém tem. Com ouro, olham para o outro lado.'), res: 'oro', yes: T('Pagar el peaje', 'Pay the toll', 'Pagar o pedágio'), no: T('Dar toda la vuelta', 'Take the long way round', 'Dar a volta toda'), slow: 14 },
    varn: { t: T('Asalto en el camino', 'Ambush on the Road', 'Assalto na estrada'), l: T('Una banda de campesinos sin tierra salió del monte. No quieren pelear: quieren comer, y ya tienen la carga.', 'A band of landless peasants came out of the hills. They do not want to fight: they want to eat, and they already have the load.', 'Um bando de camponeses sem terra saiu do mato. Não querem lutar: querem comer, e já estão com a carga.'), res: 'grano', yes: T('Darles de comer', 'Feed them', 'Dar de comer a eles'), no: T('Dejarles la carga', 'Let them keep the load', 'Deixar a carga com eles'), lose: 1 },
    thalyr: { t: T('El bosque los perdió', 'Lost in the Woods', 'A floresta os perdeu'), l: T('La niebla de Velanor cerró los senderos y tu gente camina en círculos. Unas hogueras altas los guiarían.', 'The mist of Velanor closed the trails and your people are walking in circles. Tall bonfires would guide them.', 'A névoa de Velanor fechou as trilhas e a sua gente anda em círculos. Fogueiras altas os guiariam.'), res: 'madera', yes: T('Encender hogueras', 'Light bonfires', 'Acender fogueiras'), no: T('Esperar a que aclare', 'Wait for it to clear', 'Esperar que clareie'), slow: 16 },
    eldwen: { t: T('El río se llevó el puente', 'The River Took the Bridge', 'O rio levou a ponte'), l: T('Subió de noche y no avisó. Hay que rehacer el puente, o mandar a los hombres a cruzar con el agua al pecho.', 'It rose in the night without warning. The bridge must be rebuilt, or the men sent across chest-deep in water.', 'Subiu à noite sem avisar. É preciso refazer a ponte, ou mandar os homens cruzarem com água no peito.'), res: 'madera', yes: T('Rehacer el puente', 'Rebuild the bridge', 'Refazer a ponte'), no: T('Cruzar igual', 'Cross anyway', 'Cruzar assim mesmo'), men: 0.2 },
    khardun: { t: T('Un derrumbe', 'A Rockfall', 'Um desmoronamento'), l: T('La ladera se vino abajo y tapó el paso. Debajo se oyen voces, y nadie quiere decir cuántas.', 'The slope came down and blocked the pass. There are voices beneath it, and no one wants to say how many.', 'A encosta desabou e tapou a passagem. Debaixo se ouvem vozes, e ninguém quer dizer quantas.'), res: 'piedra', yes: T('Apuntalar y sacarlos', 'Shore it up and dig them out', 'Escorar e tirá-los'), no: T('Seguir sin ellos', 'Go on without them', 'Seguir sem eles'), men: 0.15, slow: 6 },
    durnhal: { t: T('Mal aire', 'Bad Air', 'Ar ruim'), l: T('Las lámparas se apagaron todas a la vez. Con fuelles de hierro se limpia la galería; sin ellos hay que esperar arriba.', 'All the lamps went out at once. Iron bellows would clear the gallery; without them everyone must wait above.', 'As lamparinas se apagaram todas ao mesmo tempo. Com foles de ferro se limpa a galeria; sem eles é preciso esperar lá em cima.'), res: 'hierro', yes: T('Forjar fuelles', 'Forge bellows', 'Forjar foles'), no: T('Esperar arriba', 'Wait above', 'Esperar lá em cima'), slow: 18 },
    myrr: { t: T('Un aduanero honrado', 'An Honest Customs Officer', 'Um fiscal honesto'), l: T('Abrió todos los cajones y encontró lo que no estaba anotado. Dice que no acepta regalos. Corvo dice que nunca le ofrecieron bastante.', 'He opened every crate and found what was not on the list. He says he takes no gifts. Corvo says no one has ever offered him enough.', 'Abriu todas as caixas e achou o que não estava anotado. Diz que não aceita presentes. Corvo diz que nunca lhe ofereceram o bastante.'), res: 'oro', yes: T('Ofrecerle bastante', 'Offer him enough', 'Oferecer o bastante'), no: T('Dejar que lo cuente', 'Let him tell everyone', 'Deixar que conte'), op: 12 },
    saltmar: { t: T('Temporal', 'Storm', 'Temporal'), l: T('El viento cambió de golpe. O gastas madera en remendar los cascos esta misma noche, o tiras la carga al agua.', 'The wind turned all at once. Either you spend wood patching the hulls tonight, or you throw the load overboard.', 'O vento virou de repente. Ou você gasta madeira remendando os cascos esta noite, ou joga a carga na água.'), res: 'madera', yes: T('Remendar los cascos', 'Patch the hulls', 'Remendar os cascos'), no: T('Tirar la carga', 'Throw it overboard', 'Jogar a carga na água'), lose: 1 },
    umbral: { t: T('El diezmo de Gharrak', 'Gharrak\'s Tithe', 'O dízimo de Gharrak'), l: T('Gharrak pide hierro por cada paso que se da sin su permiso. Si no hay hierro, se cobra en guerreros.', 'Gharrak asks for iron for every step taken without his leave. If there is no iron, he takes warriors.', 'Gharrak pede ferro por cada passo dado sem a sua licença. Se não há ferro, cobra em guerreiros.'), res: 'hierro', yes: T('Pagar el diezmo', 'Pay the tithe', 'Pagar o dízimo'), no: T('Entregar guerreros', 'Hand over warriors', 'Entregar guerreiros'), men: 0.25 },
    gnomo: { t: T('Saltó un resorte', 'A Spring Went Off', 'Uma mola disparou'), l: T('Bix dice que era imposible. Hay humo, hay un agujero nuevo y dos barrios que no quieren vivir al lado.', 'Bix says it was impossible. There is smoke, there is a new hole, and two districts that no longer want to live next to it.', 'Bix diz que era impossível. Há fumaça, há um buraco novo e dois bairros que não querem morar ao lado.'), res: 'hierro', yes: T('Blindar el taller', 'Armour the workshop', 'Blindar a oficina'), no: T('Que se muden', 'Let them move away', 'Que se mudem'), pop: 0.12 },
    centauro: { t: T('Sin pasto', 'No Grass', 'Sem pasto'), l: T('El campo por donde iban amaneció segado. Sin comer, Kethar no corre: camina.', 'The field they were crossing was mown overnight. Unfed, Kethar does not run: it walks.', 'O campo por onde iam amanheceu ceifado. Sem comer, Kethar não corre: caminha.'), res: 'grano', yes: T('Mandar grano', 'Send grain', 'Mandar grão'), no: T('Ir al paso', 'Go at a walk', 'Ir a passo'), slow: 12 },
    triton: { t: T('Redes de pescadores', 'Fishermen\'s Nets', 'Redes de pescadores'), l: T('Las tendieron de orilla a orilla y adentro quedaron los tuyos. Los pescadores piden oro por cortarlas.', 'They stretched them from shore to shore and yours are caught inside. The fishermen want gold to cut them.', 'Estenderam de margem a margem e os seus ficaram dentro. Os pescadores pedem ouro para cortá-las.'), res: 'oro', yes: T('Pagarles', 'Pay them', 'Pagar a eles'), no: T('Romperlas a la fuerza', 'Tear them by force', 'Rompê-las à força'), men: 0.18, op: 5 },
    gigante: { t: T('Se quebró el hielo', 'The Ice Broke', 'O gelo se quebrou'), l: T('Sostuvo a todos menos al último. Se puede hacer un paso de piedra, o rodear el lago entero.', 'It held everyone but the last. A stone crossing can be built, or they can walk around the whole lake.', 'Aguentou todos menos o último. Dá para fazer uma passagem de pedra, ou rodear o lago inteiro.'), res: 'piedra', yes: T('Hacer un paso de piedra', 'Build a stone crossing', 'Fazer uma passagem de pedra'), no: T('Rodear el lago', 'Go around the lake', 'Rodear o lago'), slow: 15 },
    troll: { t: T('Se lo tragó el barro', 'Swallowed by the Mud', 'A lama engoliu'), l: T('El suelo que ayer aguantaba hoy no. Con tablones se sale; sin tablones, sale el que puede.', 'The ground that held yesterday does not hold today. With planks they can get out; without them, whoever can does.', 'O chão que ontem aguentava hoje não aguenta. Com tábuas dá para sair; sem elas, sai quem pode.'), res: 'madera', yes: T('Tender tablones', 'Lay planks', 'Pôr tábuas'), no: T('Que salga el que pueda', 'Everyone for themselves', 'Que saia quem puder'), men: 0.12, slow: 6 },
    hada: { t: T('Escarcha temprana', 'Early Frost', 'Geada precoce'), l: T('Heló de noche y las flores amanecieron cerradas. Hay que abrigarlas con paja de los graneros, o dar por perdido lo que juntaron.', 'It froze overnight and the flowers did not open. They must be covered with straw from the granaries, or what was gathered is lost.', 'Geou à noite e as flores amanheceram fechadas. É preciso cobri-las com palha dos celeiros, ou dar por perdido o que juntaram.'), res: 'grano', yes: T('Abrigar las flores', 'Cover the flowers', 'Abrigar as flores'), no: T('Darlo por perdido', 'Count it as lost', 'Dar por perdido'), lose: 1 },
  });
  // x: { where, lose(), slow(h), army() } lo que se puede perder en esta tarea. Si el castigo de la campaña no aplica ahí, cuesta tropas
  function woe(x) {
    const id = C().ctx ? me() : C().id, q = WOES()[id] || WOES()[me()] || WOES().aldric, c = cost({ [q.res]: 0.08 }), bits = [], fx = []; SND.play('bad');
    const men = f => { const a = x.army && x.army() || state.armies.filter(b => b.f === me() && b.at !== null && b.at < NL && !b.key).sort((u, v) => landN(v.u) - landN(u.u))[0]; if (!a) return; for (const k of LANDU) a.u[k] = Math.floor(a.u[k] * (1 - f)); if (landN(a.u) < 1) a.u.lan = 1; state.dirty = true; };
    let hit = false;
    if (q.lose && x.lose) { hit = true; bits.push(x.lost || T('se pierde el envío y hay que pagarlo otra vez', 'the shipment is lost and must be paid for again', 'o envio se perde e é preciso pagá-lo de novo')); fx.push(x.lose); }
    if (q.slow && x.slow) { hit = true; bits.push(`${T('tarda', 'it takes', 'demora')} ${q.slow} h ${T('más', 'longer', 'a mais')}`); fx.push(() => x.slow(q.slow)); }
    if (q.op) { hit = true; bits.push(`${T('la opinión de los reinos sobre ti baja', 'every realm thinks less of you by', 'a opinião dos reinos sobre você cai')} ${q.op}`); fx.push(() => { for (const f of FIDS) { const r = f !== me() && f !== 'umbral' && state.factions[f] && state.factions[f].alive && rel(me(), f); if (r) r.op = Math.max(-100, (r.op || 0) - q.op); } }); }
    if (q.pop) { hit = true; bits.push(T('tus provincias pierden parte de su gente', 'your provinces lose some of their people', 'suas províncias perdem parte da sua gente')); fx.push(() => people(q.pop)); }
    if (q.men || !hit) { const f = q.men || 0.15; bits.push(`${T('se pierden', 'you lose', 'perdem-se')} ${Math.round(f * 100)} % ${T('de esas tropas', 'of those troops', 'dessas tropas')}`); fx.push(() => men(f)); }
    const d = bits.join('; '), yes = { t: `${q.yes} · ${c[q.res]} ${RES()[q.res]}`, d: T('Todo sigue como estaba previsto.', 'Everything goes on as planned.', 'Tudo segue como previsto.'), go: () => { if (!pay(c)) fx.forEach(f => f()); } }, no = { t: q.no, d: d[0].toUpperCase() + d.slice(1) + '.', go: () => { fx.forEach(f => f()); renderAll(); } };
    scene({ title: q.t, sub: x.where, lines: [[null, q.l]], ch: can(c) ? [yes, no] : [no] });
  }
  const people = f => { for (const p of owned(me())) p.pop = Math.max(0.5, p.pop * (1 - f)); };
  const roll = n => Math.random() * 100 < n, rk = n => Math.min(80, Math.round(n * sc()));

  // ---------- Entregar materiales ----------
  // s: { n (hechas), end, m (modo), rk }. Cada entrega cuesta más que la anterior: 10 %, 15 % y 20 % del depósito
  const ship = {
    cost: (s, q) => { const ks = Object.keys(q.res), f = (0.1 + 0.05 * s.n) * (ks.length > 1 ? 0.6 : 1); return cost(Object.fromEntries(ks.map(k => [k, f]))); },
    open(s, q, t, h, done) {
      const c = this.cost(s, q), go = (m, r, hh) => () => { s.m = m; s.rk = r; s.end = state.time + hh; if (m === 2) people(0.06); done(); };
      plan({ sub: `${s.n + 1}/${q.steps}`, t, l: T('Cada entrega cuesta más que la anterior. Elige cómo hacer esta.', 'Each delivery costs more than the last. Choose how to make this one.', 'Cada entrega custa mais que a anterior. Escolha como fazer esta.'), o: [
        { t: T('Con gente de más', 'With extra hands', 'Com gente a mais'), d: T('Pagas a más gente para que nada salga mal.', 'You pay more people so that nothing goes wrong.', 'Você paga mais gente para que nada dê errado.'), cost: { ...c, oro: (c.oro || 0) + cost({ oro: 0.1 }).oro }, h, risk: rk(5), go: go(0, rk(5), h) },
        { t: T('Con lo justo', 'With the bare minimum', 'Com o mínimo'), d: T('Más barato, pero cualquier contratiempo te encuentra solo.', 'Cheaper, but any setback finds you alone.', 'Mais barato, mas qualquer contratempo encontra você sozinho.'), cost: c, h, risk: rk(35), go: go(1, rk(35), h) },
        { t: T('Que lo junten las aldeas', 'Let the villages gather it', 'Que as aldeias juntem'), d: T('No gastas nada. Tarda mucho más, y tus provincias pierden un 6 % de su gente.', 'You spend nothing. It takes much longer, and your provinces lose 6% of their people.', 'Você não gasta nada. Demora muito mais, e suas províncias perdem 6 % da sua gente.'), h: h * 2.5, go: go(2, 0, h * 2.5) }] });
    },
    // devuelve true cuando la entrega llegó
    // sm: hubo un contratiempo; 1 llegó igual, 2 se perdió o se demora
    tick(s, where) {
      if (s.sm) { if (CAMP.busy()) return false; const ok = s.sm === 1; s.sm = 0; return ok; }
      if (!s.end || state.time < s.end) return false; s.end = 0; if (!roll(s.rk || 0)) return true;
      s.rk = 0; s.sm = 1; woe({ where, lose: () => { s.sm = 2; }, slow: h => { s.sm = 2; s.end = state.time + h; } }); return false;
    },
  };

  // ---------- Preparar una defensa ----------
  const WAVE = 1.15; // sin preparar nada, llegan más de los que llegaban antes
  const fort = {
    btn: (z, i) => ({ keep: 1, t: `${T('Preparar la defensa de', 'Prepare the defence of', 'Preparar a defesa de')} ${esc(P(i).name)}`, d: z.end ? `${T('Obras en marcha. Quedan ', 'Works under way. Time left: ', 'Obras em andamento. Restam ')}${fmtH(Math.max(0, z.end - state.time))}.` : z.on ? T('Las zanjas están listas para el próximo ataque.', 'The ditches are ready for the next attack.', 'As valas estão prontas para o próximo ataque.') : '' }),
    open(z, i, sub) {
      z.n = z.n || 0; const g = 1 + 0.25 * z.n;
      plan({ sub, t: `${T('La defensa de', 'The defence of', 'A defesa de')} ${P(i).name}`, l: T('Cada vez que preparas algo, la vez siguiente cuesta más.', 'Each time you prepare something, the next time costs more.', 'Cada vez que você prepara algo, a próxima custa mais.'), o: [
        { t: T('Zanjas y estacas', 'Ditches and stakes', 'Valas e estacas'), d: T('El próximo ataque pierde un tercio de sus tropas antes de llegar.', 'The next attack loses a third of its troops before it arrives.', 'O próximo ataque perde um terço das tropas antes de chegar.'), cost: cost({ piedra: 0.09 * g, madera: 0.07 * g }), h: 8, risk: rk(15), dis: !!(z.end || z.on), go: () => { z.n++; z.end = state.time + 8; } },
        { t: T('Armar a los vecinos', 'Arm the townsfolk', 'Armar os vizinhos'), d: `${T('Llegan ya', 'You get', 'Chegam já')} ${mil()} ${T('lanceros a defender el lugar.', 'spearmen at once to hold the place.', 'lanceiros para defender o lugar.')}`, cost: cost({ grano: 0.1 * g, hierro: 0.08 * g }), dis: !own(i), go: () => { z.n++; K.army(me(), i, { lan: mil() }, T('Vecinos armados', 'Armed Townsfolk', 'Vizinhos armados')); } }],
        free: T('Si no preparas nada, el ataque llega entero.', 'If you prepare nothing, the attack arrives at full strength.', 'Se você não preparar nada, o ataque chega inteiro.') });
    },
    // cols: ejércitos que vienen
    tick(z, i, armies) {
      if (z.end && state.time >= z.end) { z.end = 0; z.on = 1; if (roll(rk(15))) woe({ where: P(i).name, lost: T('se pierden las obras', 'the works are lost', 'as obras se perdem'), lose: () => { z.on = 0; }, slow: h => { z.on = 0; z.end = state.time + h; } }); else K.toastGood(`${P(i).name}: ${T('las zanjas están listas.', 'the ditches are ready.', 'as valas estão prontas.')}`); }
      const A = armies.filter(Boolean); if (z.on && A.length && !CAMP.busy()) { z.on = 0; for (const a of A) for (const k of LANDU) a.u[k] = Math.ceil(a.u[k] * 0.67 - 0.4); state.dirty = true; K.toastGood(`${P(i).name}: ${T('un tercio de los atacantes cayó en las zanjas.', 'a third of the attackers fell in the ditches.', 'um terço dos atacantes caiu nas valas.')}`); }
    },
  };
  const mil = () => 4 + C().m;

  // ---------- Tomar un lugar ----------
  const NOPACT = ['neutral', 'umbral', 'osric', 'antorcha', 'gharrak'];
  const there = i => armiesAt(i).filter(a => hostile(me(), a.f)), scale = (i, k) => { for (const a of there(i)) for (const u of LANDU) a.u[u] = Math.round(a.u[u] * k); state.dirty = true; };
  const siege = {
    alert: i => scale(i, 1.15),
    btn: (z, i) => ({ keep: 1, t: `${T('Preparar la toma de', 'Prepare to take', 'Preparar a tomada de')} ${esc(P(i).name)}`, d: z.end ? `${z.k === 1 ? T('El enviado está negociando. Quedan ', 'The envoy is negotiating. Time left: ', 'O enviado está negociando. Restam ') : T('Los víveres van en camino. Quedan ', 'Supplies are on the way. Time left: ', 'Os víveres estão a caminho. Restam ')}${fmtH(Math.max(0, z.end - state.time))}.` : '' }),
    open(z, i, o) { // o: { give(i), pact }
      const p = P(i), big = p.capital ? 1.6 : p.city ? 1.25 : 1, od = Math.max(20, Math.round(65 / sc()));
      const L = [{ t: T('Víveres y escalas', 'Supplies and ladders', 'Víveres e escadas'), d: T('Un cuarto de la guarnición deserta y la muralla no te frena.', 'A quarter of the garrison deserts and the wall will not stop you.', 'Um quarto da guarnição deserta e a muralha não detém você.'), cost: cost({ grano: 0.12 * big, madera: 0.09 * big }), h: 10, risk: rk(15), dis: z.end || (z.ok || {})[i], go: () => { z.k = 0; z.i = i; z.end = state.time + 10; } }];
      if (o.pact !== 0 && !p.capital && !NOPACT.includes(p.owner)) L.push({ t: T('Negociar la entrega', 'Negotiate the surrender', 'Negociar a entrega'), d: `${T('Si aceptan, el lugar es tuyo sin pelear. Si no, pierdes el oro y refuerzan la guardia. Aceptan', 'If they accept, the place is yours without a fight. If not, you lose the gold and they strengthen the guard. They accept', 'Se aceitarem, o lugar é seu sem luta. Se não, você perde o ouro e eles reforçam a guarda. Aceitam')} ${od} %.`, cost: cost({ oro: 0.3 * big }), h: 12, dis: z.end || (z.no || {})[i], go: () => { z.k = 1; z.i = i; z.od = od; z.end = state.time + 12; } });
      plan({ sub: p.name, t: `${T('La toma de', 'Taking', 'A tomada de')} ${p.name}`, l: T('Elige cómo llegar.', 'Choose how to go about it.', 'Escolha como chegar.'), o: L, free: T('También puedes atacar sin preparar nada: la guarnición está alerta y completa.', 'You can also attack without preparing anything: the garrison is alert and at full strength.', 'Você também pode atacar sem preparar nada: a guarnição está alerta e completa.') });
    },
    tick(z, give) {
      const br = i => { const p = P(i); if (!own(i) && !p.breach) { p.wallDmg = wallMax(p); p.breach = true; } }; for (const i in z.ok || {}) br(+i);
      if (z.sm) { if (CAMP.busy()) return; const ok = z.sm === 1; z.sm = 0; if (ok) this.ready(z); return; }
      if (!z.end || state.time < z.end) return; z.end = 0; const i = z.i, p = P(i); if (own(i)) return;
      if (z.k === 1) { if (roll(z.od)) { K.toastGood(`${p.name} ${T('se entrega sin pelear.', 'surrenders without a fight.', 'se entrega sem lutar.')}`); give(i); } else { (z.no = z.no || {})[i] = 1; scale(i, 1.2); K.toastBad(`${p.name}: ${T('se quedaron con el oro y reforzaron la guardia.', 'they kept the gold and strengthened the guard.', 'ficaram com o ouro e reforçaram a guarda.')}`); } return; }
      if (!z.wt && roll(rk(15))) { z.sm = 1; return woe({ where: p.name, lose: () => { z.sm = 2; }, slow: h => { z.sm = 2; z.wt = 1; z.end = state.time + h; } }); }
      this.ready(z);
    },
    ready(z) { const i = z.i; z.wt = 0; if (own(i)) return; (z.ok = z.ok || {})[i] = 1; scale(i, 0.75); K.toastGood(`${P(i).name}: ${T('todo listo para tomarla.', 'everything is ready to take it.', 'tudo pronto para tomá-la.')}`); },
  };

  // ---------- Viajes ----------
  // z: { d (provincias), m (0 sin víveres, 1 víveres, 2 víveres y guías), g: {k: {at, n, n0}} }
  const trip = {
    len(from, stops) { let n = 0, a = from; for (const b of stops) { const q = findPath(me(), a, b, undefined, true); n += q ? q.length : 5; a = b; } return n; },
    btn: z => ({ keep: 1, dis: z.m, t: z.m ? T('Víveres cargados', 'Supplies loaded', 'Víveres carregados') : T('Preparar el viaje', 'Prepare the journey', 'Preparar a viagem'), d: z.m ? '' : T('Sin víveres, el grupo pierde gente en cada provincia.', 'Without supplies, the group loses people in every province.', 'Sem víveres, o grupo perde gente em cada província.') }),
    open(z, sub) {
      const f = Math.min(0.4, 0.035 * z.d);
      plan({ sub, t: T('Preparar el viaje', 'Prepare the journey', 'Preparar a viagem'), l: `${T('El camino cruza unas', 'The road crosses about', 'O caminho cruza umas')} ${z.d} ${T('provincias.', 'provinces.', 'províncias.')}`, o: [
        { t: T('Cargar víveres', 'Load supplies', 'Carregar víveres'), d: T('Nadie se queda en el camino por hambre.', 'No one falls behind from hunger.', 'Ninguém fica no caminho por fome.'), cost: cost({ grano: f }), risk: rk(30), go: () => { z.m = 1; } },
        { t: T('Víveres y guías', 'Supplies and guides', 'Víveres e guias'), d: T('Además, gente que conoce el camino.', 'Plus people who know the way.', 'Além disso, gente que conhece o caminho.'), cost: cost({ grano: f, oro: 0.12 }), risk: rk(8), go: () => { z.m = 2; } }],
        free: `${T('Sin víveres pierden un 7 % en cada provincia, hasta la mitad, y el riesgo es de', 'Without supplies they lose 7% in every province, up to half, and the risk is', 'Sem víveres perdem 7 % em cada província, até a metade, e o risco é de')} ${rk(50)} %.` });
    },
    tick(z, k, a, where) { // a: el ejército del grupo k
      z.g = z.g || {}; const g = z.g[k] = z.g[k] || { at: where, n: 0, n0: landN(a.u) };
      if (g.hold > state.time) { if (a.at === null) a.prog = Math.min(a.prog, g.pr ?? a.prog); else if (a.path.length) { g.to = a.path; a.path = []; } return; }
      if (g.to) { if (a.at !== null && !a.path.length) a.path = g.to; g.to = null; } // al terminar la demora siguen por donde iban
      if (a.at === null || where === g.at) return; g.at = where; g.n++;
      if (!z.m && g.n > 1) { const tot = landN(a.u), cut = Math.min(0.07 * Math.min(tot, g.n0 * 2), tot - g.n0 * 0.5); if (cut > 0) for (const u of LANDU) a.u[u] *= 1 - cut / tot; }
      if (!z.woe && g.n >= Math.max(1, Math.floor(z.d / Math.max(1, z.k || 1) / 2))) { z.woe = 1; if (roll(rk(z.m === 2 ? 8 : z.m ? 30 : 50))) woe({ where: P(where).name, army: () => a, slow: h => { g.hold = state.time + h; g.pr = a.prog; } }); }
    },
  };

  // ---------- Reuniones: lo que más calma cuesta un regalo ----------
  // se cobra la mejor respuesta de una ronda solo si sin ella todavía se puede terminar bien la reunión
  const GIFT = [['oro', 0.14], ['grano', 0.1], ['hierro', 0.09]], memo = new WeakMap();
  function gifts(q) {
    if (memo.has(q)) return memo.get(q); const R = q.rounds, ch = R.map(() => -1), best = (r, no) => Math.max(...r.o.map((o, i) => i === no ? -9 : o.c));
    const fine = () => { let c = q.calm ?? 3; for (let i = 0; i < R.length; i++) { c = Math.min(q.max || 6, c + best(R[i], ch[i])); if (c <= 0) return false; } return true; };
    for (const i of R.map((_, i) => i).sort((a, b) => best(R[b]) - best(R[a]))) { const top = best(R[i]), k = R[i].o.findIndex(o => o.c === top); if (top < 1 || R[i].o.filter(o => o.c === top).length > 1) continue; ch[i] = k; if (!fine()) ch[i] = -1; }
    memo.set(q, ch); return ch;
  }
  const gift = (q, i, k) => gifts(q)[i] === k ? cost({ [GIFT[i % 3][0]]: GIFT[i % 3][1] }) : null;

  // ---------- Salvar lugares ----------
  const aid = n => cost({ grano: 0.06 * (1 + 0.25 * n) });

  Object.assign(K, { tar: { cost, grow, can, pay, tag, half, plan, woe, ship, fort, siege, trip, gift, gifts, aid, WAVE, WOES }, planPick: pick });
  document.head.insertAdjacentHTML('beforeend', `<style>#campOv .cpplan .cpcost{display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0 10px}.cpcost span{display:inline-flex;align-items:center;gap:5px}.cpcost small{opacity:.75;font-size:14px}.cpcost .no{color:#ef8f75}#campOv .cptag{white-space:nowrap;color:var(--gold);font-weight:700}</style>`);
})();
