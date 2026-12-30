// Cámara reproducible. Mide intervalos del juego, no la frecuencia nominal del monitor.
module.exports = async function medir(p, pantalla) {
  const inicio = await p.evaluate(() => ({ espera: Math.round(performance.now()-genAt), zoom: cam.z, fotos: MUNDO.conFotos(), dpr:DPR,light:LIGHT, piezas:MEDIR.length, trabajo:MEDIR.reduce((a,b)=>a+b[2]+b[3],0) }));
  console.log(pantalla, JSON.stringify(inicio), JSON.stringify(await p.evaluate(()=>({capitalMs:MEDIR.filter(q=>q[0]===owned(state.player).find(p=>p.capital)?.id).reduce((t,q)=>t+q[2]+q[3],0), terrenoMs:MEDIR.filter(q=>typeof q[0]==="string").reduce((t,q)=>t+q[2]+q[3],0)}))));
  for (const modo of ['pan','pan2','zoom','lejos','ciudad','detalle','regreso']) {
    if (modo==='pan2') await p.evaluate(()=>{state.speed=1});
    if (modo==='detalle') await p.waitForFunction(()=>MUNDO.visto.some(s=>!s.campo && s.p.capital && MUNDO.vive(s.p)===1),null,{timeout:45000});
    const r = await p.evaluate(async modo => {
      const c=owned(state.player).find(p=>p.capital), tick=()=>new Promise(requestAnimationFrame);
      const tiempos=[], largos=[];
      const obs=new PerformanceObserver(lista=>largos.push(...lista.getEntries().map(e=>e.duration)));
      obs.observe({type:'longtask'});

      let anterior=lastFrame;
      for(let i=0;i<90;i++){
        const t=i/89*Math.PI*2, x=Math.sin(t);
        cam.z=modo==='zoom'?1.8+1.15*Math.cos(t):modo==='lejos'?Math.max(zMin,.65):['ciudad','detalle'].includes(modo)?8:2.95;
        centerOn(c.x+x*(['ciudad','detalle'].includes(modo)?25:modo==='lejos'?650:310),c.y+Math.sin(t*2)*25);
        lastInput=performance.now(); needFrame=true;

        await tick();
        if(lastFrame!==anterior){if(i) tiempos.push(lastFrame-anterior);anterior=lastFrame;}
      }
      obs.disconnect();
      tiempos.sort((a,b)=>a-b);
      const ms=tiempos.reduce((a,b)=>a+b,0);
      return {modo,fps:+(1000*tiempos.length/ms).toFixed(1),p95:Math.round(tiempos[Math.floor(tiempos.length*.95)]),max:Math.round(tiempos.at(-1)),mas50:tiempos.filter(v=>v>50.1).length,tareas:largos.length,errores:frameErr,escenas:MUNDO.visto.length,pendientes:BASE.left};
    },modo);
    console.log(pantalla,JSON.stringify(r));
    if(r.errores || !r.fps) throw Error('Falló el dibujo del mapa');
    await p.waitForTimeout(modo==='lejos'?2400:500);
  }
  // Terminar con eventos del navegador en lugar de modificar la cámara directamente.
  const punto = await p.evaluate(() => {
    state.speed=0;
    for (const y of [.4,.32,.51]) for (const x of [.53,.42,.66]) {
      const a = innerWidth*x, b = innerHeight*y;
      if (document.elementFromPoint(a,b) === cv) return [a,b,cam.x,cam.z];
    }
  });
  if (!punto) throw Error('El mapa no recibe gestos');
  const [x,y,x0,z0]=punto;
  await p.mouse.move(x,y);
  await p.mouse.down();
  await p.mouse.move(x-92,y+26,{steps:18});
  await p.mouse.up();
  await p.waitForFunction(x0=>cam.x!==x0,x0);
  await p.mouse.move(x,y);
  await p.mouse.wheel(0,210);
  await p.waitForFunction(z0=>cam.z<z0,z0);
  await p.mouse.wheel(0,-210);
  await p.waitForFunction(z0=>Math.abs(cam.z-z0)<.01,z0);
  await p.waitForFunction(()=>!MUNDO.moviendo() && !BASE.left && !MUNDO.tapado());
  const fin = await p.evaluate(()=>({gestos:true, punteros:pointers.size,errores:frameErr,light:LIGHT}));
  if (fin.punteros || fin.errores) throw Error('El gesto dejó el mapa trabado');
  console.log(pantalla,JSON.stringify(fin));
};
