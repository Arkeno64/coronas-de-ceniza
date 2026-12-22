/*LOGIC-START*/
// tamaño del mundo: estándar 3000×2100; el mapa enorme tiene 3 veces la superficie (lados ×√3).
// El tamaño va dentro de la semilla (bit alto), así cualquier partida guardada o sala multijugador lo recupera.
let W = 3000, H = 2100, RS = 0.75, GW = W * RS, GH = H * RS, MS = 1;
const HUGE_BIT = 0x80000000;
const isHugeSeed = s => (s >>> 0) >= HUGE_BIT;
const MIX_BIT = 0x40000000; // reinos en lugares al azar
const isMixSeed = s => !!((s >>> 0) & MIX_BIT) || isReefSeed(s);
function setWorldSize(huge) { MS = huge ? Math.sqrt(3) : 1; RS = huge ? 0.55 : 0.75; W = Math.round(3000 * MS); H = Math.round(2100 * MS); GW = Math.round(W * RS); GH = Math.round(H * RS); }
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
  gnomo: { name: _t('Gremio de Tinkelhorn'), race: 'gnomo', people: _t('Gnomos del Engranaje'), rgb: [64, 160, 200], adv: _t('Investigación un 25 % más rápida y obras un 15 % más baratas. Tropas de tierra −1 de defensa.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'durnhal', artR: 'durn' },
  hada: { name: _t('Corte de Brumalia'), race: 'hada', people: _t('Hadas del Rocío'), rgb: [170, 128, 220], adv: _t('Ejércitos un 20 % más rápidos; con niebla de guerra solo se los ve desde provincias vecinas. Tropas −20 % de defensa y murallas −30 %.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'hada', artR: 'thalyr' },
  centauro: { name: _t('Tribus de Kethar'), race: 'centauro', people: _t('Centauros de la Estepa'), rgb: [210, 140, 70], adv: _t('Arqueros a caballo al precio de arqueros y ejércitos un 30 % más rápidos en llanuras. Murallas y obras de piedra un 30 % más caras.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'centauro', artR: 'marcas' },
  triton: { name: _t('Reino de Nerath'), race: 'triton', people: _t('Tritones de Nerath'), rgb: [220, 100, 90], adv: _t('Cruzan el mar nadando desde cualquier costa, sin barcos ni Embarque, más rápido que cualquier nave, y entran y salen del agua sin perder tiempo. +25 % de oro en provincias costeras. En tierra marchan un 45 % más lento, −20 % de ataque tierra adentro y −30 % de hierro. Sus provincias en tierra firme dan un 30 % menos de prestigio. Su capital está hundida en un arrecife en medio del mar: solo se llega por agua, y hay más arrecifes repartidos por el mar para conquistar.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'triton', artR: 'myrr' },
  gigante: { name: _t('Jarls de Hrimgard'), race: 'gigante', people: _t('Gigantes de Escarcha'), rgb: [120, 170, 210], adv: _t('Tropas +50 % de ataque y defensa. Tope de tropas al 60 %, reclutan un 30 % más lento y marchan un 20 % más lento. Lo que conquistan se vuelve tierra helada: defensa ×1,2 y frena a los demás, no a ellos.'), diff: _t('Se suman a los 8 reinos como un reino más, con 4 provincias propias lejos de las demás capitales.'), artF: 'gigante', artR: 'durn' },
};
// Pueblos publicados: solo los que ya tienen su arte propio (Emiliano 2026-12-12: "solo los trolls"). Los demás siguen definidos para partidas guardadas y se suman a medida que llegue su arte.
const PB_LIVE = ['troll', 'gigante', 'hada', 'centauro', 'triton'];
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
const layoutOf = s => { const l = (s >>> 0) & 0x3fffffff; return l >= 1e9 ? WORLD_TYPES[(l - 1e9) % 8] || 'tres' : 'tres'; };
// Todos los mundos nuevos son redondos (Emiliano 2026-12-12: "todos los mapas deben de ser así"): sus semillas van por encima de WRAP_L,
// donde las viejas nunca llegan, así una partida guardada antes conserva su mapa plano. El tipo sigue en (l - 1e9) % 8.
const WRAP_L = 1e9 + 9e6 * 8;
const isWrapSeed = s => ((s >>> 0) & 0x3fffffff) >= WRAP_L;
const seedWithLayout = (rnd, type) => WRAP_L + Math.floor(rnd * 2e5) * 8 + Math.max(0, WORLD_TYPES.indexOf(type));
// Arrecife hundido de los tritones (Emiliano 2026-12-21): las partidas con tritones llevan 4 provincias submarinas en medio del mar.
// La marca va en la semilla (un tramo que ninguna partida anterior usa), así guardados y multijugador recuperan el mismo mapa.
const REEF_L = WRAP_L + 2e5 * 8, REEF_N = 17700;
const isReefSeed = s => ((s >>> 0) & 0x3fffffff) >= REEF_L;
// Más arrecifes sueltos por el mar (Emiliano 2026-12-21): el tramo ya está lleno, así que la marca es no llevar MIX_BIT (las de v206 siempre lo llevan
// y conservan su mapa con un solo arrecife); los reinos salen igual en lugares al azar.
const manyReefs = s => isReefSeed(s) && !((s >>> 0) & MIX_BIT);
const reefSeed = s => { if (isReefSeed(s)) return s >>> 0; const l = (s >>> 0) & 0x3fffffff; return (((s >>> 0) & HUGE_BIT) | (REEF_L + (Math.floor((l >= 1e9 ? l - 1e9 : l) / 8) % REEF_N) * 8 + Math.max(0, WORLD_TYPES.indexOf(layoutOf(s))))) >>> 0; };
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
const OLD_NAMES = { 'Bosque Lirio': 'bosque', 'Velo Gris': 'bosque', 'Fuentenieve': 'bosque', 'Robledal': 'bosque', 'Picos Hondos': 'montana', 'Hornoviejo': 'montana', 'Cumbre Helada': 'montana', 'Dientes de Lobo': 'montana', 'Colinas de Brasa': 'colina', 'Pasos Grises': 'colina', 'El Yermo': 'colina', 'Campos de Oro': 'llanura', 'Vado del Ciervo': 'llanura', 'Lindemar': 'llanura', 'Valle de Orn': 'llanura', 'Marjal de Juncos': 'llanura', 'Tres Torres': 'llanura', 'Bahía Turquesa': 'costa', 'Cabo Corsario': 'costa', 'Dunas de Nácar': 'costa', 'Ciénaga Ámbar': 'costa', 'Llanos de Ceniza': 'ceniza', 'Garganta Negra': 'ceniza', 'Brasas Rotas': 'ceniza' };
const SYL_A = ['Val', 'Mor', 'Ar', 'Bel', 'Cal', 'Dor', 'El', 'Fen', 'Gal', 'Har', 'Ist', 'Kel', 'Lor', 'Mar', 'Nor', 'Os', 'Pel', 'Ros', 'Sar', 'Tor', 'Ul', 'Ver', 'Yr', 'Bran', 'Cor', 'Drav', 'Eld', 'Gor', 'Hal', 'Lin', 'Mir', 'Ner', 'Ost', 'Rav', 'Sil', 'Tal', 'Wen', 'Aes', 'Thar', 'Bri'];
const SYL_B = ['dor', 'mar', 'wen', 'gard', 'hal', 'ford', 'mere', 'rin', 'oth', 'ias', 'orn', 'ath', 'eth', 'ion', 'os', 'ham', 'dun', 'vel', 'wick', 'aran', 'ost', 'hen'];
const TPL = {
  llanura: [_t('Campos de %'), _t('Vega de %'), _t('Llanos de %'), '%', '%', _t('Prados de %')],
  bosque: [_t('Bosque de %'), _t('Umbría de %'), _t('Fronda de %'), '%', '%'],
  montana: [_t('Picos de %'), _t('Cumbres de %'), _t('Paso de %'), '%'],
  colina: [_t('Colinas de %'), _t('Lomas de %'), _t('Atalaya de %'), '%'],
  arrecife: [_t('Arrecife de %'), _t('Jardín de coral de %'), _t('Fosa de %'), _t('Bajos de %')],
  costa: [_t('Puerto %'), 'Cabo %', _t('Bahía de %'), _t('Playas de %'), '%'],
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
  const rng = mulberry32(WSEED), D = 100, pts = [], TRIES = Math.round(50000 * MS * MS);
  const far = (x, y, d) => pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= d * d);
  for (const f in HOMES) pts.push([HOMES[f][0], HOMES[f][1]]);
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
function assignWorld(geo, area) {
  if (SEEDS[0][0]) return;
  const rng = mulberry32(WSEED + 77), N = SEEDS.length, taken = new Set();
  const dist = (i, x, y) => Math.hypot(SEEDS[i][1] - x, SEEDS[i][2] - y);
  Object.keys(HOMES).forEach(f => {
    const [hx, hy] = HOMES[f]; let cap = -1, bd = 1e12;
    SEEDS.forEach((s, i) => { const d = dist(i, hx, hy); if (!taken.has(i) && area[i] > 2400 && d < bd) { bd = d; cap = i; } });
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

function seaAt(x, y) { x = wmod(x); const px = Math.floor(x * RS), py = Math.floor(y * RS); if (px < 0 || py < 0 || px >= GW || py >= GH) return -1; const k = GEO.sids[py * GW + px]; return k < 0 ? -1 : NL + k; }
// nuevo mundo para una partida: borra todo lo generado y lo vuelve a crear con otra semilla
function resetWorld(seed) {
  WSEED = seed >>> 0; setWorldSize(isHugeSeed(WSEED)); SEEDS.length = 0; LANDCOMP = null; for (const k in DEPOSITS) delete DEPOSITS[k];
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
const wallBlocks = (f, q, from) => walledUp(q) && f !== q.owner && rel(f, q.owner).st !== 'alianza' && !(from != null && from < NL && P(from).owner === q.owner);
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
    puerto: p.coast ? 3 + (p.trait === 'puerto' ? 1 : 0) : -99,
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
  if (tag === 'puerto' && !nw.coast) tag = 'cuartel';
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
  if (f !== 'neutral' && f !== 'umbral') out.oro += roadGold(f) * pi;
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
const popSpeed = p => Math.max(0.5, Math.min(2.2, 0.4 + (p.pop ?? popInit(p)) / 12));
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
  muro:    { n: _t('Murallas'), max: 5, d: _t('Más defensa y asedios más largos. Dos provincias tuyas vecinas con murallas comparten el muro y resisten más'), cost: l => ({ piedra: 150 + 150 * l, madera: 40 + 30 * l, oro: 30 + 30 * l }), time: l => 20 + 14 * l },
  cuartel: { n: _t('Cuartel'), max: 5, city: true, d: _t('Permite reclutar lanceros y arqueros. Solo en ciudades. Cada nivel extra entrena las tropas de tierra un 10 % más rápido'), cost: l => l ? ({ madera: 30 + 20 * l, piedra: 25 * l, oro: 25 + 20 * l }) : ({ madera: 35, oro: 25 }), time: l => 12 + 8 * l },
  establo: { n: _t('Establos'), max: 5, city: true, need: 'cuartel', d: _t('Permite reclutar caballería. Cada nivel extra entrena la caballería un 10 % más rápido'), cost: l => l ? ({ madera: 35 + 20 * l, piedra: 20 * l, oro: 35 + 20 * l, grano: 25 + 12 * l }) : ({ madera: 40, oro: 35, grano: 25 }), time: l => 16 + 8 * l },
  almacen: { n: _t('Almacenes'), max: 5, city: true, d: _t('Cada nivel sube la capacidad de todos los recursos. Solo en ciudades'), cost: l => ({ madera: 64 + 40 * l, piedra: 40 + 32 * l, oro: 24 + 24 * l }), time: l => 14 + 10 * l },
  atalaya: { n: _t('Atalaya'), max: 1, fog: true, d: _t('Torre de vigía: con niebla de guerra ves a 3 provincias de distancia'), cost: () => ({ madera: 100, piedra: 80, oro: 40 }), time: () => 20 },
  puerto:  { n: _t('Astillero'), max: 5, coast: true, d: _t('Construye barcos: transportes y galeras. Nivel 2: carracas. Desde el nivel 3, cada nivel bota los barcos un 10 % más rápido'), cost: l => ({ madera: 52 + 40 * l, oro: 32 + 26 * l }), time: l => 18 + 10 * l },
  ciudad:  { n: _t('Fundar ciudad'), max: 1, village: true, d: _t('La aldea crece a ciudad: más oro y grano, permite mercado y establos. Necesita 10 mil habitantes'), cost: () => ({ madera: 175, oro: 150, grano: 125, piedra: 75 }), time: () => 36 },
  supermuro:      { n: _t('Supermuralla'), max: 1, capSuper: true, d: _t('Segunda muralla colosal alrededor de la capital: +60 % de defensa y asedios el doble de largos, además de las murallas normales'), cost: () => ({ piedra: 900, hierro: 240, oro: 480, madera: 180 }), time: () => 150 },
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
function buildCost(p, k) {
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
function conqDo(p, f, mode) {
  if (mode === 'raze' && !canRaze(p)) mode = 'sack';
  delete p.conq;
  if (mode !== 'sack' && mode !== 'raze') return false;
  const loot = conqLoot(p, mode), R = state.factions[f].res;
  for (const r of RES) R[r] += loot[r];
  for (const k in p.b) if (k !== 'ciudad') p.b[k] = 0;
  delete p.dmg; p.queue = p.queue.filter(q => q.kind === 'unit' && canRecruit(p, q.t)); p.wallDmg = 0; p.breach = false;
  p.pop = Math.max(1, (p.pop || 1) * (mode === 'raze' ? RAZE_POPL : SACK_POPL));
  if (mode === 'raze') { p.city = false; p.roadAt = 0; }
  ROADV++; state.dirty = true;
  const tot = RES.reduce((a, r) => a + loot[r], 0);
  addLog(mode === 'raze' ? `${F[f].name}${_t(" arrasa ")}${p.name}${_t(": ya no es ciudad (+")}${tot}${_t(" recursos).")}` : `${F[f].name}${_t(" saquea ")}${p.name}${_t(": no quedan edificios (+")}${tot}${_t(" recursos).")}`, '', { [f]: 'good' });
  return true;
}
// la IA elige al momento: Umbral arrasa casi siempre; el resto captura salvo que la ciudad tenga poco que reparar o esté en peligro
function aiConq(p, f) {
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
const canRecruit = (p, t) => U[t] && U[t].req ? U[t].req(p) : t === 'gua' ? !!p.b.supercuartel : t === 'lev' ? !!p.b.superastillero || ((p.b.puerto || 0) >= 2 && p.owner !== 'neutral' && has(p.owner, 'u_levi')) : isShip(t) ? (p.b.puerto || 0) >= (t === 'nav' ? 2 : 1) : (p.capital || (!!p.b.cuartel && isCity(p))) && (t !== 'cab' || p.capital || !!p.b.establo);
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
    for (const a of state.armies) if (a.f === f && count(a.u) >= 8 && !engBlock(a) && (a.eng || 0) < 2 && Math.random() < 0.05) buyEngine(a);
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
      const sp = A.sea || pr.sea ? 1.1 : TER[pr.terrain].spd * (pr.trait === 'pantano' ? 0.7 : 1) * (onRoad(id, n) ? ROAD_SPD : 1);
      const c = c0 + pdist(A, pr) / sp + 1e-3;
      if (c < (cost.get(n) ?? 1e18)) { cost.set(n, c); prev.set(n, id); push([c, n]); }
    }
  }
  return null;
}
function orderMove(a, dest) {
  let start;
  if (a.at !== null) start = a.at;
  else { if (a.prog < 0.5 && P(a.from).owner === a.f) { [a.from, a.to] = [a.to, a.from]; a.prog = 1 - a.prog; } start = a.to; }
  if (start === dest && a.at !== null) { a.path = []; return true; }
  const path = findPath(a.f, start, dest, a.u);
  if (!path) return false;
  a.path = path;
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
function splitArmy(a, fr) {
  if (!armyRoom(a.f)) return null;
  const u = {}; for (const k of UT) { u[k] = Math.floor(a.u[k] * fr); a.u[k] -= u[k]; }
  if (count(u) < 1) { for (const k of UT) a.u[k] += u[k]; return null; }
  const b = newArmy(a.f, a.at, u); b.xp = a.xp || 0; return b;
}
// ejércitos por provincia, recalculado una vez por cuadro (antes se filtraba la lista entera por cada ejército)
let APOS = null;
function armiesHere(id) {
  if (!APOS || APOS.t !== state.time || APOS.n !== state.armies.length || APOS.s !== state) { const m = new Map(); for (const b of state.armies) if (b.at !== null) { let l = m.get(b.at); if (!l) m.set(b.at, l = []); l.push(b); } APOS = { t: state.time, n: state.armies.length, s: state, m }; }
  return APOS.m.get(id) || [];
}
function armyPos(a) {
  if (a.at !== null) {
    const p = P(a.at), here = armiesHere(a.at), i = here.indexOf(a), n = here.length;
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
  if (hot) { if (!has(a.f, 'u_trfu')) for (const k of UT) a.u[k] *= RACE(a.f) === 'centauro' ? 0.95 : 0.9; a.mor = Math.max(0.3, (a.mor ?? 1) - 0.2); }
  return true;
}
// red de caminos (Emiliano 2026-12-08): cada ciudad se une con las 2 más cercanas por tierra (hasta 5 provincias); por camino se marcha un 50 % más rápido
let ROADE = { sig: '', m: new Map(), pairs: [] }, ROADV = 0; // ROADV sube cuando cambia un dueño o una relación: así no se recalcula la firma en cada consulta
// los caminos unen ciudades propias o de aliados; una ciudad conquistada tarda 2 días en hacer los suyos (p.roadAt)
const hasRoad = p => isCity(p) && p.terrain !== 'arrecife' && p.owner !== 'neutral' && !(p.roadAt > state.time);
const roadLink = (a, b) => a === b || (rel(a, b) || {}).st === 'alianza'; // un reino fuera de la partida no tiene relación
function roadEdges() {
  if (ROADE.t === state.time && ROADE.st === state && ROADE.v === ROADV) return ROADE.m;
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
    const v = A.sea || B.sea ? MARCH * seaSpeed(a) : MARCH * armySpeed(a) * terSpd(a, B) * (B.trait === 'pantano' ? 0.7 : 1) * (has(a.f, 'caminos') ? 1.25 : 1) * (decOn(a.f, 'raciones') ? 1.2 : 1) * (onRoad(a.from, a.to) ? ROAD_SPD : 1) * (has(a.f, 'u_send') ? (B.terrain === 'bosque' ? 1.5 : 1.25) : 1);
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
      const sA = (fa === p.owner ? power(uA, uB, 'def', fa) * defMult(p) : power(uA, uB, 'atk', fa, sea) * (fb === p.owner ? 1 : defMult(p, fa) * 0.5 + 0.5)) * vetOf(A) * (RACE(fa) === 'triton' && !p.coast && !sea ? 0.8 : 1);
      const sB = (fb === p.owner ? power(uB, uA, 'def', fb) * defMult(p) : power(uB, uA, 'atk', fb, sea) * (fa === p.owner ? 1 : defMult(p, fb) * 0.5 + 0.5)) * vetOf(B) * (RACE(fb) === 'triton' && !p.coast && !sea ? 0.8 : 1);
      const K = 0.065 * dt * rnd(0.85, 1.15), mA = 0.4 + 0.6 * moraleOf(A), mB = 0.4 + 0.6 * moraleOf(B);
      const eA = fa !== p.owner && p.b.muro ? 1 + 0.1 * engAt(pid, fa) * (has(fa, 'u_mart') ? 2 : 1) : 1, eB = fb !== p.owner && p.b.muro ? 1 + 0.1 * engAt(pid, fb) * (has(fb, 'u_mart') ? 2 : 1) : 1;
      const kB = applyDamage(B, sA * mA * eA * K, sea), kA = applyDamage(A, sB * mB * eB * K, sea); giveXp(A, kB); giveXp(B, kA); if (state.obj) { objKill(fa, fb, kB); objKill(fb, fa, kA); }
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
      p.gar = Math.max(0, garOf(p) - kG); giveXp(A, kG); if (state.obj) objKill(att, p.owner, kG); p.siege = null;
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
    const kB = applyDamage([b], sA * K) || 0, kA = applyDamage([a], sB * K) || 0; giveXp([a], kB); giveXp([b], kA); if (state.obj) { objKill(a.f, b.f, kB); objKill(b.f, a.f, kA); }
    const A = P(a.from), B = P(a.to), near = (a.from < a.to ? a.prog : 1 - a.prog) < 0.5 ? P(Math.min(a.from, a.to)) : P(Math.max(a.from, a.to));
    const [x, y] = armyPos(a);
    battleTick('m' + Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id), near.sea ? (A.sea ? B : A) : near, a.f, b.f, kA + kB, count(a.u) + count(b.u), x, y, true, [a, b]);
  }
  for (const a of state.armies) {
    if (a.at === null) continue;
    const q = P(a.at);
    // sin barcos suficientes en alta mar, las tropas que sobran se ahogan
    if (q.sea && !canSail(a.f, a.u)) { const cap = capOf(a.u), L = landN(a.u); if (L > cap) for (const k of LANDU) a.u[k] *= cap / L; }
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
function capture(p, f) {
  p.gar = 0;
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
  const old = p.owner; p.owner = f; ROADV++; if (old !== 'neutral' && old !== f) { const r = rel(f, old); if (r.st === 'guerra') { r.tk = state.time; r.net = (r.net || 0) + (f < old ? 1 : -1); } } p.siege = null; p.queue = []; p.pop = Math.max(1, (p.pop ?? popInit(p)) * 0.75); p.b.muro = Math.max(0, p.b.muro - 1); p.wallDmg = wallMax(p); p.breach = p.b.muro > 0; p.b.prod = Math.max(0, p.b.prod - 1); state.dirty = true;
  if (isCity(p) && old !== 'neutral') { p.roadAt = state.time + 48; if (isHuman(f)) addLog(`${_t("Construyendo los caminos de ")}${p.name}${_t(": 2 días antes de cualquier otra obra.")}`, '', f); }
  addLog(`${F[f].name}${_t(" toma ")}${p.name}${old === 'neutral' ? '' : _t(' de ') + F[old].name}.`, '', { [f]: 'good', [old]: 'bad' }); sagaEvent('take', f, old, p); objTake(f, old);
  if (p.capital && old !== 'neutral') addLog(`${_t("¡Cae la capital ")}${p.name}${_t("! El estandarte de ")}${F[old].name}${_t(" arde.")}`, 'me', { [f]: 'good', [old]: 'bad' });
  delete p.conq;
  if (isCity(p)) {
    conqDamage(p);
    if (isHuman(f)) { p.conq = { f, until: state.time + conqWin() }; addLog(`${p.name}${_t(": elige Capturar, Saquear o Arrasar.")}`, 'me', f); }
    else conqDo(p, f, aiConq(p, f));
  }
}
function mergeIdle() {
  const seen = new Map();
  for (const a of state.armies) {
    if (a.at === null || a.path.length || isHuman(a.f)) continue; // los ejércitos del jugador solo se unen con el botón Unir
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
  for (const f of FIDS) { const o = out[f]; o.grano -= upkeepOf(f); if (f !== 'umbral') o.oro += roadGold(f) * pi[f]; }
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
    p.pop = Math.min(Math.max(p.pop, popCap(p)) , p.pop + popGrowth(p) * dt);
    if (p.roadAt && p.roadAt <= state.time) { p.roadAt = 0; if (isHuman(p.owner)) addLog(`${_t("Caminos terminados en ")}${p.name}${_t(": ya está unida a tu red.")}`, 'good', p.owner); }
    const q = p.queue[0]; if (!q || p.owner === 'neutral') continue;
    if (p.roadAt > state.time) continue; // primero los caminos
    q.left -= dt * popSpeed(p) * (decOn(p.owner, q.kind === 'unit' ? 'fiesta' : 'jornales') ? 1.25 : 1);
    if (q.left <= 0) {
      if (q.kind === 'unit') {
        const lim = armySize(p.owner);
        let a = state.armies.find(x => x.at === p.id && x.f === p.owner && !x.path.length && count(x.u) + q.n <= lim);
        if (!a && armyRoom(p.owner)) a = newArmy(p.owner, p.id, zero());
        if (!a) { q.left = 0; if (!q.wait) { q.wait = true; if (isHuman(p.owner)) addLog(`${_t("Reclutas esperando en ")}${p.name}${_t(": llegaste al límite de ")}${armyCap(p.owner)}${_t(" ejércitos y los de la provincia están completos. Saca un ejército de allí o funda otra ciudad.")}`, 'bad', p.owner); } continue; }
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
const BIG_BATTLE = 12; // bajas totales para que una batalla quede en la historia
function battleTick(key, p, fa, fb, dead, size, x, y, road, armies) {
  const B = state.btl || (state.btl = {}); let b = B[key];
  if (!b) b = B[key] = { p: p.id, t0: state.time, f: {}, dead: 0, max: 0, x, y, road, gens: {} };
  b.t1 = state.time; b.dead += dead; b.max = Math.max(b.max, size); b.x = x; b.y = y;
  for (const a of armies) { const g = b.f[a.f] || (b.f[a.f] = { n: 0, start: 0 }); const c = count(a.u); g.n = c; if (!g.start) { g.start = c; g.u = Object.keys(a.u).filter(k => a.u[k] >= 0.5).sort((x, y) => a.u[y] - a.u[x])[0]; } if (a.gen && a.f !== 'neutral') { b.gens[a.f] = a.gen; (b.aid || (b.aid = {}))[a.id] = a.f; } }
}
function closeBattles() {
  const B = state.btl; if (!B) return;
  for (const k in B) {
    const b = B[k]; if (state.time - b.t1 < 1.5) continue;
    delete B[k]; (state.btlDead || (state.btlDead = [])).push(Math.round(b.dead));
    const fell = battleFell(b); if (b.dead < BIG_BATTLE) { smallFell(b, fell); continue; }
    const p = P(b.p), fs = Object.keys(b.f);
    // ganador: quien conserva más de su fuerza inicial
    const left = f => b.f[f].n / Math.max(1, b.f[f].start);
    const win = fs.slice().sort((x, y) => left(y) - left(x))[0], lose = fs.filter(f => f !== win);
    const nm = battleName(p, b.road);
    const rec = { id: (state.btlN = (state.btlN || 0) + 1), name: nm, p: p.id, x: b.x, y: b.y, t: b.t0, dead: Math.round(b.dead), win, lose, gens: b.gens, fell, size: Math.round(b.max) };
    try { rec.story = battleStory(b, rec, p); } catch (e) { rec.story = ''; }
    (state.battles || (state.battles = [])).push(rec); if (state.battles.length > 80) state.battles.shift();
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
  const place = b.road ? `${_t("en el camino de ")}${p.name}` : `${ter}${_t(" de ")}${p.name}`;
  const atk = p.owner === lose ? win : p.owner === win ? lose : (W.start >= (Lz.start || 0) ? win : lose), def = atk === win ? lose : win;
  const nA = Math.round((b.f[atk] || {}).start || 0), nD = Math.round((b.f[def] || {}).start || 0);
  const s1 = `${when}${_t(" del ")}${dayS(b.t0)}${sky}, ${who(atk)} ${pick(who(atk).startsWith('los ') ? [_t('cayeron sobre'), _t('marcharon contra'), _t('salieron al encuentro de')] : [_t('cayó sobre'), _t('marchó contra'), _t('salió al encuentro de')])} ${who(def) === nm(def) ? nm(def) : `${nm(def)}${_t(", que mandaba ")}${who(def)},`} ${place}. Eran ${nA}${_t(" contra ")}${nD}.`;
  const UV = { lan: f => `${_t("los lanceros de ")}${nm(f)} ${pick([_t('cerraron filas y aguantaron la carga'), _t('clavaron las picas en el barro y no cedieron')])}`, arq: f => `${_t("los arqueros de ")}${nm(f)} ${pick([_t('oscurecieron el cielo con sus flechas'), _t('tiraron hasta vaciar las aljabas')])}`,
    cab: f => `${_t("la caballería de ")}${nm(f)} ${pick([_t('cargó por el flanco'), _t('rompió la línea en una sola carga')])}`, cat: f => `${_t("las catapultas de ")}${nm(f)} ${pick([_t('abrieron huecos en las filas'), _t('llovieron piedras sobre el enemigo')])}` };
  const uw = UV[W.u], ul = UV[Lz.u];
  const s2 = uw ? `${cap(uw(win))}${ul && Lz.u !== W.u ? `${_t(", aunque ")}${ul(lose)}${_t(" al principio")}` : ''}.` : ul ? `${cap(ul(lose))}${_t(", pero no alcanzó para frenarlos.")}` : '';
  const dur = b.t1 - b.t0, s3 = dur < 3 ? _t('Todo se decidió en pocas horas.') : dur < 12 ? `${_t("La lucha duró ")}${Math.round(dur)}${_t(" horas.")}` : dur < 30 ? _t('Se combatió un día entero.') : `${_t("Se combatió durante ")}${Math.round(dur / 24)}${_t(" días.")}`;
  const lw = W.n / Math.max(1, W.start), ll = (Lz.n || 0) / Math.max(1, Lz.start || 1);
  const s4 = lw > 0.7 ? `${_t("Fue una victoria aplastante de ")}${nm(win)}.` : lw < 0.35 ? `${cap(nm(win))} ${nm(win).startsWith('los ') ? _t('ganaron') : _t('ganó')}${_t(", pero a un precio terrible: ")}${Math.round(W.n) <= 1 ? _t('le quedó un solo hombre') : `${_t("le quedaron ")}${Math.round(W.n)}${_t(" hombres")}`}.` : `${cap(nm(win))} ${nm(win).startsWith('los ') ? _t('se quedaron') : _t('se quedó')}${_t(" con el campo.")}`;
  const s5 = ll < 0.05 ? `De ${nm(lose)}${_t(" no quedó nadie para contarlo.")}` : `${_t("Los restos de ")}${nm(lose)} ${pick([_t('huyeron en desorden'), _t('se retiraron como pudieron'), _t('escaparon dejando atrás sus estandartes')])}.`;
  return [s1, s2, s3, s4, s5, `${_t("Cayeron ")}${rec.dead}${_t(" hombres.")}`].filter(Boolean).join(' ');
}
function battleName(p, road) {
  const used = (state.battles || []).filter(b => b.p === p.id).length;
  const base = road ? `${_t("el camino de ")}${p.name}` : p.name;
  if (used === 0) return `${_t("Batalla de ")}${base}`;
  return `${[_t('Segunda'), _t('Tercera'), _t('Cuarta'), _t('Quinta'), _t('Sexta')][used - 1] || _t('Otra')}${_t(" batalla de ")}${base}`;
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
const SEAS = [['primavera', 1], ['verano', 0], [_t('otoño'), 0], ['invierno', 0]]; // [nombre, femenino]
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
  if (A.fallen.length) s += ` ${cap1(list(A.fallen))} no ${A.fallen.length === 1 ? _t('volvió') : _t('volvieron')}.`;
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
        `${_t("En el consejo de ")}${R}${_t(" se discutía ")}${pick([_t('hacia dónde crecer'), _t('si la paz era una oportunidad o una trampa'), _t('cómo llenar las arcas vacías')])}, y ${pick([_t('nadie se ponía de acuerdo'), _t('la voz de ') + c.heir.name + _t(' empezaba a pesar'), _t('las discusiones duraban hasta el alba')])}.`,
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
      if (A) arcEpilogue(f, a, `${W()}${_t(" cayó la última tierra de ")}${F[a].name}, y ${r.w ? _t('la') : _t('el')} ${(RULER_T[RACE(a)] || RULER_T.marcas)[r.w ? 1 : 0]} ${r.name} ${pick([_t('desapareció en el exilio'), _t('murió entre las ruinas de su palacio'), _t('fue visto por última vez cruzando el mar')])}.`);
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
  const r = rel(a, b); const wasAlly = r.st === 'alianza';
  ROADV++; r.st = 'guerra'; r.since = state.time; r.net = 0; r.op -= wasAlly ? 60 : 40;
  for (const f of FIDS) if (f !== a && f !== b && f !== 'umbral') rel(a, f).op -= wasAlly ? 20 : 8;
  addLog(`${F[a].name}${_t(" declara la guerra a ")}${F[b].name}${wasAlly ? _t(', traicionando su alianza') : ''}.`, 'bad', [a, b]); sagaEvent('war', a, b, wasAlly);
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
function evalPeace(ai, other) {
  const r = rel(ai, other); const ratio = strength(other) / Math.max(1, strength(ai));
  return r.op + (ratio - 1) * 40 + (state.time - r.since) / 2 + (umbralThreat(ai) ? 20 : 0) > 15;
}
function evalAlliance(ai, other) {
  const r = rel(ai, other); if (r.st !== 'paz') return false;
  return r.op + (umbralThreat(ai) ? 25 : 0) + (borders(ai, 'umbral') ? 10 : 0) + (kin(ai, other) ? 15 : 0) > 40;
}
function playerPropose(f, kind, from = state.player) {
  const k = from + f + kind + Math.floor(state.time / 6); if (state.asked[k]) { addLog(`${F[f].name}${_t(" ya escuchó tu propuesta. Espera unas horas.")}`, 'me', from); return null; } state.asked[k] = 1;
  if (isHuman(f)) { // entre jugadores: la propuesta espera respuesta
    state.proposals = state.proposals.filter(p => !(p.from === from && p.to === f));
    state.proposals.push({ from, to: f, kind, t: state.time });
    addLog(`${F[from].name}${_t(" te ofrece ")}${kind === 'paz' ? _t('la paz') : _t('una alianza')}${_t(". Respóndele en la pestaña Reinos.")}`, 'me', f);
    addLog(`${_t("Enviaste tu propuesta de ")}${kind === 'paz' ? 'paz' : 'alianza'} a ${F[f].name}.`, 'me', from); return null;
  }
  if (kind === 'paz') { if (evalPeace(f, from)) { makePeace(from, f); return true; } addLog(`${F[f].name}${_t(" rechaza tu propuesta de paz.")}`, 'bad', from); return false; }
  if (kind === 'alianza') { if (evalAlliance(f, from)) { makeAlliance(from, f); return true; } addLog(`${F[f].name}${_t(" rechaza tu alianza. Todavía no confía en ti.")}`, 'bad', from); return false; }
}
// ganas de paz entre dos IA según cómo va la guerra (simulaciones 2026-12-22: terminaban a los 5 días aunque uno estuviera ganando)
// mientras haya conquistas casi no se firma, y menos si uno lleva 3 provincias de ventaja; si hace 5 días que nadie toma nada, la guerra se apaga
const AI_WAR = 0.85; // ganas de guerra entre reinos de la IA (antes 0,5)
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
      if (r.st === 'guerra' && (b === pl || a < b) && dur >= (PA0.peace >= 0.4 ? 60 : PA0.peace < 0.1 ? 120 : 84) * (b === pl ? 1 : 1.5) + (navalWar(a, b) ? 72 : 0)) {
        if (b === pl) { if (strength(a) < strength(pl) * (PA0.peace >= 0.4 ? 1 : 0.85) && state.time - (r.propT || -99) > 48 && Math.random() < Math.min(0.9, 0.35 * PA0.peace / 0.15) && (r.propT = state.time) && !state.proposals.some(p => p.from === a && p.to === b)) { state.proposals.push({ from: a, to: b, kind: 'paz', t: state.time }); addLog(`${F[a].name}${_t(" te ofrece la paz. Respóndele en la pestaña Reinos.")}`, 'me', b); } }
        else if (Math.random() < (PA0.peace + persOf(b).peace) / 4 * warTide(a, b, r)) makePeace(a, b);
      } else if (r.st === 'paz' && day() >= (b === pl ? 6 : 4) + persOf(a).calma && dur >= 120 + 48 * persOf(a).calma && (borders(a, b) || (!warsOf(a) && overseas(a, b)))) {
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
  if (yes) { pr.kind === 'paz' ? makePeace(who, pr.from) : makeAlliance(who, pr.from); }
  else { rel(who, pr.from).op -= 5; addLog(`${_t("Rechazas la propuesta de ")}${F[pr.from].name}.`, 'me', who); if (isHuman(pr.from)) addLog(`${F[who].name}${_t(" rechaza tu propuesta.")}`, 'bad', pr.from); }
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
    { const full = resFull(f); add('almacen', full > 0.75 ? 2.6 - (p.b.almacen || 0) * 0.3 : full > 0.5 ? 1 : 0); }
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
  aiTrade(f);
  if (f !== 'umbral' || Math.random() < 0.4) aiBuild(f, fs, mine);
  aiDecree(f, mine);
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
  const pow = a => power(a.u, null, 'atk', f) * vetMult(a), needOf = p => Math.max(0, defenseAt(p, f)) * care * 1.1 + 4, own = state.armies.filter(a => a.f === f && landN(a.u) >= 1);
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
      if (got < c.need) continue;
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
function aiArmies(f) {
  const mine = owned(f);
  const navy = aiNaval(f, mine, day() / paceOf().t < persOf(f).calma);
  const dist = new Map(), qq = [];
  for (const p of mine) if (GEO.adj[p.id].some(n => n < NL && P(n).owner !== f)) { dist.set(p.id, 0); qq.push(p.id); }
  while (qq.length) { const id = qq.shift(); for (const n of GEO.adj[id]) if (n < NL && P(n).owner === f && !dist.has(n)) { dist.set(n, dist.get(id) + 1); qq.push(n); } }
  const port = mine.find(p => p.b.puerto);
  const claimed = new Map();
  for (const a of state.armies) if (a.f === f && a.path.length) { const d = a.path[a.path.length - 1]; claimed.set(d, (claimed.get(d) || 0) + armyPow(a.u)); }
  const idle = state.armies.filter(a => a.f === f && a.at !== null && !a.path.length && !navy.has(a.id));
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
            if (pw * fr > need) { const val = (pr.capital ? V.cap : 1) + (pr.ruin ? 0.5 : 0) + (pr.owner === 'neutral' ? V.neu : 0) + (DEPOSITS[n] ? V.dep : 0) + (n === VALCORONA ? V.valc || 0 : 0) + crownVal(f, n) + (pr.owner === 'umbral' ? V.umbral || 0 : 0) + (pr.coast ? V.coast || 0 : 0) + objVal(f, pr); const sc = val / (Math.max(0, D) + 5) / (d + 1); if (!best || sc > best.sc) best = { id: n, sc, fr }; }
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
// con tutorial o en escaramuza el reloj arranca a ×4: la primera marcha tarda un minuto y no cinco
const startSpeed = () => (state.tut || isEsc()) ? 4 : 1;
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
// ---------- Desafío del día (Emiliano 2026-12-20): el mismo mapa, reino y rivales para todos cada día ----------
// Reglas de escaramuza (10 días, gana el prestigio). Puntaje = tu prestigio al final. Con cuenta suma al ranking del día
// y la primera partida terminada de cada día da créditos según la racha (10 a 30). Tabla daily_scores, funciones reto_*.
const retoDay = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // hora de Argentina
function retoCfg(k) {
  let h = 2166136261; for (const c of 'valdmora-reto-' + k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = mulberry32(h >>> 0), pool = BASE_FIDS.filter(f => f !== 'umbral'), f = pool[Math.floor(r() * pool.length)];
  const types = WORLD_PICK.filter(t => t !== 'globo'), type = types[Math.floor(r() * types.length)], seed = (seedWithLayout(r(), type) | MIX_BIT) >>> 0;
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
    if (first && user && !cheat) { try { const r = await window.ONLINE.sb.rpc('reto_submit', { p_day: k, p_score: score, p_win: !!(state.over && state.over.win), p_f: state.player }); res = r.error ? { err: r.error.message } : r.data; } catch (e) { res = { err: String(e) }; } }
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
  { id: 'escaramuza', n: _t('Escaramuzero'), d: _t('Gana una escaramuza'), cr: 10 },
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
    <div class="achgrid">${ACH.map(a => `<div class="ach${have.includes(a.id) ? ' on' : ''}"><b>${esc(a.n)}</b><small>${esc(a.d)}</small><i>${have.includes(a.id) ? '✓' : `+${a.cr}`}</i></div>`).join('')}</div></div>`, 'achscr');
  achSync(false);
  return ov;
}
function checkEnd() {
  if (mpMode() !== 'single') return checkEndMP();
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
    if (v === 'corona') return state.over = { win: false, why: `${F[f].name}${_t(" se corona en Valcorona con el ")}${Math.round(coronaPct(f) * 100)}${_t(" % del mapa.")}` };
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
  const hit = new Map();
  for (const a of state.armies) if (a.at === null && a.atWall != null && a.to === a.atWall) { const q = P(a.to); if (!wallBlocks(a.f, q, a.from)) { a.atWall = null; continue; }
    const r = armyPow(a.u) * 0.4 * (1 + (a.eng || 0)) * (has(a.f, 'ingen') ? 1.5 : 1); hit.set(q.id, (hit.get(q.id) || 0) + r * dt);
    const loss = 0.004 * (q.b.muro || 0) * dt; for (const k of UT) a.u[k] *= 1 - loss; } // arqueros en las almenas
  for (const p of state.provs) { if (!p.b.muro) { p.wallDmg = 0; p.breach = false; continue; }
    const h = hit.get(p.id);
    if (h) { p.wallDmg = Math.min(wallMax(p), (p.wallDmg || 0) + h); if (p.wallDmg >= wallMax(p) && !p.breach) { p.breach = true; addLog(`${_t("Las murallas de ")}${p.name}${_t(" han caído")}`, p.owner === state.player ? 'bad' : 'me'); state.dirty = true; } continue; }
    if (!p.wallDmg) continue;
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
  stepWalls(dt);
  stepCombat(dt);
  stepAsh(dt);
  stepOrders();
  stepMorale(dt);
  stepEngines(dt);
  stepEconomy(dt);
  stepResearch(dt);
  const T = state.timers;
  for (const f of FIDS) {
    if (!state.factions[f].alive || (isHuman(f) && !playerAI)) continue;
    T.ai[f] -= dt; if (T.ai[f] <= 0) { T.ai[f] += 3; aiThink(f); }
  }
  T.dip -= dt; if (T.dip <= 0) { T.dip += 6; diplomacyTick(); }
  T.spawn -= dt; if (T.spawn <= 0) { T.spawn += 8; umbralSpawn(); }
  T.auto = (T.auto ?? 1) - dt; if (T.auto <= 0) { T.auto += 1; for (const h of humanList()) autoManage(h); }
  if (mpMode() === 'teams' && !state.teamWar && state.time >= 24) teamWar();
  T.raid = (T.raid ?? 12) - dt; if (T.raid <= 0) { T.raid += 12; neutralRaids(); }
  T.check -= dt; if (T.check <= 0) { T.check += 1; calcHops(); mergeIdle(); aiEngines(); closeBattles(); sagaTick(); objTick(); checkEnd(); }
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
    case 'retreat': { const a = A(c.a); return !!a && retreat(a); }
    case 'stop': { const a = A(c.a); if (!a) return false; a.path = []; a.ord = []; return true; }
    case 'rename': { const a = A(c.a), n = String(c.n || '').replace(/[<>]/g, '').trim().slice(0, 32); if (!a) return false; a.name = n || autoArmyName(f); return true; }
    case 'clearord': { const a = A(c.a); if (!a) return false; a.ord = []; return true; }
    case 'split': { const a = A(c.a); if (!a || a.at === null) return false; return splitArmy(a, 0.5); }
    case 'merge': {
      const g = (c.ids || []).map(A).filter(Boolean); let n = 0;
      for (const x of g) for (const y of g) if (x !== y && x.at !== null && x.at === y.at && !x.path.length && !y.path.length && count(y.u) > 0 && count(x.u) > 0 && count(x.u) + count(y.u) <= armySize(x.f) + 0.01) { mixXp(x, y); for (const k of UT) { x.u[k] += y.u[k]; y.u[k] = 0; } x.eng = Math.min(ENG_MAX, (x.eng || 0) + (y.eng || 0)); y.eng = 0; n++; }
      state.armies = state.armies.filter(x => count(x.u) > 0.01); return n;
    }
    case 'eng': { const a = A(c.a); if (!a) return false; return buyEngine(a); }
    case 'rec': { const p = Pm(c.p); return !!p && queueUnit(f, p, c.t, c.n || 1); }
    case 'build': { const p = Pm(c.p); return !!p && queueBuild(f, p, c.b); }
    case 'conq': { const p = Pm(c.p); if (!p || !p.conq || p.conq.f !== f || state.time > p.conq.until || !CONQ_N[c.m]) return false; if (c.m === 'raze' && !canRaze(p)) return false; if (c.m === 'cap') { delete p.conq; return true; } return conqDo(p, f, c.m); }
    case 'unq': { const p = Pm(c.p); if (!p) return false; cancelQueue(p, c.i); return true; }
    case 'auto': { const p = Pm(c.p); if (!p) return false; p.auto = !!c.on; return true; }
    case 'autoall': { for (const p of owned(f)) p.auto = !!c.on; return true; }
    case 'autof': { const p = Pm(c.p); if (!p || !AUTO_F[c.v]) return false; p.autoF = c.v; p.auto = true; return true; }
    case 'autotrade': { state.factions[f].autoTrade = !!c.on; return true; }
    case 'autores': { if (!(c.v in AUTO_RES)) return false; state.factions[f].autoRes = c.v; return true; }
    case 'war': return !!F[c.t] && c.t !== f && rel(f, c.t).st !== 'guerra' && declareWar(f, c.t);
    case 'prop': return !!F[c.t] && c.t !== f && playerPropose(c.t, c.kind, f);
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
      if (hits.length) { hits.sort((a, b) => pdist(a, cap) - pdist(b, cap)); return hits[0].id; }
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
    case 'destruir': return `Destruir a ${objName(o.t)}`;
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