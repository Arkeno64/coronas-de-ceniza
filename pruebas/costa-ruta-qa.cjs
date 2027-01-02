module.exports=()=>{
 const me=state.player, f=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
 const dry=(x,y)=>!wetAt(x,y), C=state.provs.filter(p=>p.coast&&!p.sea&&!isCity(p));
 let caso=null;
 outer: for(const p of C){ for(let X=-85;X<=85;X+=4)for(let Y=-55;Y<=55;Y+=4){for(const [dx,dy] of [[1,0],[0,1],[.707,.707],[.707,-.707]]){
  const ox=p.x+X,oy=p.y+Y, d=24, a=[ox-d*dx,oy-d*dy*TACY], b=[ox+d*dx,oy+d*dy*TACY];
  if(dry(...a)&&dry(...b)&&!dry(ox,oy)&&provAt(...a)===p.id&&provAt(...b)===p.id){caso={p:p.id,name:p.name,o:[ox,oy],a:[-d*dx,-d*dy],b:[d*dx,d*dy]};break outer;}
 }}}
 if(!caso)return {noCaso:true,coasts:C.length};
 const p=P(caso.p);rel(me,f).st='guerra';state.speed=0;state.armies=[];state.btl={};
 const a=newArmy(me,p.id,{lan:4}),b=newArmy(f,p.id,{lan:4});
 tacPon(a,caso.o,1,0);tacPon(b,caso.o,-1,0);a.tac.b.lan.splice(0,2,...caso.a);b.tac.b.lan.splice(0,2,...caso.b);
 b.tac.m.lan='agu';a.tac.au=1; b.tac.au=1;
 const empezar=a.tac.b.lan.slice(0,2), traza=[];
 for(let i=0;i<40;i++){state.time+=STEP;tacStep(p,[a],[b],me,STEP);const u=a.tac.b.lan;traza.push([i,u[0],u[1],wetAt(caso.o[0]+u[0],caso.o[1]+u[1]*TACY)]);if(traza.at(-1)[3])break;}
 const destino=GEO.adj[p.id].find(id=>id<NL&&passable(me,P(id))&&findPath(me,p.id,id,a.u,false,false,a)?.length); const ruta=destino!=null?findPath(me,p.id,destino,a.u,false,false,a):null; a.frente=p.id; const acepta=destino!=null?orderMove(a,destino,null):null; return {caso,empezar,fin:traza.at(-1),entradaAgua:traza.some(v=>v[3]),pasos:traza.length,rutaEnCombate:{destino:destino==null?null:P(destino).name,ruta,acepta,frente:a.frente,explicacion:destino==null?null:noPathWhy(a,destino)}};
};
