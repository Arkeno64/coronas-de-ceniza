module.exports=()=>{
 const me=state.player,p=state.provs.find(p=>p.name.includes('Sarost'));
 if(!p)throw Error(JSON.stringify([WSEED,capOfF(me).name,P(markAt()).name]));
 const a=state.armies.find(a=>a.f===me&&landN(a.u)>=12);
 const original=JSON.stringify(state);
 const inicio=capOfF(me).name;
 if(!orderMove(a,p.id))throw Error('orden');
 // B8 puede consolidar el control antes de alcanzar el campamento.
 for(let i=0;i<350&&(p.owner!==me||a.at!==p.id);i++){if(a.tac)a.tac.au=1;stepSim()}
 if(a.at==null)throw Error(JSON.stringify({t:state.time,alive:state.armies.includes(a),own:p.owner,prog:a.prog,fr:a.frente,pos:armyPos(a),xy:a.tac?.o,b:a.tac?.b,gate:pasoMuro(capOfF(me).id,p.id),en:state.armies.filter(x=>x.at===p.id).map(x=>x.tac?.b)}));
 const [l,t,r,b]=provBox(p.id),rx=(r-l)*.3/RS,ry=(b-t)*.3/RS;
 const c=campo0(p),v=puestoDe(a);
 if(!pisable(p,...v)||p.owner!==me||a.at!==p.id)throw Error("Sin toma");
 const res={inicio,seed:WSEED,p:p.name,id:p.id,at:a.at,to:a.to,esp:a.esp,c,v,rx,ry,ok:pisable(p,...v),m:mtnAt(...v),centro:controlaCentro(a,p),gar:garOf(p),captura:p.owner===me,time:state.time};
 save();state=load();
 if(P(p.id).owner!==me||!pisable(P(p.id),...puestoDe(state.armies.find(x=>x.id===a.id))))throw Error("recarga");
 state=JSON.parse(original);
 const q=P(p.id),ia=Object.keys(state.factions).find(f=>f!==me&&f!=='neutral'&&f!=='umbral');
 state.armies=[];q.gar=0;
 const g=newArmy(ia,q.id,{lan:9});
 if(!controlaCentro(g,q))throw Error("ancla anterior");
 for(let i=0;i<100&&q.owner!==ia;i++){state.time+=STEP;stepCombat(STEP)}
 if(q.owner!==ia)throw Error("IA");
 for(const tipo of ['costa','llanura']){
   const prov=state.provs.find(p=>!p.sea&&!isCity(p)&&!p.b.muro&&(tipo==='costa'?p.coast:p.terrain===tipo)&&pisable(p,...(nodo154(p)||campo0(p))));
   g.at=prov.id;if(!controlaCentro(g,prov))throw Error(tipo);
   res[tipo]=prov.name;
 }
 return res;
}
