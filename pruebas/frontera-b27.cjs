// QA aislada: tramo seco de BORD, lejos del portón. No usa la cámara.
module.exports=(modo="manual")=>{
 const me=state.player,f='umbral';state.armies=[];rel(me,f).st='guerra';
 for(const e of BORD){
  if(e.a>=NL||e.b>=NL||isCity(P(e.a))||isCity(P(e.b)))continue;
  const p=P(e.a),q=P(e.b);
  if(p.sea||q.sea)continue;
  const gate=pasoMuro(p.id,q.id);
  if(!gate)continue;
  for(let i=1;i<e.pts.length;i++){
   const [x,y]=e.pts[i-1],[X,Y]=e.pts[i],o=[(x+X)/2,(y+Y)/2],dg=Math.hypot(gate[0]-o[0],gate[1]-o[1]);
   if(dg<25)continue;
   const dx=X-x,dy=(Y-y)/CY,L=Math.hypot(dx,dy);if(!L)continue;
   const punto=d=>[-dy*d/L,dx*d/L],id=d=>provAt(o[0]+punto(d)[0],o[1]+punto(d)[1]*CY);
   const s=id(8)===p.id?1:-1;
   if(id(s*8)!==p.id||id(-s*8)!==q.id||!seco15(o,punto(-9),punto(9)))continue;
   p.owner=f;p.b.muro=2;p.breach=false;q.owner=me;q.b.muro=0;
   if(!sharedWallPts().some(w=>w.e===e&&!w.broken)||!wallBlocks(me,p,q.id))throw Error('muro');
   if(modo==='puerta'){
     const paso=limite28(q,gate,null);
     const n=[-gate[3]*CY,gate[2]], otro=n.map(v=>-v);
     const propia=paso(n,otro,f),enemiga=paso(n,otro,me);
     if(propia!==1||enemiga!==0)throw Error(JSON.stringify({gate,propia,enemiga,agua:wetAt(...gate),montana:mtnAt(...gate)}));
   }
   const a=newArmy(me,q.id,{lan:26}),b=newArmy(f,q.id,{lan:13});
   tacPon(a,o,1,0);tacPon(b,o,-1,0);a.tac.au=0;b.tac.au=0;
   a.tac.b.lan.splice(0,2,...punto(-s*8));b.tac.b.lan.splice(0,2,...punto(-s*26));b.tac.m.lan='agu';
   if(modo==='brecha')p.breach=true;
   if(['manual','brecha','despliegue','recarga'].includes(modo)){
     if(modo==='despliegue')a.tac.prepara=1;
     if(!tacOrden(a,'lan',...punto(s*8)))throw Error('orden');
   }else if(modo==='huida')a.tac.b.lan[8]=state.time+5;
   else if(modo==='auto'||modo==='car'){
     b.tac.b.lan.splice(0,2,...punto(s*18));
     if(modo==='auto')a.tac.au=1;else tacModo(a,'car','lan');
   }else tacModo(a,modo,'lan');
   if(modo==='recarga'){save();state=load();}
   const u1=state.armies.find(x=>x.id===a.id),u2=state.armies.find(x=>x.id===b.id);
   const traza=[];
   for(let j=0;j<7;j++){
     state.time+=STEP;tacStep(P(q.id),[u1],[u2],me,STEP);
     const [u,v]=u1.tac.b.lan;
     traza.push([+(s*(dx*v-dy*u)/L).toFixed(2),provAt(o[0]+u,o[1]+v*CY)]);
   }
   return {p:p.id,q:q.id,dg,dim:tacDim(a,'lan'),traza,cruce:traza.some(([d,id])=>d>0||id===p.id)};
  }
 }
 throw Error('sin caso');
}
