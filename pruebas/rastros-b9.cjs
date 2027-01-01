// Prueba visual aislada, ejercita el pincel sobre terreno real y mide una columna grande.
module.exports=async (p,out)=>{
 const datos=await p.evaluate(async()=>{
   state.speed=0;state.opt.fog=state.opt.hidden=false;updateFog();
   const a=state.armies.filter(u=>u.f===state.player).sort((a,b)=>count(b.u)-count(a.u))[0];
   Object.assign(a.u,{lan:80,arq:60,cab:40});
   const from=a.at,to=GEO.adj[from].find(i=>!P(i).sea);
   Object.assign(a,{at:null,from,to,prog:.1});
   cam.z=3;centerOn(...armyPos(a));
   const frame=()=>new Promise(requestAnimationFrame);
   for(let i=0;i<25;i++)await frame();
   state.speed=1;const t=performance.now();let coste=0;
   for(let i=0;i<90;i++){
     a.prog+=.002;
     await frame();
     const inicio=performance.now();
     updateDisp(1/60);

     coste+=performance.now()-inicio;
   }
   state.speed=0;return {marcas:typeof rastros==='undefined'?0:rastros.filter(q=>q.a).length,fps:90000/(performance.now()-t),ms:coste/90,n:count(a.u),light:LIGHT};
 });
 console.log(datos);
 if(process.env.BASE9)return;
 for(const tipo of ['tierra','nieve','agua','parada']){
   const img=await p.evaluate(async tipo=>{
     const agua=tipo==='agua', nieve=tipo==='nieve', a=state.armies.find(u=>u.f===state.player);
     const lugar=(agua?SEAZ:state.provs).find(q=>!!q.sea===agua && (agua||(!snowLv(q)&&!isCity(q)&&!q.capital&&q.terrain==="llanura")) && Array.from({length:22},(_,i)=>q.x+i*2-22).every(x=>placeAt(x,q.y)===q.id && !!(onWater(x,q.y)||wetAt(x,q.y))===agua));
     if(!lugar)throw Error('sin terreno '+tipo);
     if(nieve){lugar.snow=1;lugar.terrain='nieve';ashQ();BASE.dirty=true;}
     cam.z=6;centerOn(lugar.x,lugar.y);
     for(let j=0;j<75;j++)await new Promise(requestAnimationFrame);
     rastros.length=0;cursorRastro=0;
     const d={};for(let i=0;i<21;i++)marcarPaso(a,d,lugar.x+i*2-22,lugar.y,10+i*.074);
     const n=rastros.filter(Boolean).length;
     marcarPaso(a,d,lugar.x+18,lugar.y,12);marcarPaso(a,d,lugar.x+80,lugar.y,12);
     if(n!==20||rastros.filter(Boolean).length!==n||rastros.some(q=>q.agua!==agua||!!q.nieve!==nieve||q.polvo&&(agua||nieve)))throw Error(JSON.stringify([tipo,n,canSee(lugar.id),seeArmy(a),LIGHT,rastros[1]?.agua,rastros[1]?.nieve]));
     const c=document.createElement('canvas');c.width=420;c.height=180;
     const prev=ctx;ctx=c.getContext('2d');
     try{
       const k=cam.z;
       ctx.drawImage(cv,Math.round((camRel(lugar.x)*k-210)*DPR),Math.round(((lugar.y-cam.y)*k-90)*DPR),420*DPR,180*DPR,0,0,420,180);
       ctx.setTransform(k,0,0,k,210-lugar.x*k,90-lugar.y*k);
       pintarPasos(k,tipo==='parada'?15:11.5,[a]);
       if(tipo==='parada'&&rastros.some(q=>q.a))throw Error('persistencia');
       if(nieve){lugar.snow=0;lugar.terrain='llanura';ashQ();SNF=null;BASE.dirty=true;}
       return c.toDataURL();
     }finally{ctx=prev}
   },tipo);
   require('fs').writeFileSync(out+'/B9-'+tipo+'.png',Buffer.from(img.split(',')[1],'base64'));
 }
};
