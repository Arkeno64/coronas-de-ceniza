module.exports=()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)},me=state.player,base=JSON.stringify(state);
 const [f,r]=FIDS.filter(x=>x!==me&&x!=='umbral'&&state.factions[x]?.alive);
 state.armies=[];state.speed=0;
 const p=capOfF(f),from=GEO.adj[p.id].find(i=>i<NL&&!P(i).sea);
 p.b.muro=2;p.b.almacen=1;p.breach=false;p.wallDmg=0;
 const lim=garLim(p);
 function situar(k,n){
  rel(k,f).st='guerra';
  const a=newArmy(k,from,{lan:n});
  Object.assign(a,{from,to:p.id,at:null,atWall:p.id,prog:WALL_STOP});
  return a;
 }
 const a=situar(me,lim-1),orden=m=>runCmd(me,{k:'smode',a:a.id,m});
 ok(!orden('cercar')&&!orden('asaltar'),'insuficiente');
 a.u.lan=lim;
 ok(orden('cercar')&&!orden('asaltar'),'sin máquina');
 const comida=foodOf(p);stepWalls(STEP);
 ok(p.hg?.f===me&&foodOf(p)<comida&&!p.wallDmg,'desgaste');
 const b=situar(r,lim+1);stepWalls(STEP);
 ok(p.hg?.f===r&&!orden('cercar')&&sgCmds(a).includes('data-act="sgce" disabled'),'disputa');
 aiSiege(r);ok(b.mode==='cercar','IA bloqueo');
 a.eng=1;
 ok(orden('asaltar'),'máquina');stepWalls(STEP);
 ok(p.wallDmg>0&&!p.breach&&p.hg.f===r,'daño sin brecha');
 b.eng=1;a.u.lan=lim+3;aiSiege(r);
 ok(b.mode==='asaltar','IA cambia ante disputa');
 ok(orden('cercar'),'recuperar');
 p.b.supermuro=1;
 ok(!orden('cercar')&&orden('asaltar'),'refuerzo');
 p.breach=true;
 ok(!orden('asaltar')&&!orden('cercar'),'orden obsoleta');
 p.breach=false;save();state=load();
 const u=state.armies.find(x=>x.id===a.id);
 ok(u.mode==='asaltar'&&opciones23(P(p.id),u).asalto,'recarga');
 state=JSON.parse(base);updateFog(true);calcHops();
 return {lim,disputa:true};
}
