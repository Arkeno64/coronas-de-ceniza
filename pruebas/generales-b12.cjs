module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)},me=state.player;
 state.speed=0;
 const a=state.armies.find(x=>x.f===me&&x.at!=null&&x.u.lan>=2&&x.u.arq>=2);
 genRise(a);const g=identidad12(a);
 ok(g.puesto===P(a.at).name,'puesto');
 showArmyDetail(a.id);ok(document.querySelector('#pdet').innerText.includes(g.nombre),'ficha');
 const lang=window.LANG;
 const textos=['es','en','pt'].map(k=>{window.LANG=k;return ficha12(a)});
 window.LANG=lang;
 ok(new Set(textos).size===3&&textos.every(t=>t.includes(g.nombre)&&t.includes(g.puesto)),'idiomas');
 const retrato=a.av;
 const b=splitArmy(a,.5);ok(b,'división');genRise(b);
 const otro=identidad12(b);
 ok(a.av===retrato&&b.av!==a.av,'retratos tras división');
 ok(otro.id!==g.id,'identidades');a.gw=2;mixXp(b,a);
 ok(b.av===retrato&&identidad12(b)===g&&state.generales12[otro.id]===otro,'mando');
 state.armies=state.armies.filter(x=>x!==a);
 const d=newArmy('durnhal',b.at,{lan:2,arq:2});genRise(d);
 ok(identidad12(d).pueblo==='durn','durnkin');
 delete state.generales12[d.mando12];delete d.mando12;
 const antiguo=identidad12(d);ok(antiguo.puesto===null,'sin puesto inventado');
 save();state=load();
 for(const [id,r] of [[b.id,g],[d.id,antiguo]])ok(JSON.stringify(identidad12(state.armies.find(x=>x.id===id)))===JSON.stringify(r),'recarga');
 ok(state.armies.find(x=>x.id===b.id).av===retrato,'retrato guardado');
 const base=JSON.stringify(state);
 for(const [sufijo,w,preferido,total] of [['el Joven',false,4,5],['el Viejo',false,0,5],['la Joven',true,8,4],['la Vieja',true,7,4]]){
   state=JSON.parse(base);state.armies=[];
   const u=newArmy(me,b.at,{lan:6,arq:4});
   const nombrar=(x,i)=>{x.gen='QA'+i+' '+_t(sufijo);if(w)(state.fem??={})[x.gen]=1;genRise(x)};
   nombrar(u,0);ok(u.av===preferido,'preferencia');
   const v=splitArmy(u,.5);nombrar(v,1);
   ok(v.mando12!==u.mando12&&u.av===preferido&&v.av!==preferido,'división '+sufijo);
   for(let i=2;i<total;i++)nombrar(newArmy(me,b.at,{lan:1,arq:1}),i);
   const usados=new Set(state.armies.map(x=>x.av));
   ok(usados.size===total&&[...usados].every(i=>w?i>=5&&i<=8:i>=0&&i<=4),'compatibilidad');
   const extra=newArmy(me,b.at,{lan:1,arq:1});nombrar(extra,total);
   ok(extra.av===preferido,'agotado');
   save();state=load();
   ok(state.armies.filter(x=>x.av===preferido).length===2,'duplicados preservados');
 }
 state=JSON.parse(base);
 return {casos:4,pueblo:g.pueblo,puesto:g.puesto,idiomas:textos.length};
}
