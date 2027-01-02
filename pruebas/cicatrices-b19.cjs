// B19=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu
module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const api=window.Niebla13.cicatrices,me=state.player;
 state.speed=0;state.opt.fog=true;state.opt.hidden=true;
 state.armies=[];state.btl={};updateFog(true);
 const p=state.provs.find(q=>!q.sea&&!isCity(q)&&q.owner==='neutral'&&!canSee(q.id)&&GEO.adj[q.id].some(j=>j<NL&&!isCity(P(j))));
 const destino=GEO.adj[p.id].find(j=>j<NL&&!isCity(P(j)));
 const f=Object.keys(state.factions).find(k=>![me,'neutral','umbral'].includes(k));
 rel(me,f).st='guerra';
 const a=newArmy(me,p.id,{lan:48}),b=newArmy(f,destino,{lan:18});
 for(const [u,v,t] of [[a,b,.18],[b,a,.82]]){
   u.from=u.at;u.to=u===a?destino:p.id;u.at=null;u.meet=v.id;u.prog=t;
 }
 const [x,y]=armyPos(a);updateFog(true);
 ok(terreno19(p,x,y)&&zona13(p.id)==='visible','sitio '+JSON.stringify([p.id,x,y,provAt(x,y),zona13(p.id)]));
 const inicio=state.time+STEP;
 for(let i=0;i<400&&state.armies.includes(b);i++){
   state.time+=STEP;stepCombat(STEP);
 }
 ok(!state.armies.includes(b),'combate sin terminar');
 state.time+=2;closeBattles();
 const lista=api(),e=lista[0];
 ok(lista.length===1&&e.x===x&&e.y===y&&e.inicio===inicio&&e.bajas>=BIG_BATTLE,'registro '+JSON.stringify([lista,state.battles?.map(t=>[t.dead,t.x,t.y,t.p,t.suelo19])]));
 ok(state.encuentros18?.length===1,'B18');
 save();state=load();updateFog(true);
 ok(JSON.stringify(lista)===JSON.stringify(api()),'recarga');
 const r=state.battles.find(k=>k.id===e.id);
 state.battles.push({...r},{...r,id:e.id+1,suelo19:undefined},{...r,id:e.id+2,x:null});
 ok(api().length===1,'duplicado o antiguo');
 state.armies=[];updateFog(true);
 ok(!api().length,'fuera de vista');
 // Registro sintético separado para probar el desfase entre daño y cierre.
 const rivales=[newArmy(f,p.id,{lan:4}),newArmy('neutral',p.id,{lan:8})];
 battleTick('oculto',P(p.id),f,'neutral',14,26,x,y,true,rivales);
 newArmy(me,p.id,{lan:1});updateFog(true);state.time+=2;closeBattles();
 ok(!state.battles.at(-1).suelo19,'observación tardía');
 ok(api().length===1,'reentrada');
 for(const k of state.battles)delete k.visto13;
 ok(!api().length,'sin autorización');
 return {seed:WSEED,e,memoria:state.encuentros18.length};
};
