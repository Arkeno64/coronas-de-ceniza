/*LOGIC-START*/
// tamaño del mundo: estándar 3000×2100; el mapa enorme tiene 3 veces la superficie (lados ×√3).
// El tamaño va dentro de la semilla (bit alto), así cualquier partida guardada o sala multijugador lo recupera.
let W = 3000, H = 2100, RS = 0.75, GW = W * RS, GH = H * RS, MS = 1;
const HUGE_BIT = 0x80000000;
const isHugeSeed = s => (s >>> 0) >= HUGE_BIT;
const MIX_BIT = 0x40000000; // reinos en lugares al azar
const isMixSeed = s => !!((s >>> 0) & MIX_BIT) || isReefSeed(s) || isMarSeed(s);
// Mapa de la campaña (campana/mundo.js): siempre el mismo mundo, con una semilla que el Juego libre nunca usa
const CAMP_L = 1073741700, CAMP_SEED = CAMP_L, isCampSeed = s => ((s >>> 0) & 0x3fffffff) >= CAMP_L;
let CAMPW = false;
function setWorldSize(huge) { if (CAMPW) { const G = CAMPGEO; MS = G.MS; RS = G.RS; W = G.W; H = G.H; GW = Math.round(W * RS); GH = Math.round(H * RS); return; } MS = huge ? Math.sqrt(3) : 1; RS = huge ? 0.55 : 0.75; W = Math.round(3000 * MS); H = Math.round(2100 * MS); GW = Math.round(W * RS); GH = Math.round(H * RS); }
const UT = ['lan', 'arq', 'cab', 'gua', 'tra', 'gal', 'nav', 'lev'];
const LANDU = ['lan', 'arq', 'cab', 'gua'], SHIPU = ['tra', 'gal', 'nav', 'lev'];
const EXTRA_U = []; // tipos de unidad agregados por una extensión (vista previa de unidades nuevas); vacío en la versión publicada
const xsum = (u, f) => { let s = 0; for (const k of EXTRA_U) if (u[k]) s += u[k] * f(U[k], k); return s; };
const isShip = t => SHIPU.includes(t);
const RES = ['grano', 'madera', 'hierro', 'oro', 'piedra'];
const RES_N = { grano: _t('Grano'), madera: _t('Madera'), hierro: _t('Hierro'), oro: _t('Oro'), piedra: _t('Piedra') };
const RES_C = { grano: '#d9b44a', madera: '#8a6a3e', hierro: '#9aa3a8', oro: '#f0cf6a', piedra: '#b5ab98' };
const STEP = 0.1;          // horas de juego por paso de simulación
const SEC_PER_HOUR = 30;    // segundos reales por hora de juego a velocidad x1
const MARCH = 16;          // px de mapa por hora a paso de infantería
const END_HOUR = 24 * 300;  // 300 días: la victoria por prestigio es la más lenta y la última (ritmo estándar)
// Ritmo de partida (Emiliano 2026-12-06): rápida, estándar o eterna. t multiplica tiempos de obras, reclutas e investigación; inc la producción
const PACES = {
  rapida:   { n: _t('Rápida'), t: 0.35, inc: 1.8, end: 60, d: _t('Obras, reclutas e investigación casi 3 veces más rápidas. Ingresos ×1,8.') },
  estandar: { n: _t('Estándar'), t: 1, inc: 1, end: 300, d: _t('Tiempos e ingresos normales.') },
  eterna:   { n: _t('Eterna'), t: 1.7, inc: 0.8, end: 600, d: _t('Obras, reclutas e investigación ×1,7 más lentas. Ingresos −20 %.') },
};
const paceOf = () => PACES[(state && state.opt && state.opt.pace) || 'estandar'] || PACES.estandar;
// Dificultad (Emiliano 2026-12-12): Medio es el equilibrio de siempre; solo afecta a las IA de una partida de un jugador
// inc: producción de la IA · cap: tope de tropas de la IA · agr/calma/ejer/warTh: carácter de la IA · pl: ganas de atacarte a ti · umb: refuerzos de Umbral · start: recursos iniciales tuyos
const DIFS = {
  facil:   { n: _t('Fácil'),   inc: 0.8,  cap: 0.85, agr: 0.7, calma: 1.6, ejer: 0.85, warTh: 1.2,  pl: 0.5, umb: 0.7,  start: 1.5 },
  medio:   { n: _t('Medio'),   inc: 1,    cap: 1,    agr: 1,   calma: 1,   ejer: 1,    warTh: 1,    pl: 1,   umb: 1,    start: 1 },
  dificil: { n: _t('Difícil'), inc: 1.25, cap: 1.15, agr: 1.3, calma: 0.6, ejer: 1.15, warTh: 0.9,  pl: 1.6, umb: 1.25, start: 1 },
};
const difOf = () => (state && state.opt && (!state.opt.mode || state.opt.mode === 'single') && DIFS[state.opt.dif]) || DIFS.medio;
const difAI = f => f !== 'neutral' && !isHuman(f) ? difOf() : DIFS.medio;
const endHour = () => paceOf().end * 24;
// Prestigio (Emiliano 2026-12-14): la victoria más difícil y la última opción. Solo desde el día final y hay que superar al segundo por un 50 %
const PRESTIGE_LEAD = 1.5, PRESTIGE_FADE = 0.2;
// pasado el día final, la ventaja que se pide baja hasta 0 en un 20 % más de días (300 → día 360), así la partida siempre termina
const prestigeLead = () => 1 + (PRESTIGE_LEAD - 1) * Math.max(0, 1 - (state.time - endHour()) / (endHour() * PRESTIGE_FADE));
const prestigeLeadPct = () => Math.round((prestigeLead() - 1) * 100);
// desde el 85 % de los días (día 255 de 300) los reinos de la IA se vuelven contra el primero del ranking: ganar por prestigio es resistirlos a todos
const PRESTIGE_HUNT = 0.85;
function prestigeTop() {
  if (!state.time || state.time < endHour() * PRESTIGE_HUNT || (state.won || []).includes('prestigio')) return null;
  const r = ranking(); if (!r[1]) return null;
  if (state.prTop !== r[0].f) { state.prTop = r[0].f; if (isHuman(r[0].f)) addLog(_t('Eres el reino de más prestigio y la estación de guerra se acaba: los demás reinos se vuelven contra ti.'), 'bad', r[0].f); }
  return r[0].f;
}

const F = {
  aldric:  { name: _t('Casa Aldric'), race: 'marcas', people: _t('Hombres de las Marcas'), rgb: [42, 78, 140], adv: _t('+25 % grano y caballería un 30 % más barata.'), diff: _t('Dificultad: media. Corazón de Valdmora, rodeado de vecinos.') },
  varn:    { name: _t('Casa Varn'), race: 'marcas', people: _t('Hombres de las Marcas'), rgb: [146, 44, 44], adv: _t('+25 % grano y caballería un 30 % más barata.'), diff: _t('Dificultad: media. Las vegas del sur de Valdmora.') },
  thalyr:  { name: _t('Thalyr de Silvaren'), race: 'thalyr', people: _t('Thalyr del bosque de niebla'), rgb: [46, 112, 64], adv: _t('Arqueros más letales, +25 % madera y defensa extra en bosques.'), diff: _t('Dificultad: fácil. Norte del continente de Silvaren.') },
  eldwen:  { name: _t('Thalyr de Eldwen'), race: 'thalyr', people: _t('Thalyr de los sauces'), rgb: [34, 118, 122], adv: _t('Arqueros más letales, +25 % madera y defensa extra en bosques.'), diff: _t('Dificultad: fácil. Sur de Silvaren.') },
  khardun: { name: _t('Clanes de Khar-Dun'), race: 'durn', people: _t('Durnkin de las montañas'), rgb: [156, 84, 34], adv: _t('+50 % hierro, lanceros más duros, murallas más fuertes.'), diff: _t('Dificultad: media. Montañas del norte de Valdmora.') },
  durnhal: { name: 'Clan Durnhal', race: 'durn', people: _t('Durnkin de las forjas'), rgb: [168, 132, 36], adv: _t('+50 % hierro, lanceros más duros, murallas más fuertes.'), diff: _t('Dificultad: media. Picos del noreste, frente a la ceniza.') },
  myrr:    { name: _t('Liga de Myrr'), race: 'myrr', people: _t('Corsarios de Myrr'), rgb: [118, 56, 132], adv: _t('+50 % oro de comercio.'), diff: _t('Dificultad: media. Costa sur de Valdmora.') },
  saltmar: { name: _t('Hermandad de Saltmar'), race: 'myrr', people: _t('Corsarios del archipiélago'), rgb: [184, 78, 118], adv: _t('+50 % oro de comercio.'), diff: _t('Dificultad: difícil. Islas dispersas del sur.') },
  umbral:  { name: _t('Hueste de Umbral'), race: 'umbral', people: _t('Grauls de la ceniza'), rgb: [30, 24, 34], adv: _t('Recluta barato y recibe refuerzos constantes. Nadie negocia contigo.'), diff: _t('Dificultad: difícil. Todos están en tu contra.') },
};
const FIDS = Object.keys(F), BASE_FIDS = FIDS.slice(); // FIDS crece con los pueblos que se suman a la partida (Emiliano 2026-12-14)
const RACE = f => F[f] ? F[f].race : '';
const kin = (a, b) => a !== b && RACE(a) === RACE(b) && RACE(a) !== 'umbral';
// Pueblos nuevos comprables (Emiliano 2026-12-10). Desde 2026-12-14 se suman como reino nuevo (spawnPueblo), no reemplazan a ninguno.
// state.pueblos = { <reino>: <pueblo> }; syncPueblos() reescribe F[reino] con los datos del pueblo y lo restaura después.
// artF: clave del arte de tropas, retrato y capital (el propio del pueblo o, mientras no lo tenga, el de un reino parecido); artR: estilo de ciudad.
const PUEBLOS = {
  troll: { name: _t('Clanes de Grumvald'), race: 'troll', people: _t('Trolls de la Ciénaga'), rgb: [118, 130, 40], adv: _t('+25 % madera y recuperan el 25 % de sus bajas un día después de cada batalla. −20 % oro e investigación un 20 % más lenta.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'troll', artR: 'umbral' },
  gnomo: { name: _t('Gremio de Tinkelhorn'), race: 'gnomo', people: _t('Gnomos del Engranaje'), rgb: [64, 160, 200], adv: _t('Investigación un 25 % más rápida y obras un 15 % más baratas. Tropas de tierra −1 de defensa.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'gnomo', artR: 'durn' },
  hada: { name: _t('Corte de Brumalia'), race: 'hada', people: _t('Hadas del Rocío'), rgb: [170, 128, 220], adv: _t('Ejércitos un 20 % más rápidos; con niebla de guerra solo se los ve desde provincias vecinas. Tropas −20 % de defensa y murallas −30 %.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'hada', artR: 'thalyr' },
  centauro: { name: _t('Tribus de Kethar'), race: 'centauro', people: _t('Centauros de la Estepa'), rgb: [210, 140, 70], adv: _t('Arqueros a caballo al precio de arqueros y ejércitos un 30 % más rápidos en llanuras. Murallas y obras de piedra un 30 % más caras.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'centauro', artR: 'marcas' },
  triton: { name: _t('Reino de Nerath'), race: 'triton', people: _t('Tritones de Nerath'), rgb: [220, 100, 90], adv: _t('Cruzan el mar nadando desde cualquier costa, sin barcos ni Embarque, más rápido que cualquier nave, y entran y salen del agua sin perder tiempo. +25 % de oro en provincias costeras. En tierra marchan un 45 % más lento, −20 % de ataque tierra adentro y −30 % de hierro. Sus provincias en tierra firme dan un 30 % menos de prestigio. Su capital está hundida en un arrecife en medio del mar: solo se llega por agua, y hay más arrecifes repartidos por el mar para conquistar.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'triton', artR: 'myrr' },
  gigante: { name: _t('Jarls de Hrimgard'), race: 'gigante', people: _t('Gigantes de Escarcha'), rgb: [120, 170, 210], adv: _t('Tropas +50 % de ataque y defensa. Tope de tropas al 60 %, reclutan un 30 % más lento y marchan un 20 % más lento. Lo que conquistan se vuelve tierra helada: defensa ×1,2 y frena a los demás, no a ellos.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'gigante', artR: 'durn' },
  osric: { name: _t('Guardia del Regente'), race: 'marcas', people: _t('Hombres de las Marcas'), rgb: [92, 84, 78], adv: '', diff: '', artF: 'aldric', artR: 'marcas' }, // solo en la campaña de Aldric (campana/campana.js); nunca se elige
  antorcha: { name: _t('Hombres con antorchas'), race: 'marcas', people: _t('Hombres de las Marcas'), rgb: [150, 74, 40], adv: '', diff: '', artF: 'aldric', artR: 'marcas' }, // solo en la campaña de las hadas (campana/hadas.js); nunca se elige
  gharrak: { name: _t('Hueste de Gharrak'), race: 'umbral', people: _t('Grauls'), rgb: [92, 40, 34], adv: '', diff: '', artF: 'umbral', artR: 'umbral' }, // solo en las campañas; nunca se elige
};
// Pueblos publicados: solo los que ya tienen su arte propio (Emiliano 2026-12-12: "solo los trolls"). Los demás siguen definidos para partidas guardadas y se suman a medida que llegue su arte.
const PB_LIVE = ['troll', 'gigante', 'hada', 'centauro', 'triton', 'gnomo'];
// nombre de un reino aunque sea un pueblo que no está cargado ahora (partida guardada con trolls, hadas…: el menú no debe romperse)
const fName = f => (F[f] || PUEBLOS[f] || {}).name || f;
const PIDS = Object.keys(PUEBLOS).filter(p => PB_LIVE.includes(p));
const F_BASE = {}; for (const f in F) F_BASE[f] = { ...F[f] };
const RACE0 = f => F_BASE[f] ? F_BASE[f].race : ''; // pueblo original de la tierra (para generar el mapa siempre igual)
const AF = f => (F[f] && F[f].artF) || f;
const ART_RACE = r => { for (const k in PUEBLOS) if (PUEBLOS[k].race === r) return PUEBLOS[k].artR; return r; };
let PK_ON = '', PK_M = {}, PK_OUT = [], onPueblos = null;
// reinos fuera de la partida (opción "Reinos en la partida", Emiliano 2026-12-14): state.out = [reinos]; FIDS no los incluye
const pkKey = (m, out) => (m && Object.keys(m).length ? JSON.stringify(m) : '') + (out && out.length ? '|' + out.join(',') : '');
function applyPueblos(m, out) {
  for (const f in F_BASE) { for (const k in F[f]) delete F[f][k]; Object.assign(F[f], F_BASE[f]); }
  for (const f of FIDS) if (!F_BASE[f]) delete F[f];
  FIDS.length = 0; FIDS.push(...BASE_FIDS); // se rearma entero: si no, los reinos que quedaron fuera de la partida anterior no volvían (v181)
  // partidas viejas: { reino: pueblo } reemplaza un reino. Desde v169: { pueblo: pueblo } se suma como reino nuevo
  for (const f in m || {}) if (PUEBLOS[m[f]]) { if (F_BASE[f]) Object.assign(F[f], PUEBLOS[m[f]], { pid: m[f] }); else { F[f] = { ...PUEBLOS[m[f]], pid: m[f], extra: true }; FIDS.push(f); } }
  for (const f of out || []) { const i = FIDS.indexOf(f); if (i >= 0) FIDS.splice(i, 1); }
  PK_M = m || {}; PK_OUT = out || []; PK_ON = pkKey(m, out);
  if (onPueblos) onPueblos();
}
function syncPueblos() { const m = state && state.pueblos, o = state && state.out, k = pkKey(m, o); if (k !== PK_ON) applyPueblos(m || {}, o || []); }
const pueblosOn = r => !!PK_ON && FIDS.some(f => RACE(f) === r);

const TER = {
  llanura: { n: _t('Llanura'), p: { grano: 6, oro: 1 }, def: 1.0, spd: 1.0, tint: [222, 204, 146] },
  bosque:  { n: _t('Bosque'), p: { madera: 5, grano: 2 }, def: 1.25, spd: 0.8, tint: [208, 208, 156] },
  montana: { n: _t('Montaña'), p: { hierro: 4, piedra: 3, grano: 1, oro: 1 }, def: 1.4, spd: 0.6, tint: [206, 194, 172] },
  colina:  { n: _t('Colinas'), p: { hierro: 2, piedra: 3, grano: 2 }, def: 1.2, spd: 0.85, tint: [216, 196, 150] },
  costa:   { n: _t('Costa'), p: { oro: 4, grano: 3 }, def: 1.0, spd: 1.0, tint: [228, 212, 176] },
  ceniza:  { n: _t('Tierra de ceniza'), p: { hierro: 3, piedra: 1, grano: 2 }, def: 1.0, spd: 0.9, tint: [150, 136, 124] },
  nieve:   { n: _t('Tierra helada'), p: { piedra: 3, hierro: 2, grano: 3 }, def: 1.2, spd: 0.85, tint: [226, 232, 238] }, // la que dejan los Gigantes de Escarcha al conquistar (no existe al generar el mapa)
  arrecife: { n: _t('Arrecife hundido'), p: { oro: 4, grano: 4 }, def: 1.15, spd: 0.9, tint: [112, 168, 160] }, // provincias submarinas de los tritones
  mar:     { n: _t('Mar'), p: {}, def: 1.0, spd: 1.0, tint: [120, 160, 180] },
};

const U = {
  lan: { n: _t('Lanceros'), atk: 3, def: 5, cost: { grano: 6, hierro: 6 }, strong: 'cab', weak: 'arq', time: 6, spd: 1 },
  arq: { n: _t('Arqueros'), atk: 4, def: 3, cost: { grano: 6, madera: 8 }, strong: 'lan', weak: 'cab', time: 7, spd: 1 },
  cab: { n: _t('Caballería'), atk: 6, def: 3, cost: { grano: 8, hierro: 10, oro: 6 }, strong: 'arq', weak: 'lan', time: 10, spd: 1.7 },
  // barcos: solo se construyen en un astillero; spd es la velocidad en el mar
  tra: { n: _t('Transportes'), atk: 1, def: 2, cost: { madera: 22, oro: 8 }, strong: 'tra', weak: 'gal', time: 8, spd: 2.8, cap: 6, d: _t('Lleva 6 tropas por barco. El más rápido.') },
  gal: { n: _t('Galeras'), atk: 5, def: 4, cost: { madera: 28, hierro: 10, oro: 12 }, strong: 'tra', weak: 'nav', time: 10, spd: 2.3, cap: 1, d: _t('Barco de guerra ágil. Caza transportes.') },
  gua: { n: _t('Guardia del Pacto'), atk: 7, def: 9, cost: { grano: 14, hierro: 22, oro: 18 }, strong: 'lan', weak: 'arq', time: 16, spd: 0.9, special: true, d: _t('Infantería de élite. Solo en el supercuartel de la capital.') },
  lev: { n: _t('Leviatán'), atk: 13, def: 13, cost: { madera: 90, hierro: 45, oro: 60 }, strong: 'nav', weak: 'gal', time: 32, spd: 1.5, cap: 4, special: true, d: _t('Buque insignia colosal: lleva 4 tropas. Solo en el superastillero de la capital.') },
  nav: { n: _t('Carracas'), atk: 7, def: 8, cost: { madera: 42, hierro: 22, oro: 24 }, strong: 'gal', weak: 'arq', time: 16, spd: 1.7, cap: 2, d: _t('Nave pesada y lenta. Necesita astillero de nivel 2.') },
};
const TRITON_DRY = 0.3; // parte del prestigio que pierden las provincias en tierra de los tritones
const TRITON_LAND = 0.55; // en tierra, bastante lentos (Emiliano 2026-12-21)
const TRITON_SPD = 3.4; // tritones nadando: más rápidos que cualquier barco (Emiliano 2026-12-14)
const EMB_SPD = 1.0; // tropas embarcadas sin barcos (investigación Embarque): menos de la mitad que un transporte

// Rasgos de provincia: cambian en cada partida
const TRAITS = {
  fertil:   { n: _t('Tierras fértiles'), good: true, d: _t('+50 % de grano') },
  santuario:{ n: _t('Santuario antiguo'), good: true, d: _t('+3 de oro y +15 % de defensa') },
  paso:     { n: _t('Paso estratégico'), good: true, d: _t('+35 % de defensa') },
  caballos: { n: _t('Praderas de caballos'), good: true, d: _t('Caballería un 40 % más rápida de reclutar aquí') },
  puerto:   { n: _t('Puerto natural'), good: true, coast: true, d: _t('El astillero cuesta la mitad y los barcos salen antes') },
  arido:    { n: _t('Suelo árido'), good: false, d: _t('−40 % de grano') },
  pantano:  { n: _t('Pantano febril'), good: false, d: _t('−25 % de producción y marcha un 30 % más lenta') },
  bandidos: { n: _t('Bandidos'), good: false, d: _t('−3 de oro y guarnición neutral más grande') },
};

// ---------- Mundo procedural (determinista): continentes, islas, clanes ----------
const HOMES = { thalyr: [500, 640], eldwen: [520, 1400], aldric: [1560, 960], varn: [1330, 1360], khardun: [1400, 470], durnhal: [1880, 560], myrr: [1800, 1400], saltmar: [2160, 1870], umbral: [2620, 960] };
const CAP_NAMES = { thalyr: 'Ithilmar', eldwen: 'Eldwen', aldric: _t('Valcorona'), varn: 'Varnholt', khardun: 'Kar Brannoc', durnhal: 'Durnhal', myrr: _t('Puerto Salén'), saltmar: 'Saltmar', umbral: _t('Fortaleza de Umbral') };
const HOME_TER = { thalyr: 'bosque', eldwen: 'bosque', aldric: 'llanura', varn: 'llanura', khardun: 'montana', durnhal: 'montana', myrr: 'costa', saltmar: 'costa', umbral: 'ceniza' };
// Cada partida tiene su propio mundo: WSEED cambia costas, lagos, fallas, terreno y rasgos.
let WSEED = 2026;
const HOME0 = JSON.parse(JSON.stringify(HOMES));
const LANDS = [], FAULTS = [], LAKES = [];
// regiones de cada masa de tierra: [x0, y0, x1, y1, facciones]
const REGIONS = [[150, 260, 800, 1780, ['thalyr', 'eldwen']], [1060, 330, 2150, 1640, ['khardun', 'durnhal', 'aldric', 'varn', 'myrr']], [2390, 380, 2880, 1560, ['umbral']]];
// Tipos de mundo (Emiliano 2026-12-04): las semillas nuevas llevan el tipo (parte baja >= 1e9); las viejas siguen con tres continentes
const WORLD_TYPES = ['tres', 'pangea', 'dos', 'archi', 'anillo', 'nortesur', 'globo'];
const WORLD_N = { tres: _t('Tres continentes'), pangea: 'Pangea', dos: _t('Dos continentes'), archi: _t('Archipiélago'), anillo: _t('Mar interior'), nortesur: _t('Norte y sur'), globo: _t('Globo') };
const WORLD_D = { tres: _t('Dos continentes grandes, las Tierras de Ceniza al este y un arco de islas al sur.'), pangea: _t('Un solo continente enorme con lagos y golfos: todos los reinos comparten fronteras.'), dos: _t('Dos continentes separados por un estrecho, con islas al sur.'), archi: _t('Cada reino en su propia isla: la guerra se hace por mar.'), anillo: _t('Un anillo de tierras alrededor de un gran mar interior.'), nortesur: _t('Un continente al norte y otro al sur, separados por un mar largo.'), globo: _t('Un planeta redondo: el mar da la vuelta al mundo de este a oeste y los polos están helados. Al alejar el zoom se ve el globo entero.') };
// Globo (Emiliano 2026-12-12): el mundo da la vuelta de este a oeste por el mar. WRAP sale de la semilla, así partidas guardadas y multijugador lo recuperan.
// La costura (x = 0 = W) cae siempre en mar abierto: ninguna provincia la cruza, solo las zonas de mar.
let WRAP = false;
const wdx = dx => WRAP ? dx - W * Math.round(dx / W) : dx; // diferencia en x más corta (por la vuelta al mundo)
const wmod = x => WRAP ? x - W * Math.floor(x / W) : x;
const pdist = (A, B) => Math.hypot(wdx(B.x - A.x), B.y - A.y);
const SEAM = 190; // franja de mar asegurado a cada lado de la costura
const layoutOf = s => { if (isCampSeed(s)) return 'campana'; const l = (s >>> 0) & 0x3fffffff; return l >= 1e9 ? WORLD_TYPES[(l - 1e9) % 8] || 'tres' : 'tres'; };
// Todos los mundos nuevos son redondos (Emiliano 2026-12-12: "todos los mapas deben de ser así"): sus semillas van por encima de WRAP_L,
// donde las viejas nunca llegan, así una partida guardada antes conserva su mapa plano. El tipo sigue en (l - 1e9) % 8.
const WRAP_L = 1e9 + 9e6 * 8;
const isWrapSeed = s => ((s >>> 0) & 0x3fffffff) >= WRAP_L;
// Saltmar y Puerto Salén siempre junto al mar (Emiliano 2026-12-28): la marca es un mundo redondo sin MIX_BIT, que ninguna partida anterior tiene
// (los reinos salen igual en lugares al azar). La segunda mitad del tramo, desde MAR_REEF, lleva además el arrecife de los tritones.
const MAR_N = 1e5, MAR_REEF = WRAP_L + MAR_N * 8;
const isMarSeed = s => { const l = (s >>> 0) & 0x3fffffff; return l >= WRAP_L && l < REEF_L && !((s >>> 0) & MIX_BIT); };
const seedWithLayout = (rnd, type) => WRAP_L + Math.floor(rnd * MAR_N) * 8 + Math.max(0, WORLD_TYPES.indexOf(type));
// Arrecife hundido de los tritones (Emiliano 2026-12-21): las partidas con tritones llevan 4 provincias submarinas en medio del mar.
// La marca va en la semilla (un tramo que ninguna partida anterior usa), así guardados y multijugador recuperan el mismo mapa.
const REEF_L = WRAP_L + 2e5 * 8;
const isReefSeed = s => { const l = (s >>> 0) & 0x3fffffff; return (l >= REEF_L && !isCampSeed(s)) || (isMarSeed(s) && l >= MAR_REEF); };
// Más arrecifes sueltos por el mar (Emiliano 2026-12-21): el tramo ya está lleno, así que la marca es no llevar MIX_BIT (las de v206 siempre lo llevan
// y conservan su mapa con un solo arrecife); los reinos salen igual en lugares al azar.
const manyReefs = s => isReefSeed(s) && !((s >>> 0) & MIX_BIT);
const reefSeed = s => { if (isReefSeed(s)) return s >>> 0; const l = (s >>> 0) & 0x3fffffff; return (((s >>> 0) & HUGE_BIT) | (MAR_REEF + (Math.floor((l >= 1e9 ? l - 1e9 : l) / 8) % MAR_N) * 8 + Math.max(0, WORLD_TYPES.indexOf(layoutOf(s))))) >>> 0; };
const isReef = id => id >= 0 && id < SEEDS.length && SEEDS[id][3] === 'arrecife';
const WORLD_PICK = WORLD_TYPES.filter(t => t !== 'globo'); // 'globo' quedó solo para las partidas que se crearon con él
const HS = { thalyr: 0, eldwen: 0, aldric: 0, varn: 0, khardun: 0, durnhal: 0, myrr: 0, saltmar: 0, umbral: 0 };
const L_ = (homes, regions, rifts, extra) => ({ homes: { ...HS, ...homes }, regions, rifts, arc: false, blobS: 1, names: [], ...extra });
const LAYOUTS = {
  tres: { homes: HOME0, regions: REGIONS, arc: true, blobS: 1, old: true, names: [['Silvaren', 520, 300], ['Valdmora', 1560, 300], [_t('Tierras de Ceniza'), 2600, 260], [_t('Archipiélago de Saltmar'), 2060, 2050]],
    rifts: [R => ({ t: 'rift', a: [R(880, 940), 80], b: [R(900, 960), 1950], w: R(50, 65), k: 1.35 }), R => ({ t: 'rift', a: [R(2240, 2290), 150], b: [R(2250, 2310), 1800], w: R(45, 58), k: 1.35 })] },
  pangea: L_({ thalyr: [460, 560], eldwen: [480, 1460], khardun: [1150, 430], aldric: [1500, 1000], varn: [1050, 1560], durnhal: [1950, 450], myrr: [1950, 1580], saltmar: [2380, 1700], umbral: [2600, 880] },
    [[170, 200, 2870, 1890, ['thalyr', 'eldwen', 'khardun', 'aldric', 'varn', 'durnhal', 'myrr', 'saltmar', 'umbral']]], [], { lakes: 5, names: [['Valdmora', 1500, 260]] }),
  dos: L_({ thalyr: [430, 560], eldwen: [480, 1450], khardun: [1050, 480], varn: [1000, 1420], aldric: [1950, 1050], durnhal: [2050, 460], myrr: [2050, 1560], saltmar: [1500, 1860], umbral: [2600, 880] },
    [[150, 230, 1330, 1800, ['thalyr', 'eldwen', 'khardun', 'varn']], [1680, 230, 2880, 1800, ['aldric', 'durnhal', 'myrr', 'umbral']]],
    [R => ({ t: 'rift', a: [R(1480, 1530), 60], b: [R(1480, 1530), 1980], w: R(70, 90), k: 1.35 })], { arc: true, names: [['Silvaren', 700, 260], ['Valdmora', 2200, 260]] }),
  archi: L_({ thalyr: [430, 430], khardun: [1300, 380], durnhal: [2120, 420], eldwen: [420, 1250], aldric: [1270, 1080], myrr: [2050, 1220], varn: [820, 1820], saltmar: [1680, 1820], umbral: [2660, 1000] },
    [[190, 220, 680, 660, ['thalyr']], [1060, 170, 1540, 600, ['khardun']], [1880, 200, 2360, 640, ['durnhal']], [180, 1030, 660, 1470, ['eldwen']], [1030, 860, 1510, 1300, ['aldric']], [1810, 1000, 2290, 1440, ['myrr']], [580, 1610, 1060, 2000, ['varn']], [1440, 1610, 1920, 2010, ['saltmar']], [2470, 560, 2880, 1460, ['umbral']]],
    [], { blobS: 0.45, isles: 12, names: [[_t('Mil Islas'), 1500, 260]] }),
  anillo: L_({ thalyr: [520, 430], khardun: [1300, 400], durnhal: [2080, 420], aldric: [400, 1050], eldwen: [520, 1680], varn: [1250, 1700], myrr: [1950, 1680], saltmar: [2420, 1760], umbral: [2620, 1000] },
    [[200, 170, 2400, 680, ['thalyr', 'khardun', 'durnhal']], [200, 1430, 2700, 1920, ['eldwen', 'varn', 'myrr', 'saltmar']], [150, 600, 650, 1500, ['aldric']], [2360, 450, 2880, 1600, ['umbral']]],
    [], { blobS: 0.7, inner: true, names: [[_t('Mar del Anillo'), 1500, 1060], ['Valdmora', 1300, 260]] }),
  nortesur: L_({ thalyr: [440, 500], khardun: [1150, 460], aldric: [1680, 620], durnhal: [2150, 440], umbral: [2620, 600], eldwen: [450, 1620], varn: [1100, 1580], myrr: [1750, 1640], saltmar: [2380, 1660] },
    [[150, 170, 2880, 900, ['thalyr', 'khardun', 'aldric', 'durnhal', 'umbral']], [150, 1260, 2650, 1920, ['eldwen', 'varn', 'myrr', 'saltmar']]],
    [R => ({ t: 'rift', a: [60, R(1060, 1100)], b: [2950, R(1060, 1110)], w: R(55, 70), k: 1.35 })], { blobS: 0.85, names: [['Valdmora', 1400, 250], [_t('Tierras del Sur'), 1400, 2010]] }),
  globo: L_({ thalyr: [560, 580], eldwen: [600, 1480], khardun: [1240, 500], aldric: [1480, 1060], varn: [1220, 1580], durnhal: [2080, 520], myrr: [2000, 1480], saltmar: [2440, 1640], umbral: [2460, 860] },
    [[330, 300, 880, 1780, ['thalyr', 'eldwen']], [1040, 300, 1700, 1780, ['khardun', 'aldric', 'varn']], [1870, 300, 2680, 1780, ['durnhal', 'myrr', 'saltmar', 'umbral']]],
    [R => ({ t: 'rift', a: [R(950, 980), 120], b: [R(950, 990), 1960], w: R(50, 62), k: 1.35 }), R => ({ t: 'rift', a: [R(1780, 1810), 120], b: [R(1780, 1820), 1960], w: R(50, 62), k: 1.35 })],
    { blobS: 0.9, wrap: true, names: [['Silvaren', 600, 300], ['Valdmora', 1370, 300], [_t('Tierras de Ceniza'), 2280, 290]] }),
};
let WLAY = LAYOUTS.tres;
let CONT_NAMES = [['Silvaren', 520, 300], ['Valdmora', 1560, 300], [_t('Tierras de Ceniza'), 2600, 260], [_t('Archipiélago de Saltmar'), 2060, 2050]];
function genShape() {
  const r = mulberry32(WSEED * 7 + 1), R = (a, b) => a + r() * (b - a);
  LANDS.length = FAULTS.length = LAKES.length = 0;
  if (CAMPW) { WLAY = LAYOUTS.tres; WRAP = true; CONT_NAMES = [['Silvaren', 420, 880], ['Valdmora', 1640, 1130], [_t('Tierras de Ceniza'), 2640, 940]]; const C = CAMPGEO.caps(); for (const f of BASE_FIDS) HOMES[f] = C[f]; return; }
  // reinos mezclados (Emiliano 2026-12-03): cada reino ocupa un lugar al azar; la Hueste de Umbral siempre en el este.
  // Solo con MIX_BIT en la semilla, así las partidas guardadas antes conservan su mapa.
  const LY = WLAY = LAYOUTS[layoutOf(WSEED)] || LAYOUTS.tres, H0 = LY.homes; CONT_NAMES = LY.names; WRAP = !!LY.wrap || isWrapSeed(WSEED);
  const slots = Object.keys(H0).filter(f => f !== 'umbral'), who = {}; // who[lugar] = reino que lo ocupa
  for (const f of Object.keys(H0)) who[f] = f;
  if (isMixSeed(WSEED)) { const q = mulberry32(WSEED * 13 + 5), pf = slots.slice(); for (let i = pf.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [pf[i], pf[j]] = [pf[j], pf[i]]; } slots.forEach((sl, i) => { who[sl] = pf[i]; }); }
  for (const sl in H0) { const j = [R(-70, 70), R(-60, 60)]; HOMES[who[sl]] = [H0[sl][0] + j[0], H0[sl][1] + j[1]]; }
  const bs = LY.blobS || 1, big = !LY.old;
  for (const [x0, y0, x1, y1, fs0] of LY.regions) {
    const fs = fs0.map(sl => who[sl]);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
    LANDS.push([cx, cy, w * 0.36, h * 0.36, 1, R(-0.2, 0.2)]);
    for (const f of fs) { const a = R(190, 260), b = R(160, 220); LANDS.push([HOMES[f][0], HOMES[f][1], big ? a * Math.max(bs, 0.6) : a, big ? b * Math.max(bs, 0.6) : b, 1, R(0, 3.14)]); }
    const k = Math.round(w * h / 160000) + 2;
    for (let i = 0; i < k; i++) { const px = R(x0 + 60, x1 - 60), py = R(y0 + 60, y1 - 60), a = R(140, 320), b = R(90, 200); LANDS.push([px, py, big ? a * bs : a, big ? b * bs : b, 1, R(0, 3.14)]); }
    // cordilleras: líneas de falla levantadas
    const nr = big ? Math.max(1, Math.round(w * h / 900000)) : w > 900 ? 2 : 1;
    for (let i = 0; i < nr; i++) {
      const an = R(0, 3.14), L = Math.min(w, h) * R(0.45, 0.8), mx = R(x0 + w * 0.25, x1 - w * 0.25), my = R(y0 + h * 0.2, y1 - h * 0.2);
      FAULTS.push({ t: 'ridge', a: [mx - Math.cos(an) * L / 2, my - Math.sin(an) * L / 2], b: [mx + Math.cos(an) * L / 2, my + Math.sin(an) * L / 2], w: R(55, 75) });
    }
    // golfos y fiordos: fosas que entran desde la costa
    let ni = 2 + Math.floor(r() * 3); if (big) ni = Math.max(1, Math.round(ni * Math.min(2.5, w * h / 900000)));
    for (let i = 0; i < ni; i++) {
      const side = Math.floor(r() * 4), ex = side === 0 ? x0 - 80 : side === 1 ? x1 + 80 : R(x0, x1), ey = side === 2 ? y0 - 80 : side === 3 ? y1 + 80 : R(y0, y1);
      const an = Math.atan2(cy - ey, cx - ex) + R(-0.6, 0.6), L = R(220, 420);
      let bx = ex + Math.cos(an) * L, by = ey + Math.sin(an) * L;
      const near = Object.values(HOMES).some(([hx, hy]) => Math.hypot(hx - bx, hy - by) < 170); if (near) { bx = ex + Math.cos(an) * L * 0.55; by = ey + Math.sin(an) * L * 0.55; }
      FAULTS.push({ t: 'rift', a: [ex, ey], b: [bx, by], w: R(18, 34), k: R(1.1, 1.4) });
    }
    // grandes lagos
    let nl = w > 900 ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2); if (big) nl = LY.lakes != null ? LY.lakes : w * h < 400000 ? 0 : nl;
    for (let i = 0, t = 0; i < nl && t < 60; t++) {
      const lx = R(x0 + 120, x1 - 120), ly = R(y0 + 120, y1 - 120);
      if (Object.values(HOMES).some(([hx, hy]) => Math.hypot(hx - lx, hy - ly) < 230) || LAKES.some(l => Math.hypot(l[0] - lx, l[1] - ly) < 320)) continue;
      LAKES.push([lx, ly, R(70, 150), R(40, 90), R(0, 3.14)]); i++;
    }
  }
  // estrechos rectos entre continentes (fosas tectónicas)
  for (const fn of LY.rifts) FAULTS.push(fn(R));
  // arco de islas del sur, alrededor de Saltmar
  if (LY.arc) {
    const [sx, sy] = HOMES[who.saltmar]; LANDS.push([sx, sy, R(170, 210), R(70, 90), 1.1, R(-0.4, 0.1)]);
    let ax = 1150 + R(0, 120);
    while (ax < 2800) { const ay = 1960 - (ax - 1150) * R(0.08, 0.16) + R(-50, 50); if (Math.abs(ax - sx) > 260) LANDS.push([ax, ay, R(60, 150), R(25, 55), 1.1, R(-0.6, 0.3)]); ax += R(170, 300); }
  }
  // islas pequeñas sueltas (archipiélago)
  for (let i = 0, t = 0; i < (LY.isles || 0) && t < 400; t++) {
    const x = R(120, 2880), y = R(120, 1960);
    if (WRAP && (x < SEAM + 160 || x > 3000 - SEAM - 160)) continue;
    if (Object.values(HOMES).some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 380)) continue;
    LANDS.push([x, y, R(60, 130), R(35, 70), 1.1, R(0, 3.14)]); i++;
  }
  // islas sueltas del norte y los bordes
  const isl = [[R(900, 1250), R(120, 200)], [R(1950, 2300), R(110, 190)], [R(90, 220), R(1820, 1960)], [R(2850, 2930), R(180, 320)], [R(30, 120), R(160, 300)], [R(2860, 2950), R(1650, 1900)]];
  for (const [x, y] of isl) if (r() < 0.85 && !(WRAP && (x < SEAM + 160 || x > 3000 - SEAM - 160))) { LANDS.push([x, y, R(70, 160), R(30, 60), 1.1, R(0, 3.14)]); if (r() < 0.5) LANDS.push([x + R(-150, 150), y + R(-60, 60), R(30, 60), R(18, 30), 1, R(0, 3.14)]); }
  // mapa enorme: el mismo diseño, estirado (las provincias mantienen su tamaño, así que hay 3 veces más)
  if (MS !== 1) {
    for (const f in HOMES) HOMES[f] = [HOMES[f][0] * MS, HOMES[f][1] * MS];
    for (const l of LANDS) { l[0] *= MS; l[1] *= MS; l[2] *= MS; l[3] *= MS; }
    for (const f of FAULTS) { f.a = [f.a[0] * MS, f.a[1] * MS]; f.b = [f.b[0] * MS, f.b[1] * MS]; f.w *= MS; }
    for (const l of LAKES) { l[0] *= MS; l[1] *= MS; l[2] *= MS; l[3] *= MS; }
  }
}
genShape();
function segDist(x, y, f) {
  const [ax, ay] = f.a, [bx, by] = f.b, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
  const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2));
  return [Math.hypot(x - ax - u * dx, y - ay - u * dy), u];
}
const faultNear = (x, y, t) => { let best = 1e9; for (const f of FAULTS) if (f.t === t) { const [d] = segDist(x, y, f); if (d / f.w < best) best = d / f.w; } return best; };
const OLD_NAMES = { [_t('Bosque Lirio')]: 'bosque', [_t('Velo Gris')]: 'bosque', [_t('Fuentenieve')]: 'bosque', [_t('Robledal')]: 'bosque', [_t('Picos Hondos')]: 'montana', [_t('Hornoviejo')]: 'montana', [_t('Cumbre Helada')]: 'montana', [_t('Dientes de Lobo')]: 'montana', [_t('Colinas de Brasa')]: 'colina', [_t('Pasos Grises')]: 'colina', [_t('El Yermo')]: 'colina', [_t('Campos de Oro')]: 'llanura', [_t('Vado del Ciervo')]: 'llanura', [_t('Lindemar')]: 'llanura', [_t('Valle de Orn')]: 'llanura', [_t('Marjal de Juncos')]: 'llanura', [_t('Tres Torres')]: 'llanura', [_t('Bahía Turquesa')]: 'costa', [_t('Cabo Corsario')]: 'costa', [_t('Dunas de Nácar')]: 'costa', [_t('Ciénaga Ámbar')]: 'costa', [_t('Llanos de Ceniza')]: 'ceniza', [_t('Garganta Negra')]: 'ceniza', [_t('Brasas Rotas')]: 'ceniza' };
const SYL_A = ['Val', 'Mor', 'Ar', 'Bel', 'Cal', 'Dor', 'El', 'Fen', 'Gal', 'Har', 'Ist', 'Kel', 'Lor', 'Mar', 'Nor', 'Os', 'Pel', 'Ros', 'Sar', 'Tor', 'Ul', 'Ver', 'Yr', 'Bran', 'Cor', 'Drav', 'Eld', 'Gor', 'Hal', 'Lin', 'Mir', 'Ner', 'Ost', 'Rav', 'Sil', 'Tal', 'Wen', 'Aes', 'Thar', 'Bri'];
const SYL_B = ['dor', 'mar', 'wen', 'gard', 'hal', 'ford', 'mere', 'rin', 'oth', 'ias', 'orn', 'ath', 'eth', 'ion', 'os', 'ham', 'dun', 'vel', 'wick', 'aran', 'ost', 'hen'];
const TPL = {
  llanura: [_t('Campos de %'), _t('Vega de %'), _t('Llanos de %'), '%', '%', _t('Prados de %')],
  bosque: [_t('Bosque de %'), _t('Umbría de %'), _t('Fronda de %'), '%', '%'],
  montana: [_t('Picos de %'), _t('Cumbres de %'), _t('Paso de %'), '%'],
  colina: [_t('Colinas de %'), _t('Lomas de %'), _t('Atalaya de %'), '%'],
  arrecife: [_t('Arrecife de %'), _t('Jardín de coral de %'), _t('Fosa de %'), _t('Bajos de %')],
  costa: [_t('Puerto %'), _t('Cabo %'), _t('Bahía de %'), _t('Playas de %'), '%'],
  ceniza: [_t('Yermo de %'), _t('Brasas de %'), _t('Cenizas de %'), _t('Sima de %')],
};
const SEEDS = [];            // [name, x, y, terrain, owner, cap, ruin, island, islandFlag, city]
let VALCORONA = 0, UMBRAL_CAP = 0;
const DEPOSITS = {};
const DEP_N = { grano: _t('Valle fértil'), madera: _t('Bosque antiguo'), hierro: _t('Veta de hierro'), oro: _t('Mina de oro'), piedra: _t('Cantera') };
const DEP_V = { grano: 7, madera: 6, hierro: 6, oro: 5, piedra: 6 };

// ---------- RNG y ruido ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(WSEED, 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y) { return vnoise(x, y) * 0.5 + vnoise(x * 2.1 + 17, y * 2.1 + 9) * 0.3 + vnoise(x * 4.3 + 41, y * 4.3 + 3) * 0.2; }

// ---------- Geografía ----------
function landVal(x, y) {
  if (CAMPW) return CAMPGEO.landAt(x, y);
  // atajo: lejos de toda masa de tierra (contando la deformación máxima de ±205 px) es mar seguro
  let near = false;
  for (const L of LANDS) { const dx = x - L[0], dy = y - L[1], R = (L[2] > L[3] ? L[2] : L[3]) * 1.62 + 210; if (dx * dx + dy * dy < R * R) { near = true; break; } }
  if (!near) return -1;
  // deformación del dominio: costas quebradas en vez de óvalos
  const qx = x + (fbm(x / 320, y / 320) - 0.5) * 340 + (fbm(x / 95 + 3, y / 95 + 7) - 0.5) * 70;
  const qy = y + (fbm(x / 320 + 41, y / 320 + 13) - 0.5) * 340 + (fbm(x / 95 + 23, y / 95 + 51) - 0.5) * 70;
  let m = -9, nzB = 1;
  for (const [cx, cy, rx, ry, nz, an] of LANDS) {
    const ux = qx - cx, uy = qy - cy, rm = (rx > ry ? rx : ry) * 1.62; if (ux * ux + uy * uy > rm * rm) continue; // no puede superar −1.6
    const c = Math.cos(an), s = Math.sin(an);
    const dx = (ux * c + uy * s) / rx, dy = (-ux * s + uy * c) / ry, v = 1 - dx * dx - dy * dy;
    if (v > m) { m = v; nzB = nz; }
  }
  if (m < -1.6) return -1;
  if (WRAP) { const e = Math.min(x, W - x) / MS; if (e < SEAM * 1.6) m -= ((SEAM * 1.6 - e) / (SEAM * 1.6)) ** 1.5 * 2.6; }
  m += ((fbm(x / 180, y / 180) - 0.5) * 0.55 + (fbm(x / 56 + 50, y / 56) - 0.5) * 0.24) * nzB + (fbm(x / 22 + 9, y / 22) - 0.5) * 0.12 + (Math.abs(vnoise(x / 40 + 5, y / 40 + 2) - 0.5) - 0.25) * 0.12;
  // fallas: fosas que hunden la tierra en líneas casi rectas
  for (const f of FAULTS) {
    if (f.t !== 'rift') continue;
    const [d, u] = segDist(x, y, f); if (d > f.w * 3.8) continue;
    const taper = Math.min(1, u * 6, (1 - u) * 6), w = f.w * (0.75 + 0.5 * vnoise(u * 9 + f.a[0], 3.3));
    m -= f.k * Math.exp(-((d / w) ** 2)) * taper;
  }
  // grandes lagos interiores (forma quebrada por la misma deformación)
  for (const [lx, ly, rx, ry, an] of LAKES) {
    const ux = qx - lx, uy = qy - ly; if (Math.abs(ux) > rx * 1.5 + 60 || Math.abs(uy) > rx * 1.5 + 60) continue;
    const c = Math.cos(an), s = Math.sin(an), dx = (ux * c + uy * s) / rx, dy = (-ux * s + uy * c) / ry, l = 1 - dx * dx - dy * dy;
    if (l > -0.3) m -= (l + 0.3) * 2.2;
  }
  return m;
}
let LANDCOMP = null, REEF = null, REEFS = []; // REEF: el de los tritones; REEFS: ese y los sueltos
// busca el punto de mar más lejano a toda costa y levanta ahí el arrecife: 4 provincias en cruz, todas con salida a mar abierto
function placeReef(land) {
  const S = 6, w = Math.floor(GW / S), h = Math.floor(GH / S), at = (x, y) => land[y * S * GW + x * S], shore = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) && !(x && at(x - 1, y) && x < w - 1 && at(x + 1, y) && y && at(x, y - 1) && y < h - 1 && at(x, y + 1))) shore.push(x, y);
  let best = 0, bx = 0, by = 0; const m = Math.ceil(200 * RS / S), my = Math.ceil((WRAP ? 330 * MS : 200) * RS / S); // lejos de los hielos de los polos
  const scan = my0 => { for (let y = my0; y < h - my0; y += 2) for (let x = m; x < w - m; x += 2) {
    if (at(x, y)) continue; let d = 1e9;
    for (let i = 0; i < shore.length; i += 2) { let dx = Math.abs(shore[i] - x); if (WRAP && dx > w / 2) dx = w - dx; const q = dx * dx + (shore[i + 1] - y) ** 2; if (q < d) { d = q; if (d <= best) break; } }
    if (d > best) { best = d; bx = x; by = y; }
  } };
  scan(my); if (Math.sqrt(best) * S / RS < 230) { best = 0; scan(m); }
  const r = Math.min(150, Math.sqrt(best) * S / RS - 50); if (r < 90) return null; // sin lugar: los tritones empiezan en la costa, como antes
  const X = (bx * S + 0.5) / RS, Y = (by * S + 0.5) / RS, R = { x: X, y: Y, r, n: 4 }, q = mulberry32(WSEED + 31), a0 = q() * 1.57;
  R.a = a0; REEFS = [R];
  // arrecifes sueltos: de 1 o 2 provincias, neutrales, en lugares al azar lejos de las costas y entre sí; cuántos depende de la partida
  if (manyReefs(WSEED)) { const want = Math.round((5 + q() * 5) * MS * MS), wx = v => WRAP && v > W / 2 ? W - v : v;
    for (let t = 0; t < 500 && REEFS.length <= want; t++) {
      const n = q() < 0.35 ? 2 : 1, rr = n === 2 ? 84 + q() * 10 : 56 + q() * 12, cx = m + Math.floor(q() * (w - 2 * m)), cy = my + Math.floor(q() * (h - 2 * my)), px = (cx * S + 0.5) / RS, py = (cy * S + 0.5) / RS, a = q() * 3.14;
      if (at(cx, cy) || REEFS.some(o => Math.hypot(wx(Math.abs(o.x - px)), o.y - py) < o.r + rr + 70)) continue;
      const lim = ((rr + 40) * RS / S) ** 2; let ok = true;
      for (let i = 0; i < shore.length; i += 2) { let dx = Math.abs(shore[i] - cx); if (WRAP && dx > w / 2) dx = w - dx; if (dx * dx + (shore[i + 1] - cy) ** 2 < lim) { ok = false; break; } }
      if (ok) REEFS.push({ x: px, y: py, r: rr, n, a });
    } }
  const fresh = !SEEDS.some(s => s[3] === 'arrecife');
  for (const o of REEFS) markReef(land, o, fresh);
  return R;
}
function markReef(land, R, fresh) {
  const { x: X, y: Y, r, a: a0, n } = R;
  for (let y = Math.max(0, Math.floor((Y - r * 1.1) * RS)); y <= Math.min(GH - 1, (Y + r * 1.1) * RS); y++) for (let x = Math.max(0, Math.floor((X - r * 1.1) * RS)); x <= Math.min(GW - 1, (X + r * 1.1) * RS); x++) if (reefEdge(R, (x + 0.5) / RS, (y + 0.5) / RS) > 0) land[y * GW + x] = 1;
  if (fresh) for (let i = 0; i < n; i++) { const a = a0 + i * 6.284 / n, k = n === 1 ? 0 : n === 2 ? 0.48 : 0.55; SEEDS.push([null, Math.round(X + Math.cos(a) * r * k), Math.round(Y + Math.sin(a) * r * k), 'arrecife', 'neutral', 0, 0, 0, 0, 0, 0, null]); }
}
// cuánto falta hasta el borde del arrecife (positivo adentro), con contorno irregular
const reefEdge = (R, x, y) => { const dx = x - R.x, dy = y - R.y; return R.r * (0.9 + (vnoise(x / 42 + 8, y / 42 + 3) - 0.5) * 0.36) - Math.hypot(dx, dy); };
function genSeeds() {
  if (SEEDS.length) return;
  const rng = mulberry32(WSEED), D = 100, pts = [], TRIES = CAMPW ? 0 : Math.round(50000 * MS * MS);
  const far = (x, y, d) => pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= d * d);
  if (!CAMPW) for (const f in HOMES) pts.push([HOMES[f][0], HOMES[f][1]]);
  for (let t = 0; t < TRIES; t++) {
    const x = 30 + rng() * (W - 60), y = 30 + rng() * (H - 60);
    if (landVal(x, y) > 0.08 && far(x, y, D)) pts.push([x, y]);
  }
  const used = new Set(Object.values(CAP_NAMES)); let reefN = 0; // las 4 provincias del arrecife llevan nombres distintos
  const nameFor = ter => {
    const old = Object.keys(OLD_NAMES).filter(n => OLD_NAMES[n] === ter && !used.has(n));
    if (old.length && rng() < 0.2) { const n = old[Math.floor(rng() * old.length)]; used.add(n); return n; }
    for (let k = 0; k < 400; k++) {
      const a = SYL_A[Math.floor(rng() * SYL_A.length)], b = SYL_B[Math.floor(rng() * SYL_B.length)]; if (a.toLowerCase() === b) continue;
      const core = a + b, t = TPL[ter][ter === 'arrecife' ? reefN % 4 : Math.floor(rng() * TPL[ter].length)], n = t.replace('%', core);
      if (!used.has(n) && !used.has(core)) { if (ter === 'arrecife') reefN++; used.add(n); used.add(core); return n; }
    }
    return _t('Tierra ') + used.size;
  };
  genSeeds.nameFor = nameFor;
  if (CAMPW) { SEEDS.push(...CAMPGEO.seeds(nameFor)); return; }
  const coastal = (x, y) => { for (let a = 0; a < 8; a++) { if (landVal(x + Math.cos(a * 0.785) * 75, y + Math.sin(a * 0.785) * 75) <= 0) return true; } return false; };
  pts.forEach(([x, y]) => {
    let ter;
    const e = fbm(x / 330, y / 330), m = fbm(x / 300 + 19, y / 300 + 4) + (x < 1000 * MS ? 0.22 : 0);
    const rg = faultNear(x, y, 'ridge');
    // ceniza viva (Emiliano 2026-12-13): el este ya no nace todo de ceniza; esta zona recibe su bioma real (sin tocar el azar del resto del mundo) y la ceniza la pone Umbral al conquistar
    const east = WLAY.old ? x + (fbm(x / 200, y / 200 + 40) - 0.5) * 200 > 2260 * MS && y < 1650 * MS : Math.hypot(x - HOMES.umbral[0], y - HOMES.umbral[1]) + (fbm(x / 200, y / 200 + 40) - 0.5) * 240 < 470 * MS;
    if (east && rg < 1.1) ter = 'montana';
    else if (east ? coastal(x, y) && hash2(Math.round(x), Math.round(y)) < 0.7 : coastal(x, y) && rng() < 0.7) ter = 'costa';
    else if (e > 0.7 || rg < 1.3) ter = 'montana';
    else if (e > 0.61 || rg < 2.4) ter = 'colina';
    else if (m > 0.55) ter = 'bosque';
    else ter = 'llanura';
    SEEDS.push([null, Math.round(x), Math.round(y), ter, 'neutral', 0, 0, 0, 0, 0, 0, null]);
  });
}
function landMask() {
  if (LANDCOMP) return LANDCOMP;
  const lab = new Int32Array(GW * GH).fill(-1), land = new Uint8Array(GW * GH);
  // se evalúa cada 2 píxeles y se interpola (mitad de tiempo de carga, mismo contorno)
  const cw = (GW >> 1) + 2, ch = (GH >> 1) + 2, cv = new Float32Array(cw * ch);
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) cv[cy * cw + cx] = landVal((cx * 2 + 0.5) / RS, (cy * 2 + 0.5) / RS);
  for (let py = 0; py < GH; py++) { const cy = py >> 1, fy = (py & 1) * 0.5; for (let px = 0; px < GW; px++) {
    const cx = px >> 1, fx = (px & 1) * 0.5, i = cy * cw + cx;
    const v = (cv[i] * (1 - fx) + cv[i + 1] * fx) * (1 - fy) + (cv[i + cw] * (1 - fx) + cv[i + cw + 1] * fx) * fy;
    if (v > 0) land[py * GW + px] = 1;
  } }
  REEFS = []; REEF = isReefSeed(WSEED) ? placeReef(land) : null;
  if (CAMPW) { const [x, y] = CAMPGEO.caps().triton; REEF = { x, y, r: 150, n: 4, a: 0.6 }; REEFS = [REEF]; markReef(land, REEF, !SEEDS.some(s => s[3] === 'arrecife')); }
  let nc = 0; const st = [];
  for (let i = 0; i < GW * GH; i++) if (land[i] && lab[i] < 0) {
    lab[i] = nc; st.push(i);
    while (st.length) { const v = st.pop(), x = v % GW; for (const w of [v - 1, v + 1, v - GW, v + GW]) { if (w < 0 || w >= GW * GH || (w === v - 1 && x === 0) || (w === v + 1 && x === GW - 1)) continue; if (land[w] && lab[w] < 0) { lab[w] = nc; st.push(w); } } }
    nc++;
  }
  return LANDCOMP = lab;
}
const pix = (x, y) => Math.min(GH - 1, Math.max(0, Math.floor(y * RS))) * GW + Math.min(GW - 1, Math.max(0, Math.floor(x * RS)));
function rasterize() {
  const lab = landMask(), ids = new Int16Array(GW * GH).fill(-1);
  SEEDS.forEach(s => { s[10] = lab[pix(s[1], s[2])]; });
  if (CAMPW) { // las provincias de la campaña ya vienen repartidas; aquí solo se suman las del arrecife de Nerath
    const c = CAMPGEO.raster(GW, GH, RS, lab), rf = SEEDS.map((s, i) => i).filter(i => SEEDS[i][3] === 'arrecife');
    if (REEF) for (let py = Math.floor((REEF.y - 170) * RS); py < (REEF.y + 170) * RS; py++) for (let px = Math.floor((REEF.x - 170) * RS); px < (REEF.x + 170) * RS; px++) { const i = py * GW + px; if (lab[i] < 0 || reefEdge(REEF, (px + 0.5) / RS, (py + 0.5) / RS) <= 0) continue; let b = -1, bd = 1e12; for (const k of rf) { const d = (SEEDS[k][1] - px / RS) ** 2 + (SEEDS[k][2] - py / RS) ** 2; if (d < bd) { bd = d; b = k; } } c[i] = b; }
    return c;
  }
  const C = 120, gw = Math.ceil(W / C) + 1, gh = Math.ceil(H / C) + 1, grid = Array.from({ length: gw * gh }, () => []);
  SEEDS.forEach((s, i) => grid[Math.floor(s[2] / C) * gw + Math.floor(s[1] / C)].push(i));
  const MAXD = 220 * 220;
  for (let py = 0; py < GH; py++) for (let px = 0; px < GW; px++) {
    const c = lab[py * GW + px]; if (c < 0) continue;
    const x = (px + 0.5) / RS, y = (py + 0.5) / RS;
    const wx = x + (fbm(x / 70, y / 70) - 0.5) * 90, wy = y + (fbm(x / 70 + 30, y / 70 + 70) - 0.5) * 90;
    const gx = Math.floor(wx / C), gy = Math.floor(wy / C);
    let best = -1, bd = 1e12;
    for (let yy = gy - 2; yy <= gy + 2; yy++) for (let xx = gx - 2; xx <= gx + 2; xx++) {
      if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue;
      for (const i of grid[yy * gw + xx]) { if (SEEDS[i][10] !== c) continue; const dx = wx - SEEDS[i][1], dy = wy - SEEDS[i][2], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    }
    if (bd < MAXD) ids[py * GW + px] = best;
  }
  return ids;
}
function buildGeo() {
  genSeeds();
  let ids = rasterize();
  const areaOf = () => { const a = new Int32Array(SEEDS.length); for (const v of ids) if (v >= 0) a[v]++; return a.map(v => v / (RS * RS)); };
  let area = areaOf();
  if (!SEEDS[0][0] && area.some(a => a < 1600)) { for (let i = SEEDS.length - 1; i >= 0; i--) if (area[i] < 1600) SEEDS.splice(i, 1); ids = rasterize(); area = areaOf(); }
  const N = SEEDS.length;
  const cnt = new Map();
  for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW - 1; x++) {
    const a = ids[y * GW + x]; if (a < 0) continue;
    for (const b of [ids[y * GW + x + 1], ids[(y + 1) * GW + x]]) {
      if (b >= 0 && b !== a) { const k = a < b ? a * 4096 + b : b * 4096 + a; cnt.set(k, (cnt.get(k) || 0) + 1); }
    }
  }
  const adj = Array.from({ length: N }, () => new Set());
  for (const [k, c] of cnt) if (c >= 8 * RS) { const a = Math.floor(k / 4096), b = k % 4096; adj[a].add(b); adj[b].add(a); }
  // islas: componentes de tierra conectada
  { const comp = new Int16Array(N).fill(-1); let nc = 0;
    for (let i = 0; i < N; i++) if (comp[i] < 0) { const st = [i]; comp[i] = nc; while (st.length) { const v = st.pop(); for (const w of adj[v]) if (comp[w] < 0) { comp[w] = nc; st.push(w); } } nc++; }
    const sizes = new Array(nc).fill(0); comp.forEach(c => sizes[c]++); const main = sizes.indexOf(Math.max(...sizes));
    SEEDS.forEach((s, i) => { s[8] = comp[i] === main ? 0 : 1; s[10] = comp[i]; }); }
  const sea = buildSea(ids, adj, N);
  const vids = REEF ? ids.map(v => isReef(v) ? -1 : v) : ids; // lo que se dibuja como tierra: el arrecife se ve como mar
  const geo = { ids, vids, sids: sea.sids, coast: sea.coast, sea: sea.zones, adj: adj.map(s => [...s]) };
  NL = N; SEAZ = sea.zones.map((z, k) => ({ id: N + k, name: z.name, x: z.x, y: z.y, lake: z.lake, sea: true, terrain: 'mar', owner: 'mar', b: { muro: 0, prod: 0 }, queue: [], siege: null, battle: 0 }));
  coastPull(geo, N);
  assignWorld(geo, area);
  return geo;
}
// provincias costeras (Emiliano 2026-12-08): el punto de la provincia, donde está o se funda la ciudad, va al lado del agua
// (el dibujo de las provincias ya está hecho; solo se mueve el punto hacia la orilla más cercana, dejando lugar para la muralla)
function coastPull(geo, N) {
  const { ids, sids } = geo, best = new Float64Array(N).fill(1e18), bx = new Float64Array(N), by = new Float64Array(N);
  for (let py = 1; py < GH - 1; py++) for (let px = 1; px < GW - 1; px++) {
    const k = py * GW + px, i = ids[k]; if (i < 0 || !geo.coast[i]) continue;
    if (sids[k - 1] < 0 && sids[k + 1] < 0 && sids[k - GW] < 0 && sids[k + GW] < 0) continue;
    const x = (px + 0.5) / RS, y = (py + 0.5) / RS, d = (x - SEEDS[i][1]) ** 2 + (y - SEEDS[i][2]) ** 2;
    if (d < best[i]) { best[i] = d; bx[i] = x; by[i] = y; }
  }
  for (let i = 0; i < N; i++) {
    if (!geo.coast[i] || best[i] > 1e17 || isReef(i)) continue;
    const s = SEEDS[i], d = Math.sqrt(best[i]), inset = 24;
    if (d <= inset) continue;
    const t = (d - inset) / d, nx = s[1] + (bx[i] - s[1]) * t, ny = s[2] + (by[i] - s[2]) * t;
    const px = Math.floor(nx * RS), py = Math.floor(ny * RS);
    if (px >= 0 && py >= 0 && px < GW && py < GH && ids[py * GW + px] === i) { s[1] = nx; s[2] = ny; }
  }
}
// Zonas de mar: el agua se reparte en regiones navegables (los lagos grandes también)
function buildSea(ids, adj, N) {
  const lab = landMask(), M = GW * GH, comp = new Int32Array(M).fill(-1), sizes = [], border = [];
  for (let i = 0; i < M; i++) if (lab[i] < 0 && comp[i] < 0) {
    const c = sizes.length, st = [i]; comp[i] = c; let n = 0, bd = false;
    while (st.length) { const v = st.pop(), x = v % GW, y = (v / GW) | 0; n++; if (x === 0 || y === 0 || x === GW - 1 || y === GH - 1) bd = true;
      if (x > 0 && lab[v - 1] < 0 && comp[v - 1] < 0) { comp[v - 1] = c; st.push(v - 1); }
      if (x < GW - 1 && lab[v + 1] < 0 && comp[v + 1] < 0) { comp[v + 1] = c; st.push(v + 1); }
      if (WRAP && x === 0 && lab[v + GW - 1] < 0 && comp[v + GW - 1] < 0) { comp[v + GW - 1] = c; st.push(v + GW - 1); }
      if (WRAP && x === GW - 1 && lab[v - GW + 1] < 0 && comp[v - GW + 1] < 0) { comp[v - GW + 1] = c; st.push(v - GW + 1); }
      if (y > 0 && lab[v - GW] < 0 && comp[v - GW] < 0) { comp[v - GW] = c; st.push(v - GW); }
      if (y < GH - 1 && lab[v + GW] < 0 && comp[v + GW] < 0) { comp[v + GW] = c; st.push(v + GW); } }
    sizes.push(n); border.push(bd);
  }
  const MIN = 2500 * (RS / 0.75) ** 2, rng = mulberry32(WSEED + 5), pts = [], D = 250 * RS;
  for (let t = 0; t < 30000 * MS * MS; t++) {
    const px = Math.floor(rng() * GW), py = Math.floor(rng() * GH), i = py * GW + px, c = comp[i];
    if (c < 0 || sizes[c] < MIN) continue;
    // lejos de la costa, mejor; y separadas entre sí
    if (pts.some(p => { let dx = Math.abs(p[0] - px); if (WRAP) dx = Math.min(dx, GW - dx); return dx * dx + (p[1] - py) ** 2 < D * D; })) continue;
    pts.push([px, py, c]);
  }
  // componentes sin semilla (lagos): una en su píxel más central
  const has = new Set(pts.map(p => p[2]));
  const sx = new Float64Array(sizes.length), sy = new Float64Array(sizes.length);
  for (let i = 0; i < M; i++) { const c = comp[i]; if (c >= 0 && sizes[c] >= MIN && !has.has(c)) { sx[c] += i % GW; sy[c] += (i / GW) | 0; } }
  const bestPix = new Map();
  for (let i = 0; i < M; i++) { const c = comp[i]; if (c >= 0 && sizes[c] >= MIN && !has.has(c)) { const d = (i % GW - sx[c] / sizes[c]) ** 2 + (((i / GW) | 0) - sy[c] / sizes[c]) ** 2; const b = bestPix.get(c); if (!b || d < b[0]) bestPix.set(c, [d, i]); } }
  for (const [c, [, i]] of bestPix) pts.push([i % GW, (i / GW) | 0, c]);
  // crecimiento simultáneo desde cada semilla (8 vecinos): zonas contiguas por el agua
  const sids = new Int16Array(M).fill(-1), q = new Int32Array(M); let qh = 0, qt = 0;
  pts.forEach(([px, py], k) => { const i = py * GW + px; sids[i] = k; q[qt++] = i; });
  const nb = [-1, 1, -GW, GW, -GW - 1, -GW + 1, GW - 1, GW + 1];
  while (qh < qt) { const v = q[qh++], x = v % GW, k = sids[v];
    for (let j = 0; j < 8; j++) { let w = v + nb[j]; const y = (v / GW) | 0, ty = y + (j < 2 ? 0 : j === 2 || j === 4 || j === 5 ? -1 : 1);
      if (WRAP) { if (ty < 0 || ty >= GH) continue; const tx = x + (j === 0 || j === 4 || j === 6 ? -1 : j === 1 || j === 5 || j === 7 ? 1 : 0); w = ty * GW + ((tx + GW) % GW); }
      else { const wx = w % GW; if (w < 0 || w >= M || Math.abs(wx - x) > 1) continue; }
      if (sids[w] < 0 && comp[w] >= 0 && sizes[comp[w]] >= MIN) { sids[w] = k; q[qt++] = w; } } }
  const S = pts.length, cnt = new Map(), coast = new Uint8Array(N);
  for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW - (WRAP ? 0 : 1); x++) {
    const i = y * GW + x;
    for (const j of [x === GW - 1 ? i - GW + 1 : i + 1, i + GW]) {
      const a = sids[i], b = sids[j];
      let ka = -1, kb = -1;
      if (a >= 0 && b >= 0 && a !== b) { ka = N + a; kb = N + b; }
      else if (a >= 0 && ids[j] >= 0) { ka = N + a; kb = ids[j]; }
      else if (b >= 0 && ids[i] >= 0) { ka = N + b; kb = ids[i]; }
      else continue;
      const key = ka < kb ? ka * 4096 + kb : kb * 4096 + ka; cnt.set(key, (cnt.get(key) || 0) + 1);
    }
  }
  while (adj.length < N + S) adj.push(new Set());
  for (const [key, c] of cnt) { const a = Math.floor(key / 4096), b = key % 4096; if (c >= (a >= N && b >= N ? 6 : 4)) { adj[a].add(b); adj[b].add(a); if (a < N) coast[a] = 1; if (b < N) coast[b] = 1; } }
  const used = new Set(), r2 = mulberry32(WSEED + 9);
  const zones = pts.map(([px, py, c]) => {
    const lake = !border[c]; let n;
    for (let t = 0; t < 50; t++) { const core = SYL_A[Math.floor(r2() * SYL_A.length)] + SYL_B[Math.floor(r2() * SYL_B.length)]; n = lake ? _t('Lago ') + core : ([_t('Mar de '), _t('Golfo de '), _t('Aguas de '), _t('Bahía de ')])[Math.floor(r2() * 4)] + core; if (!used.has(n)) break; }
    used.add(n); return { x: Math.round((px + 0.5) / RS), y: Math.round((py + 0.5) / RS), name: n, lake };
  });
  return { sids, coast, zones };
}
// Reinos del mar: su capital va siempre en una provincia que da al mar abierto (un lago no cuenta).
// Si su lugar quedó tierra adentro, lo cambian con un reino que esté cerca de la costa. Devuelve las provincias que sirven.
const MAR_F = ['saltmar', 'myrr'];
const openSea = (geo, N, i) => {
  if (!geo.adj[i].some(z => z >= N && !geo.sea[z - N].lake)) return false;
  const [, x, y] = SEEDS[i]; // y con el agua al lado de la ciudad, no en la otra punta de la provincia
  for (let r = 10; r <= 34; r += 4) for (let a = 0; a < 24; a++) { const px = Math.floor(wmod(x + Math.cos(a * 0.2618) * r) * RS), py = Math.floor((y + Math.sin(a * 0.2618) * r) * RS), z = px < 0 || py < 0 || px >= GW || py >= GH ? -1 : geo.sids[py * GW + px]; if (z >= 0 && !geo.sea[z].lake) return true; }
  return false;
};
function marPlaces(geo, area) {
  const N = SEEDS.length, room = i => { const q = [i]; for (let k = 0; k < q.length && q.length < 4; k++) for (const n of geo.adj[q[k]]) if (n < N && !q.includes(n)) q.push(n); return q.length >= 4; };
  const ok = SEEDS.map((s, i) => i).filter(i => area[i] > 2400 && !isReef(i) && openSea(geo, N, i) && room(i));
  const far = f => Math.min(...ok.map(i => Math.hypot(SEEDS[i][1] - HOMES[f][0], SEEDS[i][2] - HOMES[f][1]))), rng = mulberry32(WSEED + 31), NEAR = 170 * MS;
  for (const f of MAR_F) {
    if (!ok.length || far(f) <= NEAR) continue;
    const can = Object.keys(HOMES).filter(g => g !== 'umbral' && (g === f || !MAR_F.includes(g))).sort((a, b) => far(a) - far(b)), good = can.filter(g => far(g) <= NEAR);
    const g = good.length ? good[Math.floor(rng() * good.length)] : can[0]; [HOMES[f], HOMES[g]] = [HOMES[g], HOMES[f]];
  }
  return ok;
}
function assignWorld(geo, area) {
  if (CAMPW) return campWorld(geo, area);
  if (SEEDS[0][0]) return;
  const rng = mulberry32(WSEED + 77), N = SEEDS.length, taken = new Set();
  const dist = (i, x, y) => Math.hypot(SEEDS[i][1] - x, SEEDS[i][2] - y);
  const mar = isMarSeed(WSEED) ? marPlaces(geo, area) : null, order = Object.keys(HOMES);
  if (mar) order.sort((a, b) => MAR_F.includes(b) - MAR_F.includes(a)); // los del mar eligen primero, así nadie les ocupa la costa
  order.forEach(f => {
    const [hx, hy] = HOMES[f], sea = mar && mar.length && MAR_F.includes(f); let cap = -1, bd = 1e12;
    SEEDS.forEach((s, i) => { let d = dist(i, hx, hy); if (sea) for (const g in HOMES) if (g !== f) d += 2 * Math.max(0, 340 - dist(i, ...HOMES[g])); // ni encima de otro reino
      if (!taken.has(i) && area[i] > 2400 && d < bd && (!sea || mar.includes(i))) { bd = d; cap = i; } });
    const mine = [cap]; taken.add(cap);
    while (mine.length < 4) {
      let pick = -1, pd = 1e12;
      for (const m of mine) for (const n of geo.adj[m]) if (n < N && !taken.has(n)) { const d = dist(n, SEEDS[cap][1], SEEDS[cap][2]); if (d < pd) { pd = d; pick = n; } }
      if (pick < 0) break; mine.push(pick); taken.add(pick);
    }
    mine.forEach((i, k) => {
      const s = SEEDS[i]; s[4] = f; s[9] = 1;
      if (f === 'umbral') s[12] = s[3]; // bioma real debajo de la ceniza inicial
      if (k === 0) { s[5] = 1; s[3] = HOME_TER[f]; s[0] = CAP_NAMES[f]; }
      else if (f === 'umbral') s[3] = 'ceniza';
      else if (RACE0(f) === 'durn') s[3] = k % 2 ? 'montana' : 'colina';
      else if (RACE0(f) !== 'myrr') s[3] = HOME_TER[f];
      else s[3] = 'costa';
    });
    if (f === 'aldric') VALCORONA = cap; if (f === 'umbral') UMBRAL_CAP = cap;
  });
  const free = SEEDS.map((s, i) => i).filter(i => !taken.has(i) && area[i] > 2000);
  free.forEach(i => { if (rng() < 0.2) SEEDS[i][9] = 1; });
  for (const [x, y] of [[2160, 980], [1000, 1000], [1560, 1700], [560, 1020]].map(([a, b]) => [a * MS, b * MS])) {
    const c = free.filter(i => !SEEDS[i][6] && SEEDS[i][3] !== 'ceniza').sort((a, b) => dist(a, x, y) - dist(b, x, y))[0];
    if (c !== undefined) { SEEDS[c][6] = 1; SEEDS[c][9] = 0; }
  }
  SEEDS.forEach(s => { if (!s[0]) s[0] = genSeeds.nameFor(s[3]); });
  const pref = { llanura: 'grano', bosque: 'madera', montana: 'hierro', colina: 'piedra', costa: 'oro', ceniza: 'hierro' };
  SEEDS.forEach((s, i) => { if (area[i] > 2000 && rng() < 0.42) DEPOSITS[i] = rng() < 0.65 ? pref[s[3]] : RES[Math.floor(rng() * 5)]; });
  const tk = Object.keys(TRAITS);
  SEEDS.forEach((s, i) => {
    if (s[5] || rng() > 0.3) return;
    const ok = tk.filter(k => (!TRAITS[k].coast || geo.coast[i]) && !(k === 'caballos' && s[3] !== 'llanura') && !(k === 'pantano' && (s[3] === 'montana' || s[3] === 'ceniza')) && !(k === 'paso' && s[3] !== 'montana' && s[3] !== 'colina'));
    if (ok.length) s[11] = ok[Math.floor(rng() * ok.length)];
  });
  SEEDS.forEach((s, i) => { if (s[3] === 'arrecife') { s[5] = s[6] = s[9] = 0; s[11] = null; delete DEPOSITS[i]; } }); // el arrecife no tiene ciudades neutrales, ruinas ni minas
  // el mapa se hornea con el bioma real; s[12] = 1 marca la ceniza con la que arranca Umbral (se pinta encima y puede retroceder)
  SEEDS.forEach(s => { if (typeof s[12] === 'string') { s[3] = s[12] === 'ceniza' ? 'llanura' : s[12]; s[12] = 1; } });
}

// Mundo de la campaña: capitales en su lugar, minas y rasgos sorteados siempre igual, y las zonas cerradas (CWILD) que ningún ejército pisa
let CWILD = null, CEDGE = null;
function campWorld(geo, area) {
  const rng = mulberry32(WSEED + 77), N = SEEDS.length, tk = Object.keys(TRAITS), pref = { llanura: 'grano', bosque: 'madera', montana: 'hierro', colina: 'piedra', costa: 'oro', ceniza: 'hierro' };
  CWILD = new Uint8Array(N); VALCORONA = UMBRAL_CAP = 0;
  SEEDS.forEach((s, i) => {
    const m = s.cm; if (!s[0]) s[0] = genSeeds.nameFor(s[3]);
    if (m && m.wild) { CWILD[i] = 1; s[11] = null; return; }
    if (m && m.kind && m.kind.includes('C')) { s[5] = 1; s[9] = 0; if (m.own === 'aldric') VALCORONA = i; if (m.own === 'umbral') UMBRAL_CAP = i; }
    if (s[3] === 'arrecife') return;
    if (area[i] > 2000 && rng() < 0.42) DEPOSITS[i] = rng() < 0.65 ? pref[s[3]] : RES[Math.floor(rng() * 5)];
    if (s[5] || s[11] || rng() > 0.25) return;
    const ok = tk.filter(k => k !== 'bandidos' && (!TRAITS[k].coast || geo.coast[i]) && !(k === 'caballos' && s[3] !== 'llanura') && !(k === 'pantano' && (s[3] === 'montana' || s[3] === 'ceniza')) && !(k === 'paso' && s[3] !== 'montana' && s[3] !== 'colina'));
    if (ok.length) s[11] = ok[Math.floor(rng() * ok.length)];
  });
  CEDGE = [...CAMPGEO.model().edges.values()].filter(([a, b]) => geo.adj[a].includes(b));
}
const campId = k => { const v = CAMPGEO.model().byId[k]; return v !== undefined ? v : k === 'triton' ? SEEDS.findIndex(s => s[3] === 'arrecife') : -1; }; // provincia de un lugar con nombre del mapa de la campaña
// Campaña corta: solo se juega en state.camp.zone; al ganarla y seguir (state.camp.open) se abre el resto del mapa
let CZ = { z: null, v: null };
function campOut(id) {
  if (!CAMPW || !state || !state.camp || state.camp.open || id == null || id < 0) return false;
  const z = state.camp.zone; if (CZ.z !== z) { const v = new Uint8Array(GEO.adj.length); for (const i of z) { v[i] = 1; for (const n of GEO.adj[i]) if (n >= NL || CWILD[n]) v[n] = v[n] || 2; } CZ = { z, v }; }
  return !CZ.v[id];
}
const campShort = () => CAMPW && !!state && !!state.camp && !state.camp.open; // se está jugando la campaña corta
const campShut = id => CAMPW && ((id < NL && !!CWILD[id]) || campOut(id)); // ¿nadie puede entrar?
function seaAt(x, y) { x = wmod(x); const px = Math.floor(x * RS), py = Math.floor(y * RS); if (px < 0 || py < 0 || px >= GW || py >= GH) return -1; const k = GEO.sids[py * GW + px]; return k < 0 ? -1 : NL + k; }
// nuevo mundo para una partida: borra todo lo generado y lo vuelve a crear con otra semilla
function resetWorld(seed) {
  WSEED = seed >>> 0; CAMPW = isCampSeed(WSEED) && typeof CAMPGEO !== 'undefined'; CWILD = CEDGE = null; setWorldSize(isHugeSeed(WSEED)); SEEDS.length = 0; LANDCOMP = null; for (const k in DEPOSITS) delete DEPOSITS[k];
  genShape(); GEO = buildGeo(); return GEO;
}
let PV_ART = false; // al hornear el mapa, el arrecife cuenta como agua (sin árboles, casas ni playas)
function provAt(x, y) { x = wmod(x); const px = Math.floor(x * RS), py = Math.floor(y * RS); if (px < 0 || py < 0 || px >= GW || py >= GH) return -1; return (PV_ART ? GEO.vids : GEO.ids)[py * GW + px]; }

// ---------- Estado ----------
let GEO = null, state = null;
let NL = 0, SEAZ = [];
const P = id => id < NL ? state.provs[id] : SEAZ[id - NL];
// ---------- Jugadores humanos (uno en solitario, varios en multijugador) ----------
const isHuman = f => !!state && (f === state.player || !!(state.humans && state.humans[f]));
const humanList = () => FIDS.filter(isHuman);
const mpMode = () => (state && state.opt && state.opt.mode) || 'single';
const teamOf = f => { const m = mpMode(); if (m === 'coop') return isHuman(f) ? 'H' : f; if (m === 'teams') return (state.opt.teams && state.opt.teams[f]) || f; return f; };
// compañeros de equipo: alianza fija, no pueden declararse la guerra
const locked = (a, b) => a !== b && mpMode() !== 'single' && mpMode() !== 'pvp' && teamOf(a) === teamOf(b);
const relKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const REL_MAR = { st: 'mar', op: 0 };
function rel(a, b) { if (a === b) return { st: 'propio' }; if (a === 'mar' || b === 'mar') return REL_MAR; if (a === 'neutral' || b === 'neutral') return { st: 'guerra', neutral: true }; return state.rel[relKey(a, b)]; }
const hostile = (a, b) => a !== b && rel(a, b).st === 'guerra';
function canAttack(f, q) { return q.owner !== f && (q.owner === 'neutral' || rel(f, q.owner).st === 'guerra'); }
function passable(f, q) { return q.owner === f || canAttack(f, q) || rel(f, q.owner).st === 'alianza'; }
// murallas (Emiliano 2026-12-08): aliados pasan, neutrales no, enemigos tienen que derribarlas; resistencia según nivel
const WALL_HP = 120, WALL_STOP = 0.82;
const wallMax = p => WALL_HP * (p.b.muro || 0);
const wallHp = p => Math.max(0, wallMax(p) - (p.wallDmg || 0));
const walledUp = p => !p.sea && p.owner !== 'neutral' && (p.b.muro || 0) > 0 && !p.breach;
// ¿la muralla de q frena a f al entrar desde 'from'?
const wallBlocks = (f, q, from) => !(f === 'centauro' && campShort()) && walledUp(q) && f !== q.owner && rel(f, q.owner).st !== 'alianza' && (isCity(q) || !(from != null && from < NL && P(from).owner === q.owner)); // la muralla de una ciudad la rodea: frena se venga de donde se venga
const owned = f => state.provs.filter(p => p.owner === f);
const count = u => u.lan + u.arq + u.cab + (u.gua || 0) + (u.tra || 0) + (u.gal || 0) + (u.nav || 0) + (u.lev || 0) + (EXTRA_U.length ? xsum(u, () => 1) : 0);
const landN = u => u.lan + u.arq + u.cab + (u.gua || 0) + (EXTRA_U.length ? xsum(u, (T, k) => isShip(k) ? 0 : 1) : 0);
const shipN = u => (u.tra || 0) + (u.gal || 0) + (u.nav || 0) + (u.lev || 0) + (EXTRA_U.length ? xsum(u, (T, k) => isShip(k) ? 1 : 0) : 0);
const capOf = u => (u.tra || 0) * 6 + (u.nav || 0) * 2 + (u.gal || 0) + (u.lev || 0) * 4 + (EXTRA_U.length ? xsum(u, (T, k) => isShip(k) ? T.cap || 0 : 0) : 0);
let ZT = null; // plantilla de ejército vacío (se rehace si se agregan tipos de unidad)
const zero = () => { if (!ZT || ZT.n !== UT.length) ZT = { n: UT.length, o: Object.fromEntries(UT.map(k => [k, 0])) }; return { ...ZT.o }; };
const rnd = (a, b) => a + Math.random() * (b - a);
const turnEq = () => Math.floor(state.time / 6) + 1;

const fixU = u => { for (const k of UT) if (u[k] == null) u[k] = 0; return u; };
// experiencia: cada ejército suma las bajas que causa y sube de nivel (máx. 9). Del 1 al 2 hacen falta 5 bajas, luego 10, 20, 40… (se duplica)
const VET_T = [0, 5, 15, 35, 75, 155, 315, 635, 1275], VET_MAX = 9, VET_BONUS = 0.06;
const vetLvl = a => { const x = (a && a.xp) || 0; let l = 1; while (l < VET_MAX && x >= VET_T[l]) l++; return l; };
const vetMult = a => 1 + VET_BONUS * (vetLvl(a) - 1);
const vetNext = a => vetLvl(a) >= VET_MAX ? null : VET_T[vetLvl(a)];
const vetOf = list => { let n = 0, m = 0; for (const a of list) { const c = count(a.u); n += c; m += c * vetMult(a); } return n ? m / n : 1; };
function giveXp(list, kills) {
  const n = list.reduce((t, a) => t + count(a.u), 0); if (!n || !(kills > 0)) return;
  for (const a of list) {
    const before = vetLvl(a); a.xp = (a.xp || 0) + kills * count(a.u) / n; const after = vetLvl(a);
    if (after > before && isHuman(a.f)) { const p = P(a.at); addLog(`${armyName(a)}${p ? _t(' en ') + p.name : ''}${_t(" sube a nivel ")}${after}: +${Math.round(VET_BONUS * (after - 1) * 100)}${_t(" % de ataque y defensa")}${after >= 5 ? _t(', y aguanta mejor la moral lejos de casa') : ''}.`, 'good', a.f); }
  }
}
// al juntar ejércitos la experiencia se promedia según las tropas (los reclutas nuevos la diluyen)
function mixXp(x, y) { const cx = count(x.u), cy = count(y.u); x.xp = cx + cy > 0 ? ((x.xp || 0) * cx + (y.xp || 0) * cy) / (cx + cy) : 0; }
// nombres de ejércitos (Emiliano 2026-12-03): «3.ª Legión», cada reino con su palabra; se pueden renombrar
const ARMY_NOUN = { aldric: _t('Legión'), varn: _t('Mesnada'), thalyr: _t('Guardia'), eldwen: _t('Compañía'), khardun: _t('Hueste'), durnhal: _t('Falange'), myrr: _t('Compañía'), saltmar: _t('Escuadra'), umbral: _t('Horda') };
function autoArmyName(f) { state.armyN = state.armyN || {}; const n = state.armyN[f] = (state.armyN[f] || 0) + 1; return `${n}.ª ${ARMY_NOUN[f] || _t('Compañía')}`; }
function armyName(a) { if (!a.name) a.name = autoArmyName(a.f); return a.name; }
// Límites (Emiliano 2026-12-06: demasiados ejércitos, poco estratégico): cuántos ejércitos tiene cada reino y cuántas tropas por ejército
const ARMY_BASE = 5, ARMY_PER_CITY = 2, ARMY_SIZE = 75, ARMY_SIZE_T = 100; // Emiliano 2026-12-06
const armyCap = f => f === 'neutral' ? 1e9 : f === 'umbral' ? 12 : ARMY_BASE + ARMY_PER_CITY * cityCount(f);
// tope de tropas de TODO el reino (Emiliano 2026-12-06): 75, o 100 con Estado mayor; un ejército nunca supera ese total
// +10 tropas por cada capital ajena que tengas; si te conquistan la tuya, -10 (Emiliano 2026-12-08). Cada reino tiene una sola capital.
const capsHeld = f => { let n = 0; for (const p of state.provs) if (p.capital && p.owner === f) n++; return n; };
const capBonus = f => 10 * (capsHeld(f) - 1);
// +5 tropas por cada ciudad aparte de la capital (Emiliano 2026-12-10, balance con simulaciones)
const TROOPS_PER_CITY = 5;
const citiesBuilt = f => { let n = 0; for (const p of state.provs) if (p.owner === f && isCity(p)) n++; return n; };
const cityTroops = f => TROOPS_PER_CITY * Math.max(0, citiesBuilt(f) - 1);
const troopCap = f => f === 'neutral' ? 1e9 : Math.round((f === 'umbral' ? 220 : ((has(f, 'mando') ? ARMY_SIZE_T : ARMY_SIZE) + capBonus(f) + cityTroops(f)) * (RACE(f) === 'gigante' ? 0.6 : 1)) * difAI(f).cap);
const armySize = troopCap;
const troopsOf = f => { let n = 0; for (const a of state.armies) if (a.f === f) n += count(a.u); return n; };
const troopsQueued = f => { let n = 0; for (const p of state.provs) if (p.owner === f) for (const q of p.queue) if (q.kind === 'unit') n += q.n; return n; };
const troopRoom = f => Math.max(0, Math.floor(troopCap(f) - troopsOf(f) - troopsQueued(f) + 1e-6));
const armiesOf = f => { let n = 0; for (const a of state.armies) if (a.f === f) n++; return n; };
const armyRoom = f => armiesOf(f) < armyCap(f);
function newArmy(f, at, u) { const a = { id: state.nextId++, f, u: { ...zero(), ...u }, at, from: null, to: null, prog: 0, path: [] }; a.name = autoArmyName(f); if (f !== 'neutral') genOf(a); state.armies.push(a); return a; }

function newGame(player, opt, pbs) {
  const pm = {}; for (const pb of pbs || []) if (PUEBLOS[pb]) pm[pb] = pb;
  const out = (opt && opt.outFix) || realmsOut(player, Object.keys(pm), opt && opt.realms); // el desafío del día fija los rivales
  applyPueblos(pm, out);
  state = { v: 5, sto2: 1, seed: WSEED, time: 0, speed: 1, player, opt: { fog: false, hidden: false, ...(opt || {}) }, seen: {}, provs: [], armies: [], factions: {}, rel: {}, log: [], proposals: [], asked: {}, over: null, nextId: 1, pers: null, timers: { ai: {}, dip: 6, spawn: 6, check: 1 } }; state.pers = assignPers();
  // Umbral despierta de a poco (Emiliano 2026-12-20): si lo maneja la IA, empieza sin tierras; su rincón del mapa queda libre
  const sleep = player !== 'umbral' && !(opt && (opt.umbAwake || opt.esc)); // la escaramuza dura 10 días: ahí Umbral sigue como antes
  if (sleep) state.umb = { wake: UMB_WAKE * 24, woke: false, cap: null, next: 20 };
  SEEDS.forEach((s, i) => {
    let [name, x, y, terrain, owner0, cap0, ruin, , island, city0] = s;
    const zz = sleep && owner0 === 'umbral'; if (zz && cap0) name = genSeeds.nameFor(terrain);
    const gone = out.includes(owner0), owner = gone || zz ? 'neutral' : owner0, cap = cap0 && !gone && !zz; // reino fuera de la partida: su tierra queda neutral
    const city = (!!city0 && owner === 'neutral' && !zz) || (gone && !!cap0); // y su capital, una ciudad neutral para conquistar
    state.provs.push({ id: i, name, x, y, terrain: s[12] && !zz ? 'ceniza' : terrain, ter0: terrain, ash: s[12] && !zz ? 1 : 0, owner, capital: !!cap, city: !!city, ruin: !!ruin, island: !!island, coast: !!GEO.coast[i], trait: s[11] || null, b: { prod: cap ? 1 : 0, muro: cap ? 2 : city ? 1 : 0, cuartel: cap || (city && owner !== 'neutral') ? 1 : 0, mercado: 0, establo: cap ? 1 : 0, puerto: cap && GEO.coast[i] && RACE(owner) === 'myrr' ? 1 : 0 }, queue: [], siege: null, battle: 0 });
    { const np = state.provs[state.provs.length - 1]; np.pop = popInit(np); }
    let u;
    if (owner === 'umbral') u = cap ? { lan: 8, arq: 4, cab: 2 } : { lan: 3, arq: 1, cab: 0 };
    else if (owner === 'neutral' && s[11] === 'bandidos') u = { lan: 6, arq: 3, cab: 1 };
    else if (owner === 'neutral') u = ruin ? { lan: 5, arq: 3, cab: 0 } : city ? { lan: 4 + Math.floor(Math.random() * 3), arq: 1 + Math.floor(Math.random() * 2), cab: 0 } : { lan: 1 + Math.floor(Math.random() * 3), arq: Math.floor(Math.random() * 2), cab: 0 };
    else u = cap ? { lan: 6, arq: 4, cab: 2 } : { lan: 3, arq: 1, cab: 0 };
    newArmy(owner, i, u);
  });
  if (out.length) state.out = out;
  if (Object.keys(pm).length) { state.pueblos = pm; for (const pb in pm) spawnPueblo(pb); }
  FIDS.forEach((f, i) => { state.factions[f] = { res: { grano: 140, madera: 120, hierro: 120, oro: 120, piedra: 80 }, alive: true, tech: {}, study: null }; state.timers.ai[f] = 0.5 + i * 0.4; });
  for (let i = 0; i < FIDS.length; i++) for (let j = i + 1; j < FIDS.length; j++) {
    const a = FIDS[i], b = FIDS[j], um = a === 'umbral' || b === 'umbral';
    state.rel[relKey(a, b)] = { st: um ? 'guerra' : 'paz', since: 0, op: um ? -100 : kin(a, b) ? 40 : 10 };
  }
  { const st = difOf().start; if (st !== 1 && state.factions[player]) for (const k in state.factions[player].res) state.factions[player].res[k] = Math.round(state.factions[player].res[k] * st); }
  addLog(`${_t("Gobiernas ")}${F[player].name}. ${player === 'umbral' ? _t('Cubre Valdmora de ceniza.') : sleep ? `${_t("Algo se agita bajo la tierra. Nadie sabe dónde despertará Umbral, pero los presagios hablan del día ")}${UMB_WAKE + 1}.` : _t('La ceniza cae otra vez en el este.')}`, 'me');
}
// Reinos en la partida (Emiliano 2026-12-14): 9 por defecto (10 si se suma un pueblo), mínimo 2. Siempre quedan tu reino y Umbral
// como enemigo; si juegas con Umbral, el resto se sortea. Devuelve los reinos base que quedan fuera.
function realmsOut(player, pbs, n) {
  const total = BASE_FIDS.length + pbs.length; n = Math.round(+n || total);
  if (n >= total) return [];
  n = Math.max(2, n);
  const keep = new Set([player, ...pbs, 'umbral']), rest = BASE_FIDS.filter(f => !keep.has(f));
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  while (keep.size < n && rest.length) keep.add(rest.pop());
  return BASE_FIDS.filter(f => !keep.has(f));
}
// Pueblos que se suman (Emiliano 2026-12-14): no reemplazan a ningún reino; toman 4 provincias neutrales lejos de las capitales.
// Los tritones en su arrecife hundido; si el mapa no lo tiene (partidas viejas, mares chicos), siempre en la costa y mejor en una isla.
function spawnPueblo(f) {
  let hs = 0; for (const ch of f + WSEED) hs = (hs * 31 + ch.charCodeAt(0)) | 0;
  const rng = mulberry32(hs), tri = RACE(f) === 'triton', land = i => i < NL && !state.provs[i].sea;
  const free = p => p.owner === 'neutral' && !p.capital && !p.city && !p.ruin && p.trait !== 'bandidos' && land(p.id);
  const caps = () => state.provs.filter(p => p.capital && p.owner !== 'neutral');
  const room = p => GEO.adj[p.id].filter(n => land(n) && free(state.provs[n])).length;
  const score = p => { let d = 1e9; for (const c of caps()) d = Math.min(d, Math.hypot(c.x - p.x, c.y - p.y)); return Math.min(d, 900) + Math.min(room(p), 4) * 60 + (tri && p.island && d > 300 ? 400 : 0) - (!tri && p.island ? 500 : 0); };
  let cand = state.provs.filter(p => free(p) && (!tri || p.coast) && room(p) >= 3);
  if (!cand.length) cand = state.provs.filter(p => free(p) && (!tri || p.coast) && room(p) >= 2);
  if (!cand.length) cand = state.provs.filter(p => free(p) && (!tri || p.coast));
  if (!cand.length) cand = state.provs.filter(p => p.owner === 'neutral' && land(p.id) && !p.capital && (!tri || p.coast));
  const reef = tri ? state.provs.filter(p => isReef(p.id) && p.owner === 'neutral' && Math.hypot(p.x - REEF.x, p.y - REEF.y) < REEF.r) : []; // solo el arrecife grande
  if (!cand.length && !reef.length) return false;
  cand.sort((a, b) => score(b) - score(a)); const cap = reef.length ? reef[Math.floor(rng() * reef.length)] : cand[Math.floor(rng() * Math.min(3, cand.length))];
  const mine = [cap.id];
  while (mine.length < 4) { let pick = -1, pd = 1e12; for (const m of mine) for (const n of GEO.adj[m]) if (land(n) && !mine.includes(n) && free(state.provs[n])) { const q = state.provs[n], d = Math.hypot(q.x - cap.x, q.y - cap.y); if (d < pd) { pd = d; pick = n; } } if (pick < 0) break; mine.push(pick); }
  state.armies = state.armies.filter(a => !(a.f === 'neutral' && mine.includes(a.at)));
  mine.forEach((id, k) => { const p = state.provs[id]; p.owner = f;
    if (k === 0) { p.capital = true; p.city = false; p.b = { prod: 1, muro: 2, cuartel: 1, mercado: 0, establo: 1, puerto: 0 }; }
    p.pop = popInit(p); newArmy(f, id, k === 0 ? { lan: 6, arq: 4, cab: 2 } : { lan: 3, arq: 1, cab: 0 }); });
  return true;
}
// ---------- Elegir capital al empezar: 4 opciones con un enfoque distinto ----------
const CAP_TAGS = {
  puerto:    { n: _t('Puerto'), ico: 'anchor', start: _t('Astillero de nivel 2, 2 transportes y 1 galera.'), perm: _t('Barcos un 25 % más baratos y rápidos de construir en todo el reino.'), d: _t('Capital marítima: domina el mar desde el primer día.') },
  fortaleza: { n: _t('Fortaleza'), ico: 'muro', start: _t('+1 nivel de murallas y 60 de piedra.'), perm: _t('La capital defiende un 30 % más y las murallas cuestan un 30 % menos en todo el reino.'), d: _t('Capital fortificada: casi imposible de tomar.') },
  granero:   { n: _t('Granero'), ico: 'grano', start: _t('+4 mil habitantes en la capital.'), perm: _t('+25 % de grano en todo el reino y la capital aguanta 4 mil habitantes más.'), d: _t('Capital granero: crece y recluta más que ninguna.') },
  corazon:   { n: _t('Corazón del reino'), ico: 'scales', start: _t('Mercado gratis y 60 de oro.'), perm: _t('+10 % de oro en todo el reino y las súper obras piden 3 provincias alrededor en vez de 4.'), d: _t('Capital comercial: llega antes a las súper obras.') },
  cuartel:   { n: _t('Ciudadela'), ico: 'cuartel', start: _t('Cuartel y establos de nivel 2.'), perm: _t('Las tropas de tierra se entrenan un 20 % más rápido en todo el reino.'), d: _t('Capital de armas: el ejército más rápido de levantar.') },
};
// enfoque de capital de un reino (efecto permanente). Partidas viejas: solo el jugador lo guardaba en state.capTag
const capTagOf = f => { const fs = state && state.factions && state.factions[f]; return fs ? fs.capTag || (f === state.player ? state.capTag || '' : '') : ''; };
function capOptions(f) {
  const mine = owned(f).slice(0, 4);
  const sc = p => ({
    puerto: RACE(f) !== 'triton' && p.coast ? 3 + (p.trait === 'puerto' ? 1 : 0) : -99,
    fortaleza: (p.terrain === 'montana' ? 3 : p.terrain === 'colina' ? 2.4 : p.terrain === 'bosque' ? 1 : 0.5) + (p.trait === 'paso' ? 1 : 0),
    granero: 0.4 + (p.terrain === 'llanura' ? 2.2 : 0) + (p.trait === 'fertil' ? 2 : 0) + (DEPOSITS[p.id] === 'grano' ? 1 : 0),
    corazon: GEO.adj[p.id].filter(n => n < NL && P(n).owner === f).length + (p.capital ? 0.5 : 0),
    cuartel: 1 + (p.terrain === 'colina' ? 0.8 : 0) + (p.trait === 'caballos' ? 1.5 : 0) + (p.terrain === 'llanura' ? 0.4 : 0),
  });
  const S = mine.map(sc), tags = Object.keys(CAP_TAGS);
  // siempre 4 enfoques distintos: se prueba cada reparto y se queda el que mejor encaja (la Ciudadela reemplaza al Puerto tierra adentro)
  let best = null, bestV = -Infinity;
  const go = (i, used, cur, v) => {
    if (i === mine.length) { if (v > bestV) { bestV = v; best = cur.slice(); } return; }
    for (const t of tags) if (!used.has(t) && S[i][t] > -50) { used.add(t); cur.push(t); go(i + 1, used, cur, v + S[i][t]); cur.pop(); used.delete(t); }
  };
  go(0, new Set(), [], 0);
  const out = best || mine.map(() => 'corazon');
  const all = mine.map((p, i) => ({ p, tag: out[i], ring: GEO.adj[p.id].filter(n => n < NL && P(n).owner === f).length }));
  if (RACE(f) === 'myrr' && all.some(o => openSea(GEO, NL, o.p.id))) return all.filter(o => openSea(GEO, NL, o.p.id)); // Saltmar y Puerto Salén, siempre junto al mar abierto
  if (RACE(f) === 'triton' && all.some(o => o.p.coast)) return all.filter(o => o.p.coast); // la corte de los tritones siempre junto al mar
  return all;
}
const CAP_B = () => ({ prod: 1, muro: 2, cuartel: 1, mercado: 0, establo: 1, puerto: 0 });
function setCapital(f, id, tag) {
  const old = state.provs.find(p => p.capital && p.owner === f), nw = P(id);
  if (old && old.id !== id) {
    old.capital = false; old.city = false; old.b = { prod: 0, muro: 0, cuartel: 0, mercado: 0, establo: 0, puerto: 0 }; old.pop = popInit(old);
    nw.capital = true; nw.city = false; nw.b = CAP_B(); if (nw.coast && RACE(f) === 'myrr') nw.b.puerto = 1; nw.pop = popInit(nw);
    // la guarnición grande se muda con la corte
    const A = state.armies.find(a => a.f === f && a.at === old.id), B = state.armies.find(a => a.f === f && a.at === id);
    if (A && B) { const t = A.u; A.u = B.u; B.u = t; }
  }
  const fs = state.factions[f], gar = state.armies.find(x => x.f === f && x.at === id);
  if (tag === 'puerto' && (!nw.coast || RACE(f) === 'triton')) tag = 'cuartel';
  if (tag === 'puerto') { nw.b.puerto = Math.max(nw.b.puerto || 0, 2); if (gar) { gar.u.tra += 2; gar.u.gal += 1; } }
  if (tag === 'fortaleza') { nw.b.muro += 1; fs.res.piedra += 60; }
  if (tag === 'granero') { nw.pop += 4; }
  if (tag === 'corazon') { nw.b.mercado = Math.max(nw.b.mercado || 0, 1); fs.res.oro += 60; }
  if (tag === 'cuartel') { nw.b.cuartel = Math.max(nw.b.cuartel || 0, 2); nw.b.establo = Math.max(nw.b.establo || 0, 2); }
  fs.capTag = tag; if (f === state.player) state.capTag = tag; state.dirty = true;
}
// lo que produciría la provincia por día si fuera la capital con ese enfoque (para comparar las 4 en igualdad)
function capPreview(f, o) {
  const p = o.p, fs = state.factions[f], keep = { capital: p.capital, city: p.city, b: p.b, pop: p.pop }, kt = fs.capTag;
  p.capital = true; p.city = false; p.b = CAP_B();
  if (o.tag === 'puerto') p.b.puerto = 2; if (o.tag === 'corazon') p.b.mercado = 1; if (o.tag === 'fortaleza') p.b.muro = 3; if (o.tag === 'cuartel') { p.b.cuartel = 2; p.b.establo = 2; }
  fs.capTag = o.tag;
  const pr = provProd(p), pop = 10 + (o.tag === 'granero' ? 4 : 0), cap = popCap(p), def = defMult(p);
  Object.assign(p, keep); fs.capTag = kt;
  return { pr, pop, cap, def };
}
function clockStr(t) { const d = Math.floor(t / 24) + 1, h = Math.floor(t % 24); return `${_t("Día ")}${d}, ${String(h).padStart(2, '0')}:00`; }
// to: facción (aviso privado), lista de facciones (solo para ellas lleva color) o mapa {facción: clase}
function addLog(text, cls = '', to) { state.logN = (state.logN || 0) + 1; const e = { t: state.time, text, cls, n: state.logN }; if (to !== undefined && to !== null) e.to = to; state.log.push(e); if (state.log.length > 300) state.log.splice(0, state.log.length - 300); }

// ---------- Economía ----------
function provProd(p) {
  const out = { grano: 0, madera: 0, hierro: 0, oro: 0, piedra: 0 };
  const base = TER[p.terrain].p, mult = 1 + 0.4 * p.b.prod;
  for (const k of RES) out[k] += k === 'piedra' ? 0.75 : 1.5;
  for (const k in base) out[k] += base[k] * 1.5 * mult;
  const dep = DEPOSITS[p.id]; if (dep) out[dep] += DEP_V[dep] * mult;
  if (p.capital) out.oro += 4, out.grano += 2;
  else if (p.city) out.oro += 2.5, out.grano += 1.5;
  if (p.ruin) out.oro += 3;
  if (p.trait === 'fertil') out.grano *= 1.5;
  if (p.trait === 'arido') out.grano *= 0.6;
  if (p.trait === 'santuario') out.oro += 3;
  if (p.trait === 'bandidos') out.oro = Math.max(0, out.oro - 3);
  if (p.trait === 'pantano') for (const k of RES) out[k] *= 0.75;
  out.oro += 3 * (p.b.mercado || 0); // lo que dice su ficha (antes las granjas y talleres lo multiplicaban hasta por 3 y sobraban decenas de miles de oro)
  if (p.owner !== 'neutral' && state.factions && hasWonder(p.owner, 'coloso')) out.oro *= 1.3;
  const f = p.owner;
  const rc = RACE(f);
  if (rc === 'marcas') out.grano *= 1.25;
  if (rc === 'durn') out.hierro *= 1.5;
  if (rc === 'myrr') out.oro *= 1.5;
  if (rc === 'thalyr') out.madera *= 1.25;
  if (rc === 'troll') { out.madera *= 1.25; out.oro *= 0.8; }
  if (rc === 'triton') { if (p.coast) out.oro *= 1.25; out.hierro *= 0.7; }
  // bajo el agua casi no hay madera ni hierro, y quien no es tritón saca la mitad
  if (p.terrain === 'arrecife') { out.madera *= 0.3; out.hierro *= 0.3; if (rc !== 'triton') for (const k in out) out[k] *= 0.5; }
  if (f !== 'neutral') {
    const ct = capTagOf(f); if (ct === 'granero') out.grano *= 1.25; else if (ct === 'corazon') out.oro *= 1.1;
    out.grano *= 1 + (has(f, 'arado') ? 0.3 : 0) + (has(f, 'rotacion') ? 0.3 : 0);
    out.oro *= 1 + (has(f, 'gremios') ? 0.3 : 0) + (has(f, 'banca') ? 0.4 : 0);
    if (has(f, 'aserr')) out.madera *= 1.4;
    if (has(f, 'minas')) { out.hierro *= 1.4; out.piedra *= 1.25; }
    if (has(f, 'u_vega')) out.grano *= 1.4;
    if (has(f, 'u_forj')) { out.hierro *= 1.4; out.piedra *= 1.6; }
    if (has(f, 'u_banc')) out.oro *= 1.4;
    if (p.terrain === 'bosque' && has(f, 'u_hapo')) { out.grano *= 1.3; out.oro *= 1.3; }
    if (has(f, 'u_ceru')) { out.oro *= 1.2; if (p.terrain === 'llanura') out.grano *= 1.2; }
    if ((p.coast || p.terrain === 'arrecife') && has(f, 'u_tipe')) out.oro += 0.5;
    if ((p.terrain === 'montana' || p.terrain === 'nieve') && has(f, 'u_gisa')) { out.piedra *= 1.5; out.hierro *= 1.5; }
  }
  if (p.siege) for (const k in out) out[k] *= 0.5;
  if (p.unr) for (const k in out) out[k] *= 1 - p.unr.v / UNR.half;
  return out;
}
function upkeepOf(f) {
  let g = 0;
  for (const a of state.armies) if (a.f === f) g += a.u.lan + a.u.arq + a.u.cab * 2 + (a.u.gua || 0) * 2.5 + a.u.tra * 0.5 + a.u.gal + a.u.nav * 1.5 + (a.u.lev || 0) * 3 + (EXTRA_U.length ? xsum(a.u, T => T.upk || 1) : 0);
  return g * (f === 'umbral' ? 0.4 : 0.5) * (has(f, 'intend') ? 0.65 : 1) * (has(f, 'u_hues') ? 0.5 : 1) * (RACE(f) === 'gigante' ? 1.6 : 1);
}
// por 6 horas
function income(f) {
  const out = { grano: 0, madera: 0, hierro: 0, oro: 0, piedra: 0 };
  const pi = paceOf().inc * difAI(f).inc; for (const p of state.provs) if (p.owner === f) { const pr = provProd(p); for (const k of RES) out[k] += pr[k] * pi; }
  out.grano -= upkeepOf(f);
  if (f !== 'neutral' && f !== 'umbral') out.oro += (roadGold(f) + tradeGold(f)) * pi;
  return out;
}
// ---------- Población (en miles) ----------
// crece sola hasta un tope, acelera obras y reclutas, y cada unidad la consume
const POP_COST = { lan: 1, arq: 1, cab: 1, gua: 2, tra: 0.5, gal: 1, nav: 2, lev: 3 };
const popInit = p => p.capital ? 10 : p.city ? 6 : p.ruin ? 1 : 2 + (p.trait === 'fertil' ? 1 : 0);
function popCap(p) {
  let c = p.capital ? 20 + (capTagOf(p.owner) === 'granero' ? 4 : 0) : p.city ? 14 : 5;
  c += 2 * (p.b.prod || 0) + (p.b.mercado || 0);
  if (p.owner && p.owner !== 'neutral' && state && state.factions[p.owner]) { if (has(p.owner, 'u_vega') && p.terrain === 'llanura') c += 3; if (has(p.owner, 'u_sauc')) c += 2; }
  if (p.trait === 'fertil') c += 3; if (p.trait === 'santuario') c += 2; if (p.trait === 'arido') c -= 2; if (p.trait === 'pantano') c -= 1;
  return Math.max(2, c);
}
const popGrowth = p => { const P0 = p.pop ?? popInit(p), cap = popCap(p); if (P0 >= cap) return 0; return (0.03 * P0 * (1 - P0 / cap) + 0.02) * (p.trait === 'fertil' ? 1.5 : 1) * (p.owner !== 'neutral' && hasWonder(p.owner, 'santua') ? 1.6 : 1) * (p.owner !== 'neutral' && has(p.owner, 'u_sauc') ? 1.6 : 1) * (p.owner !== 'neutral' && has(p.owner, 'rotacion') ? 1.25 : 1) * (decOn(p.owner, 'fiesta') ? 2 : 1) * (p.siege ? 0 : 1) * (p.owner !== 'neutral' && state.factions[p.owner] && state.factions[p.owner].res.grano <= 0 ? 0 : 1); };
const popSpeed = p => Math.max(0.5, Math.min(2.2, 0.4 + (p.pop ?? popInit(p)) / 12)) / (isSlow(p) ? ASE.slowX : 1);
const popNeed = (t, n) => POP_COST[t] * n;
const popOk = (p, t, n) => (p.pop ?? popInit(p)) - popNeed(t, n) >= 1 - 1e-9;
const UNIT_COST_X = 2.5, UNIT_TIME_X = 1.8;
function unitCost(f, t, n = 1) {
  const c = { ...U[t].cost }; for (const k in c) c[k] = Math.round(c[k] * UNIT_COST_X);
  if (RACE(f) === 'marcas' && t === 'cab') for (const k in c) c[k] = Math.round(c[k] * 0.7);
  if (f === 'umbral' && c.grano) c.grano = Math.round(c.grano * 0.75);
  if (t === 'lan' && RACE(f) === 'troll') for (const k in c) c[k] = Math.round(c[k] * 1.2);
  if (t === 'amo' && RACE(f) === 'centauro' && U.arq) { for (const k in c) delete c[k]; for (const k in U.arq.cost) c[k] = Math.round(U.arq.cost[k] * UNIT_COST_X); }
  if (isShip(t) && f && state && state.factions[f] && has(f, 'u_cors')) for (const k in c) c[k] = Math.round(c[k] * 0.7);
  if (isShip(t) && f && state && state.factions && capTagOf(f) === 'puerto') for (const k in c) c[k] = Math.round(c[k] * 0.75);
  for (const k in c) c[k] *= n;
  return c;
}
const unitTime = (t, n, f, p) => (RACE(f) === 'gigante' ? 1.3 : 1) * paceOf().t * U[t].time * UNIT_TIME_X * (1 + 0.7 * (n - 1)) * (p && !isShip(t) && p.b && p.b.cuartel > 1 ? 1 - 0.1 * (Math.min(p.b.cuartel, 5) - 1) : 1) * (p && t === 'cab' && p.b && p.b.establo > 1 ? 1 - 0.1 * (Math.min(p.b.establo, 5) - 1) : 1) * (p && isShip(t) && p.b && p.b.puerto > 2 ? 1 - 0.1 * (Math.min(p.b.puerto, 5) - 2) : 1) * (p && t === 'cle' && p.b && p.b.hospital > 1 ? 1 - 0.1 * (Math.min(p.b.hospital, 5) - 1) : 1) * (f && has(f, 'levas') ? 0.6 : 1) * (f && (t === 'lan' || t === 'cab') && has(f, 'u_hues') ? 0.5 : 1) * (p && p.trait === 'caballos' && t === 'cab' ? 0.6 : 1) * (p && p.trait === 'puerto' && isShip(t) ? 0.7 : 1) * (f && state && state.factions ? (isShip(t) ? (capTagOf(f) === 'puerto' ? 0.75 : 1) : (capTagOf(f) === 'cuartel' ? 0.8 : 1)) : 1);
// Costos (Emiliano 2026-12-14: «los edificios, sobre todo de defensa, mucho más caros» para que atacar pronto valga la pena):
// economía ×1,6, cuartel/establos/astillero ×1,2–1,3, murallas ×2,2–2,7 y más lentas, atalaya ×2,5, supermuralla ×3, Bastión ×1,5
const BLD = {
  prod:    { n: _t('Granjas y talleres'), max: 5, d: _t('+40 % de producción por nivel'), cost: l => ({ madera: 32 + 24 * l, oro: 20 + 20 * l }), time: l => 12 + 10 * l },
  mercado: { n: _t('Mercado'), max: 5, city: true, d: _t('+3 de oro cada 6 h por nivel'), cost: l => ({ madera: 40 + 24 * l, oro: 32 + 32 * l }), time: l => 16 + 10 * l },
  muro:    { n: _t('Murallas'), max: 5, d: _t('Más defensa y asedios más largos. Dos provincias tuyas vecinas con murallas comparten el muro y resisten más. En ciudades, entran 10 soldados de guarnición por nivel; desde el nivel 2 no se asaltan sin máquinas'), cost: l => ({ piedra: 150 + 150 * l, madera: 40 + 30 * l, oro: 30 + 30 * l }), time: l => 20 + 14 * l },
  cuartel: { n: _t('Cuartel'), max: 5, city: true, d: _t('Permite reclutar lanceros y arqueros. Solo en ciudades. Cada nivel extra entrena las tropas de tierra un 10 % más rápido'), cost: l => l ? ({ madera: 30 + 20 * l, piedra: 25 * l, oro: 25 + 20 * l }) : ({ madera: 35, oro: 25 }), time: l => 12 + 8 * l },
  establo: { n: _t('Establos'), max: 5, city: true, need: 'cuartel', d: _t('Permite reclutar caballería. Cada nivel extra entrena la caballería un 10 % más rápido'), cost: l => l ? ({ madera: 35 + 20 * l, piedra: 20 * l, oro: 35 + 20 * l, grano: 25 + 12 * l }) : ({ madera: 40, oro: 35, grano: 25 }), time: l => 16 + 8 * l },
  almacen: { n: _t('Almacenes'), max: 5, city: true, d: _t('Cada nivel sube la capacidad de todos los recursos. Solo en ciudades. Cada nivel da víveres para resistir un asedio; sin almacenes no hay guarnición'), cost: l => ({ madera: 64 + 40 * l, piedra: 40 + 32 * l, oro: 24 + 24 * l }), time: l => 14 + 10 * l },
  espias:  { n: _t('Casa de espías'), max: 3, city: true, d: _t('Cada nivel da un espía para mandar a otros reinos y ayuda a atrapar a los que lleguen al tuyo'), cost: l => ({ madera: 40 + 20 * l, oro: 55 + 35 * l }), time: l => 18 + 10 * l },
  atalaya: { n: _t('Atalaya'), max: 1, fog: true, d: _t('Torre de vigía: con niebla de guerra ves a 3 provincias de distancia'), cost: () => ({ madera: 100, piedra: 80, oro: 40 }), time: () => 20 },
  puerto:  { n: _t('Astillero'), max: 5, coast: true, d: _t('Construye barcos: transportes y galeras. Nivel 2: carracas. Desde el nivel 3, cada nivel bota los barcos un 10 % más rápido'), cost: l => ({ madera: 52 + 40 * l, oro: 32 + 26 * l }), time: l => 18 + 10 * l },
  ciudad:  { n: _t('Fundar ciudad'), max: 1, village: true, d: _t('La aldea crece a ciudad: más oro y grano, permite mercado y establos. Necesita 10 mil habitantes'), cost: () => ({ madera: 175, oro: 150, grano: 125, piedra: 75 }), time: () => 36 },
  supermuro:      { n: _t('Supermuralla'), max: 1, capSuper: true, d: _t('Segunda muralla colosal alrededor de la capital: +60 % de defensa, la muralla resiste 2,5 veces más y los víveres duran el doble'), cost: () => ({ piedra: 2250, hierro: 600, oro: 1200, madera: 450 }), time: () => 150 },
  supercuartel:   { n: _t('Supercuartel'), max: 1, capSuper: true, d: _t('Entrena la Guardia del Pacto, infantería de élite. Requiere cuartel al nivel 5 y 15 mil habitantes. Excluye al superastillero'), cost: () => ({ piedra: 160, hierro: 140, oro: 180, madera: 80 }), time: () => 70 },
  superastillero: { n: _t('Superastillero'), max: 1, capSuper: true, coast: true, d: _t('Bota leviatanes, buques colosales que llevan 4 tropas. Requiere astillero al nivel 5 y 15 mil habitantes. Excluye al supercuartel'), cost: () => ({ piedra: 120, madera: 220, hierro: 100, oro: 180 }), time: () => 80 },
  // maravillas (Emiliano 2026-12-14: «el doble o triple y más requisitos»): costo ×2.5 y cada una pide un edificio de la ciudad y una investigación
  biblio:  { n: _t('Gran Biblioteca'), max: 1, wonder: true, wreq: { b: 'mercado', l: 3, tn: 6 }, d: _t('Maravilla: investigaciones un 35 % más rápidas en todo el reino. Pide mercado nivel 3 en la ciudad y 6 investigaciones'), cost: () => ({ piedra: 400, madera: 300, oro: 500 }), time: () => 70 },
  santua:  { n: _t('Santuario de la Llama'), max: 1, wonder: true, wreq: { b: 'prod', l: 4, t: 'rotacion' }, d: _t('Maravilla: la población de todo el reino crece un 60 % más rápido. Pide granjas y talleres nivel 4 en la ciudad y Rotación de cultivos'), cost: () => ({ piedra: 400, madera: 250, oro: 450, grano: 300 }), time: () => 70 },
  coloso:  { n: _t('Coloso de Bronce'), max: 1, wonder: true, wreq: { b: 'mercado', l: 4, t: 'gremios' }, d: _t('Maravilla: +30 % de oro en todo el reino. Pide mercado nivel 4 en la ciudad y Gremios'), cost: () => ({ piedra: 350, hierro: 300, oro: 400 }), time: () => 70 },
  bastion: { n: _t('Bastión Eterno'), max: 1, wonder: true, wreq: { b: 'muro', l: 4, t: 'mamp' }, d: _t('Maravilla: todas tus murallas defienden un 25 % más. Pide murallas nivel 4 en la ciudad y Mampostería'), cost: () => ({ piedra: 825, hierro: 300, oro: 525 }), time: () => 90 },
};
// maravillas: solo en ciudades con 20 mil habitantes o más (antes 15), una por ciudad y cuatro por reino (Emiliano 2026-12-14: antes 2)
const WONDERS = Object.keys(BLD).filter(k => BLD[k].wonder), WONDER_POP = 20, WONDER_MAX = 4, SUPER_POP = 15; // súper obras siguen en 15 mil
// valor de una provincia para quien la tenga: producción, población, ciudad y obras (para decidir qué conquistar)
const WORTH_W = { oro: 1, grano: 0.7, madera: 0.8, hierro: 1.1, piedra: 0.9 };
function worthParts(p) {
  const pr = provProd(p); let prod = 0; for (const k of RES) prod += (pr[k] || 0) * 4 * WORTH_W[k];
  const pop = (p.pop ?? 0) * 3, seat = p.capital ? 40 : p.city ? 20 : 0, won = WONDERS.some(k => p.b[k]) ? 30 : 0;
  let bld = 0; for (const k in p.b) if (BLD[k] && !BLD[k].wonder && k !== 'ciudad') bld += (p.b[k] || 0) * 3;
  return { prod: Math.round(prod), pop: Math.round(pop), seat, won, bld, total: Math.round(prod + pop + seat + won + bld) };
}
const provWorth = p => worthParts(p).total;
let worthCut = { t: -1, cut: [] };
function worthStars(p) {
  const t = Math.floor(state.time);
  if (worthCut.t !== t || worthCut.s !== state.seed) { const vs = state.provs.map(provWorth).sort((a, b) => a - b), q = f => vs[Math.min(vs.length - 1, Math.floor(vs.length * f))]; worthCut = { t, s: state.seed, cut: [q(0.25), q(0.5), q(0.75), q(0.92)] }; }
  const v = provWorth(p); return 1 + worthCut.cut.filter(c => v > c).length;
}
const wonderAt = p => WONDERS.find(k => p.b[k] || queuedBuild(p, k) || (p.dmg && p.dmg[k]));
const wonderCount = f => state.provs.reduce((n, p) => n + (p.owner === f ? WONDERS.filter(k => p.b[k] || queuedBuild(p, k) || (p.dmg && p.dmg[k])).length : 0), 0);
// quién tiene cada maravilla: se calcula una vez por paso (provProd la consulta en cada provincia y antes recorría todo el mapa cada vez)
let WOWN = { t: -1, st: null, m: null };
const hasWonder = (f, k) => {
  if (WOWN.t !== state.time || WOWN.st !== state) { const m = new Set(); for (const p of state.provs) if (p.owner !== 'neutral') for (const w of WONDERS) if (p.b[w]) m.add(p.owner + '|' + w); WOWN = { t: state.time, st: state, m }; }
  return WOWN.m.has(f + '|' + k);
};
function wonderBlock(p, k) {
  if (!isCity(p)) return _t('Solo en ciudades');
  if ((p.pop || 0) < WONDER_POP) return `${_t("Necesita ")}${WONDER_POP}${_t(" mil habitantes (tiene ")}${(p.pop || 0).toFixed(1)})`;
  const here = wonderAt(p); if (here && here !== k) return _t('Esta ciudad ya tiene una maravilla');
  if (!queuedBuild(p, k) && !p.b[k] && wonderCount(p.owner) >= WONDER_MAX) return `${_t("Tu reino ya tiene ")}${WONDER_MAX}${_t(" maravillas")}`;
  if (!p.b[k] && state.provs.some(q => q !== p && q.owner === p.owner && (q.b[k] || queuedBuild(q, k)))) return _t('Ya tienes esta maravilla en otra ciudad');
  const w = BLD[k].wreq;
  if (w && !p.b[k] && !queuedBuild(p, k)) {
    if ((p.b[w.b] || 0) < w.l) return `${_t("Necesita ")}${BLD[w.b].n.toLowerCase()}${_t(" al nivel ")}${w.l}${_t(" en esta ciudad (tienes nivel ")}${p.b[w.b] || 0})`;
    if (w.t && !has(p.owner, w.t)) return `${_t("Pide la investigación ")}${TECH[w.t].n}`;
    if (w.tn && techN(p.owner) < w.tn) return `${_t("Pide ")}${w.tn}${_t(" investigaciones (tienes ")}${techN(p.owner)})`;
  }
  return null;
}
// desarrollo lento: los edificios cuestan el triple y tardan un 60 % más; las investigaciones un 40 % más
const BLD_COST_X = 3, BLD_TIME_X = 1.6;
for (const k in BLD) { const b = BLD[k], c0 = b.cost, t0 = b.time; b.cost = l => { const c = c0(l); for (const r in c) c[r] = Math.round(c[r] * BLD_COST_X / 5) * 5; return c; }; b.time = l => t0(l) * BLD_TIME_X; }
const isCity = p => p.city || p.capital;
// cuadro de la provincia en el panel: img/prov/<bioma>-<campo|ciudad|capital>.webp, el yacimiento encima (img/prov/r-<recurso>.webp) y el emblema de la casa
const SCENE_TER = ['llanura', 'bosque', 'montana', 'colina', 'costa', 'ceniza', 'nieve', 'arrecife'];
function sceneHtml(p) {
  const f = p.owner, dep = DEPOSITS[p.id], kind = p.capital ? 'capital' : isCity(p) ? 'ciudad' : 'campo';
  const bg = SCENE_TER.includes(p.terrain) ? `<img class="scbg" src="img/prov/${p.terrain}-${kind}.webp" alt="" onerror="this.remove()" draggable="false">` : '';
  const res = dep ? `<img class="scres" src="img/prov/r-${dep}.webp" alt="" title="${esc(DEP_N[dep])}" onerror="this.remove()" draggable="false">` : '';
  const sh = f !== 'neutral' && typeof MENUIMG !== 'undefined' && MENUIMG['sh-' + (F[f].pid || f)];
  const emb = f === 'neutral' ? '' : sh ? `<img class="scemb" src="${sh}" alt="" title="${esc(F[f].name)}" draggable="false">` : `<span class="shield scemb" title="${esc(F[f].name)}" style="background:${rgb(f)}">${embSvg(f)}</span>`;
  return `<div class="portrait scene" style="--fc:${rgb(f)}">${bg}${res}${emb}<span class="plabel">${f === 'neutral' ? _t('Neutral') : esc(F[f].name.split(' ').pop())}</span></div>`;
}
// súper obras: solo en la capital propia con al menos 4 provincias tuyas alrededor; supercuartel y superastillero se excluyen
const capRing = p => GEO.adj[p.id].filter(n => n < NL && P(n).owner === p.owner).length;
function superBlock(p, k) {
  if (!p.capital) return _t('Solo en tu capital');
  const r = capRing(p), rn = capTagOf(p.owner) === 'corazon' ? 3 : 4; if (r < rn) return `${_t("Necesitas ")}${rn}${_t(" provincias tuyas alrededor de la capital (tienes ")}${r})`;
  if (k === 'superastillero' && !p.coast) return _t('La capital no está en la costa');
  if ((k === 'supercuartel' || k === 'superastillero') && (p.pop || 0) < SUPER_POP) return `${_t("Necesita ")}${SUPER_POP}${_t(" mil habitantes en la capital (tiene ")}${(p.pop || 0).toFixed(1)})`;
  if (k === 'supercuartel' && (p.b.cuartel || 0) < BLD.cuartel.max) return `${_t("Necesita el cuartel al nivel ")}${BLD.cuartel.max}${_t(" (tienes nivel ")}${p.b.cuartel || 0})`;
  if (k === 'superastillero' && (p.b.puerto || 0) < BLD.puerto.max) return `${_t("Necesita el astillero al nivel ")}${BLD.puerto.max}${_t(" (tienes nivel ")}${p.b.puerto || 0})`;
  if (k === 'supercuartel' && (p.b.superastillero || queuedBuild(p, 'superastillero'))) return _t('Ya elegiste el superastillero');
  if (k === 'superastillero' && (p.b.supercuartel || queuedBuild(p, 'supercuartel'))) return _t('Ya elegiste el supercuartel');
  return null;
}
// límite de ciudades: 1 por cada 3 provincias (las obras de fundar ciudad en curso cuentan)
const PROV_PER_CITY = 3;
const CITY_POP = 10; // mil habitantes que necesita una aldea para fundar ciudad (Emiliano 2026-12-09: requisitos ×2.5, antes 4)
const cityCap = f => Math.floor(owned(f).length / PROV_PER_CITY);
const cityCount = f => state.provs.filter(p => p.owner === f && (isCity(p) || queuedBuild(p, 'ciudad'))).length;
const cityRoom = f => cityCount(f) < cityCap(f);
const bLvl = (p, k) => k === 'ciudad' ? (isCity(p) ? 1 : 0) : +(p.b[k] || 0);
// niveles altos de edificios que pide cada investigación (Emiliano 2026-12-14: «que las investigaciones tengan más relevancia»)
const LVL_TECH = { prod: { 4: 'arado', 5: 'rotacion', 6: 'ingen' }, mercado: { 3: 'gremios', 4: 'gremios', 5: 'banca' }, muro: { 3: 'mamp', 4: 'mamp', 5: 'ingen' }, cuartel: { 4: 'picas', 5: 'picas' }, establo: { 4: 'herr', 5: 'herr' }, puerto: { 3: 'naves', 4: 'naves', 5: 'naves' }, almacen: { 3: 'aserr', 4: 'aserr', 5: 'aserr' } };
// investigación que falta para subir k al nivel l (null si no falta ninguna)
const lvlTech = (f, k, l) => { const t = LVL_TECH[k] && LVL_TECH[k][l]; return t && TECH[t] && !has(f, t) ? t : null; };
function sinAstillero(p, k) {
  return (k === 'puerto' || k === 'superastillero') && RACE(p.owner) === 'triton';
}
function buildCost(p, k) {
  if (sinAstillero(p, k)) return null;
  if (p.dmg && p.dmg[k]) return p.conq ? null : repCost(p, k); // edificio dañado al tomar la ciudad: se repara (después de elegir qué hacer con ella)
  const b = BLD[k], l = bLvl(p, k), mx = b.max + (k === 'prod' && has(p.owner, 'ingen') ? 1 : 0);
  if (lvlTech(p.owner, k, l + 1)) return null;
  if (!b || l >= mx || (b.city && !isCity(p)) || (b.village && isCity(p)) || (b.need && !p.b[b.need] && !p.capital) || (b.coast && !p.coast) || (b.techReq && !has(p.owner, b.techReq))) return null;
  if (k === 'ciudad' && !queuedBuild(p, 'ciudad') && !cityRoom(p.owner)) return null;
  if (k === 'ciudad' && !queuedBuild(p, 'ciudad') && (p.pop ?? popInit(p)) < CITY_POP) return null;
  if (b.fog && !(state.opt && (state.opt.fog || state.opt.hidden))) return null;
  if (b.wonder && wonderBlock(p, k)) return null;
  if (b.capSuper && superBlock(p, k)) return null;
  const c = b.cost(l); if (has(p.owner, 'mamp')) for (const r in c) c[r] = Math.round(c[r] * 0.7);
  if (has(p.owner, 'u_yunq')) for (const r in c) c[r] = Math.round(c[r] * 0.6);
  if (RACE(p.owner) === 'gnomo') for (const r in c) c[r] = Math.round(c[r] * 0.85);
  if (RACE(p.owner) === 'centauro') for (const r in c) if (k === 'muro' || k === 'supermuro' || r === 'piedra') c[r] = Math.round(c[r] * 1.3);
  if (k === 'puerto' && p.trait === 'puerto') for (const r in c) c[r] = Math.round(c[r] * 0.5);
  if (k === 'muro' && capTagOf(p.owner) === 'fortaleza') for (const r in c) c[r] = Math.round(c[r] * 0.7);
  return c;
}
// ---------- Al tomar una ciudad (Emiliano 2026-12-14): Capturar, Saquear o Arrasar ----------
// Capturar: la ciudad queda con sus edificios dañados (no funcionan) y cada uno se repara de una vez al 25 % de lo que costó y tardó.
// Saquear: botín del 50 % de lo que costaron sus edificios + 20 de oro y de grano por mil habitantes; la ciudad queda sin edificios.
// Arrasar: botín del 80 % + 40 por mil habitantes; la ciudad vuelve a ser aldea (no en capitales ni en Valcorona).
const CONQ_H = 24, REP_X = 0.25, SACK_X = 0.5, RAZE_X = 0.8, SACK_POP = 20, RAZE_POP = 40, SACK_POPL = 2 / 3, RAZE_POPL = 1 / 3;
const CONQ_N = { cap: _t('Capturar'), sack: _t('Saquear'), raze: _t('Arrasar') };
const r5 = x => Math.round(x / 5) * 5;
function bldSpent(k, L) { const c = {}; for (let l = 0; l < L; l++) { const x = BLD[k].cost(l); for (const r in x) c[r] = (c[r] || 0) + x[r]; } return c; }
function repCost(p, k) { const c = bldSpent(k, p.dmg[k]); for (const r in c) c[r] = r5(c[r] * REP_X); return c; }
const repTime = (p, k) => { let t = 0; for (let l = 0; l < p.dmg[k]; l++) t += BLD[k].time(l); return paceOf().t * t * REP_X; };
// tiempo para elegir: 24 h en vivo; por turnos, 4 turnos en solitario y 8 en multijugador
const conqWin = () => { const o = state.opt || {}; return o.sp === 'turns' ? Math.max(CONQ_H, 4 * (o.turnH || 6)) : o.turns ? Math.max(CONQ_H, 8 * (o.turns.h || 6)) : CONQ_H; };
const canRaze = p => !p.capital && p.id !== VALCORONA;
const lvlAll = p => { const o = {}; for (const k in p.b) if (BLD[k] && k !== 'ciudad' && p.b[k] > 0) o[k] = p.b[k]; if (p.dmg) for (const k in p.dmg) o[k] = Math.max(o[k] || 0, p.dmg[k]); return o; };
function conqLoot(p, mode) {
  const x = mode === 'raze' ? RAZE_X : SACK_X, pp = mode === 'raze' ? RAZE_POP : SACK_POP, o = {}, L = lvlAll(p);
  for (const r of RES) o[r] = 0;
  for (const k in L) { const c = bldSpent(k, L[k]); for (const r in c) o[r] += c[r] * x; }
  o.oro += (p.pop || 0) * pp; o.grano += (p.pop || 0) * pp;
  for (const r of RES) o[r] = r5(o[r]);
  return o;
}
const repAll = p => { const o = {}; let h = 0; if (p.dmg) for (const k in p.dmg) { const c = repCost(p, k); for (const r in c) o[r] = (o[r] || 0) + c[r]; h += repTime(p, k); } return { c: o, h }; };
// la toma pone los edificios (menos murallas) como dañados
function conqDamage(p) {
  const d = p.dmg || {};
  for (const k in p.b) if (BLD[k] && k !== 'muro' && k !== 'ciudad' && p.b[k] > 0) { d[k] = Math.max(d[k] || 0, p.b[k]); p.b[k] = 0; }
  if (Object.keys(d).length) p.dmg = d; else delete p.dmg;
}
// decide qué hacer con la ciudad tomada; el jugador tiene CONQ_H horas (o dos turnos) para cambiar Capturar por Saquear o Arrasar
function conqDo(p, f, mode, hun = !!(p.conq && p.conq.h != null)) { // por hambre no hay botín ni saqueo: capturar o destruir
  if (mode === 'raze' && !canRaze(p)) mode = hun ? 'cap' : 'sack'; if (hun && mode === 'sack') mode = 'cap';
  delete p.conq;
  if (mode !== 'sack' && mode !== 'raze') return false;
  if (state.camp && isHuman(f)) p.mem = mode; // la pista de una provincia con memoria queda a medias o se quema
  const loot = conqLoot(p, mode), R = state.factions[f].res; if (hun) for (const r of RES) loot[r] = 0;
  for (const r of RES) R[r] += loot[r];
  for (const k in p.b) if (k !== 'ciudad') p.b[k] = 0;
  delete p.dmg; p.queue = p.queue.filter(q => q.kind === 'unit' && canRecruit(p, q.t)); p.wallDmg = 0; p.breach = false;
  if (!hun) p.pop = Math.max(1, (p.pop || 1) * (mode === 'raze' ? RAZE_POPL : SACK_POPL));
  if (mode === 'raze') { p.city = false; p.roadAt = 0; delete p.unr; } else unrAdd(p, UNR.sack);
  ROADV++; state.dirty = true;
  const tot = RES.reduce((a, r) => a + loot[r], 0);
  if (hun) addLog(`${F[f].name}${_t(" destruye ")}${p.name}${_t(": no quedaba nadie dentro.")}`, '', { [f]: 'me' });
  else addLog(mode === 'raze' ? `${F[f].name}${_t(" arrasa ")}${p.name}${_t(": ya no es ciudad (+")}${tot}${_t(" recursos).")}` : `${F[f].name}${_t(" saquea ")}${p.name}${_t(": no quedan edificios (+")}${tot}${_t(" recursos).")}`, '', { [f]: 'good' });
  return true;
}
// la IA elige al momento: Umbral arrasa casi siempre; el resto captura salvo que la ciudad tenga poco que reparar o esté en peligro
function aiConq(p, f, hun) {
  if (hun) return canRaze(p) && Math.random() < (f === 'umbral' ? 0.85 : 0.05) ? 'raze' : 'cap';
  if (f === 'umbral') return Math.random() < 0.85 ? 'raze' : 'sack';
  const P_ = persOf(f), L = lvlAll(p), lv = Object.values(L).reduce((a, b) => a + b, 0), th = threatOn(p, f);
  let sack = 0.08 + (lv <= 2 ? 0.15 : 0) + (th >= 6 ? 0.3 : th >= 3 ? 0.12 : 0) + (P_.agr > 1.3 ? 0.15 : 0);
  if (resFull(f) > 0.8) sack -= 0.2;
  const raze = canRaze(p) && th >= 8 && (P_.agr > 1.3) ? 0.15 : 0.02;
  const r = Math.random();
  return r < raze ? 'raze' : r < raze + Math.max(0, sack) ? 'sack' : 'cap';
}
const buildTime = (p, k) => p.dmg && p.dmg[k] ? repTime(p, k) : paceOf().t * BLD[k].time(bLvl(p, k)) * (has(p.owner, 'mamp') ? 0.7 : 1) * (has(p.owner, 'u_yunq') ? 0.6 : 1) * (has(p.owner, 'u_gnta') ? 0.7 : 1);
const afford = (res, c) => Object.keys(c).every(k => res[k] >= c[k] - 1e-9);
const pay = (res, c) => { for (const k in c) res[k] -= c[k]; };
const canRecruit = (p, t) => isShip(t) && RACE(p.owner) === 'triton' ? false : U[t] && U[t].req ? U[t].req(p) : t === 'gua' ? !!p.b.supercuartel : t === 'lev' ? !!p.b.superastillero || ((p.b.puerto || 0) >= 2 && p.owner !== 'neutral' && has(p.owner, 'u_levi')) : isShip(t) ? (p.b.puerto || 0) >= (t === 'nav' ? 2 : 1) : (p.capital || (!!p.b.cuartel && isCity(p))) && (t !== 'cab' || p.capital || !!p.b.establo);
const queuedBuild = (p, k) => p.queue.some(q => q.kind === 'build' && q.k === k);
function queueUnit(f, p, t, n) {
  const c = unitCost(f, t, n); if (!afford(state.factions[f].res, c) || !canRecruit(p, t) || p.owner !== f || !popOk(p, t, n) || n > troopRoom(f)) return false;
  pay(state.factions[f].res, c); p.pop = (p.pop ?? popInit(p)) - popNeed(t, n); const tt = unitTime(t, n, f, p); p.queue.push({ kind: 'unit', t, n, left: tt, total: tt }); return true;
}
function queueBuild(f, p, k) {
  if (queuedBuild(p, k) || p.owner !== f) return false;
  const c = buildCost(p, k); if (!c || !afford(state.factions[f].res, c)) return false;
  pay(state.factions[f].res, c); const tt = buildTime(p, k), q = { kind: 'build', k, left: tt, total: tt }; if (p.dmg && p.dmg[k]) q.rep = p.dmg[k]; p.queue.push(q); return true;
}
function cancelQueue(p, i) {
  const q = p.queue[i]; if (!q) return;
  const c = q.kind === 'unit' ? unitCost(p.owner, q.t, q.n) : null;
  if (c) for (const k in c) state.factions[p.owner].res[k] += c[k] * 0.8;
  if (q.kind === 'unit') p.pop = Math.min(popCap(p), (p.pop ?? popInit(p)) + popNeed(q.t, q.n));
  p.queue.splice(i, 1);
}
const TRADE = 3;
function trade(f, from, to, give) {
  const r = state.factions[f].res; give = Math.min(give, Math.floor(r[from]));
  if (from === to || give <= 0) return 0;
  const rate = has(f, 'u_banc') ? 1 : has(f, 'banca') ? 2 : TRADE; give -= give % rate; if (give <= 0) return 0; r[from] -= give; r[to] += give / rate; return give / rate;
}
const AI_STOCK = 700, AI_SPARE = 1500; // la IA repone hasta 700 de lo que le falta con lo que pase de 1.500
function aiTrade(f) {
  const r = state.factions[f].res;
  for (let n = 0; n < 4; n++) {
    const need = ['grano', 'hierro', 'madera'].sort((a, b) => r[a] - r[b])[0];
    const rich = RES.filter(k => k !== need).sort((a, b) => r[b] - r[a])[0];
    if (r[rich] < 70 || r[need] > 60) break;
    trade(f, rich, need, Math.floor((r[rich] - 40) / 2));
  }
  // con el almacén sobrado de algo, compra lo que frena las obras, menos piedra: así no se amuralla antes de tiempo (simulaciones 2026-12-22: juntaba miles de grano y no tenía madera)
  const rate = has(f, 'u_banc') ? 1 : has(f, 'banca') ? 2 : TRADE;
  for (let n = 0; n < 3; n++) {
    const need = ['madera', 'hierro', 'oro', 'grano'].sort((a, b) => r[a] - r[b])[0], rich = RES.slice().sort((a, b) => r[b] - r[a])[0];
    if (r[need] >= AI_STOCK || r[rich] < AI_SPARE) break;
    trade(f, rich, need, Math.floor(Math.min((r[rich] - AI_SPARE * 0.6) / 2, (AI_STOCK - r[need]) * rate)));
  }
}

// ---------- Decretos ----------
// Gasto repetible para el grano y el oro que sobran: cada decreto dura 5 días y cuesta según la población del reino.
// fs.dec = { decreto: hora en que termina } · fs.decA = { decreto: 1 } si se renueva solo
const DECREE = {
  fiesta:    { n: _t('Fiesta de la cosecha'), res: 'grano', x: 24, d: _t('La población crece el doble de rápido y las tropas se entrenan un 25 % más rápido') },
  raciones:  { n: _t('Raciones de campaña'), res: 'grano', x: 28, d: _t('Los ejércitos marchan un 20 % más rápido por tierra y pierden la mitad de moral lejos de casa') },
  jornales:  { n: _t('Jornales dobles'), res: 'oro', x: 24, d: _t('Las obras y las investigaciones avanzan un 25 % más rápido') },
  soldada:   { n: _t('Paga doble'), res: 'oro', x: 28, d: _t('Tus tropas atacan un 10 % mejor') },
};
const DEC_BIG = 600; // cuanto más grande el reino, más cuesta por habitante: sin esto agrandaban al que ya iba ganando (simulaciones 2026-12-22)
const DEC_FULL = 0.9; // nunca más que el 90 % del almacén: si no, no se podría juntar
const DEC_H = 120, DEC_MIN = 15, DEC_RENEW = 24; // 5 días; se cobra como si el reino tuviera al menos 15 mil habitantes; se puede renovar el último día
const decOn = (f, k) => { const fs = state && state.factions[f]; return !!(fs && fs.dec && fs.dec[k] > state.time); };
const decLeft = (f, k) => decOn(f, k) ? state.factions[f].dec[k] - state.time : 0;
function decCost(f, k) {
  let pop = 0; for (const p of state.provs) if (p.owner === f) pop += p.pop ?? popInit(p);
  const D = DECREE[k]; return { [D.res]: Math.round(Math.min(resCap(f) * DEC_FULL, D.x * Math.max(DEC_MIN, pop) * (1 + pop / DEC_BIG) * paceOf().inc) / 10) * 10 };
}
function decree(f, k) {
  const fs = state.factions[f]; if (!DECREE[k] || !fs || !fs.alive || (f === 'umbral' && !isHuman(f)) || decLeft(f, k) > DEC_RENEW) return false;
  const c = decCost(f, k); if (!afford(fs.res, c)) return false;
  pay(fs.res, c); (fs.dec || (fs.dec = {}))[k] = state.time + decLeft(f, k) + DEC_H; return true;
}
// al terminar, renueva los que el jugador dejó en automático (si no alcanza, espera a juntar) o avisa
function stepDecrees() {
  for (const f of FIDS) {
    const fs = state.factions[f]; if (!fs || !fs.alive || !(fs.dec || fs.decA)) continue;
    for (const k in DECREE) {
      const end = fs.dec && fs.dec[k]; if (end > state.time) continue;
      if (end) delete fs.dec[k];
      if (fs.decA && fs.decA[k] && isHuman(f) && decree(f, k)) continue;
      if (end && isHuman(f)) addLog(`${_t('Terminó el decreto: ')}${DECREE[k].n}.`, '', f);
    }
  }
}
// la IA proclama con lo que le sobra: los de guerra, solo si está en guerra con otro reino
const DEC_SPARE = 1500;
function aiDecree(f, mine) {
  if (f === 'umbral') return;
  const R = state.factions[f].res, war = FIDS.some(g => g !== f && g !== 'umbral' && state.factions[g].alive && hostile(f, g));
  for (const k of war ? ['soldada', 'raciones', 'jornales', 'fiesta'] : ['jornales', 'fiesta']) {
    if (decOn(f, k)) continue;
    if (k === 'jornales' && !state.factions[f].study && !mine.some(p => p.queue.some(q => q.kind === 'build'))) continue;
    const c = decCost(f, k), r = DECREE[k].res; if (R[r] - c[r] >= Math.min(DEC_SPARE, resCap(f) * 0.08)) decree(f, k);
  }
}

// ---------- Investigación ----------
const TECH = {
  arado:    { n: _t('Arado de hierro'), br: 'eco', tier: 1, cost: { oro: 40, hierro: 20 }, t: 16, d: _t('+30 % de grano. Abre granjas y talleres nivel 4') },
  rotacion: { n: _t('Rotación de cultivos'), br: 'eco', tier: 2, req: ['arado'], cost: { oro: 80, madera: 30 }, t: 28, d: _t('+30 % de grano y la población crece un 25 % más rápido. Abre granjas y talleres nivel 5') },
  gremios:  { n: _t('Gremios'), br: 'eco', tier: 2, req: ['arado'], cost: { oro: 70, madera: 40 }, t: 28, d: _t('+30 % de oro. Abre mercado nivel 3 y 4') },
  banca:    { n: _t('Casas de banca'), br: 'eco', tier: 3, req: ['gremios', 'rotacion'], cost: { oro: 150 }, t: 40, d: _t('+40 % de oro y el mercado cambia 2 por 1. Abre mercado nivel 5') },
  aserr:    { n: _t('Aserraderos'), br: 'ind', tier: 1, cost: { oro: 35, madera: 20 }, t: 14, d: _t('+40 % de madera. Abre almacenes nivel 3 a 5') },
  minas:    { n: _t('Minas profundas'), br: 'ind', tier: 2, req: ['aserr'], cost: { oro: 60, madera: 40 }, t: 26, d: _t('+40 % de hierro y +25 % de piedra') },
  mamp:     { n: _t('Mampostería'), br: 'ind', tier: 2, req: ['aserr'], cost: { oro: 50, hierro: 30 }, t: 24, d: _t('Obras un 30 % más rápidas y baratas. Abre murallas nivel 3 y 4') },
  ingen:    { n: _t('Ingenieros'), br: 'ind', tier: 3, req: ['mamp', 'minas'], cost: { oro: 130, hierro: 60 }, t: 40, d: _t('Asedios un 35 % más cortos, máquinas de asedio un 50 % más eficaces, granjas hasta nivel 6 y murallas nivel 5') },
  picas:    { n: _t('Picas largas'), br: 'mil', tier: 1, cost: { oro: 40, hierro: 30 }, t: 18, d: _t('Lanceros +1 de ataque y +2 de defensa. Abre cuartel nivel 4 y 5') },
  arco:     { n: _t('Arco largo'), br: 'mil', tier: 2, req: ['picas'], cost: { oro: 60, madera: 40 }, t: 26, d: _t('Arqueros +2 de ataque') },
  herr:     { n: _t('Herraduras templadas'), br: 'mil', tier: 2, req: ['picas'], cost: { oro: 60, hierro: 40 }, t: 26, d: _t('Caballería +2 de ataque. Abre establos nivel 4 y 5') },
  veter:    { n: _t('Veteranía'), br: 'mil', tier: 3, req: ['arco', 'herr'], cost: { oro: 150, hierro: 60 }, t: 44, d: _t('+25 % de ataque y defensa para todas las tropas') },
  caminos:  { n: _t('Caminos reales'), br: 'log', tier: 1, cost: { oro: 40, madera: 30 }, t: 18, d: _t('+25 % de velocidad de marcha') },
  intend:   { n: _t('Intendencia'), br: 'log', tier: 2, req: ['caminos'], cost: { oro: 60, grano: 40 }, t: 24, d: _t('−35 % de mantenimiento de tropas') },
  naves:    { n: _t('Cartas náuticas'), br: 'log', tier: 2, req: ['caminos'], cost: { oro: 70, madera: 60 }, t: 30, d: _t('Barcos un 20 % más rápidos y galeras +2 de ataque. Abre astillero nivel 3 a 5') },
  embarque: { n: _t('Embarque de tropas'), br: 'log', tier: 3, req: ['naves'], cost: { oro: 120, madera: 60 }, t: 40, d: _t('Las tropas cruzan el mar sin barcos, a menos de la mitad de velocidad que un transporte') },
  // ---- únicas: cada reino tiene una temprana (tier 1) y una tardía (tier 3, pide 5 investigaciones) ----
  u_cab:    { n: _t('Caballeros de la Corona'), br: 'uni', only: 'aldric', tier: 1, cost: { oro: 60, hierro: 40 }, t: 20, d: _t('Caballería +2 de ataque y +1 de defensa') },
  u_coro:   { n: _t('Derecho de Coronación'), br: 'uni', only: 'aldric', tier: 3, reqN: 5, cost: { oro: 180, piedra: 60 }, t: 48, d: _t('Te coronas en Valcorona con el 30 % del mapa en vez del 40 %, y +3 de prestigio por ciudad') },
  u_vega:   { n: _t('Vegas de Varn'), br: 'uni', only: 'varn', tier: 1, cost: { oro: 50, madera: 40 }, t: 20, d: _t('+40 % de grano y +3 de población máxima en llanuras') },
  u_hues:   { n: _t('Hueste de las Marcas'), br: 'uni', only: 'varn', tier: 3, reqN: 5, cost: { oro: 170, grano: 120 }, t: 48, d: _t('Mantenimiento de tropas a la mitad y lanceros y caballería se entrenan el doble de rápido') },
  u_send:   { n: _t('Sendas del Bosque'), br: 'uni', only: 'thalyr', tier: 1, cost: { oro: 50, madera: 40 }, t: 20, d: _t('Tus ejércitos marchan un 25 % más rápido (50 % en bosques)') },
  u_nieb:   { n: _t('Arcos de Niebla'), br: 'uni', only: 'thalyr', tier: 3, reqN: 5, cost: { oro: 180, madera: 100 }, t: 48, d: _t('Arqueros +3 de ataque y +1 de defensa') },
  u_sauc:   { n: _t('Cantos de los Sauces'), br: 'uni', only: 'eldwen', tier: 1, cost: { oro: 50, grano: 40 }, t: 20, d: _t('La población crece un 60 % más rápido y +2 de población máxima en todas tus provincias') },
  u_velo:   { n: _t('Velo de Eldwen'), br: 'uni', only: 'eldwen', tier: 3, reqN: 5, cost: { oro: 180, madera: 80 }, t: 48, d: _t('Todas tus provincias defienden un 35 % más y los invasores pierden moral el doble de rápido') },
  u_forj:   { n: _t('Forjas Profundas'), br: 'uni', only: 'khardun', tier: 1, cost: { oro: 50, hierro: 30 }, t: 20, d: _t('+40 % de hierro y +60 % de piedra') },
  u_mart:   { n: _t('Martillo de Khar'), br: 'uni', only: 'khardun', tier: 3, reqN: 5, cost: { oro: 170, hierro: 120 }, t: 48, d: _t('Lanceros +2 de ataque y +2 de defensa; máquinas de asedio el doble de eficaces') },
  u_runa:   { n: _t('Murallas Rúnicas'), br: 'uni', only: 'durnhal', tier: 1, cost: { oro: 50, piedra: 40 }, t: 20, d: _t('Tus murallas defienden un 50 % más') },
  u_yunq:   { n: _t('Yunque Eterno'), br: 'uni', only: 'durnhal', tier: 3, reqN: 5, cost: { oro: 170, piedra: 100 }, t: 48, d: _t('Obras un 40 % más baratas y rápidas') },
  u_cors:   { n: _t('Patente de Corso'), br: 'uni', only: 'myrr', tier: 1, cost: { oro: 60, madera: 40 }, t: 20, d: _t('Barcos un 30 % más baratos y galeras +2 de ataque') },
  u_banc:   { n: _t('Banca de Myrr'), br: 'uni', only: 'myrr', tier: 3, reqN: 5, cost: { oro: 200 }, t: 48, d: _t('+40 % de oro y el mercado cambia 1 por 1') },
  u_mare:   { n: _t('Señores de las Mareas'), br: 'uni', only: 'saltmar', tier: 1, cost: { oro: 50, madera: 50 }, t: 20, d: _t('Barcos un 40 % más rápidos') },
  u_levi:   { n: _t('Flota Leviatán'), br: 'uni', only: 'saltmar', tier: 3, reqN: 5, cost: { oro: 190, madera: 120 }, t: 48, d: _t('Leviatanes en cualquier astillero de nivel 2 y +25 % de fuerza en el mar') },
  u_ceni:   { n: _t('Ceniza Viva'), br: 'uni', only: 'umbral', tier: 1, cost: { oro: 40, grano: 60 }, t: 20, d: _t('Los refuerzos de la ceniza llegan un 50 % más numerosos') },
  u_trpi:   { n: _t('Piel de Piedra'), br: 'uni', pb: 'troll', tier: 1, cost: { oro: 50, madera: 40 }, t: 20, d: _t('Tus tropas pierden un 15 % menos en batallas dentro de tus provincias') },
  u_trfu:   { n: _t('Furia de Grumvald'), br: 'uni', pb: 'troll', tier: 3, reqN: 5, cost: { oro: 170, grano: 120 }, t: 48, d: _t('Recuperas el 50 % de las bajas en vez del 25 %, y retirarse de una batalla no cuesta tropas') },
  u_gnta:   { n: _t('Talleres de Vapor'), br: 'uni', pb: 'gnomo', tier: 1, cost: { oro: 50, hierro: 30 }, t: 20, d: _t('Obras un 30 % más rápidas') },
  u_gnin:   { n: _t('Gran Invento'), br: 'uni', pb: 'gnomo', tier: 3, reqN: 5, cost: { oro: 190, hierro: 80 }, t: 48, d: _t('Tres investigaciones a la vez, una de cada categoría') },
  u_hapo:   { n: _t('Polvo de Hadas'), br: 'uni', pb: 'hada', tier: 1, cost: { oro: 50, grano: 40 }, t: 20, d: _t('+30 % de grano y oro en tus provincias de bosque') },
  u_haen:   { n: _t('Encantamiento'), br: 'uni', pb: 'hada', tier: 3, reqN: 5, cost: { oro: 180, madera: 80 }, t: 48, d: _t('Al empezar cada batalla, los ejércitos enemigos pierden 25 puntos de moral') },
  u_ceru:   { n: _t('Rutas de la Estepa'), br: 'uni', pb: 'centauro', tier: 1, cost: { oro: 50, grano: 40 }, t: 20, d: _t('+20 % de oro, y +20 % de grano en llanuras') },
  u_ceest:  { n: _t('Estampida'), br: 'uni', pb: 'centauro', tier: 3, reqN: 5, cost: { oro: 180, hierro: 80 }, t: 48, d: _t('Caballería, arqueros a caballo y caballeros +3 de ataque') },
  u_tipe:   { n: _t('Perlas de Nerath'), br: 'uni', pb: 'triton', tier: 1, cost: { oro: 40, madera: 40 }, t: 20, d: _t('+2 de oro por día en cada provincia costera o de arrecife tuya') },
  u_timar:  { n: _t('Marea Alta'), br: 'uni', pb: 'triton', tier: 3, reqN: 5, cost: { oro: 180, piedra: 80 }, t: 48, d: _t('Tus arrecifes y provincias costeras defienden un 40 % más') },
  u_gisa:   { n: _t('Sangre Helada'), br: 'uni', pb: 'gigante', tier: 1, cost: { oro: 50, hierro: 30 }, t: 20, d: _t('+50 % de piedra y hierro en tus montañas y tierras heladas') },
  u_giav:   { n: _t('Avalancha'), br: 'uni', pb: 'gigante', tier: 3, reqN: 5, cost: { oro: 170, piedra: 100 }, t: 48, d: _t('Asedios el doble de rápidos y tus ejércitos dejan de marchar más lento') },
  u_ecli:   { n: _t('Eclipse'), br: 'uni', only: 'umbral', tier: 3, reqN: 5, cost: { oro: 160, hierro: 80 }, t: 48, d: _t('Todas tus tropas +20 % de ataque y defensa') },
  mando:    { n: _t('Estado mayor'), br: 'log', tier: 3, req: ['intend'], cost: { oro: 120, grano: 60 }, t: 40, d: _t('Tu reino puede tener hasta 100 tropas en total (en vez de 75)') },
  levas:    { n: _t('Levas reales'), br: 'log', tier: 3, req: ['intend', 'naves'], cost: { oro: 130, grano: 80 }, t: 40, d: _t('Reclutamiento un 40 % más rápido') },
};
// los tritones leen el árbol a su manera (Emiliano 2026-12-22): ya nadan sin barcos, así que Embarque pasa a ser pelear en el agua, y las de tierra firme tienen su versión marina
const TRITON_TECH = {
  arado:    { n: _t('Huertos de algas'), d: TECH.arado.d },
  aserr:    { n: _t('Maderas de naufragio'), d: TECH.aserr.d },
  herr:     { n: _t('Arneses de hipocampo'), d: TECH.herr.d },
  naves:    { n: _t('Corrientes marinas'), d: _t('Tus tropas nadan un 20 % más rápido, tus barcos también, y galeras +2 de ataque. Abre astillero nivel 3 a 5') },
  embarque: { n: _t('Guerra bajo las olas'), d: _t('En el mar tus tropas pelean al 60 % de su fuerza en vez del 20 %') },
};
const techTx = (f, k) => (f && RACE(f) === 'triton' && TRITON_TECH[k]) || TECH[k];
for (const k in TRITON_TECH) for (const q of ['n', 'd']) { const base = TECH[k][q]; Object.defineProperty(TECH[k], q, { enumerable: true, get: () => state && state.player && RACE(state.player) === 'triton' ? TRITON_TECH[k][q] : base }); }
// las investigaciones cuestan caro: mucho oro y una buena parte de otros recursos
for (const k in TECH) { const T = TECH[k], c = T.cost; for (const r in c) c[r] = Math.round(c[r] * (r === 'oro' ? 7 : 6) / 5) * 5; if (!c.grano) c.grano = 80 * T.tier; }
// cada investigación terminada encarece las siguientes un 50 %
const techCost = (f, k) => { const n = Object.keys((state.factions[f] && state.factions[f].tech) || {}).length, c = {}; const top = Math.floor(resCap(f) * 0.9 / 5) * 5; for (const r in TECH[k].cost) c[r] = Math.min(top, Math.round(TECH[k].cost[r] * (1 + 0.5 * n) / 5) * 5); return c; }; // nunca más que el almacén: si no, un reino chico no podría juntarlo
// investigación lenta (Emiliano 2026-12-03): 4 veces más larga, y cada investigación terminada alarga las siguientes un 15 %
for (const k in TECH) TECH[k].t = Math.round(TECH[k].t * 1.4 * 4);
const techTime = (f, k) => Math.round(paceOf().t * TECH[k].t * (1 + 0.15 * techN(f)) * (RACE(f) === 'troll' ? 1.2 : RACE(f) === 'gnomo' ? 0.8 : 1));
const BRANCH = { eco: _t('Economía')
, ind: _t('Industria'), mil: _t('Ejército'), log: _t('Logística'), uni: _t('Única del reino') };
// Investigación por categorías (vista previa, Emiliano 2026-12-04): con R2 se estudian dos a la vez, de categorías distintas
let R2 = false;
const CAT = { mil: _t('Militar'), ges: _t('Gestión'), pro: _t('Prosperidad') };
const CAT_D = { mil: _t('Tropas, armas y flotas'), ges: _t('Obras, caminos y administración del reino'), pro: _t('Cosechas, oro y materias primas') };
const CAT_K = { aserr: 'pro', minas: 'pro', naves: 'mil', embarque: 'mil', u_coro: 'ges', u_yunq: 'ges', u_vega: 'pro', u_sauc: 'pro', u_forj: 'pro', u_banc: 'pro', u_gnta: 'ges', u_gnin: 'ges', u_hapo: 'pro', u_ceru: 'pro', u_tipe: 'pro', u_gisa: 'pro', u_timar: 'ges' };
const catOf = k => TECH[k].cat || CAT_K[k] || ({ eco: 'pro', ind: 'ges', log: 'ges' })[TECH[k].br] || 'mil';
const studies = fs => [fs.study, fs.study2, fs.study3].filter(Boolean);
const busyCat = (fs, k) => R2 && studies(fs).some(s => catOf(s.k) === catOf(k));
const canStudy = fs => R2 ? studies(fs).length < (fs.tech && fs.tech.u_gnin ? 3 : 2) : !fs.study;
// las únicas de un pueblo nuevo son solo suyas; el reino cuya tierra ocupa pierde las propias
const techFor = (f, k) => { const T = TECH[k], pb = F[f] && F[f].pid; if (T.pb) return T.pb === pb; return !T.only || (T.only === f && !pb); };
const techN = f => Object.keys((state.factions[f] && state.factions[f].tech) || {}).length;
const has = (f, k) => !!(state.factions[f] && state.factions[f].tech && state.factions[f].tech[k]);
function techState(f, k) {
  const fs = state.factions[f]; if (has(f, k)) return 'hecho';
  if (studies(fs).some(s => s.k === k)) return 'curso';
  if (!techFor(f, k)) return 'ajena';
  if (TECH[k].reqN && techN(f) < TECH[k].reqN) return 'bloq';
  return (TECH[k].req || []).every(r => has(f, r)) ? 'libre' : 'bloq';
}
function startResearch(f, k) {
  const fs = state.factions[f]; if (!canStudy(fs) || busyCat(fs, k) || techState(f, k) !== 'libre' || !afford(fs.res, techCost(f, k))) return false;
  pay(fs.res, techCost(f, k)); const t = techTime(f, k); fs[!fs.study ? 'study' : !fs.study2 ? 'study2' : 'study3'] = { k, left: t, total: t }; return true;
}
// Consejo del erudito: qué investigar ahora según la situación del reino
function techAdvice(f) {
  const fs = state.factions[f], mine = owned(f), inc = income(f), opts = Object.keys(TECH).filter(k => techState(f, k) === 'libre' && !busyCat(fs, k));
  if (!opts.length) return null;
  const atWar = FIDS.some(g => g !== f && state.factions[g].alive && hostile(f, g) && borders(f, g));
  const threat = mine.reduce((m, p) => Math.max(m, threatOn(p, f)), 0);
  const coastal = mine.some(p => p.coast), noFront = typeof landFront === 'function' && !landFront(f, mine);
  const walls = mine.some(p => GEO.adj[p.id].some(n => n < NL && P(n).owner !== f && P(n).owner !== 'neutral' && P(n).b.muro >= 2));
  const building = mine.filter(p => p.queue.some(q => q.kind === 'build')).length, army = strength(f);
  const why = {}, sc = {};
  const add = (k, v, w) => { if (!opts.includes(k)) return; sc[k] = (sc[k] || 0) + v; if (v > 0 && (!why[k] || v > why[k][0])) why[k] = [v, w]; };
  for (const k of opts) sc[k] = 1 - TECH[k].tier * 0.25;
  if (inc.grano < 4) { add('arado', 3, _t('tu grano apenas alcanza para alimentar al ejército')); add('rotacion', 2.6, _t('tu grano apenas alcanza')); add('intend', 2.8, _t('el ejército se come casi todo tu grano')); }
  if (inc.oro < 25) { add('gremios', 2.4, _t('te falta oro para obras e investigaciones')); add('banca', 2, _t('te falta oro')); }
  if (inc.madera < 10) add('aserr', 2.2, _t('la madera es tu recurso más escaso'));
  if (inc.hierro < 10) add('minas', 2.2, _t('el hierro es tu recurso más escaso'));
  if (atWar && threat >= 5) { add('picas', 2.6, _t('hay enemigos en tu frontera: lanceros más duros')); add('arco', 2, _t('estás en guerra: más daño a distancia')); add('herr', 1.8, _t('estás en guerra: caballería más letal')); add('veter', 2.4, _t('estás en guerra: todas tus tropas pelean mejor')); }
  if (walls) add('ingen', 2.3, _t('tus vecinos tienen murallas: asedios más cortos'));
  if (building >= 2) add('mamp', 2.2, _t('estás construyendo mucho: obras más rápidas y baratas'));
  if (coastal && noFront) { add('naves', 3, _t('no tienes frontera por tierra: el mar es tu camino')); RACE(f) === 'triton' ? add('embarque', 2.6, _t('tus tropas nadan, pero en el agua los barcos enemigos les ganan')) : add('embarque', 3, _t('sin frontera por tierra, tus tropas podrán cruzar el mar')); }
  if (mine.length >= 10) add('caminos', 1.8, _t('tu reino es grande: ejércitos más rápidos'));
  // edificios que ya llegaron al nivel que permite tu investigación (solo en la sugerencia al jugador: en la IA alejaba las investigaciones militares y bajaba las batallas ~25 % en el simulador)
  const stuck = {}; if (isHuman(f)) for (const p of mine) for (const b in LVL_TECH) { const t = lvlTech(f, b, bLvl(p, b) + 1); if (t && bLvl(p, b) > 0 && (!BLD[b].city || isCity(p))) stuck[t] = (stuck[t] || 0) + 1; }
  for (const t in stuck) add(t, Math.min(3, 1.5 + 0.3 * stuck[t]), _t('tus edificios ya no pueden subir de nivel sin ella'));
  for (const k of opts) if (TECH[k].only || (TECH[k].pb && isHuman(f))) add(k, TECH[k].tier === 1 ? 2.2 : 2.8, _t('es la investigación única de tu reino: un beneficio que nadie más tiene'));
  if (army > 250) add('intend', 2, _t('tienes un ejército grande: menos mantenimiento'));
  if (army > 200) add('levas', 1.6, _t('reclutas mucho: reclutamiento más rápido'));
  const best = opts.sort((a, b) => sc[b] - sc[a])[0];
  return { k: best, why: why[best] ? why[best][1] : TECH[best].tier === 1 ? _t('es barata y abre nuevas ramas') : _t('es el siguiente paso de tu árbol') };
}
function stepResearch(dt) {
  for (const f of FIDS) {
    const fs = state.factions[f]; if (!fs.alive) continue;
    for (const sl of ['study', 'study2', 'study3']) { if (!fs[sl]) continue;
    fs[sl].left -= dt * (hasWonder(f, 'biblio') ? 1.35 : 1) * (decOn(f, 'jornales') ? 1.25 : 1);
    if (fs[sl].left <= 0) { const k = fs[sl].k; fs.tech[k] = true; (fs.techT = fs.techT || {})[k] = state.time; fs[sl] = null; if (isHuman(f)) { const nx = techAdvice(f); addLog(`${_t("Investigación terminada: ")}${techTx(f, k).n}. ${techTx(f, k).d}.${nx ? `${_t(" Sugerencia: sigue con ")}${techTx(f, nx.k).n}.` : ''}`, 'good', f); } } }
    if (!fs.study || (!fs.study2 && fs.study3)) { const L = studies(fs); fs.study = L[0] || null; fs.study2 = L[1] || null; fs.study3 = L[2] || null; }
  }
}
function aiResearch(f) {
  const fs = state.factions[f]; if (!canStudy(fs)) return;
  const adv = Math.random() < 0.5 ? techAdvice(f) : null;
  if (adv) { const c = techCost(f, adv.k); if (Object.keys(c).every(r => fs.res[r] - c[r] >= 40)) { startResearch(f, adv.k); return; } }
  const pref = persOf(f).pref, opts = Object.keys(TECH).filter(k => techState(f, k) === 'libre' && !busyCat(fs, k));
  opts.sort((a, b) => (TECH[a].tier - (TECH[a].br === pref ? 1 : 0) + Math.random()) - (TECH[b].tier - (TECH[b].br === pref ? 1 : 0) + Math.random()));
  for (const k of opts.slice(0, 2)) { const c = techCost(f, k); if (Object.keys(c).every(r => fs.res[r] - c[r] >= 40)) { startResearch(f, k); return; } }
}

// ---------- Combate ----------
function statOf(t, stat, f) {
  let v = U[t][stat];
  if (RACE(f) === 'thalyr' && t === 'arq' && stat === 'atk') v = 5;
  if (RACE(f) === 'durn' && t === 'lan' && stat === 'def') v = 6;
  if (RACE(f) === 'troll' && t === 'lan' && stat === 'atk') v = 5;
  if (RACE(f) === 'gnomo') { if (t === 'bal' && stat === 'atk') v += 1; if (stat === 'def' && !isShip(t)) v = Math.max(1, v - 1); }
  if (RACE(f) === 'hada' && stat === 'def') v *= 0.8;
  if (RACE(f) === 'centauro' && t === 'amo' && stat === 'atk') v += 1;
  if (RACE(f) === 'triton' && t === 'lan' && stat === 'def') v = 6;
  if (f && state && state.factions[f]) {
    if (t === 'lan' && has(f, 'picas')) v += stat === 'def' ? 2 : 1;
    if (t === 'arq' && stat === 'atk' && has(f, 'arco')) v += 2;
    if (t === 'cab' && stat === 'atk' && has(f, 'herr')) v += 2;
    if (t === 'gal' && stat === 'atk' && has(f, 'naves')) v += 2;
    if (t === 'cab' && has(f, 'u_cab')) v += stat === 'atk' ? 2 : 1;
    if (t === 'arq' && has(f, 'u_nieb')) v += stat === 'atk' ? 3 : 1;
    if (t === 'lan' && has(f, 'u_mart')) v += 2;
    if (t === 'gal' && stat === 'atk' && has(f, 'u_cors')) v += 2;
    if (has(f, 'veter')) v *= 1.25;
    if (has(f, 'u_ecli')) v *= 1.2;
    if (stat === 'atk' && (t === 'cab' || t === 'amo' || t === 'cpe') && has(f, 'u_ceest')) v += 3;
    if (RACE(f) === 'gigante') v *= 1.5;
  }
  return v;
}
// en el mar pelean los barcos (las tropas a bordo poco); en tierra, los barcos apenas apoyan
function power(us, them, stat, f, sea = false) {
  const tot = them ? count(them) : 0, wet = f && RACE(f) === 'triton' && state && has(f, 'embarque') ? 0.6 : 0.2; let p = 0; // tritones con Guerra bajo las olas
  for (const k of UT) {
    if (!us[k]) continue;
    let m = 1;
    if (tot) m += 0.5 * (them[U[k].strong] || 0) / tot - 0.3 * (them[U[k].weak] || 0) / tot;
    p += us[k] * statOf(k, stat, f) * m * (sea ? (isShip(k) ? 1 : wet) : (isShip(k) ? 0.25 : 1));
  }
  if (sea && f && state && state.factions[f] && has(f, 'u_levi')) p *= 1.25;
  if (stat === 'atk' && f && decOn(f, 'soldada')) p *= 1.1;
  return p;
}
// vecinas propias que también tienen murallas: comparten el muro
const wallLinks = q => q.b.muro ? Math.min(3, GEO.adj[q.id].filter(n => n < NL && P(n).owner === q.owner && P(n).b.muro > 0).length) : 0;
// tope suave: lo que pasa de ×3 suma solo un tercio (Emiliano 2026-12-14: «el rival ya es inexpugnable»; murallas, súper obra y Bastión juntos daban más de ×6)
const DEF_SOFT = 3, DEF_REST = 0.35;
function defMult(q, f = q.owner) {
  let m = TER[q.terrain].def * (q.trait === 'paso' ? 1.35 : 1);
  if (q.sea) return 1;
  if (f !== q.owner) return m; // defender fuera de su tierra: solo terreno
  if (RACE(q.owner) === 'thalyr' && q.terrain === 'bosque') m *= 1.25;
  m *= 1 + (RACE(q.owner) === 'durn' ? 0.27 : RACE(q.owner) === 'hada' ? 0.126 : 0.18) * q.b.muro * (q.b.muro && hasWonder(q.owner, 'bastion') ? 1.25 : 1) * (has(q.owner, 'u_runa') ? 1.5 : 1);
  if (has(q.owner, 'u_velo')) m *= 1.35;
  if ((q.coast || q.terrain === 'arrecife') && has(q.owner, 'u_timar')) m *= 1.4;
  if (q.b.muro) m *= 1 + 0.1 * wallLinks(q);
  if (q.capital) m *= 1.15 * (capTagOf(q.owner) === 'fortaleza' ? 1.3 : 1);
  if (q.b.supermuro) m *= 1.6;
  if (q.trait === 'santuario') m *= 1.15;
  return m > DEF_SOFT ? DEF_SOFT + (m - DEF_SOFT) * DEF_REST : m;
}
// ---------- Niebla de guerra y mapa oculto ----------
// ves tus provincias y las vecinas, alrededor de tus ejércitos, 2 alrededor de la capital y 3 alrededor de una atalaya; los aliados comparten lo que ven
const ATALAYA_R = 3;
function friendsOf(f) { const out = [f]; for (const g of FIDS) if (g !== f && state.factions[g] && state.factions[g].alive && rel(f, g).st === 'alianza') out.push(g); return out; }
function visibleSet(f) {
  const fr = friendsOf(f), vis = new Uint8Array(GEO.adj.length), q = [];
  const seed = (id, r) => { if (id == null || id < 0) return; if (vis[id] < r + 1) { vis[id] = r + 1; q.push(id); } };
  for (const p of state.provs) if (fr.includes(p.owner)) seed(p.id, p.b.atalaya ? ATALAYA_R : p.capital ? 2 : 1);
  for (const a of state.armies) if (fr.includes(a.f)) { const vr = Math.max(1, ...UT.filter(k => U[k].vision && a.u[k] > 0.01).map(k => U[k].vision + (k === 'exp' && RACE(a.f) === 'hada' ? 2 : 0))); seed(a.at !== null ? a.at : a.to, vr); if (a.at === null) seed(a.from, 1); }
  { const s = state.factions[f].spy; if (s) for (const id in s.see) if (s.see[id] > state.time) seed(+id, 1); } // donde entró un espía
  for (let i = 0; i < q.length; i++) { const id = q[i], r = vis[id] - 1; if (r <= 0) continue; for (const n of GEO.adj[id]) if (vis[n] < r) { vis[n] = r; q.push(n); } }
  return vis;
}
// mapa oculto: lo que alguna vez viste queda descubierto
function markSeen(f, vis) { const s = state.seen[f] || (state.seen[f] = []); let ch = false; for (let i = 0; i < vis.length; i++) if (vis[i] && !s[i]) { s[i] = 1; ch = true; } return ch; }
const fname = f => f === 'neutral' ? _t('los neutrales') : F[f].name;
// ---------- Defensa, máquinas y logística de asedio ----------
const ENG_MAX = 3, ENG_COST = { madera: 160, hierro: 70, oro: 40 }, ENG_TIME = 10, SIEGE_FOOD = 0.12;
const siegeBase = (p, att) => (1 + 3 * p.b.muro) * (1 + 0.15 * wallLinks(p)) * (p.b.supermuro ? 2 : 1) * (att && att !== 'neutral' && has(att, 'ingen') ? 0.65 : 1);
function engAt(pid, f) { let n = 0; for (const a of state.armies) if (a.at === pid && a.f === f) n += a.eng || 0; return Math.min(ENG_MAX, n); }
// velocidad del asedio: las máquinas abren brecha, el grano y el suministro la sostienen
function siegeRate(p, f) {
  const eng = engAt(p.id, f), walled = p.b.muro > 0 || !!p.b.supermuro;
  let r = (walled ? 1 + 0.6 * eng : 1 + 0.15 * eng) * (RACE(f) === 'gigante' ? (has(f, 'u_giav') ? 2 : 1.5) : 1), sup = 'ok';
  if (f !== 'neutral' && f !== 'umbral') {
    const H = OWN_HOPS[f]; if (H && (H[p.id] ?? 99) > 2) { r *= 0.6; sup = 'lejos'; }
    if (state.factions[f].res.grano <= 0.5) { r *= 0.35; sup = 'hambre'; }
  }
  return { r, eng, sup };
}
// Milicia de las ciudades (Emiliano 2026-12-06): guarnición propia que crece con atalaya, murallas, cuartel y población.
// Hay que vencerla antes de poder asediar; se repone sola cuando no hay enemigos.
const GAR_DEF = 4, GAR_ATK = 2;
function garMax(p) {
  if (!p || p.sea || p.owner === 'neutral' || !(p.capital || isCity(p))) return 0;
  return (p.capital ? 8 : 4) + 2 * (p.b.atalaya || 0) + 2 * (p.b.muro || 0) + 2 * (p.b.cuartel || 0) + (p.b.supermuro ? 4 : 0) + 0.3 * Math.min(30, p.pop ?? popInit(p));
}
const garOf = p => { const m = garMax(p); if (p.gar == null) p.gar = m; return Math.min(p.gar, m); };
const garPow = p => garOf(p) * GAR_DEF * defMult(p);
// ---------- Asedios largos, víveres y guarnición (Emiliano 2026-12-23) ----------
// Todos los números de la mecánica están acá. Las horas son del ritmo Estándar; Rápida y Eterna las escalan como a las obras.
const ASE = {
  limit: 10, limitSuper: 20,        // soldados que entran por nivel de muralla, y los que suma la Supermuralla (los mismos hacen falta para cercar)
  settle: 6,                        // horas para acomodarse
  hours: [53, 20, 15, 12],          // horas por nivel de muralla de una ciudad con 0, 1, 2 y 3 máquinas, atacada por 30 soldados
  ref: 30, nMin: 0.6, nMax: 1.5,    // más o menos soldados: raíz de n/30, entre estos topes
  village: 0.5,                     // una aldea amurallada aguanta la mitad
  superWall: 2.5, superFood: 2,     // Supermuralla
  garWall: 0.5,                     // una guarnición completa alarga la muralla un 50 %
  assaultMin: 2,                    // desde este nivel una ciudad no se asalta sin máquinas
  foodH: 24, starveH: 48,           // víveres por nivel de Almacenes, y lo que tardan en morir todos cuando se acaban
  hunger: 0.06,                     // tropas y milicia que mueren por hora sin víveres
  arrow: 0.0007, fire: 0.05,        // bajas por hora al asaltar: por nivel de muralla, y por la guarnición
  slowH: 96, slowX: 2,              // tras caer por hambre, todo tarda el doble durante 4 días
};
const asT = () => paceOf().t;
const garLim = p => isCity(p) && (p.b.muro || 0) > 0 ? ASE.limit * p.b.muro + (p.b.supermuro ? ASE.limitSuper : 0) : 0;
const foodMax = p => ASE.foodH * asT() * (p.b.almacen || 0) * (p.b.supermuro ? ASE.superFood : 1);
const foodOf = p => Math.min(foodMax(p), p.food ?? foodMax(p));
const starveT = () => ASE.starveH * asT();
const isSlow = p => (p.slow || 0) > state.time;
// horas que resiste la muralla entera de p contra n soldados con eng máquinas
const wallHours = (p, n = ASE.ref, eng = 0, vet = 1) => (p.b.muro || 0) * ASE.hours[Math.min(ENG_MAX, Math.floor(eng))] * asT() * (isCity(p) ? 1 : ASE.village) * (p.b.supermuro ? ASE.superWall : 1) / (Math.max(ASE.nMin, Math.min(ASE.nMax, Math.sqrt(n / ASE.ref))) * vet);
const wallSpd = l => (l.some(a => has(a.f, 'ingen')) ? 1.5 : 1) * Math.max(1, ...l.map(a => RACE(a.f) === 'gigante' ? has(a.f, 'u_giav') ? 2 : 1.5 : 1)); // investigaciones y pueblos que aceleran el asalto
const inGar = a => a.gar != null && a.at === a.gar;
const garAll = p => state.armies.filter(a => a.gar === p.id && a.at === p.id && a.f === p.owner);
const garArm = p => garAll(p).filter(a => state.time >= (a.garAt || 0) && count(a.u) > 0.1);
const garUsed = p => garAll(p).reduce((t, a) => t + count(a.u), 0);
const garOcc = p => { const L = garLim(p); return L ? Math.min(1, garArm(p).reduce((t, a) => t + count(a.u), 0) / L) : 0; };
const wallMen = p => state.armies.filter(a => a.at === null && a.to === p.id && a.atWall === p.id && hostile(a.f, p.owner));
const engSum = l => Math.min(ENG_MAX, l.reduce((t, a) => t + (a.eng || 0), 0));
const menSum = l => l.reduce((t, a) => t + count(a.u), 0);
const canAssault = (p, l) => !isCity(p) || (p.b.muro || 0) < ASE.assaultMin || engSum(l) > 0;
const isAssault = (a, p, l) => canAssault(p, l.filter(b => b.f === a.f)) && (a.mode !== 'cercar' || !isCity(p));
const trapped = a => a.at !== null && !P(a.at).sea && !!P(a.at).hg && a.f !== P(a.at).hg.f;
// por qué este ejército no se puede guarnecer donde está ('' = se puede)
function garWhy(a) {
  if (a.at === null || a.path.length) return _t('El ejército debe estar detenido');
  const p = P(a.at);
  if (p.sea || p.owner !== a.f || !isCity(p)) return _t('Solo en una ciudad tuya');
  if (!(p.b.muro > 0)) return _t('La ciudad no tiene murallas');
  if (!(p.b.almacen > 0)) return _t('La ciudad no tiene almacenes: sin víveres no se puede');
  if (shipN(a.u) >= 0.5) return _t('Los barcos no entran en la ciudad');
  if (wallMen(p).length || p.breach) return _t('La ciudad está asediada');
  const room = Math.floor(garLim(p) - garUsed(p) + 0.01);
  if (room < 1) return `${_t("La guarnición está completa: entran ")}${garLim(p)}${_t(" soldados")}`;
  if (count(a.u) > room + 0.5 && !armyRoom(a.f)) return `${_t("Solo entran ")}${room}${_t(" soldados y no puedes dividir el ejército: llegaste al límite de ejércitos")}`;
  return '';
}
function garnish(a) {
  if (garWhy(a)) return false;
  const p = P(a.at), room = garLim(p) - garUsed(p), n = count(a.u);
  if (n > room + 0.5) { // entran los que caben; el resto queda afuera como otro ejército
    const b = newArmy(a.f, a.at, zero()); b.xp = a.xp || 0; b.mor = a.mor; let out = Math.ceil(n - room);
    for (const k of UT.slice().sort((x, y) => a.u[y] - a.u[x])) { const m = Math.min(Math.floor(a.u[k]), out); a.u[k] -= m; b.u[k] += m; out -= m; if (out <= 0) break; }
    if (count(b.u) < 0.1) state.armies = state.armies.filter(x => x !== b);
  }
  a.gar = p.id; a.garAt = state.time + ASE.settle; a.path = []; a.ord = []; return true;
}
function ungar(a) { delete a.gar; delete a.garAt; }
// dar la vuelta en el camino (levantar el sitio)
function turnBack(a) {
  if (a.at !== null) return false;
  [a.from, a.to] = [a.to, a.from]; a.prog = 1 - a.prog; a.path = []; a.ord = []; a.atWall = null; delete a.mode; return true;
}
// Salir a pelear: marcha contra los sitiadores y pelea en campo abierto, sin el bono de la muralla; si gana, vuelve a la ciudad
function sally(a) {
  if (a.at === null || P(a.at).sea || a.f !== P(a.at).owner) return false;
  const p = P(a.at), l = wallMen(p); if (!l.length) return false;
  const by = new Map(); for (const b of l) by.set(b.from, (by.get(b.from) || 0) + count(b.u));
  const to = [...by].sort((x, y) => y[1] - x[1])[0][0];
  a.sally = p.id; a.sallyG = inGar(a) ? 1 : 0; ungar(a); a.from = p.id; a.to = to; a.at = null; a.prog = 0; a.path = []; a.ord = []; a.emb = null; return true;
}
function stepSally() {
  for (const a of state.armies) {
    if (a.sally == null) continue;
    if (a.at !== null) { if (a.at === a.sally && a.sallyG) garnish(a); delete a.sally; delete a.sallyG; continue; }
    if (a.meet || a.to === a.sally) continue;
    const foe = state.armies.some(b => b.at === null && b.from === a.to && b.to === a.from && hostile(a.f, b.f));
    if (!foe || a.prog > 0.9) { [a.from, a.to] = [a.to, a.from]; a.prog = 1 - a.prog; }
  }
}
// el cerco: con suficientes soldados afuera nadie entra ni sale, corren los víveres, y cuando se acaban la ciudad se muere de hambre
function stepRing(p, l, dt) {
  const by = {}; if (isCity(p) && !p.breach && !(umbAsleep() && l.every(a => a.f === 'umbral'))) for (const a of l) if (a.f !== 'neutral') by[a.f] = (by[a.f] || 0) + count(a.u);
  const f = Object.keys(by).sort((x, y) => by[y] - by[x])[0];
  if (!f || by[f] < garLim(p) - 0.01) { if (p.hg) p.hg = null; return; }
  if (!p.hg || p.hg.f !== f) { p.hg = { f, t0: state.time, st: 0 }; addLog(`${fname(f)}${_t(" asedia ")}${p.name}${_t(": nadie entra ni sale.")}`, '', { [f]: 'me', [p.owner]: 'bad' }); }
  if (f !== 'umbral') { const r = state.factions[f].res; r.grano = Math.max(0, r.grano - SIEGE_FOOD * by[f] * dt); }
  if (campShort() && state.camp.tale && p.owner === state.player) return; // en las campañas cortas la columna rompe la muralla; tu ciudad no muere de hambre
  const had = foodOf(p); p.food = Math.max(0, had - dt);
  if (p.food > 0) return;
  if (!p.hg.st) addLog(`${_t("Se acabaron los víveres en ")}${p.name}${_t(": la ciudad empieza a morir de hambre.")}`, '', { [f]: 'me', [p.owner]: 'bad' });
  p.hg.st += dt; const k = 1 - ASE.hunger / asT() * dt;
  if (p.gar == null) p.gar = garMax(p); p.gar *= k;
  for (const a of state.armies) if (a.at === p.id && a.f !== f) { const n0 = count(a.u); for (const t of UT) a.u[t] *= k; tally(a.f, 'dead', n0 - count(a.u)); a.mor = Math.max(0.3, (a.mor ?? 1) - 0.02 * dt); }
  if (p.hg.st >= starveT()) starveCity(p, f);
}
function starveCity(p, f) {
  for (const a of state.armies) if (a.at === p.id && a.f !== f) { tally(a.f, 'dead', count(a.u)); a.u = zero(); }
  capture(p, f, true);
}
const DEF_LVL = m => m < 1.25 ? _t('Débil') : m < 1.6 ? _t('Media') : m < 2.2 ? _t('Fuerte') : m < 3 ? _t('Muy fuerte') : _t('Inexpugnable');
function defInfo(p, att) {
  const mult = defMult(p); let gar = 0;
  for (const a of armiesAt(p.id)) if (a.f === p.owner) gar += power(a.u, null, 'def', a.f, false) * mult * vetMult(a);
  const mil = garOf(p), milMax = garMax(p); gar += mil * GAR_DEF * mult;
  const sr = att ? siegeRate(p, att) : { r: 1, eng: 0, sup: 'ok' };
  return { mil, milMax, mult, lvl: DEF_LVL(mult), walls: p.b.muro || 0, whp: wallHp(p), wmax: wallMax(p), breach: !!p.breach, links: p.b.muro ? wallLinks(p) : 0, superm: !!p.b.supermuro, terr: TER[p.terrain].def, gar, siegeH: siegeBase(p, att) / sr.r, eng: sr.eng, sup: sr.sup };
}
function engBlock(a) {
  if (a.f === 'neutral') return _t('No disponible');
  if (a.at === null || a.path.length) return _t('El ejército debe estar detenido');
  const p = P(a.at);
  if (p.owner !== a.f || !(p.capital || (p.b.cuartel && isCity(p)))) return _t('Solo en tu capital o en una ciudad con cuartel');
  if ((a.eng || 0) + (a.engB ? 1 : 0) >= ENG_MAX) return `${_t("Máximo ")}${ENG_MAX}${_t(" máquinas por ejército")}`;
  if (a.engB) return _t('Ya hay una máquina en construcción');
  if (!afford(state.factions[a.f].res, ENG_COST)) return _t('Faltan recursos');
  return '';
}
function buyEngine(a) { const why = engBlock(a); if (why) return why; pay(state.factions[a.f].res, ENG_COST); a.engB = ENG_TIME; return ''; }
function stepEngines(dt) {
  for (const a of state.armies) {
    if (!a.engB) continue;
    if (a.at === null || a.path.length || P(a.at).owner !== a.f) continue; // la obra se pausa si el ejército se mueve
    a.engB -= dt;
    if (a.engB <= 0) { delete a.engB; a.eng = Math.min(ENG_MAX, (a.eng || 0) + 1); if (isHuman(a.f)) addLog(`${_t("Lista una máquina de asedio en ")}${P(a.at).name} (${a.eng}${_t(" en ese ejército).")}`, 'me', a.f); }
  }
}
function aiEngines() {
  for (const f of FIDS) {
    if (isHuman(f) || f === 'umbral' || !state.factions[f].alive) continue;
    if (!FIDS.some(g => g !== f && state.factions[g].alive && hostile(f, g))) continue;
    for (const a of state.armies) if (a.f === f && count(a.u) >= 8 && !engBlock(a) && (a.eng || 0) < ENG_MAX && Math.random() < 0.25) buyEngine(a);
  }
}
const cap1 = s => s[0].toUpperCase() + s.slice(1);
function sumU(list) { const t = zero(); for (const a of list) for (const k of UT) t[k] += a.u[k] || 0; return t; }
// el daño cae sobre los barcos en el mar y sobre las tropas en tierra
// unidades de apoyo con 'heal' reducen las bajas del ejército (hasta el tope de su tipo)
function healOf(a) { let red = 0; const n = count(a.u) || 1; for (const k of UT) if (U[k].heal && a.u[k] > 0.01) red = Math.max(red, Math.min(U[k].heal, U[k].heal * a.u[k] * 8 / n)); return 1 - red; }
function applyDamage(list, lost, sea = false) {
  const s = sumU(list), grp = sea ? SHIPU : LANDU;
  let ks = grp.filter(k => s[k] > 0.01); if (!ks.length) ks = UT;
  const tot = ks.reduce((t, k) => t + s[k], 0); if (tot <= 0) return;
  const fr = Math.min(1, lost / tot);
  for (const a of list) {
    const tr = RACE(a.f) === 'troll', h = healOf(a) * (tr && a.at != null && has(a.f, 'u_trpi') && P(a.at).owner === a.f ? 0.85 : 1);
    for (const k of ks) { const d = Math.min(a.u[k], a.u[k] * fr * h); a.u[k] -= d; if (tr && !sea && d > 0 && !isShip(k)) { (a.reg || (a.reg = {}))[k] = (a.reg[k] || 0) + d; a.regT = state.time; } }
  }
  return tot * fr; // bajas causadas
}
const armySpeed = a => { const ks = LANDU.filter(k => a.u[k] > 0.01); return (ks.length ? Math.min(...ks.map(k => U[k].spd), 1.7) : 1) * (a.eng ? 0.8 : 1) * (RACE(a.f) === 'hada' ? 1.2 : RACE(a.f) === 'gigante' && !has(a.f, 'u_giav') ? 0.8 : RACE(a.f) === 'triton' ? TRITON_LAND : 1); };
// exploradoras aladas de las hadas: si marchan solas, bosques y montañas no las frenan
const terSpd = (a, B) => { const s = B.terrain === 'nieve' && RACE(a.f) === 'gigante' ? 1 : TER[B.terrain].spd; if (B.terrain === 'llanura' && RACE(a.f) === 'centauro') return s * 1.3; return s < 1 && RACE(a.f) === 'hada' && a.u.exp > 0.01 && LANDU.every(k => k === 'exp' || !(a.u[k] > 0.01)) ? 1 : s; };
function seaSpeed(a) {
  const ks = SHIPU.filter(k => a.u[k] > 0.01), v = ks.length ? Math.min(...ks.map(k => U[k].spd)) : EMB_SPD;
  return (RACE(a.f) === 'triton' && landN(a.u) >= 0.5 ? Math.min(v === EMB_SPD ? TRITON_SPD : v, TRITON_SPD) : landN(a.u) > capOf(a.u) + 0.01 ? Math.min(v, EMB_SPD) : v) * (has(a.f, 'naves') ? 1.2 : 1) * (has(a.f, 'u_mare') ? 1.4 : 1);
}
// ¿puede este ejército hacerse a la mar? con transportes suficientes, o con la investigación Embarque
function canSail(f, u) { const L = landN(u), S = shipN(u); if (S >= 0.5 && L <= capOf(u) + 0.01) return true; return L >= 0.5 && (has(f, 'embarque') || RACE(f) === 'triton'); }
function canEnter(f, u, q) {
  if (campShort() && !state.camp.tale && q.owner === 'neutral' && !isHuman(f) && f !== 'neutral') return false; // en la corta, lo que no tiene dueño queda para el jugador
  if (CAMPW && (campShut(q.id) || (campShort() && state.camp.ban && f !== q.owner && state.camp.ban.includes(q.id)))) return false;
  if (q.sea) return canSail(f, u);
  if (!passable(f, q)) return false;
  if (f === 'neutral' && walledUp(q)) return false; // los neutrales no cruzan murallas
  if (landN(u) < 0.5) return q.coast && (q.owner === f || rel(f, q.owner).st === 'alianza'); // barcos solos: solo a puertos propios o aliados
  return true;
}
const armiesAt = id => state.armies.filter(a => a.at === id);
// Embarque en el astillero (Emiliano 2026-12-08): un ejército que lleva transportes sube a bordo solo en un astillero propio o aliado.
// Con la investigación Embarque y sin barcos se puede salir desde cualquier costa; desembarcar se puede en cualquier playa.
const hasYard = (f, p) => !p.sea && ((p.b.puerto || 0) > 0 || !!p.b.superastillero) && (p.owner === f || rel(f, p.owner).st === 'alianza');
const boardsShips = u => landN(u) >= 0.5 && shipN(u) >= 0.5;
const embarkOK = (f, u, A, B) => A.sea || !B.sea || !boardsShips(u) || RACE(f) === 'triton' || hasYard(f, A); // los tritones se tiran al agua desde cualquier costa

// ---------- Movimiento ----------
const swampSpd = (f, p) => p.trait !== 'pantano' ? 1 : (state.camp && window.CAMP && CAMP.swamp(f)) || 0.7;
const LAND1 = { lan: 1, arq: 0, cab: 0, gua: 0, tra: 0, gal: 0, nav: 0, lev: 0 };
function findPath(f, start, dest, u = LAND1, free = false) {
  if (start === dest) return [];
  // camino más rápido (Dijkstra por tiempo de marcha): prefiere caminos y terreno llano
  const prev = new Map([[start, -1]]), cost = new Map([[start, 0]]), done = new Set(), h = [[0, start]];
  const push = e => { h.push(e); let i = h.length - 1; while (i) { const j = (i - 1) >> 1; if (h[j][0] <= h[i][0]) break; [h[i], h[j]] = [h[j], h[i]]; i = j; } };
  const pop = () => { const t = h[0], e = h.pop(); if (h.length) { h[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return t; };
  while (h.length) {
    const [c0, id] = pop(); if (done.has(id)) continue; done.add(id);
    if (id === dest) { const path = []; let c = id; while (c !== start) { path.unshift(c); c = prev.get(c); } return path; }
    if (id !== start && !free) { const pi = P(id); if (canAttack(f, pi) && armiesAt(id).some(a => a.f === pi.owner || a.f === 'neutral')) continue; } // no se atraviesa una provincia hostil defendida (pero sí puede ser destino)
    const A = P(id);
    for (const n of GEO.adj[id]) {
      if (done.has(n)) continue;
      const pr = P(n); if (!canEnter(f, u, pr) || !embarkOK(f, u, A, pr)) continue;
      const sp = A.sea || pr.sea ? 1.1 : TER[pr.terrain].spd * swampSpd(f, pr) * (onRoad(id, n) ? ROAD_SPD : 1);
      const c = c0 + pdist(A, pr) / sp + 1e-3;
      if (c < (cost.get(n) ?? 1e18)) { cost.set(n, c); prev.set(n, id); push([c, n]); }
    }
  }
  return null;
}
function orderMove(a, dest) {
  let start;
  if (trapped(a)) return false; // cercados: solo pueden salir a pelear
  if (a.at === null && a.atWall === a.to && dest !== a.to) turnBack(a); // al pie de una muralla: se levanta el sitio
  if (a.at !== null) start = a.at;
  else { if (a.prog < 0.5 && P(a.from).owner === a.f) { [a.from, a.to] = [a.to, a.from]; a.prog = 1 - a.prog; } start = a.to; }
  if (start === dest && a.at !== null) { a.path = []; return true; }
  const path = findPath(a.f, start, dest, a.u);
  if (!path) return false;
  a.path = path; if (path.length) { ungar(a); delete a.sally; delete a.sallyG; }
  if (a.at !== null && path.length && readyToGo(a, 0)) depart(a);
  return true;
}
// Órdenes encadenadas: al llegar (y tomar la provincia si era enemiga) sigue con la siguiente
function stepOrders() {
  for (const a of state.armies) {
    if (!a.ord || !a.ord.length || a.at === null || a.path.length) continue;
    const p = P(a.at);
    if (armiesAt(a.at).some(b => hostile(a.f, b.f))) continue;        // aún hay batalla
    if (!p.sea && p.owner !== a.f && canAttack(a.f, p)) continue;     // aún la está asediando
    let next = a.ord.shift();
    while (next === a.at && a.ord.length) next = a.ord.shift();
    if (next === a.at) continue;
    if (!orderMove(a, next)) {
      if (isHuman(a.f)) addLog(`${_t("Un ejército en ")}${p.name}${_t(" no encuentra camino hacia ")}${P(next).name}${_t("; se cancelan sus órdenes.")}`, 'bad', a.f);
      a.ord = [];
    }
  }
}
// Embarcar o desembarcar tropas lleva preparación (horas en el puerto o la playa) y consume recursos
const embCost = (n, up) => up ? { grano: Math.ceil(3 * n), madera: Math.ceil(1.5 * n), oro: Math.ceil(1 * n) } : { grano: Math.ceil(1.5 * n), oro: Math.ceil(0.5 * n) };
const embTime = (n, up) => (up ? 3 : 2) + (up ? 0.15 : 0.1) * n;
function needsPrep(a) {
  if (a.at === null || !a.path.length || landN(a.u) < 0.5 || RACE(a.f) === 'triton') return null; // los tritones entran y salen del agua sin preparación ni costo (Emiliano 2026-12-21)
  const here = P(a.at), nx = P(a.path[0]);
  if (!here.sea && nx.sea) return 'up';
  if (here.sea && !nx.sea) return 'down';
  return null;
}
// devuelve true si el ejército puede salir ya
function readyToGo(a, dt) {
  const kind = needsPrep(a); if (!kind) { a.emb = null; return true; }
  if (a.emb && a.emb.kind === kind) {
    if (a.emb.left > 0) { a.emb.left -= dt; return false; }
    a.emb = null; return true;
  }
  const n = landN(a.u), up = kind === 'up', c = embCost(n, up), fs = state.factions[a.f];
  if (fs && !afford(fs.res, c)) {
    if (isHuman(a.f) && (!a.embWarn || state.time - a.embWarn > 6)) { a.embWarn = state.time; addLog(`${_t("Faltan recursos para ")}${up ? _t('embarcar') : _t('desembarcar')} ${Math.ceil(n)}${_t(" tropas en ")}${P(a.at).name}: ${Object.keys(c).map(r => c[r] + _t(' de ') + RES_N[r].toLowerCase()).join(', ')}.`, 'bad', a.f); }
    return false;
  }
  if (fs) pay(fs.res, c);
  const t = embTime(n, up); a.emb = { kind, left: t, total: t };
  return false;
}
function depart(a) {
  // al marchar tierra adentro, los barcos se quedan amarrados en el puerto
  const nx = P(a.path[0]);
  if (!P(a.at).sea && !nx.sea && shipN(a.u) > 0.01 && landN(a.u) > 0.01) {
    const s = zero(); for (const k of SHIPU) { s[k] = a.u[k]; a.u[k] = 0; } newArmy(a.f, a.at, s).xp = a.xp || 0;
  }
  a.lastFrom = a.at; a.from = a.at; a.to = a.path.shift(); a.at = null; a.prog = 0;
}
// al dividir en alta mar cada parte se lleva barcos y solo la gente que cabe en ellos; si no alcanza para dos flotas no se divide (antes la parte sin barcos se ahogaba)
function splitSea(a, u) {
  const ok = () => canSail(a.f, a.u) && canSail(a.f, u), pasa = (x, y, k) => { x[k] -= 1; y[k] += 1; }; if (ok()) return true;
  if (shipN(u) < 0.5) { const k = SHIPU.filter(k => a.u[k] >= 1).sort((x, y) => U[x].cap - U[y].cap)[0]; if (!k || shipN(a.u) < 1.5) return false; pasa(a.u, u, k); }
  for (let i = 0; i < 400 && landN(u) > capOf(u) + 0.01; i++) { const k = LANDU.find(k => u[k] >= 1); if (!k) return false; pasa(u, a.u, k); }
  for (let i = 0; i < 400 && landN(a.u) > capOf(a.u) + 0.01; i++) { const k = LANDU.find(k => a.u[k] >= 1); if (!k || landN(u) + 1 > capOf(u) + 0.01) return false; pasa(a.u, u, k); }
  return ok();
}
function splitArmy(a, fr) {
  if (!armyRoom(a.f)) return null;
  const u = {}; for (const k of UT) { u[k] = Math.floor(a.u[k] * fr); a.u[k] -= u[k]; }
  if (count(u) < 1 || (P(a.at) && P(a.at).sea && !splitSea(a, u))) { for (const k of UT) a.u[k] += u[k]; return null; }
  const b = newArmy(a.f, a.at, u); b.xp = a.xp || 0; a.cut = (a.cut || 0) + 1; return b; // cut: mundo.js no toma por caídos a los que se separan
}
// ejércitos por provincia, recalculado una vez por cuadro (antes se filtraba la lista entera por cada ejército)
let APOS = null;
function armiesHere(id) {
  if (!APOS || APOS.t !== state.time || APOS.n !== state.armies.length || APOS.s !== state) { const m = new Map(); for (const b of state.armies) if (b.at !== null) { let l = m.get(b.at); if (!l) m.set(b.at, l = []); l.push(b); } APOS = { t: state.time, n: state.armies.length, s: state, m }; }
  return APOS.m.get(id) || [];
}
function armyPos(a) {
  if (a.at !== null) {
    const p = P(a.at), gs = armiesHere(a.at).filter(inGar);
    if (inGar(a)) return [p.x + 17 + gs.indexOf(a) * 11, p.y - 5]; // guarnecidos: un escudo sobre la ciudad
    const here = gs.length ? armiesHere(a.at).filter(b => !inGar(b)) : armiesHere(a.at), i = here.indexOf(a), n = here.length;
    if (n === 1) return [p.x, p.y + 15];
    const ang = -Math.PI / 2 + (i / n) * Math.PI * 2, r = 13 + n * 1.5;
    return [p.x + Math.cos(ang) * r, p.y + 15 + Math.sin(ang) * r * 0.75];
  }
  const A = P(a.from), B = P(a.to);
  if ((A.sea || B.sea) && typeof seaPos === 'function') { const q = seaPos(a.from, a.to, a.prog); if (q) return q; } // por mar se navega solo por el agua (Emiliano 2026-12-12)
  if (typeof roadPos === 'function') { const q = roadPos(a.from, a.to, a.prog); if (q) return q; } // por camino se marcha sobre su trazado (Emiliano 2026-12-09)
  if (typeof landPos === 'function') { const q = landPos(a.from, a.to, a.prog); if (q) return q; } // fuera de camino se rodean las montañas (Emiliano 2026-12-14)
  return [A.x + wdx(B.x - A.x) * a.prog, A.y + 15 + (B.y - A.y) * a.prog];
}

// ---------- Simulación ----------
// Choques en el camino (Emiliano 2026-12-06): dos ejércitos enemigos que se cruzan en el mismo tramo se detienen y pelean
function findMeets() {
  const E = new Map();
  for (const a of state.armies) { a.meet = null; if (a.at !== null) continue; const k = Math.min(a.from, a.to) * 100000 + Math.max(a.from, a.to); let l = E.get(k); if (!l) E.set(k, l = []); l.push(a); }
  for (const l of E.values()) {
    if (l.length < 2) continue;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j]; if (!hostile(a.f, b.f) || a.meet || b.meet || a.noMeet > state.time || b.noMeet > state.time) continue;
      if (seaLeg(a) !== seaLeg(b)) continue; // barcos y tropas no chocan entre sí
      const pa = a.from < a.to ? a.prog : 1 - a.prog, pb = b.from < b.to ? b.prog : 1 - b.prog;
      if (Math.abs(pa - pb) < 0.06) { a.meet = b.id; b.meet = a.id; }
    }
  }
}
const seaLeg = a => a.from >= NL || a.to >= NL;
// Retirada (Emiliano 2026-12-08): salir de una batalla, un asedio o un choque en el camino. La retaguardia paga un 10 % de bajas y la moral cae.
const inCombat = a => !!a && (!!a.meet || (a.at !== null && (armiesAt(a.at).some(b => hostile(a.f, b.f)) || (a.f !== P(a.at).owner && canAttack(a.f, P(a.at))))));
function retreatTarget(a) {
  const from = a.at, opts = GEO.adj[from].filter(n => n < NL && canEnter(a.f, a.u, P(n)) && !armiesAt(n).some(b => hostile(a.f, b.f)));
  const sc = n => (P(n).owner === a.f ? 0 : passable(a.f, P(n)) && !canAttack(a.f, P(n)) ? 1 : 3) + (n === a.lastFrom ? -0.5 : 0);
  opts.sort((x, y) => sc(x) - sc(y)); return opts.length && sc(opts[0]) < 3 ? opts[0] : (opts[0] ?? -1);
}
function retreat(a) {
  if (!inCombat(a)) return false;
  const hot = !!a.meet || armiesAt(a.at ?? -1).some(b => hostile(a.f, b.f));
  if (a.meet) { const b = state.armies.find(x => x.id === a.meet); if (b) b.meet = null; a.meet = null; [a.from, a.to] = [a.to, a.from]; a.prog = 1 - a.prog; a.path = []; }
  else { const t = retreatTarget(a); if (t < 0) return false; a.path = [t]; a.emb = null; depart(a); }
  a.ord = []; a.noMeet = state.time + 3;
  if (hot) { if (!has(a.f, 'u_trfu')) tally(a.f, 'dead', count(a.u) * (RACE(a.f) === 'centauro' ? 0.05 : 0.1)); if (!has(a.f, 'u_trfu')) for (const k of UT) a.u[k] *= RACE(a.f) === 'centauro' ? 0.95 : 0.9; a.mor = Math.max(0.3, (a.mor ?? 1) - 0.2); }
  return true;
}
// red de caminos (Emiliano 2026-12-08): cada ciudad se une con las 2 más cercanas por tierra (hasta 5 provincias); por camino se marcha un 50 % más rápido
let ROADE = { sig: '', m: new Map(), pairs: [] }, ROADV = 0; // ROADV sube cuando cambia un dueño o una relación: así no se recalcula la firma en cada consulta
// los caminos unen ciudades propias o de aliados; una ciudad conquistada tarda 2 días en hacer los suyos (p.roadAt)
const hasRoad = p => isCity(p) && p.terrain !== 'arrecife' && p.owner !== 'neutral' && !(p.roadAt > state.time);
const roadLink = (a, b) => a === b || (rel(a, b) || {}).st === 'alianza'; // un reino fuera de la partida no tiene relación
function roadEdges() {
  if (ROADE.t === state.time && ROADE.st === state && ROADE.v === ROADV) return ROADE.m;
  if (CAMPW && CEDGE) { // la campaña trae los caminos ya trazados: valen para todos desde el primer día
    const sig = 'camp' + WSEED + (state.camp && !state.camp.open ? 'z' : ''), m = ROADE.sig === sig ? ROADE.m : new Map(CEDGE.filter(([a, b]) => !campOut(a) && !campOut(b)).map(e => [e[0] + '-' + e[1], e])), pl = [];
    for (const [a, b] of m.values()) { const A = P(a), B = P(b); if (A.owner !== 'neutral' && B.owner !== 'neutral' && isCity(A) && isCity(B) && roadLink(A.owner, B.owner)) pl.push([A.owner, B.owner]); }
    ROADE = { sig, m, pairs: pl, t: state.time, st: state, v: ROADV }; return m;
  }
  const cs = state.provs.filter(p => !p.sea && p.id < NL && hasRoad(p)), own = [...new Set(cs.map(p => p.owner))].sort();
  const sig = cs.map(p => p.id + p.owner).join(',') + '|' + WSEED + '|' + own.flatMap((a, i) => own.slice(i + 1).map(b => roadLink(a, b) ? 1 : 0)).join('');
  if (sig === ROADE.sig) { ROADE.t = state.time; ROADE.st = state; ROADE.v = ROADV; return ROADE.m; }
  const hop = s => { const d = new Map([[s, -1]]), q = [s]; for (let i = 0; i < q.length; i++) { const u = q[i]; if (q.length > 400) break; for (const n of GEO.adj[u]) if (n < NL && !P(n).sea && !d.has(n)) { d.set(n, u); q.push(n); } } return d; };
  const pairs = new Map();
  for (const c of cs) { const par = hop(c.id), got = []; for (const [n] of par) { const q = P(n); if (n !== c.id && hasRoad(q) && roadLink(c.owner, q.owner)) { let L = 0, u = n; while (u !== c.id) { u = par.get(u); L++; } if (L <= 5) got.push([L, n, par]); } } got.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [L, n, par] of got.slice(0, 2)) { const key = Math.min(c.id, n) + '-' + Math.max(c.id, n); if (pairs.has(key)) continue; const path = [n]; let u = n; while (u !== c.id) { u = par.get(u); path.push(u); } pairs.set(key, path); } }
  const m = new Map(), pl = [];
  for (const path of pairs.values()) { pl.push([P(path[0]).owner, P(path[path.length - 1]).owner]); for (let i = 0; i < path.length - 1; i++) { const a = Math.min(path[i], path[i + 1]), b = Math.max(path[i], path[i + 1]); m.set(a + '-' + b, [a, b]); } }
  ROADE = { sig, m, pairs: pl, t: state.time, st: state, v: ROADV }; return m;
}
const ROAD_GOLD = 0.4; // oro cada 6 h por cada tramo entre dos ciudades (para cada reino de los extremos)
const roadGold = f => { roadEdges(); let n = 0; for (const [a, b] of ROADE.pairs) { if (a === f) n++; if (b === f && b !== a) n++; } return n * ROAD_GOLD; };
const ROAD_SPD = 1.5;
const onRoad = (x, y) => x != null && y != null && x < NL && y < NL && roadEdges().has(Math.min(x, y) + '-' + Math.max(x, y));
function stepMove(dt) {
  findMeets();
  for (const a of state.armies) {
    if (a.meet) continue; // peleando en el camino
    if (a.at !== null) {
      const p = P(a.at);
      if (a.path.length && !canAttack(a.f, p) && !armiesAt(a.at).some(b => hostile(a.f, b.f))) {
        // siguiente tramo: si el próximo paso dejó de ser transitable, se recalcula
        if (!canEnter(a.f, a.u, P(a.path[0]))) { const d = a.path[a.path.length - 1]; const np = findPath(a.f, a.at, d, a.u); a.path = np || []; if (!a.path.length) continue; }
        if (readyToGo(a, dt)) depart(a);
      }
      continue;
    }
    const A = P(a.from), B = P(a.to), L = pdist(A, B) || 1;
    const v = A.sea || B.sea ? MARCH * seaSpeed(a) : MARCH * armySpeed(a) * terSpd(a, B) * swampSpd(a.f, B) * (has(a.f, 'caminos') ? 1.25 : 1) * (decOn(a.f, 'raciones') ? 1.2 : 1) * (onRoad(a.from, a.to) ? ROAD_SPD : 1) * (has(a.f, 'u_send') ? (B.terrain === 'bosque' ? 1.5 : 1.25) : 1);
    a.prog += v * dt / L;
    if (!B.sea && wallBlocks(a.f, B, a.from)) { if (a.prog >= WALL_STOP) { a.prog = WALL_STOP; a.atWall = B.id; } continue; } // frenado ante la muralla
    a.atWall = null;
    if (a.prog >= 1) {
      a.at = a.to; a.from = a.to = null; a.prog = 0;
      if (!B.sea && !passable(a.f, B)) a.path = []; // ahora en paz: se queda quieto
    }
  }
}
// distancia (en provincias) de cada zona al territorio propio, recalculada cada hora
let OWN_HOPS = {};
function calcHops() {
  OWN_HOPS = {};
  const N = NL + SEAZ.length;
  for (const f of FIDS) {
    if (!state.factions[f].alive) continue;
    const d = new Int16Array(N).fill(99), q = [];
    for (const p of state.provs) if (p.owner === f) { d[p.id] = 0; q.push(p.id); }
    for (let h = 0; h < q.length; h++) { const a = q[h]; if (d[a] >= 8) continue; for (const b of GEO.adj[a]) if (d[b] > d[a] + 1) { d[b] = d[a] + 1; q.push(b); } }
    OWN_HOPS[f] = d;
  }
}
const capOfF = f => state.provs.find(p => p.capital && p.owner === f && SEEDS[p.id][4] === f) || state.provs.find(p => p.capital && p.owner === f);
function stepMorale(dt) {
  for (const a of state.armies) {
    // trolls: un día sin pelear y vuelve el 25 % de las bajas (50 % con Furia de Grumvald)
    if (a.reg && state.time - a.regT >= 24) { const r = has(a.f, 'u_trfu') ? 0.5 : 0.25; for (const k in a.reg) if (a.u[k] != null) a.u[k] += a.reg[k] * r; a.reg = null; state.dirty = true; }
    if (a.f === 'neutral' || a.f === 'umbral') { a.mor = 1; continue; }
    if (a.mor == null) a.mor = 1;
    if (isHuman(a.f) && !(state.fx && state.fx[a.f]) && count(a.u) >= 100) (state.fx || (state.fx = {}))[a.f] = 1; // hazaña de los trolls
    const id = a.at !== null ? a.at : a.to, H = OWN_HOPS[a.f]; if (!H) continue;
    const hops = H[id] ?? 99, cap = capOfF(a.f), [x, y] = armyPos(a);
    const far = cap ? Math.hypot(wdx(x - cap.x), y - cap.y) : 0;
    let d = 0;
    if (hops === 0) d = 0.05;                 // en tierra propia: se recupera
    else if (hops <= 2) d = 0;                // junto a la frontera: aguanta
    else d = -0.012 * (hops - 2);             // cuanto más lejos, peor
    if (far > 900 * MS) d -= 0.008 * Math.min(3, (far - 900 * MS) / 300); // muy lejos de la capital
    if (has(a.f, 'intend')) d = d < 0 ? d * 0.7 : d;
    if (d < 0 && decOn(a.f, 'raciones')) d *= 0.5;
    if (d < 0 && vetLvl(a) >= 5) d *= 0.75; // los veteranos aguantan mejor
    if (d < 0 && a.at !== null && P(a.at).owner !== a.f && P(a.at).owner !== 'neutral' && has(P(a.at).owner, 'u_velo')) d *= 2;
    a.mor = Math.max(0.3, Math.min(1, a.mor + d * dt));
  }
}
const moraleOf = list => { let n = 0, m = 0; for (const a of list) { const c = count(a.u); n += c; m += c * (a.mor ?? 1); } return n ? m / n : 1; };
const campPow = (f, p) => state.camp && window.CAMP ? CAMP.pow(f, p) : 1; // ventajas que da la historia (los trolls en el barro)
function stepCombat(dt) {
  const byProv = new Map();
  for (const a of state.armies) if (a.at !== null) { if (!byProv.has(a.at)) byProv.set(a.at, []); byProv.get(a.at).push(a); }
  for (const [pid, list] of byProv) {
    const p = P(pid), facs = [...new Set(list.map(a => a.f))];
    if (facs.length < 2 && (facs[0] === p.owner || !canAttack(facs[0], p))) { p.siege = null; continue; }
    // batallas entre facciones enemigas en la misma provincia
    let fought = false;
    for (let i = 0; i < facs.length; i++) for (let j = i + 1; j < facs.length; j++) {
      const fa = facs[i], fb = facs[j]; if (!hostile(fa, fb)) continue;
      const A = list.filter(a => a.f === fa), B = list.filter(a => a.f === fb);
      const uA = sumU(A), uB = sumU(B);
      // quien es dueño de la provincia defiende con su bonus
      const sea = !!p.sea;
      if (!p.battle || state.time - p.battle > 6) { if (has(fa, 'u_haen')) for (const a of B) a.mor = Math.max(0.3, (a.mor ?? 1) - 0.25); if (has(fb, 'u_haen')) for (const a of A) a.mor = Math.max(0.3, (a.mor ?? 1) - 0.25); }
      const sA = (fa === p.owner ? power(uA, uB, 'def', fa) * defMult(p) : power(uA, uB, 'atk', fa, sea) * (fb === p.owner ? 1 : defMult(p, fa) * 0.5 + 0.5)) * vetOf(A) * (RACE(fa) === 'triton' && !p.coast && !sea ? 0.8 : 1) * campPow(fa, p);
      const sB = (fb === p.owner ? power(uB, uA, 'def', fb) * defMult(p) : power(uB, uA, 'atk', fb, sea) * (fa === p.owner ? 1 : defMult(p, fb) * 0.5 + 0.5)) * vetOf(B) * (RACE(fb) === 'triton' && !p.coast && !sea ? 0.8 : 1) * campPow(fb, p);
      const K = 0.065 * dt * rnd(0.85, 1.15), mA = 0.4 + 0.6 * moraleOf(A), mB = 0.4 + 0.6 * moraleOf(B);
      const eA = fa !== p.owner && p.b.muro ? 1 + 0.1 * engAt(pid, fa) * (has(fa, 'u_mart') ? 2 : 1) : 1, eB = fb !== p.owner && p.b.muro ? 1 + 0.1 * engAt(pid, fb) * (has(fb, 'u_mart') ? 2 : 1) : 1;
      // la guarnición pelea junto a la milicia
      let dB = sA * mA * eA * K, dA = sB * mB * eB * K;
      if (!sea && (fa === p.owner || fb === p.owner) && garOf(p) > 0.05 && garArm(p).length) {
        const mp = garOf(p) * GAR_ATK * defMult(p) * K, split = (u, d) => { const fr = garOf(p) / (garOf(p) + count(u)); p.gar = Math.max(0, garOf(p) - d * fr / GAR_DEF); return d * (1 - fr); };
        if (fa === p.owner) { dB += mp; dA = split(uA, dA); } else { dA += mp; dB = split(uB, dB); }
      }
      const kB = applyDamage(B, dB, sea), kA = applyDamage(A, dA, sea); giveXp(A, kB); giveXp(B, kA); tally(fa, 'dead', kA || 0); tally(fa, 'kill', kB || 0); tally(fb, 'dead', kB || 0); tally(fb, 'kill', kA || 0); if (state.obj) { objKill(fa, fb, kB); objKill(fb, fa, kA); }
      fought = true;
      battleTick('p' + pid, p, fa, fb, (kA || 0) + (kB || 0), count(uA) + count(uB), p.x, p.y, false, A.concat(B));
      if (!p.battle || state.time - p.battle > 6) {
        addLog(`${sea ? _t('Batalla naval') : _t('Batalla')}${_t(" en ")}${p.name}: ${fname(fa)}${_t(" contra ")}${fname(fb)}.`, 'me', [fa, fb]);
      }
      p.battle = state.time;
    }
    if (fought) continue;
    // asedio: atacantes sin defensores
    const att = facs.find(f => f !== p.owner && canAttack(f, p) && list.some(a => a.f === f && landN(a.u) >= 0.5));
    if (!att) { p.siege = null; continue; }
    if (att === 'umbral' && umbAsleep() && (p.umbRaid || 0) > state.time) { p.siege = null; continue; } // ya saqueada: la partida sigue de largo
    // primero hay que vencer a la milicia de la ciudad
    if (garOf(p) > 0.05) {
      const A = list.filter(a => a.f === att), uA = sumU(A), K = 0.065 * dt * rnd(0.85, 1.15);
      const sA = power(uA, null, 'atk', att, false) * vetOf(A) * (0.4 + 0.6 * moraleOf(A)) * (p.b.muro ? 1 + 0.1 * engAt(pid, att) : 1);
      const kA = applyDamage(A, garOf(p) * GAR_ATK * defMult(p) * K) || 0, kG = Math.min(p.gar, sA * K / GAR_DEF);
      p.gar = Math.max(0, garOf(p) - kG); giveXp(A, kG); tally(att, 'dead', kA); tally(att, 'kill', kG); tally(p.owner, 'kill', kA); if (state.obj) objKill(att, p.owner, kG); p.siege = null;
      battleTick('p' + pid, p, att, p.owner, kA + kG, count(uA) + garOf(p), p.x, p.y, false, A);
      if (!p.battle || state.time - p.battle > 6) addLog(`${_t("La milicia de ")}${p.name}${_t(" resiste a ")}${fname(att)}.`, 'me', [att, p.owner]);
      p.battle = state.time; continue;
    }
    if ((!p.siege || p.siege.f !== att) && p.capital && isHuman(p.owner)) { const X = state.fx2 || (state.fx2 = {}); X[p.owner] = (X[p.owner] || 0) + 1; } // hazaña de los gigantes
    if (!p.siege || p.siege.f !== att) { const sl = siegeBase(p, att); p.siege = { f: att, left: sl, total: sl }; }
    const sr = siegeRate(p, att); p.siege.sup = sr.sup; p.siege.eng = sr.eng; p.siege.r = sr.r;
    p.siege.left -= dt * sr.r;
    // el campamento de asedio come grano
    if (att !== 'neutral' && att !== 'umbral') { const R = state.factions[att].res, n = list.reduce((t, a) => t + (a.f === att ? count(a.u) : 0), 0); R.grano = Math.max(0, R.grano - SIEGE_FOOD * n * dt); }
    if (p.siege.left <= 0) { if (att === 'umbral' && umbAsleep()) umbRaid(p); else capture(p, att); }
  }
  // la milicia se repone (unos 4 días de vacío a lleno) cuando no hay enemigos en la provincia
  for (const p of state.provs) { if (p.gar == null || p.sea) continue; const m = garMax(p); if (p.gar < m && !(byProv.get(p.id) || []).some(a => hostile(a.f, p.owner))) p.gar = Math.min(m, p.gar + m * 0.01 * dt); }
  // choques en el camino: sin murallas ni defensa del terreno, ataque contra ataque
  const done = new Set();
  for (const a of state.armies) {
    if (!a.meet || done.has(a.id)) continue;
    const b = state.armies.find(x => x.id === a.meet); if (!b) { a.meet = null; continue; }
    done.add(a.id); done.add(b.id);
    if (a.ench !== b.id) { a.ench = b.id; b.ench = a.id; if (has(a.f, 'u_haen')) b.mor = Math.max(0.3, (b.mor ?? 1) - 0.25); if (has(b.f, 'u_haen')) a.mor = Math.max(0.3, (a.mor ?? 1) - 0.25); }
    const K = 0.065 * dt * rnd(0.85, 1.15), sA = power(a.u, b.u, 'atk', a.f) * vetOf([a]) * (0.4 + 0.6 * (a.mor ?? 1)), sB = power(b.u, a.u, 'atk', b.f) * vetOf([b]) * (0.4 + 0.6 * (b.mor ?? 1));
    const kB = applyDamage([b], sA * K) || 0, kA = applyDamage([a], sB * K) || 0; giveXp([a], kB); giveXp([b], kA); tally(a.f, 'dead', kA); tally(a.f, 'kill', kB); tally(b.f, 'dead', kB); tally(b.f, 'kill', kA); if (state.obj) { objKill(a.f, b.f, kB); objKill(b.f, a.f, kA); }
    const A = P(a.from), B = P(a.to), near = (a.from < a.to ? a.prog : 1 - a.prog) < 0.5 ? P(Math.min(a.from, a.to)) : P(Math.max(a.from, a.to));
    const [x, y] = armyPos(a);
    battleTick('m' + Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id), near.sea ? (A.sea ? B : A) : near, a.f, b.f, kA + kB, count(a.u) + count(b.u), x, y, true, [a, b]);
  }
  for (const a of state.armies) {
    if (a.at === null) continue;
    const q = P(a.at);
    // sin barcos suficientes en alta mar, las tropas que sobran se ahogan
    if (q.sea && !canSail(a.f, a.u)) { const cap = capOf(a.u), L = landN(a.u); if (L > cap) { tally(a.f, 'dead', L - cap); for (const k of LANDU) a.u[k] *= cap / L; } }
    // barcos solos en costa ajena vuelven al mar
    else if (!q.sea && landN(a.u) < 0.5 && !a.path.length && q.owner !== a.f && rel(a.f, q.owner).st !== 'alianza') { const z = GEO.adj[q.id].find(n => n >= NL); if (z !== undefined) a.path = [z]; }
  }
  // limpiar ejércitos destruidos
  const before = state.armies.length;
  state.armies = state.armies.filter(a => { for (const k of UT) if (a.u[k] < 0.02) a.u[k] = 0; const ok = count(a.u) >= 0.15; if (!ok && a.gen) { const D = state.deadA || (state.deadA = []); D.push({ id: a.id, gen: a.gen, f: a.f, t: state.time }); if (D.length > 60) D.shift(); } return ok; });
  if (state.armies.length !== before) state.dirty = true;
}
// Incursiones neutrales: bandidos y señores libres atacan provincias vecinas mal defendidas
function neutralRaids() {
  if (day() < 3) return;
  let n = 0;
  const cands = state.provs.filter(p => p.owner === 'neutral').sort(() => Math.random() - 0.5);
  for (const p of cands) {
    if (n >= 1) break;
    const g = state.armies.find(a => a.f === 'neutral' && a.at === p.id && !a.path.length); if (!g || landN(g.u) < 3) continue;
    if (Math.random() > (p.trait === 'bandidos' ? 0.4 : 0.05)) continue;
    const force = armyPow(g.u) * 0.6;
    const tg = GEO.adj[p.id].filter(i => i < NL && P(i).owner !== 'neutral' && P(i).owner !== 'umbral').map(P)
      .filter(q => defenseAt(q, 'neutral') < force * 0.7 && !armiesAt(q.id).some(a => a.f === 'neutral'))
      .sort((a, b) => defenseAt(a, 'neutral') - defenseAt(b, 'neutral'))[0];
    if (!tg) continue;
    const raid = splitArmy(g, 0.6); if (!raid) continue; raid.home = p.id;
    if (orderMove(raid, tg.id)) { n++; if (isHuman(tg.owner)) addLog(`${_t("¡Incursión! ")}${p.trait === 'bandidos' ? _t('Bandidos') : _t('Hombres libres')}${_t(" de ")}${p.name}${_t(" atacan ")}${tg.name}.`, 'bad', tg.owner); }
    else { for (const k of UT) g.u[k] += raid.u[k]; raid.u = zero(); }
  }
}
function capture(p, f, hun = false) { // hun: cayó por hambre, vacía y sin pelea
  const pop0 = p.pop ?? popInit(p); p.gar = 0; p.hg = null; delete p.food; delete p.slow;
  if (f === 'neutral') { // los neutrales no conquistan: saquean y vuelven a casa
    const old = p.owner, R = state.factions[old].res, loot = {}; p.siege = null; p.queue = [];
    for (const k of RES) { loot[k] = Math.round(R[k] * 0.12); R[k] -= loot[k]; }
    if (p.b.prod > 0 && Math.random() < 0.5) p.b.prod--; p.pop = Math.max(1, (p.pop ?? popInit(p)) * 0.9);
    state.raids = (state.raids || 0) + 1; state.dirty = true;
    addLog(`${_t("Los saqueadores arrasan ")}${p.name}${_t(" y se llevan ")}${loot.oro}${_t(" de oro y ")}${loot.grano}${_t(" de grano.")}`, '', { [old]: 'bad' });
    for (const a of state.armies) if (a.f === 'neutral' && a.at === p.id) {
      const h = a.home ?? GEO.adj[p.id].find(i => i < NL && P(i).owner === 'neutral');
      if (h == null || P(h).owner !== 'neutral' || !orderMove(a, h)) a.u = zero();
    }
    return;
  }
  const old = p.owner; p.owner = f; ROADV++; if (old !== f) { tally(f, 'take', 1); tally(old, 'lost', 1); } if (old !== 'neutral' && old !== f) { const r = rel(f, old); if (r.st === 'guerra') { r.tk = state.time; r.net = (r.net || 0) + (f < old ? 1 : -1); } } p.siege = null; p.queue = []; if (hun) { p.pop = 0; p.wallDmg = 0; p.breach = false; p.slow = state.time + ASE.slowH; p.hunT = 1; } else { p.pop = Math.max(1, (p.pop ?? popInit(p)) * 0.75); p.b.muro = Math.max(0, p.b.muro - 1); p.wallDmg = wallMax(p); p.breach = p.b.muro > 0; } p.b.prod = Math.max(0, p.b.prod - 1); state.dirty = true;
  if (isCity(p) && old !== 'neutral') { p.roadAt = state.time + 48; if (isHuman(f)) addLog(`${_t("Construyendo los caminos de ")}${p.name}${_t(": 2 días antes de cualquier otra obra.")}`, '', f); }
  if (hun) addLog(`${F[f].name}${_t(" asedió ")}${p.name}${_t(" hasta que todos murieron de hambre. La ciudad cayó sin pelea.")}`, 'me', { [f]: 'me', [old]: 'bad' });
  else addLog(`${F[f].name}${_t(" toma ")}${p.name}${old === 'neutral' ? '' : _t(' de ') + F[old].name}.`, '', { [f]: 'good', [old]: 'bad' });
  sagaEvent('take', f, old, p); delete p.hunT; objTake(f, old);
  if (p.capital && old !== 'neutral') addLog(`${_t("¡Cae la capital ")}${p.name}${_t("! El estandarte de ")}${F[old].name}${_t(" arde.")}`, 'me', { [f]: 'good', [old]: 'bad' });
  delete p.conq; unrTake(p, f, old, hun);
  if (isCity(p)) {
    conqDamage(p);
    if (isHuman(f)) { p.conq = { f, until: state.time + conqWin() }; if (hun) p.conq.h = Math.round(pop0 * 1000) / 1000; else addLog(`${p.name}${_t(": elige Capturar, Saquear o Arrasar.")}`, 'me', f); }
    else conqDo(p, f, aiConq(p, f, hun), hun);
  }
}
function mergeIdle() {
  const seen = new Map();
  for (const a of state.armies) {
    if (a.at === null || a.path.length || a.gar != null || isHuman(a.f)) continue; // los ejércitos del jugador solo se unen con el botón Unir
    const k = a.at + a.f;
    if (seen.has(k) && count(seen.get(k).u) + count(a.u) > armySize(a.f)) { if (count(a.u) > count(seen.get(k).u)) seen.set(k, a); continue; }
    if (seen.has(k)) { const b = seen.get(k); mixXp(b, a); for (const t of UT) b.u[t] += a.u[t]; a.u = zero(); a.merged = b.id; }
    else seen.set(k, a);
  }
  if (state.armies.some(a => a.merged)) { state.armies = state.armies.filter(a => !a.merged || count(a.u) > 0); state.mergedFlag = true; }
}
// ingresos de todos los reinos en una sola pasada por las provincias (antes una pasada por reino en cada paso)
// tope de almacén por recurso (Emiliano 2026-12-22: la mitad que antes, sobraba lugar): 3.000 + 500 por ciudad + 500 por nivel de Almacenes; las partidas empezadas antes siguen con 1.000; lo que pasa del tope se pierde de a poco (la mitad del exceso por hora)
const STORE_BASE = 3000, storePer = () => state.sto2 ? 500 : 1000;
const resCap = f => { if (f === 'umbral' || f === 'neutral') return 1e9; let n = 0, l = 0; for (const p of state.provs) if (p.owner === f && isCity(p)) { n++; l += p.b.almacen || 0; } return STORE_BASE + storePer() * (n + l); };
const resFull = f => { const fs = state.factions[f], c = resCap(f); let m = 0; for (const k of RES) m = Math.max(m, fs.res[k] / c); return m; };
function incomeAll() {
  const out = {}, pi0 = paceOf().inc, pi = {}; for (const f of FIDS) pi[f] = pi0 * difAI(f).inc; // la dificultad también cambia lo que producen las IA (no se aplicaba)
  for (const f of FIDS) out[f] = { grano: 0, madera: 0, hierro: 0, oro: 0, piedra: 0 };
  for (const p of state.provs) { const o = out[p.owner]; if (!o) continue; const pr = provProd(p), m = pi[p.owner]; for (const k of RES) o[k] += pr[k] * m; }
  for (const f of FIDS) { const o = out[f]; o.grano -= upkeepOf(f); if (f !== 'umbral') o.oro += (roadGold(f) + tradeGold(f)) * pi[f]; }
  return out;
}
function stepEconomy(dt) {
  stepDecrees();
  if (state.god && state.god.fast && !NET && typeof godCan === 'function' && godCan()) godFast();
  const INC = incomeAll();
  for (const f of FIDS) {
    const fs = state.factions[f]; if (!fs.alive) continue;
    const inc = INC[f], cap = resCap(f);
    for (const k of RES) { fs.res[k] += inc[k] * dt / 6; if (fs.res[k] > cap) fs.res[k] = Math.max(cap, fs.res[k] - (fs.res[k] - cap) * 0.5 * dt); }
    if (fs.res.grano < 0) {
      fs.res.grano = 0;
      for (const a of state.armies) if (a.f === f) for (const k of UT) a.u[k] *= 1 - 0.03 * dt;
      if (isHuman(f) && (!fs.hungerLog || state.time - fs.hungerLog > 12)) { fs.hungerLog = state.time; addLog(_t('Hambre en el reino: sin grano, tus tropas desertan poco a poco.'), 'bad', f); }
    }
  }
  for (const p of state.provs) {
    if (p.pop == null) p.pop = popInit(p);
    p.pop = Math.min(Math.max(p.pop, popCap(p)) , p.pop + popGrowth(p) / (isSlow(p) ? ASE.slowX : 1) * dt);
    if (p.roadAt && p.roadAt <= state.time) { p.roadAt = 0; if (isHuman(p.owner)) addLog(`${_t("Caminos terminados en ")}${p.name}${_t(": ya está unida a tu red.")}`, 'good', p.owner); }
    const q = p.queue[0]; if (!q || p.owner === 'neutral') continue;
    if (RACE(p.owner) === 'triton' && (isShip(q.t) || sinAstillero(p, q.k))) { cancelQueue(p, 0); continue; }
    if (p.roadAt > state.time) continue; // primero los caminos
    q.left -= dt * popSpeed(p) * (decOn(p.owner, q.kind === 'unit' ? 'fiesta' : 'jornales') ? 1.25 : 1);
    if (q.left <= 0) {
      if (q.kind === 'unit') {
        const lim = armySize(p.owner);
        let a = state.armies.find(x => x.at === p.id && x.f === p.owner && !x.path.length && count(x.u) + q.n <= lim && (x.gar == null || garUsed(p) + q.n <= garLim(p)));
        if (!a && armyRoom(p.owner)) a = newArmy(p.owner, p.id, zero());
        if (!a) { q.left = 0; if (!q.wait) { q.wait = true; if (isHuman(p.owner)) addLog(`${_t("Reclutas esperando en ")}${p.name}${_t(": llegaste al límite de ")}${armyCap(p.owner)}${state.armies.some(x => x.at === p.id && x.f === p.owner && !x.path.length && x.gar == null) ? _t(" ejércitos y los de la provincia están completos. Saca un ejército de allí o funda otra ciudad.") : _t(" ejércitos y allí no hay ninguno que los reciba. Lleva un ejército a esa provincia, une dos ejércitos o funda otra ciudad.")}`, 'bad', p.owner); } continue; }
        p.queue.shift();
        a.u[q.t] += q.n;
        if (isHuman(p.owner)) addLog(`${q.n} ${U[q.t].n.toLowerCase()} ${isShip(q.t) ? _t('botados') : _t('listos')}${_t(" en ")}${p.name}.`, 'good', p.owner);
      } else {
        p.queue.shift();
        if (q.rep) { p.b[q.k] = Math.max(p.b[q.k] || 0, q.rep); if (p.dmg) { delete p.dmg[q.k]; if (!Object.keys(p.dmg).length) delete p.dmg; } }
        else if (q.k === 'ciudad') { p.city = true; p.pop = Math.max(p.pop, CITY_POP); p.b.muro = Math.max(1, p.b.muro); } else if (BLD[q.k].max === 1) p.b[q.k] = 1; else p.b[q.k] = (p.b[q.k] || 0) + 1;
        if (BLD[q.k] && BLD[q.k].capSuper && isHuman(p.owner)) addLog(`¡${BLD[q.k].n}${_t(" terminado en ")}${p.name}!`, 'good', p.owner);
        else if (BLD[q.k] && BLD[q.k].wonder) { addLog(`¡${F[p.owner].name}${_t(" termina una maravilla en ")}${p.name}: ${BLD[q.k].n}!`, 'me', { [p.owner]: 'good' }); sagaEvent('wonder', p.owner, null, `${BLD[q.k].n}${_t(" en ")}${p.name}`); }
        else if (q.rep && isHuman(p.owner)) addLog(`${_t("Reparado en ")}${p.name}: ${BLD[q.k].n.toLowerCase()}${BLD[q.k].max > 1 ? _t(' nivel ') + p.b[q.k] : ''}.`, 'good', p.owner);
        else if (isHuman(p.owner)) addLog(q.k === 'ciudad' ? `${p.name}${_t(" ya es una ciudad.")}` : `${_t("Obra terminada en ")}${p.name}: ${BLD[q.k].n.toLowerCase()}${BLD[q.k].max > 1 ? _t(' nivel ') + p.b[q.k] : ''}.`, 'good', p.owner);
      }
      state.dirty = true;
    }
  }
}
function umbralSpawn() {
  if (state.camp && state.camp.tale) return; // en las campañas cortas las columnas las pone la historia
  if (!state.factions.umbral.alive) return;
  if (umbAsleep()) return umbBands();
  if (day() < 2 || tutHold()) return;
  const mine = owned('umbral'); if (!mine.length) return;
  const cap = mine.find(p => p.id === (state.umb ? state.umb.cap : UMBRAL_CAP)) || mine[Math.floor(Math.random() * mine.length)];
  const d = day(); const u = { lan: Math.min(6, 2 + Math.floor(d / 4)), arq: Math.min(4, 1 + Math.floor(d / 6)), cab: Math.min(2, Math.floor(d / 10)) };
  let a = state.armies.find(x => x.at === cap.id && x.f === 'umbral' && !x.path.length && count(x.u) < armySize('umbral')) || (armyRoom('umbral') ? newArmy('umbral', cap.id, zero()) : null);
  if (!a || troopsOf('umbral') >= troopCap('umbral')) return;
  for (const k in u) a.u[k] += u[k] * 0.75 * (has('umbral', 'u_ceni') ? 1.5 : 1) * difAI('umbral').umb * (umbFury() ? UMB_FURY_X : 1);
  if (Math.floor(state.time / 8) % 9 === 0) addLog(`${_t("Presagio: la ceniza oscurece el cielo ")}${state.umb ? _t('sobre ') + cap.name : _t('del este')}${_t(". Umbral reúne más grauls.")}`, 'bad', { umbral: 'me' });
}
// ---------- Umbral despierta de a poco (Emiliano 2026-12-20) ----------
// Si la IA maneja a Umbral, empieza sin tierras: desde el día 2 surgen partidas de grauls en aldeas libres al azar, vagan y saquean
// (no conquistan). Al terminar el día 9 funda su fortaleza en una provincia libre al azar, con 3 provincias alrededor y un ejército
// grande, y durante unos días sus refuerzos llegan dobles para que gane tierra rápido; después juega igual que siempre.
// state.umb = { wake: hora del despertar, woke, at: hora en que despertó, cap: id de su capital, next: próxima partida }
const UMB_WAKE = 9, UMB_FURY = 6, UMB_FURY_X = 2, UMB_BANDS = 5;
const umbAsleep = () => !!(state && state.umb && !state.umb.woke);
const umbFury = () => !!(state && state.umb && state.umb.woke && state.time < state.umb.at + UMB_FURY * 24);
function umbBands() {
  const U = state.umb;
  if (state.time >= U.wake) return umbWake();
  for (const a of state.armies) if (a.f === 'umbral') umbRoam(a);
  if (tutHold() || state.time < U.next || armiesOf('umbral') >= UMB_BANDS) return;
  U.next = state.time + 14 + Math.random() * 8;
  // una aldea libre cualquiera, lejos de las capitales de los reinos
  const nearCap = p => GEO.adj[p.id].some(n => n < NL && P(n).capital && P(n).owner !== 'neutral');
  const cand = state.provs.filter(p => p.owner === 'neutral' && !p.capital && !nearCap(p) && !state.armies.some(a => a.at === p.id && a.f === 'umbral'));
  if (!cand.length) return;
  const p = cand[Math.floor(Math.random() * cand.length)], d = day(), k = difAI('umbral').umb;
  const a = newArmy('umbral', p.id, { lan: Math.round((2 + d * 0.5) * k), arq: Math.round((1 + d * 0.3) * k), cab: d >= 5 ? 1 : 0 }); a.since = state.time;
  addLog(state.opt.fog ? _t('Presagio: una partida de grauls surge de la tierra en algún lugar de Valdmora.') : `${_t("Presagio: una partida de grauls surge de la tierra en ")}${p.name}.`, 'bad', { umbral: 'me' });
}
// las partidas no se quedan: tras pelear o saquear siguen a una provincia vecina (nunca a la capital de un reino)
function umbRoam(a, now) {
  if (a.at === null && a.atWall != null && a.atWall === a.to && !canAssault(P(a.to), [a])) { turnBack(a); return; } // sin máquinas no hay nada que hacer ante esa muralla
  if (a.at === null || a.path.length || a.at >= NL) return;
  const fight = state.armies.some(b => b.at === a.at && b !== a && b.f !== 'umbral' && count(b.u) > 0.5) || (P(a.at).siege && P(a.at).siege.f === 'umbral');
  if (!now && fight && state.time - (a.since ?? 0) < 36) return;
  if (!now && !fight && state.time - (a.since ?? 0) < 6) return;
  const ns = GEO.adj[a.at].filter(n => n < NL && n !== a.prev && !(P(n).capital && P(n).owner !== 'neutral') && (P(n).umbRaid || 0) <= state.time);
  for (let t = 0; t < 3 && ns.length; t++) {
    const n = ns.splice(Math.floor(Math.random() * ns.length), 1)[0];
    if (orderMove(a, n)) { a.prev = a.at; a.since = state.time; return; }
  }
}
function umbRaid(p) {
  p.siege = null; p.umbRaid = state.time + 48; p.pop = Math.max(1, (p.pop ?? popInit(p)) * 0.85); state.dirty = true;
  const old = p.owner;
  if (old !== 'neutral' && state.factions[old]) {
    const R = state.factions[old].res; for (const k of RES) R[k] = Math.round(R[k] * 0.92);
    if (p.b.prod > 0 && Math.random() < 0.4) p.b.prod--;
    addLog(`${_t("Una partida de grauls saquea ")}${p.name}${_t(": quema campos y se lleva provisiones.")}`, 'bad', { [old]: 'bad' });
  }
  for (const a of state.armies) if (a.f === 'umbral' && a.at === p.id) umbRoam(a, true);
}
function umbWake() {
  const U = state.umb; U.woke = true; U.at = state.time;
  const free = p => p.owner === 'neutral' && !p.capital && !p.ruin && p.trait !== 'bandidos';
  // al azar en todo el mapa, pero sin pegarse a ningún reino: ni ella ni sus vecinas tocan tierra ocupada
  const room = p => GEO.adj[p.id].filter(n => n < NL && free(P(n))).length;
  const alone = p => !GEO.adj[p.id].some(n => n < NL && P(n).owner !== 'neutral');
  // su rincón de siempre (el este) queda fuera: si no, despertaría siempre ahí, en la única tierra vacía
  const home = p => SEEDS[p.id][4] === 'umbral' || GEO.adj[p.id].some(n => n < NL && SEEDS[n][4] === 'umbral');
  let cand = state.provs.filter(p => free(p) && alone(p) && room(p) >= 3 && !home(p));
  if (cand.length < 3) cand = state.provs.filter(p => free(p) && alone(p) && room(p) >= 2);
  if (cand.length < 3) cand = state.provs.filter(p => free(p) && room(p) >= 1);
  if (!cand.length) cand = state.provs.filter(p => p.owner === 'neutral' && !p.capital);
  if (!cand.length) { addLog(_t('Umbral no encuentra tierra libre donde despertar. La ceniza se apaga.'), 'good'); return; }
  const cap = cand[Math.floor(Math.random() * cand.length)], mine = [cap.id];
  const ns = GEO.adj[cap.id].filter(n => n < NL && free(P(n))).sort(() => Math.random() - 0.5);
  while (mine.length < 4 && ns.length) mine.push(ns.pop());
  state.armies = state.armies.filter(a => !(a.f === 'neutral' && mine.includes(a.at)));
  const was = cap.name, k = difAI('umbral').umb;
  mine.forEach((id, i) => {
    const p = P(id); p.owner = 'umbral'; p.siege = null; p.queue = []; p.wallDmg = 0; p.breach = false; delete p.conq; delete p.umbRaid;
    if (i === 0) { p.capital = true; p.city = false; Object.assign(p.b, { prod: 1, muro: 2, cuartel: 1, establo: 1 }); p.name = CAP_NAMES.umbral; p.rn = 1; }
    p.pop = popInit(p); p.gar = garMax(p);
    const u = i === 0 ? { lan: 16, arq: 10, cab: 6 } : { lan: 6, arq: 3, cab: 2 };
    for (let j = 0; j < (i === 0 ? 2 : 1); j++) newArmy('umbral', id, { lan: Math.round(u.lan * k), arq: Math.round(u.arq * k), cab: Math.round(u.cab * k) });
  });
  for (const a of state.armies) if (a.f === 'umbral') { delete a.prev; delete a.since; }
  U.cap = cap.id; U.was = was; ROADV++; state.dirty = true;
  addLog(`${_t("¡Umbral despierta! La Fortaleza de Umbral se alza en ")}${was}${_t(" y la ceniza empieza a cubrir la tierra.")}`, 'bad', { umbral: 'good' });
}

// ---------- Batallas grandes y la saga del reino (Emiliano 2026-12-06) ----------
// cada batalla acumula bajas; si fue grande queda marcada en el mapa con nombre y entra en la crónica
// cuentas de cada reino para la pantalla final (Emiliano 2026-12-22): provincias tomadas y perdidas, batallas, bajas propias y del enemigo
function tally(f, k, n) {
  if (!f || f === 'neutral' || !n) return;
  const S = tallies(), t = S.f[f] || (S.f[f] = {}); t[k] = (t[k] || 0) + n;
}
function tallies() {
  if (!state.cnt) { state.cnt = { t0: state.time, f: {} }; // partidas empezadas antes de esta versión: al menos sus batallas recordadas
    for (const b of state.battles || []) if (b.lose.length) { tally(b.win, 'bw', 1); for (const f of b.lose) tally(f, 'bl', 1); } }
  return state.cnt;
}
// las batallas más épicas de un reino: las más sangrientas, y pesan más si fue por una capital, si cayó un general o si se ganó en inferioridad
function epicBattles(f, n = 3) {
  const sc = b => { const p = P(b.p); return b.dead * (1 + (p.capital ? 0.5 : p.city ? 0.2 : 0) + (Object.keys(b.fell || {}).length ? 0.3 : 0) + (b.under ? 0.4 : 0)); };
  const mine = (state.battles || []).filter(b => b.story && b.lose.length && (b.win === f || b.lose.includes(f))).sort((a, b) => sc(b) - sc(a));
  return mine.concat(((state.cnt || {}).sm || {})[f] || []).slice(0, n).sort((a, b) => a.t - b.t);
}
const BIG_BATTLE = 12; // bajas totales para que una batalla quede en la historia
function battleTick(key, p, fa, fb, dead, size, x, y, road, armies) {
  const B = state.btl || (state.btl = {}); let b = B[key];
  if (!b) b = B[key] = { p: p.id, t0: state.time, f: {}, dead: 0, max: 0, x, y, road, gens: {} };
  b.t1 = state.time; b.dead += dead; b.max = Math.max(b.max, size); b.x = x; b.y = y;
  for (const f of new Set(armies.map(a => a.f))) if (b.f[f]) b.f[f].n = 0;
  for (const a of armies) { const g = b.f[a.f] || (b.f[a.f] = { n: 0, start: 0 }); const c = count(a.u); g.n += c; // suma todos los ejércitos del bando, también los refuerzos
    const ar = g.ar || (g.ar = {}); if (!(a.id in ar)) { ar[a.id] = 1; g.start += c; }
    if (!g.u) { g.u = Object.keys(a.u).filter(k => a.u[k] >= 0.5).sort((x, y) => a.u[y] - a.u[x])[0]; } if (a.gen && a.f !== 'neutral') { b.gens[a.f] = a.gen; (b.aid || (b.aid = {}))[a.id] = a.f; } }
}
function closeBattles(all) { // all: al terminar la partida se cierra también la que está en curso
  tallies(); const B = state.btl; if (!B) return;
  for (const k in B) {
    const b = B[k]; if (!all && state.time - b.t1 < 1.5) continue;
    delete B[k]; (state.btlDead || (state.btlDead = [])).push(Math.round(b.dead));
    const p = P(b.p), fs = Object.keys(b.f);
    // ganador: quien conserva más de su fuerza inicial
    const left = f => b.f[f].n / Math.max(1, b.f[f].start);
    const win = fs.slice().sort((x, y) => left(y) - left(x))[0], H = humanList(), lose = fs.filter(f => f !== win).sort((x, y) => H.includes(y) - H.includes(x) || b.f[y].start - b.f[x].start); // la crónica habla primero del jugador
    if (lose.length && b.dead >= 1) { tally(win, 'bw', 1); for (const f of lose) if (win === 'neutral' || f === 'neutral' || hostile(f, win)) tally(f, 'bl', 1); }
    const fell = battleFell(b); const big = b.dead >= BIG_BATTLE; if (!big) smallFell(b, fell);
    if (!big && !(b.dead >= 5 && lose.length && fs.some(f => H.includes(f)))) continue;
    const nm = battleName(p, b.road);
    const rec = { id: big ? (state.btlN = (state.btlN || 0) + 1) : 0, name: nm, p: p.id, x: b.x, y: b.y, t: b.t0, dead: Math.round(b.dead), win, lose, gens: b.gens, fell, size: Math.round(b.max) };
    if (lose.length && b.f[win].start < 0.8 * Math.max(...lose.map(f => b.f[f].start))) rec.under = 1; // ganó con menos hombres
    try { rec.story = battleStory(b, rec, p); } catch (e) { rec.story = ''; }
    if (!big) { const sm = tallies().sm || (tallies().sm = {}); for (const f of fs) if (H.includes(f)) sm[f] = (sm[f] || []).concat(rec).sort((x, y) => y.dead - x.dead).slice(0, 3); continue; } // combates medianos del jugador: solo para el final de la partida
    (state.battles || (state.battles = [])).push(rec); if (state.battles.length > 80) { const i = state.battles.findIndex(b => !H.some(h => b.win === h || b.lose.includes(h))); state.battles.splice(Math.max(0, i), 1); } // primero se olvidan las ajenas
    addLog(`${nm}: ${fname(win)}${_t(" vence a ")}${lose.map(fname).join(_t(' y '))}${_t(". Caen ")}${rec.dead}${_t(" hombres.")}`, 'me', fs);
    if (lose.length) for (const h of humanList()) if (fs.includes(h)) sagaBattle(h, rec); // batalla de un solo bando: sin capítulo (antes tiraba error)
  }
}
// generales que murieron en la batalla: su ejército desapareció mientras peleaba (saga con arco, 2026-12-09)
function battleFell(b) {
  const out = {}, D = state.deadA || [];
  for (const id in b.aid || {}) { const d = D.find(x => x.id === +id && x.t >= b.t0 - 1); if (d && d.f !== 'neutral') out[d.f] = d.gen; }
  return out;
}
function smallFell(b, fell) {
  for (const f of humanList()) { const g = fell[f], c = chars(f), r = g && c.gens[g]; if (!r || !r.w || r.fell) continue;
    r.fell = state.time; const foe = Object.keys(b.f).find(x => x !== f) || 'neutral', A = arcOf(f, foe); if (A) A.fallen.push(genS(g)); grudge(f, foe, `${_t("la muerte de ")}${g}`);
    saga(f, `${sagaWhen(f)}, ${genS(g)}${r.epi ? ` «${r.epi}»` : ''}${_t(" cayó en una escaramuza cerca de ")}${P(b.p).name}${_t(". Ni las canciones ni sus ")}${r.w} ${r.w === 1 ? _t('victoria') : _t('victorias')}${_t(" lo salvaron.")}`.replace(_t(' lo salvaron'), isW(g) ? _t(' la salvaron') : _t(' lo salvaron')), 'loss'); }
}
// mini historia de cada batalla recordada, armada con lo que pasó de verdad (Emiliano 2026-12-06)
function battleStory(b, rec, p) {
  const win = rec.win, lose = rec.lose[0], W = b.f[win] || {}, Lz = b.f[lose] || {};
  const nm = f => f === 'neutral' ? _t('los señores libres') : fname(f), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const who = f => b.gens[f] ? `${genT(b.gens[f])} ${b.gens[f]}` : nm(f);
  const h = Math.floor(b.t0 % 24);
  const when = h < 5 ? pick([_t('En plena noche'), _t('Antes del alba'), _t('Bajo las estrellas')]) : h < 8 ? pick([_t('Al alba'), _t('Con la primera luz'), _t('Entre la niebla de la madrugada')]) : h < 12 ? pick([_t('Por la mañana'), _t('Con el sol todavía bajo'), _t('Con el rocío aún en el pasto')]) : h < 15 ? pick([_t('A mediodía'), _t('Con el sol en lo alto')]) : h < 19 ? pick([_t('Por la tarde'), _t('Con el sol cayendo')]) : pick([_t('Al anochecer'), _t('Con las últimas luces'), _t('Ya de noche')]);
  const sky = pick(['', '', _t(' y bajo una lluvia fría'), _t(' y con viento del norte'), _t(' y entre la niebla'), _t(' y bajo un cielo plomizo')]);
  const ter = { llanura: _t('en campo abierto'), bosque: _t('entre los árboles'), montana: _t('en los pasos de montaña'), colina: _t('sobre las lomas'), costa: _t('junto al mar'), ceniza: _t('sobre la tierra de ceniza'), arrecife: _t('entre los corales') }[p.terrain] || '';
  const place = b.road ? `${_t("en el camino de ")}${p.name}` : `${ter}${_t(", en ")}${p.name}`;
  const atk = p.owner === lose ? win : p.owner === win ? lose : (W.start >= (Lz.start || 0) ? win : lose), def = atk === win ? lose : win;
  const nA = Math.round((b.f[atk] || {}).start || 0), nD = Math.round((b.f[def] || {}).start || 0);
  const s1 = `${when}${_t(" del día ")}${Math.floor(b.t0 / 24) + 1}${sky}, ${who(atk)} ${pick(who(atk) === _t('los señores libres') ? [_t('cayeron sobre'), _t('marcharon contra'), _t('salieron al encuentro de')] : [_t('cayó sobre'), _t('marchó contra'), _t('salió al encuentro de')])} ${who(def) === nm(def) ? nm(def) : `${nm(def)}${_t(", que mandaba ")}${who(def)},`} ${place}${_t(". Eran ")}${nA}${_t(" contra ")}${nD}.`;
  const UV = { lan: f => `${_t("los lanceros de ")}${nm(f)} ${pick([_t('cerraron filas y aguantaron la carga'), _t('clavaron las picas en el barro y no cedieron')])}`, arq: f => `${_t("los arqueros de ")}${nm(f)} ${pick([_t('oscurecieron el cielo con sus flechas'), _t('tiraron hasta vaciar las aljabas')])}`,
    cab: f => `${_t("la caballería de ")}${nm(f)} ${pick([_t('cargó por el flanco'), _t('rompió la línea en una sola carga')])}`, cat: f => `${_t("las catapultas de ")}${nm(f)} ${pick([_t('abrieron huecos en las filas'), _t('llovieron piedras sobre el enemigo')])}` };
  const uw = UV[W.u], ul = UV[Lz.u];
  const s2 = uw ? `${cap(uw(win))}${ul && Lz.u !== W.u ? `${_t(", aunque ")}${ul(lose)}${_t(" al principio")}` : ''}.` : ul ? `${cap(ul(lose))}${_t(", pero no alcanzó para frenarlos.")}` : '';
  const dur = b.t1 - b.t0, s3 = dur < 3 ? _t('Todo se decidió en pocas horas.') : dur < 12 ? `${_t("La lucha duró ")}${Math.round(dur)}${_t(" horas.")}` : dur < 30 ? _t('Se combatió un día entero.') : `${_t("Se combatió durante ")}${Math.round(dur / 24)}${_t(" días.")}`;
  const lw = W.n / Math.max(1, W.start), ll = (Lz.n || 0) / Math.max(1, Lz.start || 1);
  const s4 = lw > 0.7 ? `${_t("Fue una victoria aplastante de ")}${nm(win)}.` : lw < 0.35 ? `${cap(nm(win))} ${win === 'neutral' ? _t('ganaron') : _t('ganó')}${_t(", pero a un precio terrible: ")}${Math.round(W.n) <= 1 ? _t('le quedó un solo hombre') : `${_t("le quedaron ")}${Math.round(W.n)}${_t(" hombres")}`}.` : `${cap(nm(win))} ${win === 'neutral' ? _t('se quedaron') : _t('se quedó')}${_t(" con el campo.")}`;
  const ot = rec.lose.slice(1), s6 = ot.length ? `${_t("También perdieron allí: ")}${ot.map(nm).join(_t(' y '))}.` : '';
  const s5 = ll < 0.05 ? `${_t("De ")}${nm(lose)}${_t(" no quedó nadie para contarlo.")}` : `${_t("Los restos de ")}${nm(lose)} ${pick([_t('huyeron en desorden'), _t('se retiraron como pudieron'), _t('escaparon dejando atrás sus estandartes')])}.`;
  return [s1, s2, s3, s4, s5, s6, `${_t("Cayeron ")}${rec.dead}${_t(" hombres.")}`].filter(Boolean).join(' ').replace(/\b([Dd])e os /g, '$1os ');
}
function battleName(p, road) {
  const used = (state.battles || []).filter(b => b.p === p.id).length;
  const base = road ? `${_t("el camino de ")}${p.name}` : p.name, fix = s => s.replace(/ de el camino/, ' del camino').replace(/ de o caminho/, ' do caminho');
  if (used === 0) return fix(`${_t("Batalla de ")}${base}`);
  return fix(`${[_t('Segunda'), _t('Tercera'), _t('Cuarta'), _t('Quinta'), _t('Sexta')][used - 1] || _t('Otra')}${_t(" batalla de ")}${base}`);
}
// nombres inventados según el pueblo de cada reino
const NAMES = {
  marcas: { m: ['Aldren', 'Berric', 'Cedran', 'Doran', 'Edmar', 'Galen', 'Harold', 'Iver', 'Lothar', 'Merek', 'Osric', 'Roderic', 'Tomas', 'Ulric', 'Wendel'], w: ['Adela', 'Brienna', 'Celia', 'Elena', 'Isolde', 'Maren', 'Rowena', 'Sabela'], s: [_t('el Firme'), _t('de la Llanura'), _t('Mano de Hierro'), _t('el Joven'), _t('el Justo'), _t('Escudo Gris'), _t('el Viejo')] },
  thalyr: { m: ['Aelar', 'Caelith', 'Erevan', 'Faelan', 'Ilthar', 'Lorien', 'Saelor', 'Thalion', 'Vaeril'], w: ['Aerith', 'Elanor', 'Ilyra', 'Lirael', 'Naeris', 'Sylwen', 'Thessia'], s: [_t('Hoja de Niebla'), _t('del Sauce'), _t('Arco Silente'), _t('la Antigua'), _t('Voz del Bosque'), _t('Luz Tenue')] },
  durn: { m: ['Bardin', 'Durgan', 'Grimnar', 'Harrek', 'Korvin', 'Thrain', 'Ulfgar', 'Varrak'], w: ['Brunna', 'Dagna', 'Hilda', 'Kara', 'Sigrun'], s: [_t('Barba de Piedra'), _t('Martillo Hondo'), _t('el Forjador'), _t('Puño de Roca'), _t('Yunque Viejo')] },
  myrr: { m: ['Corvo', 'Dario', 'Ezio', 'Lucan', 'Marco', 'Renzo', 'Silvio', 'Teodor'], w: ['Alba', 'Livia', 'Marina', 'Nerea', 'Serena', 'Valeria'], s: [_t('Ojo de Sal'), _t('el Corsario'), _t('de las Mareas'), _t('Vela Negra'), _t('el Mercader')] },
  troll: { m: ['Grum', 'Brokk', 'Ugg', 'Morrag', 'Thokk', 'Skarr', 'Hrolg', 'Drub'], w: ['Murga', 'Brakka', 'Ulda', 'Grisha', 'Torva'], s: [_t('Musgo Viejo'), _t('Garrote'), _t('de la Ciénaga'), _t('Piel de Piedra'), _t('el Que No Cae')] },
  gnomo: { m: ['Fizzwick', 'Tobbin', 'Nim', 'Pelloc', 'Gimble', 'Wendle', 'Bix', 'Orrin'], w: ['Tilly', 'Nessa', 'Pipa', 'Brindle', 'Mirri'], s: [_t('Engranaje'), _t('del Cobre'), _t('Llave Fina'), _t('el Inventor'), _t('Vapor Alto')] },
  hada: { m: ['Aerin', 'Lysan', 'Oberin', 'Pell', 'Sorrel', 'Thistle'], w: ['Brisa', 'Titania', 'Lirien', 'Mab', 'Nimue', 'Rocío', 'Selene'], s: [_t('del Rocío'), _t('Ala de Lirio'), _t('Luz de Luna'), _t('la Brumosa'), _t('Polen de Oro')] },
  centauro: { m: ['Kethar', 'Arvash', 'Doran', 'Hesk', 'Toruk', 'Varik', 'Zhan'], w: ['Ayla', 'Senna', 'Tamsa', 'Iska', 'Neva'], s: [_t('Casco de Trueno'), _t('de la Estepa'), _t('Crin Roja'), _t('Arco Largo'), _t('el Veloz')] },
  triton: { m: ['Nerath', 'Coral', 'Thalass', 'Oceanos', 'Pelagio', 'Mareo'], w: ['Nerea', 'Ondina', 'Perla', 'Salacia', 'Thetis'], s: [_t('de las Profundidades'), _t('Escama Azul'), _t('Voz del Abismo'), _t('Marea Viva'), _t('Tridente')] },
  gigante: { m: ['Hrimgar', 'Ymir', 'Thrym', 'Bergel', 'Skadi', 'Jotun', 'Hrung'], w: ['Skadi', 'Gerd', 'Hela', 'Jarnsa', 'Rima'], s: [_t('Barba de Escarcha'), _t('el Inmenso'), _t('Rompehielos'), _t('del Glaciar'), _t('Puño de Nieve')] },
  umbral: { m: ['Gharrak', 'Morgul', 'Skarn', 'Vrask', 'Zhul', 'Draven', 'Krull', 'Ozrak', 'Thrask'], w: ['Ashka', 'Vreth', 'Nyx', 'Sorrha', 'Zekka'], s: [_t('el Ceniciento'), _t('Sin Rostro'), _t('de la Brasa'), _t('Ojo de Ascua'), _t('el Hambriento'), _t('Garra Negra')] },
};
const pick = l => l[Math.floor(Math.random() * l.length)];
const FEM_S = Object.fromEntries(Object.entries({ 'el Hambriento': _t('la Hambrienta'), 'el Firme': _t('la Firme'), 'el Joven': _t('la Joven'), 'el Justo': _t('la Justa'), 'el Viejo': _t('la Vieja'), 'el Forjador': _t('la Forjadora'), 'el Corsario': _t('la Corsaria'), 'el Mercader': _t('la Mercader'), 'el Ceniciento': _t('la Cenicienta'), 'el Inventor': _t('la Inventora'), 'el Veloz': _t('la Veloz'), 'el Inmenso': _t('la Inmensa') }).map(([m, w]) => [_t(m), _t(w)]));
function personName(f, woman) { const N = NAMES[RACE(f)] || NAMES.marcas; let sn = pick(N.s); if (woman) sn = FEM_S[sn] || sn; const n = pick(woman ? N.w : N.m) + ' ' + sn; if (woman) (state.fem || (state.fem = {}))[n] = 1; return n; }
const genT = n => state.fem && state.fem[n] ? _t('la generala') : _t('el general');
const RULER_T = { marcas: [_t('rey'), _t('reina')], thalyr: [_t('señor'), _t('señora')], durn: [_t('gran jefe'), _t('gran jefa')], myrr: [_t('dux'), _t('dogaresa')], umbral: [_t('caudillo'), _t('caudilla')], troll: [_t('jefe de clanes'), _t('jefa de clanes')], gnomo: [_t('gran maestre'), _t('gran maestra')], hada: [_t('rey hada'), _t('reina hada')], centauro: [_t('gran kan'), _t('gran kana')], triton: [_t('rey de las mareas'), _t('reina de las mareas')], gigante: [_t('jarl'), _t('jarla')] };
function chars(f) {
  const C = state.chars || (state.chars = {}); let c = C[f];
  if (!c) { const w = Math.random() < 0.35; c = C[f] = { ruler: { name: personName(f, w), w, since: 0, n: 1 }, dead: [] }; }
  if (!c.heir) c.heir = newHeir(f);
  if (!c.gens) { c.gens = {}; c.riv = {}; c.grudge = {}; c.lost = {}; c.arcs = {}; c.ch = 0; }
  return c;
}
const rulerT = f => { const c = chars(f), T = RULER_T[RACE(f)] || RULER_T.marcas; return T[c.ruler.w ? 1 : 0]; };
const rulerS = f => `${chars(f).ruler.w ? _t('la') : _t('el')} ${rulerT(f)} ${chars(f).ruler.name}`;

// cada ejército de un reino tiene un general con nombre
function genOf(a) { if (!a.gen && a.f !== 'neutral') a.gen = freshName(a.f, Math.random() < 0.2); return a.gen; }
const dayS = t => `${_t("día ")}${Math.floor(t / 24) + 1}`;

// ---------- La saga con arco narrativo (Emiliano 2026-12-09): personajes que vuelven, causas y consecuencias ----------
// cada reino humano tiene un elenco: monarca, heredero, generales con historial, rivales enemigos, agravios pendientes
// y una guerra abierta es un arco (capítulo) que empieza con una causa y termina con un epílogo que cuenta lo que dejó.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const SEAS = [[_t('primavera'), 1], [_t('verano'), 0], [_t('otoño'), 0], [_t('invierno'), 0]]; // [nombre, femenino]
const seasOf = t => SEAS[Math.floor(t / 24 / 30) % 4];
const shortF = f => F[f].name.replace(/^(Casa |Clanes de |Clan |Liga de |Hermandad de |Hueste de |Thalyr de )/, '');
const first = n => (n || '').split(' ')[0];
const isW = n => !!(state.fem && state.fem[n]);
const genS = n => `${genT(n)} ${n}`;
const fRuler = f => { if (f === 'neutral') return _t('los señores libres'); const R = chars(f).ruler; return `${R.w ? _t('la') : _t('el')} ${rulerT(f)}${_t(" de ")}${F[f].name}, ${R.name}`; };
const rulerN = f => `${chars(f).ruler.w ? _t('la') : _t('el')} ${rulerT(f)} ${first(chars(f).ruler.name)}`; // corto, para no repetir el nombre entero
const foeS = f => f === 'neutral' ? _t('los señores libres') : fname(f);
// nombres que no se repiten dentro de la misma historia
function freshName(f, w) {
  const C = state.chars || {}, used = new Set();
  for (const k in C) { const c = C[k]; if (c.ruler) used.add(c.ruler.name); if (c.heir) used.add(c.heir.name); (c.dead || []).forEach(x => used.add(x.name)); for (const g in c.gens || {}) used.add(g); }
  for (const a of state.armies) if (a.gen) used.add(a.gen);
  let n = personName(f, w); for (let i = 0; i < 12 && used.has(n); i++) n = personName(f, w); return n;
}
function newHeir(f) {
  const w = Math.random() < 0.45, name = freshName(f, w);
  return { name, w, rel: w ? pick([_t('hija'), _t('hija mayor'), _t('sobrina'), _t('hermana menor')]) : pick([_t('hijo'), _t('hijo mayor'), _t('sobrino'), _t('hermano menor')]) };
}
const heirS = f => { const h = chars(f).heir; return `${_t("su ")}${h.rel} ${h.name}`; };
// el texto abre enlazado con lo anterior, no con una fecha seca
function sagaWhen(f) {
  const L = state.saga && state.saga[f], t = state.time, last = L && L.length ? L[L.length - 1].t : null, [sn, fm] = seasOf(t);
  if (last == null) return fm ? `${_t("En la ")}${sn}${_t(" del ")}${dayS(t)}` : `${_t("En el ")}${sn}${_t(" del ")}${dayS(t)}`;
  const d = t - last;
  if (d < 8) return pick([_t('Ese mismo día'), _t('Apenas unas horas después'), _t('Sin tiempo para respirar')]);
  if (d < 36) return pick([_t('Al día siguiente'), _t('Con el nuevo sol'), _t('Al otro día')]);
  if (seasOf(last)[0] !== sn) return fm ? pick([`${_t("Al llegar la ")}${sn}`, `${_t("Aquella ")}${sn}`]) : pick([`${_t("Al llegar el ")}${sn}`, `${_t("Aquel ")}${sn}`]);
  if (d < 24 * 7) return pick([_t('Pocos días después'), _t('Esa misma semana'), _t('Días más tarde')]);
  return pick([_t('Semanas más tarde'), _t('Tiempo después'), _t('Pasadas unas semanas')]);
}
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
function saga(f, text, kind = '') { text = text.replace(/(^|\s)de el /g, '$1del ').replace(/(^|\s)a el /g, '$1al ').replace(/,,/g, ','); const S = state.saga || (state.saga = {}); const l = S[f] || (S[f] = []); l.push({ t: state.time, text, kind }); if (l.length > 240) l.shift(); }
function chapter(f, title) { const c = chars(f); c.ch = (c.ch || 0) + 1; saga(f, `${_t("Capítulo ")}${ROMAN[c.ch - 1] || c.ch} · ${title}`, 'chap'); }
function grudge(f, foe, why) { if (foe === 'neutral' || !foe) return; const g = chars(f).grudge; (g[foe] || (g[foe] = [])).push({ why, t: state.time }); if (g[foe].length > 6) g[foe].shift(); }
const lastGrudge = (f, foe) => { const g = chars(f).grudge[foe]; return g && g.length ? g[g.length - 1] : null; };
function arcOf(f, foe) { const A = chars(f).arcs; return A[foe] || null; }
function arcStart(f, foe, cause, title) {
  const c = chars(f); if (c.arcs[foe]) return c.arcs[foe];
  chapter(f, title); return (c.arcs[foe] = { t0: state.time, cause, w: 0, l: 0, streak: 0, taken: [], lost: [], fallen: [], heroes: {}, foeFell: [] });
}
function genRec(f, n) { const G = chars(f).gens; return G[n] || (G[n] = { w: 0, l: 0, at: [], t0: state.time }); }
const EPI = { m: [_t('el Martillo de {F}'), _t('el Azote de {F}'), _t('el León de {P}'), _t('el Vencedor de {P}'), _t('Rompefilas'), _t('el Invicto')], w: [_t('el Martillo de {F}'), _t('el Azote de {F}'), _t('la Leona de {P}'), _t('la Vencedora de {P}'), _t('Rompefilas'), _t('la Invicta')] };
function arcEpilogue(f, foe, why) {
  const c = chars(f), A = c.arcs[foe]; if (!A) return; delete c.arcs[foe];
  const dur = Math.max(1, Math.round((state.time - A.t0) / 24)), hero = Object.keys(A.heroes).sort((x, y) => A.heroes[y] - A.heroes[x])[0];
  const list = l => l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')}${_t(" y ")}${l[l.length - 1]}`;
  let s = `${why}${_t(" Así terminó la guerra contra ")}${foeS(foe)}${_t(", que había empezado ")}${A.cause}${_t(". Duró ")}${dur} ${dur === 1 ? _t('día') : _t('días')}`;
  s += A.w + A.l ? ` y se ${A.w + A.l === 1 ? _t('libró una batalla grande') : `${_t("libraron ")}${A.w + A.l}${_t(" batallas grandes")}`}: ${A.w} ${A.w === 1 ? _t('victoria') : _t('victorias')}${_t(" y ")}${A.l} ${A.l === 1 ? _t('derrota') : _t('derrotas')}.` : _t(', sin una sola batalla digna de los bardos.');
  if (A.taken.length) s += `${_t(" El reino ganó ")}${list(A.taken)}.`;
  if (A.lost.length) s += ` ${A.taken.length ? _t('Pero perdió') : _t('Perdió')} ${list(A.lost)}.`;
  if (hero && A.heroes[hero] >= 2) s += `${_t(" El gran nombre de la guerra fue ")}${genS(hero)}.`;
  if (A.fallen.length) s += ` ${cap1(list(A.fallen))} ${A.fallen.length === 1 ? _t('no volvió') : _t('no volvieron')}.`;
  const net = A.taken.length - A.lost.length + (A.w - A.l) * 0.5;
  if (net >= 2 && !c.ruler.apodo) { c.ruler.apodo = c.ruler.w ? pick([_t('la Conquistadora'), _t('la Victoriosa'), _t('la Grande')]) : pick([_t('el Conquistador'), _t('el Victorioso'), _t('el Grande')]); s += `${_t(" Desde entonces el pueblo llama a ")}${c.ruler.name} «${c.ruler.apodo}».`; }
  else if (net <= -2 && !c.ruler.apodo) { c.ruler.apodo = c.ruler.w ? pick([_t('la Desdichada'), _t('la Breve'), _t('la Vencida')]) : pick([_t('el Desdichado'), _t('el Breve'), _t('el Vencido')]); s += `${_t(" A sus espaldas, el pueblo empezó a llamar a ")}${c.ruler.name} «${c.ruler.apodo}».`; }
  if (A.lost.length) s += `${_t(" Muchos juraron que algún día recuperarían ")}${A.lost[0]}.`;
  else if (A.retaken) s += ` ${A.retaken}${_t(" volvía a ser nuestra.")}`;
  saga(f, s, 'arc');
}
// el prólogo: presenta al monarca, al heredero, al primer general y al vecino que será el rival
function sagaPrologue(f) {
  const c = chars(f); chapter(f, `${_t("El reinado de ")}${first(c.ruler.name)}`);
  const g = (state.armies.find(a => a.f === f && a.gen) || {}).gen; if (g) genRec(f, g);
  const nb = FIDS.filter(o => o !== f && o !== 'neutral' && state.factions[o] && state.factions[o].alive && borders(f, o)).sort((x, y) => strength(y) - strength(x))[0]
    || FIDS.filter(o => o !== f && o !== 'neutral' && state.factions[o] && state.factions[o].alive).sort((x, y) => strength(y) - strength(x))[0];
  if (nb) c.rival = nb;
  saga(f, `${_t("Así empieza la crónica de ")}${F[f].name}${_t(". En el trono se sienta ")}${rulerS(f)}, ${pick([_t('que heredó un reino pequeño y una corona demasiado pesada'), _t('que juró ante los suyos devolver a la casa su antigua gloria'), _t('de quien se dice que no duerme más de cuatro horas')])}${_t("; a su lado crece ")}${heirS(f)}, ${pick([_t('que un día deberá ceñir la corona'), _t('a quien el pueblo ya mira con cariño'), _t('de carácter tan terco como el de sus mayores')])}.${g ? `${_t(" Las huestes del reino las manda ")}${genS(g)}, ${pick([_t('un veterano de cien escaramuzas'), _t('joven y ambicioso'), _t('leal hasta los huesos'), _t('más temido por los suyos que por el enemigo')])}.` : ''}${nb ? `${_t(" Y en la frontera, ")}${fRuler(nb)}, ${pick([_t('mira nuestras tierras con codicia'), _t('cuenta sus lanzas y espera'), _t('ya ha olvidado los viejos tratados')])}.` : ''} ${pick([_t('Nadie sabe aún cuánto durará la paz.'), _t('Los ancianos dicen que se acerca una era de hierro.'), _t('La ceniza vuelve a caer en el este.')])}`, 'start');
}
function sagaBattle(f, b) {
  const c = chars(f), won = b.win === f, foe = won ? b.lose[0] : b.win, g = b.gens[f], fg = b.gens[foe], fell = b.fell || {};
  const A = arcOf(f, foe), bn = lc1(b.name), foeN = foeS(foe), W = sagaWhen(f);
  const gr = g ? genRec(f, g) : null, rv = fg ? (c.riv[fg] || (c.riv[fg] = { f: foe, w: 0, l: 0, killed: [] })) : null;
  const out = [];
  if (won) {
    const revenge = rv && rv.w > 0 && !rv.l, again = rv && rv.l > 0, lo = _pr(fg && isW(fg));
    out.push(revenge ? `${W}, ${g ? genS(g) : _t('nuestras huestes')}${_t(" volvió a encontrarse con ")}${fg}, ${pick([_t('el mismo que nos había humillado en'), _t('que nos había vencido en'), _t('a quien el reino no perdonaba desde')])} ${rv.at || _t('otros tiempos')}${_t(", y esta vez ")}${lo} ${pick([_t('deshizo'), _t('puso en fuga'), _t('venció')])}${_t(" en la ")}${bn}.`
      : again ? `${W}, ${g ? genS(g) : _t('nuestras huestes')}${_t(" volvió a vencer a ")}${fg}${_t(", esta vez en la ")}${bn}. ${pick([_t('Ya no ') + lo + _t(' temía nadie.'), _t('Su estrella se apagaba.'), _t('Los soldados se burlaban de su nombre.')])}`
      : `${W}, ${g ? genS(g) : _t('nuestras huestes')} ${pick([_t('aplastó'), _t('quebró'), _t('puso en fuga a')])} ${pick([_t('las líneas'), _t('la vanguardia'), _t('el ejército')])}${_t(" de ")}${foeN}${fg ? `${_t(", que mandaba ")}${fg},` : ''}${_t(" en la ")}${bn}.`);
    if (gr) { gr.w++; gr.at.push(b.name); if (A) A.heroes[g] = (A.heroes[g] || 0) + 1;
      if (gr.w === 1 && gr.l === 0) out.push(`${_t("Era su primera gran victoria.")}`);
      else if (gr.w === 3 && !gr.epi) { gr.epi = pick(EPI[isW(g) ? 'w' : 'm']).replace('{F}', foe === 'neutral' ? _t('los Libres') : shortF(foe)).replace('{P}', P(b.p).name); out.push(`${_t("Tres victorias en su haber: desde ese día los soldados llaman a ")}${first(g)} «${gr.epi}».`); }
      else if (gr.w > 3) out.push(`${pick([_t('Una más para'), _t('Otra victoria para'), _t('Y la leyenda crecía:')])} ${first(g)} «${gr.epi}» ${pick([_t('no conocía la derrota'), _t('ya tenía canciones propias'), _t('ya era más famoso que el propio trono')])}.`.replace(_t('no conocía la derrota'), gr.l ? _t('ya tenía canciones propias') : _t('no conocía la derrota'))); }
    if (rv) rv.l++;
    if (fg && fell[foe] === fg) { rv.fell = 1; out.push(`${fg} ${pick([_t('cayó en el campo'), _t('murió atravesado por una lanza'), _t('no salió vivo de la batalla')])}.${rv.killed.length ? `${_t(" Así quedó vengada la muerte de ")}${rv.killed.join(_t(' y '))}.` : ''}`); if (rv.killed.length && c.grudge[foe]) c.grudge[foe] = c.grudge[foe].filter(x => !rv.killed.some(k => x.why === `${_t("la muerte de ")}${k}`)); if (A) A.foeFell.push(fg); }
    out.push(`${b.dead}${_t(" hombres quedaron en el campo.")}`);
    if (A) { A.w++; A.streak = A.streak > 0 ? A.streak + 1 : 1; if (A.streak === 3) out.push(`${_t("Tres victorias seguidas: en ")}${F[f].name}${_t(" ya se hablaba de una guerra ganada.")}`); }
    if (gr && g && fell[f] === g) { c.gens[g].fell = state.time; if (A) A.fallen.push(genS(g)); out.push(`${_t("Pero ")}${genS(g)}${_t(" murió en la victoria; ")}${pick([_t('el reino lo lloró como a un hijo'), _t('su estandarte volvió envuelto en luto'), _t('nadie celebró esa noche')])}.`.replace(_t('lo lloró como a un hijo'), isW(g) ? _t('la lloró como a una hija') : _t('lo lloró como a un hijo'))); }
  } else {
    const again = rv && rv.w > 0;
    if (rv) { rv.w++; rv.at = rv.at || `${_t("la ")}${bn}`; }
    out.push(again ? `${W}${_t(", otra vez ")}${fg}${_t(". Al frente de ")}${foeN}, ${pick([_t('deshizo'), _t('arrasó'), _t('venció')])} a ${g ? `${_t("las tropas de ")}${g}` : _t('nuestras tropas')}${_t(" en la ")}${bn}; ${rv.w >= 3 ? `${_t("era ya la ")}${['', '', '', _t('tercera'), _t('cuarta'), _t('quinta')][rv.w] || _t('enésima')}${_t(" vez, y su nombre se pronunciaba en voz baja en nuestras aldeas")}` : _t('el reino empezaba a temer ese nombre')}.`
      : `${W}, ${pick([_t('la desgracia'), _t('el desastre'), _t('la sombra')])}${_t(" cayó sobre nosotros en la ")}${bn}. ${fg ? `${fg}${_t(", al frente de ")}${foeN},` : cap1(foeN)} ${pick([_t('deshizo'), _t('arrasó'), _t('venció')])} a ${g ? `${_t("las tropas de ")}${g}` : _t('nuestras tropas')}.`);
    if (gr) gr.l++;
    if (g && fell[f] === g) { gr.fell = state.time; if (rv) rv.killed.push(g); if (A) A.fallen.push(genS(g)); grudge(f, foe, `${_t("la muerte de ")}${g}`);
      out.push(`${cap1(genS(g))} ${pick([_t('cayó defendiendo el estandarte'), _t('murió con la espada en la mano'), _t('no volvió')])}${gr.w ? `${_t(", después de ")}${gr.w} ${gr.w === 1 ? _t('victoria') : _t('victorias')}${gr.epi ? `${_t(" y un nombre, «")}${gr.epi}${_t("», que nadie olvidaría")}` : ''}` : ''}. ${cap1(rulerN(f))}${_t(" juró ")}${pick([_t('que su muerte no quedaría sin respuesta'), `${_t("que ")}${fg || foeN}${_t(" pagaría por ello")}`, _t('vengarlo')])}.`.replace('vengarlo', isW(g) ? 'vengarla' : 'vengarlo')); }
    out.push(`${b.dead}${_t(" almas no volvieron a casa.")}`);
    if (A) { A.l++; A.streak = A.streak < 0 ? A.streak - 1 : -1; if (A.streak === -2) out.push(`${_t("En la corte ya se murmuraba contra ")}${rulerN(f)}.`); if (A.streak === -4) out.push(`${_t("Hubo quien habló en voz alta de pedir la paz.")}`); }
  }
  saga(f, out.join(' '), won ? 'win' : 'loss');
}
// eventos que la saga narra solos: el prólogo, las campañas menores, las sucesiones, y lo que hacen el rival y los vecinos
const careAbout = (f, o) => o !== f && o !== 'neutral' && (chars(f).rival === o || !!chars(f).arcs[o] || (state.rel && rel(f, o).st === 'alianza'));
function foreignTick() {
  for (const o of FIDS) {
    if (o === 'neutral' || isHuman(o) || !state.factions[o] || !state.factions[o].alive) continue;
    const c = chars(o); if (state.time - c.ruler.since < 24 * 40 || Math.random() >= 1 / (24 * 130)) continue;
    const old = c.ruler, h = c.heir; c.dead.push(old); c.ruler = { name: h.name, w: h.w, since: state.time, n: old.n + 1 }; c.heir = newHeir(o);
    for (const f of humanList()) if (careAbout(f, o)) {
      const T = RULER_T[RACE(o)] || RULER_T.marcas, A = chars(f).arcs[o];
      saga(f, `${sagaWhen(f)}${_t(" llegó la noticia: en ")}${F[o].name}${_t(" había muerto ")}${old.w ? _t('la') : _t('el')} ${T[old.w ? 1 : 0]} ${old.name}${_t(". Le sucedía ")}${h.name}, ${h.rel} ${old.w ? _t('de la difunta') : _t('del difunto')}, ${A ? pick([_t('que juró terminar la guerra que había heredado'), _t('de quien se decía que odiaba a nuestro reino más que su predecesor'), _t('que en su primer discurso ya habló de paz')]) : chars(f).rival === o ? pick([_t('tan ambicios') + _sx(h.w) + _t(' como su linaje'), _t('joven y con mucho que demostrar')]) : pick([_t('fiel a la alianza, según juraban sus embajadores'), _t('a quien nadie en nuestra corte conocía')])}.`, 'reign');
    }
  }
}
function sagaTick() {
  foreignTick();
  for (const f of humanList()) {
    const c = chars(f);
    if (!state.saga || !state.saga[f] || !state.saga[f].length) sagaPrologue(f);
    // las conquistas de aldeas se cuentan juntas, cada cinco días
    if (c.minor && state.time - (c.minorT || 0) >= 120) { const l = c.minorN; saga(f, l.length === 1 ? `${sagaWhen(f)}${_t(", nuestras banderas llegaron a ")}${l[0]}.` : pick([`${sagaWhen(f)}${_t(", la campaña siguió tierra adentro: ")}${l.slice(0, -1).join(', ')}${_t(" y ")}${l[l.length - 1]}${_t(" juraron lealtad a ")}${rulerN(f)}.`, `${sagaWhen(f)}${_t(", las columnas del reino avanzaron sin encontrar resistencia digna: cayeron ")}${l.slice(0, -1).join(', ')}${_t(" y ")}${l[l.length - 1]}.`, `${sagaWhen(f)}, ${l.length}${_t(" aldeas más cambiaron de bandera: ")}${l.slice(0, -1).join(', ')}${_t(" y ")}${l[l.length - 1]}.`]), 'win'); c.minor = 0; c.minorN = []; c.minorT = state.time; }
    if (!c.minor && !c.minorT) c.minorT = state.time;
    // días tranquilos: un interludio con el elenco, para que la historia no se quede muda
    const L = state.saga[f], lt = L.length ? L[L.length - 1].t : 0;
    if (state.time - lt > 24 * 18 && Math.random() < 1 / 24) {
      const gs = state.armies.filter(a => a.f === f && a.gen).map(a => a.gen), g = gs.length ? pick(gs) : null, gr = g && c.gens[g], rv = c.rival && state.factions[c.rival] && state.factions[c.rival].alive ? c.rival : null, R = rulerN(f), cap = owned(f).find(p => p.capital) || owned(f)[0];
      const war = Object.keys(c.arcs).filter(o => state.factions[o] && state.factions[o].alive);
      const opts = war.length ? [] : [`${_t("Fueron días tranquilos en ")}${F[f].name}. ${cap1(R)}${_t(" recorrió las aldeas del reino")}${cap ? `${_t(" y volvió a ")}${cap.name}${_t(" con la cosecha asegurada")}` : ''}.`,
        `${_t("La paz trajo graneros llenos y mercados ruidosos")}${cap ? `${_t(" en ")}${cap.name}` : ''}. ${cap1(R)} ${pick([_t('mandó reparar las murallas viejas'), _t('celebró un torneo que duró una semana'), _t('recibió embajadas de reinos lejanos')])}.`,
        `${_t("En el consejo de ")}${R}${_t(" se discutía ")}${pick([_t('hacia dónde crecer'), _t('si la paz era una oportunidad o una trampa'), _t('cómo llenar las arcas vacías')])}${_t(", y ")}${pick([_t('nadie se ponía de acuerdo'), _t('la voz de ') + c.heir.name + _t(' empezaba a pesar'), _t('las discusiones duraban hasta el alba')])}.`,
        `${_t("Mientras el reino descansaba, ")}${c.heir.name}, ${c.heir.rel}${_t(" de ")}${R}, ${pick([_t('aprendía el oficio de las armas'), _t('pasaba más tiempo en las tabernas que en el consejo'), _t('estudiaba los viejos mapas de la frontera'), _t('empezaba a tener partidarios propios en la corte')])}.`];
      if (war.length) { const o = pick(war), A = c.arcs[o], d = Math.round((state.time - A.t0) / 24);
        opts.push(`${_t("La guerra contra ")}${foeS(o)}${_t(" ya llevaba ")}${d}${_t(" días")}${A.w + A.l ? '' : _t(' sin una batalla de verdad')}. ${cap1(R)} ${pick([_t('pasaba las noches en vela sobre los mapas'), _t('mandó fundir las campanas para hacer espadas'), _t('no recibía a nadie que hablara de paz')])}.`,
          `${_t("En las aldeas faltaban brazos para la cosecha: los hombres estaban en el frente contra ")}${foeS(o)}. ${pick([_t('Las mujeres levantaron solas el trigo.'), _t('El pan empezó a escasear.'), _t('Nadie se quejaba en voz alta.')])}`);
        if (g) opts.push(`${cap1(genS(g))}${gr && gr.epi ? ` «${gr.epi}»` : ''}${_t(" escribió a ")}${R}: «${pick([_t('Dadme hombres y os daré tierras'), _t('El enemigo espera, nosotros también'), _t('Esta guerra se gana con paciencia')])}».`); }
      else if (g) opts.push(`${_t("En aquella calma, ")}${genS(g)}${gr && gr.epi ? ` «${gr.epi}»` : ''} ${pick([_t('entrenaba a sus hombres de sol a sol'), _t('pedía más hombres y más hierro'), _t('repetía que la paz no duraría'), _t('visitaba a las viudas de sus soldados')])}.`);
      if (rv && !war.length) opts.push(`${_t("Pero no todo era calma: llegaban rumores de que ")}${fRuler(rv)}, ${pick([_t('reunía tropas en la frontera'), _t('había comprado espadas en Puerto Salén'), _t('hablaba mal de nuestro reino en cada banquete')])}.`);
      const prev = L.filter(e => e.kind === 'calm').slice(-3).map(e => e.text.slice(0, 24)), fresh = opts.filter(o => !prev.includes(o.slice(0, 24)));
      saga(f, pick(fresh.length ? fresh : opts), 'calm');
    }
    // muerte del monarca: una vez cada ~60 días de reinado, en promedio; hereda el heredero que la saga ya presentó
    if (state.time - c.ruler.since > 24 * 40 && Math.random() < 1 / (24 * 110)) {
      const old = c.ruler, h = c.heir, T = RULER_T[RACE(f)] || RULER_T.marcas, yrs = Math.round((state.time - old.since) / 24);
      const sad = Object.values(c.arcs).some(A => A.streak <= -2) || Object.values(c.lost).some(x => state.time - x.t < 24 * 10);
      c.dead.push(old); c.ruler = { name: h.name, w: h.w, since: state.time, n: old.n + 1, spouse: h.spouse }; c.heir = newHeir(f);
      const cause = sad ? pick([_t(', según dicen de pena por las derrotas'), _t(', consumido por la guerra que no supo ganar')]) : pick([`${_t(", en su lecho, rodead")}${_sx(old.w)}${_t(" de los suyos")}`, _t(' tras una larga fiebre'), _t(' de un mal que ningún sanador supo curar'), _t(' en una cacería, cuando su caballo cayó')]);
      saga(f, `${sagaWhen(f)}${_t(" murió ")}${old.w ? _t('la') : _t('el')} ${T[old.w ? 1 : 0]} ${old.name}${cause}${_t(". Había reinado ")}${yrs}${_t(" días")}${old.apodo ? `${_t(", y la historia ")}${_pr(old.w)}${_t(" recordaría como «")}${old.apodo}»` : ''}.`, 'reign');
      chapter(f, `${_t("El reinado de ")}${first(h.name)}`);
      const open = Object.keys(c.arcs).filter(o => state.factions[o] && state.factions[o].alive);
      saga(f, `${_t("La corona pasó a ")}${h.name}, ${h.rel} ${old.w ? _t('de la difunta') : _t('del difunto')}${h.spouse ? `${_t(", casad")}${_sx(h.w)}${_t(" con ")}${h.spouse.name}${_t(" de ")}${F[h.spouse.f] ? F[h.spouse.f].name : _t('tierras lejanas')}` : ''}. ${open.length ? `${_t("Heredaba también la guerra contra ")}${open.map(foeS).join(_t(' y '))}.` : pick([_t('Heredaba un reino en paz, al menos por ahora.'), _t('Las fronteras estaban quietas, pero nadie se fiaba.')])} ${pick([_t('Era joven pero decidid'), _t('Tenía la mirada fría de su linaje'), _t('El pueblo lo aclamó en las calles'), _t('Muchos en la corte desconfiaban de su juicio')])}${_t(". Como heredero se nombró a ")}${heirS(f)}.`.replace(_t('Era joven pero decidid'), h.w ? _t('Era joven pero decidida') : _t('Era joven pero decidido')).replace(_t('El pueblo lo aclamó'), h.w ? _t('El pueblo la aclamó') : _t('El pueblo lo aclamó')).replace(_t('Como heredero'), c.heir.w ? _t('Como heredera') : _t('Como heredero')), 'reign');
      addLog(`${_t("Muere ")}${old.name}${_t(". Ahora reina ")}${rulerS(f)}.`, 'me', f);
    }
  }
}
function sagaEvent(kind, a, b, p) {
  for (const f of humanList()) {
    const c = chars(f), W = () => sagaWhen(f);
    if (kind === 'war' && (a === f || b === f)) {
      const o = a === f ? b : a, betray = p === true, gg = lastGrudge(f, o), married = c.heir.spouse && c.heir.spouse.f === o;
      if (a === f) {
        const cause = gg ? `${_t("para vengar ")}${gg.why}` : betray ? `${_t("rompiendo la alianza jurada con ")}${foeS(o)}` : o === c.rival ? `${_t("porque la rivalidad con ")}${foeS(o)}${_t(" venía de lejos")}` : pick([`${_t("por la codicia de sus tierras")}`, `${_t("tras años de provocaciones en la frontera")}`, `${_t("por una disputa de linajes")}`]);
        const tl = gg ? `${_t("La venganza de ")}${first(c.ruler.name)}` : betray ? `${_t("La traición de ")}${first(c.ruler.name)}` : `${_t("La guerra contra ")}${foeS(o)}`;
        arcStart(f, o, cause, tl);
        saga(f, `${W()}, ${rulerN(f)}${_t(" declaró la guerra a ")}${fRuler(o)}, ${cause}.${married ? `${_t(" Poco importó que ")}${c.heir.name}${_t(" estuviera casad")}${_sx(c.heir.w)}${_t(" con ")}${c.heir.spouse.name}${_t(", de esa misma casa.")}` : ''} ${pick([_t('Los tambores sonaron en cada aldea.'), _t('Hubo quien vio en ello locura, y quien vio grandeza.'), _t('Las fraguas no se apagaron en semanas.')])}`, 'war');
      } else {
        const cause = betray ? `${_t("con la traición de ")}${fRuler(o)}${_t(", que rompió la alianza")}` : `${_t("cuando ")}${fRuler(o)}${_t(", nos declaró la guerra")}`;
        if (betray) grudge(f, o, `${_t("la traición de ")}${chars(o).ruler.name}`);
        arcStart(f, o, cause, betray ? `${_t("La traición de ")}${F[o].name}` : `${_t("La invasión de ")}${F[o].name}`);
        saga(f, `${W()}, ${fRuler(o)}${_t(", nos declaró la guerra")}${betray ? _t(', traicionando la alianza que había jurado') : ''}. ${cap1(rulerN(f))}${_t(" juró que no cedería ni una piedra.")}${married ? `${_t(" En palacio, ")}${c.heir.name}${_t(" no volvió a pronunciar el nombre de su esposo")}${c.heir.spouse && isW(c.heir.spouse.name) ? 'a' : ''}.` : ''}`, 'war');
      }
    }
    if (kind === 'peace' && (a === f || b === f)) { const o = a === f ? b : a; if (arcOf(f, o)) arcEpilogue(f, o, `${W()}, ${rulerN(f)}${_t(" y ")}${fRuler(o)}${_t(", firmaron la paz.")}`); else saga(f, `${W()}${_t(" se firmó la paz con ")}${fRuler(o)}. ${pick([_t('Los campos volvieron a sembrarse.'), _t('Pocos creyeron que duraría.')])}`, 'peace'); }
    if (kind === 'ally' && (a === f || b === f)) {
      const o = a === f ? b : a, oh = chars(o).heir, wed = !c.heir.spouse && Math.random() < 0.7;
      if (wed) c.heir.spouse = { name: oh.name, f: o };
      saga(f, `${W()}, ${rulerN(f)}${_t(" selló una alianza con ")}${fRuler(o)}${wed ? `${_t(". Para atarla con sangre, ")}${heirS(f)}${_t(" se casó con ")}${oh.name}, ${oh.rel}${_t(" de ")}${chars(o).ruler.name}${_t(", en una boda que duró tres días")}` : `, ${pick([_t('con un banquete que duró tres días'), _t('y se cambiaron rehenes de sangre noble'), _t('jurada sobre la piedra del Pacto')])}`}.`, 'peace');
    }
    if (kind === 'take' && a === f) {
      const lostT = c.lost[p.id], A = arcOf(f, b); if (A && !lostT) A.taken.push(p.name);
      if (lostT) { if (A) { const i = A.lost.indexOf(p.name); if (i >= 0) A.lost.splice(i, 1); A.retaken = p.name; } delete c.lost[p.id]; const gl = c.grudge[b]; if (gl) c.grudge[b] = gl.filter(x => x.why !== `${_t("la pérdida de ")}${p.name}`);
        saga(f, `${W()}${_t(" recuperamos ")}${p.name}${_t(", perdida en el ")}${dayS(lostT.t)}${_t(" a manos de ")}${foeS(lostT.by)}. ${pick([_t('Las campanas volvieron a sonar.'), `${_t("Se cumplía el juramento de ")}${lostT.ruler === c.ruler.name ? rulerS(f) : `${lostT.ruler}${_t(", que no vivió para verlo")}`}.`, _t('Las madres salieron a las calles a buscar a sus hijos entre los soldados.')])}`, 'win'); continue; }
      if (!p.city && !p.capital) { c.minor = (c.minor || 0) + 1; (c.minorN = c.minorN || []).push(p.name); continue; }
      if (p.hunT) { // cayó por hambre: el apodo queda para siempre
        c.ruler.apodo = `${c.ruler.w ? _t("la que hambreó a ") : _t("el que hambreó a ")}${p.name}`;
        saga(f, `${W()}${_t(" entramos en ")}${p.name}${_t(" sin desenvainar la espada. No quedaba nadie vivo. Desde entonces, en voz baja, llaman a ")}${rulerN(f)} «${c.ruler.apodo}».`, 'loss'); continue; }
      if (p.capital && b !== 'neutral') saga(f, `${W()}${_t(" cayó ")}${p.name}${_t(", capital de ")}${F[b].name}. ${pick([`${cap1(fRuler(b))}${_t(", huyó por una puerta trasera.")}`, _t('Su estandarte ardió en la plaza.'), _t('Nuestros soldados entraron cantando.')])} ${pick([_t('Fue el día más grande del reinado.'), `${_t("Nadie en ")}${F[f].name}${_t(" olvidaría ese día.")}`])}`, 'win');
      else saga(f, `${W()}${_t(" tomamos ")}${p.name}${b !== 'neutral' ? `${_t(" de manos de ")}${foeS(b)}` : ''}${p.city ? _t(', y la ciudad abrió sus puertas') : ''}.`, 'win');
    }
    if (kind === 'take' && a !== f && b !== f && a === c.rival && (p.city || p.capital) && state.time - (c.rivT || -999) > 24 * 6) { c.rivT = state.time; saga(f, `${W()}, ${fRuler(a)}${_t(", tomó ")}${p.name}${b !== 'neutral' ? `${_t(" de ")}${F[b].name}` : ''}. ${pick([_t('Su sombra crecía en la frontera.'), _t('En nuestra corte nadie celebró la noticia.'), _t('Cada victoria suya era una amenaza para nosotros.')])}`, 'war'); }
    if (kind === 'take' && b === f && c.minorN) { const i = c.minorN.indexOf(p.name); if (i >= 0) { c.minorN.splice(i, 1); c.minor = c.minorN.length; } }
    if (kind === 'take' && b === f && (p.city || p.capital)) {
      const A = arcOf(f, a); if (A) A.lost.push(p.name);
      c.lost[p.id] = { t: state.time, by: a, ruler: c.ruler.name }; if (c.minorN) { const i = c.minorN.indexOf(p.name); if (i >= 0) { c.minorN.splice(i, 1); c.minor = c.minorN.length; } } grudge(f, a, `${_t("la pérdida de ")}${p.name}`);
      saga(f, `${W()}${_t(" perdimos ")}${p.name}${_t(" ante ")}${foeS(a)}${p.capital ? _t(', la capital del reino') : ''}. ${pick([_t('Sus campanas callaron.'), `${cap1(rulerN(f))}${_t(" juró recuperarla.")}`, _t('El reino entero guardó luto.')])}`, 'loss');
    }
    if (kind === 'wonder' && a === f) saga(f, `${W()}${_t(" se terminó ")}${p}${_t(". Se recordaría por siempre como obra de ")}${rulerN(f)}${c.ruler.apodo ? ` «${c.ruler.apodo}»` : ''}.`, 'win');
    if (kind === 'fall' && a !== f) {
      const A = arcOf(f, a), r = chars(a).ruler;
      if (A) arcEpilogue(f, a, `${W()}${_t(" cayó la última tierra de ")}${F[a].name}${_t(", y ")}${r.w ? _t('la') : _t('el')} ${(RULER_T[RACE(a)] || RULER_T.marcas)[r.w ? 1 : 0]} ${r.name} ${pick([_t('desapareció en el exilio'), _t('murió entre las ruinas de su palacio'), _t('fue visto por última vez cruzando el mar')])}.`);
      else if (c.rival === a || borders(f, a) || (c.grudge[a] || []).length) saga(f, `${W()}${_t(" llegaron noticias: ")}${F[a].name}${_t(" había dejado de existir.")}${c.rival === a ? _t(' El viejo rival del reino ya no era más que un recuerdo.') : ''}`, 'arc');
      if (c.rival === a) c.rival = null;
    }
  }
}

// ---------- Fuerza y diplomacia ----------
const armyPow = u => (u.lan || 0) * 4 + (u.arq || 0) * 3.5 + (u.cab || 0) * 4.5 + (u.gua || 0) * 8 + (u.gal || 0) * 2 + (u.nav || 0) * 3 + (u.lev || 0) * 6 + (u.tra || 0) * 0.3 + (EXTRA_U.length ? xsum(u, T => T.pow || 4) : 0);
function strength(f) { let s = 0; for (const a of state.armies) if (a.f === f) s += armyPow(a.u); return s; }
function borders(a, b) { return state.provs.some(p => p.owner === a && GEO.adj[p.id].some(n => n < NL && P(n).owner === b)); }
// Alcance por mar (Emiliano 2026-12-21): qué provincias costeras puede invadir un reino que sabe embarcar tropas, y desde cuál de las suyas
const SEA_HOPS = 5; let SREACH = { s: null, m: new Map() };
function seaReach(f) {
  if (!has(f, 'embarque') && RACE(f) !== 'triton') return null;
  if (SREACH.s !== state) SREACH = { s: state, m: new Map() };
  const c = SREACH.m.get(f), t = Math.floor(state.time / 6); if (c && c.t === t) return c.r;
  const from = new Map(), q = [], r = new Map();
  for (const p of state.provs) if (p.owner === f && p.coast) for (const z of GEO.adj[p.id]) if (z >= NL && !from.has(z)) { from.set(z, [1, p.id]); q.push(z); }
  for (let i = 0; i < q.length; i++) { const [h, src] = from.get(q[i]);
    for (const n of GEO.adj[q[i]]) if (n < NL) { if (P(n).owner !== f && !r.has(n)) r.set(n, { h, src }); } else if (h < SEA_HOPS && !from.has(n)) { from.set(n, [h + 1, src]); q.push(n); } }
  SREACH.m.set(f, { t, r }); return r;
}
const warsOf = f => FIDS.filter(g => g !== f && g !== 'umbral' && state.factions[g].alive && rel(f, g).st === 'guerra').length;
const overseas = (a, b) => { const r = seaReach(a); if (r) for (const id of r.keys()) if (P(id).owner === b) return true; return false; };
function declareWar(a, b) {
  if (locked(a, b)) return false;
  const r = rel(a, b); const wasAlly = r.st === 'alianza', broke = pnaOn(a, b);
  delete r.pna; delete r.trade; if (broke) { r.op -= 20; for (const f of FIDS) if (f !== a && f !== b && f !== 'umbral') rel(a, f).op -= 12; }
  ROADV++; r.st = 'guerra'; r.since = state.time; r.net = 0; r.op -= wasAlly ? 60 : 40;
  for (const f of FIDS) if (f !== a && f !== b && f !== 'umbral') rel(a, f).op -= wasAlly ? 20 : 8;
  addLog(`${F[a].name}${_t(" declara la guerra a ")}${F[b].name}${wasAlly ? _t(', traicionando su alianza') : broke ? _t(', rompiendo su pacto de no agresión') : ''}.`, 'bad', [a, b]); sagaEvent('war', a, b, wasAlly);
  return true;
}
function makePeace(a, b) {
  const r = rel(a, b); ROADV++; r.st = 'paz'; r.since = state.time; r.op += 10;
  addLog(`${F[a].name}${_t(" y ")}${F[b].name}${_t(" firman la paz.")}`, 'good', [a, b]); sagaEvent('peace', a, b);
  // los ejércitos en tierra del otro vuelven a casa
  for (const x of state.armies) {
    if ((x.f === a || x.f === b) && x.at !== null && P(x.at).owner === (x.f === a ? b : a)) {
      const home = owned(x.f).map(p => p.id); const pth = home.length ? bfsHome(x.f, x.at) : null;
      if (pth) { x.path = pth; } else x.u = zero();
    }
  }
}
function bfsHome(f, start) {
  const prev = new Map([[start, -1]]), q = [start];
  while (q.length) { const id = q.shift(); if (id < NL && P(id).owner === f) { const path = []; let c = id; while (c !== start) { path.unshift(c); c = prev.get(c); } return path; } for (const n of GEO.adj[id]) if (!prev.has(n)) { prev.set(n, id); q.push(n); } }
  return null;
}
function makeAlliance(a, b) { const r = rel(a, b); ROADV++; r.st = 'alianza'; r.since = state.time; r.op += 15; addLog(`${F[a].name}${_t(" y ")}${F[b].name}${_t(" sellan una alianza.")}`, 'good', [a, b]); sagaEvent('ally', a, b); }
function umbralThreat(f) { return state.factions.umbral.alive && strength('umbral') > strength(f) * 0.9; }
function evalPeace(ai, other, extra = 0) {
  const r = rel(ai, other); const ratio = strength(other) / Math.max(1, strength(ai));
  return r.op + (ratio - 1) * 40 + (state.time - r.since) / 2 + (umbralThreat(ai) ? 20 : 0) + extra > 15;
}
function evalAlliance(ai, other) {
  const r = rel(ai, other); if (r.st !== 'paz') return false;
  return r.op + (umbralThreat(ai) ? 25 : 0) + (borders(ai, 'umbral') ? 10 : 0) + (kin(ai, other) ? 15 : 0) > 40;
}
function playerPropose(f, kind, from = state.player, x) {
  if (!canProp(from, f, kind, x)) return false;
  const k = from + f + kind + (x || '') + Math.floor(state.time / 6); if (state.asked[k]) { addLog(`${F[f].name}${_t(" ya escuchó tu propuesta. Espera unas horas.")}`, 'me', from); return null; } state.asked[k] = 1;
  if (isHuman(f)) { // entre jugadores: la propuesta espera respuesta
    state.proposals = state.proposals.filter(p => !(p.from === from && p.to === f));
    const pr = { from, to: f, kind, t: state.time }; if (x) pr.x = x; state.proposals.push(pr);
    addLog(`${F[from].name}${propTxt(pr)}${_t(". Respóndele en la pestaña Reinos.")}`, 'me', f);
    addLog(`${_t("Enviaste tu propuesta a ")}${F[f].name}.`, 'me', from); return null;
  }
  if (evalProp(f, from, kind, x)) { doProp(from, f, kind, x); return true; }
  if (kind === 'tributo') { rel(from, f).op -= 10; rel(from, f).trT = state.time; }
  addLog(`${F[f].name}${PROP_NO[kind]}`, 'bad', from); return false;
}
// ganas de paz entre dos IA según cómo va la guerra (simulaciones 2026-12-22: terminaban a los 5 días aunque uno estuviera ganando)
// mientras haya conquistas casi no se firma, y menos si uno lleva 3 provincias de ventaja; si hace 5 días que nadie toma nada, la guerra se apaga
const AI_WAR = 0.65; // ganas de guerra entre reinos de la IA (0,85 hasta v238: con rebeliones y espías ya se pelean un tercio más)
function warTide(a, b, r) {
  const last = Math.max(r.since, r.tk || 0), quiet = state.time - last;
  if (quiet > 120) return 2;
  if (state.time - r.since > 24 * 30) return 1; // nadie pelea más de un mes sin pensar en la paz
  return Math.abs(r.net || 0) >= 3 ? 0.05 : 0.15;
}
function diplomacyTick() {
  for (const k in state.rel) { const r = state.rel[k]; if (k.includes('umbral')) continue; if (r.st !== 'guerra') { const [x, y] = k.split('|'); r.op += ((r.st === 'alianza' ? 45 : kin(x, y) ? 40 : 22) - r.op) * 0.06; } }
  const freeLeft = owned('neutral').length;
  state.proposals = state.proposals.filter(p => state.time - p.t < 12);
  const ais = FIDS.filter(f => !isHuman(f) && f !== 'umbral' && state.factions[f].alive);
  const top = prestigeTop();
  for (const a of ais) {
    for (const b of FIDS) {
      if (b === a || b === 'umbral' || !state.factions[b].alive) continue;
      const pl = isHuman(b) ? b : null;
      const r = rel(a, b), dur = state.time - r.since, PA0 = persOf(a);
      if (pl && !tutHold()) aiProposes(a, pl, r);
      else if (a < b && !pl && Math.random() < 0.02 && evalTrade(a, b) && evalTrade(b, a)) makeTrade(a, b);
      if (r.st === 'guerra' && (b === pl || a < b) && dur >= (PA0.peace >= 0.4 ? 60 : PA0.peace < 0.1 ? 120 : 84) * (b === pl ? 1 : 1.5) + (navalWar(a, b) ? 72 : 0)) {
        if (b === pl) { if (strength(a) < strength(pl) * (PA0.peace >= 0.4 ? 1 : 0.85) && state.time - (r.propT || -99) > 48 && Math.random() < Math.min(0.9, 0.35 * PA0.peace / 0.15) && (r.propT = state.time) && !state.proposals.some(p => p.from === a && p.to === b)) { state.proposals.push({ from: a, to: b, kind: 'paz', t: state.time }); addLog(`${F[a].name}${_t(" te ofrece la paz. Respóndele en la pestaña Reinos.")}`, 'me', b); } }
        else if (Math.random() < (PA0.peace + persOf(b).peace) / 4 * warTide(a, b, r)) makePeace(a, b);
      } else if (r.st === 'paz' && !pnaOn(a, b) && day() >= (b === pl ? 6 : 4) + persOf(a).calma && dur >= 120 + 48 * persOf(a).calma && (borders(a, b) || (!warsOf(a) && overseas(a, b)))) {
        const PA = persOf(a), late = freeLeft < 12, busyB = FIDS.some(g => g !== a && g !== b && g !== 'umbral' && state.factions[g].alive && rel(b, g).st === 'guerra');
        let thr = PA.warTh * (late ? 0.8 : 1), pr = 0.035 * PA.agr * (late ? 3 : 1) * (kin(a, b) ? 0.3 : 1) * (b === pl ? difOf().pl : AI_WAR) * (borders(a, b) ? 1 : 0.12); // por mar se lo piensan mucho más, y nunca con otra guerra abierta
        if (PA.vulture && busyB) { thr *= 0.75; pr *= 3; }
        if ((PA.valc || crownVal(a, VALCORONA)) && P(VALCORONA).owner === b) { thr *= 0.85; pr *= 2; }
        if (objFoe(a, b)) { thr *= 0.85; pr *= 2.5; } // persigue su objetivo secreto
        if (b === top) { thr *= 0.85; pr *= 2; } // al final de la estación de guerra, todos contra el de más prestigio
        const allyAtWar = FIDS.some(g => g !== a && g !== b && state.factions[g].alive && rel(a, g).st === 'alianza' && rel(g, b).st === 'guerra');
        if (PA.joins) pr *= allyAtWar ? 6 : 0.2;
        if (PA.crusade) pr *= 0.4;
        const strong = strength(a) > strength(b) * (PA.joins && allyAtWar ? 0.8 : thr), distracted = borders(a, 'umbral') && strength('umbral') > strength(a) * (PA.crusade ? 0.9 : 1.3);
        if (strong && !distracted && r.op < (PA.joins && allyAtWar ? 70 : 35) && Math.random() < pr) declareWar(a, b);
        else if (b !== pl && a < b && r.op > 30 && Math.max(PA.ally, persOf(b).ally) >= 1.5 && (evalAlliance(a, b) || (PA.crusade && persOf(b).crusade)) && Math.random() < 0.012 * (PA.ally + persOf(b).ally)) makeAlliance(a, b);
        else if (b === pl && evalAlliance(a, pl) && state.time - (r.propT || -99) > 72 && Math.random() < 0.12 * Math.min(PA.ally, 1.5) && (r.propT = state.time) && !state.proposals.some(p => p.from === a && p.to === b)) { state.proposals.push({ from: a, to: b, kind: 'alianza', t: state.time }); addLog(`${F[a].name}${_t(" te ofrece una alianza. Respóndele en la pestaña Reinos.")}`, 'me', b); }
      }
    }
  }
}
function answerProposal(i, yes, who = state.player) {
  const pr = state.proposals[i]; if (!pr || (pr.to || state.player) !== who) return;
  state.proposals.splice(i, 1);
  if (yes) { if (canProp(pr.from, who, pr.kind, pr.x)) doProp(pr.from, who, pr.kind, pr.x); }
  else { rel(who, pr.from).op -= pr.kind === 'tributo' ? 15 : 5; if (pr.kind === 'tributo') rel(who, pr.from).trT = state.time; addLog(`${_t("Rechazas la propuesta de ")}${F[pr.from].name}.`, 'me', who); if (isHuman(pr.from)) addLog(`${F[who].name}${_t(" rechaza tu propuesta.")}`, 'bad', pr.from); }
}

// ---------- Descontento (Emiliano 2026-12-24) ----------
// Una ciudad quitada a otro reino queda descontenta: p.unr = { v: 0 a 100, of: su reino anterior }. Con soldados suficientes dentro se
// calma; sin ellos sube hasta que se rebela y vuelve con su reino (o queda libre). Mientras tanto produce menos. Al llegar a 0 se borra.
const UNR = { start: 40, cap: 15, sack: 20, calm: 0.5, rise: 0.6, ai: 0.5, half: 200, menMax: 10 };
const unrNeed = p => Math.min(UNR.menMax, Math.ceil(2 + (p.pop || 0) / 3)); // soldados que hacen falta para tenerla en calma
const unrMen = p => state.armies.reduce((n, a) => n + (a.f === p.owner && a.at === p.id && !a.path.length ? landN(a.u) : 0), 0);
const unrCalm = p => unrMen(p) >= unrNeed(p) - 0.01;
const unrRate = p => (unrCalm(p) ? -UNR.calm : UNR.rise * (isHuman(p.owner) ? 1 : UNR.ai)) / paceOf().t;
const unrLeft = p => { const r = unrRate(p); return r > 0 ? (100 - p.unr.v) / r : p.unr.v / -r; }; // horas hasta la rebelión o hasta la calma
const isHomeOf = (f, p) => !!(state.home && state.home[f] && state.home[f].includes(p.id));
function unrTake(p, f, old, hun) {
  const of = (p.unr && p.unr.of) || old; delete p.unr;
  if (!isCity(p) || f === 'umbral' || f === 'neutral' || of === 'neutral' || of === 'umbral' || of === f || isHomeOf(f, p)) return;
  p.unr = { v: hun ? 20 : UNR.start + (p.capital ? UNR.cap : 0), of };
  if (isHuman(f)) addLog(`${p.name}${_t(" está descontenta: deja dentro al menos ")}${unrNeed(p)}${_t(" soldados o se rebelará.")}`, 'bad', f);
}
function unrAdd(p, n) { if (p.unr) p.unr.v = Math.max(0, Math.min(99, p.unr.v + n)); }
function stepUnrest(h) {
  for (const p of state.provs) {
    const u = p.unr; if (!u) continue;
    if (p.owner === 'neutral' || p.owner === 'umbral' || !isCity(p)) { delete p.unr; continue; }
    if (p.conq || p.siege) continue; // mientras se decide qué hacer con ella o la asedian, nadie se levanta
    const v0 = u.v; u.v += unrRate(p) * h;
    if (u.v <= 0) { delete p.unr; if (isHuman(p.owner)) addLog(`${p.name}${_t(" se calmó: ya acepta a tu reino.")}`, 'good', p.owner); continue; }
    if (isHuman(p.owner)) for (const w of [50, 80]) if (v0 < w && u.v >= w) addLog(`${_t("Crece el descontento en ")}${p.name} (${w} %)${_t(": lleva soldados antes de que se rebele.")}`, 'bad', p.owner);
    if (u.v >= 100) revolt(p);
  }
}
function revolt(p) {
  const old = p.owner, of = p.unr.of, back = state.factions[of] && state.factions[of].alive && hostile(of, old), to = back ? of : 'neutral';
  delete p.unr; delete p.conq; delete p.food; delete p.slow; p.gar = 0; p.hg = null; p.queue = []; p.siege = null; p.roadAt = 0; p.wallDmg = 0; p.breach = false;
  p.owner = to; ROADV++; state.dirty = true;
  if (old !== to) { tally(old, 'lost', 1); if (back) tally(of, 'take', 1); }
  const n = Math.max(3, Math.round((p.pop || 0) / 3)); if (!back || armyRoom(of)) newArmy(to, p.id, { lan: n, arq: Math.round(n / 2) });
  addLog(`${_t("¡Rebelión! ")}${p.name}${_t(" se levanta contra ")}${F[old].name}${back ? `${_t(" y vuelve con ")}${F[of].name}` : _t(' y queda libre')}.`, 'me', { [old]: 'bad', [to]: 'good' });
}

// ---------- Espionaje (Emiliano 2026-12-24) ----------
// Cada nivel de la Casa de espías da un espía (hasta SPY_MAX). fs.spy = { m: misiones en curso, lost: [hora en que vuelve cada espía caído], see: { provincia: hasta } }
const SPY_MAX = 6, SPY_BACK = 72, SPY_SEE = 120;
const SPY = {
  espiar:   { n: _t('Espiar'), oro: 100, t: 18, d: _t('Ves la provincia y sus alrededores, y las tropas y reservas de su reino, durante 5 días'), hard: 0.1 },
  sabotear: { n: _t('Sabotear'), oro: 220, t: 24, d: _t('Daña el edificio de más nivel de la provincia. Si no hay ninguno, quema parte del grano del reino'), hard: 0 },
  rumores:  { n: _t('Sembrar rumores'), oro: 180, t: 24, d: _t('Sube 35 el descontento de una ciudad conquistada. En las demás frena las obras durante 2 días'), hard: 0 },
};
const spyOf = f => { const fs = state.factions[f]; return fs.spy || (fs.spy = { m: [], lost: [], see: {} }); };
const spyLvl = f => { let l = 0; for (const p of state.provs) if (p.owner === f && p.b.espias > l) l = p.b.espias; return l; };
const spyCap = f => { let n = 0; for (const p of state.provs) if (p.owner === f) n += p.b.espias || 0; return Math.min(SPY_MAX, n); };
const spyFree = f => { const s = state.factions[f] && state.factions[f].spy; return Math.max(0, spyCap(f) - (s ? s.m.length + s.lost.length : 0)); };
const spyCost = k => ({ oro: Math.round(SPY[k].oro * paceOf().inc / 10) * 10 });
const spyTime = k => SPY[k].t * paceOf().t;
function spyChance(f, p, k) { return Math.max(0.15, Math.min(0.95, 0.6 + SPY[k].hard + 0.1 * (spyLvl(f) - 1) - 0.12 * spyLvl(p.owner) - (p.capital ? 0.08 : 0))); }
function spyBlock(f, p, k) {
  if (!SPY[k] || !p || p.sea || p.owner === f || p.owner === 'neutral' || !state.factions[p.owner] || !state.factions[p.owner].alive) return _t('No se puede espiar aquí');
  if (locked(f, p.owner)) return _t('Es tu compañero de equipo');
  if (k !== 'espiar' && rel(f, p.owner).st === 'alianza') return _t('Es tu aliado');
  if (!spyCap(f)) return _t('Construye una casa de espías en una ciudad');
  if (!spyFree(f)) return _t('Todos tus espías están ocupados');
  if (spyOf(f).m.some(m => m.p === p.id && m.k === k)) return _t('Ya hay un espía en camino');
  if (!afford(state.factions[f].res, spyCost(k))) return _t('Falta oro');
  return null;
}
function spySend(f, p, k) {
  if (spyBlock(f, p, k)) return false;
  pay(state.factions[f].res, spyCost(k)); spyOf(f).m.push({ k, p: p.id, g: p.owner, t: state.time, end: state.time + spyTime(k) }); return true;
}
const spySees = (f, id) => { const s = state.factions[f] && state.factions[f].spy; return !!(s && s.see[id] > state.time); };
const spyKnows = (f, g) => { const s = state.factions[f] && state.factions[f].spy; return !!(s && s.rep && s.rep[g] > state.time); }; // informe del reino vigente
function stepSpies() {
  for (const f of FIDS) {
    const fs = state.factions[f], s = fs && fs.spy; if (!s) continue;
    s.lost = s.lost.filter(t => t > state.time); for (const id in s.see) if (s.see[id] <= state.time) delete s.see[id];
    const done = s.m.filter(m => m.end <= state.time); if (!done.length) continue;
    s.m = s.m.filter(m => m.end > state.time);
    if (fs.alive) for (const m of done) spyDone(f, m);
  }
}
function spyDone(f, m) {
  const p = P(m.p), g = p.owner, nm = SPY[m.k].n;
  if (g !== m.g || g === f || !state.factions[g] || !state.factions[g].alive) { if (isHuman(f)) addLog(`${_t("Tu espía vuelve de ")}${p.name}${_t(": la provincia cambió de manos.")}`, '', f); return; }
  if (Math.random() > spyChance(f, p, m.k)) {
    spyOf(f).lost.push(state.time + SPY_BACK * paceOf().t); const r = rel(f, g); if (g !== 'umbral' && f !== 'umbral') r.op -= r.st === 'guerra' ? 2 : 10; // en guerra ya se lo esperan
    if (isHuman(f)) addLog(`${_t("Atraparon a tu espía en ")}${p.name}. ${F[g].name}${_t(" sabe que fuiste tú.")}`, 'bad', f);
    if (isHuman(g)) addLog(`${_t("Atrapaste en ")}${p.name}${_t(" a un espía de ")}${F[f].name} (${nm.toLowerCase()}).`, 'good', g);
    return;
  }
  if (m.k === 'espiar') { const s = spyOf(f), t = state.time + SPY_SEE; s.see[p.id] = t; (s.rep || (s.rep = {}))[g] = t; if (isHuman(f)) addLog(`${_t("Tu espía entró en ")}${p.name}${_t(": tienes un informe de ")}${F[g].name}${_t(" en la pestaña Reinos.")}`, 'good', f); return; }
  if (m.k === 'sabotear') {
    const ks = Object.keys(p.b).filter(k => BLD[k] && !BLD[k].wonder && !BLD[k].capSuper && k !== 'muro' && k !== 'ciudad' && p.b[k] > 0).sort((a, b) => p.b[b] - p.b[a]), k = ks[0]; let t;
    if (k) { p.dmg = p.dmg || {}; p.dmg[k] = p.b[k]; p.b[k] = 0; p.queue = p.queue.filter(q => !(q.kind === 'build' && q.k === k) && (q.kind !== 'unit' || canRecruit(p, q.t))); state.dirty = true; t = `${BLD[k].n.toLowerCase()}${_t(" en ")}${p.name}`; }
    else { const R = state.factions[g].res, n = Math.round(Math.min(R.grano * 0.15, 600)); R.grano -= n; t = `${n}${_t(" de grano en ")}${p.name}`; }
    if (isHuman(f)) addLog(`${_t("Sabotaje logrado: ")}${t}.`, 'good', f);
    if (isHuman(g)) addLog(`${_t("Sabotaje: alguien destruyó ")}${t}.`, 'bad', g);
    return;
  }
  if (p.unr) unrAdd(p, 35); else p.slow = Math.max(p.slow || 0, state.time + 48);
  if (isHuman(f)) addLog(`${_t("Los rumores corren por ")}${p.name}.`, 'good', f);
  if (isHuman(g)) addLog(`${p.unr ? _t('Rumores contra tu reino: sube el descontento en ') : _t('Rumores contra tu reino: todo tarda el doble por 2 días en ')}${p.name}.`, 'bad', g);
}
// la IA manda un espía de vez en cuando, casi siempre contra quien pelea
function aiSpy(f, mine) {
  if (f === 'umbral' || tutHold() || !spyFree(f) || Math.random() > 0.02 || state.factions[f].res.oro < 500) return;
  const foes = FIDS.filter(g => g !== f && g !== 'umbral' && state.factions[g].alive && hostile(f, g)); if (!foes.length) return;
  const g = foes[Math.floor(Math.random() * foes.length)], T = owned(g), mad = T.filter(p => p.unr);
  if (mad.length && Math.random() < 0.6) { spySend(f, mad[Math.floor(Math.random() * mad.length)], 'rumores'); return; }
  const c = T.filter(p => isCity(p) && known2(f, p)), p = (c.length ? c : T)[Math.floor(Math.random() * (c.length || T.length))]; if (p) spySend(f, p, 'sabotear');
}
const known2 = (f, p) => GEO.adj[p.id].some(n => n < NL && P(n).owner === f) || borders(f, p.owner); // solo reinos con frontera

// ---------- Diplomacia (Emiliano 2026-12-24): pacto de no agresión, comercio, tributo, regalos y pedir ayuda ----------
// en rel: pna = hora en que vence el pacto · trade = 1 si hay ruta de comercio · gfT / trT = último regalo / último tributo
const DIP = { pnaH: 240, routes: 3, tribX: 0.15, tribMin: 1.6, tribH: 240, gift: 200, giftOp: 12, giftH: 48 };
const pnaOn = (a, b) => { const r = rel(a, b); return r.st === 'paz' && r.pna > state.time; };
const tradeList = f => FIDS.filter(g => g !== f && state.factions[g] && state.factions[g].alive && state.rel[relKey(f, g)] && state.rel[relKey(f, g)].trade);
const routeGold = (a, b) => 3 + Math.min(4, Math.min(cityN(a), cityN(b))); // cada 6 h, para los dos
const cityN = f => state.provs.reduce((n, p) => n + (p.owner === f && isCity(p) ? 1 : 0), 0);
const tradeGold = f => { let g = 0; for (const o of tradeList(f)) g += routeGold(f, o); return g; };
const tribAmt = f => { const R = state.factions[f].res; return { oro: Math.floor(R.oro * DIP.tribX), grano: Math.floor(R.grano * DIP.tribX) }; };
function payTrib(from, to) { const c = tribAmt(from), A = state.factions[from].res, B = state.factions[to].res; for (const k in c) { A[k] -= c[k]; B[k] += c[k]; } rel(from, to).trT = state.time; return c; }
const tribTxt = c => `${c.oro}${_t(" de oro y ")}${c.grano}${_t(" de grano")}`;
function makePna(a, b) { const r = rel(a, b); r.pna = state.time + DIP.pnaH; r.op += 8; addLog(`${F[a].name}${_t(" y ")}${F[b].name}${_t(" firman un pacto de no agresión por 10 días.")}`, 'good', [a, b]); }
function makeTrade(a, b) { const r = rel(a, b); r.trade = 1; r.op += 6; addLog(`${F[a].name}${_t(" y ")}${F[b].name}${_t(" abren una ruta de comercio.")}`, 'good', [a, b]); }
const canTrade = (a, b) => { const r = rel(a, b); return r.st !== 'guerra' && !r.trade && a !== 'umbral' && b !== 'umbral' && tradeList(a).length < DIP.routes && tradeList(b).length < DIP.routes; };
const evalTrade = (ai, o) => canTrade(ai, o) && rel(ai, o).op > (persOf(ai).key === 'mercader' ? 5 : 15);
const evalPna = (ai, o) => rel(ai, o).st === 'paz' && !pnaOn(ai, o) && rel(ai, o).op + (strength(o) / Math.max(1, strength(ai)) - 1) * 30 + (umbralThreat(ai) ? 15 : 0) > 12 + 12 * persOf(ai).agr;
const canTrib = (from, to) => rel(from, to).st === 'paz' && state.time - (rel(from, to).trT ?? -999) > DIP.tribH && !pnaOn(from, to);
const evalTrib = (ai, o) => canTrib(ai, o) && borders(ai, o) && strength(o) > strength(ai) * (DIP.tribMin + 0.3 * persOf(ai).agr);
const evalHelp = (ai, o, x) => rel(ai, o).st === 'alianza' && helpAgainst(ai, o).includes(x) && rel(ai, o).op > 35 && strength(x) < (strength(ai) + strength(o)) * 1.3;
// enemigos de «o» contra los que su aliado «ai» todavía no pelea
const helpAgainst = (ai, o) => FIDS.filter(x => x !== ai && x !== o && x !== 'umbral' && state.factions[x].alive && hostile(o, x) && !hostile(ai, x) && !locked(ai, x) && rel(ai, x).st !== 'alianza' && !pnaOn(ai, x));
// texto de cada propuesta, visto por quien la recibe (sigue al nombre del reino)
function propTxt(pr) {
  switch (pr.kind) {
    case 'paz': return _t(' te ofrece la paz');
    case 'pazt': return `${_t(" te ofrece la paz y un tributo de ")}${tribTxt(tribAmt(pr.from))}`;
    case 'alianza': return _t(' te ofrece una alianza');
    case 'pna': return _t(' te propone un pacto de no agresión por 10 días');
    case 'trade': return `${_t(" te propone comerciar: +")}${Math.round(routeGold(pr.from, pr.to || state.player) * 4 * paceOf().inc)}${_t(" de oro por día para cada uno")}`;
    case 'tributo': return `${_t(" te exige un tributo de ")}${tribTxt(tribAmt(pr.to || state.player))}`;
    case 'ayuda': return `${_t(" te pide ayuda en su guerra contra ")}${F[pr.x] ? F[pr.x].name : '?'}`;
  }
  return '';
}
const PROP_KINDS = ['paz', 'pazt', 'alianza', 'pna', 'trade', 'tributo', 'ayuda'];
// ¿se puede plantear ahora?
function canProp(from, f, kind, x) {
  if (from === f || !F[f] || !state.factions[f] || !state.factions[f].alive || from === 'umbral' || f === 'umbral' || !PROP_KINDS.includes(kind)) return false;
  const r = rel(from, f);
  if (kind === 'paz' || kind === 'pazt') return r.st === 'guerra';
  if (kind === 'alianza') return r.st === 'paz';
  if (kind === 'pna') return r.st === 'paz' && !pnaOn(from, f);
  if (kind === 'trade') return canTrade(from, f);
  if (kind === 'tributo') return canTrib(from, f);
  return kind === 'ayuda' && r.st === 'alianza' && helpAgainst(f, from).includes(x);
}
// aplica una propuesta aceptada: «from» la hizo y «to» dijo que sí
function doProp(from, to, kind, x) {
  if (kind === 'paz') makePeace(from, to);
  else if (kind === 'pazt') { const c = payTrib(from, to); makePeace(from, to); addLog(`${F[from].name}${_t(" paga a ")}${F[to].name}${_t(" un tributo de ")}${tribTxt(c)}.`, 'me', [from, to]); }
  else if (kind === 'alianza') makeAlliance(from, to);
  else if (kind === 'pna') makePna(from, to);
  else if (kind === 'trade') makeTrade(from, to);
  else if (kind === 'tributo') { const c = payTrib(to, from); rel(from, to).op -= 12; addLog(`${F[to].name}${_t(" paga a ")}${F[from].name}${_t(" un tributo de ")}${tribTxt(c)}.`, 'me', { [from]: 'good', [to]: 'bad' }); }
  else if (kind === 'ayuda') { rel(from, to).op -= 10; declareWar(to, x); }
}
const evalProp = (ai, o, kind, x) => kind === 'paz' ? evalPeace(ai, o) : kind === 'pazt' ? evalPeace(ai, o, 25) : kind === 'alianza' ? evalAlliance(ai, o) : kind === 'pna' ? evalPna(ai, o) : kind === 'trade' ? evalTrade(ai, o) : kind === 'tributo' ? evalTrib(ai, o) : evalHelp(ai, o, x);
const PROP_NO = { paz: _t(' rechaza tu propuesta de paz.'), pazt: _t(' rechaza tu propuesta de paz.'), alianza: _t(' rechaza tu alianza. Todavía no confía en ti.'), pna: _t(' no quiere atarse a un pacto contigo.'), trade: _t(' no quiere comerciar contigo.'), tributo: _t(' se niega a pagarte tributo.'), ayuda: _t(' no se sumará a tu guerra.') };
function gift(from, f) {
  const r = rel(from, f), c = { oro: DIP.gift }; if (from === f || !r || r.st === 'guerra' || from === 'umbral' || f === 'umbral' || !state.factions[f] || !state.factions[f].alive || state.time - (r.gfT ?? -999) < DIP.giftH || !afford(state.factions[from].res, c)) return false;
  pay(state.factions[from].res, c); state.factions[f].res.oro += DIP.gift; r.gfT = state.time; r.op = Math.min(100, r.op + DIP.giftOp);
  addLog(`${F[from].name}${_t(" regala ")}${DIP.gift}${_t(" de oro a ")}${F[f].name}.`, 'good', [from, f]); return true;
}
// lo que la IA le plantea a un jugador, además de paz y alianza
function aiProposes(a, pl, r) {
  if (state.time - (r.propT ?? -99) < 72 || state.proposals.some(p => p.from === a && p.to === pl)) return;
  const PA = persOf(a), say = (kind, x) => { r.propT = state.time; const pr = { from: a, to: pl, kind, t: state.time }; if (x) pr.x = x; state.proposals.push(pr); addLog(`${F[a].name}${propTxt(pr)}${_t(". Respóndele en la pestaña Reinos.")}`, 'me', pl); };
  if (r.st === 'alianza') { const x = helpAgainst(pl, a)[0]; if (x && Math.random() < 0.05) say('ayuda', x); return; }
  if (r.st !== 'paz') return;
  if (PA.agr >= 1 && canTrib(pl, a) && borders(a, pl) && strength(a) > strength(pl) * 1.5 && Math.random() < 0.03 * PA.agr) return say('tributo');
  if (evalTrade(a, pl) && Math.random() < (PA.key === 'mercader' ? 0.06 : 0.025)) return say('trade');
  if (PA.agr < 1.2 && evalPna(a, pl) && Math.random() < 0.02) say('pna');
}

// ---------- Eventos con decisión (Emiliano 2026-12-24) ----------
// Cada 10 a 14 días le pasa algo a cada reino y hay que elegir entre tres salidas. state.ev[f] = { k, p, x, until }; si no elige a tiempo,
// queda la última opción. Las cantidades crecen con el reino (ev.x).
const EV_FIRST = 7, EV_GAP = 10, EV_RND = 4;
const evR = (x, n) => Math.round(n * x / 10) * 10;
const evArmies = f => state.armies.filter(a => a.f === f && count(a.u) >= 4);
const evOp = (f, n) => { for (const g of FIDS) if (g !== f && g !== 'umbral' && state.rel[relKey(f, g)]) rel(f, g).op += n; };
const evBest = f => evArmies(f).sort((a, b) => count(b.u) - count(a.u))[0];
const evLoss = (f, x) => { const a = evBest(f); if (a) for (const k of UT) a.u[k] *= 1 - x; };
// cada opción: n = nombre · c(x) = recursos que cambian (negativo: se pagan) · t = resto del efecto · go(f, p, x)
const EVENTS = {
  peste: { n: _t('Peste'), city: true, d: _t('Una fiebre se extiende por los barrios bajos y no hay médicos para todos.'), o: [
    { n: _t('Cerrar las puertas'), t: _t('−10 % de población y todo tarda el doble por 4 días'), go: (f, p) => { p.pop *= 0.9; p.slow = Math.max(p.slow || 0, state.time + 96); } },
    { n: _t('Pagar médicos'), c: x => ({ oro: -evR(x, 220) }), t: _t('−5 % de población'), go: (f, p) => { p.pop *= 0.95; } },
    { n: _t('Esperar que pase'), t: _t('−30 % de población'), go: (f, p) => { p.pop *= 0.7; } } ] },
  cosecha: { n: _t('Gran cosecha'), city: true, d: _t('Los graneros no dan abasto: hace años que la tierra no rendía así.'), o: [
    { n: _t('Venderla'), c: x => ({ oro: evR(x, 180) }), go: () => { } },
    { n: _t('Repartirla'), t: _t('+10 % de población en tus ciudades y −20 de descontento'), go: f => { for (const p of owned(f)) if (isCity(p)) { p.pop = Math.min(popCap(p), (p.pop || 1) * 1.1); unrAdd(p, -20); } } },
    { n: _t('Guardarla'), c: x => ({ grano: evR(x, 320) }), go: () => { } } ] },
  heredero: { n: _t('El heredero'), cap: true, d: _t('Dos hermanos reclaman el mismo título y la corte se parte en bandos.'), o: [
    { n: _t('Coronar al mayor'), c: x => ({ oro: -evR(x, 200) }), t: _t('+8 de opinión con todos los reinos'), go: f => evOp(f, 8) },
    { n: _t('Mandarlos a la guerra'), t: _t('Tu mayor ejército gana experiencia y la opinión baja 3'), arm: true, go: f => { const a = evBest(f); if (a) a.xp = (a.xp || 0) + 15; evOp(f, -3); } },
    { n: _t('Dejar que disputen'), t: _t('Todo tarda el doble en la capital por 5 días'), go: (f, p) => { p.slow = Math.max(p.slow || 0, state.time + 120); } } ] },
  traicion: { n: _t('Traición'), cap: true, arm: true, d: _t('Interceptaron cartas de uno de tus generales a un reino enemigo.'), o: [
    { n: _t('Ejecutarlo'), t: _t('Tu mayor ejército pierde un 12 % de sus tropas'), go: f => evLoss(f, 0.12) },
    { n: _t('Comprar su lealtad'), c: x => ({ oro: -evR(x, 260) }), go: () => { } },
    { n: _t('Hacer como si nada'), t: _t('Mitad y mitad: no pasa nada o deserta el 35 % de tu mayor ejército'), go: f => { if (Math.random() < 0.5) { evLoss(f, 0.35); if (isHuman(f)) addLog(_t('El general cumplió su amenaza: parte de tu ejército desertó.'), 'bad', f); } else if (isHuman(f)) addLog(_t('El general se arrepintió a tiempo.'), 'good', f); } } ] },
  caravana: { n: _t('Caravana del este'), city: true, d: _t('Mercaderes de paso ofrecen madera y hierro a buen precio.'), o: [
    { n: _t('Comprar todo'), c: x => ({ oro: -evR(x, 160), madera: evR(x, 260), hierro: evR(x, 160) }), go: () => { } },
    { n: _t('Cobrarles peaje'), c: x => ({ oro: evR(x, 90) }), t: _t('−2 de opinión con todos los reinos'), go: f => evOp(f, -2) },
    { n: _t('Dejarlos seguir'), t: _t('+2 de opinión con todos los reinos'), go: f => evOp(f, 2) } ] },
  refugiados: { n: _t('Refugiados'), city: true, d: _t('Familias que huyen de la ceniza piden entrar en la ciudad.'), o: [
    { n: _t('Darles casa'), c: x => ({ grano: -evR(x, 180) }), t: _t('+3 mil habitantes'), go: (f, p) => { p.pop = Math.min(popCap(p) + 3, (p.pop || 0) + 3); } },
    { n: _t('Alistarlos'), c: x => ({ grano: -evR(x, 60) }), t: _t('+4 lanceros'), room: true, go: (f, p) => { newArmy(f, p.id, { lan: 4 }); } },
    { n: _t('Cerrarles el paso'), t: _t('−2 de opinión con todos los reinos'), go: f => evOp(f, -2) } ] },
};
const evScale = f => Math.max(1, Math.min(6, owned(f).length / 6)) * paceOf().inc;
const evTx = (v, ev) => typeof v === 'function' ? v(ev) : v; // en la campaña los textos dependen del suceso
const evPay = c => { const o = {}; for (const k in c || {}) if (c[k] < 0) o[k] = -c[k]; return o; };
function evCan(f, ev, i) {
  const o = EVENTS[ev.k] && EVENTS[ev.k].o[i]; if (!o) return false;
  return !(o.c && !afford(state.factions[f].res, evPay(o.c(ev.x)))) && !(o.arm && !evBest(f)) && !(o.room && (!armyRoom(f) || troopRoom(f) < 4)) && !(o.ok && !o.ok(f, ev));
}
function evGo(f, i) {
  const ev = state.ev && state.ev[f]; if (!ev || !evCan(f, ev, i)) return false;
  const E = EVENTS[ev.k], o = E.o[i], p = P(ev.p), R = state.factions[f].res; delete state.ev[f];
  if (o.c) { const c = o.c(ev.x); for (const k in c) R[k] = Math.max(0, R[k] + c[k]); }
  o.go(f, p, ev.x, ev); state.dirty = true;
  if (isHuman(f)) addLog(`${evTx(E.n, ev)}${E.city ? _t(' en ') + p.name : ''}: ${evTx(o.n, ev).toLowerCase()}.`, 'me', f);
  return true;
}
function stepEvents() {
  if (state.opt && state.opt.esc) return;
  const E = state.ev || (state.ev = {}), N = state.evN || (state.evN = {}), g = Math.max(0.5, Math.min(1.5, paceOf().t));
  for (const f of FIDS) {
    const open = f === state.player && state.camp && state.camp.open && window.CAMP; // la parte abierta de la campaña tiene sus propios sucesos (campana/sucesos.js)
    if ((f === 'umbral' && !open) || !state.factions[f] || !state.factions[f].alive) { delete E[f]; continue; }
    const ev = E[f];
    if (ev) { const p = P(ev.p); if (!p || p.owner !== f || !EVENTS[ev.k]) { delete E[f]; continue; } if (state.time >= ev.until && !evGo(f, 2)) delete E[f]; continue; }
    if (open) { CAMP.sucesos.step(f, E); continue; }
    if (N[f] == null) N[f] = Math.max(state.time, EV_FIRST * 24 * g) + Math.random() * EV_RND * 24 * g;
    if (state.time < N[f] || tutHold()) continue;
    N[f] = state.time + (EV_GAP + Math.random() * EV_RND) * 24 * g;
    const mine = owned(f), cap = mine.find(p => p.capital), cities = mine.filter(p => isCity(p) && !p.conq && !p.siege), last = (state.evL || (state.evL = {}))[f];
    const ks = Object.keys(EVENTS).filter(k => k !== last && !EVENTS[k].camp && (EVENTS[k].cap ? cap : cities.length) && !(EVENTS[k].arm && evArmies(f).length < 2)); if (!ks.length) continue;
    const k = ks[Math.floor(Math.random() * ks.length)], p = EVENTS[k].cap ? cap : cities[Math.floor(Math.random() * cities.length)];
    state.evL[f] = k; E[f] = { k, p: p.id, x: evScale(f), until: state.time + conqWin() };
    if (isHuman(f)) addLog(`${EVENTS[k].n}${EVENTS[k].city ? _t(' en ') + p.name : ''}: ${EVENTS[k].d}`, 'me', f);
    else { const ok = [0, 1, 2].filter(i => evCan(f, E[f], i)), good = ok.filter(i => i < 2); evGo(f, good.length && Math.random() < 0.85 ? good[Math.floor(Math.random() * good.length)] : 2); }
  }
}

// ---------- IA ----------
function hostilePowerNear(p, f) {
  let t = 0;
  for (const n of GEO.adj[p.id]) for (const a of armiesAt(n)) if (a.f !== 'neutral' && hostile(f, a.f)) t += armyPow(a.u);
  for (const a of state.armies) if (a.at === null && a.to === p.id && hostile(f, a.f)) t += armyPow(a.u);
  return t;
}
function threatOn(p, f) {
  let t = 0;
  for (const n of GEO.adj[p.id]) { const q = P(n); if (q.owner === f || q.sea) continue; if (q.owner === 'neutral') t += 1; else if (hostile(f, q.owner)) t += 5; else if (rel(f, q.owner).st === 'paz') t += 1; }
  return t + hostilePowerNear(p, f) / 10;
}
function defenseAt(q, f) {
  let d = 0;
  for (const a of armiesAt(q.id)) if (hostile(f, a.f)) d += power(a.u, null, 'def', a.f, !!q.sea) * (a.f === q.owner ? defMult(q) : 1) * vetMult(a);
  if (hostile(f, q.owner) && !q.sea) d += garPow(q);
  return d;
}
// Personalidades: calma = días sin atacar; agr = agresividad; obra = gusto por construir; ejer = tamaño de ejército deseado
const AI_PERS = {
  aldric:  { calma: 1.5, agr: 1.0, obra: 1.0, ejer: 1.0, pref: 'eco' },
  varn:    { calma: 1.2, agr: 1.15, obra: 0.9, ejer: 1.1, pref: 'mil' },
  thalyr:  { calma: 2.5, agr: 0.7, obra: 1.3, ejer: 0.85, pref: 'ind' },
  eldwen:  { calma: 2.2, agr: 0.8, obra: 1.2, ejer: 0.9, pref: 'eco' },
  khardun: { calma: 2.0, agr: 0.9, obra: 1.1, ejer: 1.1, pref: 'mil' },
  durnhal: { calma: 1.6, agr: 1.0, obra: 1.0, ejer: 1.15, pref: 'ind' },
  myrr:    { calma: 2.0, agr: 0.8, obra: 1.4, ejer: 0.9, pref: 'eco' },
  saltmar: { calma: 1.8, agr: 0.95, obra: 1.1, ejer: 0.95, pref: 'log' },
  umbral:  { calma: 3.0, agr: 1.0, obra: 0.5, ejer: 0.9, pref: 'mil' },
};
// Carácter de cada IA (Emiliano 2026-12-04): se sortea en cada partida; Umbral sigue igual.
// warTh: ventaja de fuerza que pide para declarar la guerra · care: prudencia al atacar · peace/ally: ganas de paz y de alianzas
// mix: reparto lanceros/arqueros/caballería · val: qué objetivos prefiere · bld: obras que favorece
const ARCH = {
  conquistador: { n: _t('Conquistador'), d: _t('Arma un gran ejército y ataca pronto a los vecinos débiles. Rara vez acepta la paz.'), calma: 0.6, agr: 1.8, obra: 0.7, ejer: 1.4, pref: 'mil', warTh: 1.15, care: 0.85, peace: 0.05, ally: 0.3, mix: [0.2, 0.3, 0.5], val: { cap: 4, neu: 0.2, dep: 0.3 }, bld: { cuartel: 1.6, establo: 1.6, supercuartel: 1.6, muro: 0.7, wonder: 0.6 } },
  constructor: { n: _t('Constructor'), d: _t('Desarrolla ciudades, murallas y maravillas. Casi nunca empieza una guerra, pero defiende bien.'), calma: 4, agr: 0.4, obra: 1.8, ejer: 0.75, pref: 'ind', warTh: 2.2, care: 1.6, peace: 0.5, ally: 0.8, mix: [0.45, 0.4, 0.15], val: { cap: 1.5, neu: 0.6, dep: 0.8 }, bld: { prod: 1.3, mercado: 1.2, muro: 1.5, wonder: 2.2, supermuro: 1.7 } },
  diplomatico: { n: _t('Diplomático'), d: _t('Busca alianzas y entra en guerra sobre todo junto a sus aliados.'), calma: 3, agr: 0.6, obra: 1.2, ejer: 0.95, pref: 'eco', warTh: 1.6, care: 1.2, peace: 0.4, ally: 3, mix: [0.35, 0.4, 0.25], val: { cap: 2, neu: 0.4, dep: 0.4 }, bld: { mercado: 1.4 }, joins: true },
  oportunista: { n: _t('Oportunista'), d: _t('Ataca a quien está debilitado o metido en otra guerra, y firma la paz rápido.'), calma: 1.5, agr: 1.2, obra: 1, ejer: 1.05, pref: 'log', warTh: 1.05, care: 1, peace: 0.45, ally: 0.6, mix: [0.25, 0.35, 0.4], val: { cap: 2, neu: 0.5, dep: 0.5 }, bld: { establo: 1.3 }, vulture: true },
  mercader: { n: _t('Mercader'), d: _t('Comercia, construye puertos y flotas y se expande por las costas.'), calma: 2.5, agr: 0.7, obra: 1.3, ejer: 0.9, pref: 'eco', warTh: 1.5, care: 1.3, peace: 0.4, ally: 1.2, mix: [0.35, 0.45, 0.2], val: { cap: 1.5, neu: 0.6, dep: 1, coast: 0.8 }, bld: { mercado: 1.8, puerto: 2 }, fleet: true },
  ambicioso: { n: _t('Ambicioso'), d: _t('Quiere la corona: va a por Valcorona y por el mayor número de provincias.'), calma: 1.2, agr: 1.3, obra: 0.9, ejer: 1.2, pref: 'mil', warTh: 1.25, care: 1, peace: 0.15, ally: 0.5, mix: [0.3, 0.3, 0.4], val: { cap: 2.5, neu: 0.8, dep: 0.3, valc: 6 }, bld: { prod: 1.1 } },
  cruzado: { n: _t('Cruzado'), d: _t('Odia la ceniza: lucha contra Umbral y se alía con quien también la combata.'), calma: 3, agr: 0.5, obra: 1, ejer: 1.2, pref: 'mil', warTh: 1.8, care: 1.1, peace: 0.5, ally: 1.5, mix: [0.4, 0.35, 0.25], val: { cap: 2, neu: 0.4, dep: 0.3, umbral: 3 }, bld: { muro: 1.2, cuartel: 1.3 }, crusade: true },
};
const PERS_DEF = { warTh: 1.4, care: null, peace: 0.15, ally: 1, mix: [0.2, 0.33, 0.22], val: { cap: 3, neu: 0.3, dep: 0.4 }, bld: {} };
function assignPers() {
  const ks = Object.keys(ARCH), out = {}; let bag = [];
  for (const f of FIDS) { if (f === 'umbral') continue; if (!bag.length) { bag = ks.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } out[f] = bag.pop(); }
  return out;
}
const persKey = f => f === 'umbral' ? null : ((state.pers || (state.pers = assignPers()))[f] || null);
function persOf(f) {
  const k = persKey(f), b = { ...PERS_DEF, ...AI_PERS[f] }, o = k ? { ...b, ...ARCH[k], key: k } : b, D = difAI(f);
  if (D !== DIFS.medio) { o.agr *= D.agr; o.calma *= D.calma; o.ejer *= D.ejer; o.warTh *= D.warTh; }
  return o;
}
const day = () => state.time / 24;
function aiBuild(f, fs, mine) {
  const P_ = persOf(f), d = day();
  const building = mine.filter(p => p.queue.some(q => q.kind === 'build')).length;
  if (building >= 1 + Math.floor(mine.length / 5)) return;
  const opts = [];
  for (const p of mine) {
    if (p.queue.some(q => q.kind === 'build')) continue;
    buildOptions(f, p, mine, opts);
  }
  if (P_.bld) for (const o of opts) o.sc *= (WONDERS.includes(o.k) ? P_.bld.wonder : P_.bld[o.k]) || 1;
  pickBuild(f, fs, opts, 30 / P_.obra);
}
// puntúa las obras posibles en una provincia (lo usan la IA y la construcción automática del jugador)
function buildOptions(f, p, mine, opts = []) {
  const d = day();
  {
    const th = threatOn(p, f), city = isCity(p), dep = DEPOSITS[p.id] ? 1 : 0;
    const add = (k, sc) => { const c = buildCost(p, k); if (c) opts.push({ p, k, c, sc: sc * (0.8 + Math.random() * 0.4) }); };
    add('prod', (city ? 3 : 1.6) + dep * 0.8 - p.b.prod * 0.45);
    add('mercado', 2.4 - p.b.mercado * 0.6);
    { const full = resFull(f); add('almacen', full > 0.75 ? 2.6 - (p.b.almacen || 0) * 0.3 : full > 0.5 ? 1 : 0); if (city && p.b.muro && (p.b.almacen ? p.b.almacen < p.b.muro - 1 : th >= 5)) add('almacen', p.b.almacen ? 1.8 : 2.4); }
    add('espias', city && d > 6 && f !== 'umbral' && spyCap(f) < 3 ? (p.b.espias ? 0.6 : mine.some(q => q.b.espias) ? 0 : 1) : 0);
    add('ciudad', d > 1.5 ? 1.6 + dep * 0.6 : 0);
    add('muro', th >= 5 ? (city ? 2.6 : 1.4) - p.b.muro * 0.4 : (p.capital ? 0.9 - p.b.muro * 0.2 : 0));
    add('cuartel', !p.b.cuartel ? (city && th >= 3 ? 2.2 : th >= 6 ? 1.2 : 0) : (th >= 3 ? 1.3 : 0.5) - p.b.cuartel * 0.2);
    add('establo', !p.b.establo ? (d > 3 ? 1.1 : 0) : 0.5 - p.b.establo * 0.15);
    for (const w of WONDERS) add(w, d > 8 ? 1.5 : 0);
    add('supermuro', d > 6 ? 1.4 : 0); add(p.coast && RACE(f) === 'myrr' ? 'superastillero' : 'supercuartel', d > 6 ? 1.3 : 0);
    if (p.coast && !mine.some(q => q.b.puerto)) add('puerto', (landFront(f, mine) ? (RACE(f) === 'myrr' ? 1.2 : 0.2) : 3.2) + (p.trait === 'puerto' ? 0.8 : 0) + (city ? 0.4 : 0));
  }
  return opts;
}
function pickBuild(f, fs, opts, keep) {
  opts.sort((x, y) => y.sc - x.sc);
  for (const o of opts.slice(0, 3)) {
    if (o.sc <= 0.3) break;
    // guarda una reserva para el ejército
    const res = fs.res;
    if (Object.keys(o.c).every(k => res[k] - o.c[k] >= keep)) { queueBuild(f, o.p, o.k); return o; }
  }
  return null;
}
// ===== Gestión automática del jugador (v107) =====
// p.auto: provincia en automático · p.autoF: enfoque (equ, eco, def, mil) · fs.autoRes: reserva (baja, media, alta)
// p.autoWhy: estado que se muestra en el panel (qué hace o por qué espera)
const AUTO_F = { equ: _t('Equilibrado'), eco: _t('Economía'), def: _t('Defensa'), mil: _t('Militar') };
const AUTO_RES = { baja: 10, media: 40, alta: 120 };
const AUTO_FX = {
  eco: { prod: 1.6, mercado: 1.6, ciudad: 1.5, wonder: 1.5, muro: 0.5, cuartel: 0.5, establo: 0.4, atalaya: 0.5, supermuro: 0.5, supercuartel: 0.5, superastillero: 0.6, hospital: 0.5 },
  def: { muro: 1.9, supermuro: 1.8, atalaya: 1.8, cuartel: 1.3, hospital: 1.4, prod: 0.85, mercado: 0.8, wonder: 0.8 },
  mil: { cuartel: 1.9, establo: 1.8, puerto: 1.3, supercuartel: 1.8, superastillero: 1.8, hospital: 1.5, muro: 1.1, prod: 0.8, mercado: 0.7, wonder: 0.6 },
};
const autoKeep = f => AUTO_RES[(state.factions[f] && state.factions[f].autoRes) || 'media'] ?? 40;
const frontier = (p, f) => GEO.adj[p.id].some(n => n < NL && !P(n).sea && P(n).owner !== f);
// obras posibles en una provincia en automático, con puntaje (más alto = más urgente)
function autoOptions(f, p, mine) {
  const d = day(), th = threatOn(p, f), city = isCity(p), dep = DEPOSITS[p.id] ? 1 : 0, fr = frontier(p, f), fx = AUTO_FX[p.autoF] || {}, opts = [];
  const add = (k, sc) => { if (!BLD[k] || BLD[k].wonder || sc <= 0) return; /* las maravillas las decide siempre el jugador (Emiliano 2026-12-14) */ const c = buildCost(p, k); if (!c) return; const m = (BLD[k].wonder ? fx.wonder : fx[k]) || 1; opts.push({ p, k, c, sc: sc * m }); };
  const l = k => bLvl(p, k);
  add('prod', (city ? 3 : 2) + dep * 0.8 - l('prod') * 0.3);
  add('mercado', 2.4 - l('mercado') * 0.4);
  { const full = resFull(f); add('almacen', full > 0.75 ? 2.4 - l('almacen') * 0.3 : full > 0.5 ? 0.9 : 0); }
  add('ciudad', 2.6 + dep * 0.6);
  add('muro', th >= 5 ? (city ? 2.6 : 1.8) - l('muro') * 0.3 : fr ? 1.1 - l('muro') * 0.2 : p.capital ? 1 - l('muro') * 0.2 : 0);
  add('cuartel', !l('cuartel') ? (th >= 3 ? 2.2 : 1.5) : (th >= 3 ? 1.2 : 0.8) - l('cuartel') * 0.15);
  add('establo', !l('establo') ? (d > 2 ? 1.1 : 0.4) : 0.65 - l('establo') * 0.1);
  add('atalaya', fr ? 1 : 0);
  add('hospital', (th >= 3 ? 0.9 : 0.5) - l('hospital') * 0.12);
  if (p.coast) { const yards = mine.filter(q => q.b.puerto).length; add('puerto', (!l('puerto') ? (yards ? 0.3 : 1.8) : 0.6 - l('puerto') * 0.1) + (p.trait === 'puerto' ? 0.8 : 0) + (RACE(f) === 'myrr' ? 0.4 : 0)); }
  add('supermuro', d > 5 ? 1.4 : 0); add('supercuartel', d > 5 ? 1.3 : 0); add('superastillero', d > 5 && p.coast ? 1.3 : 0);
  return opts;
}
const AUTO_CUT = 0.25;
const autoShort = (res, c, keep) => { let worst = null; for (const k in c) { const miss = c[k] + keep - res[k]; if (miss > 0 && (!worst || miss > worst[1])) worst = [k, Math.ceil(miss)]; } return worst; };
// construcción: junta las opciones de todas las provincias en automático y las paga por prioridad en todo el reino
function autoBuild(f) {
  const fs = state.factions[f], mine = owned(f), keep = autoKeep(f), all = [], best = new Map();
  for (const p of mine) {
    if (!p.auto) continue;
    const qb = p.queue.find(q => q.kind === 'build');
    if (qb) { p.autoWhy = `${_t("Construyendo ")}${BLD[qb.k].n.toLowerCase()}`; continue; }
    if (p.queue.length >= 2) { p.autoWhy = _t('Cola llena'); continue; }
    const o = autoOptions(f, p, mine).filter(o => o.sc > AUTO_CUT).sort((a, b) => b.sc - a.sc);
    if (!o.length) { p.autoWhy = _t('Nada útil que construir por ahora'); continue; }
    best.set(p.id, o[0].sc); for (const x of o) all.push(x);
  }
  all.sort((a, b) => b.sc - a.sc);
  const done = new Set(), want = new Map();
  for (const o of all) {
    if (done.has(o.p.id)) continue;
    if (o.sc < best.get(o.p.id) * 0.5) { done.add(o.p.id); continue; } // no cambia una obra importante por una menor: ahorra para la mejor
    if (!want.has(o.p.id)) want.set(o.p.id, o);
    if (Object.keys(o.c).every(k => fs.res[k] - o.c[k] >= keep) && queueBuild(f, o.p, o.k)) {
      done.add(o.p.id); o.p.autoWhy = `${_t("Construyendo ")}${BLD[o.k].n.toLowerCase()}`;
      if (isHuman(f)) addLog(`${_t("Obra automática en ")}${o.p.name}: ${BLD[o.k].n.toLowerCase()}${BLD[o.k].max > 1 ? _t(' nivel ') + (bLvl(o.p, o.k) + 1) : ''}.`, '', f);
    }
  }
  // comercio de excedentes: compra en el mercado lo que falta para la obra más urgente, pagando solo con lo que sobra mucho
  if (fs.autoTrade !== false) for (const [, o] of [...want].sort((a, b) => b[1].sc - a[1].sc)) {
    if (o.p.queue.some(q => q.kind === 'build')) continue;
    if (autoBuyFor(f, o.c, keep) && Object.keys(o.c).every(k => fs.res[k] - o.c[k] >= keep) && queueBuild(f, o.p, o.k)) {
      o.p.autoWhy = `${_t("Construyendo ")}${BLD[o.k].n.toLowerCase()}`;
      if (isHuman(f)) addLog(`${_t("Obra automática en ")}${o.p.name}: ${BLD[o.k].n.toLowerCase()}${_t(" (compró en el mercado lo que faltaba).")}`, '', f);
    }
    break;
  }
  for (const [, o] of want) {
    if (o.p.queue.some(q => q.kind === 'build')) continue;
    const s = autoShort(fs.res, o.c, keep);
    o.p.autoWhy = s ? `${_t("Ahorrando para ")}${BLD[o.k].n.toLowerCase()}${_t(": faltan ")}${s[1]}${_t(" de ")}${RES_N[s[0]].toLowerCase()}` : `${_t("Esperando para ")}${BLD[o.k].n.toLowerCase()}`;
  }
}
const AUTO_SURPLUS = 300;
function autoBuyFor(f, c, keep) {
  const r = state.factions[f].res, rate = has(f, 'u_banc') ? 1 : has(f, 'banca') ? 2 : TRADE;
  const miss = {}; for (const k in c) { const m = c[k] + keep - r[k]; if (m > 0) miss[k] = Math.ceil(m); }
  const plan = [], left = { ...r };
  for (const k in miss) {
    const src = RES.filter(x => !(x in c) && !(x in miss)).sort((a, b) => left[b] - left[a])[0];
    const give = miss[k] * rate;
    if (!src || left[src] - give < AUTO_SURPLUS) return false;
    left[src] -= give; plan.push([src, k, give]);
  }
  for (const [s, k, g] of plan) trade(f, s, k, g);
  return plan.length > 0;
}
// guarnición deseada en tropas según el enfoque y la amenaza
function autoGarrison(f, p) {
  const th = threatOn(p, f), fr = frontier(p, f), F_ = p.autoF || 'equ';
  let t = 0;
  if (F_ === 'def') t = fr ? 6 + th : 3;
  else if (F_ === 'mil') t = 10 + 2 * (p.b.cuartel || 0) + (fr ? th * 0.5 : 0);
  else if (F_ === 'equ') t = th >= 5 ? 4 + th * 0.5 : 0;
  return Math.min(Math.round(t), armySize(f), 40);
}
const LAND_MIX = { def: { lan: 0.5, arq: 0.5, cab: 0 }, mil: { lan: 0.35, arq: 0.3, cab: 0.35 }, equ: { lan: 0.45, arq: 0.4, cab: 0.15 } };
// reclutamiento: mantiene la guarnición en las provincias en automático que pueden reclutar
function autoRecruit(f) {
  const fs = state.factions[f], keep = autoKeep(f), inc = income(f).grano;
  for (const p of owned(f)) {
    if (!p.auto || !canRecruit(p, 'lan')) continue;
    const goal = autoGarrison(f, p); if (!goal) continue;
    const here = state.armies.filter(a => a.f === f && a.at === p.id && !a.path.length), have = here.reduce((s, a) => s + landN(a.u), 0);
    const queued = p.queue.reduce((s, q) => s + (q.kind === 'unit' && !isShip(q.t) ? q.n : 0), 0);
    const tag = `${_t(" · guarnición ")}${Math.floor(have)}/${goal}`;
    if (p.autoWhy) p.autoWhy = p.autoWhy.replace(/ · guarnición.*$/, '') + tag; else p.autoWhy = tag.slice(3);
    if (have + queued >= goal || p.queue.some(q => q.kind === 'unit') || p.queue.length >= 2) continue;
    if (inc < 0 && fs.res.grano < -inc * 8) { p.autoWhy += _t(' (sin grano para más)'); continue; }
    let n = Math.min(5, goal - Math.floor(have) - queued, troopRoom(f), Math.floor((p.pop ?? popInit(p)) - 1));
    if (n < 1) { p.autoWhy += troopRoom(f) < 1 ? _t(' (tope de tropas)') : _t(' (faltan habitantes)'); continue; }
    if (!armyRoom(f) && !here.some(a => count(a.u) + n <= armySize(f))) { p.autoWhy += _t(' (límite de ejércitos)'); continue; }
    const mix = LAND_MIX[p.autoF] || LAND_MIX.equ, cur = { lan: 0, arq: 0, cab: 0 };
    for (const a of here) for (const k in cur) cur[k] += a.u[k] || 0;
    for (const q of p.queue) if (q.kind === 'unit' && q.t in cur) cur[q.t] += q.n;
    const tot = cur.lan + cur.arq + cur.cab + n;
    const types = Object.keys(mix).filter(k => mix[k] > 0 && canRecruit(p, k)).sort((a, b) => (cur[a] - mix[a] * tot) - (cur[b] - mix[b] * tot));
    let ok = false;
    for (const t of types) {
      for (let m = n; m >= 1 && !ok; m = m > 2 ? Math.ceil(m / 2) : m - 1) {
        const c = unitCost(f, t, m);
        if (Object.keys(c).every(k => fs.res[k] - c[k] >= keep) && popOk(p, t, m) && queueUnit(f, p, t, m)) { ok = true; if (isHuman(f)) addLog(`${_t("Reclutamiento automático en ")}${p.name}: ${m} ${U[t].n.toLowerCase()}.`, '', f); }
      }
      if (ok) break;
    }
    if (!ok) p.autoWhy += _t(' (ahorrando para reclutas)');
  }
}
function autoManage(f) { autoBuild(f); autoRecruit(f); }
const landFront = (f, mine = owned(f)) => mine.some(p => GEO.adj[p.id].some(n => n < NL && P(n).owner !== f));
function aiThink(f) {
  const fs = state.factions[f]; const mine = owned(f); if (!mine.length) return;
  const P_ = persOf(f), d = day();
  aiTrade(f); aiSiege(f);
  if (f !== 'umbral' || Math.random() < 0.4) aiBuild(f, fs, mine);
  aiDecree(f, mine); aiSpy(f, mine);
  // ejército deseado: crece con los días y con la amenaza de los vecinos
  let threat = 0; for (const g of FIDS) if (g !== f && state.factions[g].alive && hostile(f, g) && borders(f, g)) threat = Math.max(threat, strength(g));
  const want = (40 + d * 14 + mine.length * 3) * P_.ejer + threat * 0.7;
  if (!tutHold() && strength(f) + queuedPow(f) < want) {
    const sites = mine.filter(p => canRecruit(p, 'lan')).sort((a, b) => threatOn(b, f) - threatOn(a, f));
    for (const s of sites) {
      if (s.queue.filter(q => q.kind === 'unit').length >= 2) continue;
      const inc = income(f).grano; if (inc < 0 && fs.res.grano < -inc * 6) break;
      const bn = Math.min(fs.res.grano > 250 ? 5 : 3, Math.floor((s.pop ?? popInit(s)) - 1));
      if (bn < 1 || bn > troopRoom(f)) continue;
      if (!armyRoom(f) && !state.armies.some(x => x.at === s.id && x.f === f && !x.path.length && count(x.u) + bn <= armySize(f))) continue; // límite de ejércitos
      const r = Math.random(); const mx = P_.mix, r2 = Math.random() * (mx[0] + mx[1] + mx[2]); let t = canRecruit(s, 'gua') && r < 0.25 ? 'gua' : r2 < mx[0] ? 'lan' : r2 < mx[0] + mx[1] ? 'arq' : 'cab';
      if (EXTRA_U.length && Math.random() < 0.35) { const xs = EXTRA_U.filter(x => !isShip(x) && (x !== 'cle' || Math.random() < 0.3) && canRecruit(s, x) && afford(fs.res, unitCost(f, x, bn))); if (xs.length) t = xs[Math.floor(Math.random() * xs.length)]; } // unidades nuevas cuando las investigó
      if (!canRecruit(s, t) || !afford(fs.res, unitCost(f, t, bn))) { t = LANDU.find(x => canRecruit(s, x) && afford(fs.res, unitCost(f, x, bn))); if (!t) break; }
      if (queueUnit(f, s, t, bn)) break;
    }
  }
  // flota: sin frontera terrestre (o pueblo marino), transportes y alguna galera en el astillero
  const lf = landFront(f, mine), ports = mine.filter(p => p.b.puerto && p.queue.length < 2);
  if (!tutHold() && ports.length && (!lf || RACE(f) === 'myrr' || P_.fleet)) {
    let tra = 0, gal = 0; for (const a of state.armies) if (a.f === f) { tra += a.u.tra; gal += a.u.gal; }
    for (const p of mine) for (const q of p.queue) if (q.kind === 'unit') { if (q.t === 'tra') tra += q.n; if (q.t === 'gal') gal += q.n; }
    const pt = ports[0];
    if (tra < (lf ? 2 : 4) && afford(fs.res, unitCost(f, 'tra', 2))) queueUnit(f, pt, 'tra', 2);
    else if (gal < tra / 2 && afford(fs.res, unitCost(f, 'gal', 1))) queueUnit(f, pt, 'gal', 1);
    else if (U.bru && Math.random() < 0.3 && canRecruit(pt, 'bru') && afford(fs.res, unitCost(f, 'bru', 2))) queueUnit(f, pt, 'bru', 2);
  }
  // el camino al mar: Caminos → Cartas náuticas → Embarque; urgente sin frontera por tierra, y desde el día 10 para todo reino con costa (a los tritones les da Guerra bajo las olas)
  if ((RACE(f) !== 'triton' && !lf || (d > 10 && Math.random() < 0.5)) && !has(f, 'embarque') && canStudy(fs) && mine.some(p => p.coast)) {
    const k = ['caminos', 'naves', 'embarque'].find(x => techState(f, x) === 'libre'), c = k && techCost(f, k);
    if (k && !busyCat(fs, k) && (Object.keys(c).every(r => fs.res[r] - c[r] >= 40) || autoBuyFor(f, c, 40)) && afford(fs.res, c)) startResearch(f, k);
  }
  aiResearch(f);
  aiArmies(f);
}
function queuedPow(f) { let s = 0; for (const p of state.provs) if (p.owner === f) for (const q of p.queue) if (q.kind === 'unit') s += armyPow({ lan: 0, arq: 0, cab: 0, [q.t]: q.n }); return s; }
// Invasiones navales de la IA (Emiliano 2026-12-21): junta varias tropas en un puerto de salida, las une y zarpa contra una provincia
// que no puede alcanzar a pie. state.nav[reino] = { to, from, t, go }
const navalWar = (a, b) => { const n = state.nav; return !!n && ((n[a] && P(n[a].to).owner === b) || (n[b] && P(n[b].to).owner === a)); };
const HOST_CAP_DAY = { facil: 60, medio: 20, dificil: 12 }; // desde qué día junta tropas contra la capital de un jugador
function aiNaval(f, mine, calm) {
  const nav = state.nav || (state.nav = {}), P_ = persOf(f), care = P_.care || 1.6 - 0.35 * P_.agr, fs = state.factions[f];
  const pow = a => power(a.u, null, 'atk', f) * vetMult(a), needOf = p => Math.max(0, defenseAt(p, f)) * care * 1.1 + 4, own = state.armies.filter(a => a.f === f && a.gar == null && a.sally == null && landN(a.u) >= 1);
  const idleOwn = a => a.at !== null && !a.path.length && P(a.at).owner === f && !armiesAt(a.at).some(b => hostile(f, b.f)) && hostilePowerNear(P(a.at), f) < armyPow(a.u) * 0.3;
  let N = nav[f];
  if (N) {
    const T = P(N.to); N.ids = N.ids.filter(id => own.some(a => a.id === id));
    if (!canAttack(f, T) || state.time - N.t > (N.go ? 240 : 72) || (!N.go && P(N.from).owner !== f)) { delete nav[f]; N = null; }
    else if (N.go) {
      if (!N.ids.length) { delete nav[f]; N = null; }
      else for (const a of own) if (N.ids.includes(a.id) && a.at !== null && !a.path.length && a.at !== N.to) { if (P(a.at).sea || a.at === N.from) { if (!orderMove(a, N.to)) { delete nav[f]; return new Set(); } } else { delete nav[f]; return new Set(); } }
    } else {
      const here = own.filter(a => a.at === N.from && !a.path.length), going = own.filter(a => N.ids.includes(a.id) && !here.includes(a));
      for (const a of going) if (a.at !== null && !a.path.length && !orderMove(a, N.from)) N.ids = N.ids.filter(id => id !== a.id);
      if (!going.length || state.time - N.t > 48) { // ya están todos (o pasaron 2 días): se unen y salen
        const pw = here.reduce((s, a) => s + pow(a), 0), n = here.reduce((s, a) => s + landN(a.u), 0);
        if (!here.length || pw < needOf(T) * 0.9) { // no alcanza: llama a las tropas libres más cercanas antes de rendirse
          const more = (N.call || 0) < 2 && here.length ? own.filter(a => !N.ids.includes(a.id) && idleOwn(a) && !P(a.at).capital && a.at !== N.from).sort((x, y) => pdist(P(x.at), P(N.from)) - pdist(P(y.at), P(N.from))).slice(0, 3) : [];
          N.call = (N.call || 0) + 1; let sent = 0; for (const a of more) if (orderMove(a, N.from)) { N.ids.push(a.id); sent++; }
          if (!sent) { delete nav[f]; N = null; } else N.t = state.time - 12;
        }
        else if (N.land || RACE(f) === 'triton' || afford(fs.res, embCost(n, true))) {
          here.sort((a, b) => count(b.u) - count(a.u)); const A = here[0];
          for (const b of here.slice(1)) if (count(A.u) + count(b.u) <= armySize(f)) { mixXp(A, b); for (const k of UT) { A.u[k] += b.u[k]; b.u[k] = 0; } }
          state.armies = state.armies.filter(a => a.f !== f || count(a.u) > 0);
          if (orderMove(A, N.to)) { N.go = 1; N.t = state.time; N.ids = [A.id]; } else { delete nav[f]; N = null; }
        }
      }
    }
  }
  const wait = state.navT || (state.navT = {}); // entre una expedición y otra pasan al menos 5 días
  if (f !== 'umbral' && !N && !nav[f] && !calm && !tutHold() && !(wait[f] > state.time) && Math.random() < 0.25) {
    const R = seaReach(f) || new Map();
    const V = P_.val, land = new Set(); for (const p of mine) for (const n of GEO.adj[p.id]) land.add(n);
    const cand = [];
    for (const [id, o] of R) { const p = P(id); if (p.owner === 'neutral' || land.has(id) || (p.owner === 'umbral' && !p.capital) || !(p.capital || isCity(p) || isReef(id)) || !canAttack(f, p) || !passable(f, P(id))) continue;
      const D = needOf(p), val = (p.capital ? 1.5 * V.cap : 1) + (isCity(p) ? 0.5 : 0) + (id === VALCORONA ? V.valc || 0 : 0) + crownVal(f, id) + (isReef(id) ? 0.5 : 0) + objVal(f, p); cand.push({ id, src: o.src, need: D, sc: val / (D + 8) / (1 + 0.25 * o.h) }); }
    // por tierra: capitales y ciudades enemigas de la frontera que ninguna tropa suelta puede tomar (2026-12-22)
    for (const id of land) { const p = P(id); if (id >= NL || p.owner === 'neutral' || !isCity(p) || !canAttack(f, p)) continue;
      if (isHuman(p.owner) && p.capital && day() / paceOf().t < HOST_CAP_DAY[(state.opt && state.opt.dif) || 'medio']) continue; // a tu capital, recién con la partida avanzada
      const src = GEO.adj[id].filter(n => n < NL && P(n).owner === f).sort((x, y) => hostilePowerNear(P(x), f) - hostilePowerNear(P(y), f))[0]; if (src == null) continue;
      const D = needOf(p), val = (p.capital ? 1.5 * V.cap : 1.5) + (id === VALCORONA ? V.valc || 0 : 0) + crownVal(f, id) + (p.owner === 'umbral' ? V.umbral || 0 : 0) + objVal(f, p); cand.push({ id, src, need: D, land: 1, sc: 1.6 * val / (D + 8) }); }
    cand.sort((a, b) => b.sc - a.sc);
    const total = own.reduce((s, a) => s + pow(a), 0), free = own.filter(idleOwn);
    for (const c of cand.slice(0, 5)) {
      if (c.need > total * 0.75) continue;
      const S = P(c.src), list = []; let got = 0;
      for (const a of free.map(a => ({ a, d: pdist(P(a.at), S) })).sort((x, y) => x.d - y.d)) {
        if (got >= c.need * 1.05) break; let A = a.a; const cap = P(A.at).capital;
        if (A.at !== c.src && !findPath(f, A.at, c.src, A.u)) continue;
        if (cap) { A = splitArmy(A, 0.65); if (!A) continue; } // la capital nunca queda vacía
        list.push(A); got += pow(A);
      }
      if (got < c.need || !canTake(P(c.id), engSum(list), menSum(list))) continue;
      wait[f] = state.time + (c.land ? 48 : 120); nav[f] = { to: c.id, from: c.src, t: state.time, go: 0, land: c.land || 0, ids: list.map(a => a.id) };
      for (const a of list) if (a.at !== c.src) orderMove(a, c.src);
      break;
    }
  }
  const B = nav[f]; if (!B) return new Set();
  return new Set(state.armies.filter(a => a.f === f && (B.ids.includes(a.id) || (!B.go && a.at === B.from && !a.path.length))).map(a => a.id));
}
// con un cuarto del mapa, cualquier IA va por la corona: Valcorona vale más y es motivo de guerra contra quien la tenga
const CROWN_AT = 0.25;
const crownVal = (f, id) => id === VALCORONA && f !== 'umbral' && owned(f).length >= NL * CROWN_AT ? 3 : 0;
// ¿puede con esa muralla? asaltarla (con máquinas desde el nivel 2) o cercarla (con soldados suficientes)
const canTake = (p, eng, n) => p.sea || !isCity(p) || !walledUp(p) || (p.b.muro || 0) < ASE.assaultMin || eng > 0 || n >= garLim(p);
// asedios de la IA: guarnece ciudades amenazadas, sale a pelear si gana, y al pie de una muralla asalta, cerca o se vuelve
function aiSiege(f) {
  const wp = l => l.reduce((t, a) => t + power(a.u, null, 'atk', a.f) * vetMult(a) * (0.4 + 0.6 * (a.mor ?? 1)), 0);
  for (const a of state.armies.filter(a => a.f === f && a.at !== null && !P(a.at).sea && !a.path.length && a.sally == null)) {
    const p = P(a.at); if (p.owner !== f || !isCity(p)) continue; const B = wallMen(p);
    if (B.length) { const by = {}; for (const b of B) (by[b.from] = by[b.from] || []).push(b); if (count(a.u) >= 3 && wp([a]) > 1.25 * Math.max(...Object.values(by).map(wp))) sally(a); continue; }
    const near = hostilePowerNear(p, f);
    if (inGar(a)) { if (near < armyPow(a.u) * 0.5 && state.time - a.garAt > 24) ungar(a); }
    else if (count(a.u) >= 3 && near > armyPow(a.u) * 0.8) garnish(a);
  }
  for (const a of state.armies.filter(a => a.f === f && a.at === null && a.atWall != null && a.atWall === a.to && !a.meet)) {
    const p = P(a.to); if (!isCity(p)) continue;
    const mine = wallMen(p).filter(b => b.f === f), ring = menSum(mine) >= garLim(p), as = canAssault(p, mine);
    const D = garArm(p).reduce((t, b) => t + power(b.u, null, 'def', b.f) * vetMult(b), 0) * defMult(p) + garPow(p);
    if (as && (!ring || engSum(mine) > 0 && wp(mine) > D * 1.1)) a.mode = 'asaltar';
    else if (ring) a.mode = 'cercar';
    else turnBack(a);
  }
}
function aiArmies(f) {
  const mine = owned(f);
  const navy = aiNaval(f, mine, day() / paceOf().t < persOf(f).calma);
  const dist = new Map(), qq = [];
  for (const p of mine) if (GEO.adj[p.id].some(n => n < NL && P(n).owner !== f)) { dist.set(p.id, 0); qq.push(p.id); }
  while (qq.length) { const id = qq.shift(); for (const n of GEO.adj[id]) if (n < NL && P(n).owner === f && !dist.has(n)) { dist.set(n, dist.get(id) + 1); qq.push(n); } }
  const port = mine.find(p => p.b.puerto);
  const claimed = new Map();
  for (const a of state.armies) if (a.f === f && a.path.length) { const d = a.path[a.path.length - 1]; claimed.set(d, (claimed.get(d) || 0) + armyPow(a.u)); }
  const idle = state.armies.filter(a => a.f === f && a.at !== null && a.gar == null && !a.path.length && !navy.has(a.id) && !trapped(a));
  const P_ = persOf(f), d = day() / paceOf().t, V = P_.val;
  const calm = d < P_.calma;
  let ops = 0; for (const a of state.armies) if (a.f === f && a.path.length) { const t = P(a.path[a.path.length - 1]); if (t.owner !== f) ops++; }
  const maxOps = Math.floor(1 + d * 0.6 * P_.agr);
  const care = P_.care || 1.6 - 0.35 * P_.agr;
  for (const a of idle) {
    const S = P(a.at);
    if (S.owner !== f && canAttack(f, S)) continue;                 // asediando
    if (armiesAt(S.id).some(b => hostile(f, b.f))) continue;           // en batalla
    const pw = power(a.u, null, 'atk', f) * vetMult(a), ap = Math.max(1, armyPow(a.u));
    const T = hostilePowerNear(S, f);
    const frFor = n => { let tn = 0; for (const b of armiesAt(n)) if (b.f !== 'neutral' && hostile(f, b.f)) tn += armyPow(b.u); let fr = Math.max(0, Math.min(1, 1 - Math.max(0, T - tn) / ap)); if (S.capital && T > tn) fr = Math.min(fr, 0.6); return fr; };
    // ciudad descontenta: deja soldados dentro hasta que se calme
    if (S.unr && S.owner === f) {
      const nd = unrNeed(S), oth = unrMen(S) - landN(a.u);
      if (oth < nd) { const b = count(a.u) > nd * 2 ? splitArmy(a, 1 - (nd - oth) / count(a.u)) : null; if (b) idle.push(b); continue; } // la parte nueva sale; la que ya estaba se queda
    }
    let best = null;
    // en el puerto con barcos: embarca lo que quepa
    if (!S.sea && shipN(a.u) >= 0.5 && landN(a.u) > capOf(a.u) + 0.01 && !has(f, 'embarque')) {
      const fr = capOf(a.u) / landN(a.u), u = zero(); for (const k of LANDU) { u[k] = a.u[k] * fr; a.u[k] -= u[k]; } for (const k of SHIPU) { u[k] = a.u[k]; a.u[k] = 0; }
      const b = newArmy(f, a.at, u); idle.push(b); continue;
    }
    const sail = canSail(f, a.u);
    if (pw >= 8 && !calm && ops < maxOps) {
      const prev = new Map([[S.id, 0]]), q = [S.id], wet = new Set(S.sea ? [S.id] : []), front = dist.size > 0, raid = RACE(f) === 'triton' || shipN(a.u) >= 0.5; // sin barcos, una tropa suelta solo cruza el mar por tierra neutral y si no le queda frontera en tierra: contra otro reino va la expedición (aiNaval)
      while (q.length) {
        const id = q.shift(), d = prev.get(id); if (d >= (sail ? 3.5 : 3)) continue;
        for (const n of GEO.adj[id]) {
          if (prev.has(n)) continue; const pr = P(n); if (!canEnter(f, a.u, pr) || !embarkOK(f, a.u, P(id), pr)) continue;
          prev.set(n, d + (pr.sea ? 0.75 : 1)); if (pr.sea || wet.has(id)) wet.add(n);
          if (canAttack(f, pr)) {
            if (!raid && wet.has(n) && (pr.owner !== 'neutral' || front)) continue;
            const D = defenseAt(pr, f) - (claimed.get(n) || 0) * 0.8;
            const need = Math.max(0, D) * care + 3, fr = d === 0 ? frFor(n) : frFor(-1);
            if (pw * fr > need && canTake(pr, a.eng || 0, count(a.u) * fr)) { const val = (pr.capital ? V.cap : 1) + (pr.ruin ? 0.5 : 0) + (pr.owner === 'neutral' ? V.neu : 0) + (DEPOSITS[n] ? V.dep : 0) + (n === VALCORONA ? V.valc || 0 : 0) + crownVal(f, n) + (pr.owner === 'umbral' ? V.umbral || 0 : 0) + (pr.coast ? V.coast || 0 : 0) + objVal(f, pr); const wk = isCity(pr) && walledUp(pr) ? (a.eng ? 1.4 : 0.8) : 1, sc = wk * val / (Math.max(0, D) + 5) / (d + 1); if (!best || sc > best.sc) best = { id: n, sc, fr }; }
          } else q.push(n);
        }
      }
    }
    if (best) {
      const army = best.fr >= 0.95 ? a : splitArmy(a, best.fr);
      if (army && orderMove(army, best.id)) { claimed.set(best.id, (claimed.get(best.id) || 0) + armyPow(army.u)); ops++; }
      continue;
    }
    const d = dist.get(S.id);
    if (S.sea) { // en el mar sin objetivo: vuelve a la costa propia más cercana
      const pr = new Map([[S.id, -1]]), q = [S.id]; let tgt = -1;
      while (q.length && tgt < 0) { const id = q.shift(); for (const n of GEO.adj[id]) { if (pr.has(n) || !canEnter(f, a.u, P(n))) continue; pr.set(n, id); if (n < NL && P(n).owner === f) { tgt = n; break; } q.push(n); } }
      if (tgt >= 0) orderMove(a, tgt); continue;
    }
    if (!dist.size && port && S.id !== port.id && landN(a.u) >= 3 && shipN(a.u) < 0.5) { orderMove(a, port.id); continue; }
    if (d > 0) {
      const next = GEO.adj[S.id].filter(n => P(n).owner === f && dist.get(n) === d - 1);
      if (next.length) orderMove(a, next[Math.floor(Math.random() * next.length)]);
    } else if (d === 0 && threatOn(S, f) < 5 && count(a.u) > 3) {
      const hot = GEO.adj[S.id].map(P).filter(q => q.owner === f && threatOn(q, f) >= 5);
      if (hot.length) { const part = splitArmy(a, 0.6); if (part) orderMove(part, hot[0].id); }
    }
  }
}

// ---------- Ciclo ----------
// Prestigio: lo que da puesto en el ranking y decide la partida desde el día 300
function prestige(f) {
  if (!state.factions[f] || !state.factions[f].alive) return 0;
  let v = 0, dry = 0; const tri = RACE(f) === 'triton';
  for (const p of state.provs) if (p.owner === f) { const v0 = v;
    v += 10 + (p.city ? 12 : 0) + (isCity(p) && has(f, 'u_coro') ? 3 : 0) + (p.capital ? 25 : 0) + (p.id === VALCORONA ? 40 : 0) + (p.ruin ? 8 : 0);
    v += (p.pop || 0) * 0.8 + 60 * WONDERS.filter(k => p.b[k]).length + 30 * ((p.b.supermuro || 0) + (p.b.supercuartel || 0) + (p.b.superastillero || 0));
    v += 3 * ((p.b.prod || 0) + (p.b.mercado || 0) + (p.b.muro || 0) + (p.b.puerto || 0));
    if (tri && p.terrain !== 'arrecife') dry += v - v0;
  }
  v -= dry * TRITON_DRY; // la tierra firme les da menos prestigio: nadando ocupan costas muy rápido y ganaban casi una de cada tres partidas
  v += 10 * Object.keys(state.factions[f].tech || {}).length;
  v += strength(f) / 8;
  if (state.opt && state.opt.esc) v += ESC_CAP * Math.max(0, capsHeld(f) - 1); // escaramuza: cada capital ajena vale mucho
  return Math.round(v);
}
function ranking() { return FIDS.filter(f => state.factions[f].alive).map(f => ({ f, pts: prestige(f), prov: owned(f).length, caps: state.provs.filter(p => p.capital && p.owner === f).length })).sort((a, b) => b.pts - a.pts); }
// Caminos a la victoria: conquista (todas las capitales), corona (Valcorona y el 40 %), prestigio (desde el día 300)
const CORONA_PCT = 0.4, UMBRAL_PCT = 0.35;
const coronaPct = f => has(f, 'u_coro') ? 0.3 : CORONA_PCT;
function victoryOf(f) {
  const caps = state.provs.filter(p => p.capital), N = NL;
  if (caps.every(p => p.owner === f)) return 'conquista';
  if (f !== 'umbral' && P(VALCORONA).owner === f && owned(f).length >= Math.ceil(N * coronaPct(f))) return 'corona';
  if (f === 'umbral' && owned(f).length >= Math.ceil(N * UMBRAL_PCT)) return 'ceniza';
  return null;
}
// ---------- Escaramuza (Emiliano 2026-12-20): partida corta de 10 días para terminar en una sentada ----------
const ESC_DAY = 10, ESC_CAP = 60;
const isEsc = () => !!(state && state.opt && state.opt.esc);
// el reloj arranca siempre a ×4: a ×1 la primera marcha tarda cinco minutos y parecía que no pasaba nada (Emiliano 2026-12-24)
const startSpeed = () => 4;
// Desde Nueva partida (Emiliano 2026-12-21) la escaramuza se elige con reino y dificultad; «Otra escaramuza» repite esa elección
let lastEsc = null;
function quickGame(pick, dif) {
  if (typeof pick !== 'string') { pick = lastEsc ? lastEsc.pick : 'random'; dif = lastEsc ? lastEsc.dif : null; }
  if (playing && !NET && state && !state.over) { state.speed = 0; save(); if (window.ONLINE && window.ONLINE.saveNow) window.ONLINE.saveNow(state); }
  if (NET && window.MP) window.MP.leave();
  let n = 0; try { n = +(localStorage.getItem('vm_esc_n') || 0); localStorage.setItem('vm_esc_n', String(n + 1)); } catch (e) { }
  const pool = BASE_FIDS.filter(f => f !== 'umbral'), real = pool.includes(pick) ? pick : pool[Math.floor(Math.random() * pool.length)];
  lastEsc = { pick, dif };
  const opt = { fog: false, hidden: false, tut: false, obj: false, mode: 'single', sp: 'real', turnH: TURN_HOURS, pace: 'rapida', dif: DIFS[dif] ? dif : n ? (lastDif || 'medio') : 'facil', realms: 4, esc: 1 };
  rebuildWorld(newSeed(), () => {
    seedUsed = true; newGame(real, opt, []); state.gid = newGid(); state.speed = 0; VIS = null; visKey = '';
    showCapPick(real); toast(pool.includes(pick) ? `${_t("Escaramuza con ")}${F[real].name}` : `${_t("Escaramuza: el destino te da ")}${F[real].name}`);
  });
}
// ---------- «Jugar ya» (Emiliano 2026-12-24): quien abre el juego por primera vez entra directo a una escaramuza fácil con tutorial, sin elegir nada ----------
const PLAYED = 'vm_played';
const markPlayed = () => { try { localStorage.setItem(PLAYED, '1'); } catch (e) { } };
// nunca jugó en este navegador: ni la marca nueva ni rastros de versiones anteriores
const isNewbie = () => { try { return ![PLAYED, 'vm_esc_n', 'vm_ach', 'vm_tips', 'vm_tut_never', SAVE].some(k => localStorage.getItem(k)); } catch (e) { return false; } };
const quickSeed = () => seedWithLayout(Math.random(), 'pangea') >>> 0; // un solo continente: la primera aldea siempre queda cerca y por tierra
function quickStart() {
  if (NET && window.MP) window.MP.leave();
  try { localStorage.setItem('vm_esc_n', String(+(localStorage.getItem('vm_esc_n') || 0) + 1)); } catch (e) { }
  lastEsc = null;
  const f = 'aldric', opt = { fog: false, hidden: false, tut: true, obj: false, mode: 'single', sp: 'real', turnH: TURN_HOURS, pace: 'rapida', dif: 'facil', realms: 4, esc: 1, quick: 1 };
  const go = () => {
    seedUsed = true; newGame(f, opt, []); state.gid = newGid(); VIS = null; visKey = '';
    const os = capOptions(f), o = os.find(x => x.tag === 'corazon') || os[0]; setCapital(f, o.p.id, o.tag);
    playing = true; state.tut = { i: 0, did: {} }; selProv = -1; selArmy = -1; tab = ''; tintDirty = true; lastLogLen = -1; updateFog(true); camHome(); beginGame();
  };
  // el mundo que ya se generó al abrir el juego sirve si es de un solo continente: así se entra al instante
  if (!seedUsed && layoutOf(WSEED) === 'pangea' && !isHugeSeed(WSEED)) go(); else rebuildWorld(quickSeed(), go);
}
// ---------- Desafío del día (Emiliano 2026-12-20): el mismo mapa, reino y rivales para todos cada día ----------
// Reglas de escaramuza (10 días, gana el prestigio). Puntaje = tu prestigio al final. Con cuenta suma al ranking del día
// y la primera partida terminada de cada día da créditos según la racha (10 a 30). Tabla daily_scores, funciones reto_*.
const retoDay = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // hora de Argentina
function retoCfg(k) {
  let h = 2166136261; for (const c of 'valdmora-reto-' + k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = mulberry32(h >>> 0), pool = BASE_FIDS.filter(f => f !== 'umbral'), f = pool[Math.floor(r() * pool.length)];
  const types = WORLD_PICK.filter(t => t !== 'globo'), type = types[Math.floor(r() * types.length)], seed = seedWithLayout(r(), type) >>> 0;
  const rest = pool.filter(x => x !== f); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return { k, f, type, seed, foes: rest.slice(0, 2), out: rest.slice(2) };
}
const retoLocal = () => { try { return JSON.parse(localStorage.getItem('vm_reto') || '{}'); } catch (e) { return {}; } };
function retoLocalSave(k, score) { const o = retoLocal(); o[k] = Math.max(o[k] || 0, score); const ks = Object.keys(o).sort().slice(-60), n = {}; for (const x of ks) n[x] = o[x]; try { localStorage.setItem('vm_reto', JSON.stringify(n)); } catch (e) { } }
function retoLocalStreak(k) { const o = retoLocal(); let d = new Date(k + 'T12:00:00Z'), n = 0; if (o[k] == null) d = new Date(d - 864e5); while (o[d.toISOString().slice(0, 10)] != null) { n++; d = new Date(d - 864e5); } return n; }
const retoCredits = streak => 10 + 5 * Math.min(Math.max(streak, 1) - 1, 4);
function startReto() {
  const c = retoCfg(retoDay());
  if (playing && !NET && state && !state.over) { state.speed = 0; save(); if (window.ONLINE && window.ONLINE.saveNow) window.ONLINE.saveNow(state); }
  if (NET && window.MP) window.MP.leave();
  const opt = { fog: false, hidden: false, tut: false, obj: false, mode: 'single', sp: 'real', turnH: TURN_HOURS, pace: 'rapida', dif: 'medio', realms: 4, esc: 1, reto: c.k, outFix: c.out };
  rebuildWorld(c.seed, () => { seedUsed = true; newGame(c.f, opt, []); state.gid = newGid(); state.speed = 0; VIS = null; visKey = ''; showCapPick(c.f); toast(`${_t("Desafío del día: ")}${F[c.f].name}`); });
}
async function retoTop(k) { try { const r = await window.ONLINE.sb.rpc('reto_top', { p_day: k }); return r.error ? null : r.data; } catch (e) { return null; } }
function retoTopHtml(d) {
  if (!d) return _t('<p class="hint">No se pudo cargar el ranking del día.</p>');
  if (!d.top.length) return _t('<p class="hint">Todavía nadie terminó el desafío de hoy. ¡Sé el primero!</p>');
  const av = x => window.ONLINE && window.ONLINE.avaHtml ? window.ONLINE.avaHtml(x.avatar, x.avatar_bg, 'sm') : '';
  return `${_t("<table class=\"rank\"><thead><tr><th>#</th><th>Jugador</th><th>Puntos</th><th></th></tr></thead><tbody>")}${d.top.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.º</td><td class="rkname">${av(x)}${esc(x.name || _t('Anónimo'))}</td><td><b>${x.score}</b></td><td>${x.win ? '★' : ''}</td></tr>`).join('')}</tbody></table>${d.mine && d.mine.rank > d.top.length ? `${_t("<p class=\"hint\">Vas <b>")}${d.mine.rank}.º</b> de ${d.total}${_t(" con ")}${d.mine.score}${_t(" puntos.</p>")}` : ''}`;
}
function showReto(back) {
  const c = retoCfg(retoDay()), loc = retoLocal()[c.k], user = window.ONLINE && window.ONLINE.user;
  const ov = subScreen(_t('Desafío del día'), `<div class="retopage"><div class="retohead">${PORTRAIT[c.f] ? `<img class="retopic" src="${PORTRAIT[c.f]}" alt="" draggable="false">` : `<span class="shield" style="background:${rgb(c.f)}">${embSvg(c.f)}</span>`}${_t("\n    <div><p class=\"lede\">Hoy juegas con <b>")}${esc(F[c.f].name)}${_t("</b> contra ")}${c.foes.map(f => esc(F[f].name)).join(', ')}${_t(" y la Hueste de Umbral.</p>\n    <p>")}${esc(WORLD_N[c.type] || '')}${_t(" · 10 días · ritmo rápido. Gana el reino con más prestigio; cada capital enemiga suma +")}${ESC_CAP}${_t(". Tu puntaje es tu prestigio al final.</p>\n    <p class=\"hint\">El mismo mapa y los mismos rivales para todos. Cambia cada día a medianoche (hora de Argentina).</p></div></div>\n    <div class=\"retostats\"><div><b>")}${loc != null ? loc : '–'}${_t("</b><small>Tu mejor hoy</small></div><div><b id=\"retoStreak\">")}${retoLocalStreak(c.k)}${_t("</b><small>Días seguidos</small></div><div><b id=\"retoCr\">+")}${retoCredits(retoLocalStreak(c.k) + (loc != null ? 0 : 1))}</b><small>${user ? _t('Créditos al terminar') : _t('Créditos (con cuenta)')}</small></div></div>
    <div class="btns retogo"><button class="btn" id="retoGo">${loc != null ? _t('Jugar otra vez') : _t('Jugar el desafío')}${_t("</button></div>\n    <h4>Ranking de hoy</h4><div id=\"retoTop\">")}${window.ONLINE ? _t('<p class="hint">Cargando…</p>') : _t('<p class="hint">El ranking del día funciona en valdmora.com.</p>')}</div></div>`, 'retoscr', typeof back === 'function' ? back : null);
  ov.querySelector('#retoGo').addEventListener('click', () => { SND.play('click'); startReto(); });
  if (window.ONLINE) retoTop(c.k).then(d => {
    const el = ov.querySelector('#retoTop'); if (!el || !document.body.contains(el)) return; el.innerHTML = retoTopHtml(d);
    if (d && user) { const s = Math.max(d.streak || 0, retoLocalStreak(c.k)), played = !!d.mine || loc != null; ov.querySelector('#retoStreak').textContent = s; ov.querySelector('#retoCr').textContent = played ? '✓' : '+' + retoCredits(s + 1); if (played) ov.querySelector('#retoCr').nextElementSibling.textContent = _t('Créditos de hoy cobrados'); }
  });
}
// al terminar un desafío: se anota el puntaje (una vez por partida) y se muestra el ranking del día
function retoEnd(ov) {
  const k = state.opt && state.opt.reto; if (!k || NET) return;
  const card = ov.querySelector('.card'); if (!card) return;
  const score = prestige(state.player), user = window.ONLINE && window.ONLINE.user, cheat = !!state.god;
  const first = !state.retoSent; state.retoSent = true;
  if (first && !cheat) retoLocalSave(k, score);
  const box = document.createElement('div'); box.className = 'retoend';
  box.innerHTML = `${_t("<h3>Desafío del día · ")}${esc(k.split('-').reverse().slice(0, 2).join('/'))}${_t("</h3><p class=\"lede\">Puntaje: <b>")}${score}</b></p><p class="hint" id="retoRes">${cheat ? _t('Con superpoderes el puntaje no cuenta.') : !user ? _t('Entra con tu cuenta para sumar al ranking del día y cobrar créditos por racha.') : first ? _t('Anotando…') : ''}</p><div id="retoTopEnd"></div>`;
  card.insertBefore(box, card.querySelector('.btns'));
  (async () => {
    let res = null;
    if (first && user && !cheat && !window.VALD_PRE) { try { const r = await window.ONLINE.sb.rpc('reto_submit', { p_day: k, p_score: score, p_win: !!(state.over && state.over.win), p_f: state.player }); res = r.error ? { err: r.error.message } : r.data; } catch (e) { res = { err: String(e) }; } }
    const el = box.querySelector('#retoRes');
    if (res && el) el.innerHTML = res.err ? (/dia_invalido/.test(res.err) ? _t('Este desafío ya cerró: el puntaje no entra al ranking.') : _t('No se pudo anotar el puntaje.')) : `${_t("Vas <b>")}${res.rank}.º</b> de ${res.total}${_t(" hoy · racha de <b>")}${res.streak}</b> ${res.streak === 1 ? _t('día') : _t('días')}${res.credits ? ` · +${res.credits}${_t(" créditos")}` : ''}${_t(". Mañana hay otro.")}`;
    if (window.METR && res && !res.err) METR.ev('reto_ok', { rank: res.rank, streak: res.streak, cr: res.credits });
    { const sk = res && !res.err ? res.streak : retoLocalStreak(k); if (sk >= 3) achGive('racha3'); if (sk >= 7) achGive('racha7'); }
    if (res && !res.err && window.ONLINE.loadWallet) window.ONLINE.loadWallet();
    if (window.ONLINE && user) { const d = await retoTop(k), t = box.querySelector('#retoTopEnd'); if (t) t.innerHTML = retoTopHtml(d); }
  })();
}
// ---------- El reino sigue sin ti (Emiliano 2026-12-20, plan para que los jugadores vuelvan) ----------
// Partida de un jugador en tiempo real con opt.live: al volver, el mundo avanza 1 día de juego por cada hora real
// que no estuviste (tope 3 días). Mientras tanto tus provincias van en gestión automática y tus ejércitos quedan donde los dejaste.
const LIVE_RATE = 24, LIVE_MAX = 72, LIVE_MIN_AWAY_H = 0.25;
function liveHours(st) {
  if (!st || !st.opt || !st.opt.live || st.over || NET || st.opt.sp === 'turns' || (st.opt.mode && st.opt.mode !== 'single')) return 0;
  const away = (Date.now() - (st.savedAt || Date.now())) / 36e5; if (!(away >= LIVE_MIN_AWAY_H)) return 0;
  return Math.min(LIVE_MAX, Math.round(away * LIVE_RATE * 10) / 10);
}
function liveCatchUp(done) {
  const hrs = liveHours(state); if (!hrs) { done && done(); return; }
  const me = state.player, ov = document.getElementById('overlay');
  const troops = () => state.armies.filter(a => a.f === me).reduce((s, a) => s + count(a.u), 0);
  const snap = () => ({ n: owned(me).length, c: owned(me).filter(isCity).length, t: troops(), res: { ...state.factions[me].res }, b: (state.battles || []).length });
  const before = snap(), logN = state.logN || 0, t0 = state.time, autoOff = owned(me).filter(p => !p.auto).map(p => p.id);
  for (const p of owned(me)) p.auto = true;
  ov.innerHTML = `${_t("<div class=\"card livecard\"><h1>Mientras no estabas</h1><p class=\"lede\">Pasan ")}${Math.round(hrs / 24 * 10) / 10}${_t(" días en Valdmora…</p><div class=\"livebar\"><i id=\"liveBar\"></i></div></div>")}`; ov.hidden = false;
  const steps = Math.ceil(hrs / STEP); let k = 0;
  const chunk = () => {
    const end = Math.min(steps, k + 40);
    try { for (; k < end && !state.over; k++) stepSim(false, true); } catch (e) { console.error(e); k = steps; }
    const bar = document.getElementById('liveBar'); if (bar) bar.style.width = Math.round(k * 100 / steps) + '%';
    if (k < steps && !state.over) { setTimeout(chunk, 0); return; }
    for (const id of autoOff) { const p = P(id); if (p && p.owner === me) p.auto = false; }
    state.savedAt = Date.now(); tintDirty = true; lastLogLen = -1;
    const after = snap(), days = Math.round((state.time - t0) / 24 * 10) / 10;
    const news = state.log.filter(e => e.n > logN && (e.cls === 'bad' || e.cls === 'good' || e.text.includes(F[me].name) || owned(me).some(q => e.text.includes(q.name)))).slice(-8).reverse();
    addLog(`${_t("Pasaron ")}${days}${_t(" días mientras no estabas. Tus provincias se gestionaron solas.")}`, 'me');
    const d = (a, b) => b - a, sg = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v));
    const rows = [[_t('Provincias'), before.n, after.n], [_t('Ciudades'), before.c, after.c], [_t('Tropas'), Math.round(before.t), Math.round(after.t)]];
    const res = RES.filter(r => Math.abs(d(before.res[r] || 0, after.res[r] || 0)) >= 1).map(r => `${ico(r)}${sg(d(before.res[r] || 0, after.res[r] || 0))}`).join(' ');
    if (window.METR) METR.ev('live', { h: Math.round(hrs), dn: d(before.n, after.n), over: state.over ? 1 : 0 });
    if (state.over) { save(); done && done(); return; }
    ov.innerHTML = `${_t("<div class=\"card livecard\"><h1>Mientras no estabas</h1><p class=\"lede\">Pasaron ")}${days}${_t(" días en Valdmora.</p>\n      <table class=\"rank\"><tbody>")}${rows.map(([k2, a, b]) => `<tr><td>${k2}</td><td>${a} → <b>${b}</b></td><td class="${b < a ? 'neg' : b > a ? 'pos' : ''}">${sg(b - a)}</td></tr>`).join('')}${res ? `${_t("<tr><td>Recursos</td><td colspan=\"2\">")}${res}</td></tr>` : ''}${after.b > before.b ? `${_t("<tr><td>Batallas</td><td colspan=\"2\">")}${after.b - before.b}</td></tr>` : ''}</tbody></table>
      ${news.length ? `${_t("<h4>Lo que pasó</h4><ul class=\"livenews\">")}${news.map(e => `<li class="${e.cls}">${esc(e.text)}</li>`).join('')}</ul>` : ''}${_t("\n      <div class=\"btns\"><button class=\"btn\" id=\"liveOk\">Volver a mi reino</button></div></div>")}`;
    ov.querySelector('#liveOk').addEventListener('click', () => { SND.play('click'); ov.hidden = true; renderAll(); achGive('superviviente'); });
    save(); done && done(true);
  };
  setTimeout(chunk, 30);
}
let liveHiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { liveHiddenAt = Date.now(); return; }
  if (bgRan) { liveHiddenAt = 0; return; } // el juego siguió corriendo en segundo plano: no hay nada que ponerse al día
  if (!liveHiddenAt || !playing || NET || !state || !state.opt || !state.opt.live || state.over || !document.getElementById('overlay').hidden) return;
  if (Date.now() - liveHiddenAt < LIVE_MIN_AWAY_H * 36e5) return;
  state.savedAt = liveHiddenAt; liveHiddenAt = 0; liveCatchUp();
});
// ---------- Logros y dinastía (Emiliano 2026-12-20, plan para que los jugadores vuelvan) ----------
// Se detectan en el juego, se guardan en el navegador y, con cuenta, en Supabase (ach_unlock paga cada uno una vez).
const ACH = [
  { id: 'primera_sangre', n: _t('Primera sangre'), d: _t('Conquista tu primera provincia'), cr: 5 },
  { id: 'tutorial', n: _t('Aprendiz'), d: _t('Completa el tutorial'), cr: 10 },
  { id: 'primera_victoria', n: _t('Primera victoria'), d: _t('Gana una partida'), cr: 20, ep: _t('el Victorioso') },
  { id: 'escaramuza', n: _t('Escaramuzador'), d: _t('Gana una escaramuza'), cr: 10 },
  { id: 'reto', n: _t('Retador'), d: _t('Termina un desafío del día'), cr: 5 },
  { id: 'racha3', n: _t('Constante'), d: _t('Termina el desafío 3 días seguidos'), cr: 15 },
  { id: 'racha7', n: _t('Incansable'), d: _t('Termina el desafío 7 días seguidos'), cr: 40, ep: _t('el Incansable') },
  { id: 'corona', n: _t('Coronado'), d: _t('Gana por la corona'), cr: 25, ep: _t('el Coronado') },
  { id: 'conquista', n: _t('Conquistador'), d: _t('Gana por conquista'), cr: 40, ep: _t('el Conquistador') },
  { id: 'objetivo', n: _t('Conspirador'), d: _t('Gana con tu objetivo secreto'), cr: 25, ep: _t('el Astuto') },
  { id: 'prestigio', n: _t('Ilustre'), d: _t('Gana por prestigio'), cr: 25, ep: _t('el Ilustre') },
  { id: 'tres_capitales', n: _t('Rompemurallas'), d: _t('Ten 3 capitales a la vez'), cr: 20, ep: _t('Rompemurallas') },
  { id: 'diez_ciudades', n: _t('Señor de ciudades'), d: _t('Gobierna 10 ciudades'), cr: 20, ep: _t('el Constructor') },
  { id: 'maravilla', n: _t('Maravilla'), d: _t('Termina una maravilla'), cr: 20 },
  { id: 'veterano', n: _t('Veterano'), d: _t('Termina 10 partidas'), cr: 30, ep: _t('el Veterano') },
  { id: 'umbral', n: _t('Ceniza'), d: _t('Gana con la Hueste de Umbral'), cr: 40, ep: _t('Señor de la Ceniza') },
  { id: 'superviviente', n: _t('El trono te espera'), d: _t('Vuelve a un reino que siguió sin ti'), cr: 5 },
];
// medallas de los logros (Gemini de Emiliano, 2026-12-22)
const ACHIMG = {bloqueado:'data:image/webp;base64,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bWF0amltYWdlL3dlYnBqaW5zdGFuY2VJRHgseG1wOmlpZDplNDA2YTEyZi1hYzI1LTRlZTEtYWZkZi01Mjk4YjY5ZTAzOTZscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNo5NiAmB4Jmv2tECD7lXN9ngAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg/TGeRM3WA8JiSLuefojokSFts7MLN3vNUqQdSs4yiKakZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaJ+AVmwhWr3DoUPTcwuag2YAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIOBLhgzO+6WF0RWTKoy0P5NU4lcs12R43a5lObnM1sL8ZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GReSZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmVhODBkMTNmLTlhMjgtNDMyMy1iZmZmLTljZjRiNTJlNTA1Ny9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjRkOTcxMjhmLTMwNDYtNDY4Yy1hMDNjLWViMmJlNDk2ODU1NnJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCD9MZ5EzdYDwmJIu55+iOiRIW2zsws3e81SpB1KzjKIpqJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFgg3/vDmSKlQ6X0FiyLi+OJgLR8g8p/Ld7kj4ZhQ1t2/w2iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggEL2OWhlPO9n1k6sOWlVyOAjxJsu7ULpEq8beYrBheYh0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQOxXFfb7exjomf8JqMHuqjotn96m/5kz8Dr/mmbibf6vhr4mH/4H9M1aqaFUlslynUBp+HecLQilqVDhrxMLJhoA',conquista:'data:image/webp;base64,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MnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2gyyekPRglPoaNHZF4EIu4aAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6NWM4OWY2YTEtNjMyMS00M2U3LThiM2MtYmY5OGZkNmE3NGZmbHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaHxqOmLPbWYAde+NFIe7m20AAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIGAGhIKzK+hf2zKXu1G3ljoYovjJ8eqEffEeGfPiUPyCpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2ik5uMtc/9ne8JJfhrTLqgNAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCC/cO/qu6kUrmTHOVW9WhOWiefQvnoF++qSOSBM9TgjlGRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkXzGZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxNjkxNTE2YS1jYTE5LTRmOWYtOTAzMC1kYTM0NzFkYTdmMmQvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDo1YjFjNDcxNS1lYzJlLTRlNTktOGZmOC00MDVjYjEyZjVjZTdyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggYAaEgrMr6F/bMpe7UbeWOhii+Mnx6oR98R4Z8+JQ/IKiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYICYf6UWnJEt75MoppVWS7domRF2Rc78jRjiQXqCQ4+wNomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIOw2IZ0WxsSO6jv9Yil3Ssm3wtkcOkVXqjqlaK6hNLPfdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEDdnCblM3xK3K/GseK+LwUhzh6PC+ShWK8EOH1zbQFCPcq//Ub2H6sI7ZpOB3IQg3e16LVyuEe2dB4a7vyiyjDtAA==',corona:'data:image/webp;base64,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jXH7Zuxe7etf0PelzwkjOvbH/gsrFdEfl0NKq4Vja6BTQ+Zb7SJlgUP067qZsKsHrzh2iQlPCwPgtUwxO0PmHhnsX03ZBfu8y8rJKjqs2R64pdxE2ln4BULRga2A1iLp/aoSB85pjFUgFJoxIdtgWQJdialqixcD0RHdSQhwrDJVBV2Wrp3gq4X6FhRNJLIubF3yAKo+oAHg0rkAAABDMlBBfxYAAAAAFn9qdW1iAAAAHmp1bWRjMnBhABEAEIAAAKoAOJtxA2MycGEAAAAWWWp1bWIAAABHanVtZGMybWEAEQAQgAAAqgA4m3EDdXJuOmMycGE6MWQ4ZjlkODktOWMyZS00MTk5LTlmMTAtYmNlYjhkNDUxMmU2AAAAA5RqdW1iAAAAKWp1bWRjMmFzABEAEIAAAKoAOJtxA2MycGEuYXNzZXJ0aW9ucwAAAAC5anVtYgAAAERqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2hj0bhEuzbVDGu1oN+APhC7AAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6MDNiZDU2MzAtZWE2ZC00ZWJkLTg1NGUtOWFiODc4ZWZiNTg4bHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaLvYxDWB2vAERSXhjKHCLkcAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIElG2q04dw2zCA0365v6HJbNTFZ2xWPXnkQveyIwV7SZpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2jWK75vH4bVuzCwlX2nh4MbAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCA119kDy7/hl4teu7p+loURezPgQPZApPPZRIJBxlIRn2RuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkZOmZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxZDhmOWQ4OS05YzJlLTQxOTktOWYxMC1iY2ViOGQ0NTEyZTYvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDpiZDY1N2VmZC1kNDFhLTRiMDgtYWIxMC1hNWNkZmJiZDhjNjNyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggSUbarTh3DbMIDTfrm/ocls1MVnbFY9eeRC97IjBXtJmiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIAZxjenfSGYYNfH86fNlIgk2Htw+284POJdGGeyaB4WSomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIF/AmIWSQ9f7eG6ZDqs6vm2P81ot9W/qUPd05rrtvkDPdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WECm5D5Mp9iq0gw7aJ98i/6QEupMlFD7zGWmpX8ZtsjCxKOO6OHcQbQ9phgX+0+9Vr0tTD3YdmixbzjtbeRYT29MAA==',diez_ciudades:'data:image/webp;base64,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anBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg6OyH+ekxJLA9pXHEgQJLlvlwIg6pb9y5AwdQYwV8KHakZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaFAh34q9soGd0l8Osu7HdmwAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYILrKuCcy83gz/OtdkSoFpZsOvds+IdPXIZ8skisgpnvcZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRpKZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjJiYThjZTU1LWMyYTMtNDc5Yy1iNGRiLWE4ZjBiY2RiM2ZjMS9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmEyOGQxNGEyLTFkZDctNDgxMS1hZWFkLThmMTc5NTYzMTU1YnJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCDo7If56TEksD2lccSBAkuW+XAiDqlv3LkDB1BjBXwodqJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggTqUn7OOngdKuxQWKS8nxLJtLeaMzNum4lch7rmqwU5WiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggP6HCX8tDZNCEbgBwKP1McRWSdy07e+HrIvH5GzEHFA10Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQC+n5O9NyHqlcL9Z8uxlUC+m7gA8mBRZU9s7PUKA0bbsMaOryqYxGpxaAYByBw7YK/omI99JE3tOHA7n92MSTQQA',escaramuza:'data:image/webp;base64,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YWEzZjZiOTljbHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaIRlp+iOjspGtb5MKqz6fCsAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIIRuQWl4DSaagof0lTGkAcxAdY8NiWhWpUOmNd7IB1tQpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2jKlA9hlPUzLq14Al2hmLxYAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCAW+pM7bzBW0t1ATFscX/BRWSpXh1C49vTGX9aPeQAXnmRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkXVGZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTplYjEyMDZjNy03MmU5LTQ2YzgtYjZkYS00Yzg0ZGUwYThiODcvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDo3YjlmMjExNC1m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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEAMHAtqMoQmwbKLJgAb+N0Y1bxpfWiQCYWjsEf7T1/+KFoy5yeLJYqp8K29MQYQYK+VMpXtCxPFMN9wH1NXdu+UAA==',maravilla:'data:image/webp;base64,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ABEAEIAAAKoAOJtxA2MycGEAAAAWWWp1bWIAAABHanVtZGMybWEAEQAQgAAAqgA4m3EDdXJuOmMycGE6YTlhY2Q2NGMtYmRlMC00NTdkLWEyNzgtMzZiYTk4M2MxNDJmAAAAA5RqdW1iAAAAKWp1bWRjMmFzABEAEIAAAKoAOJtxA2MycGEuYXNzZXJ0aW9ucwAAAAC5anVtYgAAAERqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2iSoAVGv+3GgaJFWKLVDegtAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6OTJjN2I5M2ItNmNiZS00YmJjLTgwNzQtNDY5NjcwMTZkMjg5bHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaEQf562us4qHnkJnpnGmulgAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIGrL7IyoM6FzTSWTDsOsTkAGLKkQfB+bJ4cY8dkopac4pGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2iYNGRSfCCTBjsOOgn4bMrJAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCDXkdonqNfxL6DG0zoMf2d9+aU/lea5IZIAduHrKYRHB2RuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkYgGZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTphOWFjZDY0Yy1iZGUwLTQ1N2QtYTI3OC0zNmJhOTgzYzE0MmYvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDozYWYxMWE1OS04YjRhLTQ1YmQtYWRjNi04YWM0ZTYwZTdkOWNyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggasvsjKgzoXNNJZMOw6xOQAYsqRB8H5snhxjx2SilpziiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIMdG+JV9rQqvqWdHrRWAzeSbRk1zZItMbAI0Y0k7nPxTomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIP05mnQTHjjbJpa4bq1095Dt3HPm1cyYHLwEEta/XVXpdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEBYxGjwyo/kmzXmCU3wq0KNxWzZNbGB/4G/f/F0mJpK5P7QSEwXE/FYVa0G9Htx5psW4RzibrD5z/yEF3bm7gImAA==',objetivo:'data:image/webp;base64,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QzJQQX8WAAAAABZ/anVtYgAAAB5qdW1kYzJwYQARABCAAACqADibcQNjMnBhAAAAFllqdW1iAAAAR2p1bWRjMm1hABEAEIAAAKoAOJtxA3VybjpjMnBhOjJiMWY4NjlmLTEwZjQtNDY1My1hNjQ4LTE4ZmEyNGYyNmUxZAAAAAOUanVtYgAAAClqdW1kYzJhcwARABCAAACqADibcQNjMnBhLmFzc2VydGlvbnMAAAAAuWp1bWIAAABEanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5pbmdyZWRpZW50LnYzAAAAABhjMnNoS7bAofqY79vFV/4Bvw6uVwAAAG1jYm9yo2lkYzpmb3JtYXRqaW1hZ2Uvd2VicGppbnN0YW5jZUlEeCx4bXA6aWlkOjQ0ZTFiOTY3LTRmOWQtNDg5Yi1iOTJlLWZhZDQ4NTMxNWQ4N2xyZWxhdGlvbnNoaXBocGFyZW50T2YAAAHianVtYgAAAEFqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmFjdGlvbnMudjIAAAAAGGMyc2ipUdeuwvjpbZgPAcUJfMfOAAABmWNib3KiZ2FjdGlvbnOComZhY3Rpb25rYzJwYS5vcGVuZWRqcGFyYW1ldGVyc6FraW5ncmVkaWVudHOBomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCDIp2ypai2zdLWd6mg7Zc/tF9j1zAgkDXj67E0hOjFZuqRmYWN0aW9ueB1jb20uYW50aHJvcGljLmNsYXVkZS5wcm92aWRlZGpwYXJhbWV0ZXJzoXgfY29tLmFudGhyb3BpYy5vcmlnaW4tY29uZmlkZW5jZWd1bmtub3dua2Rlc2NyaXB0aW9ueGZDbGF1ZGUgcHJvdmlkZWQgdGhpcyBmaWxlIGF0IHRoZSByZXF1ZXN0IG9mIGEgdXNlciBhbmQgbWF5IGhhdmUgY3JlYXRlZCBvciBtb2RpZmllZCB0aGUgZmlsZSBjb250ZW50cy5tc29mdHdhcmVBZ2VudKFkbmFtZWZDbGF1ZGVyYWxsQWN0aW9uc0luY2x1ZGVk9QAAAMhqdW1iAAAAQGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaGFzaC5kYXRhAAAAABhjMnNo0QoXm7bCtwgAfmvdW8wlhAAAAIBjYm9ypWNhbGdmc2hhMjU2Y3BhZEwAAAAAAAAAAAAAAABkaGFzaFggEhfbSiiqFb9OKxfqbZeRiGPQkauKp7z7Af4ypiGPvSlkbmFtZW5qdW1iZiBtYW5pZmVzdGpleGNsdXNpb25zgaJlc3RhcnQZGJxmbGVuZ3RoGRaHAAACPmp1bWIAAAAnanVtZGMyY2wAEQAQgAAAqgA4m3EDYzJwYS5jbGFpbS52MgAAAAIPY2JvcqVjYWxnZnNoYTI1NmlzaWduYXR1cmV4TXNlbGYjanVtYmY9L2MycGEvdXJuOmMycGE6MmIxZjg2OWYtMTBmNC00NjUzLWE2NDgtMThmYTI0ZjI2ZTFkL2MycGEuc2lnbmF0dXJlamluc3RhbmNlSUR4LHhtcDppaWQ6NGJhYzRhZjUtYWNlZS00MmRjLWEzODUtMDc2Njg0NDg4MzdhcmNyZWF0ZWRfYXNzZXJ0aW9uc4OiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIMinbKlqLbN0tZ3qaDtlz+0X2PXMCCQNePrsTSE6MVm6omN1cmx4KnNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuYWN0aW9ucy52MmRoYXNoWCCGdZ4XXW5Rhpsp2eJgfHQ4oX/TolmNnEnjXbT04dMPIaJjdXJseClzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmhhc2guZGF0YWRoYXNoWCCeEJV25OcmBpSXT/H8G9IrkwIDBGPnsXeaUUZ7Vb4G3HRjbGFpbV9nZW5lcmF0b3JfaW5mb6NkbmFtZW9BbnRocm9waWMgRmlsZXNndmVyc2lvbmUxLjAuMGtzcGVjVmVyc2lvbmUyLjQuMAAAEDhqdW1iAAAAKGp1bWRjMmNzABEAEIAAAKoAOJtxA2MycGEuc2lnbmF0dXJlAAAAEAhjYm9y0oRZAhKiASYYIVkCCjCCAgYwggGNoAMCAQICFEDloAruwjnQvriD+gZCBT1nVRMAMAoGCCqGSM49BAMDMEkxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMS4wLAYDVQQDEyVBbnRocm9waWMgQ29udGVudCBDcmVkZW50aWFscyBSb290IENBMB4XDTI2MDgwNzE4NDM1NloXDTI4MDgwNjE5NDM1NlowRDEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxKTAnBgNVBAMTIEFudGhyb3BpYyBDbGF1ZGUgQ29udGVudCBTaWduaW5nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmHoKa8tQGAUU1TS9QqU5W0Tp2N3XsvlK7BfQt6YWKwEzd2R3/dzKPEUDdCjlLjp9fT+KFjRVnuZ9v0oXvTe3k6NYMFYwDgYDVR0PAQH/BAQDAgeAMBUGA1UdJQQOMAwGCisGAQQBg+heAgEwDAYDVR0TAQH/BAIwADAfBgNVHSMEGDAWgBTOUeIEgU5kWyP448TPmj6cwddcwjAKBggqhkjOPQQDAwNnADBkAjAxcx0UngF60stVjs5G4T2eiptsBk5mf9oCtfJPAUBl8qs/PEXa8+gk1/X5QJ2DVcYCMHBfXN31YapiSqYvlIWrDVDJKOvXMl+kkz37Wt0PBI8sw486Mq6JeOhT+lRR4b1HCaFjcGFkWQ2eAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9lhAB1tRHzN4o0/AO0CL928xODX0WN9opCazSUO18BGy4LLHdFbdjiEamrbNVX03MawNlUGmOyXtCeM0VF9888q72QA=',prestigio:'data:image/webp;base64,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AAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaEgkcRpqufpwgyOum5IT9c4AAABtY2JvcqNpZGM6Zm9ybWF0amltYWdlL3dlYnBqaW5zdGFuY2VJRHgseG1wOmlpZDpiMDA0YzU0NC1hZDY1LTRiOWQtYjdhOC01NTAwMDFkMzljNzhscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNoSX4Vrcn2ha3jHEF4o5GnDQAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggT9r5+OGPYHPMONhAfuIoYxyaJ9axrllxaJrZ2/uD/uqkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaHA3L30UA1thrJ4jYpopPdIAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIBCTqZWsMc3FiS2+aQM9stLhJRDuB8Ow2RPVE3TGcGz1ZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRtqZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmNkNWQxNDYzLTMxOTUtNDgwYS04NDRmLTlhNjY4MjkyM2NmNi9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjc4MTY4M2MzLTczNGQtNDY1Ny1iZWRjLWFlZjdkNWU1ZmVmNHJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCBP2vn44Y9gc8w42EB+4ihjHJon1rGuWXFomtnb+4P+6qJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFgg8DYDDl7kaII6HjDk4K/edeYYLzWv+XKTnuH30t94xiyiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggwClhMXeESO+lbNq2dGr024L1wKeT0NfGAv7FgnVFYx50Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQOjukTZJl5zHT37L2g6YK1uWUaTweb+3z+xsiaXp4z+BQjdlmUPN4LY2Eam9BEBjOmpmSjOKYaU4j8G/0TJ4rRgA',primera_sangre:'data:image/webp;base64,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W2R1qzL4ivli4ZYHZm1fT46E1vHEnaFe8P9lAaYyTPW3jLOgGIZaWDBvcnPtdJXarMASP17UxNMjyb7YqYBsNh5AmmU/iFwUHQ9DzTtSN6FKoAAAAABDMlBBfxYAAAAAFn9qdW1iAAAAHmp1bWRjMnBhABEAEIAAAKoAOJtxA2MycGEAAAAWWWp1bWIAAABHanVtZGMybWEAEQAQgAAAqgA4m3EDdXJuOmMycGE6NmNhYjhjNmMtMGNhMi00MGRkLWEyMDItOTM2MzE3MThhN2YwAAAAA5RqdW1iAAAAKWp1bWRjMmFzABEAEIAAAKoAOJtxA2MycGEuYXNzZXJ0aW9ucwAAAAC5anVtYgAAAERqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2jdFwuZOwJvfAJDiHqKVEtoAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6ZTUyMjQyYmMtNzM5NS00ODM1LTg1N2ItYWZlYTJjZTg3Y2Q0bHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaMwZZq4bg3TAVvqFtUd0jfQAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIO2PUZArPvM1RmDch+yFGW5J9HPl365qmZPYX6qyvw/epGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2hJ142OKAp5A/TpsmVhasyxAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCA3w1Gq4fky0lxObIkY08IQ2e11ZkMuIKFSsPmenG4hMWRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkVbmZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTo2Y2FiOGM2Yy0wY2EyLTQwZGQtYTIwMi05MzYzMTcxOGE3ZjAvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDpkNWE4NGFhOS0yY2Q2LTRlNWEtOWQzNS1jMWMzZDYzMTJlMGFyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg7Y9RkCs+8zVGYNyH7IUZbkn0c+XfrmqZk9hfqrK/D96iY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIPQQoAe9Q9cz1RBs7O5sTVBGZoKdhl/RNJ8jkd9LBVZlomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYILTJK3QKdX8ndG8/fekx7SQqbx0Tpsr1GQhZSquiC5zbdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEBP015CwRVqo4rhH3kcts0KIMrKSYssdZ8yi5/8Syvj9rqMW7EvZx61RuCX87vGppWNIhimcZV+Xq+p0OPga+7wAA==',primera_victoria:'data:image/webp;base64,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UqstXYiPAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6YzFhMzIwZmItMzg3ZS00MGE3LTk4Y2ItMzYzOTlmODlkNGEzbHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaPVRuGMI0xpwaPXFKGnWgC4AAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYID7IjfDzd/tpXAeAnRw2Zk0Tq+2PwRmRkZIaZe128COLpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2ikelZkeRPltAqx23z9AEVjAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCCk0hKLbQwan563/FQNDDY/atDkcVfFF696i6d+XG16/GRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkXqGZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxZDEwZDZhYi1hNzgwLTQzNGItOGI3YS03Mjk5NzYyNzZkMWEvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDpmOTYyYTFiNy01ZjExLTQ3NTMtYTVmMS02NTk2NWU1ODU4OWJyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggPsiN8PN3+2lcB4CdHDZmTROr7Y/BGZGRkhpl7XbwI4uiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIJeQePjQwxKeVo7rqO3JiEmU+8D+ojI+rO2VYBBzlNU3omN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYILzmx+sdc6UT3qXqILWUnreIIucJBRgm1OT0L6yXg1ccdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEAr/5ad+4QV6TODbHDvv8k8P3S2qb0Tq5De29C0v2UA3BotJYCZtEVEb0DC6ZSAZyh8DZK1FGUZf6gIJiDI40MfAA==',racha3:'data:image/webp;base64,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ODgtOGI0ZS1mMTNlNDY1ZDk4YzUAAAADlGp1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALlqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaG6MgX17mHq7PCHrRqxhD1IAAABtY2JvcqNpZGM6Zm9ybWF0amltYWdlL3dlYnBqaW5zdGFuY2VJRHgseG1wOmlpZDpkNzM4MmZlMy03NzFjLTRhOWYtODAxNy05ZTc3ZjdmYmIxMDlscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNodDmyH8ghvYRU6mJ2mo1uYQAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg9FZEnEqZa7BFSWlwxGVR2kSbo5DxpPycZiXNyzf/LYGkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaNx4AwuqUEzGCfv9VAX/YyQAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIBg40APJUKGddCqgSmEHzSQ76G13qEuQdUgUF0vig0C5ZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRg0Zmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjlkOGM2Njk2LTBlY2MtNDc4OC04YjRlLWYxM2U0NjVkOThjNS9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjRkYjExODNlLTNmMjQtNGE3OC1hNjU1LTA5MjRjYTY4NGUzNHJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCD0VkScSplrsEVJaXDEZVHaRJujkPGk/JxmJc3LN/8tgaJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggI4DA39zskwhCaqcnfh0/AknhLQ0+R/lfvyg5HbSztw2iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggeZAjraZsaz9NBkoJMcEdmUXVatfNv7ALKaLB9zGtegN0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQK1CHxN/qrsFj9oxPxmCcaLpx6PfTf9DJkg4mMpE/O+qmgzI/DNT1/9m8EG00li536tlBAbGsg2fBreuq9JvbnEA',racha7:'data:image/webp;base64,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LnYzAAAAABhjMnNotwbCI/uf9yjnzVP1jz0K8gAAAG1jYm9yo2lkYzpmb3JtYXRqaW1hZ2Uvd2VicGppbnN0YW5jZUlEeCx4bXA6aWlkOmRmNTJlZTk4LWVlZjItNGVjNi04NzNlLTgwZjlmYTFlZTBhZWxyZWxhdGlvbnNoaXBocGFyZW50T2YAAAHianVtYgAAAEFqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmFjdGlvbnMudjIAAAAAGGMyc2hu/yHlA0LI1bArtvhhRmxVAAABmWNib3KiZ2FjdGlvbnOComZhY3Rpb25rYzJwYS5vcGVuZWRqcGFyYW1ldGVyc6FraW5ncmVkaWVudHOBomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCCLN5KrHTjghXDHBy+Jsm2wBxQj27p7Jr/amNHHe5j5x6RmYWN0aW9ueB1jb20uYW50aHJvcGljLmNsYXVkZS5wcm92aWRlZGpwYXJhbWV0ZXJzoXgfY29tLmFudGhyb3BpYy5vcmlnaW4tY29uZmlkZW5jZWd1bmtub3dua2Rlc2NyaXB0aW9ueGZDbGF1ZGUgcHJvdmlkZWQgdGhpcyBmaWxlIGF0IHRoZSByZXF1ZXN0IG9mIGEgdXNlciBhbmQgbWF5IGhhdmUgY3JlYXRlZCBvciBtb2RpZmllZCB0aGUgZmlsZSBjb250ZW50cy5tc29mdHdhcmVBZ2VudKFkbmFtZWZDbGF1ZGVyYWxsQWN0aW9uc0luY2x1ZGVk9QAAAMhqdW1iAAAAQGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaGFzaC5kYXRhAAAAABhjMnNoLX3LnuX0JK7nn5jMvUjVyQAAAIBjYm9ypWNhbGdmc2hhMjU2Y3BhZEwAAAAAAAAAAAAAAABkaGFzaFggfuK+Q6qqgYTIQKh5KeblafiuOydiTaXwT+pVDUBJo1hkbmFtZW5qdW1iZiBtYW5pZmVzdGpleGNsdXNpb25zgaJlc3RhcnQZF75mbGVuZ3RoGRaHAAACPmp1bWIAAAAnanVtZGMyY2wAEQAQgAAAqgA4m3EDYzJwYS5jbGFpbS52MgAAAAIPY2JvcqVjYWxnZnNoYTI1NmlzaWduYXR1cmV4TXNlbGYjanVtYmY9L2MycGEvdXJuOmMycGE6Yjk3ZDU3NmItNjkzOS00NDZlLWEyNDgtODE5MTczNTJmNGYwL2MycGEuc2lnbmF0dXJlamluc3RhbmNlSUR4LHhtcDppaWQ6YTYwYzM5OGItMDJlNi00NGMzLTg4OWItYTViNTE3NzhhM2I3cmNyZWF0ZWRfYXNzZXJ0aW9uc4OiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIIs3kqsdOOCFcMcHL4mybbAHFCPbunsmv9qY0cd7mPnHomN1cmx4KnNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuYWN0aW9ucy52MmRoYXNoWCAjr9B7GnShYjIIHJfNNZEVBC6LYyoH+L1M6+3vBf7YCKJjdXJseClzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmhhc2guZGF0YWRoYXNoWCAYU/uINgP7NqSJU4Hnyccpay7mcD413uP/qzk1CcGSfXRjbGFpbV9nZW5lcmF0b3JfaW5mb6NkbmFtZW9BbnRocm9waWMgRmlsZXNndmVyc2lvbmUxLjAuMGtzcGVjVmVyc2lvbmUyLjQuMAAAEDhqdW1iAAAAKGp1bWRjMmNzABEAEIAAAKoAOJtxA2MycGEuc2lnbmF0dXJlAAAAEAhjYm9y0oRZAhKiASYYIVkCCjCCAgYwggGNoAMCAQICFEDloAruwjnQvriD+gZCBT1nVRMAMAoGCCqGSM49BAMDMEkxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMS4wLAYDVQQDEyVBbnRocm9waWMgQ29udGVudCBDcmVkZW50aWFscyBSb290IENBMB4XDTI2MDgwNzE4NDM1NloXDTI4MDgwNjE5NDM1NlowRDEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxKTAnBgNVBAMTIEFudGhyb3BpYyBDbGF1ZGUgQ29udGVudCBTaWduaW5nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmHoKa8tQGAUU1TS9QqU5W0Tp2N3XsvlK7BfQt6YWKwEzd2R3/dzKPEUDdCjlLjp9fT+KFjRVnuZ9v0oXvTe3k6NYMFYwDgYDVR0PAQH/BAQDAgeAMBUGA1UdJQQOMAwGCisGAQQBg+heAgEwDAYDVR0TAQH/BAIwADAfBgNVHSMEGDAWgBTOUeIEgU5kWyP448TPmj6cwddcwjAKBggqhkjOPQQDAwNnADBkAjAxcx0UngF60stVjs5G4T2eiptsBk5mf9oCtfJPAUBl8qs/PEXa8+gk1/X5QJ2DVcYCMHBfXN31YapiSqYvlIWrDVDJKOvXMl+kkz37Wt0PBI8sw486Mq6JeOhT+lRR4b1HCaFjcGFkWQ2eAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9lhAk18MMpOqd1ZOYW1YYPmNHFfpT3PZqfX7eXMjNjGizoumuq235NVftw8WrEp650hinZsuZIVv2F61H4V6OgCB+gA=',reto:'data:image/webp;base64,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YA/zMAHqwYJxACFF2GMWrq3lSKeUVVLb66+kZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaLCW9wLlj3UdqxqJQX59a9gAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIAdU4ZBZTpGDISFkAmhFXwqWgqaRRfKe1vyn49IsGht/ZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRnwZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjg4MzdlMGRkLWJlNDEtNDJmOC04MzdmLWU0Y2JlMGJkM2Y1ZS9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmYyMjA4YTQwLWI1N2QtNGNkMi1iMWMzLWNkYzBlOTQ0ZWNhNnJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCAKyFQeehVgD/MwAerBgnEAIUXYYxaureVIp5RVUtvrr6JjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggdYQnRZoxzoFWMmG4qQIl79SEu8VBdfYiFNgmK/vi89eiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggIkEi6Pq/d4Ss9hxqBIb7HwF73KF2jOKNZz1+w/vkoqZ0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQErtHVqYBYhNa1tW/s9YdF2KQB0TW5HVVSpLGch0fr9pt1g+CY6GP735B/1b/sxs18HLD/w8cyuqUM7xDv7dVBYA',superviviente:'data:image/webp;base64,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Re8OCU4GRr162R7+nJQrNNY6trjuqLkObyNBvnOKpXKFmkIQnvCX/NK8FV7w/dB0/KB4AntdGnDxhadohJ1dBGzEADbYSV4Ll5ji6FQtkOwqQ7l6eJlC4PdXYSS6SdObio9uRAI+mgAAAEMyUEF/FgAAAAAWf2p1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZZanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTo1ZDBlNWVlZi03MWNlLTQyOTgtYWQwYS02ODk4Y2FmZGQ2NzIAAAADlGp1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALlqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaAFYHzab/o4niqkZFcazXaMAAABtY2JvcqNpZGM6Zm9ybWF0amltYWdlL3dlYnBqaW5zdGFuY2VJRHgseG1wOmlpZDo3ZTI3ZGNlYi0xZTdlLTQyZGUtYWU2Yy1hYzM2ZDU3OTFlMzdscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNolfFz3+t7FrFx/rHmPULQwwAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggro+Wx2w27aUSKJqF88bjEdVWUWToFyHx1GebQmdtomukZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaL3Mvs5LA+gewsI80SRqlGcAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIN5nd4DAe03AlrtIhCZ27w0Wd5l1VGyQxufWA9ipRNEcZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRkGZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjVkMGU1ZWVmLTcxY2UtNDI5OC1hZDBhLTY4OThjYWZkZDY3Mi9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmFkNTRmNDU2LWQzYTYtNGU5OC04MDJmLTE5NmJlYjA4ZGZkMnJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCCuj5bHbDbtpRIomoXzxuMR1VZRZOgXIfHUZ5tCZ22ia6JjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggGrQ6SMKgJlba16Ue1kWBnK0HZyjbt2L/fUdYwXncUqGiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggs487kvT9RvCiEx07ExVnwvG0D5GiFKlMOmREzXYvq3Z0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQEHguNgRVN+49RVSaiFJh0byi2CTNUfYZqXJbGgcmkrcFCV7TIpJFzPPJdleUywGTsjf1RyQxuFm9pldgztJBW4A',tres_capitales:'data:image/webp;base64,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YXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaGZaDJV47DEGBiW/rgWybTQAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIK4/SCxnwiQo3U+jI6dcERXmKs5ozCDR23DYiueoGpMopGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2gwGLGHl6gakbGcH+kOXxieAAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCBq6djYorbQ3ke+UaYCUPzH9MhDVQv+piLiqazjfyjnDmRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkawGZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTowZWE0YmViOC0wNTVhLTQ2MzUtOWZkYi0zYjNhMTQ1NWZmZGYvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDoyNDFlMDNmYy1lNjA0LTQ0OGQtYjRhMi1mZDVjNDYxZDcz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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEDA/WBU81WpHLhoAgOVHjq52IUw9FMe275uz/JIX5/Fyxr5Qm7S9Ccia8KrkfMuup0D44GfDi1GyK8tmaS6GhSVAA==',tutorial:'data:image/webp;base64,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OJtxA2MycGEuYXNzZXJ0aW9ucwAAAAC5anVtYgAAAERqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2ikj4OZTLe4es9PV4p2GBZeAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6MDZkMjZjZmMtZTU2NS00N2JlLThlZmMtYTk5NmIzNWIyZDVibHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaHDk+7VGwTT5F2mQVR1CYqQAAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIJf4s5L+N9ExnwCndHoIuCmrHiIJW/yiLaM8yi8ls7sTpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2jTVKHXtdBYUhynBd5mtii8AAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCBwjhpC2TOqPXvsKlj/pCZvsCGskXV2EdyqrLsyhAQxpWRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkYAmZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTozNmJlZGE0NS0wYjE0LTRjNGUtYjNhNS1mMTI5NzhiMDYzOWYvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDo1YjQxMzg4My04ZjRjLTQ4YzgtOTcxNC03MWViMjliODEwMDJyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggl/izkv430TGfAKd0egi4KaseIglb/KItozzKLyWzuxOiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYICvpQGijUeCgpo7emjhNblGXHGCh0EQVnCsFUDPRJXSIomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIEHGi87G5/bRUH8DZd6g0CR33wjqB3GqBJZQ9GYJeD/sdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEAV9hdQVl5x+BZ8MO2hoq+kVSanHyrEjXADJjT3zCq9ZJjuj65XvGscToAp2kx2R5xflwZhT0S9A57SCv6SJ3LYAA==',umbral:'data:image/webp;base64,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YsABeZ3vRV0KhLERxzXo6uNRNMEfqPiTMm6LW33Iui22S8ympDAOD8ZMSUyoC3kPB/HtSA9VmNgJdfohUjjtjBvXemzzzVYH3OqF3EwxKbPtHoy9ZXds1LF5aBNXKCa7mYyjlvWIiWoCRgC9tpBUMDbKppwo2ioAMsC+Xx182Jms649CS2yg7q7dBMRbBVvzgABDMlBBfxYAAAAAFn9qdW1iAAAAHmp1bWRjMnBhABEAEIAAAKoAOJtxA2MycGEAAAAWWWp1bWIAAABHanVtZGMybWEAEQAQgAAAqgA4m3EDdXJuOmMycGE6MzY1MTY4NGQtNjExOS00N2ZmLWE3NDUtZDc0Mjk4YTEyMmVkAAAAA5RqdW1iAAAAKWp1bWRjMmFzABEAEIAAAKoAOJtxA2MycGEuYXNzZXJ0aW9ucwAAAAC5anVtYgAAAERqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmluZ3JlZGllbnQudjMAAAAAGGMyc2h7OTVTydRcqb+vClI5VcVlAAAAbWNib3KjaWRjOmZvcm1hdGppbWFnZS93ZWJwamluc3RhbmNlSUR4LHhtcDppaWQ6YzgxMGY1MTAtMGQxZi00NTM1LTlkZDItMjY0ZTUwOTQ5NjBhbHJlbGF0aW9uc2hpcGhwYXJlbnRPZgAAAeJqdW1iAAAAQWp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuYWN0aW9ucy52MgAAAAAYYzJzaO8mlZKJkA+946YBzdiayr8AAAGZY2JvcqJnYWN0aW9uc4KiZmFjdGlvbmtjMnBhLm9wZW5lZGpwYXJhbWV0ZXJzoWtpbmdyZWRpZW50c4GiY3VybHgtc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5pbmdyZWRpZW50LnYzZGhhc2hYIEorczK1eRLWi07qfwvrdG2D0h41g+0Qn7acUj+EynSrpGZhY3Rpb254HWNvbS5hbnRocm9waWMuY2xhdWRlLnByb3ZpZGVkanBhcmFtZXRlcnOheB9jb20uYW50aHJvcGljLm9yaWdpbi1jb25maWRlbmNlZ3Vua25vd25rZGVzY3JpcHRpb254ZkNsYXVkZSBwcm92aWRlZCB0aGlzIGZpbGUgYXQgdGhlIHJlcXVlc3Qgb2YgYSB1c2VyIGFuZCBtYXkgaGF2ZSBjcmVhdGVkIG9yIG1vZGlmaWVkIHRoZSBmaWxlIGNvbnRlbnRzLm1zb2Z0d2FyZUFnZW50oWRuYW1lZkNsYXVkZXJhbGxBY3Rpb25zSW5jbHVkZWT1AAAAyGp1bWIAAABAanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5oYXNoLmRhdGEAAAAAGGMyc2gFt4xdlRXpo7mrDadGxs7/AAAAgGNib3KlY2FsZ2ZzaGEyNTZjcGFkTAAAAAAAAAAAAAAAAGRoYXNoWCBdY3Fyc6b8vS+gVumm6J+xZmUAi2XRi6q+hdpfFyXvEmRuYW1lbmp1bWJmIG1hbmlmZXN0amV4Y2x1c2lvbnOBomVzdGFydBkZLmZsZW5ndGgZFocAAAI+anVtYgAAACdqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltLnYyAAAAAg9jYm9ypWNhbGdmc2hhMjU2aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTozNjUxNjg0ZC02MTE5LTQ3ZmYtYTc0NS1kNzQyOThhMTIyZWQvYzJwYS5zaWduYXR1cmVqaW5zdGFuY2VJRHgseG1wOmlpZDo2MDE4NzVlZS03Y2MzLTRjMTQtOTU2ZC05NzFhZDM4MmQyMGZyY3JlYXRlZF9hc3NlcnRpb25zg6JjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggSitzMrV5EtaLTup/C+t0bYPSHjWD7RCftpxSP4TKdKuiY3VybHgqc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYyZGhhc2hYIOGwwQa7RJiVIUFGx/ORmuHEys/qRJDu92AVQWguF7VlomN1cmx4KXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRhZGhhc2hYIIODQzSyHWGq4/7Pzbbew6olsw+l8ueDHKS0YOXEYHpCdGNsYWltX2dlbmVyYXRvcl9pbmZvo2RuYW1lb0FudGhyb3BpYyBGaWxlc2d2ZXJzaW9uZTEuMC4wa3NwZWNWZXJzaW9uZTIuNC4wAAAQOGp1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAAQCGNib3LShFkCEqIBJhghWQIKMIICBjCCAY2gAwIBAgIUQOWgCu7COdC+uIP6BkIFPWdVEwAwCgYIKoZIzj0EAwMwSTEXMBUGA1UEChMOQW50aHJvcGljLCBQQkMxLjAsBgNVBAMTJUFudGhyb3BpYyBDb250ZW50IENyZWRlbnRpYWxzIFJvb3QgQ0EwHhcNMjYwODA3MTg0MzU2WhcNMjgwODA2MTk0MzU2WjBEMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEpMCcGA1UEAxMgQW50aHJvcGljIENsYXVkZSBDb250ZW50IFNpZ25pbmcwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAASYegpry1AYBRTVNL1CpTlbROnY3dey+UrsF9C3phYrATN3ZHf93Mo8RQN0KOUuOn19P4oWNFWe5n2/She9N7eTo1gwVjAOBgNVHQ8BAf8EBAMCB4AwFQYDVR0lBA4wDAYKKwYBBAGD6F4CATAMBgNVHRMBAf8EAjAAMB8GA1UdIwQYMBaAFM5R4gSBTmRbI/jjxM+aPpzB11zCMAoGCCqGSM49BAMDA2cAMGQCMDFzHRSeAXrSy1WOzkbhPZ6Km2wGTmZ/2gK18k8BQGXyqz88Rdrz6CTX9flAnYNVxgIwcF9c3fVhqmJKpi+UhasNUMko69cyX6STPfta3Q8EjyzDjzoyrol46FP6VFHhvUcJoWNwYWRZDZ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2WEDRQbAVXInsU1X5ItbWoIUi49G5HqvayMcYBwJTg6SV/GAWJuB3N9tAkEiUIYw55eheo2OTgv9peLncgx8VN3iSAA==',veterano:'data:image/webp;base64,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8i6dsSUlmXJTJvLhiLwhM7/etR2tE25bj5LAZpwmiL046oQCVjy58FUHOk6lOROf15pO1N5tw3FiMr8oW5HuAfA/soOAAEMyUEF/FgAAAAAWf2p1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZZanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTplMDkxZmQ3ZC0yNzgxLTQ1YTgtYjZiZS05NTVhYTMzNGMzMzcAAAADlGp1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALlqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaAdANnALCMSgZPBI3RAI/+8AAABtY2JvcqNpZGM6Zm9ybWF0amltYWdlL3dlYnBqaW5zdGFuY2VJRHgseG1wOmlpZDo2MmU2ODg1Yy01NjRlLTRlOGItODgwZS0zOTU0YzU1M2RlMzRscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNo4lS7nYjwMiYj8jNhZ7FgVgAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg3N6rk+N9uHvVqEctndTj9lloak+bEyg57cG8mZ/MGR6kZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaIUA3qOOpigyAjH5eBdDY6QAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIPg6di5aY0hGVRhIMwWEK3ONGVeYjxH/Fgat+cR5hcvKZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRjiZmxlbmd0aBkWhwAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmUwOTFmZDdkLTI3ODEtNDVhOC1iNmJlLTk1NWFhMzM0YzMzNy9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjM4MjA3MTViLTczYWYtNDgzNC1iODI3LWI2NTNmMjRkMzJhOXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCDc3quT4324e9WoRy2d1OP2WWhqT5sTKDntwbyZn8wZHqJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggbRx+5rnnU6Cv2U9A0Hc5hTQTybcfDl1hkQwXHhyIXSuiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggu1NhSRHj38OrscBrMLNXvQMaFg0a7ZFoTc5R96YUuiJ0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQJD62s3c0rjzvugrLXaoZLfMHtgkDIvZWQA409xb2qY7vuUfxQeY+jD3EKR4JnvHEDKubpLzmavHGwgnLXM7xUoA'};
const ACH_K = 'vm_ach';
const achHave = () => { try { return JSON.parse(localStorage.getItem(ACH_K) || '[]'); } catch (e) { return []; } };
const achSet = a => { try { localStorage.setItem(ACH_K, JSON.stringify([...new Set(a)])); } catch (e) { } };
let achSyncing = false;
// con cuenta: sube los logros del navegador (el servidor ignora los repetidos y paga los nuevos)
async function achSync(silent) {
  const O = window.ONLINE; if (!O || !O.user || achSyncing) return; achSyncing = true;
  try {
    const r = await O.sb.rpc('ach_unlock', { p_ids: achHave() });
    if (!r.error && r.data) { achSet([...achHave(), ...(r.data.all || [])]); if (r.data.credits > 0) { if (!silent) toast(`${_t("Logros: +")}${r.data.credits}${_t(" créditos")}`, 'good'); if (O.loadWallet) O.loadWallet(); } }
  } catch (e) { } finally { achSyncing = false; }
}
function achGive(id) {
  const a = ACH.find(x => x.id === id), have = achHave(); if (!a || have.includes(id)) return;
  have.push(id); achSet(have);
  toast(`${_t("Logro: ")}${a.n}. ${a.d}.${window.ONLINE && window.ONLINE.user ? ` +${a.cr}${_t(" créditos")}` : ''}`, 'good'); try { SND.play('turn'); } catch (e) { }
  if (window.METR) METR.ev('ach', { id });
  achSync(true);
}
// rango de tu casa: sube con los logros y las victorias
const DYN = [[0, _t('Señor')], [3, _t('Barón')], [6, _t('Vizconde')], [10, _t('Conde')], [15, _t('Marqués')], [22, _t('Duque')], [30, _t('Rey')], [40, _t('Emperador')]];
function dynasty() {
  const have = achHave(), st = window.ONLINE && window.ONLINE.stats, wins = (st && st.wins) || 0, pts = have.length + wins * 2;
  let i = 0; while (i + 1 < DYN.length && pts >= DYN[i + 1][0]) i++;
  const ep = ['umbral', 'conquista', 'corona', 'racha7', 'veterano', 'objetivo', 'prestigio', 'tres_capitales', 'diez_ciudades', 'primera_victoria'].map(id => ACH.find(a => a.id === id)).find(a => have.includes(a.id)); // el epíteto más grande que ganaste
  return { title: DYN[i][1], next: DYN[i + 1] ? DYN[i + 1] : null, pts, ep: ep ? ep.ep : '' };
}
// cada 5 s mira la partida en curso (sin tocar la simulación)
function achTick() {
  if (typeof playing === 'undefined' || !playing || !state || NET || !state.factions || !state.factions[state.player]) return;
  const me = state.player, mine = owned(me), M = state.mt || {};
  if (M.c1) achGive('primera_sangre');
  if (state.tut && state.tut.done && !state.tut.skipped) achGive('tutorial');
  if (capsHeld(me) >= 3) achGive('tres_capitales');
  if (mine.filter(isCity).length >= 10) achGive('diez_ciudades');
  if (mine.some(p => WONDERS.some(k => p.b[k]))) achGive('maravilla');
}
setInterval(() => { try { achTick(); } catch (e) { } }, 5000);
function achEnd() {
  const o = state.over; if (!o || NET) return;
  if (o.win) { achGive('primera_victoria'); if (['corona', 'conquista', 'objetivo', 'prestigio', 'escaramuza'].includes(o.path)) achGive(o.path); if (state.player === 'umbral') achGive('umbral'); }
  if (state.opt && state.opt.reto) achGive('reto');
  const st = window.ONLINE && window.ONLINE.stats; if (st && st.games >= 9) achGive('veterano'); // la partida que termina todavía no está contada
}
function showAch() {
  const have = achHave(), D = dynasty(), nick = window.ONLINE && window.ONLINE.user ? window.ONLINE.nick() : (window.ONLINE ? window.ONLINE.guestNick() : '') || _t('Tu casa');
  const ov = subScreen(_t('Logros'), `<div class="achpage"><div class="achdyn"><b>${esc(nick)}</b>, ${esc(D.title)}${_t(" de Valdmora")}${D.ep ? `, ${esc(D.ep)}` : ''}
    <small>${D.next ? `${D.pts}${_t(" de ")}${D.next[0]}${_t(" puntos para ser ")}${esc(D.next[1])}${_t(" (1 por logro, 2 por victoria)")}` : _t('Rango más alto')}</small></div>
    <p class="hint">${have.length}${_t(" de ")}${ACH.length}${_t(" logros.")}${window.ONLINE && window.ONLINE.user ? _t(' Cada logro da créditos una vez.') : _t(' Entra con tu cuenta para cobrar créditos por tus logros.')}</p>
    <div class="achgrid">${ACH.map(a => `<div class="ach${have.includes(a.id) ? ' on' : ''}"><span class="achm"><img src="${ACHIMG[a.id]}" alt="" draggable="false">${have.includes(a.id) ? '' : `<img class="achl" src="${ACHIMG.bloqueado}" alt="" draggable="false">`}</span><b>${esc(a.n)}</b><small>${esc(a.d)}</small><i>${have.includes(a.id) ? '✓' : `+${a.cr}`}</i></div>`).join('')}</div></div>`, 'achscr');
  achSync(false);
  return ov;
}
function checkEnd() {
  if (mpMode() !== 'single') return checkEndMP();
  if (campShort()) return window.CAMP ? CAMP.checkEnd() : null;
  const pl = state.player;
  for (const f of FIDS) {
    const fs = state.factions[f];
    if (fs.alive && !owned(f).length && !(f === 'umbral' && umbAsleep())) { fs.alive = false; state.armies = state.armies.filter(a => a.f !== f); addLog(`${F[f].name}${_t(" ha caído. Su linaje se apaga.")}`, f === pl ? 'bad' : 'me'); sagaEvent('fall', f); }
  }
  if (!state.factions[pl].alive) return state.over = { win: false, why: _t('Tu reino ha caído. Otros escribirán la crónica de Valdmora.') };
  const why = { conquista: _t('Todas las capitales del mundo ondean tu estandarte. Victoria por conquista.'), corona: `${_t("Te coronan en Valcorona. Gobiernas ")}${owned(pl).length}${_t(" de ")}${NL}${_t(" provincias. Victoria por la corona.")}`, ceniza: _t('La ceniza cubre Valdmora. Nadie recuerda ya el Pacto.') };
  const won = state.won || []; // caminos ya ganados: tras «Seguir jugando» no vuelven a terminar la partida
  const mine = victoryOf(pl); if (mine && !won.includes(mine)) return state.over = { win: true, why: why[mine], path: mine };
  { const w = objWinner(won.includes('objetivo') ? pl : null); if (w) return state.over = w === pl ? { win: true, path: 'objetivo', why: `${_t("Cumpliste tu objetivo secreto: ")}${objTitle(pl)}${_t(". Victoria por objetivo.")}` } : { win: false, path: 'objetivo', why: `${F[w].name}${_t(" cumplió su objetivo secreto: ")}${objTitle(w)}${_t(". Victoria por objetivo para ellos.")}` }; }
  for (const f of FIDS) {
    if (f === pl || !state.factions[f].alive) continue;
    const v = victoryOf(f);
    if (v === 'ceniza') return state.over = { win: false, why: _t('La ceniza cubre Valdmora. La Hueste de Umbral domina el 35 % del mapa y todos los reinos caen con ella.') };
    if (v === 'conquista') return state.over = { win: false, why: `${F[f].name}${_t(" tomó todas las capitales. Victoria por conquista para ellos.")}` };
    if (v === 'corona' && !state.camp) return state.over = { win: false, why: `${F[f].name}${_t(" se corona en Valcorona con el ")}${Math.round(coronaPct(f) * 100)}${_t(" % del mapa.")}` };
  }
  if (isEsc() && state.time >= ESC_DAY * 24 && !won.includes('escaramuza')) {
    const r = ranking(), best = r[0].f, mine = r.find(x => x.f === pl);
    return state.over = { win: best === pl, path: 'escaramuza', why: best === pl ? `${_t("Pasaron los ")}${ESC_DAY}${_t(" días de la escaramuza y eres el reino de más prestigio (")}${r[0].pts}${_t(" puntos).")}` : `${_t("Pasaron los ")}${ESC_DAY}${_t(" días y ")}${F[best].name}${_t(" tiene más prestigio (")}${r[0].pts}${_t(" contra tus ")}${mine ? mine.pts : 0}).` };
  }
  if (state.time >= endHour() && !won.includes('prestigio') && !isEsc()) {
    const r = ranking(), best = r[0].f;
    if (r[1] && r[0].pts < r[1].pts * prestigeLead()) return null; // sin ventaja clara, la guerra sigue
    return state.over = { win: best === pl, path: 'prestigio', why: best === pl ? `${_t("Pasado el día ")}${paceOf().end}${_t(" eres el reino de más prestigio (")}${r[0].pts}${_t(" puntos). Victoria por prestigio.")}` : `${_t("Pasado el día ")}${paceOf().end}, ${F[best].name}${_t(" supera a todos en prestigio (")}${r[0].pts}${_t(" contra tus ")}${prestige(pl)}).` };
  }
  return null;
}
function stepWalls(dt) {
  const hit = new Map(), at = new Map();
  for (const a of state.armies) if (a.at === null && a.atWall != null && a.to === a.atWall) { const q = P(a.to); if (!wallBlocks(a.f, q, a.from)) { a.atWall = null; continue; } let l = at.get(q.id); if (!l) at.set(q.id, l = []); l.push(a); }
  for (const [id, l] of at) {
    const q = P(id), as = l.filter(a => isAssault(a, q, l)); if (!as.length) continue;
    const G = garArm(q), n = menSum(as);
    hit.set(id, wallMax(q) / wallHours(q, n, engSum(as), vetOf(as)) * wallSpd(as) / (1 + ASE.garWall * garOcc(q)) * dt);
    const loss = ASE.arrow / asT() * (q.b.muro || 0) * dt; for (const a of as) for (const k of UT) a.u[k] *= 1 - loss; // arqueros en las almenas
    if (G.length) { const k = applyDamage(as, power(sumU(G), null, 'atk', q.owner) * vetOf(G) * (0.4 + 0.6 * moraleOf(G)) * 0.065 * ASE.fire * dt) || 0; giveXp(G, k); tally(q.owner, 'kill', k); for (const a of as) tally(a.f, 'dead', k * count(a.u) / Math.max(0.01, n)); }
  }
  for (const p of state.provs) {
    if (p.sea) continue; const l = at.get(p.id);
    if (l) stepRing(p, l, dt);
    else { if (p.hg) p.hg = null; if (p.food != null) { const m = foodMax(p); p.food += m * dt / 24; if (p.food >= m) delete p.food; } }
  }
  for (const p of state.provs) { if (!p.b.muro) { p.wallDmg = 0; p.breach = false; continue; }
    const h = hit.get(p.id);
    if (h) { p.wallDmg = Math.min(wallMax(p), (p.wallDmg || 0) + h); if (p.wallDmg >= wallMax(p) && !p.breach) { p.breach = true; addLog(`${_t("Las murallas de ")}${p.name}${_t(" han caído")}`, p.owner === state.player ? 'bad' : 'me'); state.dirty = true; } continue; }
    if (!p.wallDmg || at.has(p.id)) continue;
    if (p.owner === 'neutral' || armiesAt(p.id).some(a => hostile(p.owner, a.f)) || GEO.adj[p.id].some(n => armiesAt(n).some(a => hostile(p.owner, a.f)))) continue;
    p.wallDmg = Math.max(0, p.wallDmg - wallMax(p) * 0.02 * dt); // reparación lenta en paz
    if (!p.wallDmg && p.breach) { p.breach = false; state.dirty = true; } }
}
// ---------- Ceniza viva (Emiliano 2026-12-13) ----------
// Umbral arranca con ceniza solo en su capital y sus provincias. Lo que conquista se vuelve ceniza (se extiende en 1 día);
// si otro reino la recupera, la ceniza retrocede en 5 días y vuelve el bioma real (p.ter0). p.ash: 0..1, lo que se ve en el mapa.
const ASH_IN = 24, ASH_OUT = 120;
let ASHQ = null, SNQ = null; // nivel de ceniza y de nieve por provincia en décimos (lo que se pinta); ashQ() llena los dos
const ashLv = p => p.ash ?? (p.terrain === 'ceniza' ? 1 : 0);
function ashQ() { const N = SEEDS.length; if (!ASHQ || ASHQ.length !== N) ASHQ = new Uint8Array(N); ASHQ.fill(0); if (state && state.provs) for (const p of state.provs) if (p.id < N) ASHQ[p.id] = Math.round(ashLv(p) * 10); if (!SNQ || SNQ.length !== N) SNQ = new Uint8Array(N); SNQ.fill(0); if (state && state.provs) for (const p of state.provs) if (p.id < N) SNQ[p.id] = Math.round(snowLv(p) * 10); return ASHQ; }
const ashDays = p => Math.ceil(ashLv(p) * ASH_OUT / 24 - 1e-6);
const ashNote = p => p.terrain === 'ceniza' && p.owner !== 'umbral' && p.ter0 && p.ter0 !== 'ceniza' ? `${_t(" (vuelve a ")}${TER[p.ter0].n.toLowerCase()}${_t(" en ")}${turnLen() ? fmtTurns(ashLv(p) * ASH_OUT) : ashDays(p) + (ashDays(p) === 1 ? _t(' día') : _t(' días'))})` : '';
// Nieve viva (Emiliano 2026-12-14): lo mismo con los Gigantes de Escarcha. Lo que conquistan se vuelve tierra helada (p.terrain 'nieve', p.snow 0..1 lo que se ve);
// si otro reino la recupera, se deshiela en 5 días. La ceniza y la nieve se pisan: la que llega tapa a la otra en un día.
const SNOW_IN = 24, SNOW_OUT = 120;
const snowLv = p => p.snow ?? (p.terrain === 'nieve' ? 1 : 0);
const giantOf = f => !!f && f !== 'neutral' && RACE(f) === 'gigante';
const snowDays = p => Math.ceil(snowLv(p) * SNOW_OUT / 24 - 1e-6);
const snowNote = p => p.terrain === 'nieve' && !giantOf(p.owner) && p.ter0 ? `${_t(" (se deshiela: vuelve a ")}${TER[p.ter0].n.toLowerCase()}${_t(" en ")}${turnLen() ? fmtTurns(snowLv(p) * SNOW_OUT) : snowDays(p) + (snowDays(p) === 1 ? _t(' día') : _t(' días'))})` : p.terrain === 'arrecife' && RACE(state.player) !== 'triton' ? _t(' (rinde la mitad a quien no es tritón)') : '';
function stepAsh(dt) {
  for (const p of state.provs) {
    if (p.fix && p.owner !== 'umbral' && !giantOf(p.owner)) { p.terrain = p.fix; p.ash = p.fix === 'ceniza' ? 1 : 0; p.snow = p.fix === 'nieve' ? 1 : 0; continue; } // campaña: hielo y ceniza que estaban desde antes no se van
    if (p.terrain === 'arrecife') { p.ash = p.snow = 0; continue; } // ni la ceniza ni la nieve bajan al fondo del mar
    if (p.ter0 === undefined) { const t = SEEDS[p.id] ? SEEDS[p.id][3] : 'llanura'; p.ter0 = t === 'ceniza' ? 'llanura' : t; p.ash = p.terrain === 'ceniza' ? 1 : 0; } // partidas guardadas antes de la ceniza viva
    const giant = giantOf(p.owner);
    if (p.snow === undefined) p.snow = giant ? 1 : 0; // las tierras de inicio de los gigantes ya arrancan heladas
    const q0 = Math.round(p.ash * 10) + 11 * Math.round(p.snow * 10);
    if (p.owner === 'umbral') { if (p.terrain !== 'ceniza') { p.terrain = 'ceniza'; state.dirty = true; } if (p.ash < 1) p.ash = Math.min(1, p.ash + dt / ASH_IN); if (p.snow > 0) p.snow = Math.max(0, p.snow - dt / SNOW_IN); }
    else if (giant) { if (p.terrain !== 'nieve') { p.terrain = 'nieve'; state.dirty = true; } if (p.snow < 1) p.snow = Math.min(1, p.snow + dt / SNOW_IN); if (p.ash > 0) p.ash = Math.max(0, p.ash - dt / ASH_IN); }
    else {
      if (p.ash > 0) {
        p.ash = Math.max(0, p.ash - dt / ASH_OUT);
        if (!p.ash && p.terrain === 'ceniza') { p.terrain = p.ter0; state.dirty = true; if (p.owner !== 'neutral' && isHuman(p.owner)) addLog(`${_t("La ceniza se disipa en ")}${p.name}${_t(": vuelve a ser ")}${TER[p.ter0].n.toLowerCase()}.`, 'good', p.owner); }
      } else if (p.terrain === 'ceniza') { p.terrain = p.ter0; state.dirty = true; }
      if (p.snow > 0) {
        p.snow = Math.max(0, p.snow - dt / SNOW_OUT);
        if (!p.snow && p.terrain === 'nieve') { p.terrain = p.ter0; state.dirty = true; if (p.owner !== 'neutral' && isHuman(p.owner)) addLog(`${_t("El hielo se derrite en ")}${p.name}${_t(": vuelve a ser ")}${TER[p.ter0].n.toLowerCase()}.`, 'good', p.owner); }
      } else if (p.terrain === 'nieve') { p.terrain = p.ter0; state.dirty = true; }
    }
    if (Math.round(p.ash * 10) + 11 * Math.round(p.snow * 10) !== q0) state.dirty = true;
  }
}
function stepSim(playerAI = false, move = true) {
  if (state.over) return;
  syncPueblos();
  const dt = STEP; state.time += dt;
  if (move) stepMove(dt);
  stepWalls(dt); stepSally();
  for (const a of state.armies) if (a.gar != null && (a.at !== a.gar || P(a.gar).owner !== a.f || !garLim(P(a.gar)))) ungar(a);
  stepCombat(dt);
  stepAsh(dt);
  stepOrders();
  stepMorale(dt);
  stepEngines(dt);
  stepEconomy(dt);
  stepResearch(dt);
  const T = state.timers;
  for (const f of FIDS) {
    if (!state.factions[f].alive || (isHuman(f) && !playerAI) || (state.camp && (state.camp.still || []).includes(f))) continue; // still: reinos que en la campaña solo se mueven cuando lo pide la historia
    T.ai[f] -= dt; if (T.ai[f] <= 0) { T.ai[f] += 3; aiThink(f); }
  }
  T.dip -= dt; if (T.dip <= 0) { T.dip += 6; diplomacyTick(); }
  T.spawn -= dt; if (T.spawn <= 0) { T.spawn += 8; umbralSpawn(); }
  T.auto = (T.auto ?? 1) - dt; if (T.auto <= 0) { T.auto += 1; for (const h of humanList()) autoManage(h); }
  if (mpMode() === 'teams' && !state.teamWar && state.time >= 24) teamWar();
  T.raid = (T.raid ?? 12) - dt; if (T.raid <= 0) { T.raid += 12; neutralRaids(); }
  T.check -= dt; if (T.check <= 0) { T.check += 1; calcHops(); mergeIdle(); aiEngines(); closeBattles(); stepUnrest(1); stepSpies(); stepEvents(); sagaTick(); objTick(); if (state.camp && window.CAMP) CAMP.tick(); checkEnd(); }
}

// ---------- Multijugador: partida con varios humanos ----------
// humans: { facción: { name, uid, team } } · opt: { mode: 'pvp'|'coop'|'teams', fog, hidden, turns }
function newGameMP(humans, opt, me) {
  const fs = Object.keys(humans);
  if (opt && opt.noAI) opt = { ...opt, outFix: BASE_FIDS.filter(f => !humans[f] && f !== 'umbral') }; // sin IA (Emiliano 2026-12-21): solo los jugadores y Umbral; el resto del mapa, neutral
  newGame(me && humans[me] ? me : fs[0], humans.umbral ? { ...(opt || {}), umbAwake: true } : opt, fs.filter(f => PUEBLOS[f] && !F_BASE[f])); // un jugador con pueblo juega con ese pueblo como reino nuevo
  state.log = [];
  state.humans = humans; state.opt.teams = {};
  for (const f of fs) if (humans[f].team) state.opt.teams[f] = humans[f].team;
  state.capWait = fs.slice();
  for (let i = 0; i < FIDS.length; i++) for (let j = i + 1; j < FIDS.length; j++) {
    const a = FIDS[i], b = FIDS[j]; if (!locked(a, b)) continue;
    const r = rel(a, b); ROADV++; r.st = 'alianza'; r.op = 100; r.since = 0;
  }
  const mn = { pvp: _t('Todos contra todos'), coop: _t('Cooperativo contra la IA'), teams: _t('Equipos contra equipos') }[state.opt.mode] || '';
  addLog(`${_t("Comienza una partida multijugador (")}${mn}): ${fs.map(f => `${humans[f].name || _t('Jugador')}${_t(" con ")}${F[f].name}`).join(', ')}.`, 'me');
  if (state.opt.mode === 'teams') addLog(_t('Los equipos tienen un día de tregua. Al empezar el día 2 estalla la guerra entre equipos.'), 'me');
}
function teamWar() {
  state.teamWar = true;
  const hs = humanList();
  for (const a of hs) for (const b of hs) if (a < b && teamOf(a) !== teamOf(b) && rel(a, b).st !== 'guerra') { const r = rel(a, b); ROADV++; r.st = 'guerra'; r.since = state.time; r.op = -50; }
  addLog(_t('¡Termina la tregua! Los equipos están en guerra.'), 'bad', hs);
}
function teamVictory(t, members) {
  const caps = state.provs.filter(p => p.capital), N = NL;
  const mine = q => members.includes(q.owner);
  if (caps.length && caps.every(mine)) return 'conquista';
  const n = state.provs.filter(mine).length;
  if (!members.includes('umbral') && mine(P(VALCORONA)) && n >= Math.ceil(N * Math.min(...members.map(coronaPct)))) return 'corona';
  if (members.includes('umbral') && owned('umbral').length >= Math.ceil(N * UMBRAL_PCT)) return 'ceniza';
  return null;
}
function endMP(winners, why, path) {
  state.over = { winners, why, path, win: winners.includes(state.player) };
  return state.over;
}
function checkEndMP() {
  for (const f of FIDS) {
    const fs = state.factions[f];
    if (fs.alive && !owned(f).length && !(f === 'umbral' && umbAsleep())) { fs.alive = false; state.armies = state.armies.filter(a => a.f !== f); addLog(`${F[f].name}${_t(" ha caído. Su linaje se apaga.")}`, 'me', { [f]: 'bad' }); sagaEvent('fall', f); }
  }
  const hs = humanList();
  if (!hs.some(f => state.factions[f].alive)) return endMP([], _t('Todos los reinos de los jugadores han caído. La IA escribe la crónica de Valdmora.'), 'derrota');
  const teams = {};
  for (const f of FIDS) if (state.factions[f].alive) (teams[teamOf(f)] = teams[teamOf(f)] || []).push(f);
  const tname = (t, m) => mpMode() === 'teams' && (t === 'A' || t === 'B') ? `${_t("El equipo ")}${t}` : mpMode() === 'coop' && t === 'H' ? _t('Los jugadores') : F[m[0]].name;
  for (const t in teams) {
    const m = teams[t], v = teamVictory(t, m); if (!v) continue;
    const all = FIDS.filter(f => teamOf(f) === t);
    if (v === 'ceniza' && !hs.includes('umbral')) return endMP([], _t('La ceniza cubre Valdmora. La Hueste de Umbral domina el 35 % del mapa y todos los reinos caen con ella.'), 'ceniza');
    const pl = mpMode() === 'coop' && t === 'H';
    const why = v === 'conquista' ? `${tname(t, m)} ${pl ? _t('toman') : _t('toma')}${_t(" todas las capitales. Victoria por conquista.")}` : v === 'corona' ? `${tname(t, m)} ${pl ? _t('se coronan') : _t('se corona')}${_t(" en Valcorona. Victoria por la corona.")}` : _t('La ceniza cubre Valdmora. Victoria de la Hueste de Umbral.');
    return endMP(all, why, v);
  }
  if (state.time >= endHour()) {
    const sc = {}; for (const t in teams) sc[t] = teams[t].reduce((s, f) => s + prestige(f), 0);
    const ord = Object.keys(sc).sort((a, b) => sc[b] - sc[a]), best = ord[0];
    if (ord[1] && sc[best] < sc[ord[1]] * prestigeLead()) return null;
    return endMP(FIDS.filter(f => teamOf(f) === best), `${_t("Pasado el día ")}${paceOf().end}, ${tname(best, teams[best])} ${mpMode() === 'coop' && best === 'H' ? _t('acumulan') : _t('acumula')}${_t(" más prestigio (")}${sc[best]}${_t(" puntos). Victoria por prestigio.")}`, 'prestigio');
  }
  return null;
}
// ---------- Órdenes: todo lo que un jugador puede hacer, validado ----------
// sirve igual en solitario, en el anfitrión de una partida en vivo y al resolver un turno
function runCmd(f, c) {
  if (!c || !state.factions[f] || (!state.factions[f].alive && c.k !== 'cap')) return false;
  const A = id => state.armies.find(x => x.id === id && x.f === f);
  const Pm = id => { const p = state.provs[id]; return p && p.owner === f ? p : null; };
  switch (c.k) {
    case 'move': { const a = A(c.a); if (!a) return false; if (c.chain && (a.at === null || a.path.length || (a.ord && a.ord.length))) { a.ord = a.ord || []; if (a.ord.length >= 8) return false; a.ord.push(c.dest); return true; } a.ord = []; return orderMove(a, c.dest); }
    case 'gar': { const a = A(c.a); return !!a && garnish(a); }
    case 'ungar': { const a = A(c.a); if (!a || a.gar == null || trapped(a)) return false; ungar(a); return true; }
    case 'sally': { const a = A(c.a); return !!a && sally(a); }
    case 'smode': { const a = A(c.a); if (!a || a.atWall == null || !['asaltar', 'cercar'].includes(c.m)) return false; const p = P(a.atWall), l = wallMen(p).filter(b => b.f === f); if (c.m === 'asaltar' && !canAssault(p, l)) return false; for (const b of l) b.mode = c.m; return true; }
    case 'lift': { const a = A(c.a); return !!a && a.at === null && a.atWall === a.to && !a.meet && turnBack(a); }
    case 'retreat': { const a = A(c.a); return !!a && retreat(a); }
    case 'stop': { const a = A(c.a); if (!a) return false; a.path = []; a.ord = []; return true; }
    case 'rename': { const a = A(c.a), n = String(c.n || '').replace(/[<>]/g, '').trim().slice(0, 32); if (!a) return false; a.name = n || autoArmyName(f); return true; }
    case 'clearord': { const a = A(c.a); if (!a) return false; a.ord = []; return true; }
    case 'split': { const a = A(c.a); if (!a || a.at === null) return false; return splitArmy(a, 0.5); }
    case 'merge': {
      const g = (c.ids || []).map(A).filter(Boolean); let n = 0;
      for (const x of g) for (const y of g) if (x !== y && x.gar == null && y.gar == null && x.at !== null && x.at === y.at && !x.path.length && !y.path.length && count(y.u) > 0 && count(x.u) > 0 && count(x.u) + count(y.u) <= armySize(x.f) + 0.01) { mixXp(x, y); for (const k of UT) { x.u[k] += y.u[k]; y.u[k] = 0; } x.eng = Math.min(ENG_MAX, (x.eng || 0) + (y.eng || 0)); y.eng = 0; n++; }
      state.armies = state.armies.filter(x => count(x.u) > 0.01); return n;
    }
    case 'eng': { const a = A(c.a); if (!a) return false; return buyEngine(a); }
    case 'rec': { const p = Pm(c.p); return !!p && queueUnit(f, p, c.t, c.n || 1); }
    case 'build': { const p = Pm(c.p); return !!p && queueBuild(f, p, c.b); }
    case 'conq': { const p = Pm(c.p); if (!p || !p.conq || p.conq.f !== f || state.time > p.conq.until || !CONQ_N[c.m] || (c.m === 'sack' && p.conq.h != null)) return false; if (c.m === 'raze' && !canRaze(p)) return false; if (c.m === 'cap') { delete p.conq; return true; } return conqDo(p, f, c.m); }
    case 'unq': { const p = Pm(c.p); if (!p) return false; cancelQueue(p, c.i); return true; }
    case 'auto': { const p = Pm(c.p); if (!p) return false; p.auto = !!c.on; return true; }
    case 'autoall': { for (const p of owned(f)) p.auto = !!c.on; return true; }
    case 'autof': { const p = Pm(c.p); if (!p || !AUTO_F[c.v]) return false; p.autoF = c.v; p.auto = true; return true; }
    case 'autotrade': { state.factions[f].autoTrade = !!c.on; return true; }
    case 'autores': { if (!(c.v in AUTO_RES)) return false; state.factions[f].autoRes = c.v; return true; }
    case 'war': return !!F[c.t] && c.t !== f && rel(f, c.t).st !== 'guerra' && declareWar(f, c.t);
    case 'prop': return !!F[c.t] && c.t !== f && playerPropose(c.t, c.kind, f, c.x);
    case 'gift': return !!F[c.t] && gift(f, c.t);
    case 'spy': return spySend(f, P(c.p), c.m);
    case 'ev': return evGo(f, +c.i);
    case 'ans': { const i = state.proposals.findIndex(p => p.from === c.from && (p.to || state.player) === f && p.kind === c.kind); if (i < 0) return false; answerProposal(i, !!c.y, f); return true; }
    case 'tech': return startResearch(f, c.t);
    case 'dec': return decree(f, c.t);
    case 'deca': { if (!DECREE[c.t]) return false; (state.factions[f].decA || (state.factions[f].decA = {}))[c.t] = c.on ? 1 : 0; return true; }
    case 'trade': return trade(f, c.from, c.to, c.n);
    case 'cap': {
      if (!state.capWait || !state.capWait.includes(f)) return false;
      const o = capOptions(f).find(o => o.p.id === c.p && o.tag === c.tag); if (!o) return false;
      setCapital(f, c.p, c.tag); state.capWait = state.capWait.filter(x => x !== f);
      addLog(`${_t("Tu corte se instala en ")}${P(c.p).name} (${CAP_TAGS[c.tag].n}).`, 'me', f); return true;
    }
  }
  return false;
}
// ---------- Tutorial (Emiliano 2026-12-09): misiones cortas al empezar; mientras duran, la IA no recluta ----------
const TUT_DAYS = 8; // tope: pasado este día la IA vuelve a reclutar aunque falten misiones
const tutHold = () => !!(state && state.tut && !state.tut.done && state.time < TUT_DAYS * 24);
// el ejército más cercano que puede ganar en t; si ninguno puede, el más fuerte (o null con sure)
function tutArmy(t, sure) {
  const me = state.player, d = x => Math.hypot(P(x.at).x - t.x, P(x.at).y - t.y), gar = defInfo(t, me).gar, ap = x => power(x.u, null, 'atk', me, false) * (0.4 + 0.6 * (x.mor ?? 1));
  const all = state.armies.filter(x => x.f === me && x.at !== null && !P(x.at).sea && count(x.u) >= 1);
  return all.filter(x => ap(x) >= gar * (sure ? 1.5 : 1.1)).sort((x, y) => d(x) - d(y))[0] || (sure ? null : all.sort((x, y) => ap(y) - ap(x))[0]) || null;
}
// en qué va la primera conquista: '' sin orden todavía, 'va' en camino, 'pelea' ya en la aldea; null si no es la misión actual
function tutConq() {
  const T = state && state.tut; if (!T || T.done || NET || !playing || TUT[T.i || 0].k !== 'conq' || !(T.target >= 0)) return null;
  const mine = state.armies.filter(a => a.f === state.player);
  return mine.some(a => a.at === T.target) ? 'pelea' : mine.some(a => (a.path.length || a.at === null) && lastStop(a) === T.target) ? 'va' : '';
}
// aldea neutral más cercana a tus provincias, por tierra (sin ruinas, ciudades ni bandidos)
function tutTarget(f) {
  const cap = state.provs.find(p => p.capital && p.owner === f) || owned(f)[0]; if (!cap) return -1;
  const start = owned(f).map(p => p.id);
  const ok = (p, strict) => p.owner === 'neutral' && !p.ruin && (!strict || (!p.city && !p.capital && p.trait !== 'bandidos'));
  for (const strict of [true, false]) {
    let layer = start.slice(); const vis = new Set(start);
    while (layer.length) {
      const next = [], hits = [];
      for (const id of layer) for (const n of GEO.adj[id]) if (n < NL && !vis.has(n)) { vis.add(n); next.push(n); if (ok(P(n), strict)) hits.push(P(n)); }
      // primero las que algún ejército tuyo puede tomar ya, y de esas la más cercana a ese ejército
      if (hits.length) { const v = p => { const a = tutArmy(p, true); return a ? pdist(P(a.at), p) : 1e6 + pdist(p, cap); }; return hits.map(p => [v(p), p.id]).sort((a, b) => a[0] - b[0])[0][1]; }
      layer = next;
    }
  }
  return -1;
}
// ---------- Objetivos secretos estilo TEG (Emiliano 2026-12-12): cada reino recibe uno al azar; cumplirlo da la victoria desde el día 10 ----------
const OBJ_DAY = 10, OBJ_COMUN = 0.5; // 2026-12-13: Emiliano los quiere más difíciles
// Regiones con nombre (como los continentes del TEG): se reparten las provincias de tierra en 4 a 7 zonas contiguas
const REG_NAMES = { N: _t('las Marcas del Norte'), S: _t('los Llanos del Sur'), E: _t('los Confines del Este'), O: _t('las Costas del Oeste'), NE: _t('las Cumbres del Nordeste'), NO: _t('los Bosques del Noroeste'), SE: _t('las Tierras del Sudeste'), SO: _t('los Valles del Sudoeste'), C: _t('el Corazón de Valdmora') };
function objRegions() {
  const L = state.provs.filter(p => !p.sea), n = L.length; if (!n) return null;
  let K = Math.max(4, Math.min(8, Math.round(n / 35)));
  const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  // k-medias sobre el mapa: semillas repartidas (la más al noroeste y luego la más lejana) y 10 vueltas de ajuste
  let seeds = [L.reduce((m, p) => p.x + p.y < m.x + m.y ? p : m, L[0])].map(p => ({ x: p.x, y: p.y }));
  while (seeds.length < K) { let best = null, bd = -1; for (const p of L) { const d = Math.min(...seeds.map(s => d2(p, s))); if (d > bd) { bd = d; best = p; } } seeds.push({ x: best.x, y: best.y }); }
  const of = new Array(NL).fill(-1);
  const assign = () => { for (const p of L) { let bk = 0, bd = Infinity; seeds.forEach((s, k) => { const d = d2(p, s); if (d < bd) { bd = d; bk = k; } }); of[p.id] = bk; } };
  for (let it = 0; it < 10; it++) { assign(); seeds = seeds.map((s, k) => { const m = L.filter(p => of[p.id] === k); return m.length ? { x: m.reduce((a, p) => a + p.x, 0) / m.length, y: m.reduce((a, p) => a + p.y, 0) / m.length } : s; }); }
  // zonas muy chicas (islas sueltas): se suman a la vecina más cercana
  for (let pass = 0; pass < K; pass++) { assign(); const sz = seeds.map((s, k) => L.filter(p => of[p.id] === k).length), k = sz.findIndex(v => v < n / K * 0.4); if (k < 0 || seeds.length <= 4) break; seeds.splice(k, 1); K--; }
  assign();
  // nombres por rumbo desde el centro del mapa
  const mx = L.reduce((a, p) => a + p.x, 0) / n, my = L.reduce((a, p) => a + p.y, 0) / n, span = Math.max(...L.map(p => Math.hypot(p.x - mx, p.y - my)));
  const used = new Set(), names = [];
  const cen = seeds.map((s, k) => { const m = L.filter(p => of[p.id] === k); return m.length ? { x: m.reduce((a, p) => a + p.x, 0) / m.length, y: m.reduce((a, p) => a + p.y, 0) / m.length } : s; });
  const order = cen.map((c, k) => k).sort((a, b) => Math.hypot(cen[a].x - mx, cen[a].y - my) - Math.hypot(cen[b].x - mx, cen[b].y - my));
  for (const k of order) {
    const c = cen[k], dx = c.x - mx, dy = c.y - my, r = Math.hypot(dx, dy) / span, ang = Math.atan2(-dy, dx) * 180 / Math.PI;
    const oct = ['E', 'NE', 'N', 'NO', 'O', 'SO', 'S', 'SE'][((Math.round(ang / 45) % 8) + 8) % 8];
    const four = ['E', 'N', 'O', 'S'][((Math.round(ang / 90) % 4) + 4) % 4];
    const tries = r < 0.28 ? ['C', oct, four] : [oct, four, 'C', 'N', 'S', 'E', 'O', 'NE', 'NO', 'SE', 'SO'];
    let nm = tries.find(t => !used.has(t)) || Object.keys(REG_NAMES).find(t => !used.has(t)); used.add(nm); names[k] = REG_NAMES[nm];
  }
  return { names, of };
}
const regOf = id => state.regs && id < NL ? state.regs.of[id] : -1;
const regIds = r => state.provs.filter(p => regOf(p.id) === r).map(p => p.id);
const objName = f => typeof f === 'string' && F[f] ? F[f].name : _t('un reino');
// tercer reino del objetivo de origen. Las partidas de v144-v146 lo perdieron (se guardaba en o.c, que pisaban los contadores): se recupera de las provincias
function objThird(o) {
  if (typeof o.a3 === 'string' && F[o.a3]) return o.a3;
  if (!state.home || !o.ids) return null;
  const known = new Set((state.home[o.a] || []).concat(state.home[o.b] || []));
  const id = o.ids.find(i => !known.has(i)); if (id == null) return null;
  const g = FIDS.find(x => (state.home[x] || []).includes(id)); if (g) o.a3 = g; return g || null;
}
const foreignCaps = f => state.provs.filter(p => p.capital && p.owner === f && !(state.home[f] || []).includes(p.id)).length;
const OBJ_KINDS = ['destruir', 'origen', 'capitales', 'region', 'mar', 'fundador', 'constructor', 'umbral', 'valcorona'];
function objAssign() {
  const realms = FIDS.filter(f => f !== 'umbral' && state.factions[f].alive && owned(f).length);
  state.home = {}; for (const f of FIDS) state.home[f] = owned(f).map(p => p.id);
  state.regs = objRegions(); state.obj = {};
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const coast = state.provs.filter(p => p.coast && !p.sea).length, caps = state.provs.filter(p => p.capital).length;
  const S = Math.max(0.7, Math.min(1.5, NL / 110)); // números según el tamaño del mapa
  const near = (f, g) => { const a = P((state.home[f] || [0])[0]), b = P((state.home[g] || [0])[0]); return Math.hypot(a.x - b.x, a.y - b.y); };
  let deck = shuf(OBJ_KINDS); const taken = new Set();
  for (const f of shuf(realms)) {
    const others = realms.filter(g => g !== f);
    const make = k => {
      if (k === 'destruir') { const t = shuf(others).find(g => !Object.values(state.obj).some(o => o.k === 'destruir' && o.t === g)); return t && { k, t, pv: Math.ceil(NL * 0.15) }; }
      if (k === 'origen') { const [a, b, c] = others.slice().sort((x, y) => near(f, x) - near(f, y)).slice(0, 5).sort(() => Math.random() - 0.5); return a && b && c && { k, a, b, a3: c, ids: state.home[a].concat(state.home[b], state.home[c]) }; } // a3, no 'c': o.c son los contadores
      if (k === 'capitales') return caps >= 6 && { k, n: caps >= 8 ? 4 : 3 };
      if (k === 'region') { if (!state.regs) return null; const home = regOf(state.home[f][0]), size = r => regIds(r).length;
        const rs = state.regs.names.map((_, r) => r).filter(r => r !== home && size(r) >= 6 && size(r) <= Math.max(26, NL * 0.3)).sort((x, y) => size(x) - size(y));
        const r = rs.length ? rs[Math.floor(Math.random() * Math.min(3, rs.length))] : null; return r != null && { k, r, extra: 8 }; }
      if (k === 'mar') return coast >= 24 && { k, n: Math.max(14, Math.min(40, Math.round(coast * 0.35))), s: 6 };
      if (k === 'fundador') return { k, n: Math.round(12 * S) };
      if (k === 'constructor') return { k, w: 2, s: 1, pv: Math.ceil(NL * 0.25) };
      if (k === 'umbral') return state.factions.umbral && state.factions.umbral.alive && { k, kill: Math.round(150 * S), p: 8 };
      if (k === 'valcorona') return f !== 'aldric' && P(VALCORONA).owner !== f && { k, al: 2, h: 120 };
      return null;
    };
    let o = null;
    for (const k of deck.filter(k => !taken.has(k)).concat(deck)) { o = make(k); if (o) break; }
    if (!o) o = { k: 'comun' };
    taken.add(o.k); if (taken.size >= deck.length) { taken.clear(); deck = shuf(OBJ_KINDS); }
    o.c = { kill: 0, tk: 0 }; state.obj[f] = o;
  }
}
// texto del objetivo
function objTitle(f, o = state.obj && state.obj[f]) {
  const t = objTitleRaw(f, o); return /undefined|\[object|\bnull\b|NaN/.test(t) ? _t('Objetivo común: dominar el ') + Math.round(OBJ_COMUN * 100) + _t(' % del mapa') : t;
}
function objTitleRaw(f, o) {
  if (!o) return '';
  if (o.pv) return objTitleRaw(f, { ...o, pv: 0 }) + `${_t(" y tener ")}${o.pv}${_t(" provincias")}`;
  switch (o.k) {
    case 'destruir': return `${_t("Destruir a ")}${objName(o.t)}`;
    case 'origen': { const t3 = objThird(o); return `${_t("Conquistar las tierras de origen de ")}${t3 ? `${objName(o.a)}, ${objName(o.b)}${_t(" y ")}${objName(t3)}` : `${objName(o.a)}${_t(" y ")}${objName(o.b)}`}`; }
    case 'capitales': return `${_t("Tener ")}${o.n}${_t(" capitales ajenas")}`;
    case 'region': return `${_t("Dominar ")}${state.regs.names[o.r]}${_t(" y ")}${o.extra}${_t(" provincias más fuera de ella")}`;
    case 'mar': return `${_t("Señor del mar: ")}${o.n}${_t(" provincias costeras y ")}${o.s}${_t(" astilleros")}`;
    case 'fundador': return `${_t("Fundador: tener ")}${o.n}${_t(" ciudades")}`;
    case 'constructor': return `${_t("Constructor: ")}${o.w}${_t(" maravillas y ")}${o.s}${_t(" súper obra")}`;
    case 'umbral': return `${_t("Azote de Umbral: matar ")}${o.kill}${_t(" soldados de Umbral y quitarle ")}${o.p}${_t(" provincias")}`;
    case 'valcorona': return `${_t("Rey de Valcorona: tener Valcorona ")}${Math.round(o.h / 24)}${_t(" días seguidos con ")}${o.al}${_t(" aliados")}`;
    default: return `${_t("Objetivo común: dominar el ")}${Math.round(OBJ_COMUN * 100)}${_t(" % del mapa")}`;
  }
}
// progreso: { v, max, txt, done }
function objProg(f) {
  const o = state.obj && state.obj[f]; if (!o) return null;
  if (o.pv) { const g = objProgBase(f, o), n = owned(f).length; return { v: g.v + Math.min(n, o.pv) * g.max / o.pv, max: g.max * 2, txt: `${g.txt} · ${n}${_t(" de ")}${o.pv}${_t(" provincias")}`, done: g.done && n >= o.pv }; }
  return objProgBase(f, o);
}
function objProgBase(f, o) {
  const mine = owned(f), cnt = fn => mine.filter(fn).length, pc = (v, m) => ({ v: Math.min(v, m), max: m });
  switch (o.k) {
    case 'destruir': { const n = owned(o.t).length, h = (state.home[o.t] || []).length || 4; return { v: o.ok ? h : Math.max(0, h - Math.min(h, n)), max: h, txt: o.ok ? `${objName(o.t)}${_t(" cayó por tu mano")}` : `${_t("Le quedan ")}${n}${_t(" provincias")}`, done: !!o.ok }; }
    case 'origen': { const v = o.ids.filter(id => P(id).owner === f).length; return { ...pc(v, o.ids.length), txt: `${v}${_t(" de ")}${o.ids.length}${_t(" provincias")}`, done: v >= o.ids.length }; }
    case 'capitales': { const v = foreignCaps(f); return { ...pc(v, o.n), txt: `${v}${_t(" de ")}${o.n}${_t(" capitales")}`, done: v >= o.n }; }
    case 'region': { const ids = regIds(o.r), v = ids.filter(id => P(id).owner === f).length, x = cnt(p => regOf(p.id) !== o.r); return { v: v + Math.min(x, o.extra), max: ids.length + o.extra, txt: `${v}${_t(" de ")}${ids.length}${_t(" en la región · ")}${Math.min(x, o.extra)}${_t(" de ")}${o.extra}${_t(" afuera")}`, done: v >= ids.length && x >= o.extra }; }
    case 'mar': { const v = cnt(p => p.coast), s = cnt(p => (p.b.puerto || 0) > 0); return { v: Math.min(v, o.n) + Math.min(s, o.s), max: o.n + o.s, txt: `${v}${_t(" de ")}${o.n}${_t(" costeras · ")}${s}${_t(" de ")}${o.s}${_t(" astilleros")}`, done: v >= o.n && s >= o.s }; }
    case 'fundador': { const v = cnt(isCity); return { ...pc(v, o.n), txt: `${v}${_t(" de ")}${o.n}${_t(" ciudades")}`, done: v >= o.n }; }
    case 'constructor': { const w = mine.reduce((a, p) => a + WONDERS.filter(k => p.b[k]).length, 0), s = cnt(p => p.b.supermuro || p.b.supercuartel || p.b.superastillero); return { v: Math.min(w, o.w) + Math.min(s, o.s), max: o.w + o.s, txt: `${w}${_t(" de ")}${o.w}${_t(" maravillas · ")}${s}${_t(" de ")}${o.s}${_t(" súper obra")}`, done: w >= o.w && s >= o.s }; }
    case 'umbral': { const k = Math.floor(o.c.kill), t = o.c.tk; return { v: Math.min(k, o.kill) / o.kill * 10 + Math.min(t, o.p) / o.p * 10, max: 20, txt: `${k}${_t(" de ")}${o.kill}${_t(" soldados · ")}${t}${_t(" de ")}${o.p}${_t(" provincias")}`, done: k >= o.kill && t >= o.p }; }
    case 'valcorona': { const al = FIDS.filter(g => g !== f && state.factions[g].alive && rel(f, g).st === 'alianza').length, held = P(VALCORONA).owner === f && al >= o.al ? state.time - (o.since ?? state.time) : 0;
      return { v: (P(VALCORONA).owner === f ? 1 : 0) + Math.min(al, o.al) + Math.min(held, o.h) / o.h * 3, max: 1 + o.al + 3, txt: `${_t("Valcorona ")}${P(VALCORONA).owner === f ? '✓' : '✗'} · ${al}${_t(" de ")}${o.al}${_t(" aliados · ")}${Math.floor(held / 24)}${_t(" de ")}${Math.round(o.h / 24)}${_t(" días")}`, done: held >= o.h }; }
    default: { const n = Math.ceil(NL * OBJ_COMUN), v = mine.length; return { ...pc(v, n), txt: `${v}${_t(" de ")}${n}${_t(" provincias")}`, done: v >= n }; }
  }
}
// cada hora: cuenta Valcorona, cambia al objetivo común si el suyo ya no se puede cumplir y avisa cuando alguien está cerca
function objTick() {
  if (!state.obj) return;
  for (const f in state.obj) {
    const o = state.obj[f]; if (!state.factions[f] || !state.factions[f].alive) continue;
    if (o.k === 'valcorona') { const al = FIDS.filter(g => g !== f && state.factions[g].alive && rel(f, g).st === 'alianza').length; if (P(VALCORONA).owner === f && al >= o.al) { if (o.since == null) o.since = state.time; } else o.since = null; }
    const lost = (o.k === 'destruir' && !o.ok && !state.factions[o.t].alive) || (o.k === 'umbral' && !state.factions.umbral.alive && !objProg(f).done);
    if (lost) { const was = objTitle(f, o); state.obj[f] = { k: 'comun', was, c: o.c }; if (isHuman(f)) { addLog(`${_t("Tu objetivo secreto ya no se puede cumplir (")}${was}${_t("). Pasas al objetivo común: ")}${objTitle(f)}.`, 'bad', f); if (typeof toast === 'function' && f === state.player) toast(_t('Tu objetivo secreto cambió al objetivo común.'), 'bad'); } continue; }
    if (!isHuman(f) && !o.warn && state.time >= (OBJ_DAY - 2) * 24) { const g = objProg(f); if (g && (g.v / g.max >= 0.75 || g.max - g.v <= 1)) { o.warn = 1; addLog(`${_t("Los espías avisan: ")}${objName(f)}${_t(" está cerca de cumplir su objetivo secreto.")}`, 'bad'); } }
  }
}
// ganchos del combate y de las capturas
function objKill(f, victim, n) { const o = state.obj && state.obj[f]; if (o && victim === 'umbral' && n > 0) o.c.kill += n; }
function objTake(f, old) {
  if (!state.obj) return; const o = state.obj[f];
  if (o && old === 'umbral') o.c.tk++;
  if (old !== 'neutral' && old !== f && !owned(old).length) for (const g in state.obj) { const q = state.obj[g]; if (q.k === 'destruir' && q.t === old && g === f) q.ok = 1; }
}
const objOpen = () => !!state.obj && state.time >= (OBJ_DAY - 1) * 24;
function objWinner(skip) { // primero el jugador, después los demás (skip: reino que ya ganó por objetivo y sigue jugando)
  if (!objOpen()) return null;
  const fs = Object.keys(state.obj).filter(f => f !== skip && state.factions[f] && state.factions[f].alive).sort((a, b) => isHuman(b) - isHuman(a));
  for (const f of fs) { const g = objProg(f); if (g && g.done) return f; }
  return null;
}
// la IA persigue su objetivo: más valor a las provincias que le sirven
function objVal(f, pr) {
  const o = state.obj && state.obj[f]; if (!o) return 0;
  switch (o.k) {
    case 'destruir': return pr.owner === o.t ? 1.2 : 0;
    case 'origen': return o.ids.includes(pr.id) ? 1.2 : 0;
    case 'capitales': return pr.capital && pr.owner !== 'neutral' ? 1 : 0;
    case 'region': return regOf(pr.id) === o.r ? 1 : 0;
    case 'mar': return pr.coast ? 0.6 : 0;
    case 'umbral': return pr.owner === 'umbral' ? 1.2 : 0;
    case 'valcorona': return pr.id === VALCORONA ? 2 : 0;
    case 'comun': return 0.2;
    default: return 0;
  }
}
const objFoe = (f, g) => { const o = state.obj && state.obj[f]; return !!o && ((o.k === 'destruir' && o.t === g) || (o.k === 'origen' && (o.a === g || o.b === g || objThird(o) === g)) || (o.k === 'valcorona' && P(VALCORONA).owner === g)); };
/*LOGIC-END*/