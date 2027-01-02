module.exports=()=>{
  const fail=(ok,msg)=>{if(!ok)throw Error('G4: '+msg)};
  state.speed=0;state.tut=null;state.armies=[];
  const me=state.player,f=Object.keys(state.factions).find(f=>![me,'neutral','umbral'].includes(f));
  rel(me,f).st='guerra';
  const p=state.provs.find(p=>!p.sea&&!isCity(p)&&p.terrain==='llanura'&&pisable(p,...campo0(p)));
  fail(p,'provincia campo válido');
  p.owner=f;p.gar=0;
  const a=newArmy(me,p.id,Object.fromEntries(LANDU.map(k=>[k,1]))),b=newArmy(f,p.id,{lan:4,arq:2});
  tacStep(p,[a],[b],me,STEP);
  fail(tacOf(a)&&tacOf(b),'batalla preparada');
  a.tac.au=0;a.tac.prepara=true;BTL.partida=state;BTL.vis.set(a.id,a.tac.t);BTL.no=0;
  selArmy=a.id;selGroup=[];btlTick();
  const e=document.querySelector('#btl'), cards=[...e.querySelectorAll('[data-t]')],bar=e.querySelector('.bfz'),r=e.getBoundingClientRect();
  fail(!e.hidden,'panel visible');
  fail(cards.length===LANDU.length,'9 tipos: '+cards.length+' de '+LANDU.length);
  fail(!e.querySelector('.bandos')&&!e.querySelector('[data-n]'),'sin totales separados');
  fail(Math.round(bar.getBoundingClientRect().height)===4,'barra fina');
  fail(cards.every(c=>c.querySelector('.cant')?.textContent==='1'&&c.querySelector('.art')),'retratos y cantidades');
  fail(cards.every(c=>{const n=c.querySelector('strong');return n && n.scrollHeight<=n.clientHeight+1 && n.scrollWidth<=n.clientWidth+1}),'nombres de tropas truncados');
  fail(r.width<=innerWidth+1,'panel fuera de pantalla');
  fail(!!e.querySelector('[data-b="comenzar"]'),'CTA de despliegue');
  const barH=bar.getBoundingClientRect().height;
  // B35: desde una cámara alejada y tropas dispersas, el encuadre incluye ambos bandos.
  for(const k in a.tac.b) {a.tac.b[k][0]-=25;a.tac.b[k][1]-=12;}
  for(const k in b.tac.b) {b.tac.b[k][0]+=25;b.tac.b[k][1]+=12;}
  btlVer(a);
  const st=cv.parentElement.getBoundingClientRect(), mr=document.querySelector('.miniwrap')?.getBoundingClientRect();
  const bottom=mr?.width?Math.max(PADS.b,st.bottom-mr.top+8):PADS.b;
  const puntos=[a,b].flatMap(q=>Object.values(q.tac.b).map(v=>[(wdx(q.tac.o[0]-cam.x)+v[0])*cam.z,(q.tac.o[1]+v[1]*CY-cam.y)*cam.z]));
  fail(puntos.every(([x,y])=>x>=PADS.l-1&&x<=viewW-PADS.r+1&&y>=PADS.t-1&&y<=viewH-bottom+1),'B35 pelotones fuera del área libre '+JSON.stringify({puntos,viewW,viewH,bottom}));
  const iniciar=e.querySelector('[data-b=comenzar]'), reserva=e.querySelector('[data-b=ret]'), ir=iniciar.getBoundingClientRect(), rr=reserva.getBoundingClientRect();
  fail(reserva.disabled && ir.right<=rr.left+1,'B35 Comenzar y Retirada comparten zona');
  iniciar.click(); const retirar=e.querySelector('[data-b=ret]');
  fail(retirar&&!retirar.disabled,'B35 retirada accesible tras comenzar');
  retirar.click();fail(a.tac&&!BTL.retirar,'B35 doble click no inicia retirada');
  BTL.empezo=performance.now()-1000;retirar.click();fail(a.tac&&BTL.retirar?.a===a.id,'B35 retirada requiere confirmación');
  retirar.click();fail(a.tac&&BTL.retirar?.a===a.id,'B35 doble click no confirma');
  e.querySelector('[data-t]').click();fail(!BTL.retirar,'B35 cambiar selección cancela confirmación');
  a.tac.prepara=true;BTL.empezo=null;BTL.retirar=null;btlTick();
  return {tipos:cards.map(c=>c.dataset.t),width:r.width,height:r.height,barra:barH,cols:getComputedStyle(e).gridTemplateColumns,viewport:innerWidth};
};
