// Semilla real de Cabo Tororn; jamás carga el guardado del usuario. Compara centros
// tácticos y huellas de edificios de la ciudad realmente dibujada.
module.exports=async(captura=false)=>{
 const ok=(v,m)=>{if(!v)throw Error('B37 formación '+m)},p=state.provs.find(q=>q.name==='Cabo Tororn');
 ok(p&&p.coast&&WSEED===3219773410,'semilla');
 const me=state.player,f='umbral';state.speed=0;state.tut=null;state.armies=[];state.btl={};state.opt.pace='eterna';
 Object.assign(p,{owner:f,city:true,breach:true});p.b.muro=3;p.b.supermuro=0;p.wallDmg=wallMax(p);p.gar=0;rel(me,f).st='guerra';
 const from=GEO.adj[p.id].find(i=>i<NL&&!P(i).sea&&legPos(i,p.id,.85));P(from).owner=me;
 const a=newArmy(me,from,{lan:20,arq:15}),d=newArmy(f,p.id,{lan:10,arq:5,cab:5});
 Object.assign(a,{from,to:p.id,at:null,eng:3,prog:.85,mode:'asaltar',asl:[p.id,0]});genRise(a);
 await cargaCiudad();const plan=await CIUDAD.plano(p,window.MUNDO&&MUNDO.campo||undefined);ok(plan&&plan.edificios.length,'plano real');
 if(costaPiloto37){solidos3Partida();SOL3.m.set(p.id,{clave:solidos3Clave(p),P:{K:plan.K,centro:plan.centro,edificios:plan.edificios,sitio:plan.sitio}});}
 const huellas=HUELLAS.solidos(plan),m=.35;
 const tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP)};
 for(let i=0;i<80&&!tacOf(a);i++)tick();ok(tacOf(a)&&tacOf(d),'no empezó batalla');
 const inspect=()=>[a,d].flatMap(q=>Object.entries(q.tac?.b||{}).map(([k,b])=>{
  const T=q.tac,x=T.o[0]+b[0],y=T.o[1]+b[1]*CY,ox=wdx(x-plan.sitio[0]),oy=(y-plan.sitio[1])/CY,dim=tacDim(q,k),ang=b[2],datos={agua:0,macizo:0,n:0};
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=i*dim[0]/4,v=j*dim[1]/4,dx=Math.cos(ang)*v-Math.sin(ang)*u,dy=Math.sin(ang)*v+Math.cos(ang)*u;datos.n++;if(wetAt(x+dx,y+dy*CY))datos.agua++;if(huellas.some(h=>HUELLAS.dentro(h,ox+dx,oy+dy,m)))datos.macizo++;}
  return {f:q.f,k,b:b.slice(0,3),x,y,centroAgua:wetAt(x,y),centroEdificio:huellas.some(h=>HUELLAS.dentro(h,ox,oy,m)),...datos};
 }));
 const capturarPuestos=()=>new Map([a,d].flatMap(q=>Object.entries(q.tac?.b||{}).map(([k,b])=>[q.id+'|'+k,{q,k,T:q.tac,b:b.slice(0,2),z:formacion37(q,k,q.tac,b)}])));
 let cambios=0,cuerdas=0,saltoMax=0,centroMax=0;
 const medirPuestos=(antes,despues)=>{
  for(const [id,n] of despues){const v=antes.get(id);if(!v?.z||!n.z||v.z.length!==n.z.length)continue;
   const o=n.T.o,cruce=solidos3Cruce(p,o,limite28(p,o,tacMuros(p,o)));centroMax=Math.max(centroMax,Math.hypot(n.b[0]-v.b[0],n.b[1]-v.b[1]));
   for(let i=0;i<n.z.length;i++){const a0=v.z[i],b0=n.z[i],d=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]);if(d>.001)cambios++;saltoMax=Math.max(saltoMax,d);if(!seco15(o,a0,b0)||cruce(a0,b0,n.q.f)<1)cuerdas++;}
  }
 };
 const figuras=()=>{
  let n=0,fallas=[];
  for(const q of [a,d])for(const [k,b] of Object.entries(q.tac?.b||{})){
   const z=formacion37(q,k,q.tac,b);if(!z||z.length!==figurasPeloton(k,q.u[k])){fallas.push({k,n:z?.length,esperado:figurasPeloton(k,q.u[k])});continue;}
   for(const v of z){const x=q.tac.o[0]+v[0],y=q.tac.o[1]+v[1]*CY;const ox=wdx(x-plan.sitio[0]),oy=(y-plan.sitio[1])/CY;if(wetAt(x,y)||mtnAt(x,y)||huellas.some(h=>HUELLAS.dentro(h,ox,oy,.15)))fallas.push({k,x,y});n++;}
  }
  return {n,fallas};
 };
 const inicio=inspect(),incidencias=[],registro=JSON.stringify(state),visInicio=costaPiloto37?figuras():null;
 if(visInicio)ok(!visInicio.fallas.length,'puestos individuales '+JSON.stringify(visInicio));
 let render=null;
 if(costaPiloto37){
  if(LIGHT==='soft')window.CAMPOYA=true; // CI software: habilita ruta gráfica sólo en fixture
  state.opt.fog=state.opt.hidden=false;updateFog(true);selProv=-1;selArmy=-1;selGroup=[];renderPanel();calcPads();cam.z=6;centerOn(plan.sitio[0],plan.sitio[1]);needFrame=true;
  let datos=[];for(let j=0;j<100;j++){await new Promise(r=>setTimeout(r,120));datos=[a,d].flatMap(q=>MUNDO.soldados(q)||[]);if(datos.length>=visInicio.n&&[a,d].map(q=>MUNDO.visibles37(q)).every(z=>z&&z.vis===z.total))break;}
  const fallas=datos.filter(([x,y])=>wetAt(x,y)||mtnAt(x,y)||huellas.some(h=>HUELLAS.dentro(h,wdx(x-plan.sitio[0]),(y-plan.sitio[1])/CY,.15)));
  render={n:datos.length,esperado:visInicio.n,fallas:fallas.length,vis:[a,d].map(q=>MUNDO.visibles37(q))};ok(datos.length===visInicio.n&&!fallas.length&&render.vis.every(z=>z.vis===z.total),'render real '+JSON.stringify(render));
 }
 if(captura)return {ciudad:p.name,render,inicio};
 if(costaPiloto37)ok(inicio.every(x=>!x.centroAgua&&!x.centroEdificio),'centros al iniciar '+JSON.stringify(inicio));tacManda(a,0);delete a.tac.prepara;tacModo(a,'car','lan');
 for(let i=0;i<60&&a.tac&&d.tac;i++){const previo=costaPiloto37?capturarPuestos():null;tick();if(previo)medirPuestos(previo,capturarPuestos());const ahora=inspect();if(costaPiloto37&&i%3===0){const v=figuras();ok(!v.fallas.length,'puestos individuales tick '+i+' '+JSON.stringify(v));}if(costaPiloto37)ok(ahora.every(x=>!x.centroAgua&&!x.centroEdificio),'centro inválido tick '+i+' '+JSON.stringify(ahora));const bad=ahora.filter(x=>x.agua||x.macizo);if(bad.length&&incidencias.length<10)incidencias.push({i,bad});}
 let huida=null,fluidez=null;
 if(costaPiloto37){
  // Un jugador real: dejar correr 90 frames del render y registrar posiciones
  // de cada figura. No comparar IDs cuando hubo bajas en el mismo ejército.
  state=JSON.parse(registro);const aa=state.armies.find(x=>x.id===a.id),dd=state.armies.find(x=>x.id===d.id),plaza=P(p.id),T=aa.tac,o=T.o;
  solidos3Partida();SOL3.m.set(p.id,{clave:solidos3Clave(plaza),P:{K:plan.K,centro:plan.centro,edificios:plan.edificios,sitio:plan.sitio}});
  const c=solidos3Cruce(plaza,o,limite28(plaza,o,tacMuros(plaza,o))),coord=v=>[wdx(v[0]-o[0]),(v[1]-o[1])/CY],caja=()=>[aa,dd].map(q=>MUNDO.soldados(q)||[]);
  state.speed=0;state.opt.fog=state.opt.hidden=false;updateFog(true);cam.z=6;centerOn(...plan.sitio);needFrame=true;
  await new Promise(r=>setTimeout(r,400));let ant=caja(),movidos=0,max=0,maxContinua=0,frames=0,omisiones=0,fallas=[];
  tacManda(aa,0);delete aa.tac.prepara;tacModo(aa,'car','lan');state.speed=1;let anteriorFrame=performance.now(),intervalos=[],pico=null;
  for(let i=0;i<120;i++){
   if(i%12===0&&aa.tac&&dd.tac){state.time+=STEP;tacStep(plaza,[aa],[dd],me,STEP);needFrame=true;}
   await new Promise(requestAnimationFrame);const ahoraFrame=performance.now(),intervalo=ahoraFrame-anteriorFrame;anteriorFrame=ahoraFrame;intervalos.push(intervalo);frames++;const actual=caja();
   for(let j=0;j<2;j++){
    const q=j?dd:aa;if(!q.tac||ant[j].length!==actual[j].length){omisiones++;continue;}
    for(let k=0;k<actual[j].length;k++){
     const u=coord(ant[j][k]),v=coord(actual[j][k]),d=Math.hypot(v[0]-u[0],v[1]-u[1]);if(d<.002)continue;movidos++;if(i>0)maxContinua=Math.max(maxContinua,d);if(d>max){max=d;pico={i,j,k,d,intervalo};}
     if(!seco15(o,u,v)||c(u,v,q.f)<1||mtnAt(...actual[j][k])){if(fallas.length<12)fallas.push({i,j,k,u,v,d,agua:!seco15(o,u,v),cruce:c(u,v,q.f)});}
    }
   }ant=actual;
  }
  state.speed=0;const orden=intervalos.slice().sort((a,b)=>a-b);fluidez={frames,movidos,max,maxContinua,pico,frameMed:orden[Math.floor(orden.length/2)],frame95:orden[Math.floor(orden.length*.95)],omisiones,fallas,vis:[aa,dd].map(q=>MUNDO.visibles37(q))};ok(movidos>0&&!fallas.length&&fluidez.vis.every(z=>z.vis===z.total&&z.desborde===0),'fluidez real '+JSON.stringify(fluidez));
 }
 if(costaPiloto37){
  state=JSON.parse(registro);const a2=state.armies.find(x=>x.id===a.id),d2=state.armies.find(x=>x.id===d.id),p2=P(p.id),T=a2.tac,o=T.o;
  solidos3Partida();SOL3.m.set(p.id,{clave:solidos3Clave(p2),P:{K:plan.K,centro:plan.centro,edificios:plan.edificios,sitio:plan.sitio}});
  const c=solidos3Cruce(p2,o,limite28(p2,o,tacMuros(p2,o))),seca=v=>!wetAt(o[0]+v[0],o[1]+v[1]*CY)&&!mtnAt(o[0]+v[0],o[1]+v[1]*CY)&&!c.dentro(v)&&!c.solidos3.macizo(v);
  let candidato=null;
  for(let x=-48;x<=48&&!candidato;x++)for(let y=-48;y<=48&&!candidato;y++)if(Math.hypot(x,y)<45&&seca([x,y]))for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const mar=[x+dx*2,y+dy*2],rival=[x-dx*6,y-dy*6];if(wetAt(o[0]+mar[0],o[1]+mar[1]*CY)&&seca(rival)&&seco15(o,[x,y],rival)&&c([x,y],rival,f)===1){candidato={inicio:[x,y],mar,rival};break;}
  }
  ok(candidato,'sin línea costera verdadera');a2.u={...zero(),lan:20};d2.u={...zero(),lan:20};a2.tac.b={lan:[...candidato.inicio,0,0,0]};d2.tac.b={lan:[...candidato.rival,0,0,0]};delete a2.tac.prepara;delete d2.tac.prepara;
  tacManda(a2,0);ok(!tacOrden(a2,'lan',...candidato.mar),'orden al agua aceptada');a2.tac.b.lan[6]=0;a2.tac.b.lan[8]=state.time+10;
  let prev=a2.tac.b.lan.slice(0,2),pasos=0;
  for(;pasos<15;pasos++){state.time+=STEP;tacStep(p2,[a2],[d2],me,STEP);const q=a2.tac.b.lan.slice(0,2);ok(!wetAt(o[0]+q[0],o[1]+q[1]*CY)&&seco15(o,prev,q),'huida al agua '+JSON.stringify({prev,q,candidato}));prev=q;}
  huida={...candidato,pasos,fin:prev};
 }
 return {ciudad:p.name,edificios:plan.edificios.length,piloto:ciudad14(p),inicio,incidencias,huida,visInicio,render,movimiento:{cambios,cuerdas,saltoMax,centroMax},fluidez};
};
