// B16=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu
module.exports=async p=>{
 const datos=await p.evaluate(()=>{
   const ok=(v,m)=>{if(!v)throw Error(m)};
   state.speed=0;
   const me=state.player,cap=capOfF(me),otro=state.armies.find(a=>a.f!==me);
   ok(otro&&!suministro16(otro),'privacidad');
   state.armies=[];calcHops();
   const a=newArmy(me,cap.id,{lan:40}),z=suministro16(a);
   ok(z.cap===24&&z.extra===32&&upkeepOf(me)===28,'coste');
   a.u.lan=400;ok(suministro16(a).neto<0,'déficit');a.u.lan=40;
   const lang=window.LANG;
   for(const [l,label] of [['es','Recargo'],['en','Shared surcharge'],['pt','Adicional']]){
     window.LANG=l;showArmyDetail0(a.id);ok(document.querySelector('#pdet').textContent.includes(label),l);
   }
   window.LANG=lang;
   const q=state.provs.find(p=>!p.sea&&p.owner==='neutral'&&!isCity(p));
   capture(q,me);calcHops();
   ok(!deposito16(q).activo,'recién tomada');
   const b=newArmy(me,q.id,{lan:5});ok(!deposito16(q).activo,'cinco');
   b.u.lan=6;ok(deposito16(q).activo,'seis');
   b.u.lan=5;save();state=load();calcHops();
   const d=deposito16(P(q.id));ok(d.tropas===5&&!d.activo&&d.horas===24,'recarga');
   state.time+=24;ok(deposito16(P(q.id)).activo,'tiempo');state.time-=24;calcHops();
   showArmyDetail0(a.id);return {z,d};
 });
 await p.screenshot({path:'/tmp/ejercito16.jpg'});
 await p.evaluate(id=>showProvDetail(id),datos.d.id);
 await p.screenshot({path:'/tmp/provincia16.jpg'});
 return datos;
};
