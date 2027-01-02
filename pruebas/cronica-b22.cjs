module.exports=()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)},leer=window.Niebla13.cronica,f=state.player;
 const inicio=leer();
 ok(inicio.filter(e=>e.tipo==='batalla').length===1,'B18');
 ok(inicio.some(e=>e.tipo==='conquista'),'conquista '+JSON.stringify(inicio));
 const [a,b]=FIDS.filter(x=>x!==f&&state.factions[x]?.alive&&rel(f,x).st!=='alianza');
 makeAlliance(a,b);ok(leer().length===inicio.length,'alianza ajena');
 makeAlliance(f,a);ok(leer().at(-1).aliado===a,'alianza propia');
 state.opt.fog=true;state.opt.hidden=true;updateFog(true);
 const oculto=state.provs.find(p=>zona13(p.id)==='unknown');
 ok(oculto,'niebla');
 const bat=state.encuentros18[0],prev=bat.p;
 bat.p=oculto.id;state.encuentros18.push({...bat},{...bat,id:9999,f:b});
 ok(leer().filter(e=>e.tipo==='batalla').length===1&&leer().find(e=>e.tipo==='batalla').p===null,'filtro');
 state.encuentros18=[bat];bat.p=prev;
 const base=JSON.stringify(leer());save();state=load();updateFog(true);
 ok(base===JSON.stringify(leer()),'recarga');
 state.time=ESC_DAY*24;
 for(let i=0;i<30&&!state.over;i++)stepSim();
 const fin=leer().at(-1);
 ok(state.over&&fin.tipo==='final'&&fin.gano===state.over.win,'final '+JSON.stringify(fin));
 const muestra=leer().map(e=>e.tipo);
 for(let i=0;i<100;i++)hito22('conquista',{p:0});
 ok(state.hitos22.length===80&&leer().length===80&&new Set(leer().map(e=>e.id)).size===80,'límite');
 delete state.hitos22;delete state.seq22;
 ok(leer().length===1,'anterior');
 return {muestra,fin};
}
