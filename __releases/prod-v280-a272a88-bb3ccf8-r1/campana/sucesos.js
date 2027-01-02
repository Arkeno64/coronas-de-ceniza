// Sucesos de la parte abierta de la campaña (Emiliano 2026-12-25: «deben de pasar más eventos constantemente»).
// Cuando el jugador sigue con su reino después de las cuatro misiones, le pasa algo cada 9 a 15 horas de juego: unos dos minutos a ×4.
// Se suman a EVENTS (index.html) y usan el mismo cuadro de tres salidas, que no frena el juego; la tercera siempre se puede elegir y es la que queda si no responde.
// Estado en state.camp.suc = { next, ult: últimos que salieron, n: cuántas veces salió cada uno, col: columnas en marcha }.
(() => {
  'use strict';
  const K = CAMP.kit, { T, C } = K, t = (a, b, c) => () => T(a, b, c);
  const GAP = 9, RND = 6, WIN = 20; // horas entre uno y otro, y horas para decidir
  const S = () => C().suc || (C().suc = { next: state.time + 6, ult: [], n: {}, col: [] } /* next: null mientras hay un suceso sin decidir */);
  const any = l => l[Math.floor(Math.random() * l.length)];
  const nm = g => F[g].name, res = () => state.factions[state.player].res, r10 = v => Math.round(v / 10) * 10;
  const realms = (me, st) => FIDS.filter(g => g !== me && g !== 'umbral' && me !== 'umbral' && F[g] && state.factions[g] && state.factions[g].alive && !(C().still || []).includes(g) && owned(g).length && (!st || rel(me, g).st === st));
  const near = (me, l) => l.filter(g => borders(me, g));
  const home = f => (owned(f).find(p => p.capital) || owned(f)[0]).id;
  const op = (f, g, n) => { const r = rel(f, g); r.op = Math.max(-100, Math.min(100, r.op + n)); };
  const say = (f, tx, cls) => { addLog(tx, cls || 'me', f); toast(tx, cls === 'bad' ? 'bad' : 'good'); };
  const join = (f, p, u) => { const a = state.armies.find(x => x.f === f && x.at === p.id); if (a) for (const k in u) a.u[k] += u[k]; else newArmy(f, p.id, u); };
  const seatsLeft = () => C().long ? CAMP.larga.SEATS().filter(s => !(C().long.s[s.f] || {}).ok) : [];
  const face = g => 'ret-' + CAMP.protag(g).k;

  // ---------- Columnas enemigas ----------
  // sale de una provincia a dos pasos de la tuya; el tamaño va con lo que tienes, para que se sienta al principio y al final
  function route(f, g) {
    const l = []; for (const p of owned(f)) { if (p.conq || p.siege || campShut(p.id)) continue;
      for (const n of GEO.adj[p.id]) { if (n >= NL || campShut(n) || P(n).owner === f) continue; for (const m of [n, ...GEO.adj[n]]) { if (m >= NL || campShut(m) || m === p.id) continue; const o = P(m).owner; if (o === g || (o === 'neutral' && g === 'umbral')) l.push([m, p.id]); } } }
    return l.length ? any(l) : null;
  }
  function raid(f, ev, k, loot) {
    const g = ev.g, tot = state.armies.reduce((s, a) => s + (a.f === f ? landN(a.u) : 0), 0), n = Math.max(6, Math.min(30, tot * 0.2)) * k, from = P(ev.q);
    if (from.owner === f || P(ev.p).owner !== f) return;
    if (from.owner === 'neutral') state.armies = state.armies.filter(a => a.f !== 'neutral' || a.at !== from.id);
    const c = CAMP.pz.column({ f: g, from: from.id, to: ev.p, guest: 1, name: () => g === 'umbral' ? T('Columna de grauls', 'Graul column', 'Coluna de grauls') : T('Tropa de asalto', 'Raiding party', 'Tropa de assalto'), u: { lan: n * 0.6, arq: n * 0.4 } });
    if (g === 'umbral') { const a = state.armies.find(x => x.id === c.id); if (a) a.raid = 1; } // con el Gran Cerrojo cerrado, los grauls sueltos saquean pero no se quedan con la provincia
    S().col.push({ ...c, loot: r10(loot * ev.x) }); K.toastBad(`${nm(g)}: ${T('marchan sobre ', 'marching on ', 'marcham sobre ')}${P(ev.p).name}.`);
  }
  function cols() {
    const s = S(), was = s.col; if (!was.length) return; s.col = CAMP.pz.march(was);
    for (const c of was) if (!s.col.includes(c) && P(c.to).owner === state.player && !(c.f === 'umbral' && (P(c.to).umbRaid || 0) > state.time + 40)) { K.addRes({ oro: c.loot }); say(state.player, `${P(c.to).name} ${T('resistió. Botín: ', 'held. Loot: ', 'resistiu. Saque: ')}${c.loot} ${T('de oro.', 'gold.', 'de ouro.')}`, 'good'); }
  }
  const war = () => (S().col.length < 2);

  // ---------- Los sucesos ----------
  // w: peso · max: veces por partida · mk(f): datos del suceso, o nada si ahora no puede pasar · d y t pueden usar esos datos (ev)
  const p0 = f => ({ p: home(f) }), city = f => { const l = owned(f).filter(p => isCity(p) && !p.conq && !p.siege); return l.length ? { p: any(l).id } : null; };
  const attack = foe => f => { const g = foe(f), r = g && war() && route(f, g); return r ? { p: r[1], q: r[0], g } : null; };
  const RAID = [
    { n: t('Encender las hogueras', 'Light the bonfires', 'Acender as fogueiras'), c: x => ({ madera: -evR(x, 80) }), t: t('Llegan un 40 % menos', '40% fewer arrive', 'Chegam 40% menos'), go: (f, p, x, ev) => raid(f, ev, 0.6, 60) },
    { n: t('Juntar a los aldeanos', 'Rally the villagers', 'Reunir os aldeões'), c: x => ({ grano: -evR(x, 90) }), t: t('+4 lanceros en la provincia', '+4 spearmen in the province', '+4 lanceiros na província'), room: true, go: (f, p, x, ev) => { join(f, p, { lan: 4 }); raid(f, ev, 1, 60); } },
    { n: t('Esperarlos', 'Wait for them', 'Esperar por eles'), t: t('Si los rechazas, el botín es doble', 'If you beat them, the loot is doubled', 'Se você os repelir, o saque é dobrado'), go: (f, p, x, ev) => raid(f, ev, 1, 120) }];
  const L = {
    grauls: { w: 5, pic: 'ret-gharrak', n: t('Columna en la frontera', 'Column at the Border', 'Coluna na fronteira'), d: ev => `${T('Los vigías vieron grauls. Van hacia ', 'The lookouts have seen grauls. They are heading for ', 'Os vigias viram grauls. Vão para ')}${P(ev.p).name}.`, mk: attack(f => f !== 'umbral' && state.factions.umbral.alive && 'umbral'), o: RAID },
    asalto: { w: 4, pic: ev => face(ev.g), n: t('Asalto', 'Raid', 'Assalto'), d: ev => `${nm(ev.g)} ${T('junta una tropa para atacar ', 'is gathering a force to attack ', 'reúne uma tropa para atacar ')}${P(ev.p).name}.`, mk: attack(f => any(FIDS.filter(g => g !== f && g !== 'umbral' && F[g] && state.factions[g] && state.factions[g].alive && !(C().still || []).includes(g) && rel(f, g).st === 'guerra' && borders(f, g)))), o: RAID },
    papeles: { w: 5, max: 4, pic: 'ret-ladron', n: t('Papeles a la venta', 'Papers for Sale', 'Papéis à venda'), d: ev => `${T('Un mercader trae papeles de ', 'A merchant brings papers from ', 'Um mercador traz papéis de ')}${P(campId(ev.k2)).name}${T('. Dice que hablan del rey.', '. He says they speak of the king.', '. Diz que falam do rei.')}`,
      mk: f => { const l = CAMP.clues().filter(k => !C().cl[k] && (CAMP.truth()[k] || {}).how !== 1 && P(campId(k)).owner !== f); return l.length ? { p: home(f), k2: any(l) } : null; }, o: [
        { n: t('Pagar lo que pide', 'Pay his price', 'Pagar o que ele pede'), c: x => ({ oro: -evR(x, 240) }), t: t('Consigues la pista', 'You get the clue', 'Você consegue a pista'), go: (f, p, x, ev) => { C().cl[ev.k2] = 1; K.clueScene(ev.k2, 1); } },
        { n: t('Regatear', 'Haggle', 'Pechinchar'), c: x => ({ oro: -evR(x, 100) }), t: t('Mitad y mitad: la pista o papeles falsos', 'Fifty-fifty: the clue or forged papers', 'Meio a meio: a pista ou papéis falsos'), go: (f, p, x, ev) => { if (Math.random() < 0.5) { C().cl[ev.k2] = 1; K.clueScene(ev.k2, 1); } else say(f, T('Los papeles eran falsos.', 'The papers were forged.', 'Os papéis eram falsos.'), 'bad'); } },
        { n: t('Dejarlo ir', 'Let him go', 'Deixá-lo ir'), go: () => { } }] },
    mensajero: { w: 7, max: 4, pic: 'ret-vigia', n: t('El mensajero no responde', 'No Word from the Messenger', 'O mensageiro não responde'), d: ev => `${T('El jinete que lleva la carta del rey se perdió. Destino: ', 'The rider carrying the king\'s letter is lost. Destination: ', 'O cavaleiro que leva a carta do rei se perdeu. Destino: ')}${nm(ev.g)}.`,
      mk: f => { const s = seatsLeft().find(s => (C().long.s[s.f] || {}).t > state.time + 8); return s ? { p: home(f), g: s.f } : null; }, o: [
        { n: t('Mandar una escolta', 'Send an escort', 'Mandar uma escolta'), c: x => ({ oro: -evR(x, 80) }), t: t('Llega 10 horas antes', 'Arrives 10 hours sooner', 'Chega 10 horas antes'), go: (f, p, x, ev) => late(ev.g, -10) },
        { n: t('Mandar una copia', 'Send a copy', 'Mandar uma cópia'), c: x => ({ oro: -evR(x, 30) }), t: t('Llega a tiempo', 'Arrives on time', 'Chega a tempo'), go: () => { } },
        { n: t('Confiar en el jinete', 'Trust the rider', 'Confiar no cavaleiro'), t: t('Llega 12 horas después', 'Arrives 12 hours late', 'Chega 12 horas depois'), go: (f, p, x, ev) => late(ev.g, 12) }] },
    pedido: { w: 6, pic: ev => face(ev.g), n: t('Un pueblo pide ayuda', 'A People Asks for Help', 'Um povo pede ajuda'), d: ev => `${nm(ev.g)} ${T('perdió su cosecha y manda a preguntar si puedes ayudar.', 'has lost its harvest and sends word to ask if you can help.', 'perdeu a colheita e manda perguntar se você pode ajudar.')}`,
      mk: f => { const l = seatsLeft().filter(s => s.f !== f && realms(f).includes(s.f) && rel(f, s.f).st !== 'guerra'); return l.length ? { p: home(f), g: any(l).f } : null; }, o: [
        { n: t('Mandar lo que piden', 'Send what they ask', 'Mandar o que pedem'), c: x => ({ grano: -evR(x, 180) }), t: t('+25 de opinión', '+25 opinion', '+25 de opinião'), go: (f, p, x, ev) => op(f, ev.g, 25) },
        { n: t('Mandar la mitad', 'Send half', 'Mandar a metade'), c: x => ({ grano: -evR(x, 90) }), t: t('+10 de opinión', '+10 opinion', '+10 de opinião'), go: (f, p, x, ev) => op(f, ev.g, 10) },
        { n: t('Decir que no', 'Say no', 'Dizer que não'), t: t('−8 de opinión', '−8 opinion', '−8 de opinião'), go: (f, p, x, ev) => op(f, ev.g, -8) }] },
    vecinos: { w: 4, pic: ev => face(ev.g), n: t('Guerra entre vecinos', 'War Next Door', 'Guerra entre vizinhos'), d: ev => `${nm(ev.g)} ${T('está en guerra con ', 'is at war with ', 'está em guerra com ')}${nm(ev.h)} ${T('y te pide que elijas un lado.', 'and asks you to choose a side.', 'e pede que você escolha um lado.')}`,
      mk: f => { const l = []; for (const g of near(f, realms(f, 'paz'))) for (const h of realms(f, 'paz')) if (h !== g && rel(g, h).st === 'guerra' && !pnaOn(f, h)) l.push([g, h]); if (!l.length) return null; const [g, h] = any(l); return { p: home(f), g, h }; }, o: [
        { n: t('Mandarle oro', 'Send gold', 'Mandar ouro'), c: x => ({ oro: -evR(x, 140) }), t: ev => `+20 ${T('de opinión con ', 'opinion with ', 'de opinião com ')}${nm(ev.g)}`, go: (f, p, x, ev) => op(f, ev.g, 20) },
        { n: t('Entrar en la guerra', 'Join the war', 'Entrar na guerra'), t: ev => `${T('Alianza con ', 'Alliance with ', 'Aliança com ')}${nm(ev.g)}, ${T('guerra con ', 'war with ', 'guerra com ')}${nm(ev.h)}`, ok: (f, ev) => rel(f, ev.g).st === 'paz' && rel(f, ev.h).st === 'paz', go: (f, p, x, ev) => { declareWar(f, ev.h); makeAlliance(f, ev.g); } },
        { n: t('Quedarse afuera', 'Stay out of it', 'Ficar de fora'), t: ev => `−5 ${T('de opinión con ', 'opinion with ', 'de opinião com ')}${nm(ev.g)}`, go: (f, p, x, ev) => op(f, ev.g, -5) }] },
    ultimatum: { w: 3, max: 4, pic: ev => face(ev.g), n: t('Ultimátum', 'Ultimatum', 'Ultimato'), d: ev => `${nm(ev.g)} ${T('exige un pago por la paz en la frontera.', 'demands payment for peace on the border.', 'exige um pagamento pela paz na fronteira.')}`,
      mk: f => { if (realms(f, 'guerra').length > 1 || state.time - C().long.t0 < 96) return null; const l = near(f, realms(f, 'paz')).filter(g => rel(f, g).op < 15 && !pnaOn(f, g)); return l.length ? { p: home(f), g: any(l) } : null; }, need: 1, o: [
        { n: t('Pagar', 'Pay', 'Pagar'), c: x => ({ oro: -evR(x, 160) }), t: t('+12 de opinión', '+12 opinion', '+12 de opinião'), go: (f, p, x, ev) => op(f, ev.g, 12) },
        { n: t('Ofrecer un pacto', 'Offer a pact', 'Oferecer um pacto'), c: x => ({ grano: -evR(x, 140), hierro: -evR(x, 60) }), t: t('Nadie ataca por 10 días', 'No attacks for 10 days', 'Ninguém ataca por 10 dias'), go: (f, p, x, ev) => { rel(f, ev.g).pna = state.time + 240; } },
        { n: t('Rechazarlo', 'Refuse', 'Recusar'), t: t('Mitad y mitad: no pasa nada o te declara la guerra', 'Fifty-fifty: nothing happens or they declare war', 'Meio a meio: nada acontece ou declara guerra'), go: (f, p, x, ev) => { if (Math.random() < 0.5 && rel(f, ev.g).st === 'paz') declareWar(ev.g, f); else op(f, ev.g, -5); } }] },
    boda: { w: 4, max: 3, pic: ev => face(ev.g), n: t('Una boda conveniente', 'A Convenient Wedding', 'Um casamento conveniente'), d: ev => `${nm(ev.g)} ${T('ofrece unir las dos casas.', 'offers to join the two houses.', 'oferece unir as duas casas.')}`,
      mk: f => { const l = realms(f, 'paz').filter(g => rel(f, g).op >= 10); return l.length ? { p: home(f), g: any(l) } : null; }, o: [
        { n: t('Aceptar y pagar la fiesta', 'Accept and pay for the feast', 'Aceitar e pagar a festa'), c: x => ({ oro: -evR(x, 220) }), t: t('Alianza', 'Alliance', 'Aliança'), ok: (f, ev) => rel(f, ev.g).st === 'paz', go: (f, p, x, ev) => makeAlliance(f, ev.g) },
        { n: t('Mandar un regalo', 'Send a gift', 'Mandar um presente'), c: x => ({ oro: -evR(x, 60) }), t: t('+10 de opinión', '+10 opinion', '+10 de opinião'), go: (f, p, x, ev) => op(f, ev.g, 10) },
        { n: t('Decir que no', 'Say no', 'Dizer que não'), t: t('−6 de opinión', '−6 opinion', '−6 de opinião'), go: (f, p, x, ev) => op(f, ev.g, -6) }] },
    tregua: { w: 6, pic: ev => face(ev.g), n: t('Un enviado cruza las líneas', 'An Envoy Crosses the Lines', 'Um enviado cruza as linhas'), d: ev => `${nm(ev.g)} ${T('quiere terminar la guerra.', 'wants to end the war.', 'quer terminar a guerra.')}`,
      mk: f => { const l = realms(f, 'guerra').filter(g => state.time - rel(f, g).since > 72); return l.length ? { p: home(f), g: any(l) } : null; }, o: [
        { n: t('Firmar la paz', 'Sign the peace', 'Assinar a paz'), t: t('Termina la guerra', 'The war ends', 'A guerra termina'), ok: (f, ev) => rel(f, ev.g).st === 'guerra', go: (f, p, x, ev) => makePeace(f, ev.g) },
        { n: t('Pedir una indemnización', 'Demand reparations', 'Pedir uma indenização'), t: t('Mitad y mitad: paz con oro, o sigue la guerra', 'Fifty-fifty: peace with gold, or the war goes on', 'Meio a meio: paz com ouro, ou a guerra continua'), ok: (f, ev) => rel(f, ev.g).st === 'guerra', go: (f, p, x, ev) => { if (Math.random() < 0.5) { const o = r10(180 * x); makePeace(f, ev.g); K.addRes({ oro: o }); say(f, `${nm(ev.g)} ${T('pagó ', 'paid ', 'pagou ')}${o} ${T('de oro.', 'gold.', 'de ouro.')}`, 'good'); } else say(f, `${nm(ev.g)} ${T('no aceptó. La guerra sigue.', 'refused. The war goes on.', 'não aceitou. A guerra continua.')}`, 'bad'); } },
        { n: t('Seguir peleando', 'Keep fighting', 'Continuar lutando'), go: () => { } }] },
    espia: { w: 4, pic: 'ret-edda', n: t('Un espía en la corte', 'A Spy at Court', 'Um espião na corte'), d: ev => `${T('Atraparon a un espía de ', 'A spy was caught, sent by ', 'Pegaram um espião de ')}${nm(ev.g)}.`,
      mk: f => { const l = realms(f).filter(g => rel(f, g).st !== 'alianza'); return l.length ? { p: home(f), g: any(l) } : null; }, o: [
        { n: t('Ponerlo a tu servicio', 'Turn him', 'Pô-lo a seu serviço'), c: x => ({ oro: -evR(x, 90) }), t: t('Ves las tropas y reservas de su reino por 5 días', 'See their realm\'s troops and stores for 5 days', 'Vê as tropas e reservas do reino dele por 5 dias'), go: (f, p, x, ev) => { const s = spyOf(f); (s.rep || (s.rep = {}))[ev.g] = state.time + 120; } },
        { n: t('Pedir rescate', 'Demand a ransom', 'Pedir resgate'), c: x => ({ oro: evR(x, 110) }), t: t('−12 de opinión', '−12 opinion', '−12 de opinião'), go: (f, p, x, ev) => op(f, ev.g, -12) },
        { n: t('Devolverlo', 'Send him back', 'Devolvê-lo'), t: t('+8 de opinión', '+8 opinion', '+8 de opinião'), go: (f, p, x, ev) => op(f, ev.g, 8) }] },
    galeria: { w: 3, max: 3, city: true, pic: 'ret-bix', n: t('Una galería vieja', 'An Old Gallery', 'Uma galeria velha'), d: t('Al cavar un pozo encontraron túneles de los gnomos, tapados hace doscientos años.', 'While digging a well they found gnome tunnels, sealed two hundred years ago.', 'Ao cavar um poço encontraram túneis dos gnomos, fechados há duzentos anos.'), mk: city, o: [
        { n: t('Explorarla', 'Explore it', 'Explorá-la'), c: x => ({ madera: -evR(x, 90), hierro: evR(x, 150), piedra: evR(x, 150) }), go: () => { } },
        { n: t('Vender lo que haya', 'Sell what is there', 'Vender o que houver'), c: x => ({ oro: evR(x, 110) }), go: () => { } },
        { n: t('Taparla otra vez', 'Seal it again', 'Fechá-la de novo'), t: t('+8 de opinión con los gnomos', '+8 opinion with the gnomes', '+8 de opinião com os gnomos'), go: f => { if (realms(f).includes('gnomo')) op(f, 'gnomo', 8); } }] },
    golpes: { w: 3, max: 3, pic: 'esc-puerta', n: t('Tres golpes en la noche', 'Three Knocks in the Night', 'Três batidas na noite'), d: t('Toda la ciudad los oyó: tres golpes, una pausa y otros tres. Nadie sabe de dónde vienen.', 'The whole city heard them: three knocks, a pause, and three more. No one knows where they come from.', 'A cidade inteira ouviu: três batidas, uma pausa e mais três. Ninguém sabe de onde vêm.'), mk: p0, o: [
        { n: t('Contestar con las campanas', 'Answer with the bells', 'Responder com os sinos'), t: t('−25 de descontento en tus ciudades', '−25 unrest in your cities', '−25 de descontentamento nas suas cidades'), go: f => { for (const q of owned(f)) unrAdd(q, -25); } },
        { n: t('Doblar la guardia', 'Double the guard', 'Dobrar a guarda'), c: x => ({ grano: -evR(x, 80) }), t: t('+3 lanceros en la capital', '+3 spearmen in the capital', '+3 lanceiros na capital'), room: true, go: (f, p) => join(f, p, { lan: 3 }) },
        { n: t('No decir nada', 'Say nothing', 'Não dizer nada'), t: t('−3 % de población en la capital', '−3% population in the capital', '−3% de população na capital'), go: (f, p) => { p.pop *= 0.97; } }] },
    aliados: { w: 5, pic: ev => face(ev.g), n: t('Llegan los de la silla', 'Those of the Chair Arrive', 'Chegam os da cadeira'), d: ev => `${nm(ev.g)} ${T('manda gente. Quieren saber dónde los necesitas.', 'has sent people. They want to know where you need them.', 'manda gente. Querem saber onde você precisa deles.')}`,
      mk: f => { const l = realms(f, 'alianza').filter(g => C().long && (C().long.s[g] || {}).ok); return l.length ? { p: home(f), g: any(l) } : null; }, o: [
        { n: t('En el ejército', 'In the army', 'No exército'), t: t('+4 lanceros y +2 arqueros', '+4 spearmen and +2 archers', '+4 lanceiros e +2 arqueiros'), room: true, go: (f, p) => join(f, p, { lan: 4, arq: 2 }) },
        { n: t('En los campos', 'In the fields', 'Nos campos'), c: x => ({ grano: evR(x, 160), madera: evR(x, 80) }), go: () => { } },
        { n: t('Cuidando su tierra', 'Guarding their own land', 'Cuidando da terra deles'), t: ev => `+6 ${T('de opinión con ', 'opinion with ', 'de opinião com ')}${nm(ev.g)}`, go: (f, p, x, ev) => op(f, ev.g, 6) }] },
    bandidos: { w: 4, pic: 'ret-ladron', n: t('Bandidos en los caminos', 'Bandits on the Roads', 'Bandidos nas estradas'), d: t('Asaltan a los carros de noche y nadie quiere viajar sin guardia.', 'They rob the wagons at night and no one will travel without a guard.', 'Assaltam as carroças à noite e ninguém quer viajar sem guarda.'), mk: p0, o: [
        { n: t('Mandar a tu mayor ejército', 'Send your largest army', 'Mandar o seu maior exército'), arm: true, c: x => ({ oro: evR(x, 120) }), t: t('Pierde un 5 % de sus tropas', 'It loses 5% of its troops', 'Perde 5% das tropas'), go: f => evLoss(f, 0.05) },
        { n: t('Pagar guardias', 'Pay for guards', 'Pagar guardas'), c: x => ({ oro: -evR(x, 70) }), go: () => { } },
        { n: t('Aguantar las pérdidas', 'Bear the losses', 'Aguentar as perdas'), t: t('Pierdes un 12 % del grano y la madera', 'You lose 12% of your grain and wood', 'Você perde 12% do grão e da madeira'), go: () => { const r = res(); r.grano *= 0.88; r.madera *= 0.88; } }] },
    puente: { w: 3, city: true, pic: 'esc-caminos', n: t('Se cayó el puente', 'The Bridge Is Down', 'A ponte caiu'), d: t('La crecida se llevó el puente y los carros esperan del otro lado.', 'The flood took the bridge and the wagons are waiting on the far side.', 'A cheia levou a ponte e as carroças esperam do outro lado.'), mk: city, o: [
        { n: t('Levantarlo de piedra', 'Rebuild it in stone', 'Erguê-la de pedra'), c: x => ({ piedra: -evR(x, 90) }), t: t('+5 de opinión con todos los reinos', '+5 opinion with every realm', '+5 de opinião com todos os reinos'), go: f => evOp(f, 5) },
        { n: t('Atar unas balsas', 'Lash some rafts together', 'Amarrar umas balsas'), c: x => ({ madera: -evR(x, 50) }), go: () => { } },
        { n: t('Esperar que baje el río', 'Wait for the river to fall', 'Esperar o rio baixar'), t: t('Todo tarda el doble por 2 días', 'Everything takes twice as long for 2 days', 'Tudo demora o dobro por 2 dias'), go: (f, p) => { p.slow = Math.max(p.slow || 0, state.time + 48); } }] },
    aldea: { w: 4, pic: 'esc-hogueras', n: t('Una aldea pide bandera', 'A Village Asks for a Banner', 'Uma aldeia pede bandeira'), d: ev => `${P(ev.q).name}${T(' no tiene dueño y tiene miedo. Quiere saber si la vas a cuidar.', ' has no lord and is afraid. It wants to know if you will look after it.', ' não tem dono e tem medo. Quer saber se você vai cuidar dela.')}`,
      mk: f => { const l = []; for (const p of owned(f)) for (const n of GEO.adj[p.id]) if (n < NL && P(n).owner === 'neutral' && !campShut(n) && !P(n).siege && P(n).terrain !== 'arrecife') l.push([p.id, n]); if (!l.length) return null; const [p, q] = any(l); return { p, q }; }, o: [
        { n: t('Darle tu bandera', 'Give it your banner', 'Dar a sua bandeira'), c: x => ({ grano: -evR(x, 110) }), t: t('La provincia es tuya', 'The province is yours', 'A província é sua'), ok: (f, ev) => P(ev.q).owner === 'neutral', go: (f, p, x, ev) => { state.armies = state.armies.filter(a => a.f !== 'neutral' || a.at !== ev.q); P(ev.q).owner = f; ROADV++; K.redraw(); } },
        { n: t('Cobrarle protección', 'Charge it for protection', 'Cobrar proteção'), c: x => ({ oro: evR(x, 60) }), t: t('−2 de opinión con todos los reinos', '−2 opinion with every realm', '−2 de opinião com todos os reinos'), go: f => evOp(f, -2) },
        { n: t('Dejarla sola', 'Leave it alone', 'Deixá-la sozinha'), go: () => { } }] },
    veteranos: { w: 4, max: 4, pic: 'esc-fogata', n: t('Soldados sin bandera', 'Soldiers without a Banner', 'Soldados sem bandeira'), d: t('Volvieron de una guerra que ya nadie recuerda. Buscan a quién servir.', 'They have come back from a war no one remembers. They are looking for someone to serve.', 'Voltaram de uma guerra que ninguém mais lembra. Procuram a quem servir.'), mk: p0, o: [
        { n: t('Contratarlos a todos', 'Hire them all', 'Contratar todos'), c: x => ({ oro: -evR(x, 110) }), t: t('+3 jinetes y +3 arqueros', '+3 riders and +3 archers', '+3 cavaleiros e +3 arqueiros'), room: true, go: (f, p) => join(f, p, { cab: 3, arq: 3 }) },
        { n: t('Que entrenen a los tuyos', 'Have them train your men', 'Que treinem os seus'), c: x => ({ grano: -evR(x, 70) }), t: t('Tu mayor ejército gana experiencia', 'Your largest army gains experience', 'O seu maior exército ganha experiência'), arm: true, go: f => { const a = evBest(f); if (a) a.xp = (a.xp || 0) + 12; } },
        { n: t('Darles pan y despedirlos', 'Give them bread and send them off', 'Dar pão e despedi-los'), go: () => { } }] },
    torneo: { w: 2, max: 3, city: true, n: t('Torneo en la plaza', 'Tournament in the Square', 'Torneio na praça'), d: t('La gente pide una fiesta. Hace mucho que no hay ninguna.', 'The people ask for a feast. There has not been one in a long time.', 'O povo pede uma festa. Faz muito tempo que não há nenhuma.'), mk: city, o: [
        { n: t('Pagarla', 'Pay for it', 'Pagá-la'), c: x => ({ oro: -evR(x, 120) }), t: t('+8 % de población y +5 de opinión con todos', '+8% population and +5 opinion with everyone', '+8% de população e +5 de opinião com todos'), go: (f, p) => { p.pop = Math.min(popCap(p), p.pop * 1.08); evOp(f, 5); } },
        { n: t('Cobrar la entrada', 'Charge for entry', 'Cobrar a entrada'), c: x => ({ oro: evR(x, 80) }), go: () => { } },
        { n: t('No es momento', 'Not the time', 'Não é a hora'), t: t('−2 % de población', '−2% population', '−2% de população'), go: (f, p) => { p.pop *= 0.98; } }] },
  };
  const late = (g, h) => { const o = (C().long || { s: {} }).s[g]; if (o && o.t) o.t = Math.max(state.time + 1, o.t + h); };
  for (const k in L) {
    const e = L[k]; EVENTS['c_' + k] = { camp: 1, ...e, d: e.d, pic: ev => { const q = typeof e.pic === 'function' ? e.pic(ev) : e.pic; return q ? K.art(q, 'evpic') : ''; } };
  }
  CAMP.have(['ret-gharrak', 'ret-vigia', 'ret-ladron', 'ret-edda', 'ret-bix', 'esc-puerta', 'esc-caminos', 'esc-hogueras', 'esc-fogata']);

  // Los de siempre (peste, cosecha…) también salen, con menos peso y sin repetir seguido
  const BASE_W = 1.5;
  function roll(f) {
    const s = S(), l = []; let sum = 0;
    for (const k in EVENTS) { const e = EVENTS[k]; if (s.ult.includes(k) || (f === 'umbral' && k === 'refugiados') || (e.max && (s.n[k] || 0) >= e.max) || (e.need && !C().long)) continue;
      const d = e.camp ? e.mk(f) : (e.arm && evArmies(f).length < 2) ? null : e.cap ? p0(f) : city(f); if (!d) continue; const w = e.camp ? e.w : BASE_W; sum += w; l.push([k, d, w]); }
    if (!l.length) return null; let r = Math.random() * sum; const [k, d] = l.find(x => (r -= x[2]) <= 0) || l[0];
    s.n[k] = (s.n[k] || 0) + 1; s.ult.push(k); if (s.ult.length > 6) s.ult.shift(); return { k, x: evScale(f) * 0.6, until: state.time + WIN, ...d };
  }
  // (cantidades al 60 %: pasan veinte veces más seguido que en Juego libre)
  // lo llama stepEvents en lugar del sorteo común, una vez por hora de juego
  function step(f, E) {
    const s = S(); if (s.next == null) s.next = state.time + GAP + Math.random() * RND;
    if (state.time < s.next || !owned(f).length) return;
    const ev = roll(f); s.next = ev ? null : state.time + 3; if (!ev) return; E[f] = ev; const e = EVENTS[ev.k]; SND.play('select'); addLog(`${evTx(e.n, ev)}: ${evTx(e.d, ev)}`, 'me', f);
  }
  CAMP.sucesos = { step, cols, roll, L };
})();
