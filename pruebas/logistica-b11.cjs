// B11=1 B8=1 DETALLE=1072362209 CHROME=1 node pruebas/jugar.cjs compu
module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)}, eq=(x,y)=>Math.abs(x-y)<1e-6;
 const me=state.player,ia=Object.keys(state.factions).find(f=>f!==me&&f!=='neutral'&&f!=='umbral'&&owned(f).length);
 const original=JSON.stringify(state), comparar=[];
 for(const f of [me,ia,'umbral']){
   state.armies=[];const cap=capOfF(f)||owned(f)[0]||owned(me)[0];
   state.factions[f].tech={};calcHops();
   // Igualar la distancia incluso si Umbral sigue dormido y no tiene capital.
   if(f==='umbral')OWN_HOPS[f]=new Int16Array(NL+SEAZ.length);
   const a=newArmy(f,cap.id,{lan:20}),b=newArmy(f,cap.id,{lan:20});
   const inicial=upkeepOf(f);
   const otro=GEO.adj[cap.id].find(i=>i<NL);
   b.at=otro;ok(upkeepOf(f)<inicial,'separar destinos');b.at=cap.id;
   if(f===me)ok(runCmd(me,{k:'merge',ids:[a.id,b.id]}),'unir');else mergeIdle();
   ok(state.armies.length===1&&eq(inicial,upkeepOf(f))&&count(a.u)===40,'fusión '+f);
   if(f===me)ok(avisoLog(a).includes('40/24'),'aviso');
   const grande=upkeepOf(f);
   a.u={...zero(),lan:20,arq:20};
   ok(eq(grande,upkeepOf(f)),'mezcla');
   a.gl=1;a.gc=100;
   const lider=upkeepOf(f);state.factions[f].tech.mando=true;
   const mando=upkeepOf(f);ok(mando<lider&&lider<grande,'mando '+f);
   comparar.push({f,grande,lider,mando});
 }
 ok(eq(comparar[0].grande,comparar[1].grande),'IA');
 state=JSON.parse(original);state.armies=[];calcHops();
 const cap=capOfF(me),a=newArmy(me,cap.id,{lan:24});
 ok(eq(upkeepOf(me),12),'base');
 const camino=cap.roadAt;
 a.u.lan=40;cap.roadAt=state.time+48;ok(eq(upkeepOf(me),30),'camino pendiente');
 cap.roadAt=camino;a.u.lan=24;
 const flota=newArmy(me,cap.id,{tra:4});
 ok(capOf(flota.u)===24&&eq(upkeepOf(me),15),'transporte');
 ok(runCmd(me,{k:'merge',ids:[a.id,flota.id]})&&eq(upkeepOf(me),15),'embarque');
 a.at=SEAZ[0].id;const naval=upkeepOf(me);ok(naval>15,'distancia naval');
 save();state=load();calcHops();ok(eq(naval,upkeepOf(me))&&troopsOf(me)===28,'guardar');
 state=JSON.parse(original);state.armies=[];calcHops();
 const origen=P(cap.id),recluta=newArmy(me,origen.id,{lan:24});
 ok(queueUnit(me,origen,'lan',1),'reclutar');
 origen.queue[0].left=0;stepEconomy(.1);
 ok(eq(troopsOf(me),25)&&upkeepOf(me)>12.5,'recluta en zona');
 recluta.u.lan=120;const n=troopsOf(me);upkeepOf(me);
 ok(n===troopsOf(me)&&!queueUnit(me,origen,'lan',1),'legado');
 state=JSON.parse(original);state.armies=[];calcHops();
 const cadena=(id,r=[])=>{
   if(r.length===3)return r;
   for(const j of GEO.adj[id])if(!r.includes(j)&&j<NL&&P(j).owner==='neutral'&&!isCity(P(j))&&!P(j).b.muro){
     const cola=cadena(j,r.concat(j));if(cola)return cola;
   }
 };
 const inicio=owned(me).find(q=>cadena(q.id)), ruta=cadena(inicio.id);
 const fuerza=newArmy(me,inicio.id,{lan:20,arq:20}), tomas=[];
 state.factions[me].res.grano=900;
 for(const id of ruta){
   const p=P(id);ok(orderMove(fuerza,id),'orden '+p.name);
   let extra=0,gasto=0;
   for(let i=0;i<900&&p.owner!==me;i++){
     stepSim();gasto+=(upkeepOf(me)-20)*STEP/6;extra=Math.max(extra,upkeepOf(me)-20);
   }
   ok(p.owner===me,'conquista '+p.name);
   tomas.push([p.name,Math.round(state.time*10)/10,extra,upkeepOf(me),+gasto.toFixed(2)]);
 }
 const id=ruta[2],hasta=P(id).log11.hasta;
 save();state=load();ok(P(id).log11.hasta===hasta,'persistencia');
 state.armies=[];
 const distancia=f=>{calcHops();return (redLog11.get(f)||OWN_HOPS[f])[id]};
 const sin=distancia(me);ok(sin>0,'abandono');
 const g=newArmy(me,id,{lan:6});ok(distancia(me)===0,'guarnición');
 // Al trasladar los seis soldados se activa la base vecina, a un salto.
 g.at=ruta[1];ok(distancia(me)===1&&!abastece11(P(id))&&abastece11(P(g.at)),'salida');
 state.armies=[];ok(distancia(me)===sin,'retirar ambas guarniciones');
 state.time=hasta;ok(distancia(me)===0,'24h');
 capture(P(id),ia);ok(distancia(ia)>0,'IA conquista');
 const guardia=newArmy(ia,id,{lan:6});ok(distancia(ia)===0,'IA guarnición');
 guardia.at=ruta[0];state.time++;capture(P(id),me);
 ok(distancia(me)>0&&P(id).log11.hasta===state.time+24,'reconquista');
 return {comparar,naval,tomas,sin};
};
