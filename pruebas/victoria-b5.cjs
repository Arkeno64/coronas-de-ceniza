module.exports=function victoria(){
 state.speed=0;state.btl={};const me=state.player,c=owned(me).find(o=>!isCity(o)),f=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
 rel(me,f).st='guerra';state.armies=[]; c.b.muro=0;
 const d=newArmy(me,c.id,{lan:1}),a=newArmy(f,c.id,{lan:20});
 a.at=null;a.from=GEO.adj[c.id].find(n=>n<NL&&!P(n).sea);a.to=c.id;a.prog=0;a.ord=[a.from];
 while(a.prog<1 && provAt(...armyPos(a))!==c.id)a.prog+=.01;
 const orden=()=>JSON.stringify([a.from,a.to,a.path,a.ord,a.lib]);
 const mov=()=>[a.prog,etaOf(a),...armyPos(a).slice(0,2)];
 const inicio=mov(),ruta=orden();
 for(let i=0;i<150 && state.armies.includes(d);i++){state.time+=STEP;stepCombat(STEP);}
 if(state.armies.includes(d)||!a.tac||a.frente!==c.id)throw Error('Sin victoria de intercepción');
 const T=a.tac,b=T.b.lan,x=T.o[0]+b[0],y=T.o[1]+b[1]*CY;
 const tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP);return mov()};
 const muro={...a}; c.b.muro=3; c.city=true;
 retomarTrasSalida(muro);if(muro.prog!==a.prog)throw Error('Adelantó muro');
 c.b.muro=0;c.city=false;
 const fin=tick(),sig=tick(),dist=m=>Math.hypot(wdx(m[2]-x),m[3]-y);
 const datos={seed:WSEED,inicio,fin,sig,antes:dist(inicio),despues:dist(fin),ruta:ruta===orden(),seco:pisable(c,fin[2],fin[3]),frente:a.frente};
 if(!datos.ruta||!datos.seco||a.frente!=null||fin[0]<=inicio[0]||sig[0]<=fin[0]||fin[1]>=inicio[1]||sig[1]>=fin[1]||datos.despues>=datos.antes)throw Error(JSON.stringify(datos));
 return datos;
};
