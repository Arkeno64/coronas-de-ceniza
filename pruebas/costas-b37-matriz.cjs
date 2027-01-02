// Cuatro puertos/ciudades de semilla reproducible: validar puestos sin
// cambiar cantidad, lógica de agua y edificios, y conservar alcance del piloto.
module.exports=async()=>{
 const ok=(c,m)=>{if(!c)throw Error('B37 matriz '+m)},me=state.player,f='umbral';
 ok(costaPiloto37,'piloto no activo');state.speed=0;state.tut=null;
 const base=JSON.stringify(state),candidatos=state.provs.filter(p=>p.coast&&isCity(p)&&!p.sea&&!isReef(p.id)&&p.b.muro&&!p.b.supermuro&&GEO.adj[p.id].some(i=>i<NL&&!P(i).sea&&legPos(i,p.id,.85))).slice(0,5).map(p=>[p.id,p.name]);
 ok(candidatos.length>=4,'sin cuatro ciudades');await cargaCiudad();const resultados=[];
 for(const [id,nombre] of candidatos){
  state=JSON.parse(base);state.speed=0;state.armies=[];state.btl={};state.opt.pace='eterna';const p=P(id);p.owner=f;p.city=true;p.b.muro=3;p.b.supermuro=0;p.breach=true;p.wallDmg=wallMax(p);p.gar=0;rel(me,f).st='guerra';
  const from=GEO.adj[id].find(i=>i<NL&&!P(i).sea&&legPos(i,id,.85));P(from).owner=me;
  const a=newArmy(me,from,{lan:8,arq:4,cab:3,exp:2}),d=newArmy(f,id,{lan:5,arq:3,cab:2});Object.assign(a,{from,to:id,at:null,eng:3,prog:.85,mode:'asaltar',asl:[id,0]});genRise(a);
  const plan=await CIUDAD.plano(p,window.MUNDO&&MUNDO.campo||undefined);ok(plan?.edificios.length,'sin plano '+nombre);
  solidos3Partida();SOL3.m.set(id,{clave:solidos3Clave(p),P:{K:plan.K,centro:plan.centro,edificios:plan.edificios,sitio:plan.sitio}});
  const S=HUELLAS.solidos(plan),tick=()=>{state.time+=STEP;stepMove(STEP);stepCombat(STEP)};for(let i=0;i<60&&!tacOf(a);i++)tick();
  if(!tacOf(a)||!tacOf(d)){resultados.push({nombre,noEncuentro:true});continue;}
  let n=0,ticks=0;const fallas=[];
  tacManda(a,0);delete a.tac.prepara;tacModo(a,'car','lan');
  for(let i=0;i<13&&a.tac&&d.tac;i++){
    if(i>0)tick();ticks++;
    for(const q of [a,d])for(const [k,b] of Object.entries(q.tac?.b||{})){
      const T=q.tac,z=formacion37(q,k,T,b),h=figurasPeloton(k,q.u[k]);
      if(!z||z.length!==h){fallas.push({i,k,esperado:h,n:z?.length||0});continue;}
      for(const [u,v] of z){const x=T.o[0]+u,y=T.o[1]+v*CY,ox=wdx(x-plan.sitio[0]),oy=(y-plan.sitio[1])/CY;if(wetAt(x,y)||mtnAt(x,y)||S.some(s=>HUELLAS.dentro(s,ox,oy,.15)))fallas.push({i,k,x,y});n++;}
    }
  }
  resultados.push({nombre,edificios:plan.edificios.length,ticks,puestos:n,fallas:fallas.slice(0,10),totalFallas:fallas.length});
 }
 ok(resultados.filter(r=>r.ticks&&r.totalFallas===0).length>=4&&resultados.every(r=>!r.totalFallas),'matriz '+JSON.stringify(resultados));return resultados;
};
