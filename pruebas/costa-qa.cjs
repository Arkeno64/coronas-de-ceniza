module.exports=()=>{
 state.speed=0;state.opt.fog=true;state.opt.hidden=true;updateFog(true);
 const a=state.armies.find(a=>a.f===state.player&&landN(a.u)>=1), me=state.player;
 const [ax,ay]=armyPos(a);
 const all=state.provs.filter(q=>!q.sea&&zona13(q.id)==='unknown').sort((p,q)=>Math.hypot(wdx(p.x-ax),p.y-ay)-Math.hypot(wdx(q.x-ax),q.y-ay));
 const q=all[0]; if(!q)return {noCaso:true,opt:state.opt};
 selArmy=a.id;selProv=-1;centerOn(q.x,q.y);previewDest=-2;renderPanel();
 const x=camRel(q.x)*cam.z,y=(q.y-cam.y)*cam.z;hover(x,y);
 return {version:conjunto15,activa:activo13(),estado:zona13(q.id),provincia:q.name,tip:tip.textContent,oculto:tip.hidden,revelaNombre:tip.textContent.includes(q.name),revelaDefensa:/defensa|defense/i.test(tip.textContent)};
};
