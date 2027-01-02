module.exports=modo=>{
 const ok=(v,m)=>{if(!v)throw Error(m)},on=modo!=='B11';
 const flags=[conjunto15,zonaB8,piloto13,piloto14,visible16(),memoria18(),mando15(),!!window.Niebla13?.cronica];
 ok(flags.every(x=>x===on)&&pilotoLog&&window.M57,'flags '+flags);
 for(const q of ['','?prueba=B15','?prueba=B11','?v=M52','?zona=B8','?asedio=B14','?logistica=B10','?logistica=B16','?niebla=B13','?mapa=M53']){
   ok(!conjuntoPre24(false,q),'producción');
   ok(conjuntoPre24(true,q)===['','?prueba=B15','?v=M52'].includes(q),q);
 }
 state.speed=0;stepSim();
 const id=state.player,t=state.time,seed=WSEED;
 state.opt.fog=true;state.opt.hidden=true;updateFog(true);
 ok(activo13()===on,'niebla');
 if(on)ok(window.Niebla13.provincia(capOfF(id).id).status==='visible','capital');
 save();state=load();updateFog(true);
 ok(state.player===id&&state.time===t&&WSEED===seed&&activo13()===on,'recarga');
 const camp=state.camp,net=NET;
 const comprobar=()=>ok(!memoria18()&&!mando15()&&!activo13()&&!ciudad14(capOfF(id))&&!logActiva(id),'guardas');
 try{state.camp={};comprobar();state.camp=camp;NET={};comprobar()}finally{state.camp=camp;NET=net}
 return {modo,flags,seed,id,t};
}
