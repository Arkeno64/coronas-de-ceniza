// Prueba automática de Valdmora: juega una partida corta como lo haría una persona.
// Menú → Nueva partida → capital → tocar el mapa → ver la ciudad de cerca → reclutar → fundar una ciudad → guardar → recargar → Continuar.
//
//   node jugar.cjs                 compu (español) y celular (inglés), a la vez
//   node jugar.cjs celular         solo una de las dos
//
// Nada sale a internet: Supabase, Google y las fuentes se cortan o se simulan, así la prueba no ensucia
// las métricas ni el ranking. Si algo falla, la captura de ese momento queda en pruebas/capturas/.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const RAIZ = path.resolve(process.env.JUEGO || path.join(__dirname, '..'));
const CAPTURAS = path.join(__dirname, 'capturas');
const SUPABASE = path.join(__dirname, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js');
const PANTALLAS = {
  compu: { viewport: process.env.REGIONAL ? {width:1800,height:1070} : { width: 1440, height: 900 }, locale: 'es-AR' },
  celular: { ...devices['iPhone 13'], locale: 'en-US' },
};
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css' };

function servidor() {
  const s = http.createServer((q, r) => {
    let f = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) { r.writeHead(403); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    fs.readFile(f, (e, b) => {
      if (e) { r.writeHead(404); return r.end(); }
      if(process.env.FORM37 && f.endsWith('/mundo.js')) b=b.toString().replace('sitioDe, soldados: a =>', 'sitioDe, visibles37:a=>{const r=R.get(a.id);return r?{vis:r.vis,total:r.G?.length,ocultas:r.ocultas37,maxPaso:r.maxPaso37||0,desborde:r.desborde37||0}:null}, soldados: a =>').replace('let vis = 0; const orden','let vis = 0; r.ocultas37={sinEscena:0,agua:0,pared:0}; const orden').replace('const D = donde(s, g.a, g.b); if (!D) continue;', 'const D = donde(s, g.a, g.b); if (!D) {r.ocultas37.sinEscena++;continue;}').replace('Math.abs(qb - s.puente[1]) < 5)) continue;', 'Math.abs(qb - s.puente[1]) < 5)) {r.ocultas37.agua++;continue;}').replace('o.dc(qa, qb) > (dm > -4 ? 2.5 : 4)) continue;', 'o.dc(qa, qb) > (dm > -4 ? 2.5 : 4)) {r.ocultas37.pared++;continue;}').replace('if (g.a !== g.a || r.nuevo) { g.a = ta; g.b = tb; }','const previo37=V&&costaPiloto37&&V.ciudad14!=null&&costa37(P(V.ciudad14))&&Number.isFinite(g.a)&&!r.nuevo?[g.a,g.b]:null; if (g.a !== g.a || r.nuevo) { g.a = ta; g.b = tb; }').replace('r.ca += g.a; r.cb += g.b;', 'if(previo37){const d=Math.hypot(g.a-previo37[0],g.b-previo37[1])/K;r.maxPaso37=Math.max(r.maxPaso37||0,d);if(d>dt*90*Math.max(1,state.speed)/K+.02)r.desborde37=(r.desborde37||0)+1;} r.ca += g.a; r.cb += g.b;');
      if(process.env.CIUDAD16 && f.endsWith('/ciudad3.js'))b=b.toString().replace('for (const e of E) { const [a, b] = aP(e.x - e.cx', 's.qa16=E.map(e=>[e.k,e.x,e.y,e.hx,e.hy]);for (const e of E) { const [a, b] = aP(e.x - e.cx');
      // G1: subir() suelta s.fijo tras cargarlo en la GPU; se copia justo al terminar la colocación, antes de vida() y subir(). Si el texto no está, la prueba falla (no se compara vacío con vacío).
      if(process.env.G1 && f.endsWith('/ciudad3.js'))b=b.toString().replace('s.foto = foto; if (foto) s.quietos', 's.qaG1 = s.fijo.map(e => [e.q && e.q.n, e.a, e.b, e.z, e.k, e.tono, e.pl, e.mu]); s.qaG1P = s.pasto.map(e => [e.k, e.a, e.b, e.ca, e.cb]); s.qaG1L = s.poblar.libre; s.foto = foto; if (foto) s.quietos');
      if(process.env.BELDUN && f.endsWith('/index.html'))b=b.toString().replace('const quickSeed = () => seedWithLayout','const quickSeed = () => 3219773410 || seedWithLayout');
      if((process.env.B14||process.env.FOCAL15||process.env.B16||process.env.G1) && f.endsWith('/index.html'))b=b.toString().replace('const quickSeed = () => seedWithLayout', 'const quickSeed = () => 1072763817 || seedWithLayout');
      if((process.env.G3E||process.env.SAROST||process.env.B29||process.env.B28||process.env.B24||process.env.B23||process.env.B22||process.env.B12||process.env.B18||process.env.B19) && f.endsWith('/index.html'))b=b.toString().replace('const quickSeed = () => seedWithLayout','const quickSeed = () => 1072035217 || seedWithLayout');
      if((process.env.B15||process.env.B24) && f.endsWith('/index.html'))b=b.toString().replace('var VALD_PRE=location.hostname==="pre.valdmora.com"','var VALD_PRE=true');
      if(process.env.PERFIL_B8==='B7' && f.endsWith('/index.html')) b=require('child_process').execFileSync('git',['show','f99b99c:index.html'],{cwd:RAIZ,maxBuffer:8000000});
      if((process.env.DETALLE||process.env.G1REGIONAL) && f.endsWith('/mundo.js'))b=b.toString().replace('get E() { return E; }',`get E() { return E; }, densidad:p=>cuadros.filter(q=>!q.mar&&Math.abs(wdx(q.x-p.x))<720&&Math.abs(q.y-p.y)<428).length, mem:()=>bytes, faltan:()=>{
        const [x,y]=centro(),n=nivelF();
        return cuadros.filter(p=>!p.mar && Math.abs(wdx(p.x-x))<viewW/2/cam.z+TX/2 && Math.abs(p.y-y)<viewH/2/cam.z+TY/2 && p.L.some(o=>known(o[0].id))).filter(p=>{ const f=FOTOS.get(idF(p));return !f?.no&&(!f?.cv||f.a<1||f.n<n) }).length;
      }`);
      r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(b);
    });
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

function exigir(cond, msg) { if (!cond) throw new Error(msg); }

async function jugar(nav, nombre, url) {
  const errores = [], ctx = await nav.newContext({ ...PANTALLAS[nombre], ...(process.env.RETINA ? {deviceScaleFactor:2} : {}), serviceWorkers: 'block' });
  const p = await ctx.newPage();
  if(process.env.G1REGIONAL) await p.addInitScript(()=>{let s=20270102;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};});
  if(process.env.ILU2D) await p.addInitScript(()=>localStorage.setItem('valdmora-lejos','0'));
  if (process.env.SIN_COMPRESOR) await p.addInitScript(() => {
    Object.defineProperty(OffscreenCanvas.prototype,'convertToBlob',{value:undefined});
  });
  if (process.env.MEDIR) await p.addInitScript(() => { window.MEDIR=[]; });
  p.setDefaultTimeout(20000);
  p.on('pageerror', e => errores.push('error de JavaScript: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errores.push('consola: ' + m.text().slice(0, 300)); });
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) errores.push(`falta el archivo ${new URL(r.url()).pathname} (${r.status()})`); });
  await ctx.route(u => u.origin !== url, r => {
    const u = r.request().url();
    if (u.includes('@supabase/supabase-js')) return r.fulfill({ path: SUPABASE, contentType: 'text/javascript' });
    if (u.includes('.supabase.co')) return r.fulfill({ json: [], headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    return r.abort();
  });

  const tocar = sel => nombre === 'celular' ? p.locator(sel).first().tap() : p.locator(sel).first().click();
  const foto = n => p.screenshot({ path: path.join(CAPTURAS, `${nombre}-${n}.jpg`), type: 'jpeg', quality: 80 });
  // textos rotos a la vista ("undefined", "NaN", "[object Object]") y contenido más ancho que la pantalla
  const revisar = async donde => {
    const r = await p.evaluate(() => ({ roto: (document.body.innerText.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object \w+\]).{0,40}/) || [])[0], ancho: document.documentElement.scrollWidth - innerWidth }));
    if (r.roto) errores.push(`texto roto en ${donde}: "${r.roto}"`);
    if (r.ancho > 1) errores.push(`${donde} se sale ${r.ancho} px de la pantalla`);
  };
  const mundoListo = () => p.waitForFunction(() => !document.querySelector('#genload:not(.out)'), null, { timeout: 90000 });
  // resumen de lo que tiene el jugador, para comparar antes y después de guardar
  const reino = () => p.evaluate(() => {
    const me = state.player, U = {};
    for (const a of state.armies) if (a.f === me) for (const k in a.u) U[k] = (U[k] || 0) + a.u[k];
    return { gid: state.gid, reino: me, semilla: state.seed, hora: Math.round(state.time * 100) / 100, provincias: owned(me).map(q => q.id).join(), ciudades: owned(me).filter(isCity).map(q => q.id).join(), guarnecidos: state.armies.filter(a => a.f === me && inGar(a)).map(a => a.id).join(), tropas: JSON.stringify(U, Object.keys(U).sort()) };
  });
  // las obras y tropas en cola tardan horas de juego: se dejan por terminar y el reloj del juego hace el resto
  const terminarCola = async id => {
    await p.evaluate(i => { for (const q of P(i).queue) q.left = Math.min(q.left, 0.5); }, id);
    await tocar('#speed button[data-s="12"]');
    await p.waitForFunction(i => !P(i).queue.length, id);
    await tocar('#speed button[data-s="0"]');
  };

  let paso = '', t0 = 0;
  const pasos = {
    'abrir el menú': async () => {
      await p.goto(url + (process.env.B24?(process.env.B24==='normal'?'/':'/?prueba='+process.env.B24):process.env.B15?'/?prueba=B15'+(process.env.FORM37==='pilot'?'&solidos=G3&costa=B37':process.env.G3E?'&solidos=G3':''):process.env.B16?'/?logistica=B16&zona=B8':process.env.B14?'/?asedio=B14&zona=B8':process.env.B13?'/?niebla=B13&zona=B8'+(process.env.G2?'&nieblaVisual=G2':''):process.env.B8?'/?zona=B8':'/'), { timeout: 60000 });
      await p.waitForSelector('#startBtn', { timeout: 60000 });
      exigir(await p.evaluate(() => !!window.ONLINE), 'no arrancó la parte online (cuentas, nube, ranking)');
      await revisar('el menú');
      if(process.env.B24){
        const etiqueta=await p.locator('.vver').textContent();
        exigir(etiqueta && etiqueta.startsWith('PRE · '+await p.evaluate(()=>PRE_BUILD)) && etiqueta.includes('Alternativa B11')===(process.env.B24==='B11') && !etiqueta.includes('PREPROD'),'etiqueta '+etiqueta);
        console.log(etiqueta);
      }
      if (!process.env.RAPIDA) await foto('1-menu');
    },
    'empezar una partida': async () => {
      await tocar('#startBtn'); await tocar('.ngmode[data-m="camp"]');
      await tocar(process.env.NEUTRAL ? '.fac[data-f="saltmar"]' : '.fac[data-f="aldric"]'); await revisar('la elección de facción'); await tocar('#nextBtn');
      await p.selectOption('#mapType', 'pangea'); await revisar('las opciones de partida');
      // azar fijo desde acá: siempre el mismo mundo, para que un fallo se pueda repetir
      await p.evaluate(() => { let s = 20261222; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
      if (process.env.DETALLE) await p.evaluate(seed=>{freshSeed=()=>seed;},Number(process.env.DETALLE));
      await tocar('#goBtn');
      await p.waitForSelector('.capopt', { timeout: 90000 }); await mundoListo();
      await revisar('la elección de capital'); await foto('2-capital');
      await tocar('.capopt'); await tocar('#capBtn'); if(process.env.DETALLE) await p.evaluate(()=>window.qqStart=performance.now());await tocar('#tutNo');
      await mundoListo();
      await p.waitForSelector('#genload', { state: 'detached' });
      if (await p.evaluate(() => window.MUNDO && MUNDO.conFotos() && (MUNDO.tapado() || cam.z < 2.9))) throw new Error('la vista inicial de la capital no está lista');
      await tocar('[data-om="ok"]'); // ventana del objetivo secreto
      await p.waitForFunction(() => playing && document.getElementById('overlay').hidden);
      await tocar('#speed button[data-s="0"]');
      await revisar('el juego'); await foto('3-juego');
    },
    'tocar el mapa': async () => {
      const foco = await p.evaluate(() => {
        const copia={...cam}, x=Math.round(viewW*.52), y=Math.round(viewH*.48);
        try {
          cam.z=Math.max(2,zMin); centerOn(W/2,H/2);
          const orig=toWorld(x,y), inicial=cam.z;
          cv.dispatchEvent(new WheelEvent('wheel',{clientX:x,clientY:y,deltaY:-180,bubbles:true,cancelable:true}));
          avanzarZoom(.016);
          const primero=cam.z;
          for(let i=0;i<45;i++) avanzarZoom(.016);
          const final=toWorld(x,y);
          return primero>inicial && primero<cam.z && !impulsoZoom &&
            Math.hypot(wdx(orig[0]-final[0]),orig[1]-final[1])<.001;
        } finally { impulsoZoom=null; Object.assign(cam,copia); }
      });
      exigir(foco,'el zoom saltó o desplazó el punto bajo el cursor');
      const q = await p.evaluate(() => {
        // una provincia neutral cercana sin tropas propias que intercepten el toque
        const me = state.player, c = owned(me).find(q => q.capital), o = state.provs.filter(q=>q.owner==='neutral' && !q.sea && known(q.id) && provAt(q.x,q.y)===q.id && !state.armies.some(a=>a.at===q.id && a.f===me)).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
        centerOn(o.x, o.y); selProv = -1; selArmy = -1; renderPanel();
        return { id: o.id, x: camRel(o.x) * cam.z, y: (o.y - cam.y) * cam.z };
      });
      const caja = await p.locator('#map').boundingBox();
      if (nombre === 'celular') await p.touchscreen.tap(caja.x + q.x, caja.y + q.y); else await p.mouse.click(caja.x + q.x, caja.y + q.y);
      await p.waitForFunction(() => selProv >= 0 || selArmy >= 0, null, { timeout: 5000 }).catch(() => { throw new Error('el toque en el mapa no seleccionó nada'); });
      const antes=await p.evaluate(()=>JSON.stringify([cam,state.speed,selProv]));
      await tocar('.cerrarProv');
      exigir(await p.evaluate(()=>{renderPanel();renderPanel();return selProv===-1 && !selEl.offsetParent;}),'la provincia se volvió a abrir');
      if (nombre === 'celular') await p.touchscreen.tap(caja.x+q.x,caja.y+q.y); else await p.mouse.click(caja.x+q.x,caja.y+q.y);
      exigir(await p.evaluate(()=>JSON.stringify([cam,state.speed,selProv]))===antes,'cambió la cámara, velocidad o provincia');
      await tocar('[data-act="pnav"][data-d="1"]');
      exigir(await p.evaluate(id=>selProv>=0 && selProv!==id,q.id),'no se pudo navegar a otra provincia');
      await p.keyboard.press('Escape');
      exigir(await p.evaluate(()=>selProv===-1 && !selEl.offsetParent),'Escape no cerró la provincia');
    },
    'alternar mapas sin mezclar vistas': async () => {
      const original = await p.evaluate(() => VIEW.style);
      const posicion = await p.evaluate(() => ({ ...cam }));
      for (const estilo of ['valor', original, 'politico', original]) {
        await p.evaluate(estilo => { VIEW.style = estilo; BASE.dirty = true; needFrame = true; }, estilo);
        await p.waitForFunction(estilo => BASE.estilo === estilo && BASE.seen && !BASE.transicion, estilo);
        if (estilo === 'valor' && await p.evaluate(() => WRAP)) {
          await p.evaluate(() => globeOn());
          await p.waitForFunction(() => GLOBE.on);
          await foto('globo-valor');
          await p.evaluate(() => {
            const capital = owned(state.player).find(q => q.capital);
            globeOff(capital.x, capital.y);
          });
          await p.waitForFunction(() => !GLOBE.on && cam.z === zMin && BASE.seen);
        }
        await foto('vista-' + estilo);
        if (estilo === original) {
          await p.evaluate(pos => { Object.assign(cam, pos); needFrame = true; }, posicion);
          await p.waitForFunction(() => BASE.seen && !BASE.transicion);
        }
      }
    },
    'tocar una flota ajena': async () => {
      // una flota enemiga en el mar; después del toque, arrastrar con un dedo tiene que mover el mapa
      await p.evaluate(() => {
        const me = state.player, f = FIDS.find(x => x !== me && state.factions[x] && state.factions[x].alive), z = SEAZ[0], b = state.armies.find(a => a.f === f);
        window.__flota = JSON.parse(JSON.stringify(b)); Object.assign(window.__flota, { id: 987654, at: z.id, from: z.id, to: z.id, path: [], ord: [] }); window.__flota.u.gal = 3;
        state.armies.push(window.__flota); window.__ver = seeArmy; seeArmy = a => a.id === 987654 || window.__ver(a);
        selProv = -1; selArmy = -1; centerOn(z.x, z.y); renderPanel(); APOS = null;
      });
      // La posición de simulación puede diferir del estandarte una vez dibujado.
      await p.waitForFunction(() => DISP.has(window.__flota.id));
      const q = await p.evaluate(() => {
        const z = P(window.__flota.at);
        const [x, y] = dpos(window.__flota); return { x: camRel(x) * cam.z, y: (y - cam.y) * cam.z - 8, id: z.id };
      });
      const caja = await p.locator('#map').boundingBox(), x = caja.x + q.x, y = caja.y + q.y;
      if (nombre === 'celular') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
      await p.waitForFunction(i => selProv === i && document.querySelector('#sel .here'), q.id, { timeout: 5000 }).catch(async () => {
        const info = await p.evaluate(q => ({ selProv, selArmy, objetivo: q, detectada: armyAtScreen(q.x,q.y)?.id, posicion: dpos(__flota), zoom: cam.z }), q);
        throw new Error('tocar una flota ajena no mostró el mar ' + JSON.stringify(info));
      });
      await foto('3b-flota');
      const r = await p.evaluate(() => {
        // el primer dedo quedó anotado sin soltarse: el toque siguiente igual tiene que arrastrar, no hacer zoom
        const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 1, isPrimary: true, pointerType: 'mouse', clientX: x, clientY: y, bubbles: true }));
        const cap = cv.setPointerCapture; cv.setPointerCapture = () => { }; pointers.set(77, { x: 5, y: 5 });
        const a = [cam.x, cam.y, cam.z]; ev('pointerdown', 180, 300); ev('pointermove', 140, 260); ev('pointerup', 140, 260); cv.setPointerCapture = cap;
        const o = { movio: cam.x !== a[0] || cam.y !== a[1], zoom: cam.z !== a[2], quedan: pointers.size };
        state.armies = state.armies.filter(a => a.id !== 987654); seeArmy = window.__ver; selProv = -1; renderPanel(); return o;
      });
      exigir(r.movio && !r.zoom && !r.quedan, 'el mapa quedó trabado después del toque: ' + JSON.stringify(r));
    },
    'pelotones, flotas y tritones': async () => {
      await p.waitForFunction(() => window.EJER && EJER.flotaDe);
      await p.evaluate(() => {
        for (const [tipo, n] of Object.entries({ lan: 10, arq: 10, cab: 7, gua: 7, cpe: 7, amo: 7 })) {
          if (figurasPeloton(tipo, 1) !== n || figurasPeloton(tipo, 101) !== n * 101) throw Error(tipo);
        }
        const u = { ...zero(), gal: 9, nav: 2, lev: 1, tra: 14 };
        const flota = EJER.flotaDe({ f: 'neutral', u });
        for (const k of ['gal', 'nav', 'lev', 'tra']) if (flota.filter(t => t === k).length !== u[k]) throw Error(k);
        const f = '__prueba_nerath';
        F[f] = { race: 'triton' };
        try {
          const ciudad = { owner: f, capital: true, b: { puerto: 5, superastillero: 1 } };
          if (SHIPU.some(t => canRecruit(ciudad, t)) || !canRecruit(ciudad, 'lan')) throw Error('Reclutamiento tritón');
          if (buildCost(ciudad, 'puerto') || buildCost(ciudad, 'superastillero')) throw Error('Astillero tritón');
          if (EJER.flotaDe({ f, u }).length) throw Error('Flota tritona');
        } finally { delete F[f]; }
      });
    },
    'ver la ciudad de cerca': async () => {
      await p.evaluate(() => { selArmy = -1; selProv = state.provs.find(q => q.capital && q.owner === state.player).id; renderPanel(); });
      // la ciudad vive en el mapa: alcanza con acercarse (mundo.js)
      await p.evaluate(() => { const c = P(selProv); cam.z = 11; centerOn(c.x, c.y); needFrame = true; });
      await p.waitForFunction(() => MUNDO.visto.some(s => !s.campo && s.pid === selProv && MUNDO.vive(s.p) === 1) && document.querySelectorAll('#mcity .cvq').length > 0, null, { timeout: 45000 }).catch(() => { throw new Error('la ciudad viva no apareció en el mapa'); });
      await foto('3c-ciudad');
      const r = await p.evaluate(() => {
        const s = MUNDO.visto.find(s => !s.campo && s.pid === selProv);
        return { piezas: s.nf / 6, gente: s.gente.length, tope: MUNDO.tope(s.sitio.x, s.sitio.y) };
      });
      exigir(r.piezas > 40 && r.gente > 15 && r.tope > 40, 'la ciudad de cerca quedó vacía: ' + JSON.stringify(r));
      await p.evaluate(() => { cam.z = 1.4; const c = P(selProv); centerOn(c.x, c.y); setSelMin(false); needFrame = true; });
      await p.waitForFunction(() => !MUNDO.visto.length, null, { timeout: 5000 });
    },
    'ayudas y lote parcial sin realizar compras': async ()=>{
      await p.evaluate(()=>{
        if(!consejoObra() || !consejoRecluta() || TUT.length!==6) throw Error('Ayudas incompletas');
        const O=window.ONLINE, original=O.has;
        try {
          const pack=SHOP.find(x=>x.kind==='lote' && x.items.length>1);
          O.has=()=>false;const total=loteCost(pack);
          O.has=id=>id===pack.items[0];
          if(loteCost(pack)>total || shopOwn(pack))throw Error('Lote parcial');
          O.has=()=>true;
          if(!shopOwn(pack)||loteCost(pack)!==0)throw Error('Lote completo');
        } finally { O.has=original; }
      });
    },
    'reglas de escaramuza y canje inválido': async () => {
      const anterior = await p.evaluate(() => { const v = state.opt.esc; state.opt.esc = true; return v; });
      await tocar('#rankBadge');
      exigir(await p.evaluate(() => drawerBody.textContent.includes(escRegla()) && helpHtml().includes(escRegla()) && TUT.find(t=>t.k==='obj').h()===escRegla()+margenInicial() && margenInicial().includes(String(prestige(state.player)))), 'reglas contradictorias');
      await foto('ranking-esc');
      await tocar('#drawerClose');
      await p.evaluate(v => { state.opt.esc = v; }, anterior);
      const plegar = await p.locator('#selMin').isVisible() && await p.evaluate(()=>!document.body.classList.contains('selmin'));
      if (plegar) await tocar('#selMin');
      await tocar('#rail [data-tab="mercado"]');
      await tocar('[data-act="mpick"][data-w="from"][data-k="grano"]');
      exigir(await p.evaluate(() => mFrom===mTo && document.querySelector('#mGo').disabled && document.querySelector('#mGo').textContent===_t('Elige recursos diferentes')), 'canje inválido');
      await tocar('[data-act="mpick"][data-w="to"][data-k="madera"]');
      exigir(await p.locator('#mGo').isEnabled(), 'canje válido bloqueado');
      await tocar('#drawerClose');
      if (plegar && await p.evaluate(()=>document.body.classList.contains('selmin'))) await tocar('#selMin');
    },
    'reclutar': async () => {
      const cap = await p.evaluate(() => { const c = owned(state.player).find(q => q.capital); selProv = c.id; selArmy = -1; centerOn(c.x, c.y); renderPanel(); return c.id; });
      const antes = await reino();
      if (await p.locator('#sel [data-act="ctab"][data-t="rec"]').isVisible()) await tocar('#sel [data-act="ctab"][data-t="rec"]');
      const prevista = await p.locator('#sel [data-act="rec"][data-t="lan"] .tm').first().textContent();
      await tocar('#sel [data-act="rec"][data-t="lan"]');
      exigir(await p.locator('#sel .cwqt small').first().textContent()===prevista, 'la cola cambió la estimación en pausa');
      exigir(await p.evaluate(i => P(i).queue.some(q => q.kind === 'unit' && q.t === 'lan'), cap), 'el lancero no entró en la cola');
      await foto('4-reclutar'); await terminarCola(cap);
      const n = r => JSON.parse(r.tropas).lan || 0, luego = await reino();
      exigir(n(luego) === n(antes) + 1, `había ${n(antes)} lanceros y después de reclutar uno hay ${n(luego)}`);
      await revisar('el panel de reclutar');
    },
    'fundar una ciudad': async () => {
      // se le dan habitantes, recursos y las provincias que faltan (1 ciudad cada PROV_PER_CITY): juntarlos llevaría muchos días de juego
      const id = await p.evaluate(() => {
        const me = state.player;
        while (!cityRoom(me)) {
          const n = owned(me).flatMap(q => GEO.adj[q.id]).find(i => i < NL && P(i).owner === 'neutral' && !isCity(P(i)));
          state.armies = state.armies.filter(a => a.at !== n); P(n).owner = me;
        }
        const v = owned(me).find(q => !isCity(q)); v.pop = CITY_POP + 1;
        for (const k in state.factions[me].res) state.factions[me].res[k] = 2000;
        selProv = v.id; selArmy = -1; centerOn(v.x, v.y); renderPanel(); return v.id;
      });
      if (await p.locator('#sel [data-act="ctab"][data-t="build"]').isVisible()) await tocar('#sel [data-act="ctab"][data-t="build"]');
      await tocar('#sel [data-act="build"][data-k="ciudad"]');
      exigir(await p.evaluate(i => queuedBuild(P(i), 'ciudad'), id), 'la ciudad no entró en la cola');
      await terminarCola(id);
      exigir(await p.evaluate(i => isCity(P(i)), id), 'terminó la obra y la provincia no es ciudad');
      await revisar('el panel de la ciudad'); await foto('5-ciudad');
    },
    'decidir un evento': async () => {
      const oro = await p.evaluate(() => {
        const me = state.player, c = owned(me).find(q => q.capital); selProv = -1; selArmy = -1; renderPanel();
        (state.ev || (state.ev = {}))[me] = { k: 'peste', p: c.id, x: 1, until: state.time + 24 }; conqRender(); return state.factions[me].res.oro;
      });
      await p.waitForSelector('#conqBox [data-act="ev"]'); await revisar('el evento'); await foto('6a-evento');
      await tocar('#conqBox [data-act="ev"][data-i="1"]');
      exigir(await p.evaluate(o => !state.ev[state.player] && state.factions[state.player].res.oro < o, oro), 'elegir en el evento no lo resolvió o no cobró');
    },
    'diplomacia y espías': async () => {
      const [r, id, mia] = await p.evaluate(() => {
        const me = state.player, c = owned(me).find(q => q.capital), rs = FIDS.filter(f => f !== me && f !== 'umbral' && state.factions[f].alive);
        for (const f of rs) rel(me, f).op = 60; c.b.espias = 2; state.factions[me].res.oro = 5000; state.dirty = true;
        const city = owned(rs[0]).find(q => q.capital), mine = owned(me).find(q => isCity(q) && !q.capital); mine.unr = { v: 55, of: rs[1] }; spyOf(me).see[city.id] = state.time + 48; // se ve el lugar, como si ya lo hubieran explorado
       
        state.proposals.push({ from: rs[1], to: me, kind: 'trade', t: state.time }); return [rs[0], city.id, mine.id];
      });
      await tocar('#rail button[data-tab="reinos"]'); await p.waitForSelector(`[data-act="gift"][data-f="${r}"]`);
      await revisar('la pestaña Reinos'); await foto('6b-reinos');
      await tocar('[data-act="ans"][data-k="trade"][data-y="1"]');
      exigir(await p.evaluate(() => tradeList(state.player).length === 1), 'aceptar el comercio no abrió la ruta');
      const op = await p.evaluate(f => rel(state.player, f).op, r); await tocar(`[data-act="gift"][data-f="${r}"]`);
      exigir(await p.evaluate(([f, o]) => rel(state.player, f).op > o, [r, op]), 'el regalo no subió la opinión');
      await tocar('#rail button[data-tab="reinos"]');
      await p.evaluate(i => { const q = P(i); selArmy = -1; selProv = i; centerOn(q.x, q.y); renderPanel(); }, id);
      await p.waitForSelector('#sel [data-act="spy"][data-k="espiar"]'); await revisar('las misiones de espías'); await foto('6c-espias');
      await tocar('#sel [data-act="spy"][data-k="espiar"]');
      exigir(await p.evaluate(() => spyOf(state.player).m.length === 1), 'el espía no salió');
      await p.evaluate(i => { const s = spyOf(state.player); s.m = []; s.see[i] = state.time + 48; (s.rep = {})[P(i).owner] = state.time + 48; state.dirty = true; }, id);
      await p.evaluate(i => { const q = P(i); selProv = i; centerOn(q.x, q.y); renderPanel(); }, mia);
      await revisar('la ciudad descontenta'); await foto('6d-descontento');
      await p.evaluate(i => { delete P(i).unr; selProv = -1; renderPanel(); }, mia);
    },
    'guarnecer y salir a pelear': async () => {
      const [cap, id] = await p.evaluate(() => {
        const me = state.player, c = owned(me).find(q => q.capital); c.b.muro = 2; c.b.almacen = 2; c.breach = false; c.wallDmg = 0;
        const a = newArmy(me, c.id, { ...zero(), lan: 12, arq: 4 }); selArmy = a.id; centerOn(c.x, c.y); renderPanel(); return [c.id, a.id];
      });
      await tocar('#sel [data-act="gar"]');
      exigir(await p.evaluate(i => inGar(state.armies.find(a => a.id === i)), id), 'el ejército no quedó guarnecido');
      await foto('6-guarnecido'); await revisar('el ejército guarnecido');
      await p.evaluate(([c, i]) => { // un rival llega al pie de la muralla, con soldados suficientes para cercar
        const me = state.player, r = Object.keys(state.factions).find(f => f !== me && f !== 'umbral' && f !== 'neutral'), n = GEO.adj[c].find(j => j < NL); P(n).owner = r; state.armies = state.armies.filter(a => a.at !== n);
        rel(me, r).st = 'guerra'; const b = newArmy(r, n, { ...zero(), lan: 25 }); b.at = null; b.from = n; b.to = c; b.prog = WALL_STOP; b.atWall = c;
        state.armies.find(a => a.id === i).garAt = state.time; selArmy = -1; selProv = c; renderPanel();
      }, [cap, id]);
      await tocar('#speed button[data-s="1"]'); await p.waitForFunction(c => !!P(c).hg, cap); await tocar('#speed button[data-s="0"]');
      await revisar('la ciudad cercada'); await foto('7-cercada');
      await p.evaluate(i => { selArmy = i; renderPanel(); }, id); await tocar('#sel [data-act="sally"]');
      exigir(await p.evaluate(i => state.armies.find(a => a.id === i).at === null, id), 'el ejército no salió a pelear');
      await p.evaluate(c => { state.armies = state.armies.filter(a => a.atWall !== c); P(c).hg = null; for (const j of GEO.adj[c]) if (j < NL) P(j).owner = state.player; }, cap);
      await tocar('#speed button[data-s="12"]'); await p.waitForFunction(i => { const a = state.armies.find(x => x.id === i); return a && a.gar != null; }, id); await tocar('#speed button[data-s="0"]');
    },
    'tomar una ciudad por hambre': async () => {
      const [q, id] = await p.evaluate(() => {
        const me = state.player, r = Object.keys(state.factions).find(f => f !== me && f !== 'umbral' && f !== 'neutral'), from = owned(me).find(o => GEO.adj[o.id].some(j => j < NL && P(j).owner !== me)), q = P(GEO.adj[from.id].find(j => j < NL && P(j).owner !== me));
        state.armies = state.armies.filter(a => a.at !== q.id); q.owner = r; q.city = true; q.b.muro = 3; q.b.almacen = 1; q.pop = 8.4; q.gar = 0; q.breach = false; q.wallDmg = 0;
        const a = newArmy(me, from.id, { ...zero(), lan: 32 }); a.at = null; a.from = from.id; a.to = q.id; a.prog = WALL_STOP; a.atWall = q.id; selArmy = a.id; selProv = -1; centerOn(q.x, q.y); renderPanel(); return [q.id, a.id];
      });
      exigir(await p.locator('#sel [data-act="sgas"]').isDisabled(), 'deja asaltar una muralla de nivel 3 sin máquinas');
      await tocar('#sel [data-act="sgce"]'); await revisar('el ejército ante la muralla'); await foto('8-cercar');
      await tocar('#speed button[data-s="1"]'); await p.waitForFunction(i => !!P(i).hg, q);
      await p.evaluate(i => { P(i).food = 0; P(i).hg.st = starveT() - 0.01; }, q);
      await p.waitForSelector('[data-hg="cap"]'); await revisar('el aviso de hambre'); await foto('9-hambre');
      await tocar('[data-hg="cap"]'); await tocar('#speed button[data-s="0"]');
      exigir(await p.evaluate(i => P(i).owner === state.player && !P(i).conq && P(i).pop < 0.5 && isSlow(P(i)), q), 'la ciudad tomada por hambre no quedó vacía y lenta');
      await p.evaluate(i => { selArmy = -1; selProv = i; renderPanel(); }, q); await foto('10-vacia');
    },
    'guardar y volver a cargar': async () => {
      if (process.env.CACHE_MAPA) {
        const muestra = await p.evaluate(async () => {
          const fotos = await new Promise((resolve, reject) => {
            const q = indexedDB.open('valdmora-fotos');
            q.onerror = () => reject(q.error);
            q.onsuccess = () => {
              const db=q.result, r=db.transaction('f').objectStore('f').getAll(null, 6);
              r.onsuccess=()=>resolve(r.result);
              r.onerror=()=>reject(r.error);
              db.close();
            };
          });
          const c=document.createElement('canvas'); c.width=c.height=32;
          const g=c.getContext('2d',{willReadFrequently:true});
          for(const blob of fotos){
            const im=await createImageBitmap(blob);
            g.drawImage(im,0,0,32,32); im.close();
            if (!g.getImageData(0,0,32,32).data.some((v,i)=>i%4!==3 && v>12)) throw Error('Foto vacía en caché');
          }
          return fotos.length;
        });
        exigir(muestra>0, 'La caché del mapa está vacía');
        console.log(nombre, 'fotos verificadas', muestra);
      }
      const antes = await reino();
      await tocar('#menuBtn'); await p.waitForSelector('#contBtn');
      await p.reload({ timeout: 60000 });
      await p.waitForSelector('#contBtn', { timeout: 60000 }); await revisar('el menú con partida guardada');
      await tocar('#contBtn');
      await p.waitForFunction(() => playing && document.getElementById('overlay').hidden, null, { timeout: 90000 }); await mundoListo();
      await tocar('#speed button[data-s="0"]');
      const luego = await reino();
      for (const k in antes) if (k !== 'hora') exigir(antes[k] === luego[k], `al volver a cargar cambió "${k}": ${antes[k]} → ${luego[k]}`);
      exigir(luego.hora >= antes.hora && luego.hora < antes.hora + 24, `el reloj pasó de ${antes.hora} h a ${luego.hora} h al volver a cargar`);
      await revisar('la partida cargada'); await foto('11-cargada');
    },
    'repetir marcha conserva tramo, cola y ETA': async () => {
      await p.evaluate(()=>{
        const me=state.player,c=owned(me).find(o=>o.capital);
        const vecinos=GEO.adj[c.id].filter(n=>n<NL && canEnter(me,LAND1,P(n)));
        const a=newArmy(me,c.id,{lan:6});
        const dest=vecinos[0],otro=vecinos[1];
        if (otro==null || !orderMove(a,dest) || a.at!=null) throw Error('No se inició la marcha de prueba');
        const llano={...P(dest),sea:false,terrain:'llanura',trait:null};
        const monte={...llano,terrain:'montana'};
        const base=velocidadTramo(a,c,llano,true), lenta=velocidadTramo(a,c,monte,true);
        if (!(lenta>0 && lenta<base)) throw Error('El terreno no afecta la marcha');
        const simulada={...a,at:c.id,path:[dest],campo:0,lib:null,prog:0,fuera:destinoCampo(P(dest),...campo0(P(dest)))};
        const eta=etaOf(simulada);
        depart(simulada);
        if (!(eta>0) || Math.abs(etaOf(simulada)-eta)>.001) throw Error('La marcha a campo cambió su ETA al salir');
        const foto=b=>JSON.stringify([b.from,b.to,b.prog,b.path,b.ord,armyPos(b),etaOf(b)]);
        for (const avance of [.28,.72]) {
          a.prog=avance; a.ord=[otro];
          const antes=foto(a);
          sendTo(a,dest); cmd({k:'move',a:a.id,dest});
          if (foto(a)!==antes) throw Error('La orden repetida alteró la marcha');
          const b=JSON.parse(JSON.stringify(a));
          b.path=[c.id,otro]; b.ord=[];
          const linea=foto(b);
          if (!orderMove(b,otro) || foto(b)!==linea) throw Error('Se reinició una ruta con varios tramos');
        }
        a.prog=.28; a.ord=[];
        const [x,y]=armyPos(a);
        if (!orderMove(a,otro)) throw Error('Falló la nueva orden');
        const [u,v]=armyPos(a);
        if (lastStopNoOrd(a)!==otro || Math.hypot(wdx(x-u),y-v)>.01) throw Error('Salto al cambiar de rumbo');
        state.armies=state.armies.filter(b=>b!==a);
      });
    },
    'batalla con ocho ejércitos tras recargar': async () => {
      // Partida local aislada. Se crea al final para no afectar las demás pruebas.
      await p.evaluate(() => {
        const me = state.player, c = owned(me).find(q => q.capital);
        const rival = Object.keys(state.factions).find(f => ![me,'umbral','neutral'].includes(f));
        rel(me, rival).st = 'guerra';
        state.armies = [];
        for (const f of [me, rival]) for (let i=0; i<4; i++) newArmy(f,c.id,{lan:12,arq:8,cab:4,gua:6});
        const total = () => state.armies.reduce((n,a)=>n+count(a.u),0);
        const antes = total();
        const q={id:'ala',b:[-1,0,0,0]}, e={b:[0,0,0,0,1,'otro']};
        if (flanqueo(q,e)!==2 || e.b[3]!==2 || q.b[3]) throw Error('El flanco penalizó al atacante');
        const ambos=[state.armies[0],state.armies[4]].map(a=>({...a,u:{...zero(),lan:6}}));
        const t=tacStep(c,[ambos[0]],[ambos[1]],me,.05);
        if (t.some(v=>v!==0)) throw Error('Daño antes del contacto');
        for (let i=0; i<40; i++) {
          state.time += .05;
          stepCombat(.05);
          if (state.armies.some(a=>Object.values(a.u).some(n=>!Number.isFinite(n)||n<0))) throw Error('Cantidad inválida tras combatir');
        }
        if (!(total()<antes && total()>0 && state.armies.some(a=>a.tac)) || tacVa.e) throw Error('No se resolvió el combate');
        cam.z=8; centerOn(c.x,c.y); needFrame=true;
      });
      await p.waitForTimeout(1200);
      await revisar('la batalla'); await foto('12-batalla');
    },
    'ir a una incursión y abrir un parte': async () => {
      if (await p.locator('[data-q="si"]').isVisible()) await tocar('[data-q="si"]');
      const objetivo = await p.evaluate(() => {
        const p = owned(state.player).find(o=>o.capital);
        const a = newArmy('neutral',p.id,{lan:4});
        a.home=state.provs.find(o=>o.owner==='neutral').id;
        window.raidQA=a;
        selProv=-1; selArmy=-1; renderPanel(); renderLog();
        for(let i=0;i<4;i++)toast('QA');
        return p.id;
      });
      await tocar('#ataqueActivo');
      exigir(await p.evaluate(id=>selProv===id && !document.getElementById('ataqueActivo'),objetivo), 'la alerta no abrió su provincia');
      await p.evaluate(() => {
        state.armies=state.armies.filter(a=>a!==window.raidQA);
        const me=state.player,p=P(selProv);
        state.btl={qa:{p:p.id,t0:state.time-3,t1:state.time-2,gens:{},dead:2,max:6,perdidas:{[me]:2},f:{[me]:{start:2,n:0,u:'cab'},neutral:{start:4,n:4,u:'lan'}}}};
        closeBattles(false); renderLog();
      });
      await tocar('#feed button.toast');
      exigir(await p.evaluate(()=>tab==='cronica' && chronView==='news' && drawerBody.innerText.includes(_t('Bajas propias'))),'falta el parte en la crónica');
      await tocar('#drawerClose');
    },
    'interceptar a ×12, dirigir y retirarse': async (auto=false) => {
        const info=await p.evaluate(()=>{
          state.speed=0; state.btl={}; const me=state.player, c=owned(me).find(o=>!isCity(o)), rival=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
          rel(me,rival).st='guerra';state.armies=[];
          const a=newArmy(me,c.id,{lan:6,arq:2}), b=newArmy(rival,c.id,{lan:6,cab:2});
          genRise(a); b.at=null;b.from=GEO.adj[c.id].find(n=>n<NL&&!P(n).sea);b.to=c.id;b.prog=0;
          state.speed=12;acc=0;
          for(let i=0;i<400 && state.speed && b.at==null;i++) simTick(.25,false);
          window.duelo={a,b};
          return {vel:state.speed,ingreso:b.prog,at:b.at,frente:a.frente,id:c.id,na:count(a.u),nb:count(b.u),campo:a.tac?.o,centro:[c.x,c.y],pregunta:!!document.querySelector('#btlq:not([hidden])')};
        });
        if (!info.pregunta || info.vel || info.at!=null || info.frente!==info.id || info.na!==8 || info.nb!==8) throw Error('no frenó antes de causar daño');
        if(auto){
          await tocar('#btlq [data-q="gen"]');
          await p.evaluate(()=>{
            const {a,b}=duelo;
            const antes=JSON.stringify(b.tac.b);state.time+=STEP;stepCombat(STEP);
            if(a.tac.au!==1||a.tac.prepara||JSON.stringify(b.tac.b)===antes)throw Error('General detenido');
            const pos=JSON.stringify(a.tac.b);
            cmd({k:'tacc',a:a.id,v:0});btlVer(a);
            if(a.tac.prepara||JSON.stringify(a.tac.b)!==pos)throw Error('Reinicio al tomar mando');
          });
          return;
        }
        await tocar('#btlq [data-q="yo"]');
        if(process.env.B10)await p.locator('#btl').screenshot({path:path.join(CAPTURAS,nombre+'-'+process.env.B10+'.png')});
        exigir(await p.evaluate(()=>state.speed===1 && !!document.querySelector('.guiaMando')), 'no se abrió la guía a velocidad normal');
        await p.evaluate(()=>{
          const {a,b}=duelo, tick=()=>{state.time+=STEP;stepCombat(STEP)}, foto=()=>JSON.stringify([a.tac.b,b.tac.b,a.u,b.u]);
          const inicio=foto();for(let i=0;i<3;i++)tick();
          if(!a.tac.prepara||inicio!==foto())throw Error('Avance o daño antes de comenzar');
          const [x,y]=a.tac.b.lan,T=a.tac,R=radio154(a,T),plaza=P(a.frente??a.at),cruce=limite28(plaza,T.o,tacMuros(plaza,T.o));
          // El mapa es procedural: x+8 puede caer sobre un rival (selección de ataque),
          // fuera del radio (se recorta) o detrás de una barrera. Ensayar un destino
          // libre con segmento directo y comprobar avance gradual hacia ESE destino.
          const opciones=[[8,0],[0,8],[-8,0],[0,-8],[6,6],[-6,6],[-6,-6],[6,-6]];
          const candidatos=opciones.map(([dx,dy])=>[x+dx,y+dy]);
          // Una formación legacy puede iniciar fuera del radio de órdenes. En ese
          // caso el destino legítimo es hacia dentro, no x+8 recortado por tacOrden.
          const ang=Math.atan2(y,x);
          for(const r of [R-2,R*.8,R*.6])for(const d of [0,.2,-.2,.4,-.4,.7,-.7])candidatos.push([Math.cos(ang+d)*r,Math.sin(ang+d)*r]);
          const destino=candidatos.find(([u,v])=>Math.hypot(u-x,v-y)>3&&Math.hypot(u,v)<R-.2&&seco15(T.o,[x,y],[u,v])&&(!cruce||cruce([x,y],[u,v],a.f)>=1)&&!tacTodos().some(e=>e!==a&&hostile(e.f,a.f)&&tacOf(e)&&e.tac.o[0]===T.o[0]&&e.tac.o[1]===T.o[1]&&Object.keys(e.tac.b).some(k=>Math.hypot(e.tac.b[k][0]-u,e.tac.b[k][1]-v)<tacDim(e,k)[0]/2+1.2)));
          if(!destino)throw Error('Fixture sin destino de despliegue directo libre '+JSON.stringify({id:plaza?.id,x,y,R}));
          if(!cmd({k:'tac',a:a.id,t:'lan',x:destino[0],y:destino[1]}))throw Error('Orden rechazada en destino libre');
          const orden=T.q.lan?.[0];if(!Array.isArray(orden))throw Error('No es una orden de movimiento '+JSON.stringify(orden));
          const distancia0=Math.hypot(orden[0]-x,orden[1]-y);
          tick();const [nx,ny]=a.tac.b.lan,distancia1=Math.hypot(orden[0]-nx,orden[1]-ny),avance=Math.hypot(nx-x,ny-y);
          if(!(distancia1<distancia0&&avance>0&&avance<distancia0))throw Error('Paso de despliegue '+JSON.stringify({x,y,orden,nx,ny,distancia0,distancia1,avance}));
          duelo.pos=JSON.stringify(b.tac.b);
        });
        await tocar('#btl [data-b="comenzar"]');
        await p.evaluate(()=>{
          const {a,b,pos}=duelo;state.time+=STEP;stepCombat(STEP);
          if(a.tac.prepara||JSON.stringify(b.tac.b)===pos)throw Error('No se reanudó el combate');
        });
        await tocar('#btl [data-t="lan"]');
        await tocar('#btl [data-b="agu"]');
        exigir(await p.evaluate(()=>document.querySelector('.guiaMando').innerText.includes('%')), 'no se muestra la moral');
        if(process.env.B10){
          await p.locator('#btl').screenshot({path:path.join(CAPTURAS,nombre+'-combate.png')});
          await tocar('#btl [data-t="arq"]');
          await p.evaluate(()=>{
            const {a}=duelo,T=a.tac;
            T.m.arq='agu';T.q.arq=[[2,3]];a.u.arq=.49;
            applyDamage([a],.01);btlTick();
            if(T.b.arq||T.m.arq||T.q.arq||MUNDO.elegida()||document.querySelector('#btl [data-t=arq]')||!T.b.lan)throw Error('grupo agotado activo');
          });
        }
        await tocar('#btl [data-b="omitir"]');
        const fin=await p.evaluate(()=>{
          const {a,b}=duelo;const orden=a.tac.m.lan;
          const salida=retreat(b);for(let i=0;i<6;i++){state.time+=STEP;stepCombat(STEP)}btlTick();
          return {orden,salida,vel:state.speed,libre:a.frente==null};
        });
        exigir(fin.orden==='agu' && fin.salida && fin.vel===12 && fin.libre,'falló el cierre del encuentro');
    },
    'una pestaña vieja no sobrescribe al despertar': async () => {
      await p.evaluate(() => { state.speed = 0; state.pruebaQA = 'anterior'; save(); });
      const segunda = await ctx.newPage();
      try {
        await segunda.goto(url + '/');
        await segunda.waitForFunction(() => typeof load === 'function');
        await segunda.evaluate(() => {
          state = load();
          state.pruebaQA = 'actual';
          save();
          if (load().pruebaQA !== 'actual') throw Error('No se guardó la segunda copia');
        });
        // La réplica de localStorage entre procesos no es síncrona.
        // Exigir que el primer proceso haya recibido el nuevo guardado.
        await p.waitForFunction(() => load()?.pruebaQA === 'actual', null, {timeout:5000});
        await p.evaluate(() => {
          for (const velocidad of [0, 4]) {
            state.speed = velocidad;
            bgLast = performance.now() - 22000;
            bgRun();
            const actual = load();
            if (actual.gid !== state.gid || actual.pruebaQA !== 'actual') throw Error('Se perdió el avance');
          }
          save();
          if (load().pruebaQA !== 'actual' || state.speed || !document.querySelector('dialog[open]')) throw Error('Falta proteger la copia anterior');
        });
      } finally { await segunda.close(); }
    },

  };

  const lineas = [];
  let ok = true;
  try {
    for (paso in pasos) {
      if(process.env.B13 && process.env.G2 && paso==='tocar el mapa'){
        console.log(JSON.stringify(await require('./niebla-g2.cjs')(p,CAPTURAS)));
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if(process.env.B13 && paso==='tocar el mapa'){
        console.log(await p.evaluate(require('./niebla-b13.cjs')));
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if(process.env.B11 && paso==='tocar el mapa'){
        console.log(JSON.stringify(await p.evaluate(require('./logistica-b11.cjs'))));
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if(process.env.B9 && paso==='tocar el mapa'){ await require('./rastros-b9.cjs')(p,CAPTURAS); if(errores.length)throw Error(errores[0]);break; }
      if(process.env.B8 && !process.env.RAPIDA && paso==='tocar el mapa'){
        if(process.env.PERFIL_B8) console.log(await p.evaluate(require('./influencia-b8.cjs').perfil));
        if(process.env.PERFIL_B8!=='B7') console.log(await p.evaluate(require('./influencia-b8.cjs').probar));
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if(process.env.ILU2D && paso==='tocar el mapa'){
        const r=await p.evaluate(()=>{
          if(MUNDO.conFotos())throw Error('Mapa 3D activo');
          state.opt.hidden=state.opt.fog=false;selArmy=selProv=-1;renderPanel();BASE.dirty=true;cam.z=2.9;state.speed=12;needFrame=true;
          const {x,y,width,height}=mini.getBoundingClientRect();return {x,y,width,height};
        });
        for(const [i,x] of [.17,.68,.17].entries()){
          if(r.width) await p.mouse.click(r.x+x*r.width,r.y+.46*r.height);
          else await p.evaluate(x=>{centerOn(x*W,.46*H);needFrame=true},x); // sin minimapa en pantallas angostas
          const t=Date.now();
          for(const ms of [100,500,1500,3000]){
            await p.waitForTimeout(Math.max(0,ms-Date.now()+t));
            console.log(i,Date.now()-t,await p.evaluate(()=>[BASE.seen,BASE.left,BASE.reuso,cam.x,BASE.ver,BASE.nx,BASE.ny]));
            await foto('mapa'+i+'-'+ms);
          }
          await p.waitForFunction(()=>BASE.seen);
          if(i===2) exigir(await p.evaluate(()=>BASE.reuso>0),"el regreso no reutilizó el fondo ilustrado");
        }
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if (process.env.DETALLE && paso==='tocar el mapa'){
        const inicio=await p.evaluate(()=>[NL,state.seed,Math.round(performance.now()-window.qqStart)]);
        console.log(nombre,inicio);
        // REGIONAL=1 RETINA=1 DETALLE=3220149897 CHROME=1 node pruebas/jugar.cjs compu
        const out=await p.evaluate(async regional=>{
          if(regional){state.opt.hidden=state.opt.fog=false;BASE.dirty=true}
          const cap=capOfF(state.player), otro=state.provs.filter(p=>p.owner==='neutral'&&!p.sea&&known(p.id)&&provAt(p.x,p.y)===p.id).sort((a,b)=>regional?MUNDO.densidad(b)-MUNDO.densidad(a):pdist(b,cap)-pdist(a,cap))[0];
          const res=[];selProv=selArmy=-1;renderPanel();
          for(const [p,z,vel] of regional?[[otro,2.9,12],[otro,1.25,1],[otro,2.9,12],[otro,1.25,12]]:[[otro,2.9,12],[cap,2.9,1],[otro,2.9,12],[otro,1.5,1],[otro,2.9,12]]){
            state.speed=vel;cam.z=z;centerOn(p.x,p.y);needFrame=true;let t=performance.now(),lastT=lastFrame,frames=[],ok=null,clickMs=null,ready=null;
            click(camRel(p.x)*cam.z,(p.y-cam.y)*cam.z,false);
            const muestras=[]; while(performance.now()-t<(regional?26000:8500)){
              await new Promise(requestAnimationFrame);if(lastFrame===lastT)continue;
              const now=performance.now()-t; frames.push(lastFrame-lastT);lastT=lastFrame;
              if(clickMs==null && selProv===p.id && document.querySelector('#sel .here'))clickMs=Math.round(now);
              const faltan=MUNDO.faltan(); if(regional && now>=2000*muestras.length)muestras.push([Math.round(now),faltan]);
              if(!faltan && BASE.seen && !BASE.left){ok??=now;if(now-ok>=150){ready=Math.round(ok);break}}else ok=null;
            }
            const elapsed=performance.now()-t;
            res.push([z,vel,clickMs,ready,MUNDO.faltan(),Math.round(frames.length*1000/elapsed),Math.round(frames.sort((a,b)=>a-b)[Math.floor(.95*frames.length)]),Math.round(MUNDO.mem()/1e6),...(regional?[muestras]:[])]);
            selProv=-1;renderPanel();
          }
          return res;
        },!!process.env.REGIONAL);
        console.log(nombre,JSON.stringify(out));
        exigir(out.every(r=>r[3]!=null && r[4]===0),'no se completó el terreno visible');
        if(errores.length)throw Error(errores.join(' '));break;
      }
      if(process.env.BRECHA && paso==='tocar el mapa'){
        await p.evaluate(()=>{
          state.speed=0; const c=capOfF(state.player); window.pidQA=c.id; selProv=-1;selArmy=-1;renderPanel();calcPads();
          c.b.muro=4; c.breach=true; cam.z=12;centerOn(c.x,c.y);needFrame=true;
        });
        await p.waitForFunction(()=>MUNDO.visto.some(s=>s.pid===pidQA&&s.brechas?.length),null,{timeout:20000});
        const n=await p.evaluate(()=>{
          const s=MUNDO.visto.find(s=>s.pid===pidQA);window.escenaQA=s;
          const q=s.poblar.E.find(e=>!e.fuera && e.hx && e.hy);
          if(!q)throw Error('Falta edificio');
          s.fue=[{e:q,a:q.a,b:q.b,z:Math.min(13,q.q.z[1]*(q.esc||1)),r:3,k:1,f:.4}];s.tiros=[];s.polvo=[];s.tf=30;
          const [x,y]=s.brechas[0];
          centerOn(s.sitio.x+x/s.K,s.sitio.y-y*CY/s.K);
          needFrame=true;return s.brechas.length;
        });
        await p.waitForTimeout(1200);await foto('brecha');
        await p.evaluate(()=>{P(pidQA).breach=false;needFrame=true});
        await p.waitForFunction(()=>MUNDO.visto.some(s=>s.pid===pidQA&&s!==escenaQA&&!s.brechas?.length),null,{timeout:20000});
        await p.waitForTimeout(950);await foto('reparada');console.log(nombre,n,'brechas y reparación');
        await revisar('brecha');if(errores.length) throw Error(errores.join(' '));break;
      }
      if (process.env.NEUTRAL && paso === 'tocar el mapa') {

        await p.evaluate(()=>{
          const me=state.player,c=state.provs.find(o=>o.owner==='neutral'&&!isCity(o)&&!o.sea&&GEO.adj[o.id].some(i=>P(i).owner===me));
          state.armies=[];
          const a=newArmy(me,c.id,{lan:6,arq:4,cab:2}), b=newArmy('neutral',c.id,{lan:3});
          genRise(a); a.at=null;a.from=GEO.adj[c.id].find(i=>P(i).owner===me);a.to=c.id;a.prog=.25;state.speed=12;acc=0;
          for(let i=0;i<400 && state.speed && a.at==null;i++) simTick(.25,false);
          window.qa=a;
        });
        await tocar('#btlq [data-q="yo"]');
        exigir(await p.evaluate(()=>{renderPanel();return qa.at===null && qa.frente===qa.to && retreatTarget(qa)===qa.from && !!document.querySelector('.guiaMando');}), 'falló el mando en tránsito');
        exigir(await p.evaluate(()=>{
          const b=[6,4,-Math.PI+.1,0,0], previo=acc;
          pasoTactico.set(b,[0,0,Math.PI-.1,state.time]);
          try {
            acc=STEP/2;
            const pose=poseTactica(b);
            pasoTactico.get(b)[3]-=STEP; return poseTactica(b)===b && pose[0]===3 && pose[1]===2 && Math.abs(pose[2]-Math.PI)<1e-6 && b[0]===6;
          } finally { acc=previo; }
        }), 'la interpolación alteró el grupo o giró en sentido largo');
        await tocar('#btl [data-t="lan"]');
        await tocar('#btl [data-b="agu"]');
        await p.waitForTimeout(500);
        exigir(await p.evaluate(()=>qa.tac.m.lan==='agu' && !document.querySelector('#feed').innerText.includes('filter')), 'falló Aguantar');
        await p.evaluate(()=>{state.speed=0;window.preQA=count(qa.u)});
        await tocar('#btl [data-b="ret"]');
        exigir(await p.evaluate(()=>qa.frente==null && qa.to!==null && qa.noMeet>state.time),'falló la retirada');
        await revisar('retirada ante neutrales');
        await p.evaluate(()=>{
          state.time+=2;closeBattles(false);
          const parte=state.log.at(-1).parte;
          if(!parte?.startsWith(textoInicio('Retirada','Retreat','Retirada')) ||
            !parte.endsWith(fN(preQA-count(qa.u)))) throw Error('Parte incorrecto: '+parte);
        });
        if(errores.length)throw Error(errores.join(' '));
        break;
      }
      if (process.env.MEDIR && paso === 'tocar el mapa') {
        await require('./rendimiento.cjs')(p, nombre);
        if (errores.length) throw Error('Errores durante el recorrido');
        break;
      }
      if (process.env.RAPIDA && paso === 'empezar una partida') {
        await p.evaluate(()=>{
          window.MEDIR=[];
          document.querySelector('#playBtn').addEventListener('click',()=>window.clickQA=performance.now(),{capture:true});
        });
        if(process.env.MURO||process.env.VICTORIA||process.env.G1) await p.evaluate(()=>{ Math.random=mulberry32(20261222); });
        await tocar('#playBtn');
        await p.waitForFunction(()=>playing && state.tut && !document.querySelector('#genload') && document.querySelector('#overlay').hidden,null,{timeout:70000});
        if(process.env.G3E){
          await p.waitForFunction(()=>window.HUELLAS && window.MUNDO,{},{timeout:60000});
          const base3=await p.evaluate(()=>JSON.stringify(state));
          console.log(await p.evaluate(require('./solidos-chrome-g3.cjs')));
          if(process.env.G3E==='asedio'){
            for(const m of [false,true,'repliegue','repliegueManual']){
              await p.evaluate(async s=>{
                state=JSON.parse(s);state.speed=0;DISP.clear();updateFog(true);calcHops();Math.random=mulberry32(1818);
                const c=capOfF(state.player); c.b.muro=3;c.breach=false;c.wallDmg=0;c.gar=0;
                for(let i=0;i<80;i++){const q=solidos3Plan(c);if(q&&!q.provisional&&q.edificios.length) return;await new Promise(r=>setTimeout(r,250));}
                throw Error('G3 no cargó plano completo');
              },base3);
              console.log('G3 asedio',m,await p.evaluate(require('./asedio-b14.cjs'),m));
            }
          }
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.MATRIZ37){console.log(JSON.stringify(await p.evaluate(require('./costas-b37-matriz.cjs'))));if(errores.length)throw Error(errores.join(' '));break;}
        if(process.env.FORM37){console.log(JSON.stringify(await p.evaluate(require('./cabo-tororn-formaciones-b37.cjs'),!!process.env.FORM37_CAPTURE)));if(process.env.FORM37_CAPTURE){await p.waitForTimeout(8500);await foto('b37-cabo-tororn');}if(errores.length)throw Error(errores.join(' '));break;}
        if(process.env.COSTA37){console.log(JSON.stringify(await p.evaluate(require('./cabo-tororn-b37.cjs'))));if(errores.length)throw Error(errores.join(' '));break;}
        if(process.env.BELDUN){console.log(await p.evaluate(require('./beldun-b32.cjs')));if(errores.length)throw Error(errores.join(' '));break;}
        if(process.env.G4){
          const r=await p.evaluate(require('./panel-g4.cjs'));
          console.log(nombre,r);
          await foto('g4-despliegue');
          await tocar('#btl [data-t="lan"]');
          await tocar('#btl [data-b="comenzar"]');
          await p.waitForSelector('#btl [data-b="agu"]');
          await tocar('#btl [data-b="agu"]');
          exigir(await p.evaluate(()=>{const a=state.armies.find(a=>a.id===selArmy);return a?.tac?.m.lan==='agu'}),'orden sin aplicar');
          await foto('g4-combate');
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B29){
          const base29=await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)});
          for(const m of ['palacio','repliegue','repliegueManual',true,false]){
            await p.evaluate(s=>{state=JSON.parse(s);DISP.clear();updateFog(true);calcHops();Math.random=mulberry32(1818)},base29);
            console.log(await p.evaluate(require('./asedio-b14.cjs'),m));
          }
          await p.evaluate(s=>{state=JSON.parse(s);DISP.clear();updateFog(true);calcHops();Math.random=mulberry32(1818)},base29);
          if(errores.length)throw Error(errores.join(' '));
          if(!process.env.B28)break;
        }
        if(process.env.B28){
          const base=await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)});
          const restaurar=()=>p.evaluate(s=>{state=JSON.parse(s);DISP.clear();updateFog(true);calcHops();Math.random=mulberry32(1818)},base);
          await restaurar();
          console.log('sarost',(await p.evaluate(require('./sarost.cjs'))).ok);
          await restaurar();
          for(const modo of ['puerta','manual','auto','car','agu','atr','huida','despliegue','recarga','brecha']){
            const r=await p.evaluate(require('./frontera-b27.cjs'),modo);
            console.log(modo,r.traza.at(-1));
            if(r.cruce!==(modo==='brecha'))throw Error(JSON.stringify(r));
            await restaurar();
          }
          for(const modo of [false,true]){
            console.log(modo,await p.evaluate(require('./asedio-b14.cjs'),modo));
            await restaurar();
          }
          for(const file of ['muro-b2','victoria-b5','cerco-b23','aguantar-b25','consolidacion-b26','costa-ruta-qa']){
            const r=await p.evaluate(require('./'+file+'.cjs'));console.log(file,'ok');
            if(r?.noCaso||r?.entradaAgua)throw Error(file);
            await restaurar();
          }
          if(process.env.REPLIEGUE29){
            const r=await p.evaluate(require('./asedio-b14.cjs'),'repliegue');
            console.log(r);if(r.salto>.1)throw Error('B29: salto al retirarse');
          }
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B24){
          console.log(await p.evaluate(require('./entrada-b24.cjs'),process.env.B24));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B23){
          console.log(await p.evaluate(require('./cerco-b23.cjs')));
          for(const manual of [false,true])console.log(await p.evaluate(require('./asedio-b14.cjs'),manual));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B22){
          console.log(await p.evaluate(require('./memoria-b18.cjs')));
          console.log(await p.evaluate(require('./cronica-b22.cjs')));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B12){
          console.log(await p.evaluate(require('./generales-b12.cjs')));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B21){
          console.log(await p.evaluate(require('./cartografia-b21.cjs')));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B19){
          console.log(await p.evaluate(require('./cicatrices-b19.cjs')));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B18){
          console.log(await p.evaluate(require('./memoria-b18.cjs')));
          await p.screenshot({path:'/tmp/legion18.jpg'});
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.SAROST){console.log(await p.evaluate(require('./sarost.cjs')));break}
        if(process.env.B16){
          const base=await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)});
          if(process.env.B26){
            console.log(await p.evaluate(require('./consolidacion-b26.cjs')));
            await p.evaluate(s=>{state=JSON.parse(s);calcHops();updateFog(true)},base);
          }
          console.log(await require('./logistica-b16.cjs')(p));
          await p.evaluate(s=>{state=JSON.parse(s);calcHops();updateFog(true)},base);
          console.log(await p.evaluate(require('./logistica-b11.cjs')));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.FOCAL15){
          const base=await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)});
          if(process.env.B25){
            for(const prueba of ['aguantar-b25','despliegue-b15','muro-b2','victoria-b5','costa-ruta-qa']){
              const r=await p.evaluate(require('./'+prueba+'.cjs'));
              if(r?.noCaso||r?.entradaAgua)throw Error(prueba);
              console.log(prueba,prueba==='aguantar-b25'?r:'ok');
              await p.evaluate(s=>{state=JSON.parse(s);updateFog(true);calcHops()},base);
            }
            await pasos['interceptar a ×12, dirigir y retirarse']();
            await pasos['interceptar a ×12, dirigir y retirarse'](true);
            if(errores.length)throw Error(errores.join(' '));break;
          }
          if(process.env.DESVIO){
            for(const m of ['auto','manual','huida']){
              const r=await p.evaluate(require('./costa-ruta-qa.cjs'),m);console.log(m,r.caso?.name,r.fin,r.max,r.lateral,r.ms);
              await p.evaluate(s=>{state=JSON.parse(s);updateFog(true);calcHops()},base);
            }
            for(const doble of [true,false]){
              const r=await p.evaluate(d=>{const c=capOfF(state.player);c.b.muro=3;c.b.supermuro=d?1:0;c.coast=true;
                const sitio=citySite(c),o=[sitio.x,sitio.y],paso=tacMuros(c,o);
                const f=Object.keys(state.factions).find(k=>![state.player,'neutral','umbral'].includes(k));
                rel(state.player,f).st='guerra';
                let cruces=0;for(let j=0;j<32;j++)if(paso([160*Math.cos(j),160*Math.sin(j)],[0,0],f)===1)cruces++;
                return cruces;
              },doble);console.log('costa, doble',doble,'cruces',r);if(r)throw Error('muro');
              await p.evaluate(s=>{state=JSON.parse(s);updateFog(true);calcHops()},base);
            }
            break;
          }
          for(const file of ['costa-qa','costa-ruta-qa','despliegue-b15','muro-b2','victoria-b5']){
            const r=await p.evaluate(require('./'+file+'.cjs'));
            console.log(file,r);
            if(r?.noCaso||r?.entradaAgua||r?.revelaNombre||r?.revelaDefensa||r?.rutaEnCombate?.acepta)throw Error(file);
            await p.evaluate(s=>{state=JSON.parse(s);updateFog(true);calcHops()},base);
          }
          await pasos['interceptar a ×12, dirigir y retirarse']();
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B15){
          if(nombre==='compu'){
            const inicial=await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)});
            for(const prueba of [require('./despliegue-b15.cjs'),require('./asedio-b14.cjs'),require('./niebla-b13.cjs'),require('./victoria-b5.cjs')]){
              console.log(await p.evaluate(prueba));
              await p.evaluate(s=>{state=JSON.parse(s);updateFog(true);calcHops();},inicial);
            }
          }
          await pasos['interceptar a ×12, dirigir y retirarse']();
          await pasos['interceptar a ×12, dirigir y retirarse'](true);
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.G1){ // G1=1 exige coherencia; G1=base sólo imprime (para la firma de la escena viva en 1629285)
          await p.evaluate(()=>window.CIUDAD||cargaCiudad());
          await p.waitForFunction(()=>!czLeft && window.CIUDAD,null,{timeout:60000});
          // Misma partida en base y en G1: G1_ESTADO=archivo guarda el estado la primera vez y lo carga las siguientes.
          if(process.env.G1_ESTADO){
            if(fs.existsSync(process.env.G1_ESTADO)) await p.evaluate(s=>{state=JSON.parse(s);state.speed=0;calcHops();updateFog(true);},fs.readFileSync(process.env.G1_ESTADO,'utf8'));
            else fs.writeFileSync(process.env.G1_ESTADO,await p.evaluate(()=>{state.speed=0;return JSON.stringify(state)}));
          }
          const r=await p.evaluate(require('./lod-g1-costa.cjs'));
          console.log(JSON.stringify(r,null,1));
          if(errores.length)throw Error(errores.join(' '));
          if(process.env.G1!=='base' && r.fallas.length)throw Error('G1: '+r.fallas.join(' | '));
          if(process.env.G1VIS&&r.casos.length){
            const i=r.casos[0].id;
            const at=await p.evaluate(i=>{state.speed=0;state.opt.hidden=state.opt.fog=false;selProv=-1;selArmy=-1;selGroup=[];renderPanel();calcPads();const q=P(i), c=citySite(q);return [c.x,c.y];},i);
            for(const z of [1.3,3,6,10]){
              await p.evaluate(([at,z])=>{cam.z=z;centerOn(...at);needFrame=true;},[at,z]);
              const t=Date.now();await p.waitForTimeout(6000);
              await p.screenshot({path:path.join(CAPTURAS,'g1-mismo-lugar-'+z+'.png')});
              if(process.env.G1REGIONAL&&z<4){
                const muestras=[];let n;
                do {n=await p.evaluate(()=>({faltan:MUNDO.faltan(),fotos:[...MUNDO.fotos.values()].filter(f=>f.cv).length,ocupado:MUNDO.ocupado(),bytes:MUNDO.mem()}));muestras.push({ms:Date.now()-t,...n});if(!n.faltan)break;await p.waitForTimeout(750);}while(Date.now()-t<35000);
                console.log('G1 región fría',z,JSON.stringify(muestras));
                await p.screenshot({path:path.join(CAPTURAS,'g1-regional-final-'+z+'.png')});
              }
            }
            if(process.env.G1REGIONAL){
              const t=Date.now();await p.evaluate(at=>{cam.z=1.3;centerOn(...at);needFrame=true;},at);let n;
              do{n=await p.evaluate(()=>({faltan:MUNDO.faltan(),bytes:MUNDO.mem()}));if(!n.faltan)break;await p.waitForTimeout(100);}while(Date.now()-t<5000);
              console.log('G1 regreso tibio 1.3',JSON.stringify({ms:Date.now()-t,...n}));
            }
          }
          break;
        }
        if(process.env.CIUDAD16){
          await p.waitForFunction(()=>!czLeft && citySprite(capOfF(state.player),{px:6,cap:1,hi:()=>null})!=null);
          const {imgs,...info}=await p.evaluate(require('./ciudad16.cjs'));
          console.log(info);
          imgs.forEach((url,i)=>fs.writeFileSync('/tmp/plano'+i+'.png',Buffer.from(url.split(',')[1],'base64')));
          break;
        }
        if(process.env.B14){
          console.log(await p.evaluate(require('./asedio-b14.cjs')));
          console.log(await p.evaluate(require('./asedio-b14.cjs'),true));
          await p.evaluate(require('./muro-b2.cjs'));
          await p.evaluate(require('./victoria-b5.cjs'));
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B10){
          await pasos['interceptar a ×12, dirigir y retirarse']();
          await pasos['interceptar a ×12, dirigir y retirarse'](true);
          if(errores.length)throw Error(errores.join(' '));break;
        }
        if(process.env.B7){
          await pasos['interceptar a ×12, dirigir y retirarse']();
          await pasos['interceptar a ×12, dirigir y retirarse'](true);
          await p.evaluate(require('./muro-b2.cjs'));
          await p.evaluate(require('./victoria-b5.cjs'));
          if(errores.length)throw Error(errores[0]);
          break;
        }
        if(process.env.MURO||process.env.VICTORIA){
          console.log(await p.evaluate(require(process.env.VICTORIA?'./victoria-b5.cjs':'./muro-b2.cjs')));
          if(errores.length) throw Error(errores[0]);
          break;
        }
        const datos=await p.evaluate(async()=>{
          await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
          const t=P(state.tut.target), a=state.armies.find(a=>a.id===selArmy);
          return {ms:Math.round(performance.now()-clickQA),zoom:cam.z,piezas:MEDIR.length,trabajo:MEDIR.reduce((n,x)=>n+x[2]+x[3],0),titulo:state.tut.i,objetivo:t&&[camRel(t.x)*cam.z,(t.y-cam.y)*cam.z],origen:a&&[camRel(P(a.at).x)*cam.z,(P(a.at).y-cam.y)*cam.z]};
        });
        console.log(nombre,JSON.stringify(datos));
        await foto('jugar-ya');
        exigir(await p.evaluate(()=> {
          const r=cv.getBoundingClientRect(), t=P(state.tut.target);
          return document.elementFromPoint(r.left + camRel(t.x)*cam.z,r.top+(t.y-cam.y)*cam.z)===cv;
        }), 'la primera aldea está tapada');
        const antes=Date.now();
        await tocar('#speed button[data-s="0"]');
        await p.waitForFunction(()=>state.speed===0);
        console.log(nombre,'pausa comprobada',Date.now()-antes);
        break;
      }
      t0 = Date.now(); await pasos[paso]();
      if(process.env.SHOP31 && paso==='abrir el menú'){
        console.log(await p.evaluate(async()=>{
          const original=window.ONLINE, fake={user:{id:'qa'},wallet:{credits:10000,unlocks:[]},eq:{},nick:()=> 'QA',avaHtml:()=>'<span>QA</span>',has(id){return this.wallet.admin||this.wallet.unlocks.includes(id)},shopPrices:async()=>({}),loadWallet:async()=>{},stats:{score:10000},profile:{avatar:'yelmo'}};
          const ok=(v,m)=>{if(!v)throw Error(m)}, cards=()=>[...document.querySelectorAll('[data-buy]')].map(x=>x.dataset.buy);
          try{
            window.ONLINE=fake;await showShop();
            ok(!document.querySelector('#sh-estela,#sh-gala'),'sección oculta');ok(!cards().some(cosmeticoEnPausa),'cosmético sin 3D comprable');ok(cards().some(x=>x==='ejercito:gala'),'estandarte real preservado');
            fake.wallet.unlocks=['estela:hojas','gala:aldric'];fake.eq={estela:'estela:hojas',gala_aldric:'gala:aldric'};await showShop();
            ok(document.querySelector('#sh-estela')&&document.querySelector('#sh-gala'),'propiedad oculta');ok(document.querySelectorAll('#sh-estela+div .shopit, #sh-gala+div .shopit').length===2,'solo propiedad');ok(!cards().some(cosmeticoEnPausa),'venta a propietario');ok(document.querySelector('[data-eq=estela][data-id=""]')&&document.querySelector('[data-eq=gala_aldric][data-id=""]'),'quitar preservado');
            fake.wallet.admin=true;fake.wallet.unlocks=[];await showShop();ok(!document.querySelector('#sh-estela,#sh-gala'),'admin no expone catálogo');
            for(const id of ['estela:brasas','gala:aldric']){const r=await original.unlock(id);ok(r.error,'desbloqueo no bloqueado');}
            ok(SHOP.some(x=>x.id==='gala:aldric')&&SHOP.some(x=>x.id==='estela:hojas'),'IDs borrados');ok(!visibleTienda31({id:'lote:qa',kind:'lote',items:['gala:aldric']},fake.wallet),'lote no debe ofertar gala');return {invitado:'verificado con wallet sin compras',propiedad:'equipado/quitar',admin:'categorías ocultas',rpc:'guardado antes de RPC',articulos:SHOP.length};
          }finally{window.ONLINE=original;}
        }));exigir(!errores.length,'errores tienda');break;
      }
      if(process.env.MENU30 && paso==='abrir el menú'){
        if(!process.env.B24)exigir((await p.locator('.vver').textContent())==='v279','versión Prod cambió');
        const casos=await p.evaluate(()=>['','?prueba=B15','?prueba=B11','?zona=B8','?asedio=B14&zona=B8','?niebla=B13','?mapa=M53','?logistica=B10','?logistica=B16'].map(s=>[s,etiquetaPre30(s)]));
        const [normal,alias,alternativa,...modos]=casos.map(c=>c[1]);
        exigir(normal===alias&&alternativa.endsWith('Alternativa B11')&&modos.every(x=>x.includes('Variante ')),'variantes '+JSON.stringify(casos));
        exigir(!errores.length,'errores en menú');console.log(casos);break;
      }
      if (errores.length) throw new Error('hubo errores');
      lineas.push(`  ✓ ${paso} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    }
  } catch (e) {
    ok = false;
    lineas.push(`  ✗ ${paso}: ${e.message.split('\n').slice(0, 4).join('\n      ')}`);
    for (const x of [...new Set(errores)].slice(0, 10)) lineas.push('      ' + x);
    await foto('fallo').then(() => lineas.push(`      captura: pruebas/capturas/${nombre}-fallo.jpg`), () => { });
  }
  await ctx.close();
  console.log(`${ok ? 'BIEN' : 'FALLÓ'} · ${nombre}\n${lineas.join('\n')}`);
  return ok;
}

(async () => {
  const pedidas = process.argv.slice(2), cuales = pedidas.length ? pedidas : Object.keys(PANTALLAS);
  const mal = cuales.filter(c => !PANTALLAS[c]);
  if (mal.length) { console.error(`No conozco "${mal.join(', ')}". Opciones: ${Object.keys(PANTALLAS).join(', ')}`); process.exit(2); }
  if (!fs.existsSync(SUPABASE)) { console.error('Falta instalar: cd pruebas && npm ci'); process.exit(2); }
  fs.rmSync(CAPTURAS, { recursive: true, force: true }); fs.mkdirSync(CAPTURAS, { recursive: true });
  const s = await servidor(), nav = await chromium.launch(process.env.CHROME ? {channel:'chrome'} : {}), url = `http://127.0.0.1:${s.address().port}`;
  const r = await Promise.all(cuales.map(c => jugar(nav, c, url)));
  await nav.close(); s.close();
  process.exit(r.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
