// «La marcha»: el video que une las seis sillas con el capítulo final (Emiliano 2026-12-28: «no se entiende la transición… tal vez un pequeño video»).
// Usa el reproductor de la introducción (campana/intro/intro.js) y se arma con la partida: qué pueblos vienen, desde dónde marcha cada uno y qué sabe el jugador.
// Los tiempos van en segundos y siguen a la música (campana/intro/marcha-musica.mp3): la suma de las escenas tiene que dar 98.
// Voz: Riko (Gemini TTS), una pista por idioma con todas las frases; VOZ dice dónde empieza cada una y cuánto dura, y el reproductor las suelta según qué escenas tocan. La música ya viene más baja donde habla. Música, voz y mapas de relieve: coronas/campana/marcha en la carpeta del proyecto.
(() => {
  'use strict';
  const T = CAMP.kit.T, I = n => ({ img: `../img/${n}.webp`, prof: `prof/${n}.png` });
  // el mapa de fondo: qué rectángulo del mundo muestra img/marcha-mapa.webp
  const MAP = { x: 0, y: 500, w: 7200, h: 4050 };
  const VOZ = {
    en: {cartas: [0, 5], pueblos: [5.6, 2.61], troll: [8.81, 2.5], centauro: [11.91, 2.64], triton: [15.15, 2.36], gigante: [18.11, 2.91], gnomo: [21.62, 2.72], hada: [24.94, 2.68], hogueras: [28.22, 4.86], reino: [33.68, 5.24], cerca: [39.52, 3.72], marchar: [43.84, 2.61], camino: [47.05, 4.11], atras: [51.76, 4.5], mejores: [56.86, 2.15], todos: [59.61, 2.69], cerrojo: [62.9, 3.35], golpea: [66.85, 3.32], rey: [70.77, 5.32], sabes: [76.69, 1.94], nadie: [79.23, 2.66], resistir: [82.49, 4.28], llave: [87.37, 3.33]},
    es: {cartas: [0, 4.54], pueblos: [5.14, 3.61], troll: [9.35, 2.88], centauro: [12.83, 2.98], triton: [16.41, 2.87], gigante: [19.88, 2.84], gnomo: [23.32, 3.19], hada: [27.11, 2.92], hogueras: [30.63, 5.13], reino: [36.36, 5.18], cerca: [42.14, 4.1], marchar: [46.84, 2.67], camino: [50.11, 4.18], atras: [54.89, 3.8], mejores: [59.29, 2.45], todos: [62.34, 2.01], cerrojo: [64.95, 4.08], golpea: [69.63, 2.9], rey: [73.13, 3.75], sabes: [77.48, 1.81], nadie: [79.89, 1.95], resistir: [82.44, 4.18], llave: [87.22, 3.24]},
    pt: {cartas: [0, 5.26], pueblos: [5.86, 3.08], troll: [9.54, 2.69], centauro: [12.83, 2.77], triton: [16.2, 2.53], gigante: [19.33, 2.96], gnomo: [22.89, 2.82], hada: [26.31, 2.62], hogueras: [29.53, 4.53], reino: [34.66, 5.31], cerca: [40.57, 3.35], marchar: [44.52, 2.49], camino: [47.61, 3.74], atras: [51.95, 3.96], mejores: [56.51, 2.64], todos: [59.75, 2.21], cerrojo: [62.56, 3.66], golpea: [66.82, 2.44], rey: [69.86, 4.02], sabes: [74.48, 1.96], nadie: [77.04, 2.26], resistir: [79.9, 4.92], llave: [85.419, 3.25]},
  };
  const PUEBLO = {
    troll: { ...I('esc-lodo'), cam: [[.4, .5, 1.1], [.66, .48, 1.32]], alto: [.35, .68], p: { niebla: 1, brasa: 20 }, t: () => T('Los trolls salen de la ciénaga.', 'The trolls leave their swamp.', 'Os trolls saem do pântano.') },
    centauro: { ...I('esc-cerca'), cam: [[.6, .5, 1.3], [.5, .48, 1.08]], alto: [.7, .5], p: { polvo: 90 }, t: () => T('Los centauros cruzan la estepa.', 'The centaurs cross the steppe.', 'Os centauros cruzam a estepe.') },
    triton: { ...I('esc-voces'), cam: [[.45, .5, 1.1], [.66, .42, 1.34]], alto: [.4, .66], p: { polvo: 90 }, t: () => T('Los tritones dejan el mar.', 'The tritons leave the sea.', 'Os tritões deixam o mar.') },
    gigante: { ...I('esc-invierno'), cam: [[.34, .4, 1.34], [.5, .5, 1.08]], alto: [.3, .5], p: { nieve: 140 }, t: () => T('Los gigantes bajan con el invierno.', 'The giants come down with the winter.', 'Os gigantes descem com o inverno.') },
    gnomo: { ...I('esc-taller'), cam: [[.6, .5, 1.1], [.5, .46, 1.34]], alto: [.7, .5], p: { polvo: 60, brasa: 20 }, t: () => T('Los gnomos traen sus herramientas.', 'The gnomes bring their tools.', 'Os gnomos trazem as suas ferramentas.') },
    hada: { ...I('esc-bosque'), cam: [[.4, .5, 1.1], [.62, .4, 1.36]], alto: [.4, .64], p: { polvo: 130 }, t: () => T('Las hadas salen de la niebla.', 'The fairies step out of the mist.', 'As fadas saem da névoa.') },
  };
  // camino por tierra (y por mar si no hay otro) entre dos provincias, como puntos del mapa
  function way(a, b) {
    const from = new Map([[a, -1]]), cost = new Map([[a, 0]]), q = [a];
    while (q.length) { q.sort((x, y) => cost.get(x) - cost.get(y)); const i = q.shift(); if (i === b) break;
      for (const n of GEO.adj[i]) { if (n < NL && CWILD[n]) continue; const d = cost.get(i) + pdist(P(i), P(n)) * (n >= NL || i >= NL ? 2.5 : 1); if (d < (cost.get(n) ?? 1e9)) { cost.set(n, d); from.set(n, i); if (!q.includes(n)) q.push(n); } } }
    const o = []; if (!from.has(b)) return o; for (let c = b; c !== -1; c = from.get(c)) o.unshift([(P(c).x - MAP.x) / MAP.w, (P(c).y - MAP.y) / MAP.h]);
    for (let k = 1; k < o.length; k++) { while (o[k][0] - o[k - 1][0] > .5 * W / MAP.w) o[k][0] -= W / MAP.w; while (o[k - 1][0] - o[k][0] > .5 * W / MAP.w) o[k][0] += W / MAP.w; } // el mundo da la vuelta por los costados
    if (o.length && Math.abs(o[o.length - 1][0] - .5) > .5) { const s = Math.round((P(b).x - MAP.x) / W) * W / MAP.w, d = (P(b).x - MAP.x) / MAP.w - o[o.length - 1][0]; for (const p of o) p[0] += d; }
    return o;
  }
  const rgb = f => `rgb(${(F[f] || PUEBLOS[f]).rgb.join(',')})`;
  // dibuja las marchas avanzando hacia el Hito y los nombres de los tres lugares
  function rutas(x) {
    const to = campId('hito'), own = owned(x.f).find(p => p.capital) || owned(x.f)[0], L = [];
    if (own) L.push({ f: x.f, w: 1.7, p: way(own.id, to) });
    for (const f of x.s) { if (f === x.f) continue; const c = campId(f); if (c >= 0) L.push({ f, w: 1, p: way(c, to) }); }
    const pin = [['hito', 'Hito del Este', 1], ['ultima', T('Última Luz', 'Última Luz', 'Última Luz'), -1], ['cerrojo', T('Gran Cerrojo', 'Great Lock', 'Grande Ferrolho'), 1]].map(([k, n, s]) => ({ x: (P(campId(k)).x - MAP.x) / MAP.w, y: (P(campId(k)).y - MAP.y) / MAP.h, n, s, k }));
    return (g, q, t, a, u) => {
      g.lineCap = g.lineJoin = 'round';
      L.forEach((r, j) => {
        if (r.p.length < 2) return; const S = r.p.map(p => q(p[0], p[1])), len = S.map((p, i) => i ? Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]) : 0), tot = len.reduce((s, v) => s + v, 0), k = Math.min(1, Math.max(0, (t - .8 - j * .25) / 6.4)); let left = tot * (1 - Math.pow(1 - k, 1.6)); if (left <= 0) return;
        const path = new Path2D(); path.moveTo(...S[0]); let tip = S[0]; for (let i = 1; i < S.length && left > 0; i++) { const f = Math.min(1, left / (len[i] || 1)); tip = [S[i - 1][0] + (S[i][0] - S[i - 1][0]) * f, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * f]; path.lineTo(...tip); left -= len[i]; }
        g.globalAlpha = a * .85; g.strokeStyle = 'rgba(24,14,6,.85)'; g.lineWidth = 7.5 * u * r.w; g.stroke(path); g.globalAlpha = a; g.strokeStyle = rgb(r.f); g.lineWidth = 4 * u * r.w; g.stroke(path);
        g.fillStyle = '#fff3d6'; g.strokeStyle = rgb(r.f); g.lineWidth = 3 * u; g.beginPath(); g.arc(tip[0], tip[1], 6.5 * u * r.w, 0, 7); g.fill(); g.stroke();
      });
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const m of pin) { const [X, Y] = q(m.x, m.y), r = (13 + 3 * Math.sin(t * 3)) * u, c = m.k === 'cerrojo' ? '#ff9a5c' : '#ffd97a'; g.globalAlpha = a; g.strokeStyle = 'rgba(24,14,6,.8)'; g.lineWidth = 6 * u; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 3 * u; g.stroke();
        g.font = `700 ${Math.round(23 * u)}px "Alegreya Sans","Segoe UI",sans-serif`; g.strokeStyle = 'rgba(18,10,4,.9)'; g.lineWidth = 6 * u; const y = Y + m.s * 34 * u; g.strokeText(m.n, X, y); g.fillStyle = c; g.fillText(m.n, X, y); }
    };
  }
  // x: lo que se lleva al capítulo final (larga.js) · big: el reino sigue entero en el mapa grande
  CAMP.marcha = (x, big) => {
    const six = x.cl.length >= 6, n = x.s.length, each = 21 / n;
    const esc = [
      { ...I('esc-cartas'), dur: 10.2, cam: [[.4, .5, 1.3], [.56, .52, 1.08]], alto: [.4, .6], p: { polvo: 50, brasa: 10 }, t: [
        [.25, 5.7, T('Las cartas del rey llegaron por fin a su destino.', 'The king\'s letters have reached their destination at last.', 'As cartas do rei chegaram enfim ao seu destino.'), 'cartas'], [5.75, 10, T('Y los pueblos antiguos respondieron.', 'And the ancient peoples have answered.', 'E os povos antigos responderam.'), 'pueblos']] },
      ...x.s.map(f => ({ ...PUEBLO[f], dur: each, epico: 1, t: [[.15, each - .1, PUEBLO[f].t(), f]] })),
      { ...(x.f === 'umbral' ? I('esc-ceniza') : I('esc-caminos')), dur: 10.5, cam: [[.62, .5, 1.3], [.45, .5, 1.06]], alto: [.65, .4], p: x.f === 'umbral' ? { ceniza: 90 } : { polvo: 60 }, t: big ? [
        [.25, 5.75, T('Tu reino sigue en pie. Dos provincias más levantan tu bandera.', 'Your realm still stands. Two more provinces raise your banner.', 'O seu reino continua de pé. Mais duas províncias erguem a sua bandeira.'), 'reino'], [5.8, 10.3, T('Son las más cercanas a la puerta, y no pueden caer.', 'They are the closest to the door, and they must not fall.', 'São as mais próximas da porta, e não podem cair.'), 'cerca']] : [
        [.25, 5.4, T('Tus tierras quedan atrás, al cuidado de los que se quedan.', 'Your lands stay behind, in the care of those who remain.', 'As suas terras ficam para trás, aos cuidados de quem fica.'), 'atras'], [5.8, 10.3, T('Contigo van solo los mejores.', 'Only your best go with you.', 'Com você vão só os melhores.'), 'mejores']] },
      { img: 'img/marcha-mapa.webp', prof: 'prof/marcha-mapa.png', dur: 10, rel: 0, cam: [[.5, .5, 1.03], [.58, .44, 1.22]], alto: [.55, .75], p: { polvo: 30 }, sobre: rutas(x), t: big ? [
        [.25, 3.4, T('Tu ejército tiene que marchar hasta allí.', 'Your army must march all the way there.', 'O seu exército tem que marchar até lá.'), 'marchar'], [3.45, 9.8, T('El camino es largo, y la Hueste no va a esperar para siempre.', 'The road is long, and the Host will not wait forever.', 'O caminho é longo, e a Hoste não vai esperar para sempre.'), 'camino']] : [
        [.25, 3.4, T('Todos marchan al mismo lugar.', 'They all march to the same place.', 'Todos marcham para o mesmo lugar.'), 'todos'], [3.45, 9.8, T('El camino es largo, y la Hueste no va a esperar para siempre.', 'The road is long, and the Host will not wait forever.', 'O caminho é longo, e a Hoste não vai esperar para sempre.'), 'camino']] },
      { ...I('esc-hogueras'), dur: 6.3, cam: [[.4, .56, 1.24], [.54, .5, 1.05]], alto: [.35, .6], p: { brasa: 130 }, epico: 1, t: [[.25, 6.1, T('En el campo de la vieja batalla vuelven a arder las hogueras.', 'On the field of the old battle, the bonfires burn again.', 'No campo da velha batalha, as fogueiras voltam a arder.'), 'hogueras']] },
      { n: 11, dur: 11.5, cam: [[.52, .5, 1.04], [.515, .46, 1.46]], alto: [.5, .54], p: { nieve: 70, ceniza: 70, brasa: 40 }, golpes: [4.7, 5.15, 5.6, 9.9, 10.35, 10.8].map(s => s * 76 / 240), t: [
        [.15, 4.6, T('Enfrente, el Gran Cerrojo empieza a abrirse.', 'Ahead, the Great Lock is beginning to open.', 'À frente, o Grande Ferrolho começa a se abrir.'), 'cerrojo'], [6.15, 11.2, T('Detrás de la puerta, alguien golpea.', 'Behind the door, someone is knocking.', 'Atrás da porta, alguém está batendo.'), 'golpea']] },
      { ...I('esc-trono-ceniza'), dur: 9, cam: [[.5, .56, 1.08], [.5, .44, 1.42]], alto: [.5, .5], p: { ceniza: 120, polvo: 30 }, t: [
        [.15, 5.7, T('Es el Rey de Ceniza. Lleva al cuello la única llave.', 'It is the King of Ash. Around his neck hangs the only key.', 'É o Rei de Cinza. Leva no pescoço a única chave.'), 'rey'], [5.75, 8.8, six ? T('Y tú sabes quién fue.', 'And you know who he was.', 'E você sabe quem ele foi.') : T('Nadie sabe quién fue antes.', 'No one knows who he was before.', 'Ninguém sabe quem ele foi antes.'), six ? 'sabes' : 'nadie']] },
      { ...I('esc-puente'), dur: 6.5, cam: [[.5, .62, 1.3], [.5, .44, 1.1]], alto: [.5, .5], p: { nieve: 60, brasa: 60 }, epico: 1, t: [[.15, 6.3, T('Primero hay que resistir. Después, cruzar la puerta.', 'First you must hold. Then, cross the door.', 'Primeiro é preciso resistir. Depois, cruzar a porta.'), 'resistir']] },
      { ...I('esc-puerta'), dur: 13, titulo: 4.6 * 76 / 240, cam: [[.62, .5, 1.34], [.5, .5, 1.05]], alto: [.7, .5], p: { brasa: 70, ceniza: 40 }, t: [[.15, 4.4, T('Y al final, decidir qué hacer con la llave.', 'And in the end, decide what to do with the key.', 'E, no fim, decidir o que fazer com a chave.'), 'llave']] },
    ];
    return { esc, mus: () => 'marcha-musica.mp3', voz: { src: l => `marcha-voz-${l}.mp3`, frases: VOZ }, credito: 1, titulo: T('La puerta', 'The Door', 'A porta'), boton: T('Encender las hogueras', 'Light the bonfires', 'Acender as fogueiras'),
      sub: `${T('Capítulo final', 'Final chapter', 'Capítulo final')}<br><ol><li>${T('Defiende Hito del Este y Última Luz', 'Defend Hito del Este and Última Luz', 'Defenda Hito del Este e Última Luz')}</li><li>${T('Toma el Gran Cerrojo', 'Take the Great Lock', 'Tome o Grande Ferrolho')}</li><li>${T('Cruza el Puente de Ceniza', 'Cross the Bridge of Ash', 'Cruze a Ponte de Cinza')}</li><li>${T('Llega al Rey de Ceniza', 'Reach the King of Ash', 'Chegue ao Rei de Cinza')}</li></ol>` };
  };
})();
