// Ejecutar en una partida desechable de Jugar ya, con page.evaluate.
module.exports=function pruebaMuro(){
 const me=state.player,c=owned(me).find(p=>p.capital), rival=Object.keys(state.factions).find(f=>![me,'umbral','neutral'].includes(f));
 rel(me,rival).st='guerra';c.b.muro=3;c.breach=false;state.armies=[];
 for(const f of [me,rival])newArmy(f,c.id,{lan:6});
 const [a,b]=state.armies, {x,y}=citySite(c),o=[x,y],r=contornoCiudad(c,cityR(c)*CITY_SCALE,mulberry32(c.id*977+13+WSEED),cityRace(c),false,false);r.inside=(x,y)=>czInPoly(x,y,r.outline);
 const Q=r.outline.slice();if(Q.reduce((sum,[x,y],i)=>sum+x*Q[(i+1)%Q.length][1]-y*Q[(i+1)%Q.length][0],0)>0)Q.reverse();
 const at=(i,d)=>Q[i].map((x,k)=>(x+Q[(i+1)%Q.length][k])*.5*d);
 const i=Q.findIndex((_,i)=>i%3===1 && tacMuros(c,o)(at(i,1.2),at(i,.8),me)<1);
 if(i<0)throw Error('Sin tramo');
 const fuera=at(i,1.1),dentro=at(i,.9);
 function run(step,manual,f){
   const [u,v]=f===me?[a,b]:[b,a];
   tacPon(u,o,1,0);tacPon(v,o,-1,0);
   u.tac.b.lan.splice(0,2,...fuera);v.tac.b.lan.splice(0,2,0,0);
   v.tac.m.lan='agu';if(manual)u.tac.q.lan=[dentro];
   for(let n=0;n<30;n++)step(c,[u],[v],f,.05);
   return r.inside(...u.tac.b.lan.slice(0,2));
 }
 const out=[], gate=r.gatePts[0], ext=gate.map(x=>x*1.02), interior=gate.map(x=>x*.98);
 const paso=tacMuros(c,o);
 if(paso(ext,interior,me)!==1 || paso(ext,interior,rival)===1 || paso(interior,[0,0],me)!==1)throw Error('Puerta o interior incorrectos');
 for(const f of [me,rival])for(const manual of [true,false]){
   c.breach=false;const blocked=run(tacStep,manual,f);
   c.breach=true;const open=run(tacStep,manual,f);
   if(blocked||!open)throw Error('Cruce incorrecto '+JSON.stringify({f,manual,blocked,open}));
   out.push({f,manual,blocked,open});
 }
 return out;
}
