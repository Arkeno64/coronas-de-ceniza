// Campaña de Valdmora: las campañas cortas por facción. Primera: Casa Aldric, «El cajón de sal» (Emiliano 2026-12-24).
// Qué hay acá: el motor que comparten todas (pantalla para elegir facción, diálogos, tarjeta de la misión, provincias con memoria,
// tablero de la verdad, fin, reintento y «seguir jugando») y la campaña de Aldric entera.
// Las demás campañas van en su propio archivo (trolls.js, hadas.js) y se suman con CAMP.add; DEF es el registro y D() la que se juega.
// El mapa está en mundo.js; en index.html solo hay ganchos (buscar CAMP y campShort). Todo el estado va en state.camp.
// Los textos van en los tres idiomas juntos: T(español, inglés, portugués).
(function () {
  'use strict';
  const T = (es, en, pt) => window.LANG === 'es' ? es : window.LANG === 'pt' ? pt : en;
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return null; } };
  const K_TRUTH = 'vm_verdad', K_DONE = 'vm_camp', K_CP = 'vm_camp_cp';
  const HAVE = new Set(['ret-maren', 'ret-osric', 'ret-senna', 'ret-edda', 'ret-bruno', 'ret-ayla', 'ret-roderic', 'ret-ladron', 'esc-caminos', 'esc-cercas', 'esc-tumba', 'esc-cartas', 'esc-fuego', 'esc-trono', 'esc-entregar', 'esc-guardar']); // dibujos propios ya hechos en campana/img
  const ALIAS = { 'pista-aldric': 'esc-tumba', 'esc-senna': 'esc-cercas' };
  const art = (k, cls, n = ALIAS[k] || k) => HAVE.has(n) ? `<img class="${cls}" src="campana/img/${n}.webp" alt="" draggable="false">` : '';
  const DEF = {}, D = () => { const c = state.camp; if (c.id === 'puerta' && (!DEF.puerta || DEF.puerta.ctx !== c.ctx)) { if (!DEF.puerta || JSON.stringify(DEF.puerta.ctx) !== JSON.stringify(c.ctx)) CAMP.larga.make(c.ctx); else DEF.puerta.ctx = c.ctx; } return DEF[c.id]; };
  const C = () => state.camp, S = () => state.camp.st;
  // la parte abierta, sin misión en curso. El capítulo final (door) también se juega en el mapa grande, pero con sus cuatro misiones
  const roam = c => c.open && !c.door;
  const pv = k => state.provs[campId(k)];
  const mine = p => p.owner === state.player;
  const cityN = k => pv(k).name;
  const num = (v, s) => v < 10 && s ? v.toFixed(1) : Math.round(v);

  P_EMB.osric = EMB.aldric; if (!PORTRAIT.osric) PORTRAIT.osric = PORTRAIT.aldric;

  // ---------- Papel de cada facción en su campaña corta ----------
  const ROLES = () => [
    { f: 'aldric', on: 1, t: T('El cajón de sal', 'The Salt Coffin', 'O caixão de sal'), who: T('Maren Aldric, hija del regente', 'Maren Aldric, the regent\'s daughter', 'Maren Aldric, filha do regente'), vs: T('su propio padre, Osric', 'her own father, Osric', 'seu próprio pai, Osric'),
      p: T('Tu familia cuida el trono vacío desde que murió el rey. Te toca abrir los caminos que cortó Varn, defender el Cercado Alto de los centauros y descubrir qué esconde el regente en su despacho.', 'Your family has guarded the empty throne since the king died. You must reopen the roads Varn has cut, defend Cercado Alto from the centaurs and find out what the regent hides in his study.', 'Sua família guarda o trono vazio desde que o rei morreu. Cabe a você reabrir as estradas que Varn cortou, defender Cercado Alto dos centauros e descobrir o que o regente esconde no gabinete.'),
      q: T('¿Se puede defender un trono cuando sabes cómo se consiguió?', 'Can you defend a throne once you know how it was won?', 'Dá para defender um trono quando você sabe como ele foi conseguido?') },
    { f: 'varn', on: 1, t: T('La tierra que humea', 'The Smoking Earth', 'A terra que fumega'), who: T('Roderic Varn, señor de las vegas', 'Roderic Varn, lord of the lowlands', 'Roderic Varn, senhor das várzeas'), vs: T('Casa Aldric, y después su propia gente', 'House Aldric, and then his own people', 'a Casa Aldric e, depois, a própria gente'),
      p: T('Eres el vasallo que se cansa de pagar. Rompes con Aldric justo cuando los campos que tu familia ganó secando una ciénaga empiezan a quemarse desde abajo.', 'You are the vassal who grows tired of paying. You break with Aldric just as the fields your family won by draining a swamp start burning from below.', 'Você é o vassalo que se cansa de pagar. Rompe com Aldric justo quando os campos que sua família ganhou secando um pântano começam a queimar por baixo.'),
      q: T('¿Cuánto vale una corona si para ganarla hay que pedir perdón?', 'What is a crown worth if you must ask forgiveness to win it?', 'Quanto vale uma coroa se, para ganhá-la, é preciso pedir perdão?') },
    { f: 'thalyr', on: 1, t: T('El veneno que no fue', 'The Poison That Never Was', 'O veneno que não houve'), who: T('Thalion Arco Silente, capitán de los arqueros', 'Thalion Silentbow, captain of the archers', 'Thalion Arco Silente, capitão dos arqueiros'), vs: T('el silencio de sus mayores', 'the silence of his elders', 'o silêncio dos mais velhos'),
      p: T('Tu pueblo jura que al rey lo envenenaron. Eres quien sale a buscar al culpable, y el rastro vuelve a casa.', 'Your people swear the king was poisoned. You set out to find the culprit, and the trail leads back home.', 'Seu povo jura que o rei foi envenenado. É você quem sai em busca do culpado, e o rastro volta para casa.'),
      q: T('¿A quién protege una mentira vieja?', 'Who does an old lie protect?', 'Quem uma velha mentira protege?') },
    { f: 'eldwen', on: 1, t: T('El río gris', 'The Grey River', 'O rio cinzento'), who: T('Caelith del Sauce, guardián de los ríos', 'Caelith of the Willow, keeper of the rivers', 'Caelith do Salgueiro, guardião dos rios'), vs: T('una hueste que llegó por donde nadie miraba', 'a host that came from where no one was looking', 'uma hoste que chegou por onde ninguém olhava'),
      p: T('Tus ríos bajan con ceniza. Eres el primero en encontrar a Umbral de este lado del mar, y el único que nota que no ataca.', 'Your rivers run with ash. You are the first to find Umbral on this side of the sea, and the only one to notice it does not attack.', 'Seus rios descem com cinza. Você é o primeiro a encontrar Umbral deste lado do mar, e o único que percebe que ela não ataca.'),
      q: T('¿Qué haces con un enemigo que no te ataca?', 'What do you do with an enemy that does not attack you?', 'O que fazer com um inimigo que não ataca?') },
    { f: 'khardun', on: 1, t: T('La muralla prestada', 'The Borrowed Wall', 'A muralha emprestada'), who: T('Durgan Puño de Roca, gran jefe', 'Durgan Rockfist, high chieftain', 'Durgan Punho de Rocha, grande chefe'), vs: T('los gigantes de Hrimgard', 'the giants of Hrimgard', 'os gigantes de Hrimgard'),
      p: T('Defiendes la muralla que nunca cayó. Los gigantes vienen a reclamar cuatro de sus piedras, y tienen los papeles.', 'You defend the wall that never fell. The giants come to claim four of its stones, and they have the papers.', 'Você defende a muralha que nunca caiu. Os gigantes vêm cobrar quatro de suas pedras, e têm os documentos.'),
      q: T('¿Qué eres cuando te sacan la muralla?', 'What are you when your wall is taken away?', 'O que você é quando lhe tiram a muralha?') },
    { f: 'durnhal', on: 1, t: T('Golpes bajo la forja', 'Knocking Beneath the Forge', 'Batidas sob a forja'), who: T('Thrain Yunque Viejo, maestro de la primera forja', 'Thrain Oldanvil, master of the first forge', 'Thrain Bigorna Velha, mestre da primeira forja'), vs: T('lo que golpea abajo', 'whatever knocks below', 'o que bate lá embaixo'),
      p: T('Cuidas la primera línea frente a la ceniza. Algo golpea bajo tu forja todas las noches, siempre con el mismo ritmo.', 'You hold the first line against the ash. Something knocks beneath your forge every night, always to the same rhythm.', 'Você guarda a primeira linha contra a cinza. Algo bate sob a sua forja todas as noites, sempre no mesmo ritmo.'),
      q: T('¿Le abrirías la puerta a quien te mintió doscientos años?', 'Would you open the door to someone who lied to you for two hundred years?', 'Você abriria a porta para quem mentiu a você por duzentos anos?') },
    { f: 'myrr', on: 1, t: T('Se vende una llave', 'A Key for Sale', 'Vende-se uma chave'), who: T('Valeria, dogaresa de Puerto Salén', 'Valeria, dogaressa of Puerto Salén', 'Valeria, dogaresa de Puerto Salén'), vs: T('sus propios clientes', 'her own customers', 'os próprios clientes'),
      p: T('Todos los reinos buscan la llave del Cerrojo. Eres quien la pone en venta, aunque todavía no la tenga.', 'Every realm is looking for the key to the Lock. You are the one who puts it up for sale, though you do not have it yet.', 'Todos os reinos procuram a chave do Ferrolho. É você quem a põe à venda, mesmo sem tê-la ainda.'),
      q: T('¿Hay algo que no se venda?', 'Is there anything that is not for sale?', 'Existe algo que não se venda?') },
    { f: 'saltmar', on: 1, t: T('La niña de la isla', 'The Girl on the Island', 'A menina da ilha'), who: T('Nerea Vela Negra, capitana', 'Nerea Blacksail, captain', 'Nerea Vela Negra, capitã'), vs: T('todas las flotas del mar', 'every fleet at sea', 'todas as frotas do mar'),
      p: T('Tu gente no quiere reyes. Escondes en una isla sin nombre a alguien que todas las coronas darían cualquier cosa por encontrar.', 'Your people want no kings. On a nameless island you hide someone every crown would give anything to find.', 'Sua gente não quer reis. Você esconde numa ilha sem nome alguém que todas as coroas dariam tudo para encontrar.'),
      q: T('¿Qué hacen los que no quieren rey con la hija de uno?', 'What do those who want no king do with a king\'s daughter?', 'O que fazem os que não querem rei com a filha de um?') },
    { f: 'umbral', on: 1, t: T('Los que vuelven', 'Those Who Return', 'Os que voltam'), who: T('Vrask Sin Rostro, graul que empieza a acordarse', 'Faceless Vrask, a graul who begins to remember', 'Vrask Sem Rosto, graul que começa a se lembrar'), vs: T('Gharrak el Hambriento', 'Gharrak the Hungry', 'Gharrak, o Faminto'),
      p: T('Eres un soldado de la ceniza que un día recuerda una palabra. Marchas hacia el oeste con la Hueste, y quieres saber por qué.', 'You are a soldier of the ash who one day remembers a word. You march west with the Host, and you want to know why.', 'Você é um soldado da cinza que um dia se lembra de uma palavra. Marcha para o oeste com a Hoste e quer saber por quê.'),
      q: T('¿Y si el monstruo no sabe que lo es?', 'What if the monster does not know it is one?', 'E se o monstro não souber que é um?') },
    { f: 'troll', pb: 1, on: 1, t: T('Lo que el agua recuerda', 'What the Water Remembers', 'O que a água lembra'), who: T('Murga Musgo Viejo', 'Murga Oldmoss', 'Murga Musgo Velho'), vs: T('Casa Varn', 'House Varn', 'a Casa Varn'),
      p: T('Varn secó tu ciénaga y sembró trigo sobre tus muertos. Queda un solo dique entre tu pueblo y su tierra.', 'Varn drained your swamp and sowed wheat over your dead. A single dam stands between your people and their land.', 'Varn secou o seu pântano e plantou trigo sobre os seus mortos. Resta um único dique entre o seu povo e a terra dele.'),
      q: T('¿Cuánta agua hace falta para lavar cien años?', 'How much water does it take to wash away a hundred years?', 'Quanta água é preciso para lavar cem anos?') },
    { f: 'gnomo', pb: 1, on: 1, t: T('El engranaje en blanco', 'The Blank Gear', 'A engrenagem em branco'), who: T('Pipa Llave Fina, gran maestra del gremio', 'Pipa Finekey, grand master of the guild', 'Pipa Chave Fina, grã-mestra do grêmio'), vs: T('su propio secreto', 'her own secret', 'o próprio segredo'),
      p: T('Tu gremio construyó el Cerrojo. Está fallando, y eres la única que sabe por qué.', 'Your guild built the Lock. It is failing, and you are the only one who knows why.', 'Seu grêmio construiu o Ferrolho. Ele está falhando, e só você sabe por quê.'),
      q: T('¿Se puede reparar algo sin decir que estaba roto?', 'Can you mend something without admitting it was broken?', 'Dá para consertar algo sem dizer que estava quebrado?') },
    { f: 'hada', pb: 1, on: 1, t: T('Dos secretos', 'Two Secrets', 'Dois segredos'), who: T('Selene, reina de Brumalia', 'Selene, queen of Brumalia', 'Selene, rainha de Brumalia'), vs: T('la última vez que habló', 'the last time she spoke', 'a última vez que falou'),
      p: T('Las hadas lo ven todo y no dicen nada. La única vez que contaste un secreto, un rey no volvió.', 'The fairies see everything and say nothing. The one time you told a secret, a king did not come back.', 'As fadas veem tudo e não dizem nada. Na única vez em que você contou um segredo, um rei não voltou.'),
      q: T('¿A quién le cuentas algo que ya mató a un rey?', 'Whom do you tell a thing that has already killed a king?', 'A quem contar algo que já matou um rei?') },
    { f: 'centauro', pb: 1, on: 1, t: T('El mensaje que no llegó', 'The Undelivered Message', 'A mensagem que não chegou'), who: T('Ayla Crin Roja, gran kana de Kethar', 'Ayla Redmane, great khana of Kethar', 'Ayla Crina Vermelha, grande cã de Kethar'), vs: T('Casa Aldric', 'House Aldric', 'a Casa Aldric'),
      p: T('Aldric cercó tu estepa y tu hija no volvió de su última cabalgata. Le toca a tu pueblo derribar las cercas y dar cuenta de un mensaje que nunca entregó.', 'Aldric fenced your steppe and your daughter never came back from her last ride. Your people must tear down the fences and answer for a message they never delivered.', 'Aldric cercou a sua estepe e a sua filha não voltou da última cavalgada. Cabe ao seu povo derrubar as cercas e responder por uma mensagem que nunca entregou.'),
      q: T('¿Qué vale la palabra de un mensajero que se calló?', 'What is the word of a messenger who kept silent worth?', 'Quanto vale a palavra de um mensageiro que se calou?') },
    { f: 'triton', pb: 1, on: 1, t: T('El préstamo', 'The Loan', 'O empréstimo'), who: T('Thalass Voz del Abismo', 'Thalass, Voice of the Deep', 'Thalass, Voz do Abismo'), vs: T('la Liga de Myrr y, al final, el Trono', 'the League of Myrr and, in the end, the Throne', 'a Liga de Myrr e, no fim, o Trono'),
      p: T('Myrr vació tus perlas y nunca las devolvió. Subes a la superficie a cobrar.', 'Myrr emptied your pearl beds and never gave them back. You rise to the surface to collect.', 'Myrr levou as suas pérolas e nunca as devolveu. Você sobe à superfície para cobrar.'),
      q: T('¿Se puede cobrar una deuda sin hundir al deudor?', 'Can you collect a debt without sinking the debtor?', 'Dá para cobrar uma dívida sem afundar o devedor?') },
    { f: 'gigante', pb: 1, on: 1, t: T('El culpable', 'The Culprit', 'O culpado'), who: T('Thrym del Glaciar, jarl de Hrimgard', 'Thrym of the Glacier, jarl of Hrimgard', 'Thrym da Geleira, jarl de Hrimgard'), vs: T('Khar-Dun y el deshielo', 'Khar-Dun and the thaw', 'Khar-Dun e o degelo'),
      p: T('El hielo que encerró a la ceniza se derrite. Bajas de la montaña a buscar quién tiene la culpa.', 'The ice that locked away the ash is melting. You come down from the mountain to find who is to blame.', 'O gelo que prendeu a cinza está derretendo. Você desce da montanha para achar quem tem culpa.'),
      q: T('¿Qué haces cuando encuentras al culpable y no alcanza?', 'What do you do when you find the culprit and it is not enough?', 'O que fazer quando você encontra o culpado e isso não basta?') },
  ];

  // ---------- Provincias con memoria ----------
  const QS = () => [
    { id: 'vendio', t: T('¿Quién vendió al rey?', 'Who sold the king?', 'Quem vendeu o rei?') },
    { id: 'donde', t: T('¿Dónde está?', 'Where is he?', 'Onde ele está?') },
    { id: 'hereda', t: T('¿Quién hereda?', 'Who inherits?', 'Quem herda?') },
    { id: 'puerta', t: T('¿Qué hay detrás de la puerta?', 'What lies behind the door?', 'O que há atrás da porta?') },
  ];
  // see: lo que se ve; proof: lo que prueba (falta si la ciudad se saqueó); aldric: lo que solo Aldric reconoce
  const CLUES = () => ({
    abedul: { q: 'vendio', see: T('En el archivo de Abedul Blanco está el acta que dice que el rey Aldemar murió de fiebre. La fecha es de dos días antes de su muerte.', 'The archive of Abedul Blanco holds the record saying King Aldemar died of a fever. It is dated two days before his death.', 'No arquivo de Abedul Blanco está o registro que diz que o rei Aldemar morreu de febre. A data é de dois dias antes da morte.'), proof: T('Alguien escribió la muerte del rey antes de que ocurriera.', 'Someone wrote down the king\'s death before it happened.', 'Alguém escreveu a morte do rei antes que ela acontecesse.') },
    myrr: { q: 'vendio', see: T('Entre los libros de cuentas de Puerto Salén aparece un recibo: «Una ruta, hasta el Hito. Pagado».', 'Among the ledgers of Puerto Salén there is a receipt: "One route, as far as the Hito. Paid."', 'Entre os livros de contas de Puerto Salén aparece um recibo: «Uma rota, até o Hito. Pago».'), proof: T('Alguien compró el camino que iba a seguir el rey en su último viaje.', 'Someone bought the road the king would take on his last journey.', 'Alguém comprou o caminho que o rei seguiria na última viagem.') },
    vegas: { q: 'vendio', see: T('En Vegas Altas hay siete granjas iguales. Se las regalaron a siete soldados, todas el mismo día.', 'In Vegas Altas there are seven identical farms. They were given to seven soldiers, all on the same day.', 'Em Vegas Altas há sete fazendas iguais. Foram dadas a sete soldados, todas no mesmo dia.'), proof: T('Los siete soldados eran la escolta del rey. Varn les pagó por volver sin él.', 'The seven soldiers were the king\'s escort. Varn paid them to come back without him.', 'Os sete soldados eram a escolta do rei. Varn pagou para que voltassem sem ele.') },
    aldric: { q: 'vendio', see: T('La tumba del rey en Valcorona estaba llena de sal. En el despacho del regente había seis cartas del rey, sin enviar.', 'The king\'s tomb in Valcorona was full of salt. In the regent\'s study there were six letters from the king, never sent.', 'O túmulo do rei em Valcorona estava cheio de sal. No gabinete do regente havia seis cartas do rei, nunca enviadas.'), proof: T('El regente Osric Aldric sabía que el rey no estaba en esa tumba, y calló.', 'Regent Osric Aldric knew the king was not in that tomb, and kept silent.', 'O regente Osric Aldric sabia que o rei não estava naquele túmulo, e se calou.') },
    hito: { q: 'donde', see: T('El vigía del Hito del Este anotó en su cuaderno, la noche en que murió el rey: «Pasaron ocho. Volvieron siete».', 'On the night the king died, the watchman of the Hito del Este wrote in his notebook: "Eight went through. Seven came back."', 'Na noite em que o rei morreu, o vigia do Hito del Este anotou no caderno: «Passaram oito. Voltaram sete».'), proof: T('El rey llegó vivo a la puerta del Cerrojo.', 'The king reached the door of the Lock alive.', 'O rei chegou vivo à porta do Ferrolho.'), aldric: T('Los siete llevaban el escudo de Varn. Pero el permiso para pasar está escrito con la letra de tu padre.', 'The seven wore the shield of Varn. But the pass that let them through is in your father\'s handwriting.', 'Os sete usavam o escudo de Varn. Mas o salvo-conduto está escrito com a letra do seu pai.') },
    ultima: { q: 'donde', see: T('En Última Luz, todas las noches, se oyen golpes detrás de la montaña: tres, una pausa, y otros tres.', 'In Última Luz, every night, knocking is heard behind the mountain: three knocks, a pause, and three more.', 'Em Última Luz, todas as noites, ouvem-se batidas atrás da montanha: três, uma pausa, e mais três.'), proof: T('Es una señal. Alguien pide que lo releven, del otro lado.', 'It is a signal. Someone on the other side is asking to be relieved.', 'É um sinal. Alguém pede para ser rendido, do outro lado.') },
    brasa: { q: 'donde', see: T('En una pared de Brasaviva hay una marca por cada noche. La última quedó sin terminar.', 'On a wall in Brasaviva there is one mark for every night. The last one was left unfinished.', 'Numa parede de Brasaviva há uma marca para cada noite. A última ficou sem terminar.'), proof: T('El rey esperó ahí a que vinieran por él. Un día dejó de contar.', 'The king waited there for someone to come for him. One day he stopped counting.', 'O rei esperou ali que viessem buscá-lo. Um dia parou de contar.') },
    sauce: { q: 'hereda', see: T('El farero de Puerto Sauce apagó el faro una noche porque se lo ordenaron. Pasó un barco sin luces, con una cuna a bordo.', 'The lighthouse keeper of Puerto Sauce put out the light one night because he was ordered to. A ship without lanterns went by, with a cradle on board.', 'O faroleiro de Puerto Sauce apagou o farol uma noite porque mandaram. Passou um barco sem luzes, com um berço a bordo.'), proof: T('El rey tuvo un hijo, y alguien lo sacó de Valdmora en secreto.', 'The king had a child, and someone took it out of Valdmora in secret.', 'O rei teve um filho, e alguém o tirou de Valdmora em segredo.') },
    isla: { q: 'hereda', see: T('En la isla sin nombre vive una nena de tres años. Le dicen Grano.', 'On the nameless island lives a three-year-old girl. They call her Grain.', 'Na ilha sem nome vive uma menina de três anos. Chamam-na de Grão.'), proof: T('Es la hija del rey Aldemar. La heredera está viva.', 'She is King Aldemar\'s daughter. The heir is alive.', 'É a filha do rei Aldemar. A herdeira está viva.') },
    gnomo: { q: 'puerta', see: T('En el gran reloj de Tinkelhorn cada engranaje lleva el nombre de quien lo hizo. Uno está en blanco.', 'In the great clock of Tinkelhorn every gear bears the name of its maker. One is blank.', 'No grande relógio de Tinkelhorn cada engrenagem leva o nome de quem a fez. Uma está em branco.'), proof: T('El Cerrojo solo se cierra desde adentro. Un gnomo se quedó del otro lado para cerrarlo, y el gremio borró su nombre.', 'The Lock can only be closed from the inside. A gnome stayed on the other side to close it, and the guild erased his name.', 'O Ferrolho só se fecha por dentro. Um gnomo ficou do outro lado para fechá-lo, e o grêmio apagou o nome dele.') },
    centauro: { q: 'puerta', see: T('En Kethar guardan un mensaje de hace dos siglos que ningún jinete entregó. Lo firma un tal Nim: «Díganles que todavía estoy aquí».', 'In Kethar they keep a two-hundred-year-old message no rider ever delivered. It is signed by someone called Nim: "Tell them I am still here."', 'Em Kethar guardam uma mensagem de dois séculos que nenhum cavaleiro entregou. Assina um tal Nim: «Digam a eles que ainda estou aqui».'), proof: T('El primero que se quedó detrás de la puerta fue un aprendiz de los gnomos.', 'The first to stay behind the door was a gnome apprentice.', 'O primeiro a ficar atrás da porta foi um aprendiz dos gnomos.') },
    osario: { q: 'puerta', see: T('En el Osario hay huesos de grauls apilados con cuidado. Cada uno tiene un nombre grabado.', 'In the Osario, graul bones are stacked with care. Each one has a name carved on it.', 'No Osario há ossos de grauls empilhados com cuidado. Cada um tem um nome gravado.'), proof: T('Los grauls no nacieron monstruos. Antes de la ceniza eran un pueblo que enterraba a sus muertos.', 'The grauls were not born monsters. Before the ash they were a people who buried their dead.', 'Os grauls não nasceram monstros. Antes da cinza, eram um povo que enterrava seus mortos.') },
  });
  const truth = () => ls(K_TRUTH) || {};
  function learn(id, how) { const t = truth(), o = t[id]; if (!o || how > o.how) t[id] = { how, f: state.player, t: Date.now() }; ls(K_TRUTH, t); }
  const clueN = () => Object.values(truth()).filter(c => c.how === 1).length;
  function clueScene(id, how, then) { // how: 1 completa, .5 saqueada, 0 arrasada
    const c = CLUES()[id], n = CAMPGEO.model().pts[campId(id)].name;
    if (!how) { learnNo(id); return scene({ img: 'pista-' + id, title: n, sub: T('Provincia con memoria', 'Province with a memory', 'Província com memória'), lines: [[null, T('Aquí había una pista sobre la muerte del rey. Ardió con la ciudad.', 'There was a clue about the king\'s death here. It burned with the city.', 'Aqui havia uma pista sobre a morte do rei. Queimou com a cidade.')], [null, T('En otra partida puedes conservarla si capturas la ciudad en vez de arrasarla.', 'In another game you can keep it by capturing the city instead of razing it.', 'Em outra partida você pode preservá-la se capturar a cidade em vez de arrasá-la.')]] }, then); }
    learn(id, how);
    const l = [[null, c.see]], own = state.player === 'aldric' ? c.aldric : D().lee && D().lee()[id];
    if (how === 1) { l.push([null, c.proof]); if (own) l.push([D().me, own]); }
    else l.push([null, T('El resto de los papeles se perdió cuando cayó la ciudad. Ves lo que pasó, pero no quién lo hizo.', 'The rest of the papers were lost when the city fell. You can see what happened, but not who did it.', 'O resto dos papéis se perdeu quando a cidade caiu. Você vê o que aconteceu, mas não quem fez.')]);
    scene({ img: 'pista-' + id, title: n, sub: `${T('Pista', 'Clue', 'Pista')} · ${QS().find(q => q.id === c.q).t}`, lines: l, last: T('Guardar en el tablero', 'Add to the board', 'Guardar no quadro') }, then);
  }
  const learnNo = id => { (C().burnt = C().burnt || {})[id] = 1; };
  const SPIES = () => typeof spyCap === 'function'; // ¿el juego ya tiene espías? Si no, los textos no los nombran
  function boardHtml() {
    const t = truth(), CL = CLUES(), pts = CAMPGEO.model(), burnt = (typeof state !== 'undefined' && state && state.camp && state.camp.burnt) || {};
    return `<p class="cplede">${T(`Doce provincias guardan un recuerdo de la noche en que murió el rey. Captúralas${SPIES() ? ', o manda un espía,' : ''} para leerlo. Lo que descubras queda aquí para todas tus campañas.`, `Twelve provinces hold a memory of the night the king died. Capture them${SPIES() ? ', or send a spy,' : ''} to read it. What you find stays here for all your campaigns.`, `Doze províncias guardam uma lembrança da noite em que o rei morreu. Capture-as${SPIES() ? ', ou envie um espião,' : ''} para lê-la. O que você descobrir fica aqui para todas as suas campanhas.`)}</p>
    <p class="cpcount"><b>${clueN()}</b> ${T('de 12 pistas', 'of 12 clues', 'de 12 pistas')}</p>
    ${QS().map(q => `<section class="cpq"><h2>${esc(q.t)}</h2><div class="cpcl">${Object.keys(CL).filter(k => CL[k].q === q.id).map(k => { const o = t[k], c = CL[k], n = pts.pts[pts.byId[k]].name;
      return o ? `<article class="on${o.how < 1 ? ' half' : ''}">${art('pista-' + k, 'cpth')}<h3>${esc(n)}</h3><p>${esc(c.see)}</p>${o.how === 1 ? `<p class="pr">${esc(c.proof)}</p>` : `<p class="pr no">${T('Incompleta: parte de los papeles se perdió.', 'Incomplete: some of the papers were lost.', 'Incompleta: parte dos papéis se perdeu.')}</p>`}</article>`
        : `<article><h3>${esc(n)}</h3><p>${burnt[k] ? T('Se quemó en esta partida.', 'It burned in this game.', 'Queimou nesta partida.') : T('Sin descubrir.', 'Not found yet.', 'Por descobrir.')}</p></article>`; }).join('')}</div></section>`).join('')}`;
  }
  function board(back) {
    SND.play('click');
    if (playing && state.camp && !back) { box(`<div class="cpin cpboard"><h1>${T('El tablero de la verdad', 'The board of truth', 'O quadro da verdade')}</h1>${boardHtml()}<div class="btns"><button class="btn" data-cp="close">${T('Volver al juego', 'Back to the game', 'Voltar ao jogo')}</button></div></div>`, 'wide'); return; }
    subScreen(T('El tablero de la verdad', 'The board of truth', 'O quadro da verdade'), `<div class="cpboard">${boardHtml()}</div>`, 'wide', back);
  }

  // ---------- Diálogos ----------
  const CAST = () => ({
    maren: { n: 'Maren Aldric', r: T('Hija del regente', 'The regent\'s daughter', 'Filha do regente'), p: 'aldric', me: 1 },
    osric: { n: 'Osric Aldric', r: T('Regente de Valcorona, tu padre', 'Regent of Valcorona, your father', 'Regente de Valcorona, seu pai'), p: 'aldric' },
    senna: { n: 'Senna', r: T('Mensajera de Kethar', 'Messenger of Kethar', 'Mensageira de Kethar'), p: 'centauro' },
    ayla: { n: T('Ayla Crin Roja', 'Ayla Redmane', 'Ayla Crina Vermelha'), r: T('Gran kana de Kethar', 'Great khana of Kethar', 'Grande cã de Kethar'), p: 'centauro' },
    edda: { n: 'Edda', r: T('Maestra de espías', 'Spymaster', 'Mestra de espiões'), p: 'myrr' },
    bruno: { n: T('Capitán Harold', 'Captain Harold', 'Capitão Harold'), r: T('Jefe de tu guardia', 'Head of your guard', 'Chefe da sua guarda'), p: 'varn' },
    roderic: { n: 'Roderic Varn', r: T('Señor de Varnholt', 'Lord of Varnholt', 'Senhor de Varnholt'), p: 'varn' },
    ladron: { n: T('Ladrón de tumbas', 'Tomb robber', 'Ladrão de túmulos'), r: '', p: '' },
    ...(typeof state !== 'undefined' && state && state.camp ? { ...(CAMP.larga ? CAMP.larga.cast() : {}), ...(D().cast ? D().cast() : {}) } : {}),
  });
  // protagonista de una facción: { k: su retrato, n: nombre, r: quién es }
  function protag(f) { const d = DEF[f], k = d.me, w = d.cast ? d.cast()[k] : f === 'aldric' ? { n: 'Maren Aldric', r: T('Hija del regente', 'The regent\'s daughter', 'Filha do regente') } : null; return { k: (w && w.img) || k, n: w ? w.n : nameOf(f), r: w ? w.r : '' }; }
  let el = null, open = false, queue = [], cur = null;
  function host() { if (!el) { el = document.createElement('div'); el.id = 'campOv'; el.hidden = true; document.body.appendChild(el); el.addEventListener('click', onClick); } return el; }
  function box(html, cls) { host().className = cls || ''; el.innerHTML = html; el.hidden = false; el.scrollTop = 0; open = true; }
  function close() { if (el) { el.hidden = true; el.innerHTML = ''; } open = false; cur = null; needFrame = true; if (queue.length) { const f = queue.shift(); f(); } }
  // muestra una escena; si ya hay algo abierto, espera su turno
  function scene(s, then) { const go = () => { cur = { s, i: 0, then }; drawScene(); }; if (open) queue.push(go); else go(); }
  function drawScene() {
    const { s, i } = cur, L = s.lines[i], last = i === s.lines.length - 1, who = L[0] ? CAST()[L[0]] : null, img = art(L[2] || s.img, 'cpart');
    const pic = who ? art('ret-' + (who.img || L[0]), 'cppic') || (who.p && PORTRAIT[who.p] ? `<img class="cppic" src="${PORTRAIT[who.p]}" alt="" draggable="false">` : '') : '';
    box(`<div class="cpin cpscene${img ? ' has' : ''}${last && s.ch ? ' pick' : ''}">${img}${s.title && i === 0 || s.title && img ? `<header><small>${esc(s.sub || '')}</small><h1>${esc(s.title)}</h1></header>` : ''}
      <div class="cptalk${who ? (who.me ? ' me' : '') : ' nar'}">${pic}<div class="cptx">${who ? `<b>${esc(who.n)}</b>${who.r ? `<small>${esc(who.r)}</small>` : ''}` : L[3] ? `<b>${esc(L[3])}</b>` : ''}<p>${esc(L[1])}</p></div></div>
      ${last && s.ch ? `<div class="cpch">${s.ch.map((c, k) => `<button data-cp="ch" data-i="${k}"><b>${esc(c.t)}</b><small>${esc(c.d)}</small></button>`).join('')}</div>`
        : `<div class="btns">${s.lines.length > 2 && !last ? `<button class="ghost" data-cp="skip">${T('Saltar', 'Skip', 'Pular')}</button>` : ''}<button class="btn" data-cp="next">${last ? esc(s.last || T('Continuar', 'Continue', 'Continuar')) : T('Siguiente', 'Next', 'Próximo')}</button></div>`}</div>`, 'dlg');
  }
  function nextLine(skip) {
    if (!cur) return close(); const { s } = cur, end = s.lines.length - 1;
    if (cur.i < end) { cur.i = skip ? end : cur.i + 1; drawScene(); return; }
    if (s.ch) return; const t = cur.then; cur = null; if (t) { open = false; t(); if (!open) close(); } else close();
  }
  function onClick(e) {
    const b = e.target.closest('[data-cp]'); if (!b || b.disabled) return; const a = b.dataset.cp;
    if (a === 'next') { SND.play('click'); nextLine(); } else if (a === 'skip') { SND.play('click'); nextLine(true); }
    else if (a === 'ch') { SND.play('select'); const c = cur.s.ch[+b.dataset.i]; cur = null; open = false; c.go(); if (!open) close(); }
    else if (a === 'close') { SND.play('click'); close(); }
    else if (a === 'pl') K.planPick(+b.dataset.i);
    else if (a === 'send') sendAgent(b.dataset.k, b.dataset.fast === '1');
    else if (a === 'x' && state.camp && roam(state.camp) && state.camp.long) CAMP.larga.click(b.dataset);
    else if (a === 'x' && state.camp && D().click) D().click(b.dataset);
    else if (a === 'board') board();
  }
  document.addEventListener('keydown', e => {
    if (!open) return; const k = e.key;
    if (cur && (k === 'Enter' || k === ' ')) { if (cur) { e.preventDefault(); e.stopPropagation(); if (!(cur.i === cur.s.lines.length - 1 && cur.s.ch)) nextLine(); } }
    else if (k === 'Escape' && !cur) { e.stopPropagation(); close(); }
    else if (!cur && playing && state.camp && !roam(state.camp) && el.className !== '' && !el.querySelector('.cpboard') && D().key && D().key(k)) { e.preventDefault(); e.stopPropagation(); }
    else e.stopPropagation();
  }, true);

  // ---------- Pantalla de campaña: elegir facción ----------
  let pick = 'aldric', dif = null;
  const rgbOf = f => (F_BASE[f] || PUEBLOS[f]).rgb.join(','), nameOf = f => (F_BASE[f] || PUEBLOS[f]).name;
  const emb = f => `<svg class="emb" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="#fff3d6" d="${(f in P_EMB ? P_EMB : EMB)[f]}"/></svg>`;
  // Umbral y los pueblos se compran en la Tienda: sin comprarlos tampoco se juega su campaña (Emiliano 2026-12-25). La partida ya empezada se puede terminar.
  const buyKey = f => PUEBLOS[f] ? 'p:' + f : f, unpaid = f => !facOk(buyKey(f));
  function screen() {
    preWorld(CAMP_SEED, '');
    const O = window.ONLINE; if (O && O.user && !O.wallet) O.loadWallet().then(() => { if (O.wallet && document.querySelector('#overlay .cpcard')) screen(); }); // la compra se sabe recién cuando baja la cuenta
    dif = dif || lastDif || 'medio'; const ov = document.getElementById('overlay'), R = ROLES(), done = ls(K_DONE) || {};
    ov.innerHTML = `<div class="card ngcard cpcard"><div class="nghead"><h1>${T('Campaña', 'Campaign', 'Campanha')}</h1></div>
      <div class="cpgrid2"><div class="cpfac">${R.map(r => `<button class="fac kcard cpf${r.on ? '' : ' soon'}${unpaid(r.f) ? ' locked' : ''}" data-f="${r.f}">${PORTRAIT[r.f] ? `<img src="${PORTRAIT[r.f]}" alt="" draggable="false">` : ''}<span class="kemb shield" style="background:rgb(${rgbOf(r.f)})">${emb(r.f)}</span><span class="kname">${esc(nameOf(r.f))}</span>${unpaid(r.f) ? `<span class="klk">${ico('lock')}${shopCost(shopIdOf(buyKey(r.f)))}</span>` : done[r.f] ? `<span class="cpst ok">${T('Ganada', 'Won', 'Vencida')}</span>` : r.on ? `<span class="cpst">${T('Lista para jugar', 'Ready to play', 'Pronta para jogar')}</span>` : ''}</button>`).join('')}</div>
      <div class="cpside"><div id="cpDet"></div><div class="btns"><button class="btn" id="cpGo"></button><button class="ghost" id="cpNew">${T('Empezar de nuevo', 'Start over', 'Começar de novo')}</button><button class="ghost" id="cpBoard">${T('Tablero de la verdad', 'Board of truth', 'Quadro da verdade')} · ${clueN()}/12</button><button class="ghost" id="cpBack">${T('Volver', 'Back', 'Voltar')}</button></div></div></div></div>`;
    ov.hidden = false; ov.scrollTop = 0;
    const det = () => { const r = R.find(x => x.f === pick), go = ov.querySelector('#cpGo'), d = done[r.f];
      ov.querySelectorAll('.cpf').forEach(b => b.classList.toggle('on', b.dataset.f === pick));
      ov.querySelector('#cpDet').innerHTML = `<div class="cphead">${r.on && DEF[r.f] ? art('ret-' + DEF[r.f].me, '') : PORTRAIT[r.f] ? `<img src="${PORTRAIT[r.f]}" alt="" draggable="false">` : ''}<div><small>${esc(nameOf(r.f))}</small><h2>${esc(r.t)}</h2></div></div>${lockBox(buyKey(r.f))}${unpaid(r.f) ? `<p class="hint">${T('Al desbloquearla juegas su campaña y también la eliges en Juego libre.', 'Unlocking it opens its campaign and also lets you pick it in Free play.', 'Ao desbloqueá-la, você joga a campanha dela e também pode escolhê-la no Jogo livre.')}</p>` : ''}
        <h4>${T('Tu papel', 'Your role', 'Seu papel')}</h4><p class="cpwho">${esc(r.who)}</p><p>${esc(r.p)}</p>
        <h4>${T('Enfrente', 'Against', 'Contra')}</h4><p>${esc(cap1(r.vs))}.</p>
        <p class="cpask">${esc(r.q)}</p>
        ${r.on && DEF[r.f] ? `<h4>${T('Dificultad', 'Difficulty', 'Dificuldade')}</h4><div class="segbtn">${Object.keys(DIFS).map(k => `<button class="ghost small${k === dif ? ' on' : ''}" data-d="${k}">${DIFS[k].n}</button>`).join('')}</div>
        <p class="hint">${T('Cuatro misiones y una decisión, de 1 a 2 horas, ', 'Four missions and one decision, 1 to 2 hours, ', 'Quatro missões e uma decisão, de 1 a 2 horas, ')}${esc(DEF[r.f].place())}. ${T('Al ganarlas eliges: cierras con la victoria o sigues con tu reino por el mapa entero.', 'Once you win them you choose: end with the victory, or go on with your realm across the whole map.', 'Ao vencê-las você escolhe: encerra com a vitória ou continua com o seu reino pelo mapa inteiro.')}</p>${done['larga_' + r.f] ? `<p class="hint">${T('Llegaste a la puerta. Final: ', 'You reached the door. Ending: ', 'Você chegou à porta. Final: ')}<b>${esc({ cerrar: T('cerrar la puerta', 'close the door', 'fechar a porta'), abrir: T('abrir la puerta', 'open the door', 'abrir a porta'), rehacer: T('rehacer el Cerrojo', 'remake the Lock', 'refazer o Ferrolho') }[done['larga_' + r.f].dec] || '')}</b>.</p>` : ''}${d ? `<p class="hint">${T('Ya ganaste las cuatro misiones. Tu decisión: ', 'You already won the four missions. Your decision: ', 'Você já venceu as quatro missões. Sua decisão: ')}<b>${esc(DEF[r.f].decName(d.dec))}</b>. ${T('Si sigues la historia, empiezas con el mapa abierto.', 'If you continue the story, you start with the map open.', 'Se continuar a história, você começa com o mapa aberto.')}</p>` : ''}` : `<p class="hint">${T('Esta campaña todavía no está lista. Por ahora se pueden jugar las de Casa Aldric, los trolls y las hadas.', 'This campaign is not ready yet. For now you can play House Aldric, the trolls and the fairies.', 'Esta campanha ainda não está pronta. Por enquanto dá para jogar as da Casa Aldric, dos trolls e das fadas.')}</p>`}`;
      const nw = ov.querySelector('#cpNew'); go.textContent = d ? T('Seguir la historia', 'Continue the story', 'Continuar a história') : T('Empezar la campaña', 'Start the campaign', 'Começar a campanha'); nw.hidden = !d; go.disabled = nw.disabled = !r.on || unpaid(r.f); bindLock(ov, buyKey(r.f), screen);
      ov.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { dif = b.dataset.d; SND.play('select'); det(); })); };
    det();
    ov.querySelectorAll('.cpf').forEach(b => b.addEventListener('click', () => { pick = b.dataset.f; SND.play('select'); det(); if (isPhone()) ov.querySelector('.cpside').scrollIntoView({ behavior: 'smooth' }); }));
    ov.querySelector('#cpBack').addEventListener('click', () => { SND.play('click'); showNewGame(1); });
    ov.querySelector('#cpBoard').addEventListener('click', () => board(screen));
    ov.querySelector('#cpGo').addEventListener('click', () => { SND.play('click'); const f = pick; done[f] ? begin(dif, f, true) : intro(() => begin(dif, f)); });
    ov.querySelector('#cpNew').addEventListener('click', () => { SND.play('click'); const f = pick; intro(() => begin(dif, f)); });
  }
  // se ve cada vez que empieza una campaña (se puede saltar), no al seguir la historia. Se baja recién acá; si todavía no está publicada, se empieza directo
  function intro(then, film) {
    const run = () => { try { window.ValdIntro.abrir({ base: 'campana/intro/', lang: window.LANG, version: 'larga', film, alTerminar: then, alSaltar: then }); } catch (e) { console.error(e); then(); } };
    if (window.ValdIntro) return run();
    const s = document.createElement('script'); s.src = window.VALD_ASSET_URL?window.VALD_ASSET_URL('campana/intro/intro.js'):'campana/intro/intro.js?m5' + window.VALD_VER; s.onload = () => window.ValdIntro ? run() : then(); s.onerror = () => { s.remove(); then(); }; document.head.appendChild(s);
  }
  // on: sigue directo en el mapa abierto, con la decisión que ya tomó al ganar las cuatro misiones
  function begin(d, f = 'aldric', on = false) {
    if (NET && window.MP) window.MP.leave();
    const go = () => { DEF[f].setup(d); state.gid = newGid(); state.speed = 0; VIS = null; visKey = ''; playing = true; selProv = pv(DEF[f].home).id; selArmy = -1; tab = ''; tintDirty = true; lastLogLen = -1; ROADV++; updateFog(true); camHome();
      const ov = document.getElementById('overlay'); ov.classList.remove('ovmenu'); ov.hidden = true; ov.innerHTML = ''; markPlayed(); renderAll();
      if (on) return act2(f); startMission(1); };
    if (worldIs(CAMP_SEED)) go(); else rebuildWorld(CAMP_SEED, go);
  }

  function act2(f) {
    const c = C(), o = (ls(K_DONE) || {})[f]; Object.assign(c, { m: 4, won: 1, st: {}, dec: o.dec, letters: o.letters, mon: o.mon, groves: o.groves, stump: o.stump, talk: o.talk });
    army(f, pv(DEF[f].home).id, f === 'centauro' ? { cab: 14, arq: 8 } : { lan: 16, arq: 9, cab: 4 }, T('Los que siguieron', 'Those Who Went On', 'Os que seguiram')); addRes({ oro: 400, grano: 300, madera: 200, hierro: 150, piedra: 150 }); openWorld();
  }

  // ---------- Preparar la partida ----------
  // provincias sueltas de la zona de Aldric, además de las que pisan los caminos (en unidades del mapa)
  const LINKS = ['rey aldric', 'aldric vado', 'aldric cerca', 'aldric oeste', 'vado vegas', 'vegas varn', 'varn dique', 'varn oeste', 'cerca centauro', 'cerca hito'];
  const EXTRA = [[823, 428], [770, 465], [829, 525], [734, 473], [789, 548], [769, 591], [658, 562], [918, 530], [698, 460], [631, 597], [745, 619], [711, 633], [700, 671], [906, 448]];
  const link = k => CAMPGEO.model().links.find(l => l.a + ' ' + l.b === k).seq;
  function zoneOf(LK = LINKS, EX = EXTRA) { const z = new Set(LK.flatMap(link)), pts = CAMPGEO.model().pts; for (const [x, y] of EX) { let b = -1, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (!p.wild && d < bd) { bd = d; b = i; } }); z.add(b); } return [...z]; }
  const SCALE = { facil: 0.75, medio: 1, dificil: 1.3 }, sc = () => SCALE[state.opt.dif] || 1;
  function own(f, id, cap, b) { const p = state.provs[id]; p.owner = f; p.capital = !!cap; if (cap) p.city = false; if (b) Object.assign(p.b, b); p.pop = popInit(p); return p; }
  function army(f, id, u, name) { const a = newArmy(f, id, u); if (name) a.name = name; return a; }
  function blank() { // el mapa entero, sin dueños ni ejércitos
    state.armies = []; state.armyN = {}; state.log = []; state.logN = 0;
    for (const p of state.provs) { const m = SEEDS[p.id].cm || {}; p.owner = 'neutral'; p.capital = false; p.city = !CWILD[p.id] && p.terrain !== 'arrecife' && !!(m.kind && /[CPV]/.test(m.kind)); p.ash = p.snow = 0; if (m.ter === 'nieve' || m.ter === 'ceniza') { p.fix = m.ter; p.terrain = m.ter; } p.b = { prod: p.city ? 1 : 0, muro: p.city ? 1 : 0, cuartel: 0, mercado: 0, establo: 0, puerto: 0 }; p.pop = popInit(p); }
  }
  const wildMen = (p, k = 1) => army('neutral', p.id, p.city ? { lan: Math.round(5 * k), arq: Math.round(2 * k) } : { lan: Math.max(1, Math.round((1 + Math.random() * 2.4) * k)), arq: Math.round(Math.random() * 1.4 * k) });
  function setup(d) {
    newGame('aldric', { mode: 'single', sp: 'real', pace: 'rapida', dif: d, tut: false, obj: false, live: false, outFix: ['thalyr', 'eldwen', 'khardun', 'durnhal', 'myrr', 'saltmar'] }, ['centauro', 'osric']);
    blank();
    const zone = zoneOf(), id = k => campId(k);
    state.camp = { id: 'aldric', v: 1, m: 0, zone, open: false, ban: [id('centauro')], still: ['centauro', 'osric'], st: {}, cl: {}, rel: {} };
    state.umb.wake = 1e9; state.home = {};
    const W1 = link('aldric oeste'), VD = link('varn dique'), VO = link('varn oeste'), VV = link('vegas varn');
    for (const i of W1.filter((x, k) => k >= 5)) own('varn', i); for (const i of [...VD, ...VO, ...VV]) own('varn', i);
    own('varn', id('varn'), 1, { prod: 2, muro: 2, cuartel: 1, establo: 1 }); own('varn', id('vegas'), 0, { prod: 2, muro: 1 }); own('varn', id('dique'), 0, { muro: 1 }); own('varn', id('oeste'), 0, { muro: 0, cuartel: 1 }); own('varn', id('rey'), 0, { muro: 0 }); own('varn', id('vado'), 0, { muro: 1 });
    own('aldric', id('aldric'), 1, { prod: 2, muro: 2, cuartel: 1, establo: 1, mercado: 1 }); own('aldric', id('cerca'), 0, { prod: 1, muro: 1, cuartel: 1 }); for (const i of [link('rey aldric')[1], W1[1], link('aldric cerca')[2]]) own('aldric', i);
    own('centauro', id('centauro'), 1, { prod: 2, muro: 1, cuartel: 1, establo: 1 }); own('osric', id('hito'), 0); own('neutral', id('hito')); pv('hito').city = true; pv('hito').b.muro = 0; pv('hito').pop = popInit(pv('hito'));
    const k = sc(), n = v => Math.max(1, Math.round(v * k));
    army('aldric', id('aldric'), { lan: 12, arq: 7, cab: 5 }, T('Guardia de Maren', 'Maren\'s Guard', 'Guarda de Maren')); army('aldric', id('aldric'), { lan: 5, arq: 3 }, T('Guardia de palacio', 'Palace Guard', 'Guarda do palácio')); army('aldric', id('cerca'), { lan: 6, arq: 4 }, T('Guardia del Cercado', 'Cercado Guard', 'Guarda do Cercado'));
    army('varn', id('rey'), { lan: n(6), arq: n(2) }); army('varn', id('oeste'), { lan: n(7), arq: n(3) }); army('varn', id('varn'), { lan: n(8), arq: n(4), cab: n(3) }); army('varn', id('vegas'), { lan: n(4), arq: n(2) }); army('varn', id('vado'), { lan: n(4), arq: n(2) }); army('varn', id('dique'), { lan: n(3), arq: 1 });
    army('varn', W1[W1.length - 2], { lan: n(2) }); army('varn', W1[W1.length - 3], { lan: n(3), arq: 1 });
    army('centauro', id('centauro'), { cab: 14, arq: 14 });
    for (const i of zone) { const p = state.provs[i]; if (p.owner === 'neutral') wildMen(p, i === id('hito') ? 1.4 : 1); }
    Object.assign(state.factions.aldric.res, { grano: 320, madera: 260, hierro: 220, oro: 320, piedra: 160 }); state.factions.varn.res.oro = 200;
    state.factions.osric.alive = false; state.factions.umbral.alive = true;
    ROADV++; state.dirty = true;
  }

  // ---------- Misiones ----------
  const M = () => [null,
    { t: T('Los caminos del rey', 'The King\'s Roads', 'As estradas do rei'), img: 'esc-caminos' },
    { t: T('Las cercas', 'The Fences', 'As cercas'), img: 'esc-cercas' },
    { t: T('La tumba abierta', 'The Open Tomb', 'O túmulo aberto'), img: 'esc-tumba' },
    { t: T('La guardia dividida', 'The Guard Divided', 'A guarda dividida'), img: 'esc-fuego' }];
  // Las dos primeras misiones de cada campaña van sin apuro (Emiliano 2026-12-28: «los tiempos de los objetivos son demasiado ajustados»).
  // ease: plazos, el doble · calm: esperas hasta el próximo ataque, algo más largas (max: horas que se suman como mucho). «La puerta» es el capítulo final y no cambia
  const early = () => { const c = C(); return c.m <= 2 && c.id !== 'puerta' && !c.open; };
  const ease = h => early() ? h * 2 : h, calm = (h, max = 24) => early() ? h + Math.min(max, h) : h;
  const checkpoint = () => { ls(K_CP, state); };
  function startMission(m) {
    const c = C(), d = D(); c.m = m; c.st = { t0: state.time }; c.rel = {}; delete c.seen; const s = c.st, h = d.M()[m], head = { title: h.t, sub: `${T('Misión', 'Mission', 'Missão')} ${m} ${T('de', 'of', 'de')} 4`, img: h.img };
    d.start(m, s, c); forceRel(); checkpoint(); renderAll(); hud(true); if (c.id !== 'puerta') SND.say('capitulo-' + m); // el narrador abre cada misión; al reintentarla no se repite
    scene({ ...head, lines: d.INTRO()[m], last: h.go || T('A la misión', 'Begin the mission', 'À missão') }, () => { state.speed = startSpeed(); const f = d.focus(m, s); if (f != null) focus(f); if (d.after) d.after(m, s); renderAll(); });
  }
  function startAldric(m, s, c) {
    if (m === 1) { c.rel = { varn: 'guerra', centauro: 'paz' }; forceRel(); for (const k of ['rey', 'oeste']) K.tar.siege.alert(campId(k)); }
    if (m === 2) { c.rel = { varn: 'paz', centauro: 'guerra' }; s.w = 0; s.next = state.time + calm(14); forceRel(); }
    if (m === 3) { c.rel = { centauro: 'paz' }; forceRel(); robbers(s); s.sus = 0; s.ag = []; s.ev = {}; }
    if (m === 4) { c.rel = { osric: 'guerra', centauro: s.senna ? 'alianza' : 'paz' }; splitGuard(s); forceRel(); }
  }
  function focus(k) { const p = typeof k === 'number' ? state.provs[k] : pv(k); if (!p) return; selProv = p.id; selArmy = -1; cam.z = Math.max(cam.z, isPhone() ? 0.8 : 1.1); centerOn(p.x, p.y); renderPanel(); needFrame = true; }
  function forceRel() { const c = C(); for (const f in c.rel) { const r = rel(state.player, f); if (r && r.st !== c.rel[f]) { r.st = c.rel[f]; r.since = state.time; if (r.st === 'guerra') { delete r.trade; delete r.pna; r.op = Math.min(r.op, -20); } else r.op = Math.max(r.op, r.st === 'alianza' ? 60 : 15); ROADV++; if (r.st !== 'guerra') home(f); } } if (state.proposals.length) state.proposals = state.proposals.filter(p => !(p.from in c.rel)); }
  // al hacerse la paz, los ejércitos que quedaron en tierra ajena vuelven a la suya
  function home(f) { const me = state.player; for (const a of state.armies) { const g = a.f === f ? me : a.f === me ? f : null; if (!g) continue; const at = a.at === null ? a.to : a.at; if (at >= NL || P(at).owner !== g) { if (a.at === null && a.atWall != null) { a.at = a.from; a.from = a.to = null; a.prog = 0; a.atWall = null; a.path = []; } continue; }
    if (a.f === me || owned(a.f).length) { const o = owned(a.f).sort((x, y) => pdist(x, P(at)) - pdist(y, P(at)))[0]; if (o) { a.at = o.id; a.from = a.to = null; a.prog = 0; a.path = []; a.ord = []; a.atWall = null; a.meet = null; } } }
    for (const p of state.provs) if (p.siege && (p.siege.f === f && p.owner === me || p.siege.f === me && p.owner === f)) p.siege = null; }

  const INTRO = () => [null, [
    [null, T('Hace tres inviernos murió el rey Aldemar sin dejar heredero. Desde entonces Casa Aldric cuida Valcorona y su trono vacío. Tu padre, Osric, es el regente.', 'Three winters ago King Aldemar died without an heir. Since then House Aldric has guarded Valcorona and its empty throne. Your father, Osric, is the regent.', 'Há três invernos o rei Aldemar morreu sem deixar herdeiro. Desde então a Casa Aldric guarda Valcorona e o trono vazio. Seu pai, Osric, é o regente.')],
    ['osric', T('Varn dejó de pagar el tributo. Anoche sus hombres tomaron el Puente del Rey y Puerto Oeste. Sin esos caminos, a Valcorona no entra trigo ni sal.', 'Varn has stopped paying tribute. Last night his men took Puente del Rey and Puerto Oeste. Without those roads, no wheat or salt reaches Valcorona.', 'Varn deixou de pagar o tributo. Ontem à noite os homens dele tomaram Puente del Rey e Puerto Oeste. Sem essas estradas, não entra trigo nem sal em Valcorona.')],
    ['maren', T('Dame la guardia. Los abro.', 'Give me the guard. I will open them.', 'Me dê a guarda. Eu abro o caminho.')],
    ['osric', T('Trae los caminos de vuelta, Maren. No traigas preguntas.', 'Bring back the roads, Maren. Do not bring back questions.', 'Traga de volta as estradas, Maren. Não traga perguntas.')],
  ], [
    ['bruno', T('Varn firmó una tregua. Pero hay problemas en el Cercado Alto: anoche los centauros de Kethar saltaron las cercas y se llevaron cuarenta caballos.', 'Varn has signed a truce. But there is trouble at Cercado Alto: last night the centaurs of Kethar jumped the fences and took forty horses.', 'Varn assinou uma trégua. Mas há problemas em Cercado Alto: ontem à noite os centauros de Kethar pularam as cercas e levaram quarenta cavalos.')],
    ['maren', T('¿Desde cuándo están ahí esas cercas?', 'How long have those fences been there?', 'Desde quando essas cercas estão ali?')],
    ['bruno', T('Desde tu abuelo. Antes esa tierra era de ellos. Van a volver, y con más gente. Conviene tener tropas adentro antes de que caiga la noche.', 'Since your grandfather\'s day. The land was theirs before that. They will be back, and with more of them. We should have troops inside before nightfall.', 'Desde o seu avô. Antes aquela terra era deles. Eles vão voltar, e com mais gente. Convém ter tropas lá dentro antes do anoitecer.')],
  ], [
    [null, T('De madrugada, unos ladrones rompieron la tumba del rey Aldemar en Valcorona. Buscaban la llave del Gran Cerrojo, que según dicen se enterró con él.', 'Before dawn, thieves broke into King Aldemar\'s tomb in Valcorona. They were after the key to the Great Lock, said to have been buried with him.', 'De madrugada, ladrões arrombaram o túmulo do rei Aldemar em Valcorona. Procuravam a chave do Grande Ferrolho, que, dizem, foi enterrada com ele.')],
    ['osric', T('¿Se llevaron la llave? ¡Contesten! ¿Alguien vio la llave?', 'Did they take the key? Answer me! Did anyone see the key?', 'Levaram a chave? Respondam! Alguém viu a chave?')],
    ['maren', T('Padre, no hay ningún cuerpo. El cajón está lleno de sal.', 'Father, there is no body. The coffin is full of salt.', 'Pai, não há corpo nenhum. O caixão está cheio de sal.')],
    ['osric', T('Cierren la cripta. Y que nadie hable de esto.', 'Seal the crypt. And let no one speak of this.', 'Fechem a cripta. E que ninguém fale disso.')],
    ['edda', T('Sirvo a tu casa desde antes de que nacieras, y es la primera vez que veo miedo en la cara de tu padre. Si quieres saber por qué, hay que preguntar de noche. Mis agentes son tuyos.', 'I have served your house since before you were born, and I have never seen fear on your father\'s face until today. If you want to know why, we must ask at night. My agents are yours.', 'Sirvo à sua casa desde antes de você nascer, e é a primeira vez que vejo medo no rosto do seu pai. Se quer saber por quê, é preciso perguntar à noite. Meus agentes são seus.')],
  ], [
    ['maren', T('Seis cartas del rey. Una para cada pueblo antiguo. Las guardaste tres años en un cajón con sal.', 'Six letters from the king. One for each of the ancient peoples. You kept them for three years in a drawer of salt.', 'Seis cartas do rei. Uma para cada povo antigo. Você as guardou por três anos numa gaveta com sal.')],
    ['osric', T('Cuando me enteré, ya habían cerrado la puerta.', 'When I found out, they had already closed the door.', 'Quando eu soube, já tinham fechado a porta.')],
    ['maren', T('¿Y al día siguiente? ¿Y al otro?', 'And the next day? And the day after?', 'E no dia seguinte? E no outro?')],
    ['osric', T('Al otro ya era regente.', 'By then I was regent.', 'No outro, eu já era regente.')],
    [null, T('Osric manda quemar las cartas. La mitad de la guardia obedece y cierra las puertas de Valcorona. La otra mitad sale de la ciudad contigo.', 'Osric orders the letters burned. Half the guard obeys and shuts the gates of Valcorona. The other half leaves the city with you.', 'Osric manda queimar as cartas. Metade da guarda obedece e fecha os portões de Valcorona. A outra metade sai da cidade com você.')],
    ['edda', T('Quemar tres años de secretos lleva tiempo. Tenemos cuatro días antes de que llegue al cajón de las cartas. Después arderá una cada doce horas.', 'Burning three years of secrets takes time. We have four days before he reaches the drawer with the letters. After that, one will burn every twelve hours.', 'Queimar três anos de segredos leva tempo. Temos quatro dias antes que ele chegue à gaveta das cartas. Depois, uma vai arder a cada doze horas.')],
  ]];

  // --- misión 1
  // Varn pelea con lo que tiene: no pasa de cierto número de tropas, para que la guerra se decida en los caminos y no en la economía
  function capTroops(f, max) { let n = state.armies.reduce((t, a) => t + (a.f === f ? landN(a.u) : 0), 0); for (const p of owned(f)) p.queue = p.queue.filter(q => q.kind !== 'unit' || (n += q.n) <= max); }
  const roadIds = () => { const r = new Set([...link('rey aldric'), ...link('aldric oeste')]); return [...r]; };
  function tick1(s) {
    capTroops('varn', Math.round((30 + (state.time - s.t0) / 80) * sc()));
    K.tar.siege.tick(s.z = s.z || {}, i => { for (const a of armiesAt(i)) if (hostile(state.player, a.f)) a.u = zero(); state.armies = state.armies.filter(a => count(a.u) > 0); const p = P(i); p.owner = 'aldric'; p.queue = []; p.siege = null; delete p.conq; ROADV++; tintDirty = true; });
    const need = ['rey', 'oeste']; for (const k of need) if (mine(pv(k)) && !s['d' + k]) { s['d' + k] = 1; if (k === 'rey') scene({ title: cityN(k), sub: T('Los caminos del rey', 'The King\'s Roads', 'As estradas do rei'), lines: [['bruno', T('El puente es nuestro. Un prisionero dice que Varn no quiere la guerra: quiere saber qué se hizo con el tributo de estos tres años.', 'The bridge is ours. A prisoner says Varn does not want war: he wants to know what became of three years of tribute.', 'A ponte é nossa. Um prisioneiro diz que Varn não quer guerra: quer saber o que foi feito do tributo destes três anos.')], ['maren', T('Yo también querría saberlo. Sigamos hacia Puerto Oeste.', 'So would I. On to Puerto Oeste.', 'Eu também gostaria de saber. Vamos para Puerto Oeste.')]] }); }
    // cada tramo del camino que se abre queda contado, aunque Varn vuelva a pisarlo: si no, había que correr de una punta a la otra
    s.rd = s.rd || {}; for (const i of roadIds()) if (mine(state.provs[i])) s.rd[i] = 1;
    if (roadLeft(s).length === 0 && mine(pv('rey')) && mine(pv('oeste'))) win1();
  }
  const roadCity = () => { const k = ['rey', 'oeste'].find(k => !mine(pv(k))); return k ? campId(k) : -1; };
  const roadLeft = s => roadIds().filter(i => !(s.rd || {})[i] && !mine(state.provs[i]));
  function win1() {
    for (const i of roadIds()) { const p = state.provs[i]; if (!mine(p)) { state.armies = state.armies.filter(a => a.at !== i || a.f !== 'neutral'); p.owner = 'aldric'; p.siege = null; p.queue = []; delete p.conq; } } ROADV++; // la tregua devuelve todo el camino
    addRes({ oro: 130, grano: 100, hierro: 50 });
    scene({ title: T('Los caminos están abiertos', 'The roads are open', 'As estradas estão abertas'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-caminos', lines: [
      ['roderic', T('Basta. Firmo la tregua. Pero pregúntale a tu padre por qué mi familia tiene que pagarle a un trono vacío.', 'Enough. I will sign the truce. But ask your father why my family must pay an empty throne.', 'Basta. Assino a trégua. Mas pergunte ao seu pai por que a minha família tem que pagar a um trono vazio.')],
      ['maren', T('Porque alguien tiene que cuidarlo.', 'Because someone has to guard it.', 'Porque alguém precisa guardá-lo.')],
      ['roderic', T('¿Cuidarlo de quién?', 'Guard it from whom?', 'Guardá-lo de quem?')],
      [null, T('Varn respeta la tregua y vuelve el comercio: +130 de oro, +100 de grano y +50 de hierro. Puedes romper la tregua cuando quieras desde la pestaña Reinos.', 'Varn honours the truce and trade returns: +130 gold, +100 grain and +50 iron. You may break the truce whenever you like from the Realms tab.', 'Varn respeita a trégua e o comércio volta: +130 de ouro, +100 de grão e +50 de ferro. Você pode romper a trégua quando quiser na aba Reinos.')]] }, () => startMission(2));
  }
  const addRes = o => { const r = state.factions[state.player].res; for (const k in o) r[k] += o[k]; };

  // --- misión 2
  const WAVES = [{ cab: 5, arq: 5 }, { cab: 8, arq: 8 }, { cab: 11, arq: 12 }];
  function tick2(s) {
    const p = pv('cerca'), w = s.a != null ? state.armies.find(a => a.id === s.a) : null; K.tar.fort.tick(s.z = s.z || {}, p.id, [w]);
    if (!mine(p)) { s.lost = s.lost || state.time; if (state.time - s.lost > ease(30)) return fail(T('El Cercado Alto cayó y no llegaste a recuperarlo. Los centauros ya cabalgan hacia Valcorona.', 'Cercado Alto fell and you did not win it back in time. The centaurs are already riding for Valcorona.', 'Cercado Alto caiu e você não conseguiu retomá-lo a tempo. Os centauros já cavalgam rumo a Valcorona.')); return; }
    if (s.lost) { s.lost = 0; }
    if (s.a != null) {
      const stuck = w && state.time - s.went > 60 && !armiesAt(p.id).some(a => a.id === w.id);
      if (w && !stuck && w.at !== null && !w.path.length && w.at !== p.id) orderMove(w, p.id);
      if (!w || stuck) { if (w) w.u = zero(); s.a = null; s.w++; waveDone(s); }
      return;
    }
    if (s.w < 3 && s.next && state.time >= s.next) {
      const f = K.tar.WAVE * sc() * (s.w === 2 && C().senna === 'vuelve' ? 0.6 : 1), u = {}; for (const k in WAVES[s.w]) u[k] = Math.round(WAVES[s.w][k] * f);
      const a = army('centauro', campId('centauro'), u, [T('Jinetes de la noche', 'Night Riders', 'Cavaleiros da noite'), T('Hijos de la estepa', 'Children of the Steppe', 'Filhos da estepe'), T('La carga de Ayla', 'Ayla\'s Charge', 'A carga de Ayla')][s.w]);
      a.path = [link('cerca centauro')[1], p.id]; a.at = a.path.shift(); s.a = a.id; s.went = state.time; if (P(a.at).owner !== 'centauro') { state.armies = state.armies.filter(x => !(x.at === a.at && x.f === 'neutral')); P(a.at).owner = 'centauro'; ROADV++; }
      toast(`${T('¡Los centauros atacan el Cercado Alto!', 'The centaurs are attacking Cercado Alto!', 'Os centauros atacam Cercado Alto!')} (${s.w + 1}/3)`, 'bad'); addLog(T('Los centauros de Kethar cargan contra el Cercado Alto.', 'The centaurs of Kethar charge Cercado Alto.', 'Os centauros de Kethar atacam Cercado Alto.'), 'bad', 'aldric'); state.dirty = true;
    }
  }
  function waveDone(s) {
    s.next = state.time + calm(22, 8);
    if (s.w === 1) scene({ title: 'Senna', sub: T('Las cercas', 'The Fences', 'As cercas'), img: 'esc-senna', lines: [
      ['bruno', T('Se retiran. Una se quedó a cubrirles la espalda y la rodeamos. Montada en pelo, sola, le ganó a cinco de mis jinetes.', 'They are pulling back. One stayed to cover them and we surrounded her. Alone, she outran five of my riders.', 'Estão recuando. Uma ficou para cobrir a retirada e nós a cercamos. Sozinha, venceu cinco dos meus cavaleiros.')],
      ['maren', T('¿Dónde aprendiste a moverte así?', 'Where did you learn to move like that?', 'Onde você aprendeu a se mover assim?')],
      ['senna', T('¿Dónde aprendieron ustedes? Mi abuela le enseñó a montar a tu abuelo. Después él cercó el campo donde lo hizo.', 'Where did your people learn? My grandmother taught your grandfather to ride. Then he fenced the field where she did it.', 'Onde vocês aprenderam? Minha avó ensinou o seu avô a montar. Depois ele cercou o campo onde ela o ensinou.')],
      ['senna', T('Soy Senna, hija de Ayla Crin Roja. Mi madre va a venir por mí.', 'I am Senna, daughter of Ayla Redmane. My mother will come for me.', 'Sou Senna, filha de Ayla Crina Vermelha. Minha mãe virá me buscar.')]],
      ch: [
        { t: T('Pedirle que enseñe a tus jinetes', 'Ask her to teach your riders', 'Pedir que ensine os seus cavaleiros'), d: T('Se queda en el Cercado. Recibes 6 jinetes ahora. Su madre atacará con todo.', 'She stays at Cercado. You get 6 riders now. Her mother will attack with everything she has.', 'Ela fica no Cercado. Você recebe 6 cavaleiros agora. A mãe dela atacará com tudo.'), go: () => { C().senna = 'queda'; const a = armiesAt(campId('cerca')).find(x => x.f === 'aldric'); if (a) a.u.cab += 6; else army('aldric', campId('cerca'), { cab: 6 }); renderAll(); } },
        { t: T('Dejarla volver con un mensaje', 'Send her back with a message', 'Deixá-la voltar com uma mensagem'), d: T('Le cuentas que quieres hablar de las cercas. El último ataque será más débil, y Senna no lo olvidará.', 'You tell her you want to talk about the fences. The last attack will be weaker, and Senna will not forget it.', 'Você diz que quer conversar sobre as cercas. O último ataque será mais fraco, e Senna não vai esquecer.'), go: () => { C().senna = 'vuelve'; renderAll(); } }] });
    else if (s.w === 3) {
      addRes({ oro: 100, madera: 100, piedra: 80 });
      const free = C().senna === 'vuelve';
      scene({ title: T('El Cercado resiste', 'Cercado holds', 'O Cercado resiste'), sub: T('Misión cumplida', 'Mission complete', 'Missão cumprida'), img: 'esc-cercas', lines: [
        ['ayla', free ? T('Me devolviste a mi hija sin pedir nada. Kethar no va a saltar tus cercas mientras vivas. Pero siguen siendo cercas, Maren Aldric.', 'You gave me back my daughter and asked for nothing. Kethar will not jump your fences while you live. But they are still fences, Maren Aldric.', 'Você me devolveu a minha filha sem pedir nada. Kethar não vai pular as suas cercas enquanto você viver. Mas continuam sendo cercas, Maren Aldric.') : T('Devuélveme a mi hija y no habrá más noches como esta. Pero siguen siendo cercas, Maren Aldric.', 'Give me back my daughter and there will be no more nights like this one. But they are still fences, Maren Aldric.', 'Devolva a minha filha e não haverá mais noites como esta. Mas continuam sendo cercas, Maren Aldric.')],
        ['senna', T('Hace tres años se habló de una carta. Decía que las cercas iban a bajar. Pregúntale a tu padre qué pasó con ella.', 'Three years ago there was talk of a letter. It said the fences would come down. Ask your father what became of it.', 'Três anos atrás falava-se de uma carta. Dizia que as cercas iam cair. Pergunte ao seu pai o que aconteceu com ela.')],
        [null, T('Los centauros se retiran a la estepa. Recibes +100 de oro, +100 de madera y +80 de piedra.', 'The centaurs withdraw to the steppe. You receive +100 gold, +100 wood and +80 stone.', 'Os centauros se retiram para a estepe. Você recebe +100 de ouro, +100 de madeira e +80 de pedra.')]] }, () => startMission(3));
    } else toast(T('El Cercado resistió. Falta un ataque, el más fuerte.', 'Cercado held. One attack left, the strongest.', 'O Cercado resistiu. Falta um ataque, o mais forte.'), 'good');
  }

  // --- misión 3
  function robbers(s) {
    const near = [link('aldric oeste')[4], link('aldric oeste')[2], ...GEO.adj[campId('aldric')].filter(i => i < NL)].map(i => state.provs[i]).filter(p => !campShut(p.id) && p.id !== campId('aldric'));
    const p = near.find(q => !state.armies.some(a => a.at === q.id && a.f === 'aldric')) || near[0], k = sc();
    state.armies = state.armies.filter(a => !(a.at === p.id && a.f === 'neutral'));
    const a = army('neutral', p.id, { lan: Math.round(11 * k), arq: Math.round(5 * k) }, T('Ladrones de tumbas', 'Tomb Robbers', 'Ladrões de túmulos')); s.rob = a.id; s.at = p.id; state.dirty = true;
  }
  const PLACES = () => ({
    cripta: { n: T('La cripta del rey', 'The king\'s crypt', 'A cripta do rei'), ev: 1, r: T('El cajón nunca tuvo un cuerpo: la sal está limpia y pesa justo lo que pesaba el rey. Alguien lo calculó.', 'The coffin never held a body: the salt is clean and weighs exactly what the king weighed. Someone worked it out.', 'O caixão nunca teve um corpo: o sal está limpo e pesa exatamente o que o rei pesava. Alguém calculou.') },
    establo: { n: T('Los establos', 'The stables', 'Os estábulos'), ev: 1, r: T('La noche de la fiebre, el regente pidió ocho caballos herrados para un viaje largo. Un hombre con fiebre no cabalga.', 'On the night of the fever, the regent ordered eight horses shod for a long journey. A man with a fever does not ride.', 'Na noite da febre, o regente pediu oito cavalos ferrados para uma viagem longa. Um homem com febre não cavalga.') },
    archivo: { n: T('El archivo del palacio', 'The palace archive', 'O arquivo do palácio'), ev: 1, r: T('Faltan las hojas de esa semana. Las cortaron con un cuchillo, y en el margen quedó la tinta verde que solo usa tu padre.', 'The pages for that week are missing. They were cut out with a knife, and on the margin there is green ink only your father uses.', 'Faltam as folhas daquela semana. Foram cortadas com faca, e na margem ficou a tinta verde que só o seu pai usa.') },
    guardia: { n: T('La taberna de la guardia', 'The guards\' tavern', 'A taverna da guarda'), ev: 1, r: T('Un guardia viejo, con tres copas encima: «El regente duerme en el despacho desde el funeral. Cuida un cajón como si adentro hubiera un muerto».', 'An old guard, three cups in: "The regent has slept in his study since the funeral. He guards a drawer as if there were a dead man inside."', 'Um guarda velho, depois de três copos: «O regente dorme no gabinete desde o funeral. Cuida de uma gaveta como se houvesse um morto dentro».') },
    mercado: { n: T('El mercado', 'The market', 'O mercado'), ev: 0, r: T('Ya venden tres llaves del Cerrojo distintas. Las tres son falsas. Aquí nadie sabe nada.', 'They are already selling three different keys to the Lock. All three are fakes. No one here knows a thing.', 'Já vendem três chaves diferentes do Ferrolho. As três são falsas. Aqui ninguém sabe de nada.') },
    templo: { n: T('El templo', 'The temple', 'O templo'), ev: 0, r: T('El sacerdote jura que rezó junto al rey hasta el final. Después admite que nunca le vio la cara. No quiere decir más.', 'The priest swears he prayed beside the king to the end. Then he admits he never saw his face. He will say no more.', 'O sacerdote jura que rezou junto do rei até o fim. Depois admite que nunca viu o rosto dele. Não quer dizer mais.') },
    despacho: { n: T('El despacho del regente', 'The regent\'s study', 'O gabinete do regente'), office: 1 },
  });
  const agents = () => 2 + (SPIES() && spyCap('aldric') > 1 ? 1 : 0), evN = s => Object.keys(s.ev).filter(k => (PLACES()[k] || {}).ev).length;
  // Reglas de los agentes, iguales para todas las campañas que averiguan algo (Emiliano 2026-12-25: «son relativamente baratas y fáciles de conseguir»).
  // Cada visita cuesta más que la anterior y el agente puede caer preso: el riesgo sube con la sospecha y se ve antes de mandarlo.
  const AG = {
    slow: 14, fast: 5, ss: 15, sf: 32,
    price: s => 60 + 25 * Math.min(5, s.nv || 0),
    ransom: s => 120 + 60 * Math.min(3, s.np || 0),
    risk: (s, fast) => Math.min(75, Math.round(((fast ? 20 : 5) + s.sus * 0.35) * sc())),
    jail: s => (s.pr || []).filter(t => t > state.time).length,
    bump(s, n, shut) { s.sus += n; if (s.sus >= 100) { s.sus = 40; s.lock = state.time + 24; s.ag = []; K.toastBad(shut); } },
    send(s, k, fast, hands, shut) {
      const r = state.factions[state.player].res, c = AG.price(s); if (!k || r.oro < c || s.ag.length + AG.jail(s) >= hands || s.lock > state.time) return false;
      r.oro -= c; s.nv = (s.nv || 0) + 1; s.ag.push({ k, end: state.time + (fast ? AG.fast : AG.slow), r: AG.risk(s, fast) }); SND.play('coin'); AG.bump(s, fast ? AG.sf : AG.ss, shut); return true;
    },
    // los que ya volvieron; el que cayó preso no trae nada y pide una decisión
    back(s, by, place, shut) {
      const b = s.ag.filter(g => g.end <= state.time); if (!b.length) return b; s.ag = s.ag.filter(g => g.end > state.time);
      return b.filter(g => { if (!(Math.random() * 100 < (g.r || 0))) return true; AG.caught(s, by, place(g.k), shut); return false; });
    },
    // qué sale mal es distinto en cada campaña (Emiliano 2026-12-25: «riesgo, diferentes entre sí»). res: con qué se arregla; si no se paga: sus, out (horas sin ese agente), op (opinión de los reinos), men (tropas que se pierden)
    fates: () => ({
      aldric: { t: T('Un agente no volvió', 'An Agent Did Not Return', 'Um agente não voltou'), l: T('La guardia del regente lo tiene en el calabozo. Un carcelero acepta oro, si es bastante.', 'The regent\'s guard has them in the dungeon. A jailer will take gold, if it is enough.', 'A guarda do regente o prendeu na masmorra. Um carcereiro aceita ouro, se for bastante.'),
        res: 'oro', pay: T('Comprar al carcelero', 'Buy off the jailer', 'Comprar o carcereiro'), no: T('Dejarlo preso', 'Leave them in jail', 'Deixá-lo preso'), sus: 20, out: 36 },
      khardun: { t: T('Se corrió la voz', 'Word Got Out', 'A notícia se espalhou'), l: T('Un viejo escriba oyó la pregunta y la repitió en la forja. Ahora medio clan cree que la muralla se cae.', 'An old scribe heard the question and repeated it at the forge. Now half the clan believes the wall is falling.', 'Um velho escriba ouviu a pergunta e a repetiu na forja. Agora metade do clã acha que a muralha vai cair.'),
        res: 'piedra', pay: T('Reforzar la muralla a la vista de todos', 'Shore up the wall where all can see', 'Reforçar a muralha à vista de todos'), no: T('Dejar que hablen', 'Let them talk', 'Deixar que falem'), sus: 38, out: 0 },
      myrr: { t: T('Una red al descubierto', 'A Network Exposed', 'Uma rede descoberta'), l: T('Un embajador reconoció a tu agente en un banquete. Escribió a todas las cortes, y todas leyeron la carta.', 'An ambassador recognised your agent at a banquet. He wrote to every court, and every court read the letter.', 'Um embaixador reconheceu o seu agente num banquete. Escreveu a todas as cortes, e todas leram a carta.'),
        res: 'oro', pay: T('Mandar regalos a las cortes', 'Send gifts to the courts', 'Enviar presentes às cortes'), no: T('Negarlo todo', 'Deny everything', 'Negar tudo'), sus: 12, out: 0, op: 15 },
      saltmar: { t: T('Pelea en la taberna', 'Tavern Brawl', 'Briga na taverna'), l: T('Los curiosos rodearon a tu marinero. La tripulación entró a sacarlo, y ellos eran más.', 'The snoops surrounded your sailor. The crew went in to get him out, and there were more of them.', 'Os curiosos cercaram o seu marinheiro. A tripulação entrou para tirá-lo, e eles eram mais.'),
        res: 'madera', pay: T('Pagar los destrozos y salir', 'Pay for the damage and leave', 'Pagar os estragos e sair'), no: T('Pelear hasta el final', 'Fight it out', 'Lutar até o fim'), sus: 8, out: 0, men: 6 },
      gigante: { t: T('Un techo menos', 'One Roof Fewer', 'Um telhado a menos'), l: T('Se apoyó en una casa para preguntar. La casa ya no está, y el pueblo salió con antorchas.', 'They leaned on a house to ask a question. The house is gone, and the town came out with torches.', 'Apoiou-se numa casa para perguntar. A casa já não existe, e o povoado saiu com tochas.'),
        res: 'piedra', pay: T('Levantar la casa de nuevo', 'Build the house again', 'Erguer a casa de novo'), no: T('Pedir perdón e irse', 'Apologise and leave', 'Pedir desculpas e ir embora'), sus: 30, out: 12 },
      umbral: { t: T('Gharrak manda buscarlo', 'Gharrak Sends for Them', 'Gharrak manda buscá-lo'), l: T('Los cazadores de Gharrak encontraron a uno de los nuestros con una muñeca en la mano. Quieren saber para qué la guardaba.', 'Gharrak\'s hunters found one of ours holding a doll. They want to know why it was being kept.', 'Os caçadores de Gharrak encontraram um dos nossos com uma boneca na mão. Querem saber para que a guardava.'),
        res: 'hierro', pay: T('Darles hierro para que callen', 'Give them iron to keep quiet', 'Dar ferro para que se calem'), no: T('Que se esconda', 'Tell them to hide', 'Mandar que se esconda'), sus: 10, out: 60 },
    }),
    caught(s, by, where, shut) {
      const q = AG.fates()[C().id] || AG.fates().aldric, c = Math.round((q.res === 'oro' ? 1 : 1.6) * AG.ransom(s) / 10) * 10, r = state.factions[state.player].res; s.np = (s.np || 0) + 1; SND.play('bad'); if (q.out) s.pr = [...(s.pr || []).filter(t => t > state.time), state.time + q.out];
      const pay = { t: `${q.pay} · ${c} ${({ oro: T('de oro', 'gold', 'de ouro'), piedra: T('de piedra', 'stone', 'de pedra'), madera: T('de madera', 'wood', 'de madeira'), hierro: T('de hierro', 'iron', 'de ferro') })[q.res]}`, d: T('Nada más se sabe. La sospecha sube 5.', 'Nothing more comes of it. Suspicion rises by 5.', 'Nada mais se sabe. A suspeita sobe 5.'), go: () => { if (r[q.res] < c) return; r[q.res] -= c; if (q.out) s.pr.pop(); AG.bump(s, 5, shut); renderBar(); } };
      const men = q.men ? Math.round(q.men * sc()) : 0, bits = [`${T('La sospecha sube', 'Suspicion rises by', 'A suspeita sobe')} ${q.sus}`]; if (q.out) bits.unshift(`${T('Tendrás uno menos durante', 'You will have one fewer for', 'Você terá um a menos por')} ${q.out} h`); if (q.op) bits.push(`${T('la opinión de los reinos sobre ti baja', 'every realm thinks less of you by', 'a opinião dos reinos sobre você cai')} ${q.op}`); if (men) bits.push(`${T('pierdes hasta', 'you lose up to', 'você perde até')} ${men} ${T('tropas', 'troops', 'tropas')}`);
      const no = { t: q.no, d: bits.map(b => b[0].toUpperCase() + b.slice(1) + '.').join(' '), go: () => {
        if (q.op) for (const f of FIDS) { const x = f !== state.player && f !== 'umbral' && state.factions[f] && state.factions[f].alive && rel(state.player, f); if (x) x.op = Math.max(-100, (x.op || 0) - q.op); }
        if (men) { const a = state.armies.filter(x => x.f === state.player && x.at !== null && !P(x.at).sea).sort((x, y) => landN(y.u) - landN(x.u))[0]; if (a) { let n = Math.min(men, Math.floor(landN(a.u) - 1)); for (const k of LANDU) { const m = Math.max(0, Math.min(n, Math.floor(a.u[k]))); a.u[k] -= m; n -= m; } state.dirty = true; } }
        AG.bump(s, q.sus, shut); } };
      scene({ title: q.t, sub: where, lines: [[by, q.l]], ch: r[q.res] >= c ? [pay, no] : [no] });
    },
    btn: (s, k, dis, cp) => [0, 1].map(f => `<button class="gbtn" data-cp="${cp}" data-k="${k}"${cp === 'send' ? f ? ' data-fast="1"' : '' : ` data-f="${f}"`} ${dis ? 'disabled' : ''}>${f ? T('Rápido', 'Quickly', 'Rápido') : T('Con cuidado', 'Carefully', 'Com cuidado')} · ${ico('oro')}${AG.price(s)} · ${fmtH(f ? AG.fast : AG.slow)}<br><small>${T('Sospecha', 'Suspicion', 'Suspeita')} +${f ? AG.sf : AG.ss} · ${T('riesgo', 'risk', 'risco')} ${AG.risk(s, f)} %</small></button>`).join(''),
    hint: () => T('Cada visita cuesta más que la anterior. El riesgo es que lo descubran y vuelva sin nada. Crece con la sospecha, que baja sola con las horas.', 'Each visit costs more than the last. The risk is being found out and coming back with nothing. It grows with suspicion, which fades by itself over time.', 'Cada visita custa mais que a anterior. O risco é ser descoberto e voltar sem nada. Cresce com a suspeita, que baixa sozinha com as horas.'),
  };
  const SHUT3 = () => T('Osric sospecha: cerró el palacio por un día y tus agentes tuvieron que huir.', 'Osric is suspicious: he locked down the palace for a day and your agents had to flee.', 'Osric desconfia: fechou o palácio por um dia e seus agentes tiveram que fugir.');
  function nightHtml() {
    const s = S(), free = agents() - s.ag.length - AG.jail(s), gold = state.factions.aldric.res.oro, lock = s.lock > state.time;
    return `<div class="cpin cpnight"><header><small>${T('Misión 3', 'Mission 3', 'Missão 3')}</small><h1>${T('Valcorona de noche', 'Valcorona by Night', 'Valcorona à noite')}</h1></header>
      <p>${T('Manda a los agentes de Edda a averiguar qué pasó con el rey. Con tres pruebas podrás entrar al despacho de tu padre. Cada visita levanta sospechas: si llegan a 100, Osric cierra el palacio.', 'Send Edda\'s agents to find out what happened to the king. With three pieces of evidence you can enter your father\'s study. Every visit raises suspicion: at 100, Osric locks down the palace.', 'Mande os agentes de Edda descobrir o que aconteceu com o rei. Com três provas você poderá entrar no gabinete do seu pai. Cada visita levanta suspeitas: se chegarem a 100, Osric fecha o palácio.')}</p>
      <div class="cpbars"><span>${T('Pruebas', 'Evidence', 'Provas')} <b>${Math.min(3, evN(s))}/3</b></span><span>${T('Agentes libres', 'Free agents', 'Agentes livres')} <b>${free}/${agents()}</b></span><span>${T('Sospecha', 'Suspicion', 'Suspeita')} <b>${Math.round(s.sus)}/100</b><i class="cpbar"><i style="width:${Math.min(100, s.sus)}%"></i></i></span></div>
      ${lock ? `<p class="cpwarn">${T('El palacio está cerrado. Se podrá volver a entrar en ', 'The palace is locked down. You can go back in ', 'O palácio está fechado. Dará para voltar em ')}${fmtH(s.lock - state.time)}.</p>` : ''}
      <div class="cppl">${Object.entries(PLACES()).map(([k, p]) => { const g = s.ag.find(a => a.k === k), got = s.ev[k], shut = p.office && evN(s) < 3, dis = lock || free < 1 || gold < AG.price(s) || shut;
        return `<article class="${got ? 'ok' : ''}${p.office ? ' off' : ''}"><h3>${esc(p.n)}</h3>${got ? `<p>${esc(p.r)}</p>` : g ? `<p class="go">${T('Un agente trabaja ahí. Vuelve en ', 'An agent is at work there. Back in ', 'Um agente trabalha ali. Volta em ')}${fmtH(Math.max(0, g.end - state.time))}.</p>` : `${p.office ? `<p>${shut ? T('Siempre hay luz. Hacen falta tres pruebas para saber qué buscar.', 'There is always a light on. You need three pieces of evidence to know what to look for.', 'Sempre há luz. São necessárias três provas para saber o que procurar.') : T('Edda sabe qué cajón abrir.', 'Edda knows which drawer to open.', 'Edda sabe qual gaveta abrir.')}</p>` : ''}<div class="btns">${AG.btn(s, k, dis, 'send')}</div>`}</article>`; }).join('')}</div>
      <p class="hint">${AG.hint()}</p>
      <div class="btns"><button class="btn" data-cp="close">${T('Volver al mapa', 'Back to the map', 'Voltar ao mapa')}</button></div></div>`;
  }
  const night = () => { SND.play('click'); box(nightHtml(), 'wide'); };
  function sendAgent(k, fast) {
    if (!AG.send(S(), k, fast, agents(), SHUT3())) return;
    box(nightHtml(), 'wide'); renderBar();
  }
  function tick3(s) {
    s.sus = Math.max(0, s.sus - 0.6);
    if (s.rob != null) { const a = state.armies.find(x => x.id === s.rob);
      if (a) s.at = a.at === null ? a.to : a.at;
      if (!a || state.time - s.t0 > 24 * 12) { s.rob = null; if (a) a.u = zero(); addRes({ oro: 80 });
        scene({ title: T('Los ladrones', 'The Thieves', 'Os ladrões'), sub: T('La tumba abierta', 'The Open Tomb', 'O túmulo aberto'), lines: [['ladron', T('¡No robamos nada! Nos pagaron por la llave, y no había llave. No había rey tampoco. Solo sal, hasta el borde.', 'We stole nothing! They paid us for the key, and there was no key. There was no king either. Only salt, up to the brim.', 'Não roubamos nada! Pagaram a gente pela chave, e não havia chave. Também não havia rei. Só sal, até a borda.')], ['maren', T('Todos preguntan por la llave. ¿Nadie pregunta dónde está el rey?', 'Everyone asks about the key. Does no one ask where the king is?', 'Todos perguntam pela chave. Ninguém pergunta onde está o rei?')]] }); } }
    for (const g of AG.back(s, 'edda', k => PLACES()[k].n, SHUT3())) {
      if (g.k === 'despacho') { s.letters = 1; continue; }
      const p = PLACES()[g.k]; s.ev[g.k] = 1; const n = evN(s);
      scene({ title: p.n, sub: p.ev ? `${T('Prueba', 'Evidence', 'Prova')} ${Math.min(n, 3)}/3` : T('Nada útil', 'Nothing useful', 'Nada útil'), lines: [['edda', p.r], ...(p.ev && n === 3 ? [['edda', T('Ya sabemos qué buscar: el cajón que tu padre no deja limpiar. Puedo entrar al despacho cuando lo ordenes.', 'Now we know what to look for: the drawer your father lets no one clean. I can enter the study whenever you say.', 'Agora sabemos o que procurar: a gaveta que o seu pai não deixa limpar. Posso entrar no gabinete quando você mandar.')]] : [])] });
    }
    if (s.letters) win3();
  }
  const LETTERS = () => [
    [T('Trolls de Grumvald', 'Trolls of Grumvald', 'Trolls de Grumvald'), T('«Murga: la ciénaga vuelve a ser de ustedes. Tu silla está tallada desde hace doscientos años.»', '"Murga: the swamp is yours again. Your chair was carved two hundred years ago."', '«Murga: o pântano volta a ser de vocês. A sua cadeira está talhada há duzentos anos.»')],
    [T('Gigantes de Hrimgard', 'Giants of Hrimgard', 'Gigantes de Hrimgard'), T('«Thrym: trae el frío. Sin hielo no hay cerradura nueva.»', '"Thrym: bring the cold. Without ice there is no new lock."', '«Thrym: traga o frio. Sem gelo não há fechadura nova.»')],
    [T('Centauros de Kethar', 'Centaurs of Kethar', 'Centauros de Kethar'), T('«Ayla: el día que ocupes tu silla, bajan las cercas de Aldric.»', '"Ayla: the day you take your chair, Aldric\'s fences come down."', '«Ayla: no dia em que você ocupar a sua cadeira, caem as cercas de Aldric.»')],
    [T('Tritones de Nerath', 'Tritons of Nerath', 'Tritões de Nerath'), T('«Thalass: les vamos a devolver las perlas. Todas.»', '"Thalass: we will give back the pearls. All of them."', '«Thalass: vamos devolver as pérolas. Todas.»')],
    [T('Gnomos de Tinkelhorn', 'Gnomes of Tinkelhorn', 'Gnomos de Tinkelhorn'), T('«Pipa: trae los planos verdaderos. Ya sé lo que les falta.»', '"Pipa: bring the true plans. I already know what they are missing."', '«Pipa: traga os planos verdadeiros. Já sei o que falta neles.»')],
    [T('Hadas de Brumalia', 'Fairies of Brumalia', 'Fadas de Brumalia'), T('«Selene: me voy esta noche a la puerta. Si oyes tres golpes, avísales que vengan a relevarme.»', '"Selene: I leave tonight for the door. If you hear three knocks, tell them to come and relieve me."', '«Selene: parto esta noite para a porta. Se ouvir três batidas, avise que venham me render.»')]];
  function win3() {
    learn('aldric', 1); C().cl.aldric = 1;
    scene({ title: T('El cajón de sal', 'The Salt Drawer', 'A gaveta de sal'), sub: T('Pista', 'Clue', 'Pista') + ' · ' + QS()[0].t, img: 'esc-cartas', lines: [
      ['edda', T('Otro cajón lleno de sal. Y debajo, esto: seis cartas con el sello del rey Aldemar. Ninguna salió de aquí.', 'Another drawer full of salt. And beneath it, this: six letters with King Aldemar\'s seal. Not one of them ever left this room.', 'Outra gaveta cheia de sal. E debaixo, isto: seis cartas com o selo do rei Aldemar. Nenhuma saiu daqui.')],
      ...LETTERS().map(l => [null, l[1], 0, l[0]]),
      ['maren', T('No murió de fiebre. Se fue vivo hacia el Cerrojo y pidió ayuda. Mi padre lo supo, y dejó que enterráramos sal.', 'He did not die of a fever. He left for the Lock alive and asked for help. My father knew, and let us bury salt.', 'Ele não morreu de febre. Partiu vivo para o Ferrolho e pediu ajuda. Meu pai soube, e deixou que enterrássemos sal.')]] }, () => startMission(4));
  }

  // --- misión 4
  function splitGuard(s) {
    const cap = pv('aldric'), out = state.armies.filter(a => a.f === 'aldric'); let n = zero();
    for (const a of out) for (const k of LANDU) { const t = Math.floor(a.u[k] / 2); a.u[k] -= t; n[k] += t; }
    const tot = landN(n), max = Math.round(30 * sc()), min = Math.round(18 * sc()); if (tot > max) for (const k of LANDU) n[k] = Math.round(n[k] * max / tot); if (landN(n) < min) n.lan += min - landN(n);
    const refuge = owned('aldric').filter(p => p.id !== cap.id).sort((a, b) => (GEO.adj[cap.id].includes(b.id) ? 1 : 0) - (GEO.adj[cap.id].includes(a.id) ? 1 : 0) || pdist(a, cap) - pdist(b, cap))[0];
    for (const a of out) if (a.at === cap.id || (a.at === null && a.to === cap.id)) { a.at = refuge.id; a.from = a.to = null; a.prog = 0; a.path = []; a.ord = []; ungar(a); }
    let me = state.armies.filter(a => a.f === 'aldric'), have = me.reduce((t, a) => t + landN(a.u), 0); const need = Math.round(landN(n) * 1.15); if (have < need) { const a = me.find(x => x.at === refuge.id) || army('aldric', refuge.id, {}); a.u.lan += Math.ceil((need - have) * 0.6); a.u.arq += Math.ceil((need - have) * 0.4); }
    state.factions.osric.alive = true; state.factions.osric.res = { grano: 400, madera: 0, hierro: 0, oro: 0, piedra: 0 };
    cap.owner = 'osric'; cap.queue = []; cap.siege = null; cap.b.muro = Math.min(cap.b.muro, 2); cap.wallDmg = 0; cap.breach = false; army('osric', cap.id, n, T('Guardia del Regente', 'The Regent\'s Guard', 'Guarda do Regente'));
    if (C().senna === 'vuelve') { s.senna = 1; C().rel.centauro = 'alianza'; army('aldric', refuge.id, { cab: 8 }, T('Jinetes de Senna', 'Senna\'s Riders', 'Cavaleiros de Senna')); }
    s.burn = state.time + 96; s.left = 6; ROADV++; state.dirty = true; tintDirty = true;
  }
  function tick4(s) {
    if (s.post && state.time >= s.post && !s.posted) { s.posted = 1; const p = pv('aldric'); if (p.owner === 'osric') { p.wallDmg = wallMax(p); p.breach = true; state.dirty = true; } toast(T('Edda abrió el portillo: las murallas de Valcorona ya no te frenan.', 'Edda opened the postern: the walls of Valcorona no longer stop you.', 'Edda abriu a poterna: as muralhas de Valcorona já não detêm você.'), 'good'); }
    if (s.posted) { const p = pv('aldric'); if (p.owner === 'osric' && !p.breach) { p.wallDmg = wallMax(p); p.breach = true; } }
    if (mine(pv('aldric'))) { const p = pv('aldric'); delete p.conq; state.armies = state.armies.filter(a => a.f !== 'osric'); return win4(s); }
    if (state.time >= s.burn) { s.left--; s.burn = state.time + 12; if (s.left <= 0) return fail(T('La última carta ardió antes de que llegaras al salón del trono. Nadie sabrá nunca lo que pidió el rey.', 'The last letter burned before you reached the throne room. No one will ever know what the king asked for.', 'A última carta queimou antes que você chegasse à sala do trono. Ninguém jamais saberá o que o rei pediu.')); toast(`${T('Arde una carta. Quedan ', 'A letter burns. Remaining: ', 'Uma carta arde. Restam ')}${s.left}.`, 'bad'); }
    if (!owned('aldric').length) fail(T('No te queda tierra ni guardia. Osric conserva el trono y el silencio.', 'You have no land and no guard left. Osric keeps the throne and the silence.', 'Você não tem mais terra nem guarda. Osric fica com o trono e com o silêncio.'));
  }
  const postCost = () => K.tar.grow({ oro: 120 });
  function postern() { const s = S(); if (s.post || !K.tar.pay(postCost())) return; s.post = state.time + 10; SND.play('coin'); toast(T('Edda entra a la ciudad. En unas horas abrirá el portillo.', 'Edda slips into the city. In a few hours she will open the postern.', 'Edda entra na cidade. Em algumas horas abrirá a poterna.'), 'good'); hud(true); renderBar(); }
  function win4(s) {
    const n = s.left; C().letters = n;
    scene({ title: T('El salón del trono', 'The Throne Room', 'A sala do trono'), sub: T('La guardia dividida', 'The Guard Divided', 'A guarda dividida'), img: 'esc-trono', lines: [
      [null, n === 6 ? T('Llegas antes que el fuego. Las seis cartas están sobre la mesa, intactas.', 'You get there before the fire. The six letters are on the table, untouched.', 'Você chega antes do fogo. As seis cartas estão sobre a mesa, intactas.') : `${T('Llegas entre el humo. Se salvaron ', 'You arrive through the smoke. Saved: ', 'Você chega em meio à fumaça. Salvaram-se ')}${n}${T(n === 1 ? ' carta.' : ' cartas.', n === 1 ? ' letter.' : ' letters.', n === 1 ? ' carta.' : ' cartas.')}`],
      ['osric', T('Una noche. Pensé que lo dejarían ahí una sola noche, y que volvería más razonable. Después nadie quiso ser el que abriera la puerta.', 'One night. I thought they would leave him there for a single night, and he would come back more reasonable. After that, no one wanted to be the one to open the door.', 'Uma noite. Pensei que o deixariam lá uma única noite, e que voltaria mais razoável. Depois ninguém quis ser quem abriria a porta.')],
      ['maren', T('Tú tenías las cartas.', 'You had the letters.', 'Você tinha as cartas.')],
      ['osric', T('Tenía un reino en calma. Si las entregas, los seis pueblos vendrán a pedir lo que se les prometió. Empezando por tus cercas.', 'I had a realm at peace. If you deliver them, the six peoples will come to claim what they were promised. Starting with your fences.', 'Eu tinha um reino em calma. Se você as entregar, os seis povos virão cobrar o que lhes foi prometido. A começar pelas suas cercas.')]],
      ch: [
        { t: T('Entregar las cartas', 'Deliver the letters', 'Entregar as cartas'), d: T('Las cercas bajan y pierdes el Cercado Alto. Tu padre va preso. Los centauros de Kethar pasan a ser tus aliados.', 'The fences come down and you lose Cercado Alto. Your father goes to prison. The centaurs of Kethar become your allies.', 'As cercas caem e você perde Cercado Alto. Seu pai vai preso. Os centauros de Kethar se tornam seus aliados.'), go: () => decide('entregar') },
        { t: T('Guardar las cartas', 'Keep the letters', 'Guardar as cartas'), d: T('Conservas toda tu tierra y la regencia, y las arcas de tu padre: +500 de oro. Las sillas siguen vacías, y ahora sabes por qué.', 'You keep all your land and the regency, and your father\'s coffers: +500 gold. The chairs stay empty, and now you know why.', 'Você mantém toda a sua terra e a regência, e os cofres do seu pai: +500 de ouro. As cadeiras continuam vazias, e agora você sabe por quê.'), go: () => decide('guardar') }] });
  }
  function decide(d) {
    const c = C(); c.dec = d; let l;
    if (d === 'entregar') {
      const p = pv('cerca'); for (const a of state.armies) if (a.f === 'aldric' && (a.at === p.id || a.to === p.id)) { a.at = campId('aldric'); a.from = a.to = null; a.prog = 0; a.path = []; a.atWall = null; }
      p.owner = 'centauro'; p.queue = []; delete p.conq; c.rel = { centauro: 'alianza' }; forceRel(); ROADV++;
      l = [[null, T('Los jinetes salen de Valcorona al amanecer, uno por cada carta. Esa misma tarde, en el Cercado Alto, tu gente y la de Kethar voltean las cercas a mano.', 'At dawn the riders leave Valcorona, one for each letter. That same afternoon, at Cercado Alto, your people and Kethar\'s pull down the fences by hand.', 'Ao amanhecer os cavaleiros partem de Valcorona, um para cada carta. Naquela mesma tarde, em Cercado Alto, a sua gente e a de Kethar derrubam as cercas com as mãos.')],
        ['ayla', T('Doscientos años esperando esta carta. Nosotros también guardamos una que no entregamos. Ven a Kethar, y te la leo.', 'Two hundred years we waited for this letter. We too have kept one we never delivered. Come to Kethar and I will read it to you.', 'Duzentos anos esperando esta carta. Nós também guardamos uma que não entregamos. Venha a Kethar e eu a leio para você.')],
        ['osric', T('Vas a perder el trono por esto.', 'You will lose the throne for this.', 'Você vai perder o trono por isso.')], ['maren', T('Nunca fue nuestro.', 'It was never ours.', 'Ele nunca foi nosso.')]];
    } else { addRes({ oro: 500 }); l = [[null, T('Vuelves a poner las cartas en el cajón y las cubres con sal. Al día siguiente, el Consejo te nombra regente.', 'You put the letters back in the drawer and cover them with salt. The next day, the Council names you regent.', 'Você devolve as cartas à gaveta e as cobre com sal. No dia seguinte, o Conselho a nomeia regente.')],
        ['osric', T('Ahora entiendes.', 'Now you understand.', 'Agora você entende.')], ['maren', T('No. Ahora soy igual que tú.', 'No. Now I am just like you.', 'Não. Agora sou igual a você.')], [null, T('En el salón del trono, seis sillas talladas siguen vacías contra la pared.', 'In the throne room, six carved chairs still stand empty against the wall.', 'Na sala do trono, seis cadeiras talhadas continuam vazias junto à parede.')]]; }
    const fin = () => { win({ letters: c.letters }); };
    scene({ title: d === 'entregar' ? T('Las cercas bajan', 'The Fences Come Down', 'As cercas caem') : T('Las sillas vacías', 'The Empty Chairs', 'As cadeiras vazias'), sub: T('Final', 'Ending', 'Final'), img: d === 'entregar' ? 'esc-entregar' : 'esc-guardar', lines: l }, () => d === 'entregar' ? (c.cl.centauro = 1, clueScene('centauro', 1, fin)) : fin());
  }

  // ---------- Reloj, fin y reintento ----------
  // la campaña quedó ganada: se guarda la decisión para seguir la historia después
  function win(extra) { const c = C(), o = ls(K_DONE) || {}; o[c.ctx ? 'larga_' + state.player : c.id] = { dec: c.dec, ...extra, day: Math.floor(state.time / 24) + 1, t: Date.now() }; ls(K_DONE, o); c.won = 1; state.dirty = true; tintDirty = true; renderAll(); checkEnd(); }
  function fail(why) { C().fail = why; checkEnd(); }
  function tick() {
    const c = C(); if (!c || state.over || open) { return; }
    if (!roam(c)) { if (c.won || c.fail) return; forceRel(); }
    // provincias con memoria: al tomarlas (después de elegir qué hacer con la ciudad) o al espiarlas
    const see = (state.factions[state.player].spy || {}).see || {};
    for (const k of Object.keys(CLUES())) { if (c.cl[k]) continue; const p = pv(k); if (!p) continue;
      if (p.owner === state.player && !p.conq && !(!roam(c) && (D().hush || []).includes(k))) { c.cl[k] = 1; if (k !== state.player) clueScene(k, p.mem === 'raze' ? 0 : p.mem === 'sack' ? 0.5 : 1); }
      else if (see[p.id] > state.time && !campShut(p.id)) { c.cl[k] = 1; clueScene(k, 1); } }
    if (c.open) CAMP.sucesos.cols();
    if (roam(c)) { CAMP.lock.tick(); if (c.long) CAMP.larga.tick(c); return; }
    D().tick(c.m, c.st); hud();
  }
  function campEnd() {
    const c = C();
    if (c.won) return state.over = { win: true, camp: 1, why: '' };
    if (!c.fail && !c.open) for (const f of FIDS) { const fs = state.factions[f]; if (fs.alive && f !== 'umbral' && f !== 'osric' && !owned(f).length) { if ((D().keep || []).includes(f)) continue; if (f === state.player) { c.fail = T('Perdiste toda tu tierra.', 'You have lost all your land.', 'Você perdeu toda a sua terra.'); break; } fs.alive = false; state.armies = state.armies.filter(a => a.f !== f); addLog(`${F[f].name}${_t(' ha caído. Su linaje se apaga.')}`, 'me'); } }
    if (!c.fail && c.m > 0) c.fail = D().lose(c.m, c.st) || c.fail;
    return c.fail ? state.over = { win: false, camp: 1, why: c.fail } : null;
  }
  const loseAldric = m => m < 4 && !mine(pv('aldric')) ? T('Valcorona cayó, y con ella el trono vacío que tu casa juró cuidar.', 'Valcorona has fallen, and with it the empty throne your house swore to guard.', 'Valcorona caiu, e com ela o trono vazio que a sua casa jurou guardar.') : '';
  function toMenu() { SND.play('click'); playing = false; state.speed = 0; hudOff(); showStart(); }
  function showCampEnd() {
    const ov = document.getElementById('overlay'), c = C(); hudOff(); ov.classList.remove('ovmenu'); ov.scrollTop = 0;
    if (!state.over.win) {
      ov.innerHTML = `<div class="card endcard lose"><h1>${_t('Derrota')}</h1><p class="lede">${esc(state.over.why)}</p><p class="hint">${T('Misión', 'Mission', 'Missão')} ${c.m} · ${esc(D().M()[c.m].t)}</p><div class="btns"><button class="btn" id="cpRetry">${T('Reintentar la misión', 'Retry the mission', 'Tentar a missão de novo')}</button><button class="ghost" id="cpMenu">${_t('Ir al menú principal')}</button></div></div>`;
      ov.hidden = false; ov.querySelector('#cpRetry').addEventListener('click', retry); ov.querySelector('#cpMenu').addEventListener('click', toMenu); return;
    }
    const nm = esc(F[state.player].name), E = D().end(c), card = x => `<article><small>${x[0]}</small><b>${esc(x[1])}</b><p>${esc(x[2])}</p></article>`;
    ov.innerHTML = `<div class="card endcard win cpend"><h1>${_t('Victoria')}</h1><p class="lede">${esc(E.lede)}</p>
      <div class="cpres">${[...E.cards, [T('Tablero de la verdad', 'Board of truth', 'Quadro da verdade'), `${clueN()} ${T('de', 'of', 'de')} 12`, E.board]].map(card).join('')}</div>
      ${endStatsHtml()}${E.over ? '' : `<p class="cpgoon">${T('Si sigues, se abre el resto del mapa: seis sillas vacías y una puerta que golpea sola.', 'If you go on, the rest of the map opens: six empty chairs and a door that knocks by itself.', 'Se continuar, abre-se o resto do mapa: seis cadeiras vazias e uma porta que bate sozinha.')}</p>`}
      <div class="btns">${E.over ? '' : `<button class="btn" id="cpLong">${T('Seguir con ', 'Go on with ', 'Continuar com ')}${nm}</button>`}<button class="${E.over ? 'btn' : 'ghost'}" id="cpOther">${E.over ? T('Empezar con otro reino', 'Start with another realm', 'Começar com outro reino') : T('Cerrar con la victoria y empezar con otro reino', 'Take the victory and start with another realm', 'Encerrar com a vitória e começar com outro reino')}</button><button class="ghost" id="cpBd">${T('Ver el tablero', 'See the board', 'Ver o quadro')}</button><button class="ghost" id="cpMenu">${_t('Ir al menú principal')}</button></div></div>`;
    ov.hidden = false; save();
    const go = ov.querySelector('#cpLong'); if (go) go.addEventListener('click', () => { SND.play('select'); ov.hidden = true; ov.innerHTML = ''; openWorld(); });
    ov.querySelector('#cpOther').addEventListener('click', () => { const was = state.player, done = ls(K_DONE) || {}, R = ROLES().filter(r => r.on && r.f !== was && !unpaid(r.f)), n = R.find(r => !done[r.f]) || R[0]; toMenu(); if (n) pick = n.f; screen(); });
    ov.querySelector('#cpBd').addEventListener('click', () => board(showCampEnd)); ov.querySelector('#cpMenu').addEventListener('click', toMenu);
  }
  function retry() { const s = ls(K_CP); SND.play('click'); if (!s || !s.camp || !worldIs(s.seed)) { toMenu(); return; } const g = state.gid; if(window.VALD_PROFILE?.rc&&!prepararGuardadoRc(s,'checkpoint',localStorage.getItem(K_CP),s.gid||g))return; state = s; state.gid = g; state.over = null; for (const a of state.armies) fixU(a.u); playing = true; selArmy = -1; selProv = -1; tintDirty = true; lastLogLen = -1; ROADV++; state.speed = window.VALD_PROFILE?.rc&&primerPasoRc.has(s)?0:startSpeed(); DISP.clear(); const ov = document.getElementById('overlay'); ov.hidden = true; ov.innerHTML = ''; camHome(); renderAll(); save(); hud(true); }

  // ---------- Seguir jugando: se abre el mundo entero ----------
  function openWorld() {
    const c = C(), w = D().world(c), base = ['aldric', 'varn', 'thalyr', 'eldwen', 'khardun', 'durnhal', 'myrr', 'saltmar'], pbs = ['centauro', 'troll', 'gigante', 'hada', 'gnomo'], d = state.time / 24;
    c.open = true; delete c.ban; delete c.free; c.zone = w.zone || c.zone; c.still = w.still || []; c.rel = {}; state.over = null; state.gid = newGid();
    state.won = ['corona', 'prestigio', 'objetivo']; // quedan dos caminos: la puerta y conquistar todas las capitales
    state.out = []; state.pueblos = {}; for (const p of [...pbs, 'triton', ...c.still]) state.pueblos[p] = p; syncPueblos();
    const pers = assignPers(); state.pers = state.pers || {};
    FIDS.forEach((f, i) => { if (!state.pers[f] && pers[f]) state.pers[f] = pers[f]; if (!state.factions[f]) state.factions[f] = { res: { grano: 260, madera: 220, hierro: 220, oro: 260, piedra: 160 }, alive: true, tech: {}, study: null }; if (state.timers.ai[f] == null) state.timers.ai[f] = 0.5 + i * 0.25; });
    for (let i = 0; i < FIDS.length; i++) for (let j = i + 1; j < FIDS.length; j++) { const k = relKey(FIDS[i], FIDS[j]); if (!state.rel[k]) { const um = FIDS[i] === 'umbral' || FIDS[j] === 'umbral'; state.rel[k] = { st: um ? 'guerra' : 'paz', since: state.time, op: um ? -100 : 10 - (w.fear && (FIDS[i] === state.player || FIDS[j] === state.player) ? w.fear : 0) }; } }
    for (const f in w.rel || {}) { const r = rel(state.player, f); if (r) { r.st = w.rel[f]; r.op = 60; } } for (const f of w.cold || []) { const r = rel(state.player, f); if (r) r.op = -40; }
    if (state.factions.antorcha) { state.factions.antorcha.alive = false; state.armies = state.armies.filter(a => a.f !== 'antorcha'); for (const p of owned('antorcha')) { p.owner = 'neutral'; wildMen(p); } } // los de las antorchas ya no están
    const zone = new Set(c.zone), free = p => p.owner === 'neutral' && !CWILD[p.id] && !zone.has(p.id) && p.terrain !== 'arrecife';
    const grow = (f, cap, n) => { const got = [cap.id]; own(f, cap.id, 1, { prod: 2, muro: 2, cuartel: 1, establo: 1, mercado: 1, puerto: cap.coast && RACE(f) === 'myrr' ? 1 : 0 });
      const mineIds = SEEDS.map((s, i) => i).filter(i => (SEEDS[i].cm || {}).own === f && !zone.has(i) && i !== cap.id && state.provs[i].owner === 'neutral' && pdist(state.provs[i], cap) < 1100).sort((a, b) => pdist(state.provs[a], cap) - pdist(state.provs[b], cap)).slice(0, 3);
      for (const i of mineIds) { own(f, i, 0, { cuartel: 1 }); got.push(i); }
      while (got.length < n) { const o = got.flatMap(i => GEO.adj[i]).filter(i => i < NL && !got.includes(i) && free(state.provs[i]) && !(f === 'umbral' && i === campId('cerrojo') && !isHuman(f))).sort((a, b) => pdist(state.provs[a], cap) - pdist(state.provs[b], cap))[0]; if (o === undefined) break; own(f, o); got.push(o); }
      const k = 1 + Math.min(1.2, d / 40); got.forEach((i, q) => army(f, i, q === 0 ? { lan: Math.round(9 * k), arq: Math.round(6 * k), cab: Math.round(3 * k) } : state.provs[i].city ? { lan: Math.round(4 * k), arq: Math.round(2 * k) } : { lan: 3, arq: 1 })); };
    const size = 5 + Math.min(5, Math.floor(d / 8));
    for (const f of [...base, ...pbs, 'umbral']) { const cap = pv(f); if (cap.owner === 'neutral') grow(f, cap, f === 'umbral' ? size + 2 : size); }
    const reef = state.player === 'triton' ? [] : state.provs.filter(p => p.terrain === 'arrecife'); reef.forEach((p, i) => { own('triton', p.id, i === 0, i === 0 ? { prod: 1, muro: 2, cuartel: 1, establo: 1 } : null); army('triton', p.id, i === 0 ? { lan: 10, arq: 7, cab: 3 } : { lan: 3, arq: 1 }); });
    state.umb = null; state.factions.umbral.alive = true;
    for (const p of state.provs) if (free(p)) wildMen(p, 1.3);
    CAMP.lock.start(); delete state.regs; ROADV++; VIS = null; visKey = ''; DISP.clear(); tintDirty = true; if (typeof BASE !== 'undefined') BASE.dirty = true; state.dirty = true; needFrame = true;
    const act2 = CAMP.larga.open(c, c.dec);
    addLog(T('Se abre el resto de Valdmora. Llega a la puerta o conquista todas las capitales.', 'The rest of Valdmora opens up. Reach the door or conquer every capital.', 'Abre-se o resto de Valdmora. Chegue à porta ou conquiste todas as capitais.'), 'me');
    lastLogLen = -1; cam.z = Math.max(zMin, isPhone() ? 0.25 : 0.4); const v = pv(D().home); centerOn(v.x, v.y); renderAll(); save(); state.speed = 0;
    SND.say('sillas');
    scene({ title: T('Las seis sillas', 'The Six Chairs', 'As seis cadeiras'), sub: T('Se abre el mapa entero', 'The Whole Map Opens', 'Abre-se o mapa inteiro'), img: 'esc-mesa-vacia', lines: [w.line, ...act2] }, () => { state.speed = startSpeed(); hud(true); renderAll(); save(); });
  }

  DEF.aldric = {
    me: 'maren', home: 'aldric', hush: ['aldric'], keep: ['osric'], setup, M, INTRO, start: startAldric, lose: loseAldric, goals: goalsAldric,
    place: () => T('en el centro de Valdmora', 'in the heart of Valdmora', 'no centro de Valdmora'),
    decName: d => d === 'entregar' ? T('entregar las cartas', 'deliver the letters', 'entregar as cartas') : T('guardar las cartas', 'keep the letters', 'guardar as cartas'),
    focus: (m, s) => m === 1 ? 'rey' : m === 2 ? 'cerca' : m === 3 ? s.at : 'aldric',
    tick: (m, s) => { if (m > 1) capTroops('varn', 40 + state.time / 24); [null, tick1, tick2, tick3, tick4][m](s); },
    acts: (c, s) => c.m === 3 ? [{ k: 'night', t: `${T('Valcorona de noche', 'Valcorona by Night', 'Valcorona à noite')}${s.ag.length ? ` · ${s.ag.length}` : ''}` }]
      : c.m === 4 && !s.post ? [{ k: 'post', dis: !K.tar.can(postCost()), t: `${T('Que Edda abra el portillo', 'Have Edda open the postern', 'Que Edda abra a poterna')} · ${K.tar.tag(postCost())}` }]
      : c.m === 1 && roadCity() >= 0 ? [K.tar.siege.btn(s.z = s.z || {}, roadCity())].map(a => ({ ...a, k: 'siege' })) : c.m === 2 && s.w < 3 ? [{ ...K.tar.fort.btn(s.z = s.z || {}, campId('cerca')), k: 'fort' }] : [],
    act: a => a === 'night' ? night() : a === 'post' ? postern() : a === 'siege' ? K.tar.siege.open(S().z, roadCity(), {}) : a === 'fort' ? K.tar.fort.open(S().z, campId('cerca'), M()[2].t) : 0,
    end: c => { const e = c.dec === 'entregar'; return { lede: `${ROLES()[0].t} · ${T('Campaña de Casa Aldric completa', 'House Aldric campaign complete', 'Campanha da Casa Aldric completa')}`, board: T('El rey salió vivo hacia el Cerrojo. ¿Dónde está?', 'The king left for the Lock alive. Where is he?', 'O rei partiu vivo para o Ferrolho. Onde ele está?'), cards: [
      [T('Tu decisión', 'Your decision', 'Sua decisão'), e ? T('Entregaste las cartas', 'You delivered the letters', 'Você entregou as cartas') : T('Guardaste las cartas', 'You kept the letters', 'Você guardou as cartas'), e ? T('Kethar es tu aliado.', 'Kethar is your ally.', 'Kethar é sua aliada.') : T('Conservas toda tu tierra.', 'You keep all your land.', 'Você mantém toda a sua terra.')],
      [T('Cartas salvadas', 'Letters saved', 'Cartas salvas'), `${c.letters} ${T('de', 'of', 'de')} 6`, T('Quedan guardadas para el resto de la historia.', 'They are kept for the rest of the story.', 'Ficam guardadas para o resto da história.')]] }; },
    world: () => ({ still: ['osric'], line: ['maren', T('El rey salió vivo por esa puerta y nadie fue a buscarlo. Si quiero saber por qué, voy a tener que preguntarle a cada reino.', 'The king went through that door alive and no one went to look for him. If I want to know why, I will have to ask every realm.', 'O rei passou vivo por aquela porta e ninguém foi procurá-lo. Se quero saber por quê, vou ter que perguntar a cada reino.')] }),
  };

  // ---------- Tarjeta de la misión ----------
  let card = null, cardH = '', mini = false, touched = 0;
  // en celular la misión es una ficha chica al lado del puesto: se abre al tocarla y se cierra sola a los 8 segundos o al tocar el mapa (Emiliano 2026-12-25)
  document.addEventListener('pointerdown', e => { if (!card || mini || !isPhone()) return; if (card.contains(e.target)) touched = Date.now(); else { mini = true; hud(true); } }, true);
  function place(chip) {
    const st = card.style, r = document.getElementById('rankBadge'), o = card.offsetParent; if (!isPhone() || !r || r.hidden || !r.offsetWidth || !o) { st.left = st.top = ''; return; }
    const q = r.getBoundingClientRect(), b = o.getBoundingClientRect(); st.left = chip ? `${Math.round(q.right - b.left + 8)}px` : ''; st.top = `${Math.round((chip ? q.top : q.bottom + 8) - b.top)}px`;
  }
  function goals() {
    const c = C(), s = c.st, g = [];
    if (roam(c) && c.long) return CAMP.larga.goals(c);
    if (roam(c)) { const caps = state.provs.filter(p => p.capital), m = caps.filter(mine).length; g.push({ t: `${T('Capitales conquistadas', 'Capitals conquered', 'Capitais conquistadas')}: ${m}/${caps.length}`, ok: 0 }, { t: `${T('Pistas del tablero', 'Clues on the board', 'Pistas do quadro')}: ${clueN()}/12`, ok: clueN() === 12 }, ...CAMP.lock.goal()); return g; }
    D().goals(c, s, g); return g;
  }
  function goalsAldric(c, s, g) {
    if (c.m === 1) { const r = roadIds(), lf = roadLeft(s), n = r.length - lf.length, miss = lf[0]; g.push({ t: `${T('Toma', 'Take', 'Tome')} ${cityN('rey')}`, ok: mine(pv('rey')), go: campId('rey') }, { t: `${T('Toma', 'Take', 'Tome')} ${cityN('oeste')}`, ok: mine(pv('oeste')), go: campId('oeste') }, { t: `${T('Abre el camino entre las dos y Valcorona: provincias', 'Open the road between them and Valcorona: provinces', 'Abra a estrada entre as duas e Valcorona: províncias')} ${n}/${r.length}`, ok: n === r.length, go: miss }); }
    if (c.m === 2) { g.push({ t: `${T('Resiste los ataques de Kethar', 'Withstand the attacks from Kethar', 'Resista aos ataques de Kethar')}: ${s.w}/3`, ok: s.w >= 3, go: campId('cerca') });
      if (s.lost) g.push({ t: `${T('¡Recupera el Cercado Alto! Quedan ', 'Win back Cercado Alto! Time left: ', 'Retome Cercado Alto! Restam ')}${fmtH(Math.max(0, ease(30) - state.time + s.lost))}`, bad: 1, go: campId('cerca') }); else if (s.a != null) g.push({ t: T('Los centauros están atacando', 'The centaurs are attacking', 'Os centauros estão atacando'), bad: 1, go: campId('cerca') }); else if (s.w < 3) g.push({ t: `${T('Próximo ataque en ', 'Next attack in ', 'Próximo ataque em ')}${fmtH(Math.max(0, s.next - state.time))}`, info: 1 }); }
    if (c.m === 3) { g.push({ t: s.rob != null ? `${T('Derrota a los ladrones, acampados en ', 'Defeat the thieves, camped in ', 'Derrote os ladrões, acampados em ')}${P(s.at).name}` : T('Derrota a los ladrones', 'Defeat the thieves', 'Derrote os ladrões'), ok: s.rob == null, go: s.at }, { t: `${T('Reúne pruebas en Valcorona', 'Gather evidence in Valcorona', 'Reúna provas em Valcorona')}: ${Math.min(3, evN(s))}/3`, ok: evN(s) >= 3 }, { t: T('Entra al despacho del regente', 'Enter the regent\'s study', 'Entre no gabinete do regente'), ok: !!s.letters }); }
    if (c.m === 4) { g.push({ t: T('Recupera Valcorona antes que el fuego', 'Retake Valcorona before the fire does its work', 'Retome Valcorona antes do fogo'), ok: 0, go: campId('aldric') }, { t: `${T('Cartas a salvo', 'Letters safe', 'Cartas a salvo')}: ${s.left}/6 · ${s.left === 6 ? T('el fuego llega en ', 'the fire reaches them in ', 'o fogo chega em ') : T('la próxima arde en ', 'the next one burns in ', 'a próxima arde em ')}${fmtH(Math.max(0, s.burn - state.time))}`, bad: s.burn - state.time < 24 || s.left < 6, info: 1 }); if (s.post && !s.posted) g.push({ t: `${T('Edda abre el portillo en ', 'Edda opens the postern in ', 'Edda abre a poterna em ')}${fmtH(Math.max(0, s.post - state.time))}`, info: 1 }); }
  }
  function hudOff() { if (card) card.hidden = true; }
  function hud(force) {
    if (!card) { card = document.createElement('div'); card.id = 'campCard'; card.className = 'frame'; (document.getElementById('tut') || document.body).insertAdjacentElement('afterend', card); mini = isPhone(); card.addEventListener('click', e => { const b = e.target.closest('[data-cc]'); if (!b) return; const a = b.dataset.cc; e.stopPropagation();
      touched = Date.now(); if (a === 'min') { mini = !mini; SND.play('click'); hud(true); } else if (a === 'go') { SND.play('click'); focus(+b.dataset.p); if (isPhone()) { mini = true; hud(true); } } else if (a === 'board') board(); else if (roam(C())) CAMP.larga.act(a); else D().act(a); }); }
    const on = playing && state && state.camp && CAMPW && !state.over && !NET && (state.camp.m > 0 || state.camp.open); card.hidden = !on; if (!on) return;
    const c = C(), s = c.st, g = goals(), next = g.find(x => !x.ok && !x.info) || g[0], ttl = roam(c) && c.long ? T('Valdmora abierta', 'All of Valdmora', 'Valdmora aberta') : roam(c) ? T('Conquistar todo', 'Conquer it all', 'Conquistar tudo') : `${c.m}/4 · ${D().M()[c.m].t}`;
    const acts = roam(c) && !c.long ? '' : (roam(c) ? CAMP.larga.acts(c) : D().acts(c, s)).filter(a => !mini || a.keep).map(a => `<button class="btn" data-cc="${a.k}" ${a.dis ? 'disabled' : ''}>${a.t}</button>${a.d ? `<small class="ccd">${esc(a.d)}</small>` : ''}`).join('');
    const h = `<div class="cch"><b>${esc(ttl)}</b><button data-cc="board" title="${T('Tablero de la verdad', 'Board of truth', 'Quadro da verdade')}">${ico('scroll')}</button><button data-cc="min" aria-label="${mini ? T('Desplegar', 'Expand', 'Expandir') : T('Plegar', 'Collapse', 'Recolher')}">${mini ? '▸' : '▾'}</button></div>`
      + (mini ? `<button class="ccone${next.bad ? ' bad' : ''}" data-cc="${next.go != null ? 'go' : 'min'}" data-p="${next.go}">${esc(next.t)}</button>${acts}` : `<ul>${g.map(x => `<li class="${x.ok ? 'ok' : x.bad ? 'bad' : x.info ? 'info' : ''}">${x.go != null && !x.ok ? `<button data-cc="go" data-p="${x.go}">${esc(x.t)}</button>` : `<span>${esc(x.t)}</span>`}</li>`).join('')}</ul>${acts}`);
    if (!mini && isPhone() && Date.now() - touched > 8000) mini = true;
    const chip = mini && isPhone(), lb = !roam(c) ? `${T('Misión', 'Mission', 'Missão')} ${c.m}/4` : c.long ? `${T('Sillas', 'Chairs', 'Cadeiras')} ${CAMP.larga.done().length}/6` : ttl;
    const w = chip ? `<button class="ccchip${next.bad ? ' bad' : ''}" data-cc="min" title="${esc(ttl)}">${ico('scroll')}<b>${esc(lb)}</b>${/data-cc="[^"]+" >/.test(acts) && !roam(c) ? '<i></i>' : ''}</button>` : h; // el punto avisa que hay una acción para usar
    if (w !== cardH || force) { cardH = w; card.classList.toggle('ccmini', mini); card.classList.toggle('chip', chip); card.innerHTML = w; }
    place(chip);
  }
  setInterval(() => { try { if (typeof state === 'undefined' || !state) return; const ov = document.getElementById('overlay'); if (playing && state.camp && CAMPW && ov && ov.hidden) { hud(); if (open && el && !el.hidden && !cur && el.querySelector('.cpnight')) { /* el tiempo está detenido mientras se decide */ } } else hudOff(); } catch (e) { console.error(e); } }, 400);

  const css = document.createElement('style'); css.textContent = `
#campOv{position:fixed;inset:0;z-index:19;display:flex;align-items:flex-end;justify-content:center;overflow:auto;padding:max(16px,env(safe-area-inset-top,0px)) 16px max(20px,env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(9,6,4,.35),rgba(9,6,4,.82));color:var(--parch);font-family:var(--f-body)}
#campOv[hidden],#campCard[hidden]{display:none}
#campOv .btn,#campCard>.btn{font-family:var(--f-body);font-weight:700;font-size:16px;padding:11px 22px;border-radius:6px;border:1px solid #f3d27a;background:linear-gradient(#e9c062,#a8792a);color:#2a1a06;cursor:pointer}#campOv .btn:hover,#campCard>.btn:hover{filter:brightness(1.1)}#campCard>.btn:disabled{filter:grayscale(.7) brightness(.7);cursor:default}
#campOv .ghost{font-family:var(--f-body);font-size:15px;padding:11px 18px;border-radius:6px;border:1px solid rgba(233,192,98,.6);background:rgba(20,16,10,.6);color:#f0dfb6;cursor:pointer}
#campOv .gbtn{font-family:var(--f-body);font-size:14px;padding:8px 11px;border-radius:6px;border:1px solid var(--gold-dim);background:linear-gradient(#4b3b27,#2a2015);color:var(--parch);cursor:pointer}#campOv .gbtn:hover{border-color:var(--gold)}#campOv .gbtn:disabled{opacity:.45;cursor:default}
#campOv.wide{align-items:flex-start;background:rgba(9,6,4,.84)}
.cpin{box-sizing:border-box;width:100%;max-width:860px;margin:auto auto 0;padding:20px 24px;background:linear-gradient(180deg,#2f261b,#1b150f);border:1px solid var(--gold-dim);border-radius:10px;box-shadow:0 18px 60px rgba(0,0,0,.7);display:flex;flex-direction:column;gap:14px}
#campOv.wide .cpin{margin:auto;max-width:1020px}
.cpin h1{margin:0;font-size:clamp(24px,4.4vw,36px);line-height:1.1;color:var(--gold)}.cpin header small{display:block;font-size:14px;color:var(--parch-dim);margin-bottom:2px}
.cpin p{margin:0;font-size:17px;line-height:1.5}.cpin .hint{font-size:14px;color:var(--parch-dim)}
.cpscene.has{max-width:980px}.cpart{display:block;width:calc(100% + 48px);margin:-20px -24px 0;height:min(46vh,430px);object-fit:cover;border-radius:9px 9px 0 0;border-bottom:1px solid var(--gold-dim)}
.cptalk{display:flex;gap:18px;align-items:center;min-height:128px}.cptalk.me{flex-direction:row-reverse}
.cppic{flex:none;width:118px;height:132px;object-fit:cover;object-position:50% 18%;border-radius:8px;border:2px solid var(--gold-dim);background:#120d08}
.cptx{flex:1;min-width:0}.cptx b{display:block;color:var(--gold);font-size:18px}.cptx small{display:block;font-size:13.5px;color:var(--parch-dim);margin-bottom:6px}.cptx p{font-size:clamp(17px,2.1vw,20px)}
.cptalk.nar{min-height:96px}.cptalk.nar p{color:#f3e7c8}
.cpin .btns{justify-content:flex-end}
.cpch{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cpch button{padding:14px 16px;text-align:left;border:1px solid var(--gold-dim);border-radius:8px;background:linear-gradient(#3b2f20,#221a11);color:var(--parch);font-family:inherit;cursor:pointer}.cpch button:hover,.cpch button:focus-visible{border-color:var(--gold);background:linear-gradient(#4b3b27,#2a2015)}
.cpch b{display:block;font-size:18px;color:var(--gold);margin-bottom:5px}.cpch small{font-size:15px;line-height:1.42;color:var(--parch)}
.cpbars{display:flex;flex-wrap:wrap;gap:8px 24px;font-size:16px}.cpbars b{color:var(--gold)}.cpbar{display:inline-block;vertical-align:middle;width:110px;height:8px;margin-left:8px;border-radius:4px;background:rgba(0,0,0,.5);overflow:hidden}.cpbar i{display:block;height:100%;background:linear-gradient(90deg,#c9a24a,#c4513a)}
.cppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.cppl article{padding:12px 14px;border:1px solid rgba(160,122,60,.45);border-radius:8px;background:rgba(0,0,0,.25)}.cppl h3{margin:0 0 6px;font-size:17px;color:var(--parch)}.cppl p{font-size:15px;line-height:1.42}.cppl .ok{border-color:#7ea35c}.cppl .off{border-color:var(--gold)}.cppl .go{color:var(--gold)}.cppl .btns{justify-content:flex-start;margin-top:4px}.cppl .btns .ic{width:15px;height:15px;vertical-align:-3px}.cppl .off .btns{margin-top:8px}
.cpwarn{color:#ef8f75}
.cpboard .cplede{margin:0 0 12px;font-family:var(--f-body);font-style:normal;font-size:17px;line-height:1.5;max-width:70ch}.cpin .hint,.cpcard .hint{font-family:var(--f-body);font-style:normal}
.cpboard h2{margin:0 0 8px;font-size:20px;color:var(--gold)}.cpcount{font-size:17px}.cpcount b{font-size:24px;color:var(--gold)}.cpq{margin-top:6px}
.cpcl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.cpcl article{padding:12px 14px;border:1px dashed rgba(160,122,60,.4);border-radius:8px;color:var(--parch-dim)}.cpcl article.on{border:1px solid var(--gold-dim);background:rgba(0,0,0,.28);color:var(--parch)}.cpcl h3{margin:0 0 5px;font-size:16.5px}.cpcl p{margin:0 0 6px;font-size:15px;line-height:1.42}.cpcl .pr{color:var(--gold)}.cpcl .pr.no{color:#ef8f75}.cpth{display:block;width:calc(100% + 28px);margin:-12px -14px 10px;aspect-ratio:16/9;object-fit:cover;border-radius:7px 7px 0 0}
#campCard{position:absolute;left:max(12px,env(safe-area-inset-left,0px));top:126px;z-index:8;width:min(318px,calc(100% - 84px));padding:9px 12px 11px;color:var(--parch);font-size:14.5px;line-height:1.38}
.cch{display:flex;align-items:center;gap:6px}.cch b{flex:1;min-width:0;color:var(--gold);font-size:15.5px}.cch button{flex:none;width:28px;height:28px;padding:0;display:grid;place-items:center;background:none;border:0;color:var(--gold);cursor:pointer;font-size:14px}.cch .ic{width:18px;height:18px}
#campCard ul{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:5px}#campCard li{position:relative;padding-left:20px}#campCard li:before{content:'';position:absolute;left:2px;top:5px;width:9px;height:9px;border:1.5px solid var(--gold);border-radius:50%}#campCard li.ok{color:var(--parch-dim)}#campCard li.ok:before{background:#8fc36a;border-color:#8fc36a}#campCard li.info:before{display:none}#campCard li.bad,.ccone.bad{color:#f2a08a}#campCard li button,.ccone{padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(232,192,106,.45);text-underline-offset:3px}
#campCard>.btn{width:100%;margin-top:10px;padding:9px 12px;font-size:14.5px}#campCard .ccd{display:block;margin-top:4px;font-size:13px;line-height:1.35;color:var(--parch-dim)}#campCard>.btn .ic{width:16px;height:16px;vertical-align:-3px}.ccone{display:block;width:100%;padding:2px 0 0}
.card.cpcard{max-width:1180px;width:min(1180px,94vw)}.cpgrid2{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:20px;min-height:0;flex:1}
.cpfac{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;align-content:start;overflow-y:auto;max-height:calc(96vh - 110px);padding:2px}.cpfac .kcard{aspect-ratio:auto;height:clamp(74px,calc((96vh - 170px) / 5.2),142px)}.cpf.soon:not(.on) img{filter:saturate(.45) brightness(.62)}.cpcard .btns .btn:disabled{filter:grayscale(.85) brightness(.55);box-shadow:none;cursor:default}.cpf.on{border-color:var(--gold);box-shadow:0 0 0 2px rgba(232,192,106,.35)}
.cpst{position:absolute;right:5px;top:5px;padding:2px 7px;border-radius:9px;background:rgba(14,10,6,.86);border:1px solid var(--gold);color:var(--gold);font-size:12px;font-weight:700}.cpst.ok{border-color:#8fc36a;color:#a9d889}
.cpside{display:flex;flex-direction:column;gap:12px;min-height:0;max-height:calc(96vh - 110px)}#cpDet{overflow-y:auto;min-height:0}#cpDet h4{margin:12px 0 2px;font-size:14px;color:var(--gold);letter-spacing:.02em}#cpDet p{margin:0 0 6px;font-size:16px;line-height:1.48}#cpDet .cpwho{font-size:18px;font-weight:700}#cpDet .cpask{margin:12px 0;padding:10px 14px;border-left:3px solid var(--gold);background:rgba(0,0,0,.24);font-size:18px}#cpDet .hint{font-size:14px;margin-top:8px}
.cphead{display:flex;gap:14px;align-items:center}.cphead img{width:104px;height:104px;object-fit:cover;object-position:50% 22%;border-radius:8px;border:1px solid var(--gold-dim)}.cphead small{font-size:14px;color:var(--parch-dim)}.cphead h2{margin:2px 0 0;font-size:clamp(22px,2.6vw,30px);line-height:1.12;color:var(--gold)}
.cpres{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;width:100%}.cpres article{padding:12px 14px;border:1px solid var(--gold-dim);border-radius:8px;background:rgba(10,7,4,.72);text-align:left}.cpres small{color:var(--parch-dim);font-size:13.5px}.cpres b{display:block;font-size:19px;color:var(--gold)}.cpres p{margin:4px 0 0;font-size:15px}.cpgoon{font-size:16.5px;line-height:1.45}
#campCard.chip{width:auto;padding:0}.ccchip{display:flex;align-items:center;gap:6px;height:32px;padding:0 11px 0 8px;border:0;background:none;color:var(--gold);font:700 14px var(--f-body);cursor:pointer}.ccchip .ic{width:17px;height:17px}.ccchip.bad{color:#f2a08a}.ccchip i{width:9px;height:9px;border-radius:50%;background:#ffce5c}
@media (max-width:760px),(max-height:520px){#campOv{padding:10px 10px max(12px,env(safe-area-inset-bottom,0px))}.cpin{padding:16px;gap:12px}.cpart{width:calc(100% + 32px);margin:-16px -16px 0;height:min(34vh,260px)}.pick .cpart{height:19vh}.pick .cppic{width:60px;height:70px}.pick header small{display:none}.cpch button{padding:11px 13px}.cptalk{gap:12px;align-items:flex-start;min-height:0}.cppic{width:78px;height:92px}.cpch{grid-template-columns:1fr}.cpres{grid-template-columns:1fr}.cpgrid2{display:flex;flex-direction:column}.cpfac{max-height:none;overflow:visible;grid-template-columns:repeat(3,1fr)}.cpfac .kcard{height:92px}.cpfac .kname{font-size:12px}.cpfac .kname{max-width:100%;box-sizing:border-box;white-space:normal;font-size:11px;line-height:1.1;padding:3px 4px}.cpst:not(.ok){display:none}.cpst.ok{font-size:10.5px;padding:1px 5px}.cpside{max-height:none}#cpDet{overflow:visible}.card.cpcard{max-height:none}.cpside .btns{position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,var(--iron-2) 30%)}#campCard{top:calc(118px + env(safe-area-inset-top,0px));font-size:14px;padding:6px 10px 8px}.cch b{font-size:14px}}
`; document.head.appendChild(css);

  // lo que usan los archivos de las otras campañas
  const face = k => { const w = CAST()[k]; return w ? art('ret-' + (w.img || k), 'cppic') || (w.p && PORTRAIT[w.p] ? `<img class="cppic" src="${PORTRAIT[w.p]}" alt="" draggable="false">` : '') : ''; };
  const K = { AG, ease, calm, T, C, S, pv, mine, cityN, sc, link, zoneOf, own, army, blank, wildMen, scene, clueScene, learn, box, close, fail, win, focus, forceRel, home, capTroops, addRes, startMission, hud, pvId: k => campId(k), art, face,
    toastBad: t => { toast(t, 'bad'); addLog(t, 'bad', state.player); }, toastGood: t => toast(t, 'good'),
    redraw: () => { tintDirty = true; if (typeof BASE !== 'undefined') BASE.dirty = true; state.dirty = true; needFrame = true; } };
  function add(mk) { const d = mk(K); DEF[d.id] = d; for (const a of d.art || []) HAVE.add(a); Object.assign(ALIAS, d.alias || {}); if (d.css) css.textContent += d.css; }
  window.CAMP = { add, kit: K, castOf: k => k ? CAST()[k] : null, pow: (f, p) => { const d = D(); return !roam(state.camp) && d.pow ? d.pow(f, p) : 1; }, swamp: f => { const d = D(); return !roam(state.camp) && d.swamp ? d.swamp(f) : 0; }, draw: x => { const d = D(); if (!roam(state.camp) && d.draw) d.draw(x); }, screen, tick, checkEnd: campEnd, showEnd: showCampEnd, busy: () => open, board, hud, truth, protag, have: l => l.forEach(x => HAVE.add(x)), clues: () => Object.keys(CLUES()), _: { startMission, setup, begin, intro, openWorld, night, sendAgent, goals, close, next: nextLine, state: () => ({ open, cur }), def: () => D() } };
})();
