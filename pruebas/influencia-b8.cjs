// B8=1 CHROME=1 DETALLE=1072362209 node pruebas/jugar.cjs compu
exports.probar=()=> {
 const me=state.player;
 let p,fuera,dentro,a;
 state.armies=[];
 for(const q of state.provs.filter(q=>q.owner==='neutral'&&!q.sea&&!isCity(q)&&GEO.adj[q.id].some(i=>P(i).owner===me))){
   a=newArmy(me,q.id,{lan:6});fuera=dentro=null;
   for(let y=-100;y<=100;y+=4)for(let x=-100;x<=100;x+=4){
     if(!pisable(q,q.x+x,q.y+y))continue;
     a.esp=[q.id,x,y];
     if(controlaCentro(a,q))dentro=a.esp;else fuera=a.esp;
   }
   if(fuera&&dentro){p=q;break}
   state.armies=[];
 }
 if(!p)throw Error('Falta provincia');
 rel(me,'neutral').st='guerra';p.gar=0;a.esp=fuera;stepCombat(.05);
 if(p.siege||p.owner!== 'neutral')throw Error('captura periférica');
 const from=GEO.adj[p.id].find(i=>P(i).owner===me);
 const [x,y]=campo0(p);
 Object.assign(a,{at:null,from,to:p.id,campo:1,prog:.5,lib:[...campo0(P(from)),x,y]});
 let pasos=0; for(a.prog=.01;a.prog<1&&!controlaCentro(a,p);a.prog+=.01){if(pisable(p,...armyPos(a))){p.gar=0;stepCombat(.05);pasos++;if(p.siege||p.owner!=="neutral")throw Error("tránsito");}}
 if(!pasos)throw Error("sin paso periférico");
 if(a.prog>=1)throw Error('no intersecta');
 p.gar=0;
 const entrada=a.prog;
 a.path=[from];stepCombat(.05);
 if(p.siege)throw Error('captura anticipada en tramo intermedio');
 a.path=[];
 const antes=JSON.stringify([a.prog,armyPos(a),a.lib]);
 stepCombat(.05);
 if(p.siege?.f!==me||antes!==JSON.stringify([a.prog,armyPos(a),a.lib]))throw Error('entrada '+JSON.stringify([a.prog,p.siege,canAttack(me,p),a.path,NET,state.camp?.id,garOf(p),armyPos(a)]));
 p.siege=null;
 const rival=Object.keys(state.factions).find(f=>![me,'umbral','neutral'].includes(f));
 rel(me,rival).st='guerra';p.owner=rival;p.b.muro=1;p.breach=false;
 stepCombat(.05);if(!wallBlocks(me,p,from)||p.siege)throw Error('muro');
 p.breach=true;p.gar=0;
 while(a.prog<1&&!controlaCentro(a,p))a.prog+=.01;
 if(a.prog>=1)throw Error("ruta tras brecha");stepCombat(.05);
 if(p.siege?.f!==me)throw Error('brecha sin acceso');
 const restante=p.siege.left;stepCombat(.05);
 if(!(p.siege?.left<restante))throw Error('asedio detenido');
 p.siege=null;
 const b=newArmy(me,from,{lan:4});
 Object.assign(b,{at:null,from,to:p.id,campo:1,prog:a.prog,lib:a.lib.slice()});
 p.b.muro=0;newArmy(rival,p.id,{lan:6});stepCombat(.05);
 if(p.siege||a.frente!==p.id||b.frente!==p.id)throw Error('defensa');
 let roca=0,libre=0;
 for(const q of state.provs.filter(q=>q.terrain==='montana'&&!q.sea)){
   const [cx,cy]=campo0(q);
   for(let i=-24;i<=24;i+=4)for(let j=-24;j<=24;j+=4){
     const x=cx+i,y=cy+j;
     if(provAt(x,y)!==q.id||wetAt(x,y))continue;
     const v=controlaCentro({...a,at:q.id,esp:[q.id,x-q.x,y-q.y]},q);
     if(mtnAt(x,y)){if(v)throw Error('roca capturable');roca++}
     else if(v)libre++;
   }
   if(roca&&libre)break;
 }
 // Dos columnas en la misma zona. Reiniciar la misma situación en ambos órdenes.
 const base=JSON.stringify(state), pid=p.id;
 state=JSON.parse(base);state.armies=[];
 const costa=state.provs.find(q=>q.coast&&!q.sea&&q.owner==='neutral'&&!q.b.muro&&GEO.adj[q.id].some(i=>!P(i).sea));
 const origen=GEO.adj[costa.id].find(i=>!P(i).sea);
 rel(rival,'neutral').st='guerra';
 for(const f of [me,rival]){
   const u=newArmy(f,origen,{lan:8});
   Object.assign(u,{at:null,from:origen,to:costa.id,prog:.85});
 }
 stepMove(.05);stepCombat(.05);
 if(costa.siege||!state.armies.every(u=>u.meet&&!u.frente))throw Error('cruce costa');
 save();state=load();state.time+=.05;stepMove(.05);stepCombat(.05);
 if(P(costa.id).siege||!state.armies.every(u=>u.meet&&u.prog===.85))throw Error('reanudar costa');
 const tercero=Object.keys(state.factions).find(f=>![me,rival,'neutral','umbral'].includes(f));
 const salidasQA=[];
 for(const invertir of [false,true]){
   state=JSON.parse(base);p=P(pid);state.armies=[];
   rel(tercero,rival).st=rel(tercero,me).st='guerra';
   newArmy(rival,pid,{lan:6});
   for(const f of [me,tercero]){
     const u=newArmy(f,from,{lan:8});
     Object.assign(u,{at:null,from,to:pid,campo:1,prog:entrada,lib:[...campo0(P(from)),x,y]});
   }
   if(invertir)state.armies.reverse();
   stepCombat(.05);
   if(p.siege||p.owner!==rival)throw Error('captura disputada');
   salidasQA.push(state.armies.filter(u=>u.frente===pid).map(u=>u.f).sort().join(','));
 }
 if(!salidasQA[0].includes(me)||!salidasQA[0].includes(rival)||salidasQA[0]!==salidasQA[1])throw Error('salida '+salidasQA);
 for(const enemigo of [false,true]) for(const invertir of [false,true]){
   state=JSON.parse(base);p=P(pid);p.owner='neutral';p.gar=0;p.siege=null;
   rel(rival,'neutral').st='guerra';
   state.armies=[];
   for(const f of [me,enemigo?rival:me]){
     const u=newArmy(f,from,{lan:8});
     Object.assign(u,{at:null,from,to:pid,campo:1,prog:entrada,lib:[...campo0(P(from)),x,y],eng:1});
   }
   if(invertir)state.armies.reverse();
   stepCombat(.05);
   if(enemigo){
     if(p.siege||!state.armies.every(u=>tacOf(u)))throw Error('disputa');

     save();const copia=load();
     if(!copia||copia.savedAt!==state.savedAt)throw Error('guardado');
     state=copia;p=P(pid);state.time+=.05;stepMove(.05);stepCombat(.05);
     if(p.siege||p.owner!=='neutral'||!state.armies.every(u=>!u.meet&&tacOf(u)&&u.prog===entrada))throw Error('retomar');
   }else{
     const s=p.siege;
     if(!s||s.eng!==2||Math.abs(s.total-s.left-.05*s.r)>1e-6)throw Error('asedio duplicado');
     const tomas=tallies().f[me]?.take||0;
     s.left=.001;stepCombat(.05);stepCombat(.05);
     if(p.owner!==me||p.siege||tallies().f[me].take!==tomas+1)throw Error('captura');
   }
 }
 state=JSON.parse(base);state.armies=[];
 const cap=owned(rival).find(q=>q.capital);
 cap.breach=true;cap.gar=8;
 const tropa=newArmy(me,cap.id,{lan:8});
 const maquina={at:null,f:me,eng:1};
 if(engAt(cap.id,me,[maquina])!==1)throw Error('máquina en marcha');
 stepCombat(.05);
 if(cap.siege||cap.owner!==rival||!cap.mt||!tacOf(tropa))throw Error('guarnición '+JSON.stringify([cap.name,controlaCentro(tropa,cap),garOf(cap),cap.battle]));
 state=JSON.parse(base);p=P(pid);p.owner='neutral';p.gar=0;
 state.armies=[];P(from).owner=rival;rel(rival,'neutral').st='guerra';
 state.time=24*30;state.tut=null;newArmy(rival,from,{lan:40});aiArmies(rival);
 const ia=state.armies.find(u=>u.to!=null&&P(u.to).owner==='neutral');
 if(!ia)throw Error('IA sin orden '+JSON.stringify(state.armies.map(u=>[u.at,u.to,u.path])));
 const obj=P(ia.to);obj.gar=0;
 for(let i=0;i<800&&!obj.siege;i++){
   stepMove(.05);obj.gar=0;stepCombat(.05);
   if(obj.siege&&!controlaCentro(ia,obj))throw Error('IA periferia');
 }
 if(obj.siege?.f!==rival)throw Error('IA centro '+JSON.stringify([ia.at,ia.to,ia.prog,obj.name]));
 return [p.name,pasos,entrada,roca,libre,rival,obj.name,ia.prog];
};

exports.perfil=()=>{
 const copia=JSON.stringify(state), ms=[];
 for(let i=0;i<11;i++){
   state=JSON.parse(copia);
   const t=performance.now();
   for(let j=0;j<100;j++)stepCombat(.05);
   if(i)ms.push((performance.now()-t)/100);
 }
 state=JSON.parse(copia);ms.sort((a,b)=>a-b);
 return {provincias:state.provs.length,ejercitos:state.armies.length,mediana:(ms[4]+ms[5])/2,max:ms[9]};
};
