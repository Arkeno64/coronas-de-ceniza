// node pruebas/atlas-tropas.cjs — sin navegador ni partida.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const html=read('index.html'), mundo=read('mundo.js'), ciudad=read('ciudad3.js');
const literal=s=>vm.runInNewContext('('+s+')');
const base=literal(html.match(/const LANDU = (\[.*?\])/)[1]);
const ext=html.split('const NEW = {')[1].split('\n  };')[0];
const extras=[...ext.matchAll(/^    (\w+): \{ n: (.+)$/gm)].filter(m=>!m[2].includes('ship:')).map(m=>m[1]);
const tipos=[...base,...extras], reinos=literal(ciudad.match(/CON_TROPA = new Set\((\[.*?\])\)/)[1]).filter(f=>f!=='asedio');
const fig=literal(mundo.match(/FIG = (\{[^}]+\})/)[1]),perfil=literal(mundo.match(/PERFIL = (\{[^}]+\})/)[1]);
assert.equal(new Set(extras.map(t=>perfil[t])).size,extras.length);
let n=0;
for(const f of reinos){
 const path='img/ciudad3/tropa-'+f;
 const {p}=JSON.parse(read(path+'.json'));
 assert.ok(fs.statSync(__dirname+'/../'+path+'.webp').size);
 for(const t of tipos){
  const k=fig[t];assert.ok(k,t);
  if(extras.includes(t))assert.ok(perfil[t]);
  for(const pose of [k,k+'.q',p[k+'.a']?k+'.a':k+'.q']){
   const q=p[pose];assert.ok(q,f+' '+t+' '+pose);
   assert.equal(q.v.length,8);assert.ok(q.v.every(g=>g.f.length>0));
  }
  n++;
 }
}
console.log(n,'combinaciones',reinos.length,'facciones',tipos);
