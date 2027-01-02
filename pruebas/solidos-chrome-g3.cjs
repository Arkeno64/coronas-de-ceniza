module.exports=async()=>{
 const ok=(v,m)=>{if(!v)throw Error('G3 Chrome: '+m)},me=state.player,f=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
 state.speed=0;state.tut=null;state.armies=[];state.btl={};rel(me,f).st='guerra';
 const c=capOfF(me),from=GEO.adj[c.id].find(i=>i<NL&&!P(i).sea);
 ok(solidos3On&&ciudad14(c),'flags de la capital');
 c.b.muro=3;c.breach=false;c.wallDmg=0;c.gar=0;
 const d=newArmy(me,c.id,{lan:15,arq:10}),a=newArmy(f,from,{lan:34});
 Object.assign(a,{from,to:c.id,at:null,eng:3,prog:WALL_STOP,mode:'asaltar'});
 stepMove(STEP);stepWalls(STEP);ok(a.atWall===c.id&&!c.breach,'muralla intacta');
 c.wallDmg=wallMax(c)-.01;stepWalls(STEP);ok(c.breach,'brecha real');
 const t0=performance.now();let plan;
 for(let i=0;i<80;i++){
   plan=solidos3Plan(c);
   if(plan&&!plan.provisional&&plan.edificios.length>0)break;
   await new Promise(r=>setTimeout(r,250));
 }
 ok(plan&&!plan.provisional&&plan.edificios.length>0,'plano completo real');
 const ms=performance.now()-t0;
 const tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP)};
 for(let j=0;j<80&&!tacOf(d);j++)tick();
 ok(tacOf(d)?.ciudad14===c.id&&tacOf(a),'encuentro');
 tacManda(d,0); d.tac.prepara=true;
 const T=d.tac,b=T.b.lan,sol=solidos3Cruce(c,T.o,tacMuros(c,T.o)),S=sol.solidos3;
 ok(S && !S.plan.provisional,'colisiones del plano completo usadas');
 const dentro=sol.dentro,antes=b.slice(0,2),h=S.plan.centro;
 const center=h.L.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]);
 const ox=wdx(T.o[0]-S.plan.sitio[0]),oy=(T.o[1]-S.plan.sitio[1])/CY;
 center[0]-=ox;center[1]-=oy;
 ok(S.macizo(center),'centro real macizo');
 ok(!S.macizo(antes),'despliegue fuera de edificios');
 ok(!tacOrden(d,'lan',50,0),'no puede salir por muro intacto');
 const ret=tacOrden(d,'lan',...center);
 if(ret){
   const q=T.q.lan?.[0];ok(Array.isArray(q)&&!S.macizo(q),'destino sobre palacio corregido');
 }
 let meta=null;
 const R=radio154(d,T);
 for(let y=-Math.floor(R);y<=R&&!meta;y+=2)for(let x=-Math.floor(R);x<=R;x+=2){
  const q=[x,y];
  if(Math.hypot(x,y)>R || !dentro(q)||S.macizo(q)||wetAt(T.o[0]+x,T.o[1]+y*TACY)||S.choque(antes,q)>=1||tacMuros(c,T.o)(antes,q,d.f)<1)continue;
  if(tacOrden(d,'lan',x,y)&&Array.isArray(T.q.lan?.[0])){meta=T.q.lan[0].slice();break;}
 }
 ok(meta,'calle al otro lado de edificio, orden válida');
 let prev=b.slice(0,2),min=Math.hypot(prev[0]-meta[0],prev[1]-meta[1]),k=0;
 for(;k<230&&min>1.5;k++){
  tick();
  const now=b.slice(0,2);
  ok(!S.macizo(now),'tropa dentro de edificio en tick '+k);
  ok(S.choque(prev,now)>=.999,'tramo cruza edificio en tick '+k+' '+JSON.stringify({prev,now,choque:S.choque(prev,now),meta,plan:plan.edificios.length}));
  ok(!wetAt(T.o[0]+now[0],T.o[1]+now[1]*TACY)&&dentro(now),'agua o salida indebida');
  min=Math.min(min,Math.hypot(now[0]-meta[0],now[1]-meta[1]));prev=now;
 }
 ok(min<=1.5,'no alcanzó la calle: '+JSON.stringify({min,meta,antes,fin:prev}));
 return {ciudad:c.name,edificios:plan.edificios.length,planMs:ms,ticks:k,distFinal:min,centroCorregido:ret,meta};
};
