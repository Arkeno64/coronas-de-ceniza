module.exports=()=>{
 const fail=(ok,msg)=>{if(!ok)throw Error('B32: '+msg)};
 const p=state.provs.find(q=>q.name==='Cumbres de Beldun');
 fail(p && WSEED===3219773410 && NL===619,'semilla original no reproducida');
 state.speed=0;state.tut=null;state.opt.pace='eterna';p.owner='umbral';p.city=true;p.b.muro=4;p.b.prod=5;p.b.mercado=5;p.b.almacen=0;p.pop=75;p.terrain='ceniza';p.gar=0;p.breach=true;p.wallDmg=wallMax(p);p.siege=null;p.hg=null;
 const me=state.player;state.armies=[];const a=newArmy(me,p.id,{lan:7,arq:3,cab:16,gua:4,bal:4}); 
 const c=campo0(p),[l,t,r,b]=provBox(p.id),rx=(r-l)*.3/RS,ry=(b-t)*.3/RS;
 const check=()=>({puesto:puestoDe(a),mtn:mtnAt(...puestoDe(a)),wet:wetAt(...puestoDe(a)),pisable:pisable(p,...puestoDe(a)),control:controlaCentro(a,p),dueño:p.owner,siege:p.siege?.left??null});
 fail(!pisable(p,...c),'fixture debe contener nodo original intransitable');
 const node=nodo154(p);fail(node && pisable(p,...node),'nodo corregido válido');
 fail(Math.hypot(wdx(node[0]-c[0])/rx,(node[1]-c[1])/ry)<=1,'no se cambia el área');
 const normal=check();fail(normal.control && normal.pisable,'llegada normal controlada');
 stepCombat(STEP);fail(p.siege?.f===me,'llegada normal inicia asedio');
 // Ruta real de llegada y posición final, sin salto al campamento viejo.
 p.siege=null;const origen=GEO.adj[p.id].find(id=>id<NL && !P(id).sea && !lockStop(me,p));
 fail(origen!=null,'origen terrestre');
 a.at=null;a.from=origen;a.to=p.id;a.prog=.99999;a.path=[];delete a.esp;
 const destino=legPos(origen,p.id,1);
 fail(destino && Math.hypot(wdx(destino[0]-node[0]),destino[1]-node[1])<.1,'ruta termina en nodo seguro');
 stepMove(STEP);fail(a.at===p.id && controlaCentro(a,p) && pisable(p,...puestoDe(a)),'llegada completa al nodo seguro');
 // Estado antiguo atrapado: no captura sola, pero el jugador puede volver a ordenar la toma.
 a.esp=[p.id,wdx(c[0]-p.x),c[1]-p.y];p.siege=null;
 stepCombat(STEP);fail(!p.siege && !controlaCentro(a,p),'no conquista desde montaña');
 const malo=a.esp.slice();
 // Una muralla intacta jamás se atraviesa con esta recuperación.
 p.breach=false;p.wallDmg=0;
 orderMove(a,p.id);fail(JSON.stringify(a.esp)===JSON.stringify(malo),'no reposicionar tras muralla intacta');
 p.breach=true;p.wallDmg=wallMax(p);
 fail(orderMove(a,p.id) && controlaCentro(a,p) && pisable(p,...puestoDe(a)),'reordenar rescata campamento antiguo');
 const recuperado=check();stepCombat(STEP);fail(p.siege?.f===me,'reanuda asedio');
 const inicial=p.siege.left;for(let i=0;i<1500&&p.owner!==me;i++)stepCombat(STEP);
 fail(p.owner===me,'asedio culmina en captura');
 const ciudades=state.provs.filter(q=>!q.sea&&isCity(q)),bloqueadas=[],corregidas=[];
 for(const q of ciudades){const origen=campo0(q),puesto=nodo154(q)||origen;
   if(!pisable(q,...puesto))bloqueadas.push(q.name);
   else if(!pisable(q,...origen))corregidas.push(q.name);
 }
 fail(!bloqueadas.length,'otras ciudades sin nodo válido: '+bloqueadas.join(', '));
 return {ciudades:ciudades.length,corregidas,bloqueadas,seed:WSEED,id:p.id,provs:NL,campoOriginal:c,nodo:node,normal,recuperado,horas:inicial,captura:p.owner};
};
