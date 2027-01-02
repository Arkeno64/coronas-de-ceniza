module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)},me=state.player;
 const ia=FIDS.find(x=>x!==me&&x!=='umbral'&&capOfF(x)&&state.factions[x]?.alive);
 state.speed=0;state.armies=[];
 const datos=[];
 for(const f of [me,ia]){
   const cap=capOfF(f),p=state.provs.filter(x=>x.owner==='neutral'&&!x.sea&&!isCity(x))
    .sort((a,b)=>Math.hypot(a.x-cap.x,a.y-cap.y)-Math.hypot(b.x-cap.x,b.y-cap.y))[0];
   capture(p,f);calcHops();
   const a=newArmy(f,p.id,{lan:3}),b=newArmy(f,p.id,{arq:2});
   const medir=()=>{
     a.mor=b.mor=.6;
     const gasto=upkeepOf(f),grano=state.factions[f].res.grano;
     stepMorale(1);
     ok(gasto===upkeepOf(f)&&grano===state.factions[f].res.grano,'cobro');
     ok(a.mor===b.mor,'misma base');
     return +(a.mor-.6).toFixed(4);
   };
   const cinco=medir();
   if(f===me){const lang=window.LANG;
     for(const [l,s] of [['es','Sin recuperación'],['en','No morale'],['pt','Sem recuperação']]){
       window.LANG=l;showArmyDetail(a.id);
       const txt=document.querySelector('#pdet').textContent;ok(txt.includes('5/6')&&txt.includes(s),'ficha '+l);
     }
     window.LANG=lang;}
   else ok(!suministro16(a),'privacidad');
   b.u.arq=3;const seis=medir();
   b.path=[cap.id];const salida=medir();b.path=[];
   const regreso=medir();p.siege={f:f===me?ia:me};const sitio=medir();p.siege=null;
   b.u.arq=2;state.time+=24;const plazo=medir();state.time-=24;
   datos.push({f,cinco,seis,salida,regreso,sitio,plazo});
   ok(cinco===0&&seis>0&&salida===0&&regreso===seis&&sitio===0&&plazo===seis,JSON.stringify(datos));
 }
 save();state=load();calcHops();
 const a=state.armies.find(x=>x.f===me);a.mor=.6;stepMorale(1);ok(a.mor===.6,'recarga');
 a.at=capOfF(me).id;stepMorale(1);ok(a.mor>.6,'repliegue');
 return datos;
}
