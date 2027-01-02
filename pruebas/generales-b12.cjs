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
 const b=splitArmy(a,.5);ok(b,'división');genRise(b);
 const otro=identidad12(b);
 ok(otro.id!==g.id,'identidades');a.gw=2;mixXp(b,a);
 ok(identidad12(b)===g&&state.generales12[otro.id]===otro,'mando');
 state.armies=state.armies.filter(x=>x!==a);
 const d=newArmy('durnhal',b.at,{lan:2,arq:2});genRise(d);
 ok(identidad12(d).pueblo==='durn','durnkin');
 delete state.generales12[d.mando12];delete d.mando12;
 const antiguo=identidad12(d);ok(antiguo.puesto===null,'sin puesto inventado');
 save();state=load();
 for(const [id,r] of [[b.id,g],[d.id,antiguo]])ok(JSON.stringify(identidad12(state.armies.find(x=>x.id===id)))===JSON.stringify(r),'recarga');
 return {pueblo:g.pueblo,puesto:g.puesto,idiomas:textos.length};
}
