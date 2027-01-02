// B18=1 B15=1 RAPIDA=1 CHROME=1 node pruebas/jugar.cjs compu
module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)};
 Math.random=mulberry32(1818);
 const f=state.player,c=capOfF(f),p=state.provs.find(p=>p.name.includes('Sarost'));
 const a=state.armies.find(a=>a.f===f&&landN(a.u)>=12);
 ok(memoria18()&&a.origen18===c.id,'origen '+JSON.stringify([a.origen18,c.id,state.opt.mode]));
 const id=a.id;
 ok(orderMove(a,p.id),'orden');
 let recargada=false;
 for(let i=0;i<350&&P(p.id).owner!==f;i++){
   const u=state.armies.find(x=>x.id===id);
   if(u?.tac)u.tac.au=1;
   stepSim();
   if(!recargada&&Object.values(state.btl||{}).some(b=>b.f[f]?.ar[id])){
     save();state=load();recargada=true;
   }
 }
 for(let i=0;i<20&&!state.encuentros18?.length;i++)stepSim();
 const eventos=state.encuentros18||[];
 ok(recargada&&eventos.length===1&&eventos[0].ids.includes(id)&&eventos[0].gano,'batalla '+JSON.stringify([eventos,recargada,state.time,state.seq18,P(p.id).owner,Object.keys(state.btl)]));
 for(let i=0;i<100&&state.armies.find(x=>x.id===id)?.at!==p.id;i++)stepSim();
 const original=state.armies.find(x=>x.id===id),h=splitArmy(original,.5);
 ok(h,'dividir');h.gen=original.gen;
 const tiene=u=>ficha18(u).includes('<li');
 ok(tiene(original)&&!tiene(h),'herencia');
 save();state=load();const base=JSON.stringify(state);
 for(const ids of [[id,h.id],[h.id,id]]){
   state=JSON.parse(base);ok(runCmd(f,{k:'merge',ids}),'unión');
   const x=state.armies.find(u=>u.id===ids[0]);
   ok(x&&tiene(x)===(x.id===id)&&state.encuentros18.length===1,'duplicado');
 }
 state=JSON.parse(base);
 const u=state.armies.find(x=>x.id===id);
 state.opt.fog=true;state.opt.hidden=true;VIS=null;
 ok(!ficha18(u).includes(p.name),'niebla');
 delete state.encuentros18;delete u.origen18;
 ok(!tiene(u),'legado');
 state=JSON.parse(base);
 const registro={id18:2,t0:state.time,p:p.id,dead:6,f:{[f]:{ar:{[id]:1,[h.id]:1,'-1':1}}}};
 registrar18(registro,'neutral',[f],false);
 registrar18(registro,'neutral',[f],false);
 ok(state.encuentros18.length===2&&state.encuentros18[1].ids.length===2&&!state.encuentros18[1].gano,'resultado conjunto');
 for(let i=3;i<=90;i++)registrar18({...registro,id18:i},f,['neutral'],false);
 ok(state.encuentros18.length===80&&state.encuentros18[0].id===11,'límite');
 state=JSON.parse(base);showArmyDetail0(id);
 ok(document.querySelector('#pdet .sg-b li'),'ficha');
 return {semilla:WSEED,origen:c.name,batalla:p.name,registro:eventos[0],recargada};
};
