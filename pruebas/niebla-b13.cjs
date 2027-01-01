module.exports=()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)},api=window.Niebla13,me=state.player;
 state.speed=0;state.opt.fog=true;state.opt.hidden=true;state.seen={};delete state.mapa13;
 updateFog(true);
 const p=state.provs.find(q=>q.owner!=='neutral'&&q.owner!==me&&!VIS[q.id]),id=p.id,f=p.owner;
 ok(zonaB8&&logActiva(me)&&api.activa(),'B8 B11 B13');
 const dato=()=>api.provincia(id);
 ok(dato().status==='unknown'&&!dato().name&&!known(id),'desconocida');
 state.seen[me][id]=1;updateFog(true);ok(dato().status==='explored'&&dato().hora===null&&!dato().name&&!known(id),'sin inventar datos antiguos');
 const pacto=rel(me,f),prev=pacto.st;pacto.st='alianza';updateFog();ok(dato().owner===f,'visión aliada');
 pacto.st=prev;updateFog();ok(dato().status==='explored','fin alianza');
 const espia=newArmy(me,id,{lan:1}), rival=newArmy(f,id,{lan:8});
 updateFog();ok(dato().owner===f&&api.ejercitos().some(a=>a.id===rival.id),'visible');
 state.armies=state.armies.filter(a=>a!==espia);updateFog();
 ok(dato().status==='explored','salida');
 const fija=JSON.stringify(dato());p.name='CAMBIO OCULTO';p.owner='neutral';p.b.muro=3;rival.u.lan=90;
 state.time++;updateFog();selArmy=-1;selProv=id;renderPanel();
 ok(!selEl.innerText.includes(p.name)&&!findList().L.some(e=>e.p.name===p.name),'fichas');
 ok(!api.ejercitos().some(a=>a.id===rival.id)&&mapa13()[id].owner===f,'mapa');
 addLog('evento oculto','',{[f]:'good'},id);const ev=state.log.at(-1);
 ok(logCls(ev)===null,'evento');
 const z=cam.z;for(const k of [.75,1.5,1]){cam.z=z*k;paintTint();renderMini();render();ok(JSON.stringify(dato())===fija,'zoom')}
 save();state=load();updateFog(true);ok(JSON.stringify(dato())===fija,'recarga');
 const base=state.player;state.player=f;updateFog(true);ok(dato().name==='CAMBIO OCULTO'&&state.mapa13[f]!==state.mapa13[me],'sin memoria prestada');
 state.player=base;updateFog(true);ok(JSON.stringify(dato())===fija,'memoria por jugador');
 const start=performance.now();for(let i=0;i<40;i++){memoriza13(VIS);mapa13()}
 const ms=(performance.now()-start)/40,bytes=new Blob([JSON.stringify(state.mapa13)]).size;
 newArmy(me,id,{lan:1});updateFog();ok(dato().name==='CAMBIO OCULTO'&&logCls(ev)===null,'reentrada');
 state.opt.fog=state.opt.hidden=false;updateFog(true);ok(!api.activa()&&mapa13()===state.provs&&api.zona(id)==='visible','sin niebla');
 return {n:NL,ms,bytes,observadas:Object.keys(state.mapa13[me]).length};
}
