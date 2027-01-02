// RAPIDA=1 B14=1 VICTORIA=1 CHROME=1 node pruebas/jugar.cjs compu
module.exports=(manual=false)=>{
 const ok=(x,m)=>{if(!x)throw Error(m)},me=state.player,f=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
 const initial=JSON.stringify(state);
 ok(piloto14&&zonaB8&&logActiva(me),'flags');
 state.speed=0;state.armies=[];state.btl={};rel(me,f).st='guerra';
 let c=capOfF(me),from=GEO.adj[c.id].find(i=>i<NL&&!P(i).sea);
 c.b.muro=3;c.breach=false;c.wallDmg=0;c.gar=0;
 let d=newArmy(me,c.id,{lan:3,arq:2}),a=newArmy(f,from,{lan:34});
 a.from=from;a.to=c.id;a.at=null;a.eng=3;a.prog=WALL_STOP;a.mode='asaltar';
 stepMove(STEP);stepWalls(STEP);
 ok(a.atWall===c.id&&c.wallDmg>0&&!c.breach,'asedio');
 const v=preparacion(d);ok(v?.ciudad14===c.id,'preparar');
 const muro=tacMuros(c,v.o);
 ok(Object.values(v.b).every(muro.dentro),'dentro');
 const arco=v.b.arq,dist=Math.min(...muro.tramos.map(l=>Math.hypot(l.x+l.dx/2-arco[0],l.y+l.dy/2-arco[1])));
 ok(dist<1.3,'arco '+dist);
 c.wallDmg=wallMax(c)/2;stepMove(STEP);stepCombat(STEP);
 ok(!c.breach&&a.atWall===c.id&&!tacOf(d),'50%');
 c.wallDmg=wallMax(c)-.01;stepWalls(STEP);ok(c.breach,'brecha');
 const puestos=preparacion(d);
 ok(puestos && JSON.stringify(v.b)===JSON.stringify(puestos.b),'cambio de puesto al caer');
 a.ord=manual?[]:[from];
 const tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP)};
 for(let j=0;j<80&&!tacOf(d);j++)tick();
 ok(tacOf(d)?.ciudad14===c.id&&tacOf(a),'encuentro');
 ok(Object.values(d.tac.b).every(muro.dentro),'defensa');
 ok(!muro.dentro(a.tac.b.lan),'ataque fuera');
 const posiciones=()=>JSON.stringify([a.tac.b,d.tac.b]);
 const pos=posiciones();tacManda(d,0);d.tac.prepara=true;
 ok(!tacOrden(d,'lan',50,0),'rechazar salida');
 ok(tacOrden(d,'lan',0,0),'orden interior');
 tick();ok(posiciones()!==pos,'orden manual');
 if(manual==='palacio'){
   for(let i=0;i<12;i++)tick();
   const [x,y]=d.tac.b.lan;
   state=JSON.parse(initial);return {palacio:c.name,distanciaCentro:Math.hypot(x,y)};
 }
 const tarde=posiciones();tacManda(d,1);tacManda(d,0);
 ok(!d.tac.prepara&&posiciones()===tarde,'toma tardía');
 tacManda(d,1);save();const st=load();
 ok(st.provs[c.id].breach&&JSON.stringify(st.armies.find(x=>x.id===a.id).tac.b)===JSON.stringify(a.tac.b),'guardado');
 state=st;c=P(c.id);a=state.armies.find(x=>x.id===a.id);d=state.armies.find(x=>x.id===d.id);
 ok(tacOf(d)&&tacOf(a)&&posiciones()===tarde,'reanudar');
 if(manual==='repliegue'||manual==='repliegueManual'){
   if(manual==='repliegueManual'){
     state.player=f;tacManda(a,0);
     ok(tacOrden(a,'lan',...d.tac.b.lan.slice(0,2)),'ataque manual');
   }
   for(let i=0;i<6;i++)tick();
   const antes=centroVivo(a.tac,a),pos=armyPos(a),z=a.tac.o,muro=tacMuros(c,z);
   const local=([x,y])=>[wdx(x-z[0]),(y-z[1])/CY];
   const dist=(x,y)=>Math.hypot(wdx(x[0]-y[0]),x[1]-y[1]);
   ok(muro.dentro(local(antes)),'el ensayo debe empezar dentro');
   c.breach=false;
   const congelado=JSON.stringify(a);
   ok(!retreat(a)&&JSON.stringify(a)===congelado,'sin brecha no se invierte ni se cobran bajas');
   c.breach=true;
   ok(retreat(a),'retirada válida');
   const salto=dist(armyPos(a),antes),eta=etaOf(a),n=a.salida29.length;
   ok(salto<.001,'salto inicial '+salto);
   for(let i=1;i<n;i++)ok(muro(local(a.salida29[i-1]),local(a.salida29[i]),f)===1,'tramo cerrado');
   c.breach=false;stepMove(STEP);
   ok(dist(armyPos(a),antes)<.001,'esperar si se cierra la brecha');
   c.breach=true;
   stepMove(STEP);const guardada=armyPos(a),t=etaOf(a);
   save();state=load();a=state.armies.find(x=>x.id===a.id);
   ok(dist(guardada,armyPos(a))<.001&&etaOf(a)===t&&t<eta,'recarga de repliegue');
   let max=0,pasos=0;
   while(a.salida29&&pasos++<150){
     const u=armyPos(a),v=velocidadTramo(a,P(a.from),P(a.to),a.campo);
     state.time+=STEP;stepMove(STEP);
     const w=armyPos(a);max=Math.max(max,dist(u,w));
     ok(dist(u,w)<=v*STEP+0.15,'salto en salida '+JSON.stringify({pasos,u,w,v}));
     ok(muro(local(u),local(w),f)===1,'atajo entre pasos '+pasos);
   }
   ok(!a.salida29&&!muro.dentro(local(armyPos(a)))&&a.to===from,'volver a la ruta');
   state=JSON.parse(initial);return {manual,salto,n,max,pasos,antes:dist(antes,pos)};
 }
 if(manual){
   state.player=f;tacManda(a,0);
   ok(tacOrden(a,'lan',...d.tac.b.lan.slice(0,2)),'orden de ataque');
   c.gar=3;
 }
 let n=0,entro=false;const start=performance.now();
 while(n++<400&&state.armies.includes(d)&&state.armies.includes(a)){
   tick();
   if(a.tac?.b.lan&&muro.dentro(a.tac.b.lan))entro=true;
   if(d.tac)ok(Object.values(d.tac.b).every(muro.dentro),'fuga');
 }
 const ms=(performance.now()-start)/n;
 ok(!state.armies.includes(d)&&state.armies.includes(a),'sin victoria '+JSON.stringify([a.tac?.b,d.tac?.b]));
 let ultimo=a.tac;
 const va=tacVa;
 try{
   tacVa=(...args)=>{const result=va(...args);ultimo=a.tac||ultimo;return result};
   for(let j=0;j<150&&garOf(c)>.05;j++)tick();
 }finally{tacVa=va}
 ok(c.owner!==f&&garOf(c)<=.05,'milicia antes de conquista');
 const T=a.tac||ultimo,b=T.b.lan, x=T.o[0]+b[0],y=T.o[1]+b[1]*CY;
 const datos=()=>{const [u,v]=armyPos(a);return [a.at,a.prog,Math.round(Math.hypot(wdx(x-u),y-v)*10)/10,!!c.siege,a.frente,etaOf(a)]};
 const traza=[datos()];for(let i=0;i<6;i++){tick();traza.push(datos())}
 const prueba={info:[T.ciudad14,c.id,a.esp,wallBlocks(a.f,c,a.from),lockStop(a.f,c),provAt(x,y),wetAt(x,y),mtnAt(x,y),T.o,a.campo,a.meet,c.breach],traza,xy:[x,y],pisable:pisable(c,x,y),dentro:muro.dentro(b),ruta:a.ord};
 if(traza.slice(1).some(d=>d[2]>.1)||!c.siege||c.owner===f)throw Error(JSON.stringify(prueba));
 save();state=load();a=state.armies.find(u=>u.id===a.id);c=P(c.id);stepOrders();
 ok(datos()[2]<=.1&&a.at===c.id&&a.ord.length===(manual?0:1)&&!a.path.length,'recarga y cola');
 updateDisp(.1);const [vx,vy]=dpos(a),visual=Math.hypot(wdx(vx-x),vy-y);
 for(let j=0;j<400&&c.owner!==f;j++)tick();
 ok(entro&&c.owner===f&&a.eng===3,'continuidad');
 state=JSON.parse(initial);return {seed:WSEED,manual,n,entro,dist,ms,antes:traza[0][2],despues:traza.at(-1)[2],visual};
};
