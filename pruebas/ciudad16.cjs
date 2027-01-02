module.exports=async()=>{
 state.speed=0;
 const p=capOfF(state.player),f=Object.keys(state.factions).find(f=>![state.player,'neutral','umbral'].includes(f));
 p.b.muro=3;p.pop=20;p.breach=true;p.wallDmg=wallMax(p);
 const imgs=[],foto=async()=>{
   cityBudget=5;
   const r=citySprite(p,{px:6,cap:1,hi:()=>null});
   imgs.push(citySprite(p).toDataURL());
   const escena=await CIUDAD.escena(p,()=>true,()=>null);
   return {K:escena.K,huellas:escena.qa16,id:p.id,origin:artOwner(p),pop:p.pop,clave:CIUDAD.clave(p),muro:r.outline,puertas:r.gatePts,objetos:r.items.map(i=>[i.y,i.m?.x,i.m?.y]),damage:p.wallDmg};
 };
 const a=await foto();state.player=f;capture(p,f);conqDo(p,f,'cap');const b=await foto();
 return {escala:[a.K,b.K],edificios:[a.huellas?.length,b.huellas?.length],imgs,seed:WSEED,cambio:Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])),objetos:a.objetos.length,claves:[a.clave,b.clave],pop:[a.pop,b.pop]};
};
