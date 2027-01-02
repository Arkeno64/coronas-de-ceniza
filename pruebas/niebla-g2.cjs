// G2 (#79) · Niebla ilustrada sobre B13. B13=1 G2=1 DETALLE=1072362209 CHROME=1 node pruebas/jugar.cjs compu
// Comprueba los tres estados en la capa, que la máscara no depende de datos ocultos, que mundo.js no deja
// escenas vivas fuera de lo visible y el coste. Deja tres capturas en pruebas/capturas/g2-*.png
module.exports = async (p, out) => {
  const fs = require('fs'), path = require('path');
  await p.evaluate(() => { state.speed = 0; state.opt.fog = true; state.opt.hidden = true; state.seen = {}; delete state.mapa13; updateFog(true); });
  await p.waitForFunction(() => window.NIEBLA_G2 && NIEBLA_G2.listo(), null, { timeout: 20000 });
  // El runner Linux usa SwiftShader y el juego activa deliberadamente el modo liviano.
  // Comprobamos que la máscara cartográfica también funciona sin fotos, y luego habilitamos
  // la ruta gráfica existente CAMPOYA exclusivamente en esta prueba de memoria fotográfica.
  const gpu = await p.evaluate(() => {
    const g = NIEBLA_G2, me = state.player;
    const vis = state.provs.find(q=>q.owner===me&&q.capital);
    const des = state.provs.find(q=>!q.sea&&Niebla13.zona(q.id)==='unknown');
    if(!vis || !des || g.tapa(vis.x,vis.y).desconocido>.05 || g.tapa(des.x,des.y).desconocido<.9) throw Error('G2 máscara inicial incorrecta');
    const antes=MUNDO.conFotos(), light=LIGHT;
    if(light==='soft') window.CAMPOYA=true;
    needFrame=true;
    return { light, fotosAntes: antes, fotosDespues: MUNDO.conFotos() };
  });
  console.log('G2 modo gráfico',JSON.stringify(gpu));
  if(!gpu.fotosDespues) throw Error('G2 ruta fotográfica no disponible '+JSON.stringify(gpu));
  const inicioFoto = Date.now();
  const muestra = await p.evaluate(() => {
    const me = state.player, vis = state.provs.find(q => q.owner === me && q.capital);
    const exp = state.provs.find(q => !q.sea && (q.city || q.capital) && q.owner !== me && !VIS[q.id] && Math.hypot(wdx(q.x-vis.x),q.y-vis.y)>260);
    if(!exp) throw Error('G2 sin ciudad lejana');
    const espia = newArmy(me, exp.id, {lan: 10}); window.qaG2Espia=espia;
    updateFog(); NIEBLA_G2.rehace(); cam.z=2.7;centerOn(exp.x,exp.y);needFrame=true;
    return {id:exp.id,name:exp.name,x:exp.x,y:exp.y};
  });
  fs.mkdirSync(out,{recursive:true});
  await p.waitForFunction(id => { const f=MUNDO.fotoDe(P(id)); return f?.cv && f?.blob; },muestra.id,{timeout:90000});
  console.log('G2 primera foto real ciudad, desde cambio de cámara ms',Date.now()-inicioFoto);
  const muestraFotos=async (marca)=>{
    const r=await p.evaluate(()=>({fotos:[...MUNDO.fotos.values()].filter(f=>!!f.cv).length,tiles:[...MUNDO.fotos.values()].filter(f=>f.tile&&!!f.cv).length,ocupado:MUNDO.ocupado(),ms:NIEBLA_G2.ms()}));
    console.log('G2 zona',marca,Date.now()-inicioFoto,JSON.stringify(r));
    await p.screenshot({path:path.join(out,'g2-carga-'+marca+'.png')});
  };
  await muestraFotos('primera');
  await p.waitForTimeout(2000);await muestraFotos('2s');
  await p.waitForTimeout(3000);await muestraFotos('5s');
  await p.waitForTimeout(5000);await muestraFotos('10s');
  await p.waitForTimeout(10000);await muestraFotos('20s');
  await p.screenshot({path:path.join(out,'g2-ciudad-visible.png')});
  await p.evaluate(id => { const f=MUNDO.fotoDe(P(id)); window.qaG2Foto=f; state.armies=state.armies.filter(a=>a!==window.qaG2Espia);updateFog();NIEBLA_G2.rehace();needFrame=true; },muestra.id);
  const inicioRecuerdo=Date.now();
  await p.waitForTimeout(1500);
  console.log('G2 memoria visible tras pérdida ms',Date.now()-inicioRecuerdo);
  const conserva=await p.evaluate(id => {const f=MUNDO.fotoDe(P(id));return Niebla13.zona(id)==='explored'&&f===window.qaG2Foto&&!!f.cv&&!!f.blob;},muestra.id);
  if(!conserva) throw Error('G2 no conserva foto real de ciudad explorada');
  await p.screenshot({path:path.join(out,'g2-ciudad-explorada.png')});
  // Misma ciudad recordada, sin ficha que oculte el mapa.
  for(const z of [1.2,4,6]){
    await p.evaluate(({muestra,z})=>{selProv=-1;selArmy=-1;selGroup=[];renderPanel();calcPads();cam.z=z;centerOn(muestra.x,muestra.y);needFrame=true;},{muestra,z});
    await p.waitForTimeout(3000);
    if(z>=4) {
      const resol=await p.evaluate(id=>({n:MUNDO.fotoDe(P(id))?.n,misma:MUNDO.fotoDe(P(id))===window.qaG2Foto}),muestra.id);
      console.log('G2 zoom recuerdo',z,resol);
      if(!resol.misma||resol.n<5)throw Error('G2 foto recordada no se decodifica a resolución original');
    }
    await p.screenshot({path:path.join(out,'g2-misma-ciudad-z'+z+'.png')});
  }
  await p.evaluate(m=>{cam.z=2.7;centerOn(m.x,m.y);needFrame=true;},muestra);

  const inmutable=await p.evaluate(()=>{
    const bordes=MUNDO.bordesQA(), antes=new Map(bordes.map(b=>[b.id,b])), ocultas=state.provs.filter(q=>!q.sea&&Niebla13.zona(q.id)!=='visible');
    const cambios=ocultas.map(q=>[q,q.owner,q.city,q.capital,q.terrain,q.snow,q.ash,q.b.muro,q.b.puerto]);
    for(const [q] of cambios){q.owner='umbral';q.city=!q.city;q.capital=!q.capital;q.terrain='ceniza';q.snow=1;q.ash=1;q.b.muro=6;q.b.puerto=6;}
    const despues=MUNDO.bordesQA();
    for(const [q,owner,city,capital,terrain,snow,ash,muro,puerto] of cambios){Object.assign(q,{owner,city,capital,terrain,snow,ash});q.b.muro=muro;q.b.puerto=puerto;}
    return {n:bordes.length,igual:despues.length===bordes.length&&despues.every(b=>antes.get(b.id)?.key===b.key&&antes.get(b.id)?.config===b.config&&antes.get(b.id)?.foto===b.foto)};
  });
  if(!inmutable.n||!inmutable.igual)throw Error('G2 borde depende de datos ocultos '+JSON.stringify(inmutable));
  console.log('G2 bordes invariantes al modificar ciudades, dueño, terreno, nieve, ceniza, obra',inmutable.n);

  // Una vista de otro jugador/partida nunca debe heredar la foto exacta anterior.
  const identidad=await p.evaluate(id=>{
    const me=state.player,gid=state.gid;
    const otro=Object.keys(state.factions).find(f=>f!==me&&f!=='neutral'&&f!=='umbral'&&f!==P(id).owner);
    if(!otro)throw Error('G2 falta otro jugador');
    state.player=otro;state.gid='QA-G2-otra-partida';state.seen={};delete state.mapa13;updateFog(true);NIEBLA_G2.rehace();needFrame=true;
    return {me,gid};
  },muestra.id);
  await p.waitForFunction(id=>MUNDO.fotoDe(P(id))!==window.qaG2Foto,muestra.id,{timeout:15000});
  await p.evaluate(({me,gid})=>{state.player=me;state.gid=gid;state.seen={};delete state.mapa13;updateFog(true);NIEBLA_G2.rehace();needFrame=true;},identidad);
  console.log('G2 identidad distinta no reutiliza foto anterior');
  const entend=p.getByRole('button',{name:'Entendido',exact:true}); if(await entend.isVisible())await entend.click();
  await p.evaluate(() => {state.seen={};delete state.mapa13;updateFog(true);NIEBLA_G2.rehace();});
  const r = await p.evaluate(async () => {
    const ok = (x, m) => { if (!x) throw Error('G2 ' + m); }, G = NIEBLA_G2, N = Niebla13, me = state.player, frame = () => new Promise(requestAnimationFrame);
    const lejos = (q, L) => L.every(o => Math.hypot(wdx(o.x - q.x), o.y - q.y) > 260);
    const vis = state.provs.find(q => q.owner === me && q.capital) || state.provs.find(q => q.owner === me);
    const otros = state.provs.filter(q => !q.sea && !VIS[q.id] && q.owner !== me && lejos(q, [vis]));
    const exp = otros.find(q => q.owner !== 'neutral'), des = otros.find(q => q !== exp && lejos(q, [exp]) && N.zona(q.id) === 'unknown');
    ok(vis && exp && des, 'casos');
    const espia = newArmy(me, exp.id, { lan: 1 }); updateFog(); G.rehace();
    ok(N.zona(exp.id) === 'visible', 'espía ve');
    state.armies = state.armies.filter(a => a !== espia); updateFog(); G.rehace();
    ok(N.zona(exp.id) === 'explored' && N.zona(des.id) === 'unknown' && N.zona(vis.id) === 'visible', 'tres estados');
    const tv = G.tapa(vis.x, vis.y), te = G.tapa(exp.x, exp.y), td = G.tapa(des.x, des.y);
    ok(td.desconocido > 0.9, 'desconocido tapado ' + td.desconocido);
    ok(te.desconocido < 0.1 && te.recuerdo > 0.5, 'recuerdo ' + JSON.stringify(te));
    ok(tv.desconocido < 0.05 && tv.recuerdo < 0.05, 'visible limpio ' + JSON.stringify(tv));
    // la máscara sólo depende de zona(): cambiar lo oculto no la mueve
    const m0 = G.mascara(), f0 = G.firma();
    Object.assign(des, { owner: exp.owner, name: 'OCULTO G2' }); des.b.muro = 3; exp.b.muro = 2; const rival = newArmy(exp.owner, des.id, { lan: 50 });
    state.time++; updateFog(); G.rehace();
    ok(G.mascara() === m0 && G.firma() === f0, 'máscara sin datos ocultos');
    // mundo.js: ni escena viva ni foto nueva fuera de lo visible
    cam.z = 4; centerOn(exp.x, exp.y); for (let i = 0; i < 40; i++) await frame();
    const vivas = window.MUNDO ? [...MUNDO.E.values()].filter(s => typeof s.pid === 'number' && N.zona(s.pid) !== 'visible').length : 0;
    ok(vivas === 0, 'escena viva en zona no visible');
    // coste: reconstrucción (al cambiar la visión) y dibujo por cuadro
    const t = performance.now(); for (let i = 0; i < 60; i++) { ctx.save(); drawFog(ctx, W, H); ctx.restore(); } const porCuadro = (performance.now() - t) / 60;
    state.armies = state.armies.filter(a => a !== rival);
    return { rehace: +G.ms().toFixed(2), porCuadro: +porCuadro.toFixed(3), casos: { vis: vis.id, exp: exp.id, des: des.id }, pos: [[vis.x, vis.y], [exp.x, exp.y], [des.x, des.y]] };
  });
  fs.mkdirSync(out, { recursive: true });
  for (const [n, [x, y]] of [['visible', r.pos[0]], ['explorado', r.pos[1]], ['desconocido', r.pos[2]]]) {
    for (const z of [1.2, 4]) {
      await p.evaluate(([x, y, z]) => { cam.z = z; centerOn(x, y); needFrame = true; }, [x, y, z]);
      await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(out, `g2-${n}-z${z}.png`) });
    }
  }
  const sin = await p.evaluate(() => { state.opt.fog = state.opt.hidden = false; updateFog(true); return !Niebla13.activa() && !NIEBLA_G2.listo(); });
  if (!sin) throw Error('G2 sin niebla debe volver a la niebla de siempre');
  return r;
};
