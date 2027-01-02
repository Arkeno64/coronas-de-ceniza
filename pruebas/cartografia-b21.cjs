module.exports=()=>{
 const leer=window.Niebla13.cartografia,me=state.player;
 const ok=(v,m)=>{if(!v)throw Error(m)};
 state.speed=0;state.opt.fog=true;state.opt.hidden=true;state.seen={};delete state.mapa13;
 updateFog(true);
 const p=state.provs.find(q=>!VIS[q.id]&&q.owner!==me),id=p.id;
 p.trait='santuario';
 ok(!leer(id),'oculto');
 state.seen[me][id]=1;updateFog(true);ok(!leer(id),'antiguo');
 const a=newArmy(me,id,{lan:1});updateFog(true);
 ok(leer(id)?.tipo==='santuario','observado');
 state.armies=state.armies.filter(x=>x!==a);updateFog(true);
 const m=leer(id);ok(m?.estado==='explored','memoria');
 p.trait='paso';p.owner='neutral';state.time++;updateFog(true);
 save();state=load();updateFog(true);
 ok(JSON.stringify(m)===JSON.stringify(leer(id)),'memoria al recargar');
 newArmy(me,id,{lan:1});updateFog(true);ok(leer(id)?.tipo==='paso','reentrada');
 state.opt.fog=state.opt.hidden=false;updateFog(true);
 P(id).trait='puerto';ok(leer(id)?.tipo==='puerto','sin niebla');
 P(id).trait='fertil';ok(!leer(id)&&!leer(-1),'sin fuente');
 return m;
}
