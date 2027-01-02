// Valdmora: snapshot coherente por compilación. RC2 local; cambiar BUILD junto a VALD_ASSET_REV al congelar otra compilación.
const BUILD='prod-v280-a272a88-bb3ccf8-r1', CACHE='coronas-build-'+BUILD, PREFIX='__releases/'+BUILD+'/';
const versionado=p=>PREFIX+p;
const SCRIPT=[
 'i18n.js','mundo.js','huellas.js','ejercitos.js','snd.js','ciudad.js','ciudad3.js','casas.js','niebla.js','img/menu/ciudad.js','campana/intro/intro.js',
 ...['mundo','campana','precios','sigilo','trolls','hadas','piezas','varn','thalyr','eldwen','khardun','durnhal','myrr','saltmar','umbral','gnomo','centauro','triton','gigante','larga','marcha','sucesos','cerrojo'].map(f=>'campana/'+f+'.js')
];
const CORE=['./','index.html',...SCRIPT.map(versionado),'manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.png'];
const scopeUrl=p=>new URL(p,self.registration.scope);
const origen=scopeUrl('').origin, rutas=new Set(SCRIPT.map(s=>scopeUrl(versionado(s)).pathname)), legacy=new Set(SCRIPT.map(s=>scopeUrl(s).pathname)), releases=scopeUrl('__releases/').pathname, propio=scopeUrl(PREFIX).pathname;
const marcador='VALD_ASSET_REV="'+BUILD+'"';
const juego=u=>u.pathname===scopeUrl('').pathname||u.pathname===scopeUrl('index.html').pathname;
const esSnapshot=async r=>!!r&&r.ok&&(await r.clone().text()).includes(marcador);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try{
   await c.addAll(CORE.map(p=>new Request(scopeUrl(p),{cache:'reload'})));
   if(!await esSnapshot(await c.match(scopeUrl('index.html')))||!await esSnapshot(await c.match(scopeUrl(''))))throw Error('snapshot no corresponde a '+BUILD);
 }catch(err){await caches.delete(CACHE);throw err;}
 // No skipWaiting: la pestaña de un jugador no cambia de worker durante una partida.
})()));
// No purgar caches de otra compilación ni reclamar pestañas activas: esa limpieza es una fase de release separada.
self.addEventListener('activate',e=>e.waitUntil(Promise.resolve()));
async function recurso(r,u,same){
 const c=await caches.open(CACHE), token=u.searchParams.get('build');
 if(same&&(legacy.has(u.pathname)||(u.pathname.startsWith(releases)&&!u.pathname.startsWith(propio))||(token&&token!==BUILD)))return fetch(r,{cache:'no-cache'}); // nunca cachear código de otra generación.
 if(same&&u.pathname.startsWith(propio)&&!rutas.has(u.pathname))return fetch(r,{cache:'no-cache'});
 const hit=await c.match(r);
 if(same&&rutas.has(u.pathname))
   return hit||new Response('Falta el recurso de esta compilación. Recarga cuando haya conexión.',{status:503,headers:{'Content-Type':'text/plain'}});
 if(hit)return hit;
 const res=await fetch(r,same?{cache:'reload'}:{});
 if(res.ok||res.type==='opaque'){try{await c.put(r,res.clone());}catch{/* cache llena: entregar recurso de red igualmente */}}
 return res;
}
async function navegacion(r,u){
 const c=await caches.open(CACHE), principal=juego(u);
 const guardada=()=>principal?c.match(scopeUrl('index.html')):c.match(r);
 const red=fetch(r,{cache:'no-cache'}).then(async res=>{
   if(res.ok){
     if(principal){
       if(await esSnapshot(res)){try{await c.put(scopeUrl('index.html'),res.clone());}catch{}}
     }else{try{await c.put(r,res.clone());}catch{}}
   }
   return res;
 });
 try{
   // Si el servidor tarda, sólo se abre el snapshot de ESTA compilación; no hay fallback cruzado.
   const lento=new Promise(ok=>setTimeout(ok,6000)).then(guardada).then(m=>m||red);
   return await Promise.race([red,lento]);
 }catch{
   return await guardada()||new Response('No hay una copia local de esta página.',{status:503});
 }
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.hostname.endsWith('supabase.co')||u.pathname.startsWith(scopeUrl('ver3d/').pathname)||r.headers.has('range'))return;
 const same=u.origin===origen,lib=u.hostname==='cdn.jsdelivr.net',fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(!same&&!lib&&!fonts)return;
 if(same&&r.mode==='navigate'){e.respondWith(navegacion(r,u));return;}
 e.respondWith(recurso(r,u,same));
});
