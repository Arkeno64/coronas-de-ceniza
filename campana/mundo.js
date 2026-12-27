// Mundo de la campaña de Valdmora (Emiliano 2026-12-24: «el mapa de la campaña se queda en la campaña»).
// La primera parte es el mapa aprobado, tal cual (costas, zonas cerradas, regiones, caminos y ríos, en celdas de 25 px).
// La segunda lo pasa al motor del juego: provincias, zonas cerradas que ningún ejército cruza, caminos ya trazados y accidentes.
// Solo se usa cuando la semilla es la de la campaña (isCampSeed en index.html); el Juego libre no pasa por acá.
(function(){
// Mundo de la campaña: 1440×1000 unidades (1 unidad = 5 px del juego). Celda = 5 unidades = 25 px
const GW=288,GH=200,C=5;
function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+912931|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g),p=h2(a,b),q=h2(a+1,b),r=h2(a,b+1),s=h2(a+1,b+1);return p+(q-p)*u+(r-p)*v+(p-q-r+s)*u*v};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+17,y*2.1+9)*.3+vn(x*4.3+41,y*4.3+3)*.2;
const LAND=[[220,290,140,125],[200,470,125,140],[260,640,145,125],[180,770,90,75],[320,420,85,95],
[690,320,170,115],[870,315,190,125],[640,520,125,130],[800,540,200,150],[670,690,150,105],[860,700,170,105],[985,480,105,150],[1010,320,80,90],
[770,112,215,66],[620,125,95,46],[750,205,42,60],
[1275,320,115,135],[1240,520,110,150],[1310,660,80,85],[1125,400,75,26],
[1000,890,72,36],[880,912,40,20],[1112,868,42,25],[1192,908,38,22],[1090,940,32,15],[762,915,30,15],[1345,885,34,19],[450,150,26,15],[75,900,34,18],[395,880,24,13]];
// fiordos y ensenadas: [desde, hasta, ancho]
const CUT=[[[1122,470],[1124,560],9],[[598,38],[610,104],7],[[745,34],[738,92],7],[[842,34],[852,86],6],[[962,60],[940,122],8],[[50,372],[150,392],7],[[1405,440],[1350,470],9],[[1405,610],[1345,622],7],[[1068,560],[1010,545],5],[[505,455],[545,462],7]];
// accidentes: [arte, nombre, x, y, ancho, radio x, radio y, zona (1 y 5 cierran, 6 ceniza, 7 rompiente, 0 paisaje), historia]
const ACC=[
['volcan','Monte Cárdeno',1330,340,98,36,20,6,'La boca de la Primera Ceniza. Cuando humea para el oeste, en Silvaren cierran las ventanas.'],
['ojo','El Ojo',784,292,72,30,17,1,'Un lago redondo en un cráter, sin río que entre ni que salga. Khar-Dun jura que parpadea.'],
['canon','La Herida',951,424,98,36,18,1,'Un tajo de mil pasos entre Aldric y Durnhal. Se rodea por el vado o se baja con sogas de enano.'],
['mesas','Las Siete Mesas',898,655,88,31,18,1,'Kethar enterraba arriba a sus reyes, para que siguieran viendo el pasto.'],
['dragon','El Espinazo',1343,512,80,30,15,1,'Lo único que la ceniza no pudo quemar. Los grauls no acampan cerca.'],
['agujas','Las Agujas',168,585,90,34,20,1,'Columnas de piedra con un árbol en cada punta. Eldwen manda ahí a los que tienen que callar.'],
['partida','El Tajo',925,110,86,34,18,5,'Un gigante partió la montaña de un golpe, por una discusión que nadie recuerda.'],
['glaciar','La Lengua',655,98,92,36,18,5,'Un río de hielo que avanza un paso por año. Este invierno avanzó diez.'],
['terrazas','Las Tinas',704,226,58,20,11,1,'Escalones de agua caliente. El único lugar donde enanos y gigantes firmaron algo.'],
['herradura','El Salto del Rey',752,436,60,18,10,1,'El río cae entero desde la cordillera. Desde el palacio se oye de noche.'],
['tocon','El Primer Árbol',592,503,92,0,0,0,'Lo talaron para hacer el Trono antes de que fuera de sal. Las hadas todavía cuentan los anillos.'],
['sima','La Sima',966,730,78,28,17,1,'Un agujero que traga cuatro ríos. Las galerías de los gnomos nunca se acercan, y ellos no dicen por qué.'],
['cristal','Los Dientes',1296,682,94,36,20,1,'Agujas de vidrio negro y violeta que crecen cuando muere alguien.'],
['calzada','La Calzada',500,268,66,0,0,0,'Escalones de basalto que bajan al mar. Los gigantes empezaron un puente a Silvaren y nadie sabe qué los frenó.'],
['arco','La Puerta del Viento',462,545,70,24,13,7,'Todo barco que pasa por debajo tira una moneda. El que no tira, vuelve a pasar.'],
['remolino','La Garganta',560,905,100,40,23,7,'Un remolino que no para nunca. Nerath dice que es una puerta. Saltmar dice que es un negocio.'],
['atolon','El Anillo',1212,790,84,30,17,7,'Un atolón cerrado de coral. En la laguna del medio el agua está tibia aun en invierno.'],
['tempano','Los Errantes',430,62,84,28,14,7,'Témpanos que no se derriten y nunca están dos veces en el mismo lugar.']];
function landV(x,y){const qx=x+(fbm(x/62,y/62)-.5)*62+(fbm(x/19+3,y/19+7)-.5)*15,qy=y+(fbm(x/62+41,y/62+13)-.5)*62+(fbm(x/19+23,y/19+51)-.5)*15;let m=-9;for(const[a,b,r,s]of LAND){const u=(qx-a)/r,v=(qy-b)/s,k=1-u*u-v*v;if(k>m)m=k}
 for(const[a,b,w]of CUT){const t=1-sg(qx*.5+x*.5,qy*.5+y*.5,[a,b],w*1.5);if(t>0)m-=t*2.2}
 {const t=1-sg(qx*.4+x*.6,qy*.4+y*.6,[[1062,205],[1064,300],[1074,390],[1060,480],[1062,552]],45);if(t>0)m=Math.max(m,t*.9)}
 const e=Math.min(x,y,1440-x,1000-y);if(e<26)m-=(26-e)/9;return m+(fbm(x/11+9,y/11)-.5)*.14}
// el Gran Cerrojo: [x, y de la puerta, ancho]; la roca que lo flanquea cierra el paso y el camino entra solo por el suroeste
const LOCK=[1072,402,62],inLock=(x,y)=>x>1020&&x<1140&&y>322&&y<446;
// zonas cerradas: 1 cumbres 2 bosque 3 ciénaga 4 estepa 5 glaciar 6 ceniza viva 7 rompientes
const sg=(x,y,P,w)=>{let b=9;for(let i=0;i<P.length-1;i++){const[ax,ay]=P[i],[bx,by]=P[i+1],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));b=Math.min(b,Math.hypot(x-ax-u*dx,y-ay-u*dy)/w)}return b};
const el=(x,y,a,b,r,s)=>Math.hypot((x-a)/r,(y-b)/s);
const Z=[null,
(x,y)=>Math.min(sg(x,y,[[490,392],[620,398],[700,404],[790,394],[850,402],[910,412],[970,392],[1062,372]],20),sg(x,y,[[1066,190],[1064,300],[1070,400],[1066,480],[1078,560]],17),el(x,y,1084,384,54,66),sg(x,y,[[110,345],[122,420],[108,530]],20),sg(x,y,[[1222,205],[1212,262]],11),9),
(x,y)=>Math.min(el(x,y,232,435,150,52),el(x,y,592,505,55,44),el(x,y,850,262,62,34)),
(x,y)=>Math.min(el(x,y,752,712,80,48),el(x,y,150,735,46,38)),
(x,y)=>el(x,y,935,598,88,52),
(x,y)=>Math.min(el(x,y,700,92,120,30),el(x,y,880,112,62,34)),
(x,y)=>el(x,y,1262,425,82,92),
(x,y)=>Math.min(el(x,y,1040,892,235,78),el(x,y,462,330,52,85),el(x,y,1330,885,85,55))];
// [id,nombre,x,y,tipo,dueño] tipo: C capital, P puerto, V ciudad, G puerta
const T=[['thalyr','Ithilmar',235,265,'C','thalyr'],['eldwen','Eldwen',262,628,'C','eldwen'],['aldric','Valcorona',780,505,'C','aldric'],['varn','Varnholt',612,672,'C','varn'],['khardun','Kar Brannoc',662,292,'C','khardun'],['durnhal','Durnhal',975,268,'C','durnhal'],['myrr','Puerto Salén',868,785,'CP','myrr'],['saltmar','Saltmar',1000,878,'CP','saltmar'],['umbral','Fortaleza de Umbral',1270,425,'C','umbral'],['troll','Grumvald',752,712,'C','troll'],['gigante','Hrimgard',800,128,'C','gigante'],['hada','Brumalia',225,436,'C','hada'],['centauro','Kethar',928,592,'C','centauro'],['triton','Nerath',478,800,'S','triton'],['gnomo','Tinkelhorn',902,372,'C','gnomo'],
['niebla','Puerto Niebla',335,215,'P','thalyr'],['velanor','Velanor',325,330,'V','thalyr'],['claro','Claro Alto',378,440,'V','eldwen'],['sauce','Puerto Sauce',398,655,'P','eldwen'],['saucemar','Saucemar',210,810,'P','eldwen'],
['bruma','Puerto Bruma',545,320,'P','khardun'],['nieve','Fuentenieve',748,232,'V','khardun'],['grises','Pasos Grises',806,335,'V','khardun'],['rey','Puente del Rey',812,450,'V','aldric'],['vado','Vado Real',698,545,'V','varn'],['oeste','Puerto Oeste',540,590,'P','aldric'],['cerca','Cercado Alto',875,520,'V','aldric'],['vegas','Vegas Altas',672,625,'V','varn'],['dique','Dique Viejo',690,768,'P','varn'],['ambar','Puerto Ámbar',1045,640,'P','myrr'],['ultima','Última Luz',1008,322,'V','durnhal'],['hito','Hito del Este',1008,470,'V','durnhal'],['cerrojo','El Gran Cerrojo',1072,402,'G',''],['brasa','Brasaviva',1166,404,'V','umbral'],['quemada','Villa Quemada',1280,240,'V','umbral'],['negro','Puerto Negro',1185,625,'P','umbral'],['escarcha','Puerto Escarcha',590,130,'P','gigante'],['anzuelo','Anzuelo',880,908,'P','saltmar'],['percebe','Percebe',1112,866,'P','saltmar'],
['isla','La isla sin nombre',1345,885,'I',''],['ocaso','Puerto Ocaso',96,272,'P','thalyr'],['alba','Puerto Alba',1382,290,'P','umbral'],
['abedul','Abedul Blanco',158,222,'V','thalyr'],['arce','Villarce',362,572,'V','eldwen'],['juncal','Juncal',178,690,'V','eldwen'],['sal','Salinas',1040,705,'P','myrr'],['osario','Osario',1340,560,'V','umbral'],['pino','Pinohelado',905,168,'V','gigante']];
// regiones: [nombre, x, y, bioma, qué es, nombre x, nombre y]
const REG=[
['Abedular de Plata',180,205,'abedul','Abedules claros donde los thalyr entrenan a sus arqueros. De noche la corteza parece encendida.'],
['Prados de Ithilmar',290,285,'prado','Pasto alto, colmenas y molinos. Es lo único de Silvaren que se puede arar.'],
['Los Colmillos',112,420,'pedregal','Laderas de piedra suelta entre el mar y el Velo Gris. Nadie vive aquí, pero siempre hay humo.'],
['El Velo Gris',232,435,'viejo','Bosque cerrado. El camino lo rodea; las hadas y los elfos no.'],
['Costa de los Faros',395,505,'brezo','Brezo y viento. Había cinco faros y el último se apagó hace tres inviernos.'],
['Bosque Rojo',362,590,'arce','Arces que no pierden el color. Eldwen no permite cortar uno solo.'],
['Los Sauces',250,640,'sauce','Prados húmedos y sauces junto al río. El corazón de Eldwen.'],
['Juncales de Occidente',150,740,'pantano','Barro, juncos y barcas chatas. Buena pesca y mala fiebre.'],
['Viñas de Saucemar',250,775,'campo','Viñas y huertas hasta la orilla. De aquí sale el vino que se bebe en todas las cortes.'],
['Corazón de Hielo',690,88,'hielo','El glaciar que encadenó a Umbral. Se derrite por dentro.'],
['Campos Blancos',585,135,'tundra','Tundra abierta. El único puerto del norte se congela medio año.'],
['Taiga de Hrimgard',890,135,'taiga','Pinos nevados y rastros enormes.'],
['Aguas Humeantes',752,212,'termas','Fuentes calientes en el istmo. Aquí se cruzan enanos y gigantes, y nunca saludan.'],
['Brezal de Bruma',545,300,'brezo','Niebla baja casi todo el año. Los barcos entran de oído.'],
['Altos de Brannoc',665,315,'alto','Lomas, pinos y ovejas bajo las murallas que nunca cayeron.'],
['Pinar Negro',850,262,'pinar','Pinos tan juntos que adentro es de noche. Bosque cerrado.'],
['Marca de las Forjas',985,290,'pedregal','Canteras, minas y humo. La primera muralla frente a la ceniza.'],
['La Umbría Vieja',592,505,'viejo','El último bosque que quedó de cuando no había reyes. Cerrado.'],
['Tierras de la Corona',770,500,'campo','Trigo hasta donde alcanza la vista. Todos los caminos terminan aquí.'],
['Campo de las Hogueras',845,560,'prado','Pasto que crece más alto donde ardieron las cien hogueras.'],
['La Guardia',1005,480,'alto','Colinas con torres de vigía que miran al este. La mitad está vacía.'],
['Estepa de Kethar',935,605,'estepa','Pasto seco sin un solo pozo. Quien no nació aquí no la cruza.'],
['Vegas de Varn',622,640,'campo','La mejor tierra del sur. Antes era ciénaga y los trolls no lo olvidan.'],
['Ciénaga de Grumvald',752,712,'pantano','Lo que queda del pantano. Agua negra, luces verdes y un solo dique para entrar.'],
['Costa de las Especias',930,742,'mata','Matorral tibio, olivos y contrabando.'],
['Salinas Blancas',1035,690,'sal','La tierra cruje al pisarla. Dicen que es del mismo mar que dio la sal del Trono.'],
['Puente de Ceniza',1125,402,'ceniza','La franja que une los dos mundos. Cada año es un poco más ancha.'],
['Bosque Muerto',1275,245,'quemado','Los árboles siguen de pie. Es lo peor que tiene.'],
['Las Grietas',1262,425,'lava','Ceniza viva alrededor de la Fortaleza. El suelo respira.'],
['Dunas Grises',1200,560,'duna','Ceniza fina que el viento mueve cada noche. Los caminos no duran.'],
['Campo de Obsidiana',1310,675,'obsidiana','Agujas de vidrio negro. Cortan las botas, los cascos y las sogas.'],
['Costa de Huesos',1352,500,'hueso','Aquí vararon las bestias que huían de la Primera Ceniza.'],
['Islas de Saltmar',1000,888,'isla','Palmeras, cuevas y ninguna ley escrita.'],
['Los Cangrejos',885,908,'isla','Arena, redes y casas sobre pilotes.'],
['Islas del Humo',1150,888,'isla','Los días de viento del norte les cae ceniza en las velas.'],
['Isla de la Cabra',762,915,'mata','Una isla, un molino y una cabra famosa.'],
['La isla sin nombre',1345,885,'ruina','No está en las cartas.'],
['Islas Mudas',75,900,'prado','Nadie contesta desde la orilla.'],
['Islote del Fraile',395,880,'prado','Un monje, un huerto y un voto de silencio.'],
['Isla de Niebla',450,150,'taiga','Aparece y desaparece. Los pilotos la marcan con lápiz.'],
['Casquete del Norte',720,2,'polo','Hielo sobre mar. Solo los gigantes lo caminan, y por arriba se llega a cualquier lado.'],
['Casquete del Sur',720,998,'polo','Nadie volvió con un mapa.']];
// bioma → [terreno del juego, color]
const BIO={polo:[5,[228,238,242]],abedul:[1,[196,190,112]],prado:[0,[186,186,106]],pedregal:[2,[170,146,108]],viejo:[1,[118,122,64]],brezo:[2,[164,132,120]],arce:[1,[190,128,72]],sauce:[1,[150,172,92]],pantano:[3,[116,126,80]],campo:[0,[222,194,112]],hielo:[5,[212,230,240]],tundra:[5,[226,230,226]],taiga:[5,[204,218,220]],termas:[2,[196,190,166]],alto:[2,[158,154,92]],pinar:[1,[104,118,76]],estepa:[4,[222,172,92]],mata:[7,[204,180,104]],sal:[7,[214,204,190]],ceniza:[6,[120,106,96]],quemado:[6,[104,88,78]],lava:[6,[78,58,52]],duna:[6,[156,146,136]],obsidiana:[6,[84,78,88]],hueso:[6,[148,130,112]],isla:[7,[224,206,140]],ruina:[7,[176,166,128]]};
const LAKES=[[300,372,17,11],[735,585,22,12],[655,152,24,11],[318,560,12,20],[1000,560,15,9],[215,715,13,9]];
// caminos; '!' = puerta que atraviesa una zona cerrada
const R=['thalyr niebla','thalyr velanor','velanor claro!','claro eldwen','eldwen sauce','eldwen saucemar','claro hada!','khardun bruma','khardun nieve','khardun grises','nieve gigante!','gigante escarcha!','grises rey!','rey aldric','aldric vado','aldric cerca','aldric oeste','vado vegas','vegas varn','varn dique','varn oeste','dique troll!','dique myrr','cerca myrr!','cerca centauro!','cerca hito','hito cerrojo!','ultima cerrojo!','ultima durnhal','durnhal grises','grises gnomo!','ambar myrr','cerrojo brasa!','brasa umbral!','quemada brasa','brasa negro!','ambar hito','thalyr abedul','sauce arce','arce claro','saucemar juncal','myrr sal','sal ambar','negro osario','gigante pino','abedul ocaso','quemada alba'];
const RIV=[[[772,404],[760,424],[752,470],[742,530],[748,590],[700,650],[660,720],[650,820]],[[858,400],[860,418],[872,470],[905,498],[990,540],[1040,590],[1120,620]],[[250,384],[205,340],[165,290],[90,250]],[[300,484],[318,560],[322,640],[300,720],[330,820]],[[700,378],[640,345],[600,290],[500,250]]];
// rutas de mar de Myrr
const LANES=['myrr dique','myrr ambar','dique sauce','sauce oeste','sauce saucemar','oeste bruma','bruma niebla','bruma escarcha','myrr saltmar','ambar negro','ambar percebe','saltmar anzuelo','saltmar percebe','niebla escarcha','alba ocaso'];
const TUN=[['grises','aldric'],['ultima','hito'],['khardun','vado'],['durnhal','quemada']];         // túneles de Durnhal
const GAL=[['gnomo','durnhal'],['gnomo','aldric'],['gnomo','khardun'],['khardun','thalyr'],['aldric','varn'],['varn','eldwen'],['durnhal','quemada'],['khardun','gigante']]; // galerías de los gnomos
function heap(){const h=[];return{h,push(e){let i=h.push(e)-1;while(i){const j=i-1>>1;if(h[j][0]<=h[i][0])break;[h[i],h[j]]=[h[j],h[i]];i=j}},pop(){const t=h[0],e=h.pop();if(h.length){h[0]=e;let i=0;for(;;){let l=2*i+1,m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(++l<h.length&&h[l][0]<h[m][0])m=l;if(m===i)break;[h[i],h[m]]=[h[m],h[i]];i=m}}return t}}}
function route(s,t,f){const D=new Float64Array(GW*GH).fill(1e9),pr=new Int32Array(GW*GH).fill(-1),q=heap();D[s]=0;q.push([0,s]);while(q.h.length){const[d,i]=q.pop();if(d>D[i])continue;if(i===t)break;const x=i%GW,y=i/GW|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const u=(x+a+GW)%GW,v=y+b;if(v<0||v>=GH)continue;const j=v*GW+u,c=f(j,i);if(c>=1e8)continue;const n=d+c*(a&&b?1.414:1);if(n<D[j]){D[j]=n;pr[j]=i;q.push([n,j])}}}const p=[];if(D[t]>=1e9)return null;for(let i=t;i>=0;i=pr[i])p.unshift(i);return p}
function build(){const N=GW*GH,land=new Uint8Array(N),z=new Uint8Array(N),ter=new Uint8Array(N),road=new Uint8Array(N),riv=new Uint8Array(N),lane=new Uint8Array(N),reg=new Uint8Array(N);
 for(let i=0;i<N;i++)land[i]=landV((i%GW+.5)*C,((i/GW|0)+.5)*C)>0?1:0;
 // charcos y piedras sueltas fuera
 const lab=new Int32Array(N);for(const k of[0,1]){lab.fill(0);let n=0;for(let i=0;i<N;i++)if(land[i]===k&&!lab[i]){n++;const st=[i],all=[i];lab[i]=n;while(st.length){const c=st.pop(),x=c%GW,y=c/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,j=v*GW+u;if(u<0||v<0||u>=GW||v>=GH||lab[j]||land[j]!==k)continue;lab[j]=n;st.push(j);all.push(j)}}if(all.length<(k?14:120))for(const j of all)land[j]=1-k}}
 // casquetes polares: ruido que cierra en la costura
 const pn=(x,s)=>{const q=u=>fbm(u/48+s,s)*.7+fbm(u/13+s,s+9)*.3,e=Math.max(0,(x-1300)/140);return q(x)*(1-e)+q(x-1440)*e},cap=new Uint8Array(N);for(let i=0;i<N;i++){const x=(i%GW+.5)*C,y=((i/GW|0)+.5)*C;if(y<pn(x,7)*58-6||1000-y<pn(x,31)*58-6){cap[i]=1;land[i]=1}}
 const lake=new Uint8Array(N);for(let i=0;i<N;i++){const x=(i%GW+.5)*C,y=((i/GW|0)+.5)*C,q=(fbm(x/14,y/14)-.5)*.9;for(const[a,b,r,s]of LAKES)if(land[i]&&el(x,y,a,b,r,s)+q<1){land[i]=0;lake[i]=1}}
 for(let i=0;i<N;i++){const x=(i%GW+.5)*C,y=((i/GW|0)+.5)*C,w=(fbm(x/26+5,y/26+2)-.5)*.75;
  for(let k=1;k<8;k++)if((k===7)!==!!land[i]&&Z[k](x,y)+w*(k===1?.7:1)<1)z[i]=k;
  for(const a of ACC)if(a[5]&&(a[7]===7)!==!!land[i]&&Math.hypot((x-a[2])/a[5],(y-a[3])/a[6])<1)z[i]=a[7];if(cap[i])z[i]=5;
  if(land[i]){const X=x+(fbm(x/30+9,y/30+4)-.5)*70,Y=y+(fbm(x/30+61,y/30+33)-.5)*60;let m=1e9,b=0;REG.forEach((r,k)=>{if(r[3]==='polo')return;const d=Math.hypot(X-r[1],(Y-r[2])*1.1);if(d<m){m=d;b=k}});
   for(const[k,n]of[[2,'El Velo Gris'],[2,'La Umbría Vieja'],[2,'Pinar Negro'],[3,'Ciénaga de Grumvald'],[4,'Estepa de Kethar'],[5,'Corazón de Hielo'],[6,'Las Grietas']])if(z[i]===k){const q=REG.findIndex(r=>r[0]===n);if(Math.hypot(x-REG[q][1],y-REG[q][2])<170)b=q}
   if(cap[i])b=REG.findIndex(r=>r[3]==='polo')+(y>500?1:0);else if(z[i]===5&&x>800)b=REG.findIndex(r=>r[3]==='taiga');reg[i]=b;const t=BIO[REG[b][3]][0];ter[i]=t!==5&&t!==6&&Z[1](x,y)<1.7?2:t}}
 // regiones de borde limpio: gana la mayoría de los vecinos
 for(let p=0;p<4;p++){const o=reg.slice();for(let y=2;y<GH-2;y++)for(let x=2;x<GW-2;x++){const i=y*GW+x;if(!land[i]||cap[i])continue;const n={};let b=o[i],m=0;for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const j=i+u+v*GW;if(land[j]&&!cap[j]){const q=n[o[j]]=(n[o[j]]||0)+1;if(q>m){m=q;b=o[j]}}}reg[i]=b}}
 const cell=(x,y)=>Math.floor(y/C)*GW+Math.floor(x/C),pos={};
 const near=(i,ok)=>{const x=i%GW,y=i/GW|0;let b=-1,bd=1e9;for(let v=y-24;v<y+25;v++)for(let u=x-24;u<x+25;u++){if(u<1||v<1||u>=GW-1||v>=GH-1)continue;const j=v*GW+u,d=(u-x)**2+(v-y)**2;if(d<bd&&ok(j)){bd=d;b=j}}return b};
 const sea4=j=>!land[j-1]||!land[j+1]||!land[j-GW]||!land[j+GW];
 for(const t of T){const p=t[4].includes('P');pos[t[0]]=near(cell(t[2],t[3]),j=>t[4]==='S'?!land[j]:land[j]&&(!p||(sea4(j)&&![1,-1,GW,-GW].some(o=>lake[j+o]))))}
 const rvp=[];for(const P of RIV){let last=null;const pp=[];rvp.push(pp);for(let k=0;k<P.length-1;k++){const[a,b]=P[k],[c,d]=P[k+1],n=Math.ceil(Math.hypot(c-a,d-b)*1.5);for(let s=0;s<=n;s++){const X=a+(c-a)*s/n,Y=b+(d-b)*s/n,w=(vn(X/22,Y/22+k)-.5)*18,x=Math.floor((X+w)/C),y=Math.floor((Y+w*.6)/C);if(last){let[lx,ly]=last;while(lx!==x||ly!==y){if(lx!==x)lx+=Math.sign(x-lx);else ly+=Math.sign(y-ly);const j=ly*GW+lx;if(land[j]){riv[j]=1;if(pp[pp.length-1]!==j)pp.push(j)}}}last=[x,y]}}}
 for(const t of T)if(pos[t[0]]>=0)riv[pos[t[0]]]=0;
 const rp=[];for(const e of R){const g=e.endsWith('!'),[a,b]=e.replace('!','').split(' ');const rk=j=>{const x=(j%GW+.5)*C,y=((j/GW|0)+.5)*C;return inLock(x,y)&&(x<1072?sg(x,y,[[1072,402],[1056,416],[1030,430],[1012,434]],7)>1:Math.abs(y-403)>7)};const p=route(pos[a],pos[b],j=>!land[j]||rk(j)?1e9:(z[j]?(g?2.2:1e9):1)*(road[j]?.45:1)*(ter[j]===2?1.5:1)*(riv[j]?6:1)*(.35+1.5*vn(j%GW/6,(j/GW|0)/6)));if(!p){console.log('SIN CAMINO',e);continue}rp.push(p);p.forEach(j=>{road[j]=1;if(g){for(const o of[0,1,-1,GW,-GW])if(z[j+o]!==7)z[j+o]=0}})}
 for(const t of T){const i=pos[t[0]];if(t[4]!=='S')for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a*a+b*b<6&&z[i+a+b*GW]!==7)z[i+a+b*GW]=0}
 const lp=[];for(const e of LANES){const[a,b]=e.split(' ');const p=route(pos[a],pos[b],(j)=>j===pos[b]?1:land[j]?1e9:(sea4(j)?4:1)*(z[j]?6:1)*(lane[j]?.6:1));if(!p){console.log('SIN RUTA',e);continue}lp.push(p);p.forEach(j=>{if(!land[j]){lane[j]=1;for(const o of[0,1,-1,GW,-GW])if(!land[j+o]&&z[j+o]===7)z[j+o]=0}})}
 return{cap,land,z,ter,road,riv,lane,pos,rp,lp,rvp,reg,lake}}

const K=5,TN=['llanura','bosque','colina','bosque','llanura','nieve','ceniza','costa'],WT=[0,'montana','bosque','bosque','llanura','nieve','ceniza'],WN=['','Cumbres cerradas','Bosque cerrado','Ciénaga sin paso','Estepa sin agua','Hielo eterno','Ceniza viva'];
const wrapCell=(x,y)=>((x%GW)+GW)%GW+Math.max(0,Math.min(GH-1,y))*GW,D8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]];
let M=null;
function model(){
 if(M)return M;const w=build(),N=GW*GH,{land,z}=w,prov=new Int16Array(N).fill(-1);
 for(let i=0;i<N;i++)if(w.cap[i]&&landV((i%GW+.5)*C,((i/GW|0)+.5)*C)<=0){land[i]=0;z[i]=0}else if(w.cap[i])z[i]=0; // los polos los hiela el motor
 const at=i=>[(i%GW+.5)*C,((i/GW|0)+.5)*C],S=[],nb4=i=>{const x=i%GW,y=i/GW|0;return[wrapCell(x+1,y),wrapCell(x-1,y),y?i-GW:i,y<GH-1?i+GW:i]};
 // zonas cerradas: cada mancha es una sola provincia; las muy chicas vuelven a ser tierra común
 const seen=new Uint8Array(N),wild=[];
 for(let i=0;i<N;i++){if(seen[i]||!land[i]||!z[i])continue;const k=z[i],all=[i];seen[i]=1;for(let q=0;q<all.length;q++)for(const j of nb4(all[q]))if(!seen[j]&&land[j]&&z[j]===k){seen[j]=1;all.push(j)}if(all.length<16)all.forEach(j=>z[j]=0);else wild.push([k,all])}
 // semillas: lugares con nombre, puntos sobre los caminos y relleno
 const pts=[],far=(x,y,d)=>pts.every(p=>{let dx=Math.abs(p.x-x);dx=Math.min(dx,1440-dx);return dx*dx+(p.y-y)**2>=d*d}),open=i=>land[i]&&!z[i];
 for(const t of T){const i=w.pos[t[0]];if(t[4]==='S'||i<0)continue;const[x,y]=at(i);pts.push({x,y,i,id:t[0],name:t[1],kind:t[4],own:t[5]})}
 const ends={};pts.forEach(p=>ends[p.i]=1);
 w.rp.forEach(p=>{const L=p.length,n=Math.round(L/6.8);for(let k=1;k<n;k++){const i=p[Math.round(L*k/n)],[x,y]=at(i);if(open(i)&&far(x,y,24))pts.push({x,y,i,road:1})}});
 const r=mul(20261224);for(let t=0;t<40000;t++){const x=r()*1440,y=r()*1000,i=Math.floor(y/C)*GW+Math.floor(x/C);if(open(i)&&far(x,y,36))pts.push({x,y,i})}
 // islas sin semilla: una provincia si entra, si no son mar
 {const s=new Uint8Array(N);const own=new Set(pts.map(p=>p.i));for(let i=0;i<N;i++){if(s[i]||!open(i))continue;const all=[i];s[i]=1;for(let q=0;q<all.length;q++)for(const j of nb4(all[q]))if(!s[j]&&open(j)){s[j]=1;all.push(j)}if(all.some(j=>own.has(j)))continue;if(all.length>=18){let a=0,b=0;all.forEach(j=>{a+=j%GW;b+=j/GW|0});a/=all.length;b/=all.length;const j=all.reduce((m,j)=>Math.hypot(j%GW-a,(j/GW|0)-b)<Math.hypot(m%GW-a,(m/GW|0)-b)?j:m,all[0]),[x,y]=at(j);pts.push({x,y,i:j})}else all.forEach(j=>{z[j]=0;if(!nb4(j).some(q=>z[q]))land[j]=0})}}
 // reparto por cercanía caminando (no cruza zonas cerradas ni agua)
 const flood=()=>{prov.fill(-1);const D=new Float64Array(N).fill(1e9),q=heap();pts.forEach((p,k)=>{D[p.i]=0;prov[p.i]=k;q.push([0,p.i])});
 while(q.h.length){const[d,i]=q.pop();if(d>D[i])continue;const x=i%GW,y=i/GW|0;for(const[a,b,c]of D8){if(y+b<0||y+b>=GH)continue;const j=wrapCell(x+a,y+b);if(!open(j))continue;const n=d+c*(.75+.5*vn(j%GW/3+9,(j/GW|0)/3));if(n<D[j]){D[j]=n;prov[j]=prov[i];q.push([n,j])}}}};flood();
 for(let t=0;t<6;t++){const n=new Int32Array(pts.length);for(const p of prov)if(p>=0)n[p]++;const k=pts.filter((p,i)=>p.id||n[i]>=22);if(k.length===pts.length)break;pts.length=0;pts.push(...k);flood()} // sin provincias diminutas
 wild.forEach(([k,all])=>{let a=0,b=0;const x0=all[0]%GW;all.forEach(j=>{let u=j%GW-x0;if(u>GW/2)u-=GW;if(u<-GW/2)u+=GW;a+=u;b+=j/GW|0});a=a/all.length+x0;b/=all.length;const j=all.reduce((m,j)=>Math.hypot(j%GW-a,(j/GW|0)-b)<Math.hypot(m%GW-a,(m/GW|0)-b)?j:m,all[0]),[x,y]=at(j);all.forEach(c=>prov[c]=pts.length);pts.push({x,y,i:j,wild:k})});
 for(let i=0;i<N;i++)if(land[i]&&prov[i]<0)land[i]=0;
 const byId={};pts.forEach((p,k)=>{if(p.id)byId[p.id]=k});
 // tramos de camino entre provincias vecinas y a qué par de lugares pertenecen
 const E=new Map(),links=[];let ri=0;for(const e of R){const[a,b]=e.replace('!','').split(' ');const p=w.rp.find(p=>p[0]===w.pos[a]&&p[p.length-1]===w.pos[b]);if(!p)continue;const seq=[];for(const i of p){const k=prov[i];if(k>=0&&!pts[k].wild&&seq[seq.length-1]!==k)seq.push(k)}links.push({a,b,seq});for(let k=1;k<seq.length;k++){const u=Math.min(seq[k-1],seq[k]),v=Math.max(seq[k-1],seq[k]);if(u!==v)E.set(u+'-'+v,[u,v])}}
 return M={w,land,z,prov,pts,byId,edges:E,links}}
// ¿tierra en este punto? (coordenadas del juego). Lejos de la orilla responde la celda; en la orilla, la forma exacta
function landAt(X,Y){const m=model(),x=X/K,y=Y/K,cx=Math.floor(x/C),cy=Math.floor(y/C);if(cy<0||cy>=GH)return-1;let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)n+=m.land[wrapCell(cx+a,cy+b)];if(!n)return-1;if(n===9)return 1;
 let v=landV(x,y);for(const[a,b,r,s]of LAKES){const e=el(x,y,a,b,r,s)+(fbm(x/14,y/14)-.5)*.9;if(e<1.4)v=Math.min(v,(e-1)*.5)}return v}
function raster(gw,gh,rs,lab){const m=model(),ids=new Int16Array(gw*gh).fill(-1),hw=(gw>>1)+2,hh=(gh>>1)+2,A=new Float32Array(hw*hh),B=new Float32Array(hw*hh);
 for(let y=0;y<hh;y++)for(let x=0;x<hw;x++){const u=x*2/rs/K,v=y*2/rs/K,i=y*hw+x;A[i]=(vn(u/13+3,v/13)-.5)*15+(vn(u/4,v/4+8)-.5)*6;B[i]=(vn(u/13+31,v/13+17)-.5)*15+(vn(u/4+12,v/4)-.5)*6}
 const s=1/rs/K/C;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;if(lab[i]<0)continue;const h=(y>>1)*hw+(x>>1),cx=x*s,cy=y*s,px=Math.floor(cx+A[h]/C*.55),py=Math.floor(cy+B[h]/C*.55);let p=m.prov[wrapCell(px,py)];
  if(p<0){const X=Math.floor(cx),Y=Math.floor(cy);p=m.prov[wrapCell(X,Y)];for(let r=1;p<0&&r<7;r++)for(let b=-r;b<=r&&p<0;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r){const q=m.prov[wrapCell(X+a,Y+b)];if(q>=0){p=q;break}}}
  ids[i]=p}return ids}
// provincias en el formato del juego: [nombre, x, y, terreno, dueño, capital, ruina, , isla, ciudad, comp, rasgo, ceniza]
function seeds(nameFor){const m=model(),used=new Set();return m.pts.map(p=>{const t=m.w.ter[p.i],reg=REG[m.w.reg[p.i]];let ter=p.wild?WT[p.wild]:TN[t];if(p.kind&&p.kind.includes('P')&&ter!=='ceniza'&&ter!=='nieve')ter='costa';if(p.id==='troll')ter='bosque';
  const real=ter==='ceniza'||ter==='nieve'?(p.wild?'montana':'colina'):ter;let name=p.name;if(!name){if(reg&&!used.has(reg[0])&&(p.wild||Math.hypot(p.x-reg[1],p.y-reg[2])<45))name=reg[0];else if(p.wild)name=WN[p.wild];else name=nameFor(ter==='nieve'?'montana':ter);if(reg&&name===reg[0])used.add(name)}
  const s=[name,Math.round(p.x*K),Math.round(p.y*K),real,'neutral',0,0,0,0,p.kind&&p.kind!=='G'&&p.kind!=='I'?1:0,0,p.wild===3||t===3?'pantano':null];p.ter=ter;s.cm=p;return s})}
const LM=2.05; // tamaño de los accidentes en el juego
const art={};let loading=null;
function load(){return loading||(loading=Promise.all([...ACC.map(a=>[a[0],'campana/img/hito-'+a[0]+'.webp']),['cerrojo','campana/img/cerrojo.webp']].map(([k,u])=>new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const f=matchMedia('(pointer: coarse)').matches?.6:1;c.width=Math.round(im.width*f);c.height=Math.round(im.height*f);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);art[k]=c;ok()};im.onerror=ok;im.src=u}))))}
const marks=()=>[...ACC.map(a=>({k:a[0],n:a[1],x:a[2]*K,y:a[3]*K,w:a[4]*LM,txt:a[8]})),{k:'cerrojo',n:'El Gran Cerrojo',x:LOCK[0]*K,y:LOCK[1]*K,w:LOCK[2]*2.4}].map(o=>{const s=art[o.k];return s&&{...o,spr:s,h:o.w*s.height/s.width}}).filter(Boolean);
let OC=null;const occ=(x,y)=>{if(!OC||!OC.length)OC=marks();for(const o of OC)if(Math.abs(x-o.x)<o.w*.5&&Math.abs(y-o.y)<o.h*.55)return true;return false};
const rivers=()=>model().w.rvp.map(p=>{let q=p.map(i=>[(i%GW+.5)*C*K,((i/GW|0)+.5)*C*K]);for(let k=0;k<4;k++)q=q.map((a,i)=>i&&i<q.length-1?[(q[i-1][0]+a[0]*2+q[i+1][0])/4,(q[i-1][1]+a[1]*2+q[i+1][1])/4]:a);const o=[];for(let i=0;i<q.length-1;i++)for(let t=0;t<4;t++)o.push([q[i][0]+(q[i+1][0]-q[i][0])*t/4,q[i][1]+(q[i+1][1]-q[i][1])*t/4]);o.push(q[q.length-1]);return o});
const caps=()=>{const o={};for(const t of T)if(t[4].includes('C'))o[t[5]]=[t[2]*K,t[3]*K];o.triton=[478*K,800*K];return o};
globalThis.CAMPGEO={W:1440*K,H:1000*K,RS:.4,MS:2.4,model,landAt,raster,seeds,load,reset(){loading=null;OC=null},marks,occ,rivers,caps,REG};
})();
