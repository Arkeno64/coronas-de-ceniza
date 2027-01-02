// G1 · Coherencia de LOD en costa, dentro del juego (semilla FOCAL15, Math.random fijado).
// Arma cada ciudad costera dos veces como escena viva y una como imagen lejana (seguir.foto).
//
// Qué se compara lejos/cerca: lo colocado por armar() ANTES de vida(). jugar.cjs (G1) lo copia en ese punto:
//   s.qaG1  piezas fijas (subir() deja s.fijo en null a propósito, al pasarlas a la GPU)
//   s.qaG1P s.pasto de colocación = animales de los corrales (vida() agrega después los que pastan sueltos: sólo vivo, por diseño)
//   s.qaG1L poblar.libre de colocación (vida() lo redefine para apartar puestos del mercado: sólo vivo, por diseño)
// Colisiones lejos/cerca: pisa y firme (vida() no los redefine) y libre de colocación, en una rejilla de 61x61.
//
// Base contra G1: comparar firmaViva SÓLO si firmaEntrada es igual (misma partida). Si difiere, la corrida no sirve
// como comparación: usar G1_ESTADO con el mismo archivo en las dos corridas.
module.exports = async () => {
  state.speed = 0; cityBudget = 5; Math.random = mulberry32(20270102);
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const fnv = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  const arma = async (p, foto) => { const sigue = () => true; if (foto) sigue.foto = 1; return CIUDAD.escena(p, sigue, () => null); };
  const rejilla = (P, libre) => { const o = []; for (let j = 0; j <= 60; j++) for (let i = 0; i <= 60; i++) { const a = -P.ga + 2 * P.ga * i / 60, b = P.gb0 + (P.gb1 - P.gb0) * j / 60; o.push((P.pisa(a, b) ? 1 : 0) + (P.firme(a, b) ? 2 : 0) + (libre(a, b) ? 4 : 0)); } return o.join(''); };
  const lee = s => {
    for (const k of ['qaG1', 'qaG1P', 'qaG1L']) if (!s[k]) throw Error('G1: falta s.' + k + ' (instrumentación de jugar.cjs no aplicada)');
    const P = s.poblar;
    return {
      fijo: s.qaG1.map(([n, a, b, z, k, tono, pl, mu]) => [n, r6(a), r6(b), r6(z), r6(k), r6(tono), pl, mu]),
      adornos: (s.cerros || []).map(e => [e.q && e.q.n, r6(e.a), r6(e.b), r6(e.k)]).sort((x, y) => x[2] - y[2] || x[1] - y[1]),
      items: s.items.map(i => [i.m && i.m.k, r6(i.x), r6(i.y), r6(i.hx), r6(i.hy)]),
      corrales: s.qaG1P.map(([k, a, b, ca, cb]) => [k, r6(a), r6(b), r6(ca), r6(cb)]),
      rejilla: rejilla(P, s.qaG1L),
      puertas: (s.puertas || []).map(q => [r6(q.a), r6(q.b)]), brechas: s.brechas || [],
      // sólo vivo (no se compara con la foto): lo que agrega vida()
      vivo: { pasto: s.pasto.map(e => [e.k, r6(e.ca), r6(e.cb)]), libre: rejilla(P, P.libre), gente: s.gente.length, puestos: (s.puestos || []).length },
      movil: s.movil.length, mastil: s.mastil.length, humo: s.humo.length,
    };
  };
  const entrada = p => { const r = citySprite(p, { px: 6, cap: 1, hi: () => null }); return [WSEED, p.id, p.owner, p.pop, p.coast, p.breach, p.wallDmg, p.dmg || null, {...p.b}, CIUDAD.clave(p), artOwner(p), r && [r.outline, r.gatePts, r.items.map(i => [i.y, i.m && i.m.k, i.m && i.m.x, i.m && i.m.y]), r.far && r.far.pts]]; };
  const casos = state.provs.filter(p => (p.city || p.capital) && p.coast && !isReef(p.id) && CIUDAD.hay(p)).slice(0, 4);
  if (!casos.length) return { noCaso: true, fallas: ['sin ciudad costera en la semilla'] };
  const fallas = [], salida = [];
  for (const p of casos) {
    // citySprite puede ser nulo hasta que se carguen activos de la ciudad.
    // Preparar una vez, liberar la GPU y sólo después comparar el contrato.
    const carga=await arma(p,false);
    if(!carga||carga==='no'){fallas.push(p.id+': no se pudo precargar sprite');continue;}
    CIUDAD3.soltar(carga);
    const original=entrada(p), firmaEntrada=fnv(JSON.stringify(original)), escenas = [], datos = [];
    if(!original[11]){fallas.push(p.id+': sprite aún no preparado');continue;}
    for (const foto of [false, false, true]) { const s = await arma(p, foto); if (!s || s === 'no') { fallas.push(p.id + ': no se armó'); break; } escenas.push(s); datos.push(lee(s)); }
    for (const s of escenas) CIUDAD3.soltar(s);
    if (datos.length < 3) continue;
    const [v1, v2, f] = datos;
    if (JSON.stringify(v1) !== JSON.stringify(v2)) fallas.push(p.id + ': la escena viva no es determinista');
    const final=entrada(p); if(fnv(JSON.stringify(final))!==firmaEntrada)fallas.push(p.id+': la entrada cambió durante la prueba: '+JSON.stringify(original.map((v,i)=>JSON.stringify(v)===JSON.stringify(final[i])?null:[i,JSON.stringify(v)?.slice(0,350),JSON.stringify(final[i])?.slice(0,350)]).filter(Boolean)));
    for (const k of ['fijo', 'adornos', 'items', 'corrales', 'rejilla', 'puertas', 'brechas']) if (JSON.stringify(v1[k]) !== JSON.stringify(f[k])) {
      const A = v1[k], B = f[k], i = typeof A === 'string' ? [...A].findIndex((c, n) => c !== B[n]) : A.findIndex((x, n) => JSON.stringify(x) !== JSON.stringify(B[n]));
      fallas.push(`${p.id}: ${k} distinto lejos/cerca (${A.length} vs ${B.length}, primera diferencia en ${i})`);
    }
    if (f.movil > v1.movil || f.mastil > v1.mastil || f.humo > v1.humo) fallas.push(p.id + ': la imagen lejana tiene botes o mástiles de más');
    salida.push({ id: p.id, nombre: p.name, firmaEntrada, fijo: v1.fijo.length, corrales: v1.corrales.length, pastoVivo: v1.vivo.pasto.length, botesSueltos: v1.movil - f.movil,
      pisa: [...v1.rejilla].filter(c => c & 1).length,
      firmaViva: fnv(JSON.stringify([v1.fijo, v1.adornos, v1.items, v1.corrales, v1.rejilla, v1.puertas, v1.brechas, v1.vivo])),
      firmaLejana: fnv(JSON.stringify([f.fijo, f.adornos, f.items, f.corrales, f.rejilla, f.puertas, f.brechas])) });
  }
  return { seed: WSEED, casos: salida, fallas };
};
