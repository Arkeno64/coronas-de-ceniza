// Fixture local, reconstruye únicamente terreno procedural y asedio, no usa el guardado personal.
module.exports=()=>{
 const ok=(x,m)=>{if(!x)throw Error('B37 '+m)}, p=state.provs.find(q=>q.name==='Cabo Tororn');
 ok(p&&p.coast&&WSEED===3219773410&&NL===619,'Cabo Tororn no reproducido '+JSON.stringify({seed:WSEED,n:NL,candidatos:state.provs.filter(q=>q.name.includes('Tororn')).map(q=>q.name)}));
 const me=state.player,f='umbral';
 state.speed=0;state.tut=null;state.opt.pace='eterna';state.armies=[];state.btl={};
 p.owner=f;p.city=true;p.b.muro=3;p.b.supermuro=0;p.breach=true;p.wallDmg=wallMax(p);p.gar=0;
 rel(me,f).st='guerra';
 const from=GEO.adj[p.id].find(i=>i<NL&&!P(i).sea&&legPos(i,p.id,.85));
 ok(from!=null,'sin entrada por tierra');P(from).owner=me;
 const a=newArmy(me,from,{lan:20,arq:15}),d=newArmy(f,p.id,{lan:10,arq:5,cab:5});
 a.from=from;a.to=p.id;a.at=null;a.eng=3;a.prog=.85;a.mode='asaltar';a.asl=[p.id,0];genRise(a);
 const tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP)};
 for(let i=0;i<80&&!tacOf(a);i++)tick();
 ok(tacOf(a)&&tacOf(d),'no empezó batalla '+JSON.stringify({a:{at:a.at,frente:a.frente,prog:a.prog},d:d.at}));
 const puntos=q=>Object.entries(q.tac?.b||{}).map(([k,b])=>({k,x:wmod(q.tac.o[0]+b[0]),y:q.tac.o[1]+b[1]*CY}));
 const primero=centroVivo(a.tac,a),antesPos=armyPos(a),datosAntes={at:a.at,frente:a.frente,from:a.from,to:a.to,prog:a.prog};
 const registro=JSON.stringify(state);
 const retiradaInicial=retreat(a),despuesPos=retiradaInicial?armyPos(a):null;
 const saltoInicial=retiradaInicial?Math.hypot(wdx(despuesPos[0]-primero[0]),despuesPos[1]-primero[1]):null;
 ok(retiradaInicial&&saltoInicial<.01,'retirada salta o se bloquea '+JSON.stringify({saltoInicial,retiradaInicial,primero,antesPos,despuesPos,datosAntes}));
 ok(a.salida29?.length>=2,'ruta de salida no conservada');
 const ruta=a.salida29.map(v=>v.slice(0,2));let max=0,pasos=0;
 while(a.salida29&&pasos++<180){const u=armyPos(a),v=velocidadTramo(a,P(a.from),P(a.to),a.campo);state.time+=STEP;stepMove(STEP);const w=armyPos(a),d=Math.hypot(wdx(w[0]-u[0]),w[1]-u[1]);max=Math.max(max,d);ok(!wetAt(w[0],w[1])&&d<=v*STEP+.15,'retiro húmedo o salto '+JSON.stringify({u,w,v,d}));}
 ok(!a.salida29,'no terminó la salida');

 state=JSON.parse(registro);const a2=state.armies.find(x=>x.id===a.id),d2=state.armies.find(x=>x.id===d.id);
 // Segundo caso: colocar la formación en un punto interior seco, adyacente a una
 // brecha REAL. Esta precondición reconstruye el momento descrito por Duet.
 const p2=P(p.id),sitio=citySite(p2),o=[sitio.x,sitio.y],m=tacMuros(p2,o);
 const candidatos=m.tramos.filter(l=>l.roto).map(l=>{const x=l.x+l.dx/2,y=l.y+l.dy/2,r=Math.hypot(x,y)||1;return [[x-x*2/r,y-y*2/r],[x+x*2/r,y+y*2/r]]});
 const paso=limite28(p2,o,m),pisa=v=>!wetAt(o[0]+v[0],o[1]+v[1]*CY)&&!mtnAt(o[0]+v[0],o[1]+v[1]*CY)&&provAt(o[0]+v[0],o[1]+v[1]*CY)===p2.id;
 const libre=candidatos.filter(([v,w])=>m.dentro(v)&&!m.dentro(w)&&pisa(v)&&pisa(w)&&seco15(o,v,w)&&paso(v,w,me)===1);
 const dentro=libre[0]?.[0];
 ok(dentro,'sin punto interior seco junto a brecha');
 for(const b of Object.values(a2.tac.b)){b[0]=wdx(o[0]-a2.tac.o[0])+dentro[0];b[1]=(o[1]-a2.tac.o[1])/CY+dentro[1];}
 const interior=centroVivo(a2.tac,a2);p2.breach=false;const congelado=JSON.stringify(a2);
 ok(!retreat(a2)&&JSON.stringify(a2)===congelado,'no debe atravesar muro cerrado ni cobrar bajas');
 p2.breach=true;const r2={...a2};invierte(r2);const salida=armyPos(r2);const mm=tacMuros(p2,o),loc=([x,y])=>[wdx(x-o[0]),(y-o[1])/CY],pi=loc(interior),pf=loc(salida);
 const diagnóstico={interior,salida,pi,pf,dentroFin:mm.dentro(pf),dentroIni:mm.dentro(pi),pisaFin:pisa(pf),pisaIni:pisa(pi),libre,conecta:libre.map(([v,w])=>[mm(pi,v,me),mm(w,pf,me),seco15(o,w,pf),pisa(w),pisa(v)]),ruta:salida29(a2,p2,interior,salida),provSalida:provAt(...salida),p:p2.id};
 ok(retreat(a2),'sin ruta de retirada por brecha seca '+JSON.stringify(diagnóstico));
 const retPos=armyPos(a2),saltoInterior=Math.hypot(wdx(retPos[0]-interior[0]),retPos[1]-interior[1]);ok(saltoInterior<.01,'salto interior '+saltoInterior);
 const rutaInterior=a2.salida29.map(v=>v.slice(0,2)),local=([x,y])=>[wdx(x-o[0]),(y-o[1])/CY];
 ok(rutaInterior.every(v=>!wetAt(...v)&&!mtnAt(...v))&&rutaInterior.slice(1).every((v,i)=>m(local(rutaInterior[i]),local(v),me)===1&&seco15(o,local(rutaInterior[i]),local(v))),'atajo por agua o muro');
 // Seguir la retirada real y simular recarga de la ruta, no sólo inspeccionar nodos.
 let retiradaViva=a2,pasosInterior=0,maxInterior=0;
 while(retiradaViva.salida29&&pasosInterior++<280){
  const u=armyPos(retiradaViva),vel=velocidadTramo(retiradaViva,P(retiradaViva.from),P(retiradaViva.to),retiradaViva.campo),tramo=retiradaViva.salida29;
  const resta=tramo.slice(1).reduce((d,x,i)=>d+Math.hypot(wdx(x[0]-tramo[i][0]),x[1]-tramo[i][1]),0),fin=tramo.at(-1);
  const normal=resta<vel*STEP?legPos(retiradaViva.from,retiradaViva.to,retiradaViva.prog+(vel*STEP-resta)/legLen(retiradaViva),retiradaViva.lib):null;
  if(pasosInterior===3){const id=retiradaViva.id;state=JSON.parse(JSON.stringify(state));retiradaViva=state.armies.find(x=>x.id===id);const s=armyPos(retiradaViva);ok(Math.hypot(wdx(s[0]-u[0]),s[1]-u[1])<.01,'salto al recuperar retirada');}
  state.time+=STEP;stepMove(STEP);const w=armyPos(retiradaViva),d=Math.hypot(wdx(w[0]-u[0]),w[1]-u[1]);maxInterior=Math.max(maxInterior,d);
  const marchaNormal=normal&&!retiradaViva.salida29;
  ok((marchaNormal?Math.hypot(wdx(w[0]-normal[0]),w[1]-normal[1])<.01:d<=vel*STEP+.01)&&!wetAt(...w)&&!mtnAt(...w)&&m(local(u),local(w),me)===1&&seco15(o,local(u),local(w)),'paso interior inválido '+JSON.stringify({u,w,d,vel,resta,normal,fin}));
 }
 ok(!retiradaViva.salida29,'retirada interior no termina');
 // Restaurar encuentro; prueba independiente de huida.
 state=JSON.parse(registro); const a3=state.armies.find(x=>x.id===a.id),d3=state.armies.find(x=>x.id===d.id);
 const traza=[],mira=()=>[a3,d3].flatMap(q=>puntos(q).filter(v=>wetAt(v.x,v.y)).map(v=>({...v,id:q.id})));
 traza.push({fase:'inicio',a:puntos(a3),d:puntos(d3),agua:mira()});
 if(a3.tac.prepara)delete a3.tac.prepara;tacManda(a3,0);
 for(let i=0;i<4;i++)tick();
 if(a3.tac?.b.lan){a3.tac.b.lan[6]=0;a3.tac.b.lan[8]=state.time+10;}
 for(let i=0;i<50&&a3.tac&&d3.tac;i++){tick();let agua=mira();if(agua.length){traza.push({fase:'huida',i,agua});break;}}
 const antes=a3.tac&&centroVivo(a3.tac,a3), retirada=!!antes&&retreat(a3),despues=retirada&&armyPos(a3);
 const salto=retirada?Math.hypot(wdx(despues[0]-antes[0]),despues[1]-antes[1]):null;
 return {nombre:p.name,seed:WSEED,id:p.id,piloto:ciudad14(p),origen:from,traza,retirada,salto,retiradaInicial,saltoInicial,primero,antesPos,despuesPos,datosAntes,ruta,max,pasos,saltoInterior,rutaInterior,pasosInterior,maxInterior,ciudad:citySite(p)};
};
