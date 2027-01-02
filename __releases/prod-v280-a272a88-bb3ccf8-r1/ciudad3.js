// «Ver ciudad» a escala real (Emiliano 2026-12-28): arma la ciudad de la partida con las piezas de 3d/ciudad (cada edificio, muro y árbol
// por separado, con su altura) y las compone en WebGL2 con sombras entre ellas, agua, campos irregulares y gente que camina.
// Lo usa ciudad.js para los reinos que ya tienen piezas (REINOS). Medidas en metros: a = derecha, b = hacia el fondo, z = arriba; en pantalla y = b*SE + z*CE.
window.CIUDAD3 = (() => {
  let temporal57;
  const V = 'v26'+(window.VALD_ASSET_REV?'&build='+window.VALD_ASSET_REV:''), REINOS = { saltmar: { dar: 1, verde: ['cipres', 'olivo', 'olivo', 'frondoso', 'frondoso'] }, aldric: {}, eldwen: { verde: ['frondoso', 'frondoso', 'pino'] }, khardun: { verde: ['pino'], nieve: 0.5, pinar: 1 }, umbral: { ceniza: 1 }, varn: {}, thalyr: { verde: ['pino', 'frondoso', 'frondoso'] }, durnhal: { verde: ['pino', 'pino', 'frondoso'], pinar: 1 }, myrr: { verde: ['cipres', 'olivo', 'olivo', 'frondoso'] }, troll: { pinar: 1, verde: ['pino', 'frondoso'] }, gnomo: {}, hada: { verde: ['frondoso'] }, centauro: { verde: ['frondoso', 'frondoso', 'olivo'] }, gigante: { verde: ['pino'], nieve: 0.8, pinar: 1 }, triton: { verde: ['frondoso', 'olivo'] } }, // dar: el palacio tiene dársena, canal y faro
    DIR = 'img/ciudad3/', K0 = 2.8, SE = Math.sin(38.3 * Math.PI / 180), CE = Math.cos(38.3 * Math.PI / 180), SOL = [-1, 0.28, 0.74], LX = SOL[0] / SOL[2], LY = SOL[1] / SOL[2], HN = Math.hypot(1, 0.28), HX = -1 / HN, HY = 0.28 / HN, H2 = Math.SQRT1_2, TAU = Math.PI * 2, AGUA = -1.5;
  const TS = 512 / 22, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const aM = (a, b) => [(a - b) * H2, (a + b) * H2], aP = (x, y) => [(x + y) * H2, (y - x) * H2]; // pantalla <-> ejes de los edificios
  let gl = null, cv = null, malo = false, ARTE = {}, P = {}, F = null;
  const espera = () => window.scheduler?.yield ? window.scheduler.yield() : new Promise(r => setTimeout(r, 0)), imagen = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no carga ' + src)); i.src = src; });

  // ---------- sombreadores ----------
  const COMUN = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
uniform sampler2D Sm;uniform vec4 sR;uniform float t,noche;uniform vec3 clima; // clima: nieve y ceniza, de 0 a 1
uniform sampler2D Bm;uniform vec4 bS;vec4 bioma(vec2 p){return bS.z>0.?texture(Bm,bS.xy+p*bS.zw):vec4(clima.xy,0.,.5);} // el bioma de cada lugar del mundo: nieve, ceniza, seco y verde
const float SE=${SE.toFixed(6)},CE=${CE.toFixed(6)};const vec2 L=vec2(${LX.toFixed(6)},${LY.toFixed(6)});
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
float som1(vec2 u,float z){return smoothstep(0.,.45,texture(Sm,u).r*62.-2.-z);}
float sombra(vec2 p,float z,float bias){vec2 u=(p-z*L-sR.xy)*sR.zw,e=sR.zw*.13;z+=bias;float a=som1(u,z);a+=som1(u+e*vec2(.9,.35),z)+som1(u+e*vec2(-.35,.9),z)+som1(u+e*vec2(-.9,-.35),z)+som1(u+e*vec2(.35,-.9),z);a+=som1(u+e*vec2(1.1,-1.5),z)+som1(u+e*vec2(1.5,1.1),z)+som1(u+e*vec2(-1.1,1.5),z)+som1(u+e*vec2(-1.5,-1.1),z);return a/9.;}
float fondo(float b,float z){return clamp(.5-(z*SE-b*CE)/900.,0.,1.);}`;
  const VS_SOMBRA = `#version 300 es
in vec2 p;in vec2 q;in vec3 r;uniform vec4 sR;out vec2 u;out vec3 zz;void main(){u=q;zz=r;gl_Position=vec4((p-sR.xy)*sR.zw*2.-1.,0.,1.);}`;
  const FS_SOMBRA2 = `#version 300 es
precision highp float;uniform sampler2D Z;in vec2 u;in vec3 zz;out vec4 o;void main(){float v=texture(Z,u).r;if(v<.003)discard;o=vec4((mix(zz.x,zz.y,(v*255.-1.)/254.)+2.)/62.);}`;
  const VS_SOMBRAR = `#version 300 es
in vec3 p;uniform vec4 sR;out float z;void main(){z=p.z;gl_Position=vec4((p.xy-p.z*vec2(${LX.toFixed(6)},${LY.toFixed(6)})-sR.xy)*sR.zw*2.-1.,0.,1.);}`, FS_SOMBRAR = `#version 300 es
precision highp float;in float z;out vec4 o;void main(){if(z<1.8)discard;o=vec4((z+2.)/62.);}`;
  const VS_RELIEVE = `#version 300 es
in vec3 p;in vec3 n;uniform vec4 cam;out vec3 w;out vec3 v;void main(){w=p;v=n;gl_Position=vec4((vec2(p.x,p.y*SE_+p.z*CE_)-cam.xy)*cam.zw,0.,1.);}`.replace('SE_', SE.toFixed(6)).replace('CE_', CE.toFixed(6));
  const FS_RELIEVE = COMUN + `
uniform sampler2DArray T;uniform vec2 org;in vec3 w;in vec3 v;layout(location=0)out vec4 o;layout(location=1)out vec4 x;
vec3 te(vec2 p,float k){return texture(T,vec3(p.x/${TS.toFixed(5)},-p.y*SE/${TS.toFixed(5)},k)).rgb;}
vec3 te2(vec2 p,float k,float n){return mix(te(p,k),te(p+vec2(8.7,17.1),k),smoothstep(.42,.58,n));}
float al(vec3 q){vec2 g=q.xy+org;return fbm(vec2(g.x*.42+q.z*.18,g.y*.42-q.z*.5))*.62+fbm(vec2(g.x*1.3+3.,g.y*1.3-q.z*1.1))*.38;}
void main(){vec2 g=w.xy+org;float z=w.z,n0=fbm(g*.03),n1=fbm(g*.12+9.),n2=fbm(g*.75);float a=smoothstep(.1,3.2,z+(n2-.5)*2.4+(n1-.5)*1.5);if(a<.02)discard;
vec4 bi=bioma(w.xy);float pe=length(v.xy);float e=.55,r0=al(w);vec2 bu=vec2(al(w+vec3(e,0.,0.))-r0,al(w+vec3(0.,e,0.))-r0)/e;float ro=smoothstep(.52,.86,pe+(n1-.5)*.55+(n2-.5)*.34+smoothstep(22.,46.,z)*.22);
vec3 N=normalize(vec3(v.xy-bu*mix(.5,2.3,ro),1.));vec3 S=normalize(vec3(-1.,.28,.74));
vec2 p=w.xy;float m0=fbm(p*.03),m1=fbm(p*.12+9.),m2=fbm(p*.75);vec3 gr=te2(p,0.,m0);gr=mix(gr,te2(p+3.,15.,m0),smoothstep(.50,.64,m1)); // el mismo pasto del suelo, para que el pie no se note
gr*=mix(vec3(1.56,1.42,1.80),vec3(1.84,1.66,2.1),smoothstep(.40,.62,m0*.6+m1*.4));gr=mix(gr,te2(p,1.,m1)*vec3(1.12,1.12,1.16),smoothstep(.55,.74,m1*.5+m0*.55+.02+(m2-.5)*.16)*.85);float v0=fbm(p*.013+9.),v1=fbm(p*.034+3.);vec3 lg=vec3(dot(gr,vec3(.3,.59,.11)));gr=mix(lg,gr,.72)*mix(vec3(.80,1.0,.84),vec3(1.05,1.0,.86),smoothstep(.36,.66,v0))*(.84+.34*v1)*(.74+.52*ns(p*.9)*ns(p*.37+5.)+.2*m2);
float ar=smoothstep(.30,.72,bi.z+(m0-.5)*.55+(m1-.5)*.22),fo=smoothstep(.62,.95,bi.w+(m0-.5)*.4+(m1-.5)*.12),pg=smoothstep(.34,.10,bi.w+(m0-.5)*.45+(m1-.5)*.2);float lz0=dot(gr,vec3(.3,.59,.11));
gr=mix(gr,gr*vec3(.60,.80,.58),fo*.85);gr=mix(gr,mix(vec3(lz0),te2(p,2.,m1),.45)*vec3(1.0,.98,.95)*(.74+.42*m1),pg*.80*smoothstep(9.,1.,z+(n1-.5)*10.));gr=mix(gr,mix(vec3(lz0)*vec3(1.42,1.16,.74),te2(p,5.,m1)*vec3(1.05,.95,.78),.5)*(.82+.30*m1+.12*m2),ar*.90);gr*=mix(vec3(1.),vec3(.80,.90,.74),smoothstep(2.,9.,z)*(1.-ar));
float es=ns(vec2(g.x*.10+g.y*.06,z*.42+n1*3.));vec3 rk=mix(vec3(.40,.365,.32),vec3(.70,.655,.585),clamp(r0*1.25-.12,0.,1.));rk=mix(rk,rk*vec3(1.10,1.0,.86),smoothstep(.4,.7,n0));rk*=.82+.30*es;rk=mix(rk,rk*vec3(1.18,1.02,.80),smoothstep(.4,.8,bi.z)*.8);
vec3 ca=mix(vec3(.60,.54,.45),vec3(.72,.66,.56),n2)*.92;vec3 k=mix(mix(gr,ca,smoothstep(.30,.62,pe+(n2-.5)*.4)*.55),rk,ro); // pasto, canto suelto y roca
float ni=z+(n1-.5)*16.+(n2-.5)*7.-pe*7.+bi.x*52.-bi.z*14.;float nv=smoothstep(33.,37.5,ni)*(1.-smoothstep(1.35,1.9,pe+(r0-.5)*.9)*.85);k=mix(k,vec3(.88,.92,.99),nv);
if(bi.y>0.){float l=dot(k,vec3(.3,.59,.11));k=mix(k,vec3(l)*vec3(.62,.56,.57),bi.y*.88);}
float di=max(dot(N,S),0.),oc=clamp(1.-v.z*2.2,.62,1.12);float s=sombra(w.xy,z,1.1);float so=di/.58*(1.-s);vec3 lu=vec3(.44,.50,.62)*oc*(.82+.18*N.z)+vec3(.62,.56,.45)*min(so,1.75);k*=lu*mix(1.,1.04,nv);
o=vec4(k*a,a);x=vec4((z+2.)/62.,0.,0.,1.)*a;gl_FragDepth=fondo(w.y,z)+.00002;}`;
  const VS_SUELO = `#version 300 es
in vec2 p;uniform vec4 cam;out vec2 w;void main(){w=cam.xy+p/cam.zw;gl_Position=vec4(p,0.,1.);}`;
  const FS_SUELO = COMUN + `
uniform sampler2D M1,M2,M3;uniform sampler2DArray T;uniform vec4 gR;in vec2 w;layout(location=0)out vec4 o;layout(location=1)out vec4 x;
vec3 te(vec2 p,float k){return texture(T,vec3(p.x/${TS.toFixed(5)},-p.y*SE/${TS.toFixed(5)},k)).rgb;}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 te2(vec2 p,float k,float n){return mix(te(p,k),te(p+vec2(8.7,17.1),k),smoothstep(.42,.58,n));}
float dW(vec2 p){return (texture(M1,(p-gR.xy)*gR.zw).r-.5)*16.;}
void main(){vec2 p=vec2(w.x,w.y/SE);vec4 bi=bioma(p);vec2 cl=bi.xy;vec2 u=(p-gR.xy)*gR.zw;vec4 a=texture(M1,u),c=texture(M2,u);float wa=(a.r-.5)*16.,mu=smoothstep(.47,.53,a.g),ms=smoothstep(.45,.85,a.g),hq=.02+1.48*ms;
float n0=fbm(p*.03),n1=fbm(p*.12+9.),n2=fbm(p*.75),n3=fbm(p*3.1);float d=a.b;
float ori=wa+(n2-.5)*1.6*(1.-ms);
vec2 p2=vec2(p.x,p.y+hq*CE/SE);float w2=dW(p2);
bool pozo=mu>.5&&wa<0.;bool playa=mu<=.5&&ori<0.;
if((pozo&&w2<-.02)||playa){vec2 q=playa?p:p2;float dd=mix(-ori,-w2,ms);float z=playa?-.05:-hq;float s=sombra(q,z,.3);if(ms>0.)s=max(s,ms*smoothstep(-.1,.3,dW(q+vec2(-2.03,.57)*ms)));
o=vec4(clamp(dd/8.,0.,1.),1.-s,ms,1.);x=vec4((z+2.)/62.,1.,0.,1.);gl_FragDepth=fondo(q.y,z);return;}
vec3 k;float z=0.,s=0.;vec2 q=p;
if(pozo){float f=clamp(wa/(wa-w2),0.,1.);z=-hq*f;q=vec2(p.x,p.y-z*CE/SE);k=te(vec2(p.x*1.6+p.y*.4,z*2.6),14.)*mix(.92,.42,smoothstep(.5,1.,f));k*=mix(vec3(1),vec3(.62,.78,.70),smoothstep(-.7,-1.25,z));s=.25;}
else{
vec3 gr=te2(p,0.,n0);gr=mix(gr,te2(p+3.,15.,n0),smoothstep(.50,.64,n1));
gr*=mix(vec3(1.56,1.42,1.80),vec3(1.84,1.66,2.1),smoothstep(.40,.62,n0*.6+n1*.4));gr=mix(gr,te2(p,1.,n1)*vec3(1.12,1.12,1.16),smoothstep(.55,.74,n1*.5+n0*.55+.02+(n2-.5)*.16)*.85);if(clima.z>0.){float v0=fbm(p*.013+9.),v1=fbm(p*.034+3.);vec3 lu=vec3(dot(gr,vec3(.3,.59,.11)));gr=mix(lu,gr,.72)*mix(vec3(.80,1.0,.84),vec3(1.05,1.0,.86),smoothstep(.36,.66,v0))*(.84+.34*v1)*(.74+.52*ns(p*.9)*ns(p*.37+5.)+.2*n2);
float ar=smoothstep(.30,.72,bi.z+(n0-.5)*.55+(n1-.5)*.22),fo=smoothstep(.62,.95,bi.w+(n0-.5)*.4+(n1-.5)*.12),pe=smoothstep(.34,.10,bi.w+(n0-.5)*.45+(n1-.5)*.2);float lz0=dot(gr,vec3(.3,.59,.11));
gr=mix(gr,gr*vec3(.60,.80,.58),fo*.85);gr=mix(gr,mix(vec3(lz0),te2(p,2.,n1),.45)*vec3(1.0,.98,.95)*(.74+.42*n1),pe*.80);gr=mix(gr,mix(vec3(lz0)*vec3(1.42,1.16,.74),te2(p,5.,n1)*vec3(1.05,.95,.78),.5)*(.82+.30*n1+.12*n2),ar*.90);} // el bioma: monte oscuro, pedregal de altura y tierra seca; de lejos: prados verdes y secos en manchas grandes, sin el moteado de cerca
vec3 ti=te2(p,2.,n1)*vec3(1.06,1.05,1.0);float m=d+(n2-.5)*.5+(n3-.5)*.22;k=mix(gr,ti,smoothstep(.30,.50,m));
float pl=smoothstep(3.2,0.,ori+(n2-.5)*2.)*(1.-mu);k=mix(k,te(p,5.),pl);k*=mix(1.,.72,smoothstep(1.1,0.,ori)*(1.-mu));
float bo=c.g*8.;if(bo>.02){float id=texture(M3,u).r*255.;if(id>.5&&id<30.){vec3 cu=id>19.5?te2(p,1.,n0):te(p,id-1.);float bb=bo+(n2-.5)*1.1;k=mix(k,ti,smoothstep(0.,.35,bb)*.8*smoothstep(.02,.45,bo));k=mix(k,cu*(.93+.14*n1),smoothstep(.55,1.0,bb));}}
float bl=(c.b-.5)*8.;vec2 lz=vec2(p.x+p.y,p.y-p.x)*.62;float pie=bl+(hs(floor(lz))-.5)*2.6+(n2-.5)*.7; // la plaza: metros hacia adentro de su borde; las losas se van salteando hasta los adoquines
vec3 ado=te2(p,3.,n1)*mix(vec3(1.02,1.0,.97),vec3(1.2,1.17,1.12),smoothstep(.35,.65,n1*.6+n0*.4));k=mix(k,ado,smoothstep(.52,.70,max(a.a,smoothstep(-3.6,-1.6,bl))+(n2-.5)*.45));
if(pie>-.1){vec3 lo=te2(p,4.,smoothstep(.45,.55,fbm(p*.21+3.)));lo*=vec3(.93,.885,.83)*(.80+.28*n1+.16*hs(floor(lz)+7.));lo=mix(lo,ado,smoothstep(.50,.72,fbm(p*.33+17.))*.42);k=mix(k*mix(1.,.72,smoothstep(-.1,0.,pie)),lo,smoothstep(.0,.10,pie));}float bq=smoothstep(.95,.85,wa)*step(0.,wa)*smoothstep(.5,.62,a.g+(n2-.5)*.25);k=mix(k,te(p*1.3,4.)*1.12,bq);
float pisado=max(smoothstep(.12,.5,d+(n2-.5)*.35),max(smoothstep(-2.,0.,bl),bq));
if(cl.y>0.){float l=dot(k,vec3(.3,.59,.11));vec3 ce=mix(vec3(l)*vec3(.92,.86,.86),vec3(.27,.25,.26)*(.75+.5*n2),.45)*(.72+.35*n1);ce=mix(ce,ce*vec3(1.5,1.05,.85),smoothstep(.62,.8,fbm(p*.4+31.))*.35);k=mix(k,ce,cl.y*mix(.92,.55,pisado));}
if(cl.x>0.){float gf=dot(k,vec3(.3,.59,.11));k=mix(k,mix(vec3(gf),k,.55)*vec3(.88,.95,1.04),cl.x*(1.-pisado));float cu=cl.x*1.5-.30+(n1-.5)*.75+(n0-.5)*1.5+(n2-.5)*.30+(n3-.5)*.34;cu=smoothstep(.34,.47,cu)*mix(1.,.16,pisado)*(1.-pl*.7);float re=fbm(p*.22+vec2(.35,-.3))-fbm(p*.22);k=mix(k,vec3(.80,.85,.93)*(.93+.06*n2+.09*n3+re*.42)*mix(vec3(.86,.92,1.),vec3(1.04,1.03,1.),smoothstep(.35,.62,fbm(p*.13+5.))),cu*.94);}
k*=mix(1.,.66,smoothstep(.35,1.,c.a));k*=.95+.1*n0;s=sombra(p,0.,.12);}
k=mix(k,k*vec3(.46,.52,.66),s);o=vec4(k,1.);x=vec4((z+2.)/62.,0.,0.,1.);gl_FragDepth=fondo(q.y,z);}`;
  const VS_PIEZA = `#version 300 es
in vec2 p;in vec2 q;in vec4 r;in vec4 e;uniform vec4 cam;out vec2 w;out vec2 u;flat out vec4 zr;flat out vec4 ex;void main(){w=p;u=q;zr=r;ex=e;gl_Position=vec4((p-cam.xy)*cam.zw,0.,1.);}`;
  const FS_PIEZA = COMUN + `
uniform sampler2D A0,D0,A1,D1;uniform float marca;in vec2 w;in vec2 u;flat in vec4 zr;flat in vec4 ex;layout(location=0)out vec4 o;layout(location=1)out vec4 x;
vec3 dat(sampler2D D,vec2 u){vec2 S=vec2(textureSize(D,0)),q=u*S-.5,f=fract(q);ivec2 i=ivec2(floor(q));vec3 a=texelFetch(D,i,0).rgb,b=texelFetch(D,i+ivec2(1,0),0).rgb,c=texelFetch(D,i+ivec2(0,1),0).rgb,d=texelFetch(D,i+ivec2(1,1),0).rgb,n=f.x<.5?(f.y<.5?a:c):(f.y<.5?b:d);float m=max(max(abs(a.r-n.r),abs(b.r-n.r)),max(abs(c.r-n.r),abs(d.r-n.r)));return m<.08?mix(mix(a,b,f.x),mix(c,d,f.x),f.y):n;}
void main(){vec4 bi=bioma(vec2(w.x,w.y/SE));vec2 cl=bi.xy;vec4 c;vec3 d;if(ex.x<.5){c=texture(A0,u,-.35);d=dat(D0,u);}else{c=texture(A1,u,-.35);d=dat(D1,u);}if(c.a<(ex.w>1.5e6?.5:.05))discard;if(ex.w>1.5e6)c/=c.a; // los tramos de muralla se tocan: sin borde blando entre ellos
float z=mix(zr.x,zr.y,d.r),b=(w.y-z*CE)/SE;float s=sombra(vec2(w.x,b),z,zr.z);vec3 k=c.rgb*mix(vec3(1.),min(1.,d.g*1.25)*vec3(.95,1.,1.10),s);
float vd=smoothstep(.0,.05,c.g-max(c.r*.97,c.b)-.012*c.a)*max(cl.x,cl.y);vd=max(vd,max(cl.x,cl.y)*smoothstep(.03,.10,c.g-c.b)*smoothstep(1.16,1.04,c.r/max(c.g,.01)));if(vd>0.){float lu=dot(k,vec3(.3,.59,.11));k=cl.x>=cl.y?mix(k,vec3(.84,.89,.97)*(.45+1.1*lu)*c.a,vd*smoothstep(.24,.50,lu+(ns(w*2.3)-.5)*.16)*.85):mix(k,lu*vec3(.80,.66,.60),vd*.88);}
{float ar=smoothstep(.35,.8,bi.z)*clima.z;if(ar>0.){float fv=smoothstep(.0,.05,c.g-max(c.r*.97,c.b)-.012*c.a),l=dot(k,vec3(.3,.59,.11));k=mix(k,l*vec3(1.25,1.10,.62),fv*ar*.6);}}
k*=ex.y;if(abs(ex.z-marca)<.4)k=k*1.12+c.a*vec3(.03,.025,.01);o=vec4(k,c.a);x=vec4((z+2.)/62.,0.,d.b,1.)*c.a;if(ex.w<9e5){b=ex.w;z=(w.y-b*SE)/CE;}gl_FragDepth=fondo(b+zr.w,z)-.00022;}`; // matas y piedras: planas para el orden, así no se cortan entre sí
  const VS_COSA = `#version 300 es
in vec3 p;in vec2 q;in vec4 r;uniform vec4 cam;out vec3 w;out vec2 u;out vec4 cr;void main(){w=p;u=q;cr=r;gl_Position=vec4((vec2(p.x,p.y*SE_+p.z*CE_)-cam.xy)*cam.zw,0.,1.);}`.replace('SE_', SE.toFixed(6)).replace('CE_', CE.toFixed(6));
  const FS_COSA = COMUN + `
uniform sampler2D G,B,V;in vec3 w;in vec2 u;in vec4 cr;layout(location=0)out vec4 o;layout(location=1)out vec4 x;
void main(){float m=cr.x;vec4 c;float cuerpo=1.;float s=0.;
if(m<.5){c=cr.z>.5?texture(V,u,-.4):texture(G,u,-.4);if(c.a<.05)discard;
if(cr.w<-.5){
  // Explorador verde, ballestero bronce, arquero montado turquesa, caballero oro, clérigo marfil.
  vec3 tinte=cr.w> -1.5?vec3(.46,.91,.42):cr.w> -2.5?vec3(1.,.50,.24):cr.w> -3.5?vec3(.26,.94,1.):cr.w> -4.5?vec3(1.,.81,.28):vec3(1.,.97,.88);
  float luz=dot(c.rgb,vec3(.30,.59,.11));
  c.rgb=mix(c.rgb,tinte*min(c.a,luz*1.38+.06*c.a),.55);
}
s=sombra(w.xy,w.z,.35)*(1.-cr.y);c.rgb*=mix(vec3(1.),vec3(.60,.65,.78),s);c.rgb*=mix(vec3(1.),vec3(1.12,.88,.62),cr.y*(1.-clamp(cr.w,0.,1.))*noche);if(cr.w>1.5)c.rgb=max(c.rgb-vec3(.44,.24,.07)*noche*c.a,0.);}
else if(m<1.5){c=cr.z>.5?texture(V,u):texture(G,u);float k=c.a*.55*(1.-sombra(w.xy,0.,.12))*(1.-noche*.6);if(k<.02)discard;o=vec4(vec3(.05,.045,.09)*k,k);x=vec4(0);gl_FragDepth=fondo(w.y,.05)-.00004;return;}
else if(m<2.5){float q=u.x,r=u.y,g=smoothstep(0.,.3,q);float s1=(cos(q*7.5-r*1.2-t*4.6+cr.y)*.72+cos(q*14.+r*2.3-t*7.1+cr.y*2.)*.34)*g;c=texture(B,u,-.5);if(c.a<.05)discard;c.rgb*=.98+.40*s1;}
else if(m>8.5){float a=step(abs(u.y-.5),.5)*cr.w;o=vec4(vec3(.17,.12,.08)*a,a);x=vec4(0);gl_FragDepth=fondo(w.y,w.z)-.002;return;}
else if(m>7.5){vec2 q=(u-.5)*2.;float r=length(q);if(r>1.)discard;float l=.55+.45*dot(vec3(q.x,-q.y,sqrt(1.-r*r)),vec3(-.5,.55,.67));c=vec4(vec3(.42,.39,.35)*l*(.8+.4*ns(u*7.)),1.);o=c;x=vec4((w.z+2.)/62.,0.,0.,1.);gl_FragDepth=fondo(w.y,w.z)-.002;return;}
else if(m>6.5){float h=1.-u.y,p=abs(u.x-.5)*2.,n=fbm(vec2(u.x*2.6+cr.y*17.,u.y*2.2+t*1.9+cr.z*5.)),q=1.-abs(2.*u.x-1.+(n-.5)*h*.85)*(1.+h*h*1.3)-h*h*1.08+(n-.5)*.98;if(m>7.2){
  float eje=2.*u.x-1.+(n-.5)*(.32+h)+.18*sin(h*7.+t*4.+cr.y*9.)*h;
  float base=h-.13-.065*sin(cr.y*15.);
  q=.64-eje*eje*1.42-base*base*1.22+(n-.5)*1.48;
  q*=smoothstep(0.,.21,h)*(1.-smoothstep(.68,1.,h))*(1.-smoothstep(.62,1.,p));
}else q*=smoothstep(0.,.025,h);float a=smoothstep(.02,.34,q)*cr.w;if(a<.01)discard;vec3 k=mix(vec3(.75,.16,.03),vec3(1.,.50,.09),smoothstep(.1,.45,q));k=mix(k,vec3(1.,.88,.48),smoothstep(.45,.85,q));o=vec4(k*a,a*.86);x=vec4((w.z+2.)/62.*a,0.,a,a);gl_FragDepth=fondo(w.y,w.z)-.003;return;}
else if(m<3.5){float r=length(u-.5)*2.;float a=(1.-smoothstep(.1,1.,r+(.5-fbm(u*2.6+cr.yz*30.+vec2(0.,-t*.12)))*.9))*cr.w;if(a<.01)discard;o=vec4((cr.z>3.?vec3(.62,.54,.43):cr.z>1.5?vec3(.115,.105,.10):vec3(.86,.84,.82))*a,a);x=vec4(0);gl_FragDepth=fondo(w.y,w.z)-.004;return;}
else if(m>4.5){float a=max(0.,1.-length(u-.5)*2.);a*=a*cr.w;if(a<.01)discard;o=vec4(vec3(.62,.27,.07)*a,0.);x=vec4(0.,0.,a*.9,0.);if(cr.y>.5){vec3 k=cr.y<1.5?vec3(.10,.62,.26):cr.y<2.5?vec3(.14,.42,.78):cr.y<3.5?vec3(.52,.22,.62):vec3(.10,.56,.56);o.rgb=k*a*.8;x.b=a*.22;}gl_FragDepth=fondo(w.y,.05)-.00003;return;}
else{float a=cr.w;o=vec4(mix(vec3(.93,.92,.88),vec3(.34,.33,.34),smoothstep(.72,.95,u.x))*a,a);x=vec4(0);gl_FragDepth=0.;return;}
o=c;x=vec4((w.z+2.)/62.,0.,m<.5?cr.y:0.,1.)*c.a;gl_FragDepth=fondo(w.y,w.z)-.0004;}`;
  const FS_FINAL = COMUN + `
uniform sampler2D E,X;uniform vec4 cam;uniform vec2 res;uniform vec4 borde;uniform float arrecife;in vec2 w;out vec4 o;
vec3 luz(vec3 c,float v){vec3 n=c*vec3(.36,.47,.78);float l=dot(c,vec3(.3,.59,.11));n=mix(n,vec3(l)*vec3(.29,.40,.70),.45);return mix(c,n,noche*(1.-v));}
float nube(vec2 p){return smoothstep(.44,.70,fbm(p*.011+vec2(-t*.012,t*.004)));}
float onda(vec2 p){return fbm(p*vec2(.55,.8)+vec2(t*.10,-t*.05))*.6+fbm(p*vec2(1.5,2.1)+vec2(-t*.22,t*.13))*.4;}
void main(){vec2 u=gl_FragCoord.xy/res;vec4 c=texture(E,u),x=texture(X,u);vec3 k=c.rgb;float z=x.r*62.-2.;vec2 p=vec2(w.x,(w.y-z*CE)/SE);float v=x.b;
vec4 ce=c;float mz=0.;if(x.g>.02&&x.g<.985){vec2 px=1./res;float lo=2.,hi=-1.;vec3 kp=k;for(int i=0;i<8;i++){float an=float(i)*.785;vec2 r=u+vec2(cos(an),sin(an))*px*1.5;vec4 y=texture(X,r);if(y.g<lo){lo=y.g;kp=texture(E,r).rgb;}if(y.g>hi){hi=y.g;ce=texture(E,r);}}mz=lo<.1?1.-x.g:0.;k=kp;x.g=max(hi,.02);if(hi<.5)x.g=0.;}
vec3 kpz=k;c=ce;if(x.g>.02){float al=x.g;vec2 q=vec2(p.x,(w.y+1.5*CE)/SE);float e=.35;float o0=onda(q),ox=onda(q+vec2(e,0.))-o0,oy=onda(q+vec2(0.,e))-o0;vec2 g=vec2(ox,oy)/e;
float dd=c.r/max(al,.01)*8.,sol=c.g/max(al,.01),mu=c.b/max(al,.01);
float mar=1.-mu,gr=fbm(q*.045+vec2(t*.012,-t*.008));vec3 so=mix(vec3(.40,.50,.38),vec3(.20,.42,.40),smoothstep(0.,1.6,dd));so=mix(so,vec3(.105,.315,.335),smoothstep(1.,6.5,dd)*mix(.92,.55,mu));so=mix(so,vec3(.075,.26,.295),smoothstep(.45,.7,gr)*.55*mar*smoothstep(3.,8.,dd));so=mix(so,so*vec3(1.12,1.08,.92),smoothstep(.5,.32,gr)*.6);
so*=1.+(g.x*.30-g.y*.20)*mix(.8,.6,mu);
vec3 re=vec3(.52,.62,.62);float hit=0.;for(int i=1;i<=14;i++){if(arrecife>.5)break;float h=.32*pow(1.38,float(i))-.15;vec2 r=u+vec2(g.x*min(h,4.)*.13*cam.z,(2.*h*CE+g.y*min(h,4.)*.3)*cam.w*.5);if(r.y>.995)break;vec4 xx=texture(X,r);float zz=xx.r*62.-2.,we=xx.g<.1&&zz>-1.42?1.-smoothstep(.25+.10*h,.6+.32*h,abs(zz-h+1.5)):0.;we*=1.-hit;re=mix(re,texture(E,r).rgb*vec3(.86,.95,.95),we);hit+=we;}
float fr=(mix(.10,.20,smoothstep(0.,2.5,dd))+.24*hit)*(1.-arrecife);k=mix(so,re,fr);
vec2 ga=q*vec2(1.5,3.3)+vec2(-t*.34,t*.22);float bri=smoothstep(.46,.80,ns(ga)*ns(ga*1.9+vec2(t*.5,3.))*1.35)*smoothstep(.46,.68,fbm(q*.10+vec2(t*.03,9.)));k+=bri*vec3(.36,.33,.22)*(.15+.85*sol)*(1.-.75*noche);
k*=mix(vec3(.60,.68,.78),vec3(1.),sol);
float con=smoothstep(.0,mix(.5,.9,mu),dd);k*=mix(mix(.96,.60,mu),1.,con);
float es=(1.-mu)*smoothstep(.6,.0,abs(dd-.5-.35*sin(t*.7+q.x*.25+q.y*.2)-(o0-.5)*1.6))*smoothstep(.3,.6,ns(q*vec2(.9,1.4)+t*.15));k=mix(k,vec3(.80,.82,.72),es*.5*(1.-arrecife));
k=mix(k,kpz,mz);v=0.;}
k*=1.-.15*nube(p)*(1.-noche);float fl=.86+.14*sin(t*7.+floor(w.x*.5)*3.1)*sin(t*4.3+floor(w.x*.5));k=luz(k,v*.9);k+=v*vec3(1.,.55,.16)*(.05+.46*noche)*fl;
if(noche>.01){float r=0.;for(int i=0;i<8;i++){float a=float(i)*.785;r+=texture(X,u+vec2(cos(a)*cam.z,sin(a)*cam.w)*.7).b+texture(X,u+vec2(cos(a+.4)*cam.z,sin(a+.4)*cam.w)*1.7).b*.8;}k+=r*.085*noche*vec3(1.,.5,.16)*fl*(c.rgb*1.5+.10)*(1.-step(.5,x.g)*.6);}
vec2 vi=(u-.5)*vec2(1.,.9);k+=vec3(.040,.034,.030)*exp(-dot(k,vec3(9.)));k*=1.06;if(borde.z<=0.)k*=1.-.24*smoothstep(.36,.9,length(vi)*1.25);float al=1.;if(borde.z>0.){vec2 qb=vec2(w.x/borde.z,(w.y-borde.y)/borde.w);if(borde.x>.5){qb=abs(qb)+(fbm(w*.05)-.5)*.1;al=smoothstep(.98,.85,qb.x)*smoothstep(.98,.80,qb.y);}else{qb*=qb;al=smoothstep(1.,.78,sqrt(sqrt(dot(qb,qb)))+(fbm(w*.03)-.5)*.22);}}// El agua cubre también techos y murallas. La luz se mueve en coordenadas del mundo.
if(arrecife>.5){
  float fondo=1.-smoothstep(0.,32.,z);
  float agua=mix(.89,1.,fondo);
  vec2 uv=w*vec2(.115,.165);
  float a=ns(uv+vec2(t*.11,-t*.08)), b=ns(uv.yx*1.37+vec2(-t*.07,t*.09));
  float red=1.-smoothstep(.0,.075,abs(a-b));
  float haz=pow(.5+.5*sin(w.x*.048+w.y*.029+a*.8+t*.18),6.);
  vec3 azul=k*vec3(.42,.82,.89)+vec3(.012,.095,.135)*(1.-noche*.65);
  azul+=vec3(.22,.86,.88)*(red*.12+haz*.09)*(1.-noche*.8);
  vec2 oleaje=w*vec2(.45,1.9)+vec2(-t*.34,t*.22);
  float brillo=smoothstep(.48,.81,ns(oleaje)*ns(oleaje*1.9+vec2(t*.5,3.))*1.35);
  k=mix(k,mix(azul,vec3(.09,.31,.36)*(1.-noche*.6),.32),agua);
  k+=vec3(.28,.38,.34)*brillo*agua*(1.-.8*noche);
}
vec4 fin=vec4(k,1.);o=vec4(fin.rgb*al,al);}`;

  // ---------- arranque ----------
  function motor() { // el contexto se crea una vez; sin WebGL2, ciudad.js sigue con la vista pintada
    if (gl || malo) return !!gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: matchMedia('(pointer: coarse)').matches ? 'default' : 'high-performance', preserveDrawingBuffer: !!api.prueba });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) { malo = true; gl = null; return false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; P = {}; F = null; BIO = null; QS.length = 0; ARTE = {}; for (const k in COMUNES) delete COMUNES[k]; api.caidas = (api.caidas || 0) + 1; for (const k in TROPA) delete TROPA[k]; api.perdido = true; });
    const prog = (n, vs, fs, at, un) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(n + ' ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); } at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ' ' + gl.getProgramInfoLog(p)); const u = {}; for (const q of un) u[q] = gl.getUniformLocation(p, q); P[n] = { p, u }; };
    const c = ['Sm', 'sR', 't', 'noche', 'cam', 'clima', 'Bm', 'bS'];
    try { prog('sombra', VS_SOMBRA, FS_SOMBRA2, ['p', 'q', 'r'], ['Z', 'sR']); prog('sombraR', VS_SOMBRAR, FS_SOMBRAR, ['p'], ['sR']); prog('relieve', VS_RELIEVE, FS_RELIEVE, ['p', 'n'], [...c, 'T', 'org']); prog('suelo', VS_SUELO, FS_SUELO, ['p'], [...c, 'M1', 'M2', 'M3', 'T', 'gR']); prog('pieza', VS_PIEZA, FS_PIEZA, ['p', 'q', 'r', 'e'], [...c, 'A0', 'D0', 'A1', 'D1', 'marca']); prog('cosa', VS_COSA, FS_COSA, ['p', 'q', 'r'], [...c, 'G', 'B', 'V']); prog('final', VS_SUELO, FS_FINAL, ['p'], [...c, 'E', 'X', 'res', 'borde', 'arrecife']); }
    catch (e) { console.error(e); malo = true; gl = null; return false; }
    const b = gl.createBuffer(), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); P.tri = v; return true;
  }
  const NU = { Sm: 0, M1: 1, M2: 2, M3: 3, T: 4, A0: 5, D0: 6, A1: 7, D1: 8, G: 9, B: 10, E: 11, X: 12, Z: 13, V: 14, Bm: 13 };
  function textura(im, o = {}) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (im.w) gl.texImage2D(gl.TEXTURE_2D, 0, o.uno ? gl.R8 : gl.RGBA8, im.w, im.h, 0, o.uno ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, im.d || null); else gl.texImage2D(gl.TEXTURE_2D, 0, o.uno ? gl.R8 : gl.RGBA8, o.uno ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, im);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D); const f = o.cerca ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  // qué anda suelto en la ciudad de cada raza (figuras de 3d/ciudad/vida.py): aves = [macho, hembras], perros = los que siguen a su dueño, cerdo = el que hoza entre las casas, otra = [cuál, grupos, cuántos], campo = [cuál, cuántos, radio] de cada majada de afuera
  // W = cuánto más lugar ocupa su gente; luz = color del fuego de noche: 0 cálida, 1 verde, 2 azul, 3 violeta, 4 mar
  const GRANJA = ['gallo', 'gallina', 'gallina2'], CAMPO = [['oveja', 11, 6], ['vaca', 5, 8], ['caballo', 4, 8], ['oveja', 8, 5]], VIDA = {
    aldric: { aves: GRANJA, perros: ['perro', 'perro2'], cerdo: 'chancho' }, saltmar: { aves: GRANJA, perros: ['perro', 'gato'], cerdo: 'chancho', otra: ['gaviota', 5, 4] }, myrr: { aves: GRANJA, perros: ['galgo2', 'gato'], cerdo: 'cabra', campo: [['cabra', 9, 6], ['caballo', 5, 8], ['oveja', 9, 6], ['cabra', 6, 5]] },
    varn: { aves: GRANJA, perros: ['mastin', 'perro2'], cerdo: 'chancho' }, eldwen: { aves: ['pavo', 'pava', 'ganso'], perros: ['galgo', 'galgo2'], otra: ['conejo', 5, 3], campo: [['cierva', 7, 8], ['ciervo', 3, 8], ['caballo', 5, 8], ['cierva', 5, 7]] },
    thalyr: { aves: ['faisan', 'faisana', 'faisana'], perros: ['lobo', 'zorro'], otra: ['conejo', 5, 3], campo: [['cierva', 7, 8], ['ciervo', 3, 8], ['oveja', 9, 6], ['cierva', 5, 7]] }, khardun: { aves: GRANJA, perros: ['mastin', 'perro2'], cerdo: 'cabra', campo: [['cabra', 10, 6], ['oveja', 11, 6], ['cabra', 7, 5], ['vaca', 4, 8]] },
    durnhal: { aves: GRANJA, perros: ['mastin', 'perro'], cerdo: 'chancho', campo: [['cabra', 10, 6], ['vaca', 5, 8], ['cabra', 7, 5], ['oveja', 8, 5]] }, umbral: { aves: ['cuervo', 'cuervo', 'cuervo'], perros: ['sabueso', 'sabueso'], campo: [['espectro', 5, 8], ['cuervo', 9, 5], ['espectro', 4, 8]], luz: 1 },
    troll: { aves: GRANJA, perros: ['lobo', 'mastin'], cerdo: 'jabali', campo: [['jabali', 7, 6], ['oveja', 10, 6], ['vaca', 5, 8], ['jabali', 5, 5]], W: 1.3 }, gnomo: { aves: GRANJA, perros: ['gato', 'perro2'], otra: ['conejo', 5, 3], campo: [['cabra', 9, 6], ['oveja', 9, 6], ['conejo', 8, 5], ['cabra', 6, 5]] },
    hada: { aves: ['pava', 'ganso', 'ganso'], perros: ['zorro', 'gato'], otra: ['conejo', 7, 3], campo: [['ciervab', 7, 8], ['ciervob', 3, 8], ['conejo', 8, 5], ['ciervab', 5, 7]], W: 1.1, luz: 3 }, centauro: { aves: GRANJA, perros: ['galgo2', 'perro'], cerdo: 'cabra', campo: [['oveja', 11, 6], ['vaca', 6, 8], ['cabra', 9, 6], ['vaca', 5, 8]], W: 1.7 },
    gigante: { aves: ['ganso', 'ganso', 'ganso'], perros: ['lobo2', 'lobo'], cerdo: 'cabra', campo: [['mamut', 5, 9], ['cabra', 9, 6], ['mamut', 4, 8], ['oveja', 9, 6]], W: 1.6, luz: 2 }, triton: { aves: ['gaviota', 'cangrejo', 'cangrejo'], perros: ['foca', 'foca'], cerdo: 'tortuga', campo: [], luz: 4, sigue: 3 } };
  const CHICO = Math.min(innerWidth, innerHeight) < 600, NADA = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', COMUNES = {}; // lo que comparten todos los reinos: animales y suelos
  const baja = (f, q) => fetch(`${DIR}${f}?${V}`).then(x => { if (!x.ok) throw new Error('sin piezas ' + f); return x[q](); }), trozo = (b, c) => { const u = URL.createObjectURL(c ? b.slice(c[0], c[0] + c[1], 'image/webp') : b); return imagen(u).finally(() => URL.revokeObjectURL(u)); };
  let CM = null; function subeHoja(im, o) { // en pantallas chicas, las láminas grandes van a la mitad: se dibujan a menos de eso
    if (!o.medio || !CHICO) return textura(im, o); const c = CM = CM || document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; const g = c.getContext('2d'); g.imageSmoothingEnabled = !o.cerca; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); const t = textura(c, o); c.width = c.height = 1; return t;
  }
  // cuántos reinos quedan en memoria: los que se están viendo y, además, los últimos usados. Devuelve los que soltó
  function podar(viendo) {
    const max = CHICO ? 2 : 5, L = Object.values(ARTE).sort((a, b) => b.uso - a.uso), vivas = new Set([...viendo].map(A => A.raiz || A)), van = L.slice(max).filter(A => !vivas.has(A)); for (const A of van) { for (const q of Object.values(A.gen || {})) if (q) q.then(D => D.raiz && gl.deleteTexture(D.V)); for (const x of [...A.L, ...A.D, A.Z, A.B, A.V, A.solo ? A.G : null]) if (x) gl.deleteTexture(x); delete ARTE[A.r]; }
    const T = Object.keys(TROPA).filter(k => TROPA[k]).sort((a, b) => TROPA[b].uso - TROPA[a].uso); for (const k of T.slice(CHICO ? 4 : 10)) if (performance.now() - TROPA[k].uso > 4000) { gl.deleteTexture(TROPA[k].X); delete TROPA[k]; } return van;
  }
  const GENTES = new Set([]); // pueblos con su gente ya dibujada que todavía viven en una ciudad prestada
  async function gentes(A, g) { // las mismas piezas, con la gente de otra raza
    if (!g || g === A.r || !GENTES.has(g)) return A; const M = A.gen = A.gen || {}; if (!M[g]) M[g] = (async () => { const [GV, b] = await Promise.all([baja('fig-' + g + '.json', 'json'), baja('fig-' + g + '.webp', 'blob')]), im = await trozo(b), V = subeHoja(im, { pre: 1, mip: 1, medio: 1 }); im.src = NADA; return Object.assign(Object.create(A), { GV, V, F: Object.assign({}, A.GB.p, GV.p), raiz: A }); })().catch(e => { console.warn(e); M[g] = null; return A; }); return M[g];
  }
  // las piezas del reino: primero lo que hace falta para la tierra y los edificios; la gente y los animales vienen aparte (conGente), así el mapa aparece enseguida
  const CH = CHICO ? '-m' : '-l', CC = CHICO ? '-mc' : '-c', PIDE = {}, LISTA = {}, suelo = r => REINOS[r].suelo || 'suelo';
  const pide = (f, q) => PIDE[f] = PIDE[f] || baja(f, q).catch(e => { delete PIDE[f]; throw e; }), saca = (f, q) => pide(f, q).then(v => { delete PIDE[f]; return v; });
  function adelanta(r) { if (!ADORNOS) for (const [f, q] of [['.json', 'json'], [CC + '.bin', 'blob'], [CH + '.bin', 'blob']]) { pide('adornos' + f, q).catch(() => { }); } if (!REINOS[r] || ARTE[r] || LISTA[r]) return; for (const [f, q] of [[r + '.json', 'json'], [r + CC + '.bin', 'blob'], [r + CH + '.bin', 'blob'], ...(COMUNES[suelo(r)] ? [] : [[suelo(r) + '.webp', 'blob']])]) pide(f, q).catch(() => { }); } // se va bajando mientras se arma el mundo
  function arte(r) { if (ARTE[r]) { ARTE[r].uso = performance.now(); return Promise.resolve(ARTE[r]); } return LISTA[r] = LISTA[r] || arteBase(r).finally(() => { delete LISTA[r]; }); }
  async function arteBase(r) { // una vez por sesión; en pantallas chicas, a la mitad
    const su = suelo(r), [J, bc, bl, sb] = await Promise.all([saca(r + '.json', 'json'), saca(r + CC + '.bin', 'blob'), saca(r + CH + '.bin', 'blob'), COMUNES[su] ? null : saca(su + '.webp', 'blob')]), n = J.hojas; // las hojas de un reino viajan juntas en dos archivos
    // de a una imagen por vez, y se suelta apenas está en la placa: abiertas todas juntas, el iPhone se quedaba sin memoria
    const A = { J, L: [], D: [], r, uso: performance.now() };
    for (let i = 0; i < n; i++) { A.L.push(await hoja(bl, J.f[CH][i], { pre: 1, mip: 1 })); A.D.push(await hoja(bc, J.f[CC][i], { cerca: 1 })); }
    A.Z = await hoja(bc, J.f[CC][n], { uno: 1, cerca: 1 }); A.B = await hoja(bc, J.f[CC][n + 1], { pre: 1, mip: 1 });
    A.T = COMUNES[su] || (COMUNES[su] = await hoja(sb, null, null, im => { const c = document.createElement('canvas'); c.width = 512; c.height = 512 * 16; const g = c.getContext('2d'); for (let i = 0; i < 16; i++) g.drawImage(im, i % 4 * 512, (i >> 2) * 512, 512, 512, 0, i * 512, 512, 512);
      const T = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D_ARRAY, T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 512, 512, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(g.getImageData(0, 0, 512, 512 * 16).data.buffer)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); c.width = c.height = 1; return T; }));
    A.k = indice(J); return ARTE[r] = A;
  }
  function indice(J) { const k = {}; for (const q of Object.keys(J.p)) { const [n, v, o] = q.split('.'), a = k[n] = k[n] || []; (a[v] = a[v] || [])[o] = J.p[q]; J.p[q].n = q; } return k; } // pieza.variante.orientación
  // G3 · sólo lo que hace falta para colocar (pie y alturas del JSON del reino), sin texturas ni WebGL: el plano vive sin escena
  const JSONS = {}; function piezas(r) { if (ARTE[r]) return Promise.resolve({ J: ARTE[r].J, k: ARTE[r].k, r }); return JSONS[r] = JSONS[r] || baja(r + '.json', 'json').then(J => ({ J, k: indice(J), r })).catch(e => { delete JSONS[r]; throw e; }); }
  const hoja = (b, c, o, f) => trozo(b, c).then(async im => { const x = f ? f(im) : subeHoja(im, o); im.src = NADA; await espera(); return x; });
  function conGente(A) { return A.GV ? Promise.resolve(A) : A.pg = A.pg || (async () => { // la gente del reino y los animales
    // Nerath comparte una lámina para habitantes y fauna. No necesita animales terrestres.
    if (A.r === 'triton') {
      const [J, b] = await Promise.all([baja('nado-triton.json', 'json'), baja('nado-triton.webp', 'blob')]);
      A.G = A.V = await hoja(b, null, { pre: 1, mip: 1, medio: 1 });
      A.GB = A.GV = J;
      A.F = J.p;
      if (ARTE[A.r] !== A) gl.deleteTexture(A.V);
      return A;
    }
    const r = A.r, [B0, GV, gb, gv] = await Promise.all([baja('bichos.json', 'json'), baja('fig-' + r + '.json', 'json'), COMUNES.bichos && !VIDA[r] ? null : baja('bichos.webp', 'blob'), baja('fig-' + r + '.webp', 'blob')]); let GB = B0; A.V = await hoja(gv, null, { pre: 1, mip: 1, medio: 1 });
    let vida = null; if (VIDA[r]) try { const [J2, im2] = await Promise.all([baja(`vida-${r}.json`, 'json'), baja(`vida-${r}.webp`, 'blob').then(b => trozo(b))]); vida = { J2, im2 }; } catch (e) { console.warn('sin vida suelta', e); } // si falta, la ciudad se ve igual, sin ellas
    if (vida) A.G = await hoja(gb, null, null, im => { const { J2, im2 } = vida, c = document.createElement('canvas'), k = CHICO ? 0.5 : 1, y = im.height + 2; GB.w = Math.max(im.width, im2.width); GB.h = y + im2.height; c.width = GB.w * k; c.height = GB.h * k; const g = c.getContext('2d'); g.scale(k, k); g.drawImage(im, 0, 0); g.drawImage(im2, 0, y); im2.src = NADA;
      for (const q of Object.values(J2.p)) for (const v of q.v) if (v) for (const f of v.f) f[1] += y; Object.assign(GB.p, J2.p); const t = textura(c, { pre: 1, mip: 1 }); c.width = c.height = 1; A.solo = 1; return t; });
    else { const q = COMUNES.bichos || (COMUNES.bichos = { J: B0, t: await hoja(gb, null, { pre: 1, mip: 1, medio: 1 }) }); GB = q.J; A.G = q.t; }
    A.GB = GB; A.F = Object.assign({}, GB.p, GV.p); A.GV = GV; if (ARTE[r] !== A) for (const x of [A.V, A.solo ? A.G : null]) if (x) gl.deleteTexture(x); return A;
  })().catch(e => { A.pg = null; throw e; }); }

  // ---------- plano de la ciudad ----------
  function distancia(m, w, h, d) { // distancia de cada celda a la más cercana con m = 1 (Felzenszwalb)
    let hay = 0; for (let i = 0; i < m.length; i++) hay += m[i]; if (!hay || hay === m.length) return new Float32Array(w * h).fill(hay ? 0 : 400); // todo vacío o todo lleno: no hay nada que medir
    const f = new Float32Array(w * h), N = Math.max(w, h), v = new Int32Array(N), z = new Float32Array(N + 1), g = new Float32Array(N), INF = 1e9;
    // La máscara es binaria. Dos barridos dan la distancia vertical exacta
    // sin calcular intersecciones de parábolas en cada columna.
    for (let i = 0; i < f.length; i++) f[i] = m[i] ? 0 : i < w ? INF : f[i-w] + 1;
    for (let i = f.length - w - 1; i >= 0; i--) f[i] = Math.min(f[i], f[i+w] + 1);
    for (let i = 0; i < f.length; i++) f[i] = Math.min(INF, f[i] * f[i]);
    const paso = (o, s, n) => { let k = 0; for (let q = 0; q < n; q++) g[q] = f[o + q * s]; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s1; do { const r = v[k]; s1 = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s1 <= z[k] && --k > -1); k++; v[k] = q; z[k] = s1; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; f[o + q * s] = (q - r) * (q - r) + g[r]; } };
    for (let y = 0; y < h; y++) paso(y * w, 1, w); for (let i = 0; i < f.length; i++) f[i] = Math.min(400, Math.sqrt(f[i]) * d); return f;
  }
  // El mismo algoritmo corre en un único trabajador y en el respaldo sin Worker.
  function campoDistancia(m, w, h, d, firmado) {
    const a = distancia(m, w, h, d);
    if (firmado) {
      const b = distancia(m.map(v => v ? 0 : 1), w, h, d);
      for (let i = 0; i < a.length; i++) a[i] -= b[i];
    }
    return a;
  }
  let obrero, serie = 0;
  const pendientes = new Map();
  function sinObrero() {
    if (obrero) obrero.terminate();
    obrero = null;
    for (const resolver of pendientes.values()) resolver(null);
    pendientes.clear();
  }
  async function medirDistancia(m, w, h, d, firmado = false) {
    const local = () => campoDistancia(m, w, h, d, firmado);
    if (m.length < 32768 || obrero === null || !window.Worker) return local();
    if (!obrero) {
      const fuente = [distancia.toString(), campoDistancia.toString(),
        'onmessage = ({data}) => { const [id, ...args] = data; const a = campoDistancia(...args); postMessage([id, a], [a.buffer]); };'];
      const url = URL.createObjectURL(new Blob([fuente.join('\n')], { type: 'text/javascript' }));
      try {
        obrero = new Worker(url);
        obrero.onmessage = ({ data: [id, a] }) => {
          const resolver = pendientes.get(id);
          pendientes.delete(id);
          if (resolver) resolver(a);
        };
        obrero.onerror = e => { e.preventDefault(); sinObrero(); };
        obrero.onmessageerror = sinObrero;
      } catch { sinObrero(); return local(); }
      finally { URL.revokeObjectURL(url); }
    }
    const id = ++serie;
    // Conservar la máscara original para poder recuperar la escena si falla el trabajador.
    const a = await new Promise(resolve => {
      const timer = setTimeout(sinObrero, 8000);
      pendientes.set(id, valor => { clearTimeout(timer); resolve(valor); });
      try { obrero.postMessage([id, m, w, h, d, firmado]); } catch { sinObrero(); }
    });
    return a || local();
  }
  function curva(p, paso = 2) { // línea suave que pasa por los puntos, con pasos parejos
    const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(p[p.length - 1]); return o;
  }
  let ADORNOS = null; // faroles, piedras, trofeos y plantas de cada raza (3d/ciudad/adornos.py)
  const arteAdornos = () => ADORNOS = ADORNOS || hojaSuelta('adornos').catch(e => { ADORNOS = null; console.warn(e); return null; });
  async function hojaSuelta(cual) {
    { const ch = Math.min(innerWidth, innerHeight) < 600 ? '-m' : '-l', [J, bc, bl] = await Promise.all([['.json', 'json'], [CC + '.bin', 'blob'], [ch + '.bin', 'blob']].map(([f, q]) => saca(cual + f, q))), de = (b, c) => { const u = URL.createObjectURL(b.slice(c[0], c[0] + c[1], 'image/webp')); return imagen(u).finally(() => URL.revokeObjectURL(u)); }, [l, d, z] = await Promise.all([de(bl, J.f[ch][0]), de(bc, J.f[CC][0]), de(bc, J.f[CC][1])]);
      return { J, L: textura(l, { pre: 1, mip: 1 }), D: textura(d, { cerca: 1 }), Z: textura(z, { uno: 1, cerca: 1 }) }; }
  }
  // montañas: un solo relieve continuo. Cada cerro del mapa es una cumbre; las que están cerca se unen con filos, y el agua les talla quebradas.
  // Todo sale de las coordenadas del mundo, así dos cuadros vecinos dibujan la misma cordillera.
  const azar = (i, j, n) => { let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(n, 1274126177) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  const rui = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (azar(i, j, n) * (1 - f) + azar(i + 1, j, n) * f) * (1 - g) + (azar(i, j + 1, n) * (1 - f) + azar(i + 1, j + 1, n) * f) * g; };
  const TAZ = Float32Array.from({ length: 24576 }, (_, i) => azar(i, 7, 11)); // azar ya sacado, para las quebradas
  async function relieve(CA, K, C, ga, y0, y1) {
    const D = CHICO ? 2.4 : 2, w = Math.ceil(2 * ga / D) + 1, h = Math.ceil((y1 - y0) / D) + 1, N = w * h, E0 = new Float32Array(N), ox = CA.x * K, oy = -CA.y / CYM * K, H = new Float32Array(N);
    const PK = CA.cerros.map(([x, y, w0, ti, h0]) => { const k = clamp(w0 * K / 118, 0.4, 1.15), bajo = ti === 'bajo'; return { a: x * K, b: -y * K + 10, R: (bajo ? 50 : 64) * k * (0.9 + 0.25 * h0), A: (ti === 'alto' ? 56 : bajo ? 15 : 42) * Math.min(1, 0.35 + 0.65 * k) * (0.86 + 0.2 * h0), m: bajo ? 0 : 1 }; });
    const SG = []; for (let i = 0; i < PK.length; i++) for (let j = i + 1; j < PK.length; j++) { const p = PK[i], q = PK[j], l = Math.hypot(p.a - q.a, p.b - q.b); if (l > (p.R + q.R) * 0.95 || PK.some(o => o !== p && o !== q && Math.hypot(o.a - p.a, o.b - p.b) < l && Math.hypot(o.a - q.a, o.b - q.b) < l)) continue; SG.push({ p, q, l }); p.u = q.u = 1; }
    for (const p of PK) if (!p.u) SG.push({ p, q: p, l: 0 });
    // lejos de caminos, ríos, mar, ciudades y campamentos: ahí se abre un paso (más hacia el sur: una cumbre de adelante taparía el lugar)
    const lz = document.createElement('canvas'); lz.width = w; lz.height = h; const g = lz.getContext('2d', { willReadFrequently: true }); g.setTransform(1 / D, 0, 0, 1 / D, ga / D, -y0 / D); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = D * 1.5; g.lineJoin = 'round';
    for (const L of CA.vias) { g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0] * K, -q[1] * K) : g.moveTo(q[0] * K, -q[1] * K)); g.stroke(); } for (const [x, y, r] of CA.claros) { g.beginPath(); g.ellipse(x * K, -y * K - r * 0.6, r, r * 1.5, 0, 0, TAU); g.fill(); }
    for (const q of CA.rios) { g.save(); g.transform(K, 0, 0, -K / 0.62, -q.x * K, q.y * K / 0.62); g.fill(q.path); g.restore(); }
    const q = g.getImageData(0, 0, w, h).data, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = q[i * 4 + 3] > 100 ? 1 : 0; if (C.wet) for (let j = 0; j < h; j += 3) for (let i = 0; i < w; i += 3) if (C.wet((i * D - ga) / K, -(j * D + y0) / K)) for (let u = 0; u < 3 && j + u < h; u++) for (let v = 0; v < 3 && i + v < w; v++) m[(j + u) * w + i + v] = 1;
    const libre = await medirDistancia(m, w, h, D); await espera(); if (!C.seguir()) return null;
    const WA = new Float32Array(N).fill(NaN), WB = new Float32Array(N), tuerce = (k, X, Y) => { WA[k] = 20 * (rui(X / 44, Y / 44, 1) - 0.5) + 9 * (rui(X / 17, Y / 17, 2) - 0.5); WB[k] = 20 * (rui(X / 44, Y / 44, 3) - 0.5) + 9 * (rui(X / 17, Y / 17, 4) - 0.5); };
    let hay = false; const PEN = 5; for (const { p, q, l } of SG) { const R = Math.max(p.R, q.R) * 1.25 + 14, i0 = Math.max(0, Math.floor((Math.min(p.a, q.a) - R + ga) / D)), i1 = Math.min(w, Math.ceil((Math.max(p.a, q.a) + R + ga) / D)), j0 = Math.max(0, Math.floor((Math.min(p.b, q.b) - R - y0) / D)), j1 = Math.min(h, Math.ceil((Math.max(p.b, q.b) + R - y0) / D));
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = j * w + i; if (WA[k] !== WA[k]) tuerce(k, i * D - ga + ox, j * D + y0 + oy); const a = i * D - ga + WA[k], b = j * D + y0 + WB[k]; const t = l ? clamp(((a - p.a) * (q.a - p.a) + (b - p.b) * (q.b - p.b)) / (l * l), 0, 1) : 0, r = Math.hypot(a - mix(p.a, q.a, t), b - mix(p.b, q.b, t)) / mix(p.R, q.R, t); if (r >= 1.25) continue; const f = 1 - r / 1.25, mo = mix(p.m, q.m, t), v = mix(p.A, q.A, t) * (1 - 0.8 * t * (1 - t) * Math.min(1, l / 60)) * mix(f * f * (3 - 2 * f), Math.pow(f, 1.35), mo); const v2 = v / 60, v4 = v2 * v2; E0[k] += v4 * v4 * v2; hay = true; } }
    if (!hay) return null; await espera(); if (!C.seguir()) return null;
    for (let i = 0; i < N; i++) if (E0[i] > 0) { const x = i % w, y = i / w | 0, X = x * D - ga + ox, Y = y * D + y0 + oy; E0[i] = 60 * Math.pow(E0[i], 1 / PEN) * (0.80 + 0.40 * rui(X / 27, Y / 27, 5)) * ss(3, 30, libre[i]); }
    // quebradas: ondas en el sentido de la pendiente, en varias escalas (así baja el agua)
    for (let j = 1; j < h - 1; j++) { for (let i = 1; i < w - 1; i++) { const k = j * w + i, e = E0[k]; if (e < 0.4) continue; const sx = (E0[k + 1] - E0[k - 1]) / (2 * D), sy = (E0[k + w] - E0[k - w]) / (2 * D), X = i * D - ga + ox, Y = j * D + y0 + oy; let hh = 0, dx = 0, dy = 0, am = 0.5, fr = 1 / 26; const fz = ss(2, 26, e);
        for (let o = 0; o < 3; o++) { const px = X * fr, py = Y * fr, ux = (sy * 1.5 + dy * 0.7), uy = -(sx * 1.5 + dx * 0.7), ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy; let c = 0, ex = 0, ey = 0, W = 0; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const hz = ((ix + u & 63) + (iy + v & 63) * 64 + o * 4096) * 2, qx = fx - u - TAZ[hz], qy = fy - v - TAZ[hz + 1], p = Math.exp(-2 * (qx * qx + qy * qy)), g = (qx * ux + qy * uy) * TAU, sn = -Math.sin(g) * p; c += Math.cos(g) * p; ex += sn * ux; ey += sn * uy; W += p; } hh += c / W * am; dx += ex / W * am; dy += ey / W * am; am *= 0.52; fr *= 2; }
        H[k] = Math.min(58, Math.max(0, e + hh * (1.2 + e * 0.24) * fz)); } if (j % 80 === 0) { await espera(); if (!C.seguir()) return null; } }
    const I = []; for (let j = h - 2; j >= 0; j--) for (let i = 0; i < w - 1; i++) { const k = j * w + i; if (H[k] > 0.02 || H[k + 1] > 0.02 || H[k + w] > 0.02 || H[k + w + 1] > 0.02) I.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    let V;
    if(window.M57 && C.seguir.foto){
    // Conservar orden de triángulos y los mismos vecinos de la altura original.
    const indice=new Int32Array(N);
    let usados=0;
    for(const k of I)if(!indice[k])indice[k]=++usados;
    V=new Float32Array(usados*6);
    for(let r=0;r<I.length;r++){
      const k=I[r],i=k%w,j=Math.floor(k/w);
      I[r]=Math.abs(indice[k])-1;
      if(indice[k]<0)continue;
      let n=I[r]*6;
      indice[k]=-indice[k];
      const iz = H[i ? k - 1 : k], de = H[i < w - 1 ? k + 1 : k], ab = H[j ? k - w : k], ar = H[j < h - 1 ? k + w : k]; V[n++] = i * D - ga; V[n++] = j * D + y0; V[n++] = H[k]; V[n++] = (iz - de) / (2 * D); V[n++] = (ab - ar) / (2 * D); V[n++] = (iz + de + ab + ar - 4 * H[k]) / (D * D);
    }
    } else {
    V = new Float32Array(N * 6); let n = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, iz = H[i ? k - 1 : k], de = H[i < w - 1 ? k + 1 : k], ab = H[j ? k - w : k], ar = H[j < h - 1 ? k + w : k]; V[n++] = i * D - ga; V[n++] = j * D + y0; V[n++] = H[k]; V[n++] = (iz - de) / (2 * D); V[n++] = (ab - ar) / (2 * D); V[n++] = (iz + de + ab + ar - 4 * H[k]) / (D * D); }
    }
    return { V, I: new Uint32Array(I), o: [ox % 8192, oy % 8192], alto: (a, b) => { const x = clamp((a + ga) / D, 0, w - 1.001), y = clamp((b - y0) / D, 0, h - 1.001), i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * w + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + w] * (1 - u) + H[k + w + 1] * u) * v; } };
  }
  // cuánta gente vive (0 = pueblo chico, 1 = gran capital): con eso la ciudad ocupa más terreno y tiene más casas, más altas
  const poblada = p => clamp(((p.pop || 0) - 5) / 23, 0, 1);
  // G3 · plano de la ciudad: copia plana (JSON) de lo que armar ya decidió, sin cámara, LOD ni escena. Contrato en pruebas/huellas-g3.md.
  // Metros: a = derecha, b = fondo. Locales (los de citySprite): x = a/K, y = -b/K. Huella = el pie de la pieza dibujada, escalado, girado (ejes de edificio -> aP).
  function plano(o) {
    const { K, kp, PAL, E, A } = o, r3 = v => Math.round(v * 1e3) / 1e3, pM = q => [r3(q[0]), r3(q[1])], pL = q => [r3(q[0] / K), r3(-q[1] / K)];
    const caja = (ax, ay, pie, k) => [[pie[0], pie[2]], [pie[1], pie[2]], [pie[1], pie[3]], [pie[0], pie[3]]].map(([x, y]) => aP(ax + x * k, ay + y * k)); // ancla en ejes + pie·k -> metros
    const huella = (k, pieza, a, b, esc, extra) => { const [ax, ay] = aM(a, b), M = caja(ax, ay, pieza.pie, esc); return Object.assign({ k, pieza: pieza.n, pie: pieza.pie.slice(), esc, ancla: pM([a, b]), M: M.map(pM), L: M.map(pL) }, extra); };
    let centro = null;
    if (o.cap) centro = huella('palacio', A.k.palacio[0][0], PAL[0], PAL[1], kp, { reserva: [[-o.G, -o.G], [o.G, -o.G], [o.G, o.G], [-o.G, o.G]].map(q => { const e = aP(...q); return pM([PAL[0] + e[0], PAL[1] + e[1]]); }), darsena: o.dar ? o.DARS.map(pM) : null });
    else if (!o.campo) { const vs = A.k.villa, v = (o.centro || 0) % vs.length; centro = huella('villa', vs[v][0], 0, 0, 1, { variante: v, reserva: [[-15, -14], [15, -14], [15, 14], [-15, 14]].map(q => pM(aP(...q))) }); }
    const edificios = E.map(e => { const esc = e.esc || 1, [a, b] = aP(e.x - e.cx, e.y - e.cy); return huella(e.k, e.q, a, b, esc, { m: e.m ? { k: e.m.k, x: e.m.x, y: e.m.y } : null, fuera: !!e.fuera, item: [e.x, e.y, e.hx, e.hy].map(r3) }); });
    const lineas = L => L.map(P => P.map(pM));
    return { v: 1, reino: o.arte, K, kp, Rm: o.Rm, gen: o.gen, capital: !!o.cap, campo: !!o.campo, PAL: pM(PAL), rango: o.rango.map(r3), centro, edificios, calles: lineas(o.calles), caminos: lineas(o.cam), puertas: o.puertas.map(pM), muro: o.muro.map(pM) };
  }
  async function armar(p, r, C) { // r = plano del mapa (citySprite); C = { rnd, seguir, wet }
    const gen = poblada(p), K = K0 * (1 + 0.34 * gen); // metros por unidad del mapa
    // G3 · C.hueco: el mismo armado, sin WebGL ni texturas, hasta que los edificios quedan fijos; devuelve el plano (ver plano(), arriba) y no dibuja nada
    const hueco = !!C.hueco; if (!hueco && !motor()) return null; const foto = !!C.seguir.foto; let A = hueco ? await piezas(C.arte) : await arte(C.arte); if (!foto && !hueco) A = await gentes(await conGente(A), C.gente); if (!C.seguir()) return null;
    const J = A.J, rnd = C.rnd, U = (a, b) => a + rnd() * (b - a), elige = a => a[Math.floor(rnd() * a.length)], cap = !!p.capital, dar = cap && !!REINOS[C.arte].dar, B = bVer(p), m2 = q => [q[0] * K, -q[1] * K], R0 = r.R;
    const s = { m3: 1, K, gen, clima: [p.terrain === 'nieve' ? 1 : REINOS[C.arte].nieve || 0, p.terrain === 'ceniza' ? 1 : REINOS[C.arte].ceniza || 0], p, r, R: R0, SX: R0 * 1.9, SY: R0 * 1.18, OY: -R0 * 0.06, aire: r.far ? 1.32 : 1.05, px: 50, items: [], A, fijo: [], movil: [], mastil: [], humo: [], rotos: [], gente: [], pasto: [], rutas: [] };
    const CA = C.campo || null; s.CA = CA; const PV = C.prov; s.PV = PV; if (CA) s.clima = CA.clima; if (PV) { s.SX = PV.sx; s.SY = PV.sy; s.OY = 0; } // la provincia entera: bosques y caminos salen del mapa (PV.arboles, PV.caminos)
    const muro = r.outline.map(m2), puertas = r.gatePts.map(m2).filter((q, i, L) => !L.some((o, j) => j < i && Math.hypot(o[0] - q[0], o[1] - q[1]) < 26)), Rm = C.campo ? 90 : muro.reduce((q, v) => q + Math.hypot(...v), 0) / muro.length, kp = clamp(Rm / 112, 0.55, 1 + 0.16 * gen), PAL = dar ? [0, 12.5 * kp] : [0, 0];
    // rejilla
    const d = (PV && PV.d) || 0.5, ga = s.SX * K + 14, gb0 = -(s.SY - s.OY + 2) * K / SE * 1.0 - 10, gb1 = (s.SY - s.OY + 4) * K / SE + 10; s.g0 = [-ga, gb0]; const w = Math.ceil(2 * ga / d), h = Math.ceil((gb1 - gb0) / d), N = w * h, X = a => (a + ga) / d, Y = b => (b - gb0) / d; s.gw = w * d; s.gh = h * d;
    const lz = document.createElement('canvas'); lz.width = w; lz.height = h; const g = lz.getContext('2d', { willReadFrequently: true }); g.lineJoin = g.lineCap = 'round';
    const mascara = f => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / d, 0, 0, 1 / d, ga / d, -gb0 / d); g.fillStyle = g.strokeStyle = '#fff'; f(g); const q = g.getImageData(0, 0, w, h).data, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = q[i * 4 + 3] > 127 ? 1 : 0; return m; };
    const linea = (P, an) => { g.lineWidth = an; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); }, poli = P => { g.beginPath(); P.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); };
    const signo = m => medirDistancia(m, w, h, d, true);
    const suave = f => { const t = new Float32Array(N); for (let v = 0; v < 2; v++) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; t[k] = (f[k - (i > 0)] + 2 * f[k] + f[k + (i < w - 1)]) / 4; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; f[k] = (t[j ? k - w : k] + 2 * t[k] + t[j < h - 1 ? k + w : k]) / 4; } } return f; };
    const lee = (f, a, b) => { let x = clamp(X(a) - 0.5, 0, w - 1.001), y = clamp(Y(b) - 0.5, 0, h - 1.001); const i = x | 0, j = y | 0; x -= i; y -= j; const k = j * w + i; return (f[k] * (1 - x) + f[k + 1] * x) * (1 - y) + (f[k + w] * (1 - x) + f[k + w + 1] * x) * y; };
    const dentro = r.port ? (x, y, m) => r.inPort(x, y, m) : () => false, pal = (x, y) => { const q = aP(x * kp, y * kp); return [PAL[0] + q[0], PAL[1] + q[1]]; };
    const dm = CA ? new Float32Array(N).fill(400) : await signo(mascara(() => poli(muro))); await espera(); if (!C.seguir()) return null;
    // --- agua: dársena del palacio, canal, puerto y mar
    const DARS = [[-20, -25], [-20, -39], [28, -39], [39, -28], [39, 24], [25, 24], [25, -25]].map(q => pal(...q)); let canal = null, salida = null;
    const pf = puertas.reduce((a, b) => b[1] < a[1] ? b : a, puertas[0] || [0, -99]);
    if (dar) { const ini = pal(-0.2, 0), y0 = -32 * kp; void ini; let fin;
      if (r.port) { const q = m2([r.port.x, r.port.y]), e = m2([r.port.mx, r.port.my]); fin = [[(q[0]) * 0.45, y0 + (q[1] - y0) * 0.45], q, e]; }
      else { let ac = pf[0] > 0 ? pf[0] - 27 * Math.max(kp, 0.75) : pf[0] + 27 * Math.max(kp, 0.75); const yb = muro.reduce((q, v, i) => { const u = muro[(i + 1) % muro.length]; if ((v[0] - ac) * (u[0] - ac) <= 0) { const t = (ac - v[0]) / ((u[0] - v[0]) || 1e-6); return Math.min(q, mix(v[1], u[1], t)); } return q; }, 0); fin = [[ac * 0.75 - 4 * kp, mix(y0, yb, 0.42)], [ac, yb + 12], [ac, yb], [ac, yb - 14], [ac + 6, yb - 34], [ac - 6, yb - 62], [ac - 26, yb - 100]]; salida = [ac, yb]; }
      canal = curva([[-0.5, y0], [-3 * kp, -48 * kp], ...fin], 3); }
    const anc = b => salida ? mix(4.8, 13, ss(salida[1] - 10, salida[1] - 70, b)) * (b > salida[1] - 4 ? Math.max(0.8, kp) : 1) : 6;
    let mar = null; if ((p.coast || CA) && C.wet) { const q = 3, c = document.createElement('canvas'); c.width = Math.ceil(w / q); c.height = Math.ceil(h / q); const e = c.getContext('2d'), im = e.createImageData(c.width, c.height); let n = 0; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const a = (i + 0.5) * q * d - ga, b = (j + 0.5) * q * d + gb0, x = a / K, y = -b / K; if (C.wet(x, y) || dentro(x, y, 0)) { im.data[(j * c.width + i) * 4 + 3] = 255; n++; } } if (n) { e.putImageData(im, 0, 0); mar = c; } }
    const mAgua = mascara(() => { if (dar) poli(DARS); if (canal) for (let i = 1; i < canal.length; i++) { const [a, b] = canal[i]; linea([canal[i - 1], [a, b]], 2 * anc(b)); } if (CA) for (const q of CA.rios) { g.save(); g.transform(K, 0, 0, -K / 0.62, -q.x * K, q.y * K / 0.62); g.fill(q.path); g.restore(); } if (mar) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(mar, -ga, gb0, mar.width * 3 * d, mar.height * 3 * d); } });
    const hayAgua = mAgua.some(v => v), dw = hayAgua ? suave(await signo(mAgua)) : new Float32Array(N).fill(99); await espera(); if (!C.seguir()) return null;
    // --- calles y caminos
    const calles = [], cam = [], cierra = P => [...P, P[0]]; let anillo;
    if (CA) { } else if (cap && !dar) { anillo = [[0, -48], [17, -36], [36, -17], [48, 0], [36, 17], [17, 36], [0, 47], [-17, 36], [-36, 17], [-48, 0], [-36, -17], [-17, -36]].map(q => [q[0] * kp, q[1] * kp]); calles.push(curva(cierra(anillo))); }
    else if (cap) { anillo = [[12, -53], [28, -46], [62, -8], [66, 12], [46, 38], [20, 60], [-16, 60], [-42, 38], [-66, 12], [-52, -12], [-24, -42], [-12, -53]].map(q => [PAL[0] + (q[0]) * kp, PAL[1] + (q[1] - 12.5) * kp]); calles.push(curva(r.port ? anillo : cierra(anillo))); }
    else { anillo = Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * TAU) * 22, Math.sin(i / 14 * TAU) * 21]); calles.push(curva(cierra(anillo))); }
    const PTE = canal && !r.port ? canal.reduce((q, v) => Math.abs(v[1] - (PAL[1] - 65.5 * kp)) < Math.abs(q[1] - (PAL[1] - 65.5 * kp)) ? v : q) : null, seco = q => lee(dw, q[0], q[1]) > 3 || (PTE && Math.abs(q[0] - PTE[0]) < 11 && Math.abs(q[1] - PTE[1]) < 4), partes = L => L.flatMap(P => { const o = []; let t = []; for (const q of P) if (seco(q)) t.push(q); else { if (t.length > 2) o.push(t); t = []; } if (t.length > 2) o.push(t); return o; }); // el agua corta la calle, salvo en el puente
    if (!CA) { const aro = calles[0].filter(seco), cerca = (P, q) => P.reduce((a, b) => Math.hypot(b[0] - q[0], b[1] - q[1]) < Math.hypot(a[0] - q[0], a[1] - q[1]) ? b : a), an2 = curva(cierra(muro.map(q => [q[0] * 0.72, q[1] * 0.72])), 3).filter(q => lee(dw, ...q) > 5 && Math.min(...anillo.map(e => Math.hypot(e[0] - q[0], e[1] - q[1]))) > 9);
    { let t = []; for (const q of an2) { if (t.length && Math.hypot(q[0] - t[t.length - 1][0], q[1] - t[t.length - 1][1]) > 9) { if (t.length > 8) calles.push(t); t = []; } t.push(q); } if (t.length > 8) calles.push(t); }
    for (const q of puertas) { const e = cerca(aro, [q[0] * 0.6, q[1] * 0.6]), n = [q[0] * 0.86, q[1] * 0.86]; calles.push(curva([[q[0] * 1.1, q[1] * 1.1], q, n, [mix(n[0], e[0], 0.5) + U(-5, 5), mix(n[1], e[1], 0.5) + U(-4, 4)], e])); }
    for (let i = 0; i < 5; i++) { const t = (i + 0.3) / 5 * TAU, e = cerca(aro, [Math.cos(t) * Rm * 0.4, Math.sin(t) * Rm * 0.4]), f = an2.length ? cerca(an2, [Math.cos(t) * Rm * 0.7, Math.sin(t) * Rm * 0.7]) : null; if (f && lee(dw, (e[0] + f[0]) / 2, (e[1] + f[1]) / 2) > 5) calles.push(curva([e, [(e[0] + f[0]) / 2 + U(-6, 6), (e[1] + f[1]) / 2 + U(-6, 6)], f])); }
    for (const q of puertas) { const L = Math.hypot(...q); let a0 = Math.atan2(q[1], q[0]), a = a0, x = q[0] * 1.05, y = q[1] * 1.05, P = [[q[0] * 0.98, q[1] * 0.98], [x, y]]; const bend = U(-0.1, 0.1); for (let i = 0; i < 70; i++) { a = a0 + clamp(a - a0 + U(-0.16, 0.16) + bend * Math.min(1, i / 8), -0.7, 0.7); const nx = x + Math.cos(a) * 7, ny = y + Math.sin(a) * 7; if (hayAgua && lee(dw, nx, ny) < 7) { a += (a > a0 ? -1 : 1) * 0.5; a0 = a; const mx = x + Math.cos(a) * 7, my = y + Math.sin(a) * 7; if (lee(dw, mx, my) < 5) break; x = mx; y = my; } else { x = nx; y = ny; } P.push([x, y]); if (Math.abs(x) > ga || y < gb0 || y > gb1) break; } void L; if (!PV) cam.push(curva(P)); }
    }
    if (PV) for (const c of PV.caminos) { let P = c.map(m2).filter(q => lee(dm, ...q) > 6 && Math.abs(q[0]) < ga + 30 && q[1] > gb0 - 30 && q[1] < gb1 + 30); if (P.length < 2) continue; if (Math.hypot(...P[0]) > Math.hypot(...P[P.length - 1])) P.reverse(); const e = puertas.reduce((a, q) => Math.hypot(q[0] - P[0][0], q[1] - P[0][1]) < Math.hypot(a[0] - P[0][0], a[1] - P[0][1]) ? q : a, puertas[0]); if (e && Math.hypot(...P[0]) < Rm * 1.5) P = [[e[0] * 0.98, e[1] * 0.98], [e[0] * 1.16, e[1] * 1.16], ...P.filter(q => Math.hypot(...q) > Rm * 1.3)]; cam.push(curva(P)); }
    calles.splice(0, calles.length, ...partes(calles)); cam.splice(0, cam.length, ...partes(cam));
    const distanciaVias = vias => vias.length
      ? medirDistancia(mascara(() => vias.forEach(c => linea(c, 0.8))), w, h, d)
      : new Float32Array(N).fill(400);
    const [dc, dk] = await Promise.all([distanciaVias(calles), distanciaVias(cam)]); await espera(); if (!C.seguir()) return null;
    // --- cerros del mapa: cada uno en su lugar, sin tapar caminos ni agua
    s.cerros = []; const RE = CA && CA.cerros.length ? await relieve(CA, K, C, s.SX * K + 14, gb0 - 84, gb1 + 6) : null; if (!C.seguir()) return null; s.RE = RE; const alt = RE ? RE.alto : () => 0; s.alto = alt;
    // --- edificios: los del mapa, en su orden, separados a escala real
    const G = 28 * kp, solido = CA ? (() => { const m = new Uint8Array(N); if (RE) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = alt((i + 0.5) * d - ga, (j + 0.5) * d + gb0) > 1.2 ? 1 : 0; return m; })() : mascara(() => { if (cap) { if (dar) poli(DARS); poli([[-G, -G], [G, -G], [G, G], [-G, G]].map(q => { const e = aP(...q); return [PAL[0] + e[0], PAL[1] + e[1]]; })); } else poli([[-15, -14], [15, -14], [15, 14], [-15, 14]].map(q => aP(...q))); }), ds = await signo(solido), dx = ds.map((v, i) => Math.min(v, dw[i]));
    // murallas de frontera del mapa: tramos de 3,3 m contados desde el principio de la frontera, para que dos cuadros vecinos coincidan
    const FR = []; if (PV && PV.muros) for (const m of PV.muros) { const P = curva(m.pts.map(m2), 2.2), L = []; let r = 0; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0); if (!l) continue; while (r < l) { L.push([x0 + (x1 - x0) * r / l, y0 + (y1 - y0) * r / l, 0]); r += 3.3; } r -= l; } if (L.length < 3) continue; for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 2)]; L[i][2] = Math.atan2(b[1] - a[1], b[0] - a[0]); } FR.push({ L, desgaste:m.desgaste||0, nivel: m.nivel, roto: m.roto, pasos: (m.pasos || []).map(m2) }); }
    const dMu = FR.length ? await medirDistancia(mascara(() => FR.forEach(m => linea(m.L, 2))), w, h, d) : null;
    const pieza = (k, alt) => A.k[k] || A.k[alt || 'casa'], E = [];
    const nuevo = (k, a, b, m) => { const vs = pieza(k), v = Math.floor(rnd() * vs.length), o = vs[v].length > 1 && rnd() < 0.42 ? 1 : 0, q = vs[v][o]; return { k, q, a, b, m, pie: q.pie, fuera: lee(dm, a, b) > 0 }; };
    // con mucha población, las casas sueltas dejan lugar a casas de tres y cuatro plantas y a manzanas de casas pegadas, sobre todo hacia el centro
    const COMUN = /^(casa|casa2|colonos|choza|choza2|huerto|esquina|dospisos|ribera)$/, crece = (k, a, b) => { if (!A.k.alta || !COMUN.test(k) || lee(dm, a, b) > 0) return k; const c = 1.25 - 0.6 * Math.hypot(a, b) / Rm, q = rnd(); return q < gen * 0.3 * c ? 'manzana' : q < gen * 0.95 * c ? 'alta' : k; };
    for (const it of r.items) if (it.m && it.m.k !== 'centro' && it.m.k !== 'arbol') { const [a, b] = m2([it.m.x, it.m.y]), k = crece(A.k[it.m.k] ? it.m.k : 'casa', a, b); if (Math.abs(a) > ga - 14) continue; E.push(nuevo(k, a, b + 2, it.m)); }
    if (CA) for (const e of CA.edif) { const [a, b] = m2(e); if (lee(dw, a, b) > 12) E.push(nuevo(e[2], a, b, { k: e[2], x: e[0], y: e[1] })); }
    { const lv = CA ? CA.granjas : (B.prod || 0) + 2; for (let i = 0; i < lv; i++) for (let t = 0; t < 200; t++) { const a = U(-ga * 0.85, ga * 0.85), b = U(gb0 * 0.8, gb1 * 0.75); if (lee(dm, a, b) < 16 || lee(dw, a, b) < 15 || lee(dk, a, b) < 12 || (CA && !CA.siembra(a / K, -b / K)) || (dMu && lee(dMu, a, b) < 16) || E.some(e => Math.hypot(e.a - a, e.b - b) < 26)) continue; const k = ['granja', 'molino', 'granero', 'quinta', 'granja', 'molino'][i % 6]; E.push(nuevo(k, a, b, { k, x: a / K, y: -b / K })); break; } }
    const cajas = L => L.forEach(e => { const [x, y] = aM(e.a, e.b), q = e.pie; e.hx = (q[1] - q[0]) / 2; e.hy = (q[3] - q[2]) / 2; e.cx = (q[0] + q[1]) / 2; e.cy = (q[2] + q[3]) / 2; e.x = x + e.cx; e.y = y + e.cy; e.x0 = e.x; e.y0 = e.y; });
    const acomoda = async (L, vueltas) => { const gr = (f, a, b) => { const e = 0.6, x = lee(f, a + e, b) - lee(f, a - e, b), y = lee(f, a, b + e) - lee(f, a, b - e), n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
      const empuja = (e, f, sg, lim, k) => { let v = 1e9, A1, B1; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const [a, b] = aP(e.x + i * e.hx, e.y + j * e.hy), q = lee(f, a, b) * sg; if (q < v) { v = q; A1 = a; B1 = b; } } if (v >= lim) return; const [x, y] = gr(f, A1, B1), [p, q] = aM(x * sg, y * sg), m = (lim - v) * 0.6 * k; e.fx += p * m; e.fy += q * m; };
      for (let it = 0; it < vueltas; it++) { for (const e of L) { e.fx = e.fy = 0; }
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], ox = a.hx + b.hx + 0.7 - Math.abs(a.x - b.x), oy = a.hy + b.hy + 0.7 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; if (ox < oy) { const f = (ox * 0.5 + 0.05) * (a.x >= b.x ? 1 : -1); a.fx += f; b.fx -= f; } else { const f = (oy * 0.5 + 0.05) * (a.y >= b.y ? 1 : -1); a.fy += f; b.fy -= f; } }
        for (const e of L) { empuja(e, dx, 1, 3.4, it < vueltas * 0.6 ? 2.4 : 5); empuja(e, dc, 1, 2.1, 0.8); if (e.fuera) { empuja(e, dm, 1, 6.5, 1); empuja(e, dk, 1, 5, 1); } else empuja(e, dm, -1, 5.2, 1); const m = it < vueltas * 0.6 ? 0.015 : 0.003; e.x += clamp(e.fx + (e.x0 - e.x) * m, -1.5, 1.5); e.y += clamp(e.fy + (e.y0 - e.y) * m, -1.5, 1.5); }
        if (it % 40 === 39) { await espera(); if (!C.seguir()) return false; } } return true; };
    cajas(E); if (!await acomoda(E, 260)) return null;
    const cabe = (e, L, m) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const [a, b] = aP(e.x + i * e.hx, e.y + j * e.hy); if (lee(dx, a, b) < m || (!e.fuera && lee(dm, a, b) > -3.5)) return false; } for (const o of L) if (o !== e && e.hx + o.hx - Math.abs(e.x - o.x) > -m * 0.3 && e.hy + o.hy - Math.abs(e.y - o.y) > -m * 0.3) return false; return true; };
    const CASA = /^(casa|casa2|colonos|choza|choza2|huerto|esquina|comercio|casataller|ribera|alta|manzana)$/; for (let i = E.length - 1; i >= 0; i--) if (CASA.test(E[i].k) && !cabe(E[i], E, -1.6)) E.splice(i, 1);
    const area = Math.PI * Rm * Rm - (dar ? 5200 * kp * kp : cap ? 4200 * kp * kp : 900), meta = area / (235 - 60 * gen); for (let t = 0, n = E.filter(e => !e.fuera).length; t < 9000 && n < meta && !CA; t++) { const q = Math.sqrt(rnd()) * Rm * 0.95, o = rnd() * TAU, a = Math.cos(o) * q, b = Math.sin(o) * q; if (lee(dm, a, b) > -7 || lee(dc, a, b) < 5 || lee(dx, a, b) < 6) continue; const k = crece(elige(['casa', 'casa', 'casa2', 'colonos', 'esquina', 'huerto', 'comercio', 'casataller', 'dospisos']), a, b), e = nuevo(k, a, b, { k, x: a / K, y: -b / K }); cajas([e]); let c = true; for (let i = -1; i <= 1 && c; i++) for (let j = -1; j <= 1 && c; j++) { const [u, v] = aP(e.x + i * e.hx, e.y + j * e.hy); if (lee(dc, u, v) < 1.8) c = false; } if (!c || !cabe(e, E, 1.4 - 0.7 * gen)) continue; E.push(e); n++; }
    await espera(); if (!C.seguir()) return null;
    // astilleros: en la orilla que les toca en el mapa (PV.astilleros), estén en una ciudad o en el campo; las casas que estorben se corren
    const lejos0 = r.far ? r.far.pts.map(m2) : null; if (PV && A.k.astillero && hayAgua) for (const [x, y, sup, mio] of PV.astilleros || []) { const [a0, b0] = m2([x, y]); let best = null; for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const a = a0 + i * 3, b = b0 + j * 3, q = Math.hypot(i, j) * 3; if (q > 90 || Math.abs(a) > ga - 6 || b < gb0 + 6 || b > gb1 - 6) continue; const u = lee(dw, a, b); if (u < 7 || u > 15 || lee(dm, a, b) < 13) continue; const v = q + Math.abs(u - 10.5) * 1.5 + 2 * Math.max(0, 11 - lee(dk, a, b)) + 3 * alt(a, b) + (lejos0 && lejos0.some(q => (q[0] - a) ** 2 + (q[1] - b) ** 2 < 170) ? 60 : 0); if (!best || v < best[2]) best = [a, b, v]; } if (!best) continue;
      const e = nuevo('astillero', best[0], best[1], { k: 'astillero' }); cajas([e]); e.fuera = true; e.esc = sup ? 1.55 : 1.2; e.hx *= e.esc; e.hy *= e.esc; for (let i = E.length - 1; i >= 0; i--) if (Math.abs(E[i].x - e.x) < E[i].hx + e.hx && Math.abs(E[i].y - e.y) < E[i].hy + e.hy) E.splice(i, 1); if (!mio) e.m = { k: 'astillero', x, y }; E.push(e); }
    // G3 · desde acá los edificios no se mueven: lo que sigue dibuja, siembra y planta. El plano sale de este punto, igual en la escena y en el modo hueco
    // No copiar datos del plano en cada escena de mapa normal.
    if (hueco || C.qaPlano) {
      const PL = plano({ K, gen, kp, Rm, cap, campo: !!CA, PAL, G, dar, DARS, E, calles, cam, puertas, muro, A, centro: C.centro, arte: C.arte, rango: [ga, gb0, gb1] });
      if (hueco) return PL; s.plano = PL;
    }
    // --- lista de piezas a dibujar
    const dF = r.far ? await medirDistancia(mascara(() => linea([...r.far.pts, r.far.pts[0]].map(m2), 0.8)), w, h, d) : null, lejos = (a, b, m) => (!dF || lee(dF, a, b) > m) && (!dMu || lee(dMu, a, b) > Math.min(m, 5)); // la supermuralla despeja su franja sin correr lo demás
    const pon = (q, a, b, o = {}) => { if (!q) return null; if (o.verde && !lejos(a, b, o.verde)) return null; const e = { q, a, b, z: o.z || 0, k: o.k || 1, sesgo: o.sesgo || 0.35, tono: o.tono || 1, id: 0, fz: o.fz || 0, pl: o.plano || 0, mu: o.mu || 0 }; (o.movil ? s.movil : s.fijo).push(e); if (!o.sinExtra) { for (const m of q.mastil || []) { const c = aP(m[0], m[1]); s.mastil.push({ a: a + c[0] * e.k, b: b + c[1] * e.k, z: e.z + m[2] * e.k, w: (m[3] || 1.4) * e.k, f: rnd() * 9 }); } for (const m of q.humo || []) if (rnd() < 0.6) { const c = aP(m[0], m[1]); s.humo.push({ a: a + c[0] * e.k, b: b + c[1] * e.k, z: e.z + m[2] * e.k, f: rnd(), e: 0.8 + rnd() * 0.5 }); } } return e; };
    let id = 1; const item = (e, m, q, x, y, hx, hy, z) => { e.id = id; s.items.push({ m, id: id++, x, y, hx, hy, z }); };
    for (const e of E) { const [a, b] = aP(e.x - e.cx, e.y - e.cy); e.a = a; e.b = b; const ro = C.rotos && C.rotos(e.m), i = pon(e.q, a, b, { k: e.esc || 1, tono: (0.97 + rnd() * 0.06) * (ro ? 0.52 : 1) }); if (ro) s.rotos.push({ a, b, z: e.q.z[1] * 0.72, f: a * 0.37 % 1, r: Math.min(e.hx, e.hy) }); item(i, e.m, e.q, e.x, e.y, e.hx, e.hy, e.q.z[1]); if (e.k === 'molino') s.aspas = [...(s.aspas || []), { a, b, f: rnd() }]; }
    if (cap) { const e = pon(A.k.palacio[0][0], PAL[0], PAL[1], { k: kp }), [x, y] = aM(...PAL); item(e, { k: 'centro', x: 0, y: 0 }, null, x, y, 24 * kp, 24 * kp, 40 * kp); }
    if (dar) {
      const f = pal(32, 30.5); if (lee(dw, ...f) > 3) pon(A.k.faro[0][0], f[0], f[1], { k: kp }); const mu = (v, o, x, y) => pon(A.k.muelle[v][o], ...pal(x, y), { k: kp }); mu(0, 2, -14, -25); mu(0, 2, 4, -25); mu(1, 3, 23.5, 0); mu(0, 3, 25, 14);
      if (A.k.grua) { pon(A.k.grua[0][0], ...pal(-3, -26.2), { k: kp }); pon(A.k.grua[0][3], ...pal(42, -14), { k: kp }); pon(A.k.grua[0][2], ...pal(-18, -41.4), { k: kp }); }
      [[-4.5, -30.5, 0], [11, -31.5, 1], [-18, -33, 2], [31.5, -9, 3], [30, 7.5, 4], [31, 18.5, 5], [35.5, 9, 2]].forEach(([x, y, n]) => { const q = pal(x, y); pon(A.k.bote[n][0], q[0], q[1], { z: AGUA, k: kp, movil: 1 }).f = rnd() * 9; });
      if (PTE) { pon(A.k.puente[0][0], PTE[0], PTE[1]); s.puente = PTE; } }
    if (!cap && !CA) { const vs = A.k.villa, e = pon(vs[(C.centro || 0) % vs.length][0], 0, 0); item(e, { k: 'centro', x: 0, y: 0 }, null, 0, 0, 11, 9, 20); }
    // G3: huella dura del edificio central con el mismo pie que se dibuja (huellas.js); sin azar ni cámara. Queda null si huellas.js no está cargado
    s.huella = C.qaPlano && typeof HUELLAS !== 'undefined' && (cap || !CA) ? HUELLAS.centro({ capital: cap, campo: !!CA, arte: C.arte, pop: p.pop, outline: r.outline, centro: C.centro, pie: (cap ? A.k.palacio[0][0] : A.k.villa[(C.centro || 0) % A.k.villa.length][0]).pie }) : null;
    if (canal && salida) { const L = canal.filter(q => q[1] < salida[1] - 12 && q[1] > gb0 + 6); if (L.length > 6) { s.canal = L.map(q => [q[0] - anc(q[1]) * 0.34, q[1]]); [[0.45, 7, 1], [0.8, 2, 1]].forEach(([t, n, l]) => { const q = L[Math.floor(L.length * t)]; pon(A.k.bote[n][0], q[0] + l * anc(q[1]) * 0.6, q[1], { z: -0.15, movil: 1 }).f = rnd() * 9; }); s.vela = pon(A.k.bote[8][0], ...L[0], { z: -0.15, movil: 1 }); s.vela.t = 0.35; } }
    // G1: la imagen lejana recorre los mismos candidatos de botes que la escena viva y después los quita. Así gasta el mismo azar y corrales, sembrados y monte quedan donde la escena viva ya los tenía.
    else if (mar) { const b0 = [s.movil.length, s.mastil.length, s.humo.length]; let n = 0; for (let t = 0; t < 900 && n < (CA ? 2 : 7); t++) { const a = U(-ga * 0.9, ga * 0.9), b = U(gb0 * 0.85, gb1 * 0.7), q = lee(dw, a, b); if (q > -5 || lee(dm, a, b) < -Rm * 0.6 || s.movil.some(e => Math.hypot(e.a - a, e.b - b) < 17)) continue; n++; pon(A.k.bote[[0, 1, 4, 6, 8, 7, 3][n - 1]][0], a, b, { z: lee(dm, a, b) < 5 ? AGUA : -0.15, movil: 1 }).f = rnd() * 9; } if (foto) { s.movil.length = b0[0]; s.mastil.length = b0[1]; s.humo.length = b0[2]; } }
    // --- murallas
    // Ruina estática. Variación local, sin consumir el azar de edificios o cultivos.
    const cascotes = (a,b,t,borde) => {
      const dx=Math.cos(t),dy=Math.sin(t);
      for(let j=0;j<(borde?7:4);j++){
        const h=Math.sin(a*4.7+b*1.9+j*7.3), v=(j%2?1:-1)*(.55+.65*j), u=h*1.65;
        const x=a+dx*u-dy*v,y=b+dy*u+dx*v;
        if(lee(dw,x,y)<.6)continue;
        const k=(borde?2.45:1.55)*(1-.09*j+.18*h);
        pon(A.k.roca[(j+Math.floor(3+3*h))%A.k.roca.length][0],x,y,
          {k,z:alt(x,y),tono:.72+.12*h,sinExtra:true});
      }
    };
    // Bajar solo las almenas, manteniendo el ancho completo del paño.
    const desgasteU=CA?0:desgasteVisual(p);
    const gastado=(nivel,i)=>nivel>0 && (i*7+3)%11<nivel*2;
    const cinta = (M, nivel, PU, ks) => { const n = M.length, ar = M.reduce((q, v, i) => { const u = M[(i + 1) % n]; return q + v[0] * u[1] - u[0] * v[1]; }, 0), Q = ar > 0 ? M : [...M].reverse(), bajo = nivel < 3, nm = bajo ? 'murob' : 'muro', usadas = new Set(), tor = [], pu = PU.map(q => ({ q, h: 6.2, k: 'puerta' })); if (salida && ks === 1) pu.push({ q: salida, h: 8, k: 'puertaagua' });
      // donde el muro llega al agua se corta en tierra firme y remata en una torre, nunca en un tramo suelto
      const tapa = Q.map(() => []), fin = []; if (hayAgua) { const P = []; Q.forEach((a, i) => { const b = Q[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 0.6)), pt = r.port && dentro((a[0] + b[0]) / 2 / K, -(a[1] + b[1]) / 2 / K, 0.4); for (let j = 0; j < m; j++) { const t = L * (j + 0.5) / m, x = mix(a[0], b[0], (j + 0.5) / m), y = mix(a[1], b[1], (j + 0.5) / m), ab = pu.some(o => Math.hypot(o.q[0] - x, o.q[1] - y) < o.h + 1), q = lee(dw, x, y); P.push({ i, t, e: L / m, x, y, q, ab, pt, no: !ab && (pt || q < 0.4) }); } });
        const N1 = P.length, ini = P.findIndex(o => !o.no); if (ini >= 0) { const bordes = []; for (let j = 0; j < N1; j++) { if (!P[(ini + j) % N1].no) continue; let l = j, d1 = 0, pt = false; while (l < N1 && P[(ini + l) % N1].no) { const o = P[(ini + l) % N1]; d1 += o.e; pt = pt || o.pt; l++; } if (d1 < 14 && !pt) for (let z = j; z < l; z++) P[(ini + z) % N1].no = false; else bordes.push([j - 1, -1], [l, 1]); j = l; } for (const [z0, sg] of bordes) { let z = z0, m = 0; const p = () => P[((ini + z) % N1 + N1) % N1]; while (p().q < 4.2 * ks && !p().ab && !p().no && m < 12) { p().no = true; m += p().e; z += sg; } fin.push([p().x, p().y]); } for (const o of P) if (o.no) tapa[o.i].push([o.t - o.e / 2, o.t + o.e / 2]); } }
      for (const q of fin) { const o = pu.find(o => o.k === 'puerta' && Math.hypot(o.q[0] - q[0], o.q[1] - q[1]) < 9.4), l = o && (Math.hypot(q[0] - o.q[0], q[1] - o.q[1]) || 1); if (o) { q[0] = o.q[0] + (q[0] - o.q[0]) / l * 9.4; q[1] = o.q[1] + (q[1] - o.q[1]) / l * 9.4; } } // al lado de una puerta, sin montarse encima
      for (const q of fin) if (!tor.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 5) && !pu.some(o => Math.hypot(o.q[0] - q[0], o.q[1] - q[1]) < o.h)) { tor.push(q); s.remates = [...(s.remates || []), q]; pon(A.k.torrem[bajo ? 2 : 1][0], q[0], q[1], { k: ks }); }
      for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], wd = aM(...u), th = (Math.atan2(wd[1], wd[0]) + TAU) % TAU; let cor = [];
        pu.forEach((o, j) => { const t = (o.q[0] - a[0]) * u[0] + (o.q[1] - a[1]) * u[1], e = Math.hypot(o.q[0] - a[0] - u[0] * t, o.q[1] - a[1] - u[1] * t); if (t < 0 || t > L || e > 2) return; cor.push([t - o.h, t + o.h]); if (usadas.has(j)) return; usadas.add(j); const i16 = Math.round(th / TAU * 16) % 16, vs = A.k[o.k]; let q = vs[i16] && vs[i16][0]; if (!q) { let m = 99; vs.forEach((v, z) => { const f = Math.min(Math.abs(z - i16), 16 - Math.abs(z - i16)); if (f < m) { m = f; q = v[0]; } }); } pon(q, a[0] + u[0] * t, a[1] + u[1] * t); s.puertas = [...(s.puertas || []), { a: a[0] + u[0] * t, b: a[1] + u[1] * t, u, k: o.k }]; });
        const hay = cor.length; for (const [c, e] of tapa[i]) { const v = cor[cor.length - 1]; if (cor.length > hay && c - v[1] < 0.05) v[1] = e; else cor.push([c, e]); }
        cor.sort((x, y) => x[0] - y[0]); let x = 0; const roto = p.breach && i % 3 === 1; if (roto) (s.brechas = s.brechas || []).push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L * 0.22]); for (const [c, e] of [...cor, [L, L]]) { if (c - x > 0.6) { const m = Math.max(1, Math.ceil((c - x) / 3.3)); for (let j = 0; j < m; j++) { const t = x + (c - x) * (j + 0.5) / m; const bordeBrecha = Math.abs(t - L * .5) - L * .24;
          const px = a[0] + u[0]*t, py = a[1] + u[1]*t;
          if (roto && bordeBrecha < 0) {
            cascotes(px,py,Math.atan2(u[1],u[0]),bordeBrecha>-4);
            // Cascotes bajos en el paso, más altos contra los extremos.
            for (let z=0; z<3; z++) {
              const lado = U(-2.2,2.2), avance = U(-1.3,1.3);
              pon(elige(A.k.roca)[0], px + avance*u[0] - lado*u[1], py + avance*u[1] + lado*u[0],
                { k: U(.55,1.25) * (1 + Math.max(0,1+bordeBrecha/5)), tono:.83 });
            }
            continue;
          }
          const fractura = roto ? clamp(1-bordeBrecha/7,0,1) : 0;
          const desgasteLocal=gastado(desgasteU,i*17+j);
          const pieza = desgasteLocal || fractura > .45 ? 'murob' : nm;
          pon(A.k[pieza][Math.round(th / TAU * 32) % 32][0], px, py,
            { k:ks*(1-.27*fractura), mu:1, tono:desgasteLocal ? .66:1-.24*fractura });
          if(desgasteLocal || fractura>.2) cascotes(px,py,Math.atan2(u[1],u[0]),true);
           } } x = Math.max(x, e); }
        const T = (q, v) => { if (!tor.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 15.5 * ks) && !pu.some(o => Math.hypot(o.q[0] - q[0], o.q[1] - q[1]) < (o.k === 'puerta' ? 9 : 11))) { tor.push(q); pon(A.k.torrem[bajo ? 2 : v][0], q[0], q[1], { k: ks }); } }; if (lee(dw, a[0], a[1]) > 0.4 && !tapa[i].some(q => q[0] < 0.1) && !tapa[(i + n - 1) % n].some(q => q[1] > Math.hypot(a[0] - Q[(i + n - 1) % n][0], a[1] - Q[(i + n - 1) % n][1]) - 0.1)) T(a, i % 4 === 0 ? 1 : 0); if (!roto && L > 34 && !cor.length) T([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0); } };
    if (B.muro && !CA) cinta(muro, B.muro, puertas, 1); if (r.far) cinta(r.far.pts.map(m2), 5, r.far.gates.map(m2), 1.25);
    for (const { L, desgaste, nivel, roto, pasos } of FR) { // en el camino va una puerta; contra el agua, los cerros o la muralla de la ciudad, el muro remata en una torre
      // En campo ds marca relieve, no edificios. Dibujar muro sobre la ladera sin crear puertas nuevas.
      const bajo = nivel < 3, nm = bajo ? 'murob' : 'muro', ks = nivel > 5 ? 1.25 : 1, est = L.map(([a, b]) => Math.abs(a) > ga - 3 || b < gb0 + 3 || b > gb1 - 3 ? 3 : lee(dw, a, b) < 2.5 || lee(dm, a, b) < 9 ? 2 : lee(ds, a, b) < 0.5 ? (CA ? 0 : 2) : lee(dk, a, b) < 6.4 || pasos.some(q => Math.hypot(q[0] - a, q[1] - b) < 6.4) ? 1 : 0), gira = t => { const v = aM(Math.cos(t), Math.sin(t)); return (Math.atan2(v[1], v[0]) + 2 * TAU) % TAU; };
      const caido=i=>roto && Math.sin(i*.7)+Math.sin(i*1.9)>-.3;
      const torre = i => pon(A.k.torrem[bajo ? 2 : i % 4 ? 1 : 0][0], L[i][0], L[i][1], { k: ks, z:alt(L[i][0],L[i][1]) }); let u = 0;
      for (let i = 0; i < L.length; i++) { const [a, b, t] = L[i], th = gira(t);
        if (est[i] === 1) { let j = i; while (j + 1 < L.length && est[j + 1] === 1) j++; const c = (i + j) >> 1, [x, y, z] = L[c]; if (roto || j - i > 12) { if(roto) for(let g=i;g<=j;g++) cascotes(...L[g],g===i||g===j); i = j; continue; } const vs = A.k.puerta, n = Math.round(gira(z) / TAU * 16) % 16; let q = vs[n] && vs[n][0]; if (!q) { let m = 99; vs.forEach((v, e) => { const f = Math.min(Math.abs(e - n), 16 - Math.abs(e - n)); if (f < m) { m = f; q = v[0]; } }); } pon(q, x, y); s.puertas = [...(s.puertas || []), { a: x, b: y, u: [Math.cos(z), Math.sin(z)], k: 'puerta' }]; for (let e = i; e <= j; e++) if (Math.hypot(L[e][0] - x, L[e][1] - y) > 6.4) pon(A.k[nm][Math.round(gira(L[e][2]) / TAU * 32) % 32][0], L[e][0], L[e][1], { k: ks, mu: 1 }); i = j; u = 0; continue; }
        if (est[i]) { u = 0; continue; }
        const borde=roto && (caido(i-1)||caido(i+1)||est[i-1]===1||est[i+1]===1);
        if(caido(i)){
          cascotes(a,b,t,!caido(i-1)||!caido(i+1));
          // Mantener la secuencia de azar de M50 para la vegetación posterior.
          if(i%2) for(let j=0;j<4;j++) rnd();
          continue;
        }
        const tocado=gastado(desgaste,i);
        if(tocado)cascotes(a,b,t,false);
        pon(A.k[borde||tocado?'murob':nm][Math.round(th / TAU * 32) % 32][0],a,b,
          {k:ks*(borde ? .76+.12*Math.sin(i):1),mu:1,z:alt(a,b),tono:tocado ? .66 : borde ? .75:1});
        if(borde){cascotes(a,b,t,true);continue;}
        const orilla = i > 0 && est[i - 1] === 2 || i + 1 < L.length && est[i + 1] === 2 || i === 0 || i === L.length - 1; if (orilla || (i % 14 === 7 && u > 3)) { torre(i); u = 0; } u++; } }
    // --- corrales y campos
    // En fotos de campo, evitar leer del lienzo máscaras que sabemos vacías.
    // distancia() devuelve exactamente 400 en cada celda para una máscara vacía.
    const fotoCampo = window.M57 && foto && !!CA;
    const ocup = E.map(e => [e.x - e.hx, e.x + e.hx, e.y - e.hy, e.y + e.hy]);
    const dp = fotoCampo && !ocup.length && !FR.length ? new Float32Array(N).fill(400) : await medirDistancia(mascara(() => { for (const o of ocup) poli([[o[0], o[2]], [o[1], o[2]], [o[1], o[3]], [o[0], o[3]]].map(q => aP(...q))); FR.forEach(m => linea(m.L, 3)); }), w, h, d); await espera(); if (!C.seguir()) return null;
    const corr = [], afuera = (a, b, m) => lee(dm, a, b) > m + 3 && lee(dw, a, b) > m && lee(dk, a, b) > m && lee(dp, a, b) > m; for (let i = 0; A.r !== 'triton' && i < (CA ? CA.corrales : 2 + Math.min(3, B.establo || 0)); i++) for (let t = 0; t < 200; t++) { let a = U(-ga * 0.8, ga * 0.8), b = U(gb0 * 0.75, gb1 * 0.65); if (!afuera(a, b, 11) || corr.some(c => Math.hypot(c.a - a, c.b - b) < 30)) continue; const k = i && i <= (B.establo || 0) && A.r !== 'centauro' ? 'caballo' : i % 2 ? 'vaca' : 'oveja'; if (!lejos(a, b, 15)) { let q = 1; for (let m = 0; m < 80; m++) { const t2 = m * 2.4, x = a + m * 0.7 * Math.cos(t2), y = b + m * 0.7 * Math.sin(t2); if (lejos(x, y, 15) && afuera(x, y, 11) && !corr.some(c => Math.hypot(c.a - x, c.b - y) < 26)) { a = x; b = y; q = 0; break; } } if (q) break; } corr.push({ a, b, k }); pon(A.k.corral[0][0], a, b); for (let j = 0; j < (k === 'oveja' ? 10 : 5); j++) { let x = a, y = b; for (let n = 0; n < 40; n++) { const q = 6 * Math.sqrt(rnd()), o = rnd() * TAU; x = a + q * Math.cos(o); y = b + q * Math.sin(o) * 0.9; if (!estorba(x - a, y - b) && !s.pasto.some(e => Math.hypot(e.a - x, e.b - y) < (k === 'oveja' ? 1.5 : 2.6))) break; } s.pasto.push({ k, a: x, b: y, ca: a, cb: b, d: Math.floor(rnd() * 8), t: U(0, 9), f: rnd() * 8 }); } break; }
    const ce = [], idm = new Uint8Array(N), info = []; for (let t = 0; t < 1600 && ce.length < (CA ? CA.campos : 16 + (B.prod || 0) * 4) * Math.pow(K / K0, 2.4); t++) { const a = U(-ga, ga), b = U(gb0 * 0.98, gb1 * 0.98); if (lee(dm, a, b) < 16 || (CA && !CA.siembra(a / K, -b / K)) || ce.some(q => Math.hypot(q[0] - a, q[1] - b) < 46)) continue; ce.push([a, b]); }
    const CUL = { trigo: [7, 8], cebada: [9, 9], rastrojo: [10, 10], arado: [11, 12], huerta: [13, 13], vid: [14, 14], olivo: [20, 20] }; const dcf = new Float32Array(N).fill(9);
    for (const [a0, b0] of ce) { const n = 3 + Math.floor(rnd() * 3), r0 = U(28, 42), f = rnd() * 9, sem = Array.from({ length: n }, () => { const t = rnd() * TAU, q = r0 * 0.75 * Math.sqrt(rnd()); return [a0 + q * Math.cos(t), b0 + q * Math.sin(t)]; }), cu = Array.from({ length: n }, () => { const k = elige(['trigo', 'trigo', 'trigo', 'cebada', 'cebada', 'arado', 'huerta', 'vid', 'rastrojo', 'olivo']); return elige(CUL[k]); }), base = info.length; info.push(...cu); if (info.length > 250) break;
      for (let j = Math.max(0, Math.floor(Y(b0 - r0 * 1.6))); j < Math.min(h, Y(b0 + r0 * 1.6)); j++) for (let i = Math.max(0, Math.floor(X(a0 - r0 * 1.6))); i < Math.min(w, X(a0 + r0 * 1.6)); i++) { const k = j * w + i; if (idm[k]) continue; let a = (i + 0.5) * d - ga, b = (j + 0.5) * d + gb0; const a1 = a + 5 * Math.sin(b * 0.07 + 1) + 3.2 * Math.sin(a * 0.11 + b * 0.05), b1 = b + 5 * Math.sin(a * 0.08) + 3 * Math.sin(b * 0.13 + 2), th = Math.atan2(b1 - b0, a1 - a0), rr = r0 * (1 + 0.2 * Math.sin(2 * th + f) + 0.13 * Math.sin(3 * th + f * 2) + 0.07 * Math.sin(5 * th)), q = Math.hypot(a1 - a0, b1 - b0); if (q > rr) continue; let m1 = 1e9, m3 = 1e9, z = 0; for (let e = 0; e < n; e++) { const v = Math.hypot(a1 - sem[e][0], b1 - sem[e][1]); if (v < m1) { m3 = m1; m1 = v; z = e; } else if (v < m3) m3 = v; } if (dm[k] < 9 || dw[k] < 8 || dk[k] < 5 || dp[k] < 4 || (CA && ds[k] < 5) || (dF && dF[k] < 6.5) || (dMu && dMu[k] < 6.5) || corr.some(c => Math.hypot(c.a - a, c.b - b) < 10.5)) continue; idm[k] = base + z + 1; dcf[k] = Math.min((m3 - m1) / 2, rr - q); } await espera(); if (!C.seguir()) return null; }
    // Sin centros de cultivo idm queda en cero y la salida anterior era todo cero.
    if (fotoCampo && !ce.length) dcf.fill(0);
    else {
      const lin = await medirDistancia(idm.map((v, k) => v && v === idm[k + 1] && v === idm[k + w] ? 0 : 1), w, h, d); // también cuenta el borde con el campo vecino
      for (let i = 0; i < N; i++) dcf[i] = idm[i] ? Math.min(dcf[i], lin[i]) : 0;
    }
    const cultivo = (a, b) => { const v = idm[clamp(Math.floor(Y(b)), 0, h - 1) * w + clamp(Math.floor(X(a)), 0, w - 1)]; return v ? info[v - 1] : 0; };
    // --- verde
    const ladera = (a, b) => { const z = alt(a, b); return z < 24 && Math.hypot(alt(a + 2, b) - alt(a - 2, b), alt(a, b + 2) - alt(a, b - 2)) < 3.2; }; const V1 = A.k, ar = []; const planta = (a, b, L, sep, k = 1, m = 1.4) => { if (Math.abs(a) > ga || b < gb0 || b > gb1 || lee(dw, a, b) < m + 0.8 || lee(dp, a, b) < 1.6 || lee(dk, a, b) < 5 || lee(dc, a, b) < 2.8 || Math.abs(lee(dm, a, b)) < 6 || cultivo(a, b) || (lee(ds, a, b) < 3 && !(RE && ladera(a, b))) || corr.some(c => Math.hypot(c.a - a, c.b - b) < 11) || ar.some(q => (q[0] - a) ** 2 + (q[1] - b) ** 2 < sep * sep)) return false; ar.push([a, b]); const Z = PV && PV.bioma ? PV.bioma(a / K, -b / K) : null; if (Z) { const q = rnd(), seco = V1.olivo || V1.frondoso; if (Z[2] > 0.5) { if (q < 0.45 * Math.min(1, Z[2] * 1.2)) return true; L = q < 0.9 ? seco : V1.pino; } else if (Z[0] > 0.4 || Z[3] < 0.25) L = q < 0.9 ? V1.pino : V1.frondoso; else if (Z[2] > 0.25) L = q < 0.45 ? seco : L; else if (Z[3] > 0.8 && REINOS[C.arte].pinar) L = q < 0.6 ? V1.frondoso : V1.pino; } pon(elige(L)[0], a, b, { z: alt(a, b), k: k * U(0.8, 1.15), sesgo: 2.2, tono: U(0.9, 1.08), verde: 8 }); return true; };
    for (let i = 0; i < 1500; i++) { const a = U(-Rm, Rm) * 1.1, b = U(-Rm, Rm) * 1.1; if (lee(dm, a, b) < -7) planta(a, b, V1[elige(REINOS[C.arte].verde || ['frondoso', 'frondoso', 'frondoso', 'pino'])], 5.4, 0.72); }
    if (PV) for (const t of PV.arboles) { const [a0, b0] = m2(t); for (let j = 0; j < 9; j++) planta(a0 + U(-1, 1) * 13, b0 + U(-1, 1) * 15, rnd() < 0.86 ? V1[t[2]] : V1.frondoso, 4.6, 1.05); }
    { const bq = CA ? CA.monte : PV ? 0.4 : p.terrain === 'bosque' ? 2 : 1; for (let i = 0; i < 46 * bq; i++) { const a0 = U(-ga, ga), b0 = U(gb0, gb1); if (lee(dm, a0, b0) < 14) continue; const n = 2 + Math.floor(rnd() * 11), L = rnd() < (REINOS[C.arte].pinar ? 0.85 : 0.3) ? V1.pino : V1.frondoso, e = 5 + n; for (let j = 0; j < n; j++) planta(a0 + U(-e, e), b0 + U(-e, e), rnd() < 0.8 ? L : REINOS[C.arte].pinar ? V1.pino : V1.frondoso, 4.4); } }
    if (RE) for (let i = 0; i < 2600; i++) { const a = U(-ga, ga), b = U(gb0, gb1), z = alt(a, b); if (z < 1 || z > 24 || rui((a + CA.x * K) / 26, (b - CA.y / CYM * K) / 26, 8) < 0.52 || !ladera(a, b)) continue; planta(a, b, V1.pino, 4.2, 0.95); } // pinares en las faldas
    for (let j = 0; j < h; j += 3) for (let i = 0; i < w; i += 3) { const k = j * w + i, a = (i + rnd() * 3) * d - ga, b = (j + rnd() * 3) * d + gb0; if (idm[k] && dcf[k] < 1.1 && rnd() < 0.5 && Math.sin(a * 0.1) + Math.cos(b * 0.12) > -0.5) pon(elige(rnd() < 0.78 ? V1.arbusto : V1.roca)[0], a, b, { k: U(0.7, 1.3), plano: 1, verde: 5 }); }
    { const ol = []; for (let i = 0; i < 16000; i++) { const a = U(-ga, ga), b = U(gb0, gb1), c = cultivo(a, b); if (c === 20) { if (lee(dcf, a, b) > 2.4 && ol.every(q => Math.hypot(q[0] - a, q[1] - b) > 5.4)) { ol.push([a, b]); pon(elige(V1.olivo)[0], a, b, { k: U(0.8, 1.1), sesgo: 1.6, verde: 7 }); } } else if (c === 10 && rnd() < 0.02 && lee(dcf, a, b) > 3) pon(V1.parva[0][0], a, b, { k: U(0.7, 1) }); } }
    for (let i = 0; i < 920; i++) { const a = U(-ga, ga), b = U(gb0, gb1); if (cultivo(a, b) || lee(dw, a, b) < 1.6 || lee(dc, a, b) < 3 || lee(dk, a, b) < 4 || lee(dp, a, b) < 1.4 || lee(ds, a, b) < 2 || Math.abs(lee(dm, a, b)) < 3.4) continue; const Z = PV && PV.bioma ? PV.bioma(a / K, -b / K) : null; pon(elige(rnd() < (Z ? (Z[3] < 0.3 ? 0.3 : Z[2] > 0.5 ? 0.45 : 0.82) : 0.78) ? V1.arbusto : V1.roca)[0], a, b, { k: U(0.55, 1.05), plano: 1, verde: 5 }); }
    { const tr = []; for (let i = 0; i < 2600; i++) { const a = U(-Rm, Rm), b = U(-Rm, Rm), q = lee(dp, a, b); if (lee(dm, a, b) > -7 || q < 2.2 || q > 5 || lee(dc, a, b) < 3 || lee(dw, a, b) < 2 || lee(ds, a, b) < 4 || tr.concat(ar).some(e => (e[0] - a) ** 2 + (e[1] - b) ** 2 < 15)) continue; tr.push([a, b]); pon(elige(elige(V1.trasto)), a, b); }
      const AD = !CA && C.gente ? await arteAdornos() : null; if (!C.seguir()) return null; if (AD) { // lo propio de cada raza: dos en cada puerta y el resto a lo largo de las calles
        const Q = [0, 1, 2, 3].map(i => [0, 1].map(j => AD.J.p[`${C.gente}.${i}.${j}`]).filter(Boolean)).filter(q => q.length), ad = []; s.CR = AD;
        const va = (a, b, i, sep) => { if (!Q.length || lee(dm, a, b) > -4 || lee(dw, a, b) < 2.5 || lee(ds, a, b) < 3.4 || lee(dc, a, b) < 3 || lee(dp, a, b) < 1.4 || ar.some(e => (e[0] - a) ** 2 + (e[1] - b) ** 2 < 12) || tr.some(e => (e[0] - a) ** 2 + (e[1] - b) ** 2 < 5) || ad.some(e => (e[0] - a) ** 2 + (e[1] - b) ** 2 < sep * sep)) return false; ad.push([a, b]); s.cerros.push({ q: elige(Q[i % Q.length]), a, b, z: 0, k: 1.5, sesgo: 0.5, tono: 1, id: 0, fz: 0, pl: 0, mu: 0, rx: 1.5, ry: 1.5 }); return true; };
        for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6 + 0.26, e = [0, 1, 0, 2, 0, 3][i % 6]; for (let q = 8; q < Rm * 0.7; q += 1.2) if (va(Math.cos(t) * q, Math.sin(t) * q, e, 7)) break; } // la ronda alrededor del palacio
        for (const q of puertas) { const l = Math.hypot(...q), n = [-q[1] / l, q[0] / l], i = rnd() < 0.5 ? 0 : 3; for (const e of [-1, 1]) for (let j = 0; j < 14; j++) { const f = 1 - (9 + j * 1.5) / l, o = e * (4.6 + (j % 3) * 0.8); if (va(q[0] * f + n[0] * o, q[1] * f + n[1] * o, i, 5)) break; } }
        for (let i = 0, n = 0; i < 5000 && n < Rm * 0.5; i++) { const a = U(-Rm, Rm), b = U(-Rm, Rm), q = lee(dc, a, b); if (q > 5.5 && !(lee(ds, a, b) < 6.5)) continue; if (va(a, b, n, 15)) n++; }
      } }
    await espera(); if (!C.seguir()) return null;
    // --- lo que lee el suelo
    // En campo dm vale 400. Sólo se consulta dz dentro de la ciudad (dm < 0).
    const dz = fotoCampo ? null : await medirDistancia(mascara(() => { for (const o of E) if (/^(plaza|mercado|templo|academia)$/.test(o.k) || (o.m && o.m.k === 'centro')) poli([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => aP(o.x + i * o.hx, o.y + j * o.hy))); }), w, h, d); // los patios de piedra se rodean de adoquines
    if(fotoCampo){
    const t1=new Uint8Array(N*4),t2=new Uint8Array(N*2),t3=new Uint8Array(N);
    for(let i=0;i<N;i++){
      const j=i*4;
      t1[j]=clamp(dw[i]/16+0.5,0,1)*255;
      t1[j+2]=Math.max(1-ss(1.6,4.2,dc[i]),1-ss(2.2,5,dk[i]),0.62*(1-ss(0,3,dp[i])),0)*255;
      t1[j+3]=(1-ss(1.4,3.2,dc[i]))*255;
      t2[i*2]=clamp(dcf[i]/8,0,1)*255;
      if(dp[i]<7)t2[i*2+1]=(dp[i]<0.1?1:Math.exp(-dp[i]/1.1))*255;
      if(idm[i])t3[i]=info[idm[i]-1];
    }
    if(ce.length) for (let v = 0; v < 2; v++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; if (!t3[k]) { const q = t3[k - 1] || t3[k + 1] || t3[k - w] || t3[k + w]; if (q) t3[k] = q; } }
      // Los dos canales omitidos son cero en campo. Reutilizar sólo durante la subida.
      const tmp=temporal57?.length===N*4?temporal57:(temporal57=new Uint8Array(N*4));
      for(let i=0;i<N;i++){tmp[4*i+1]=t2[2*i];tmp[4*i+3]=t2[2*i+1]}
      s.M1=textura({w,h,d:t1});s.M2=textura({w,h,d:tmp});s.M3=textura({w,h,d:t3},{uno:1,cerca:1});
    }else{
    const t1 = new Uint8Array(N * 4), t2 = new Uint8Array(N * 4), t3 = new Uint8Array(N); for (let i = 0; i < N; i++) { const mu = Math.abs(dm[i]), patio = 0.62 * (1 - ss(0, 3, dp[i])), z = Math.max(1 - ss(1.6, 4.2, dc[i]), 1 - ss(2.2, 5, dk[i]), patio, 0.42 * (1 - ss(-6, 3, dm[i])), B.muro && !CA ? 1 - ss(2, 6, mu) : 0, cap || CA ? 0 : 0.8 * (1 - ss(2, 9, ds[i])), corr.length ? 0 : 0);
      t1[i * 4] = clamp(dw[i] / 16 + 0.5, 0, 1) * 255; t1[i * 4 + 1] = clamp(1 - dm[i] / 10, 0, 1) * 255; // muelle de piedra junto a la ciudad; afuera baja de a poco hasta la playa
      t1[i * 4 + 2] = z * 255; t1[i * 4 + 3] = Math.max(1 - ss(1.4, 3.2, dc[i]), dm[i] < 0 ? 1 - ss(1.4, 3.6, dz[i]) : 0) * 255; t2[i * 4 + 1] = clamp(dcf[i] / 8, 0, 1) * 255; t2[i * 4 + 2] = CA ? 0 : clamp((dar ? Math.min(6.5 - dw[i], -dm[i], 8 - ds[i]) : (cap ? 6 : 1) - ds[i]) / 8 + 0.5, 0, 1) * 255; t2[i * 4 + 3] = (dp[i] < 0.1 ? 1 : Math.exp(-dp[i] / 1.1)) * (B.muro && !CA && mu < 2.5 ? 1 : 1) * 255; t3[i] = idm[i] ? info[idm[i] - 1] : 0; }
    for (let v = 0; v < 2; v++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; if (!t3[k]) { const q = t3[k - 1] || t3[k + 1] || t3[k - w] || t3[k + w]; if (q) t3[k] = q; } }
    s.M1 = textura({ w, h, d: t1 }); s.M2 = textura({ w, h, d: t2 }); s.M3 = textura({ w, h, d: t3 }, { uno: 1, cerca: 1 });
    }
    s.poblar = { calles, cam, arboles: ar, cultivo, dcf: (a, b) => lee(dcf, a, b), firme: (a, b) => lee(dw, a, b) > 1.2 && lee(dp, a, b) > 0.9 && (CA ? alt(a, b) < 5 : lee(ds, a, b) > 0.8), libre: (a, b) => lee(dw, a, b) > 1.2 && lee(dp, a, b) > 0.5 && (CA ? alt(a, b) < 5 : lee(ds, a, b) > 0.8) && !cultivo(a, b), E, puertas, PAL, kp, cap, dw: (a, b) => lee(dw, a, b), dm: (a, b) => lee(dm, a, b), dc: (a, b) => lee(dc, a, b), dk: (a, b) => lee(dk, a, b), rnd, Rm, ga, gb0, gb1, PV };
    // ¿hay algo macizo ahí? Edificios, cerros y murallas; en las puertas y en las brechas se pasa
    const PU = s.puertas || [], BR = [...(s.brechas || []), ...FR.filter(m => m.roto).flatMap(m => m.L.map(q => [q[0], q[1], 4]))], CM = B.muro && !CA;
    s.poblar.enPuerta = (a, b, m = 0) => PU.some(q => { const x = a - q.a, y = b - q.b, h = Math.hypot(...q.u) || 1, u = (x * q.u[0] + y * q.u[1]) / h, v = (x * q.u[1] - y * q.u[0]) / h; return Math.abs(u) < 2.3 + m && Math.abs(v) < 6.5 + m; });
    s.poblar.pisa = (a, b) => ((CM && Math.abs(lee(dm, a, b)) < 1.7) || (dF && lee(dF, a, b) < 2) || lee(dp, a, b) < 0.45 || corr.some(q => (q.a - a) ** 2 + (q.b - b) ** 2 < 64) || (!CA && s.cerros.some(q => (q.a - a) ** 2 + (q.b - b) ** 2 < 1.7)) || (lee(ds, a, b) < 0.45 && lee(dm, a, b) < 0) ) && !s.poblar.enPuerta(a, b) && !BR.some(q => Math.hypot(q[0] - a, q[1] - b) < q[2]);
    s.foto = foto; if (foto) s.quietos = s.charlas = s.puestos = s.red = s.aves = []; else vida(s); subir(s, foto); return s;
  }

  // ---------- gente, animales y carretas ----------
  const estorba = (a, b) => Math.hypot(a, b) > 6.4 || [[3.5, 0.14, 2.7], [-1.13, 3.39, 1.9], [3.25, 2.97, 1.8]].some(q => Math.hypot(a - q[0], b - q[1]) < q[2]); // parva, bebedero y pesebre del corral
  const PASEO = ['criada', 'changarin', 'viajero', 'mercader', 'labriego', 'aldeana', 'viejo', 'chico', 'guardia', 'criada', 'labriego'], VEL = { viejo: 0.62, chico: 1.25, mercader: 0.85, guardia: 0.95, changarin: 1.05 }, TIRO = 2.75;
  function vida(s) {
    const o = s.poblar, G = s.A.F, rnd = o.rnd, U = (a, b) => a + rnd() * (b - a), elige = a => a[Math.floor(rnd() * a.length)], lin = P => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, l, L: l[l.length - 1] }; };
    const dentro = o.calles.map(lin), afuera = o.cam.map(lin), red = [...dentro, ...afuera], tot = dentro.reduce((q, c) => q + c.L, 0); s.red = red; s.quietos = []; s.charlas = []; s.puestos = []; s.tropa = null;
    const camina = (c, k, x = {}) => { const e = Object.assign({ k, c, i: rnd() * c.L, d: rnd() < 0.5 ? 1 : -1, lat: U(-1.5, 1.5), v: (VEL[k] || 0.85) * U(0.85, 1.15), f: rnd() * 12, n: rnd() }, x), q = punto(e.c, e.i, e.lat * e.d); e.a = q[0]; e.b = q[1]; e.da = q[2] * e.d; e.db = q[3] * e.d; e.dl = 0; e.fr = 1; e.dir = rumbo(e.da, e.db); s.gente.push(e); return e; };
    const peso = L => { let t = rnd() * L.reduce((q, c) => q + c.L, 0); for (const c of L) if ((t -= c.L) < 0) return c; return L[0]; };
    const n = s.CA ? 0 : clamp(Math.round(tot / 9 * (1 + 0.6 * s.gen)), 26, 230); for (let i = 0; i < n; i++) { const c = peso(dentro), k = elige(PASEO), e = camina(c, k); if (rnd() < 0.22) camina(c, elige(PASEO), { i: e.i, d: e.d, lat: e.lat + 1, v: e.v }); }
    if (afuera.length) for (let i = 0; i < 5 * afuera.length; i++) camina(peso(afuera), elige(['viajero', 'labriego', 'mercader', 'aldeana', 'changarin', 'guardia']));
    if (G.hipocampo) {
      s.aves = [];
      for (const e of s.gente) {
        e.k = rnd() < .5 ? 'nadador' : 'sirena';
        e.v *= 1.32;
      }
      if (red.length) for (let i = 0; i < Math.max(3, n / 15); i++)
        camina(peso(red), 'hipocampo', { v: U(1.1, 1.6) });
      s.bancos = Array.from({ length: s.CA ? 2 : 8 }, () => ({
        a: U(-.65,.65)*o.Rm, b: U(-.5,.5)*o.Rm, z: U(3,7),
        fase: U(0,TAU), r: U(6,14), w: U(.11,.23)
      }));
      return;
    }
    const bestias = ['mula', 'burro', 'carguero'], carros = ['barriles', 'verduras', 'toldo']; let nc = 0; const carga = c => { const k = nc++ % 2 ? 'tiro' : 'buey'; camina(c, k, { lat: 0.4, v: 0.8, carro: carros[nc % 3] }); }, reata = c => { const e = camina(c, elige(bestias), { lat: 0.9, v: 0.85 }); camina(c, elige(['mercader', 'changarin', 'viajero', 'labriego']), { i: e.i, d: e.d, lat: 1.9, v: 0.85, guia: e }); };
    const lar = dentro.filter(c => c.L > 40); for (let i = 0; i < Math.max(2, n / 24); i++) if (lar.length) carga(peso(lar)); if (!s.CA) for (let i = 0; i < Math.max(2, n / 18); i++) reata(peso(dentro)); for (const c of afuera) { carga(c); if (c.L > 90) carga(c); reata(c); }
    const ronda = (a, b, r, k, v = 0.6) => { const t = rnd() * TAU, P = [[a - r * Math.cos(t), b - r * Math.sin(t)], [a + r * Math.cos(t), b + r * Math.sin(t)]]; camina(lin(P), k, { solo: 1, lat: 0, v }); };
    const quieto = (k, a, b, d) => { if (G[k] && !s.quietos.some(q => Math.hypot(q.a - a, q.b - b) < 0.9)) s.quietos.push({ k, a, b, d: d == null ? 5 + Math.floor(rnd() * 3) : d, f: rnd() * 9, n: rnd() }); };
    const PARADOS = ['aldeana', 'criada', 'labriego', 'mercader', 'viejo', 'viajero', 'aldeana', 'changarin'], corro = (a, b, n, ks, cuenta) => { // una ronda de gente que conversa; con «cuenta», el del medio cuenta una historia sentado
      const R = cuenta ? 1.5 : [0, 0, 0.62, 0.8, 0.95][n], t0 = rnd() * TAU, no = rnd(), m = []; for (let i = 0; i < n; i++) { const t = cuenta ? Math.PI * (1.25 + 0.5 * i / (n - 1)) : t0 + i / n * TAU + U(-0.2, 0.2); m.push({ k: (ks ? ks[i % ks.length] : elige(PARADOS)) + '.h', a: a + Math.cos(t) * R, b: b + Math.sin(t) * R, fh: 0, ht: rnd(), n: no }); }
      if (cuenta) m.unshift({ k: 'q.sentado', a, b, d: 6, cuenta: 1, fh: 0, ht: 0, n: no }); if (m.some(e => !G[e.k] || s.quietos.some(q => Math.hypot(q.a - e.a, q.b - e.b) < 0.9))) return; for (const e of m) { if (e.d == null) e.d = rumbo(a - e.a, b - e.b); s.quietos.push(e); } s.charlas.push({ m, a, b, tt: 0, turno: m[0], fija: 1, cuenta }); };
    for (let t = 0, m = 0; t < 4000 && m < 26; t++) { const a = U(-o.ga, o.ga) * 0.9, b = U(o.gb0, o.gb1) * 0.85, c = o.cultivo(a, b); if (!c || c === 20 || o.dcf(a, b) < 3.5) continue; m++; if (rnd() < 0.55) quieto('q.siembra', a, b, Math.floor(rnd() * 8)); else ronda(a, b, 3, elige(['labriego', 'aldeana', 'labriego', 'viejo']), 0.45); }
    const lugar = (f, n, r = 1) => { for (let t = 0, m = 0; t < 1500 && m < n; t++) { const a = U(-o.Rm, o.Rm) * r, b = U(-o.Rm, o.Rm) * r; if (!o.libre(a, b) || !f(a, b)) continue; m++; const g = lugar.k; if (s.puente && Math.hypot(a - s.puente[0], b - s.puente[1]) < 13) continue; g(a, b); } }, pon = (g, f, n, r) => { lugar.k = g; lugar(f, n, r); };
    const agua = (a, b) => rumbo(o.dw(a - 1, b) - o.dw(a + 1, b), o.dw(a, b - 1) - o.dw(a, b + 1)); // hacia dónde queda el agua
    const lleno = (r, a, b) => [0, 1, 2, 3, 4, 5, 6, 7].every(i => o.libre(a + r * Math.cos(i / 8 * TAU), b + r * Math.sin(i / 8 * TAU)));
    const abierto = (a, b) => [3, 5.5, 8].every(q => o.libre(a, b - q)); // sin edificios delante que lo tapen
    s.fauna = G.fogon && VIDA[s.A.r]; if (s.fauna) reunion(s, { U, pon, lleno });
    pon((a, b) => corro(a, b, elige([2, 2, 2, 3, 3, 4])), (a, b) => o.dc(a, b) > 1.6 && o.dc(a, b) < 3.4 && o.dm(a, b) < -8 && lleno(1, a, b), 16); pon((a, b) => corro(a, b, 4, ['chico', 'chico', 'aldeana', 'chico'], 1), (a, b) => o.dc(a, b) > 2 && o.dm(a, b) < -8 && lleno(1.7, a, b) && abierto(a, b), 3);
    pon((a, b) => { const C = lin(Array.from({ length: 17 }, (_, i) => [a + Math.cos(i / 16 * TAU) * 2.7, b + Math.sin(i / 16 * TAU) * 1.9])), n = 3 + (rnd() * 2 | 0), d = rnd() < 0.5 ? 1 : -1, no = rnd() * 0.5; for (let i = 0; i < n; i++) camina(C, 'chico', { solo: 1, gira: 1, lat: U(-0.2, 0.2), v: 2 + i * 0.03, d, i: i * 1.7, n: no }); }, (a, b) => o.dm(a, b) < -8 && o.dw(a, b) > 5 && lleno(2.9, a, b) && lleno(1.4, a, b) && abierto(a, b) && s.quietos.every(q => Math.hypot(q.a - a, q.b - b) > 4), 4); pon((a, b) => quieto('q.sentado', a, b), (a, b) => o.dc(a, b) > 2.2 && o.dc(a, b) < 3.6 && o.dm(a, b) < -8, 8); pon((a, b) => quieto('q.pesca', a, b, agua(a, b)), (a, b) => o.dw(a, b) > 1.4 && o.dw(a, b) < 2.6 && o.dm(a, b) < 3, 9);
    for (const e of o.E) if (/mercado|plaza/.test(e.k)) for (let i = 0; i < 7; i++) { const [a, b] = aP(e.x + U(-1.2, 1.2) * e.hx, e.y + U(-1.2, 1.2) * e.hy); if (i % 3 && o.dw(a, b) > 2) corro(a, b, 2 + (rnd() * 2 | 0), i % 2 ? ['mercader', 'aldeana', 'criada'] : ['changarin', 'criada', 'viajero']); }
    for (const q of s.puertas || []) if (q.k === 'puerta') for (const m of [-1, 1]) { const h = Math.hypot(q.a, q.b) || 1; quieto('guardia.h', q.a * (1 + 5 / h) + q.u[0] * 3.4 * m, q.b * (1 + 5 / h) + q.u[1] * 3.4 * m, rumbo(q.a, q.b)); }
    if (s.fauna) sueltos(s, { U, elige, camina, lleno, quieto });
    s.aves = Array.from({ length: 3 }, (_, i) => ({ f: rnd() * 9, a: U(-0.5, 0.5) * o.Rm, b: U(-0.6, 0.4) * o.Rm, r: U(24, 50), z: U(34, 48), n: 4 + i, w: U(0.1, 0.16) * (i % 2 ? -1 : 1) }));
  }
  // donde se junta la gente: el fogón con su ronda, el pozo, los bancos y la formación del cuartel
  function reunion(s, h) {
    const ador = (s.cerros || []).filter(e => e.rx === 1.5), caja = L => L.map(e => { const q = e.q, w = q.w / q.ppm * e.k, al = q.h / q.ppm * e.k, x = e.a + q.x * e.k, y = e.b * SE + e.z * CE + q.y * e.k; return [x + w * 0.06, x + w * 0.94, y - al, y - al * 0.08, e.b]; }), tapa = caja(s.fijo.filter(e => !e.pl && e.q.z[1] > 1.5).concat(ador)), copas = caja(s.fijo.filter(e => e.pl && e.q.z[1] > 2.5)), seVe = (a, b, z = 0) => { const y = b * SE + z * CE; return !tapa.some(t => a > t[0] && a < t[1] && y > t[2] && y < t[3] && t[4] < b); }, solo = r => (a, b) => s.fijo.every(e => Math.hypot(e.a - a, e.b - b) > (e.pl ? r * 0.62 : r)) && ador.every(e => Math.hypot(e.a - a, e.b - b) > r * 0.6 + 1.6), aLaVista = r => (a, b) => seVe(a, b) && seVe(a - r, b) && seVe(a + r, b) && seVe(a, b, 1); // que ninguna casa lo tape
    s.seVe = seVe;
    const o = s.poblar, G = s.A.F, { U, pon, lleno } = h, lejos = r => (a, b) => s.puestos.every(q => Math.hypot(q.a - a, q.b - b) > r), { W = 1, luz = 0, perros } = s.fauna, libre = o.libre; o.libre = (a, b) => libre(a, b) && (!s.RE || s.alto(a, b) < 0.4) && s.puestos.every(q => Math.hypot(q.a - a, q.b - b) > q.z);
    const puesto = (k, a, b, d, r, z) => s.puestos.push({ k, a, b, d, r, z, f: o.rnd() * 9 }), ronda = (a, b, R) => { const m = []; for (const [k, t, r] of R) if (G[k]) { const x = a + Math.cos(t) * r, y = b + Math.sin(t) * r; m.push({ k, a: x, b: y, d: rumbo(a - x, b - y), fh: 0, ht: o.rnd() * 2, n: o.rnd() * 0.3 }); } s.quietos.push(...m); s.charlas.push({ m, a, b, tt: 0, turno: m[0], fija: 1 }); };
    for (const e of o.E) if (/cuartel|fortin/.test(e.k) && !s.tropa) { // tres filas mirando a su capitán, en el lugar libre más cercano al cuartel
      const [x, y] = aP(e.x, e.y); let M = null; for (const [ver, ...N] of [[0, 4, 3], [1, 4, 3], [0, 3, 3], [1, 3, 3], [0, 4, 2], [0, 3, 2], [4, 4, 3], [4, 3, 2]]) { if (M) break; { for (const d of [7, 5]) { const t = d * TAU / 8, fx = Math.cos(t), fy = Math.sin(t), P = []; for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) P.push([(i - (N[0] - 1) / 2) * 1.15 * W, -j * 1.3 * W]); P.push([0, 2.1 * W]);
          for (let r = 5; r < 70; r += 1.2) for (let i = 0; i < 28; i++) { const g = i / 28 * TAU, a = x + r * Math.cos(g), b = y + r * Math.sin(g); if (M && M.r <= r) break; if (o.dm(a, b) > -5) continue; const L = P.map(([u, v]) => [a - fy * u + fx * v, b + fx * u + fy * v]); if (L.every(([p, q]) => libre(p, q) && libre(p + 0.6, q) && libre(p - 0.6, q) && libre(p, q + 0.6) && libre(p, q - 0.6) && o.dc(p, q) > 1.5) && seVe(...L[L.length - 1]) && L.filter(([p, q]) => !seVe(p, q) || copas.some(t => p > t[0] && p < t[1] && q * SE + 1 > t[2] && q * SE + 1 < t[3] && t[4] < q)).length <= ver) M = { r, d, L, a, b }; } } if (M) break; } }
      if (M) { s.tropa = { m: M.L.map(([a, b], i) => ({ k: 'guardia.h', a, b, d: i === M.L.length - 1 ? (M.d + 4) % 8 : M.d, fh: 0, mil: 1, n: 0, i })), t: U(3, 9) }; s.quietos.push(...s.tropa.m); puesto('', M.a, M.b, 0, 0, 4.2 * W); } }
    pon((a, b) => { puesto('fogon', a, b, 0, 0.75 * W, 2.7 * W); ronda(a, b, [['q.sentado', 0.1, 1.75 * W], ['aldeana.h', 0.8, 1.7 * W], ['q.sentado', 1.5, 1.7 * W], ['chico.h', 2.15, 1.6 * W], ['q.sentado', 3.05, 1.75 * W]]); if (G[perros[0] + '.e']) s.pasto.push({ k: perros[0], a: a + 1.35 * W, b: b - 1.25 * W, d: 3, f: 0, t: 1e9, echado: 1 }); if (luz !== 4) s.humo.push({ a, b, z: 0.9 * W, f: o.rnd(), e: 0.42 }); }, (a, b) => o.dc(a, b) > 3 && o.dm(a, b) < -7 && lleno(2.4 * W, a, b) && lleno(1.3 * W, a, b) && aLaVista(1.8)(a, b) && solo(3 * W)(a, b) && lejos(26)(a, b), 3);
    for (const f of [1, 0.8, 0.65]) if (!s.puestos.some(e => e.k === 'pozo')) pon((a, b) => { puesto('pozo', a, b, o.rnd() < 0.5 ? 5 : 7, 0.95 * W, 2.1 * W); ronda(a, b, [['criada.h', 3.0, 1.75 * W], ['aldeana.h', 0.05, 1.75 * W], ['changarin.h', 5.4, 1.85 * W]].slice(0, 2 + (o.rnd() * 2 | 0))); }, (a, b) => o.dc(a, b) > 2.2 && o.dm(a, b) < -7 && lleno(2 * W, a, b) && lleno(W, a, b) && lejos(20 * f)(a, b) && aLaVista(1.7)(a, b) && solo(3.4 * W * f)(a, b) && s.quietos.every(q => Math.hypot(q.a - a, q.b - b) > 3.4 * W), f === 1 ? 3 : 2); // en una ciudad apretada, el pozo se conforma con menos lugar alrededor
    pon((a, b) => { const d = rumbo(o.dc(a - 1, b) - o.dc(a + 1, b), o.dc(a, b - 1) - o.dc(a, b + 1)); puesto('banco', a, b, d === 4 ? 5 : d === 0 ? 7 : d < 5 ? 6 : d, 0.8 * W, 1.7 * W); }, (a, b) => o.dc(a, b) > 1.9 && o.dc(a, b) < 4 && o.dm(a, b) < -7 && lleno(1.2 * W, a, b) && aLaVista(1)(a, b) && ador.every(e => Math.hypot(e.a - a, e.b - b) > 2.6) && lejos(13)(a, b) && s.quietos.every(q => Math.hypot(q.a - a, q.b - b) > 2.2 * W), 6);
  }
  // animales sin corral: gallinas entre las casas, perros que siguen a su dueño o vagan, chanchos, y majadas pastando afuera de la muralla
  const SUELTO = { gallina: [0.24, 0.42, 3.2], gallina2: [0.24, 0.42, 3.2], gallo: [0.27, 0.5, 3.4], perro: [0.4, 1, 9], perro2: [0.4, 1, 9], chancho: [0.55, 0.45, 5], oveja: [0.7, 0.5, 8], vaca: [1.15, 0.5, 11], caballo: [1.15, 0.7, 12],
    ganso: [0.38, 0.42, 3.6], pavo: [0.6, 0.4, 4], pava: [0.36, 0.4, 3.6], faisan: [0.29, 0.45, 4], faisana: [0.26, 0.45, 4], gaviota: [0.25, 0.4, 3.6], cuervo: [0.24, 0.4, 4], conejo: [0.27, 0.9, 5], cangrejo: [0.29, 0.3, 3], tortuga: [0.5, 0.16, 4], foca: [0.8, 0.4, 6], cabra: [0.68, 0.55, 7], jabali: [0.68, 0.6, 7], mamut: [1.35, 0.55, 11],
    ciervo: [1, 0.8, 12], cierva: [0.95, 0.8, 12], ciervob: [1, 0.8, 12], ciervab: [0.95, 0.8, 12], espectro: [1.15, 0.8, 12], lobo: [0.46, 1, 9], lobo2: [0.46, 1, 9], mastin: [0.46, 0.9, 9], sabueso: [0.46, 1, 10], zorro: [0.34, 0.9, 9], galgo: [0.44, 1.1, 10], galgo2: [0.44, 1.1, 10], gato: [0.24, 0.6, 6] }, DUERME = /^(gall|pav|fais|gans|gavi|cone)/, POCOS = CHICO ? 0.6 : 1; // cuerpo, paso y cuánto se aleja
  function sueltos(s, h) {
    const o = s.poblar, { U, elige, camina, quieto } = h, casas = o.E.filter(e => /^(casa|casa2|colonos|choza|choza2|huerto|esquina|dospisos|ribera|alta|manzana)$/.test(e.k)), campo = o.E.filter(e => /^(granja|quinta|granero|molino)$/.test(e.k));
    const F = s.fauna, suelta = (k, x, y, R) => { for (let t = 0; t < 30; t++) { const a = x + U(-R, R), b = y + U(-R, R); if (!o.libre(a, b) || s.pasto.some(q => Math.hypot(q.a - a, q.b - b) < SUELTO[q.k][0] + SUELTO[k][0] + 0.1) || s.quietos.some(q => Math.hypot(q.a - a, q.b - b) < SUELTO[k][0] + 0.5)) continue; s.pasto.push({ k, a, b, ca: x, cb: y, d: Math.floor(o.rnd() * 8), t: U(0, 6), f: o.rnd() * 6, lib: SUELTO[k][2] }); return 1; } };
    const sitio = (e, m) => { const [a, b] = aP(e.x, e.y); for (let t = 0; t < 40; t++) { const g = U(0, TAU), r = Math.max(e.hx, e.hy) + U(1, m), x = a + r * Math.cos(g), y = b + r * Math.sin(g); if (o.libre(x, y) && o.libre(x + 0.8, y) && o.libre(x - 0.8, y) && o.dc(x, y) > 1.2 && (s.seVe(x, y) || t > 30)) return [x, y]; } };
    const grupo = (L, n, f) => { const C = L.slice(), ya = []; while (n > 0 && C.length) { const q = sitio(C.splice(Math.floor(o.rnd() * C.length), 1)[0], 5); if (!q || ya.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 11)) continue; ya.push(q); f(...q); n--; } }, gallinero = (a, b) => { const n = Math.round((4 + (o.rnd() * 4 | 0)) * POCOS); suelta(F.aves[0], a, b, 2); for (let i = 0; i < n; i++) suelta(F.aves[o.rnd() < 0.6 ? 1 : 2], a, b, 2.6); };
    grupo(casas, clamp(casas.length / 6 | 0, 3, 12) * POCOS, gallinero); if (F.otra) grupo(casas, F.otra[1], (a, b) => { for (let i = 0; i < F.otra[2]; i++) suelta(F.otra[0], a, b, 2.4); }); grupo(campo, 4, gallinero); if (F.cerdo) { grupo(campo, 3, (a, b) => { for (let i = 0; i < 4; i++) suelta(F.cerdo, a, b, 3.5); }); grupo(casas, 3, (a, b) => { suelta(F.cerdo, a, b, 2); suelta(F.cerdo, a, b, 3); }); } grupo(casas, 7 * POCOS, (a, b) => suelta(elige(F.perros), a, b, 2));
    const duenos = s.gente.filter(e => !e.solo && !e.guia && !e.carro && !CUERPO[e.k] && !s.gente.some(q => q.guia === e) && e.k !== 'guardia'); for (let i = 0; i < (F.sigue || 8 * POCOS) && duenos.length; i++) { const e = duenos.splice(Math.floor(o.rnd() * duenos.length), 1)[0]; camina(e.c, elige(F.perros), { i: e.i, d: e.d, lat: e.lat + 0.6 + (s.A.GV.grueso || 0.42) * 0.85, v: e.v, guia: e, n: e.n }); }
    for (const [k, n, R] of F.campo || CAMPO) for (let t = 0; t < 400; t++) { const a = U(-o.ga, o.ga) * 0.8, b = U(o.gb0, o.gb1) * 0.75; if (o.dm(a, b) < 9 || o.cam.some(P => P.some(p => Math.hypot(p[0] - a, p[1] - b) < R + 7)) || (t < 300 && !(s.seVe(a, b) && s.seVe(a + 4, b) && s.seVe(a - 4, b))) || !h.lleno(R, a, b) || !h.lleno(R / 2, a, b) || s.pasto.some(q => q.ca != null && Math.hypot(q.ca - a, q.cb - b) < 24)) continue; for (let i = 0; i < n; i++) suelta(k, a, b, R); if (!/^(cier|cone|cuer|espe)/.test(k)) { quieto(k === 'oveja' || k === 'cabra' ? 'labriego.h' : 'viajero.h', a + R + 1, b - 1, 4); suelta(F.perros[1], a + R, b - 3, 2); } break; }
  }
  // nadie se atraviesa: cada uno ocupa un círculo (la carreta, dos), se corre a un costado al cruzarse y frena si tiene a otro adelante
  const PERROS = { perro: 0.36, perro2: 0.36, lobo: 0.4, lobo2: 0.4, mastin: 0.4, sabueso: 0.4, zorro: 0.32, galgo: 0.38, galgo2: 0.38, gato: 0.24, foca: 0.55 }, CUERPO = { ...PERROS, mula: 1.05, burro: 0.9, carguero: 1.05, tiro: 1.1, buey: 1.1 };
  function esquivar(s, dt, mov) {
    const gr = s.A.GV.grueso || 0.42, L = [], C = new Map(), pone = (e, a, b, r) => { const o = { e, a, b, r }, k = Math.floor(a / 4) + ',' + Math.floor(b / 4); L.push(o); (C.get(k) || C.set(k, []).get(k)).push(o); };
    for (const e of s.gente) { pone(e, e.a, e.b, CUERPO[e.k] || gr); if (e.carro && e.ox != null) { const h = Math.hypot(e.ox, e.oy) || 1; for (const q of [2.1, 3.3]) pone(e, e.a - e.ox / h * q, e.b - e.oy / h * q, 1.05); } } for (const e of s.quietos) pone(e, e.a, e.b, gr + 0.03); for (const e of s.pasto) pone(e, e.a, e.b, e.lib || e.echado ? SUELTO[e.k][0] : 0.7); for (const e of s.puestos) if (e.r) for (const m of e.k === 'banco' ? [-0.7 * e.r, 0.7 * e.r] : [0]) { const t = e.d * TAU / 8; pone(e, e.a - Math.sin(t) * m, e.b + Math.cos(t) * m, e.r); }
    for (const e of s.gente) { e.fq = 1; e.pl = 0; }
    for (const o of L) { const e = o.e; if (!e.c || !mov(e)) continue; const ci = Math.floor(o.a / 4), cj = Math.floor(o.b / 4), h = Math.hypot(e.da, e.db) || 1, x = e.da / h, y = e.db / h;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of C.get((ci + i) + ',' + (cj + j)) || []) { const f = q.e; if (f === e || f.guia === e || e.guia === f) continue; const da = q.a - o.a, db = q.b - o.b, d = Math.hypot(da, db), R = o.r + q.r + 0.12; if (d > R + 1.7) continue;
        const al = da * x + db * y, la = da * y - db * x; // cuánto está adelante y a la derecha
        if (d < R) { const m = Math.min((R - d) * Math.min(1, dt * 9), dt * 2.4) * (f.c ? (q.r > o.r + 0.3 ? 0.9 : o.r > q.r + 0.3 ? 0.1 : 0.5) : 1), n = d > 0.02 ? 1 / d : 0; e.a -= (n ? da * n : 0.7) * m; e.b -= (n ? db * n : 0.7) * m; }
        if (al > 0 && Math.abs(la) < R) { const lado = Math.abs(la) < 0.12 ? -1 : la > 0 ? -1 : 1, ceder = o.r > q.r + 0.3 ? 0.25 : 1; e.pl += lado * (R - Math.abs(la)) * ceder / (1 + al * 0.5); const mismo = f.c ? f.da * x + f.db * y : 0; if (al < R + 0.9 && (mismo > 0.3 || d < R + 0.25)) e.fq = Math.min(e.fq, clamp((al - R * 0.8) / 0.9, mismo > 0.3 ? 0.1 : 0.35, 1)); } } }
    for (const e of s.gente) { e.fr += (e.fq - e.fr) * Math.min(1, dt * 5); e.dl = clamp(e.dl * Math.exp(-dt * (e.pl ? 0 : 0.35)) + clamp(e.pl, -1, 1) * 1.6 * dt, -1.9, 1.9); }
  }
  const rumbo = (x, y, d) => { const q = Math.atan2(y, x) / (TAU / 8); if (d != null) { const v = ((q - d) % 8 + 12) % 8 - 4; if (Math.abs(v) < 0.66) return d; } return ((Math.round(q) % 8) + 8) % 8; }; // ocho rumbos: 0 derecha, 2 al fondo
  function punto(c, i, lat) { const l = c.l; let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l[m] <= i) a = m; else b = m; } const p = c.P[a], q = c.P[b], L = l[b] - l[a] || 1, t = clamp((i - l[a]) / L, 0, 1), dx = (q[0] - p[0]) / L, dy = (q[1] - p[1]) / L; return [p[0] + (q[0] - p[0]) * t + dy * lat, p[1] + (q[1] - p[1]) * t - dx * lat, dx, dy]; }
  // trato entre vecinos: se saludan con la mano al cruzarse, se paran a charlar por turnos, se suman a una ronda y se despiden
  const gente = e => e.c && !e.solo && !e.guia && !e.carro && !CUERPO[e.k], mira = (e, a, b) => { e.mir = rumbo(a - e.a, b - e.b); }, saluda = (e, t = 1.3) => { e.w = t; e.w0 = t; }, OLA = [4, 5, 6, 7, 6, 5, 6, 7, 6, 4];
  function gesto(e, dt, habla) { // el cuadro de quien está parado: mano en alto, hablando o escuchando
    if (e.mir != null) { e.gt = (e.gt || 0) - dt; if (e.gt <= 0) { e.gt = 0.09; const k = e.c ? 'dir' : 'd', v = (e.mir - e[k] + 12) % 8 - 4; if (v) e[k] = (e[k] + (v > 0 ? 1 : 7)) % 8; } }
    if (e.w > 0) { e.w -= dt; e.fh = OLA[Math.min(9, (e.w0 - e.w) / e.w0 * 10 | 0)]; return; } e.ht = (e.ht || 0) - dt; if (e.ht > 0) { if (!habla && e.fh > 1) e.fh = 0; return; }
    if (habla) { e.fh = e.fh === 0 ? 1 : e.fh === 1 ? 2 + (Math.random() * 2 | 0) : e.fh === 2 ? (Math.random() < 0.6 ? 3 : 1) : Math.random() < 0.6 ? 2 : 1; e.ht = 0.16 + Math.random() * 0.34; } else { e.fh = e.fh ? 0 : Math.random() < 0.3 ? 1 : 0; e.ht = e.fh ? 0.35 : 0.7 + Math.random() * 2; }
  }
  function trato(s, dt) {
    const ag = (s.A.GV.grueso || 0.42) / 0.42, H = s.gente, o = s.poblar, ve = e => e.n <= (s.hay == null ? 1 : s.hay), cel = new Map(), key = (a, b) => Math.floor(a / 4) + ',' + Math.floor(b / 4); s.tq = (s.tq || 0) - dt;
    for (const g of s.charlas) { g.tt -= dt; if (g.tt < 0 || !g.m.includes(g.turno)) { g.tt = 1.6 + Math.random() * 3.6; const L = g.cuenta && Math.random() < 0.75 ? [g.m[0]] : g.m.filter(e => e !== g.turno); g.turno = L[Math.random() * L.length | 0] || g.m[0]; } for (const e of g.m) if (e !== g.m[0] || !g.cuenta) mira(e, e === g.turno || g.m.length > 2 ? g.a : g.turno.a, e === g.turno || g.m.length > 2 ? g.b : g.turno.b); }
    if (s.tropa) { const Q = s.tropa, n = Q.m.length - 1; Q.t += dt; if (Q.t > 17) Q.t = 0; for (const e of Q.m) { const t = Q.t - (e.i === n ? 0 : 0.8 + (e.i % 3) * 0.05); e.fh = e.i === n && Q.t > 4 && Q.t < 8 ? 1 + (Q.t * 3 % 3 | 0) : t > 0 && t < 2.2 ? (t < 0.15 || t > 2.05 ? 4 : 6) : 0; } } // el capitán da la voz y todos saludan a la vez
    for (const e of s.quietos) if (e.mil) continue; else if (e.fh != null) gesto(e, dt, s.charlas.some(g => g.turno === e && g.m.length > 1)); else if (/\.h$/.test(e.k)) { e.fh = 0; e.d0 = e.d; e.cd = 0; }
    for (const e of H) { e.cd = (e.cd == null ? Math.random() * 8 : e.cd) - dt; if (e.para > 0) { gesto(e, dt, !!e.g && e.g.turno === e && e.g.m.length > 1); if (e.g && e.para < 1.5 && !e.adios) { e.adios = 1; saluda(e, 1.4); } if (e.para - dt <= 0) { if (e.g) e.g.m.splice(e.g.m.indexOf(e), 1); e.g = null; e.adios = 0; e.cd = 15 + Math.random() * 20; } } }
    for (const g of s.charlas) if (!g.fija && g.nac && g.m.length === 1 && !g.viene) { const e = g.m[0]; if (e.para > 1.6) e.para = 1.6; } s.charlas = s.charlas.filter(g => g.fija || g.viene > 0 || g.m.length);
    if (s.tq > 0) return; s.tq = 0.15; const pone = e => { const k = key(e.a, e.b); (cel.get(k) || cel.set(k, []).get(k)).push(e); }, cerca = (e, f) => { const i = Math.floor(e.a / 4), j = Math.floor(e.b / 4); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (const q of cel.get((i + x) + ',' + (j + y)) || []) if (q !== e && f(q)) return q; };
    for (const e of H) if (gente(e) && ve(e)) pone(e); const libre = e => e.cd <= 0 && !(e.para > 0) && !e.cita, cita = (e, g, a, b) => { e.cita = { g, a, b, t: 6 }; g.viene = (g.viene || 0) + 1; };
    for (const e of s.quietos) if (e.d0 != null && !e.mil) { if (e.w > 0) continue; e.cd -= 0.15; const f = e.cd < 0 && ve(e) && cerca(e, q => libre(q) && Math.hypot(q.a - e.a, q.b - e.b) < 3.2); if (f) { mira(e, f.a, f.b); saluda(e); e.cd = 9 + Math.random() * 14; if (Math.random() < 0.6) { mira(f, e.a, e.b); saluda(f); f.para = 1.35; } } else if (e.cd < 7) e.mir = e.d0; }
    for (const e of H) { if (!gente(e) || !libre(e) || !ve(e)) continue;
      const g = s.charlas.find(g => !g.cuenta && g.m.length > 1 && g.m.length + (g.viene || 0) < 4 && Math.hypot(g.a - e.a, g.b - e.b) < 4 && ve(g.m[0])); if (g) { if (Math.random() < 0.3) { let m = null; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, a = g.a + Math.cos(t) * 0.95 * ag, b = g.b + Math.sin(t) * 0.95 * ag, l = Math.min(...g.m.map(q => Math.hypot(q.a - a, q.b - b))); if (l > 0.8 * ag && o.libre(a, b) && (!m || Math.hypot(a - e.a, b - e.b) < m[2])) m = [a, b, Math.hypot(a - e.a, b - e.b)]; } if (m) { cita(e, g, m[0], m[1]); continue; } } e.cd = 7; continue; }
      const f = cerca(e, q => libre(q) && Math.hypot(q.a - e.a, q.b - e.b) < 3.6 && q.da * e.da + q.db * e.db < 0.2 && (q.a - e.a) * e.da + (q.b - e.b) * e.db > 0); if (!f) continue;
      const x = (e.a + f.a) / 2, y = (e.b + f.b) / 2, h = Math.hypot(e.da, e.db) || 1, nx = -e.db / h, ny = e.da / h; let M = null; if (Math.random() < 0.55) for (const d of [1.8, -1.8, 2.6, -2.6, 1, -1]) { const a = x + nx * d, b = y + ny * d; if (o.libre(a, b) && o.libre(a + 0.7, b) && o.libre(a - 0.7, b) && !s.charlas.some(g => Math.hypot(g.a - a, g.b - b) < 2.4) && !s.quietos.some(g => Math.hypot(g.a - a, g.b - b) < 1.3)) { M = [a, b]; break; } }
      if (M) { const g = { m: [], a: M[0], b: M[1], tt: 0 }, u = Math.hypot(f.a - e.a, f.b - e.b) || 1, ux = (f.a - e.a) / u * 0.6 * ag, uy = (f.b - e.b) / u * 0.6 * ag; s.charlas.push(g); cita(e, g, M[0] - ux, M[1] - uy); cita(f, g, M[0] + ux, M[1] + uy); } else for (const [p, q] of [[e, f], [f, e]]) { mira(p, q.a, q.b); saluda(p); p.para = 1.35; p.cd = 12; } }
  }
  function paso(s, dt, T) { // un cuadro de vida
    asedio(s, dt); const prisa = s.sit && s.alarma < 1 ? 2.1 : 1; if (prisa > 1) for (const e of s.gente) if (e.para > 0.05) e.para = 0.05; // tocan a rebato: todos corren a esconderse
    if (!s.bancos) trato(s, dt); const G = s.A.F, H = s.gente, mov = e => !(e.para > 0) && !(e.guia && e.guia.para > 0);
    for (const e of H) {
      if (e.para > 0) { e.para -= dt; continue; } const Z = e.cita; if (Z) { const x = Z.a - e.a, y = Z.b - e.b, l = Math.hypot(x, y); Z.t -= dt; if (l < 0.12 || Z.t < 0) { e.cita = null; Z.g.viene--; if (l < 0.6 && s.charlas.includes(Z.g)) { Z.g.m.push(e); Z.g.nac = 1; e.g = Z.g; e.para = 9 + Math.random() * 16; saluda(e); for (const q of Z.g.m) if (q !== e && !(q.w > 0) && Math.random() < 0.7) saluda(q); e.fh = 0; e.ht = 0; } else e.cd = 10; continue; } const m = Math.min(l, e.v * dt); e.a += x / l * m; e.b += y / l * m; const w = 1 - Math.exp(-dt * 6); e.da += (x / l - e.da) * w; e.db += (y / l - e.db) * w; e.dir = rumbo(e.da, e.db, e.dir); const g = G[e.k]; e.f = (e.f + m / g.paso * g.v[0].f.length) % g.v[0].f.length; continue; } const vel = e.v * e.fr * prisa; if (e.guia) { e.d = e.guia.d; e.c = e.guia.c; e.i = clamp(e.guia.i + e.d * 0.6, 0, e.c.L); if (PERROS[e.k]) { e.lat = e.guia.lat; e.dl = e.guia.dl + 0.6 + (s.A.GV.grueso || 0.42) * 0.85; } if (e.guia.para > 0) continue; } else e.i += e.d * vel * dt;
      if (e.gira && (e.i <= 0 || e.i >= e.c.L)) e.i = e.i <= 0 ? e.c.L - 0.01 : 0.01; if (e.i <= 0 || e.i >= e.c.L) { const q = e.c.P[e.i <= 0 ? 0 : e.c.P.length - 1], o = []; e.i = clamp(e.i, 0, e.c.L); if (!e.solo && !e.guia) { for (const c of s.red) if (c !== e.c && (!e.carro || c.L > 30)) for (let j = 0; j < c.P.length; j += 2) if (Math.hypot(c.P[j][0] - q[0], c.P[j][1] - q[1]) < 5) { o.push([c, c.l[j]]); break; } if (o.length) { const z = o[Math.floor(Math.random() * o.length)]; e.c = z[0]; e.i = z[1]; e.d = e.i < 8 ? 1 : e.i > e.c.L - 8 ? -1 : Math.random() < 0.5 ? 1 : -1; } else e.d = -e.d; } else if (e.solo) { e.d = -e.d; e.para = 1 + Math.random() * 4; } }
      const q = punto(e.c, e.i, (e.lat + e.dl) * e.d), a0 = e.a, b0 = e.b, x = q[0] - e.a, y = q[1] - e.b, l = Math.hypot(x, y), m = Math.min(l, l * (1 - Math.exp(-dt * 2.2)), Math.max(e.v, 0.6) * 1.35 * prisa * dt); if (l > 1e-6) { e.a += x / l * m; e.b += y / l * m; } // nunca más rápido que su paso
      const da = e.a - a0, db = e.b - b0, D = Math.hypot(da, db); if (D > 1e-4) { const w = 1 - Math.exp(-dt * 4); e.da += (da / D - e.da) * w; e.db += (db / D - e.db) * w; } e.dir = rumbo(e.da, e.db, e.dir); const g = G[e.k]; e.f = (e.f + D / g.paso * g.v[0].f.length) % g.v[0].f.length;
      if (e.carro) { const w = 1 - Math.exp(-dt * 1.6), h = Math.hypot(e.da, e.db) || 1; if (e.ox == null) { e.ox = e.da / h; e.oy = e.db / h; e.r = 0; } e.ox += (e.da / h - e.ox) * w; e.oy += (e.db / h - e.oy) * w; const c = G[e.carro]; e.dc = rumbo(e.ox, e.oy, e.dc); e.r = (e.r + D / c.paso * 6) % 6; } }
    esquivar(s, dt, mov);
    for (const e of H) if (e.guia && PERROS[e.k]) for (const q of H) { if (q === e) continue; const x = e.a - q.a, y = e.b - q.b; if (Math.abs(x) > 0.8 || Math.abs(y) > 0.8) continue; const l = Math.hypot(x, y) || 0.01, m = Math.min(0.75 - l, dt * 2.5); if (m > 0) { e.a += x / l * m; e.b += y / l * m; } } // el perro le deja lugar a la gente
    if (!s.bancos) { const o = s.poblar, PU = s.puente; for (const e of H) { const q = o.dw(e.a, e.b); if (q > 0.9 || (PU && Math.abs(e.a - PU[0]) < 11 && Math.abs(e.b - PU[1]) < 5)) continue; const x = o.dw(e.a + 1, e.b) - o.dw(e.a - 1, e.b), y = o.dw(e.a, e.b + 1) - o.dw(e.a, e.b - 1), l = Math.hypot(x, y) || 1; e.a += x / l * (0.9 - q); e.b += y / l * (0.9 - q); e.dl *= 0.9; } } // el borde del agua frena a todos
    for (const e of s.movil) if (e.f != null) { e.z0 = e.z0 == null ? e.z : e.z0; e.z = e.z0 + Math.sin(T * 0.9 + e.f) * 0.05; }
    const V8 = s.A.F; s.susto = (s.susto || 0) - dt; const mira = s.susto < 0; if (mira) s.susto = 0.18;
    for (const e of s.pasto) if (e.lib) e.vi !== false && suelto(s, e, dt, mira); else if (e.echado) e.f = (e.f + dt * 1.2) % 4; else { // pastan, y cada tanto caminan un poco dentro del corral
      e.t -= dt; if (e.t < 0) { e.t = 4 + Math.random() * 11; e.anda = !e.anda && Math.random() < 0.6; if (e.anda) { let x, y, n = 0; do { x = e.ca + (Math.random() - 0.5) * 10; y = e.cb + (Math.random() - 0.5) * 8; } while (++n < 12 && ([0.25, 0.5, 0.75, 1].some(t => estorba(mix(e.a, x, t) - e.ca, mix(e.b, y, t) - e.cb)) || s.pasto.some(o => o !== e && Math.hypot(o.a - x, o.b - y) < (e.k === 'oveja' ? 1.6 : 2.7)))); if (n >= 12) { e.anda = false; continue; } const l = Math.hypot(x - e.a, y - e.b) || 1; e.x = (x - e.a) / l; e.y = (y - e.b) / l; e.t = l / 0.5; e.d = rumbo(e.x, e.y); e.f = 0; } }
      if (e.anda) { e.a += e.x * 0.5 * dt; e.b += e.y * 0.5 * dt; e.f = (e.f + 0.5 * dt / V8[e.k].paso * 8) % 8; } else e.f = (e.f + dt * 0.9) % 6; }
    if (s.vela && s.canal) { const v = s.vela, L = s.canal, n = L.length - 1; v.d = v.d || -1; if (v.para > 0) v.para -= dt; else v.t += v.d * dt * 1.1 / (n * 3); if (v.t <= 0.02 && v.d < 0) { v.d = 1; v.para = 25; } if (v.t >= 1 && v.d > 0) { v.d = -1; v.para = 12; } const x = clamp(v.t, 0, 0.999) * n, i = x | 0, f = x - i; v.a = mix(L[i][0], L[i + 1][0], f); v.b = mix(L[i][1], L[i + 1][1], f); }
  }
  function suelto(s, e, dt, mira) { // camina un trecho, picotea o pasta, y las aves corren si alguien se les viene encima
    const o = s.poblar, [cu, v0, R] = SUELTO[e.k], ave = cu < 0.3, va = (x, y, t, v) => { const l = Math.hypot(x - e.a, y - e.b); if (l < 0.25) return 0; for (let q = 0.3; q < l + 0.3; q += 0.4) { const p = Math.min(1, q / l); if (!o.libre(mix(e.a, x, p), mix(e.b, y, p))) return 0; } if (s.pasto.some(q => q !== e && Math.hypot(q.a - x, q.b - y) < cu + (SUELTO[q.k] || [0.7])[0] + 0.12)) return 0; e.x = (x - e.a) / l; e.y = (y - e.b) / l; e.t = t || l / v; e.v = v; e.anda = true; e.d = rumbo(e.x, e.y); return 1; };
    if (ave && mira && !(e.corre > 0)) { const q = s.gente.find(q => Math.abs(q.a - e.a) < 1.3 && Math.abs(q.b - e.b) < 1.3 && !(q.para > 0)); if (q) { const g = Math.atan2(e.b - q.b, e.a - q.a); for (const m of [0, 0.7, -0.7, 1.4, -1.4]) if (va(e.a + Math.cos(g + m) * 1.7, e.b + Math.sin(g + m) * 1.7, 0, 1.9)) { e.corre = 1.2; break; } } } e.corre -= dt;
    if (mira) for (const L of [s.pasto, s.gente]) for (const q of L) { if (q === e) continue; const x = e.a - q.a, y = e.b - q.b, r = cu + (L === s.gente ? (CUERPO[q.k] || 0.36) : SUELTO[q.k][0]); if (Math.abs(x) > r || Math.abs(y) > r) continue; const l = Math.hypot(x, y) || 0.01; if (l < r) { const m = Math.min(r - l, 0.12), a = e.a + x / l * m, b = e.b + y / l * m; if (o.libre(a, b)) { e.a = a; e.b = b; } } } // le hacen lugar al que pasa
    e.t -= dt; if (e.t < 0) { const iba = e.anda; e.anda = false; e.t = 2 + Math.random() * (ave ? 5 : 10); e.f = 0; if (!iba || Math.random() < 0.25) for (let n = 0; n < 8; n++) { const g = Math.random() * TAU, r = R * Math.sqrt(Math.random()), x = e.ca + Math.cos(g) * r, y = e.cb + Math.sin(g) * r, l = Math.hypot(x - e.a, y - e.b), m = Math.min(1, (ave ? 1.8 : 5) / l); if (va(mix(e.a, x, m), mix(e.b, y, m), 0, v0)) break; } }
    const g = s.A.F[e.k]; if (e.anda) { if (mira && !(e.corre > 0) && s.pasto.some(q => q !== e && (q.a - e.a) * e.x + (q.b - e.b) * e.y > 0 && Math.hypot(q.a - e.a, q.b - e.b) < cu + (SUELTO[q.k] || [0.7])[0])) { e.t = 0; return; } e.a += e.x * e.v * dt; e.b += e.y * e.v * dt; e.f = (e.f + e.v * dt / g.paso * 8) % 8; } else e.f = (e.f + dt * (ave ? 5 : 1.2)) % 6;
  }
  function pintar(s, cosa, ve, T, ppm, noche) {
    if (!s.A.GV) return;
    const A = s.A, te = (A.GV.talla || 1.76) / 1.76, L = [], hay = s.hay = Math.min(1 - noche * 0.62, 1 - (s.alarma || 0) * 1.02), PU = s.puente, fuegos = s.puestos.filter(e => e.k === 'fogon' && ve(e.a, e.b * SE, 8)), tinte = s.fauna && s.fauna.luz || 0;
    const fig = (k, fr, d, a, b, al) => { const q = A.F[k], g = q.v[d || 0]; let h = 0; if (PU && Math.abs(a - PU[0]) < 9 && Math.abs(b - PU[1]) < 5) { h = 2.1 * (1 - ((a - PU[0]) / 9) ** 2) + 0.1; b = PU[1] + clamp(b - PU[1], -1.3, 1.3); } L.push([g, g.f[fr % g.f.length], a, b, al, h, q.ppm, A.GV.p[k] ? 1 : 0, k === 'fogon' ? 1 : tinte === 1 && /^(espectro|sabueso)/.test(k) ? 0.95 : fuegos.reduce((m, f) => Math.max(m, (tinte ? 0.12 : 0.8) * clamp(1.25 - Math.hypot(f.a - a, f.b - b) / 4, 0, 1)), 0), k === 'fogon' ? (tinte ? 2 : 1) : tinte === 1 && /^(espectro|sabueso)/.test(k) ? 2 : 0]); };
    if (s.bancos) {
      const marino = (k, a, b, z, dx, dy, fase) => {
        if (!ve(a, b * SE, 9)) return;
        const q = A.F[k], g = q.v[rumbo(dx, dy)], f = g.f[Math.floor(fase) % g.f.length];
        const escala = (k === 'pez' ? .68 : k === 'hipocampo' ? 1.22 : 1) / q.ppm;
        const l = a - g.ax * escala, r = l + g.w * escala;
        const arriba = z + g.ay * escala / CE, abajo = arriba - g.h * escala / CE;
        const x = f[0]/A.GV.w, y = f[1]/A.GV.h, X = x+g.w/A.GV.w, Y = y+g.h/A.GV.h;
        cosa([[l,b,arriba],[r,b,arriba],[r,b,abajo],[l,b,abajo]],
          [[x,y],[X,y],[X,Y],[x,Y]], 0, .08, 1, 0);
      };
      for (const e of s.gente) if (e.n <= hay) {
        const fase = T * (e.k === 'hipocampo' ? 5 : 8) + e.n * 16;
        marino(e.k,e.a,e.b,2.5+e.n*1.6+.36*Math.sin(fase*.35),e.da,e.db,fase);
      }
      for (const banco of s.bancos) for (let i=0; i<6; i++) {
        const t = T*banco.w+banco.fase-i*.12, r = banco.r+(i%3-1)*1.2;
        marino('pez',banco.a+r*Math.cos(t),banco.b+.65*r*Math.sin(t),
          banco.z+.55*Math.sin(t*3+i),-Math.sin(t),.65*Math.cos(t),T*12+i);
      }
      return;
    }
    for (const e of s.gente) { if (e.n > hay && !e.carro || s.alarma > e.n) continue; if (e.carro && noche > 0.5 && e.n > 0.5) continue; if (!ve(e.a, e.b * SE, 7)) continue; if (e.carro && e.ox != null) { const h = Math.hypot(e.ox, e.oy) || 1; fig(e.carro, e.r | 0, e.dc, e.a - e.ox / h * TIRO, e.b - e.oy / h * TIRO, 1.9); } if (e.para > 0 && A.F[e.k + '.h']) fig(e.k + '.h', e.fh | 0, e.dir, e.a, e.b, (e.k === 'chico' ? 1.25 : 1.75) * te); else if (CUERPO[e.k] && e.guia && e.guia.para > 0 && A.F[e.k + '.p']) fig(e.k + '.p', T * 4 | 0, e.dir, e.a, e.b, 0.7); else fig(e.k, e.f | 0, e.dir, e.a, e.b, CUERPO[e.k] ? A.F[e.k].alto || 1.7 : (e.k === 'chico' ? 1.25 : 1.75) * te); }
    for (const e of s.quietos) { if (e.n > hay || !ve(e.a, e.b * SE, 4)) continue; fig(e.k, e.fh != null ? e.fh : e.k === 'q.siembra' ? Math.max(0, (T * 6 + e.f * 5) % 11 - 3 | 0) : e.k === 'q.pesca' ? [0, 1, 2, 3][(T * 1.4 + e.f) % 14 | 0] || 0 : 0, e.d, e.a, e.b, (e.k === 'q.sentado' ? 1.3 : e.k === 'chico.h' ? 1.25 : 1.7) * te); }
    for (const e of s.puestos) if (e.k && ve(e.a, e.b * SE, 5)) fig(e.k, e.k === 'fogon' ? (T * 12 + e.f) | 0 : (T * 1.5 + e.f) | 0, e.d, e.a, e.b, e.k === 'fogon' ? 0.3 : (A.F[e.k].alto || 2) * (e.k === 'pozo' ? 0.67 : 0.96));
    for (const e of s.pasto) if (e.vi = ve(e.a, e.b * SE, 4) && A.F[e.k].alto * ppm > 1.6 && !(noche > 0.6 && DUERME.test(e.k))) fig(e.k + (e.echado ? '.e' : e.anda ? '' : '.p'), e.f | 0, e.d, e.a, e.b, A.F[e.k].alto);
    if (noche > 0.02) for (const f of fuegos) { const r = (tinte === 4 ? 4.4 : 5.4) + Math.sin(T * 9 + f.f) * 0.18 + Math.sin(T * 23) * 0.1; cosa([[f.a - r, f.b + r, 0], [f.a + r, f.b + r, 0], [f.a + r, f.b - r, 0], [f.a - r, f.b - r, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], 5, tinte, 0, noche * (0.9 + Math.sin(T * 13 + f.f) * 0.07)); }
    L.sort((x, y) => y[3] - x[3]); const uv = (g, f, v) => { const J = v ? A.GV : A.GB, W = J.w, H = J.h, x0 = f[0] / W, x1 = (f[0] + g.w) / W, y0 = f[1] / H, y1 = (f[1] + g.h) / H; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; };
    for (const [g, f, a, b, al, h0, R, nv] of L) { if (h0) continue; const an = nv ? 0.62 : 0.85, l = -g.ax / R * an, r = (g.w - g.ax) / R * an, z = al, q = (u, t) => [a + HYs * u + LSX * z * t - LSX * 0.12, b - HXs * u + LSY * z * t, 0]; cosa([q(l, 1), q(r, 1), q(r, 0), q(l, 0)], uv(g, f, nv), 1, 0, nv); }
    for (const [g, f, a, b, , h0, R, nv, lu, fu] of L) { const l = a - g.ax / R, r = a + (g.w - g.ax) / R, z = g.ay / R / CE, d = (g.h - g.ay) / R / SE; cosa([[l, b, h0 + z], [r, b, h0 + z], [r, b - d, h0], [l, b - d, h0]], uv(g, f, nv), 0, lu, nv, fu); }
    if (noche < 0.6) for (const v of s.aves || []) { const t = T * v.w + v.f, a = v.a + Math.cos(t) * v.r, b = v.b + Math.sin(t) * v.r, h = t + (v.w > 0 ? Math.PI / 2 : -Math.PI / 2), c = Math.cos(h), n = Math.sin(h); for (let i = 0; i < v.n; i++) { const m = (i + 1 >> 1) * (i % 2 ? 1 : -1), x = a - c * Math.abs(m) * 2.2 - n * m * 2, y = b - n * Math.abs(m) * 2.2 + c * m * 2, al = Math.sin(T * 6 + i * 1.7 + v.f) * 0.5; if (!ve(x, y * SE + v.z * CE, 3)) continue; for (const w of [-1, 1]) cosa([[x + c * 0.2, y + n * 0.2, v.z], [x - n * w * 0.95 - c * 0.16, y + c * w * 0.95 - n * 0.16, v.z + al], [x - n * w * 0.9 - c * 0.2, y + c * w * 0.9 - n * 0.2, v.z + al], [x - c * 0.14, y - n * 0.14, v.z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 4, 0, 0, 0.95 * (1 - noche)); } }
  }
  // ---------- asedio ----------
  // s.sit lo llena mundo.js mientras hay sitiadores: { f: reino, dir: de qué lado están, as: están asaltando, eng: máquinas, d: 0-1 daño de la muralla, b: hay brecha, n: cuántos incendios, corre: el tiempo avanza, tapado(a, b): hay una tropa ahí }
  // La gente corre a esconderse (s.alarma), los edificios se prenden fuego (s.fue), y las máquinas (s.maq) tiran, golpean o se arriman. Las piedras y flechas (s.tiros) son solo dibujo: el daño lo lleva index.html.
  const TIPOS = ['catapulta', 'ariete', 'torre'];
  function borde(s, t) { const o = s.poblar, x = Math.cos(t), y = Math.sin(t); let r = o.Rm * 0.45; while (r < o.Rm * 1.9 && o.dm(x * r, y * r) < 0) r += 0.8; return r; } // a cuántos metros del centro está la muralla en ese rumbo
  function plantar(s, S) { // dónde va cada máquina
    const o = s.poblar, M = []; M.f = S.f; const va = (a, b) => o.firme(a, b) && !S.tapado(a, b); let p = null, dif = 9; for (const q of s.puertas || []) { if (q.k !== 'puerta') continue; const v = Math.abs(((Math.atan2(q.b, q.a) - S.dir) % TAU + TAU + Math.PI) % TAU - Math.PI); if (v < dif) { dif = v; p = q; } }
    for (const k of TIPOS.slice(0, S.eng)) { const m = { k, fr: 0, t: Math.random() * 3, gente: [] };
      if (k === 'ariete') { if (!p || dif > 1.9) { m.k = 'catapulta'; } else { const h = Math.hypot(p.a, p.b) || 1; m.x = p.a / h; m.y = p.b / h; m.pa = p.a; m.pb = p.b; m.lejos = q => [p.a + m.x * q, p.b + m.y * q]; } }
      if (k === 'torre') { let t = S.dir, mejor = 1e9; for (let i = -14; i <= 14; i++) { const g = S.dir + i * 0.06, r = borde(s, g), a = Math.cos(g) * r, b = Math.sin(g) * r, l = (s.puertas || []).reduce((v, q) => Math.min(v, Math.hypot(q.a - a, q.b - b)), 99), c = (l < 15 ? 50 : 0) + Math.abs(i) + (va(a * (1 + 8 / r), b * (1 + 8 / r)) ? 0 : 40) + (va(a * (1 + 22 / r), b * (1 + 22 / r)) ? 0 : 15); if (c < mejor) { mejor = c; t = g; } } const r = borde(s, t); m.x = Math.cos(t); m.y = Math.sin(t); m.lejos = q => [m.x * (r + q), m.y * (r + q)]; }
      if (m.k === 'catapulta') { let c = null; for (const l of [34, 42, 27, 50, 58]) for (let i = 0; i < 16 && !c; i++) { const g = S.dir + (i % 2 ? 1 : -1) * (Math.ceil(i / 2) * 0.09 + (M.length ? 0.2 : 0)), r = borde(s, g) + l, a = Math.cos(g) * r, b = Math.sin(g) * r; if (va(a, b) && va(a + 4, b) && va(a - 4, b) && va(a, b + 4) && !M.some(q => q.a0 && Math.hypot(q.a0 - a, q.b0 - b) < 11)) c = [a, b]; } if (!c) continue; m.a0 = c[0]; m.b0 = c[1]; const h = Math.hypot(...c); m.x = c[0] / h; m.y = c[1] / h; m.lejos = () => c; }
      [m.a, m.b] = m.lejos(26); m.d = rumbo(-m.x, -m.y); M.push(m); } return M;
  }
  function dispara(s, k, a0, b0, z0, a1, b1, z1, du) { if (s.tiros.length < 90) s.tiros.push({ k, a0, b0, z0, a1, b1, z1, du, t: 0 }); }
  function hereda(s, v) { // la escena se rearma (cayó la muralla, cambió de dueño): el fuego, la alarma y las máquinas siguen como estaban
    s.alarma = v.alarma; s.sit = v.sit; s.maq = v.maq; if (!v.fue) return; s.tiros = v.tiros; s.polvo = v.polvo; s.tf = 1; s.fue = []; for (const f of v.fue) { let q = null, m = 25; for (const e of s.poblar.E) { const l = Math.hypot(e.a - f.a, e.b - f.b); if (!e.fuera && l < m && !s.fue.some(g => g.e === e)) { m = l; q = e; } } if (q) s.fue.push({ ...f, e: q, a: q.a, b: q.b, z: Math.min(13, q.q.z[1]*(q.esc || 1)), r: clamp(Math.min(q.hx,q.hy),2,5) }); }
  }
  function asedio(s, dt) {
    const S = s.sit; if (!S && !s.alarma && !(s.fue && s.fue.length)) { s.maq = null; return; } const o = s.poblar; if (!s.fue) { s.fue = []; s.tiros = []; s.polvo = []; s.tf = 0; } if (S && !S.corre) dt = 0;
    s.alarma = clamp((s.alarma || 0) + (S ? dt / 9 : -dt / 12), 0, 1); const viv = s.fue.filter(f => !f.fin), n = S ? S.n : 0; s.tf -= dt;
    const prende = (a, b, R) => { let q = null, m = R; for (const e of o.E) { if (e.fuera || s.fue.some(f => f.e === e || Math.hypot(f.a - e.a, f.b - e.b) < 13)) continue; const l = Math.hypot(e.a - a, e.b - b); if (l < m) { m = l; q = e; } } if (q) { s.fue.push({ e: q, a: q.a, b: q.b, z: Math.min(13, q.q.z[1]*(q.esc || 1)), r: clamp(Math.min(q.hx, q.hy), 2, 5), k: 0.02, f: Math.random() }); s.tf = 1.2 + Math.random() * 2.5; } return q; };
    if (dt && s.tf < 0) { if (viv.length < n) { const g = S.dir + (Math.random() - 0.5) * 2, r = o.Rm * (0.35 + Math.random() * 0.5); prende(Math.cos(g) * r, Math.sin(g) * r, 40); s.tf = Math.max(s.tf, 0.4); } else if (viv.length > n) { viv[0].fin = 1; s.tf = S ? 2 : 3.5; } }
    for (const f of s.fue) f.k = clamp(f.k + (f.fin ? -dt / 9 : dt / 5), 0, 1); s.fue = s.fue.filter(f => !f.fin || f.k > 0);
    if (!S) s.maq = null; else { const ke = [S.f, S.eng, Math.round(S.dir * 3)].join(); if (S.eng && (!s.maq || s.maq.ke !== ke && !S.b)) { s.maq = plantar(s, S); s.maq.ke = ke; } else if (!S.eng) s.maq = null; }
    const pega = (a, b, z, e) => s.polvo.push({ a, b, z, e, t: 0, f: Math.random() }), muro = () => { const g = S.dir + (Math.random() - 0.5) * 0.7, r = borde(s, g); return [Math.cos(g) * r, Math.sin(g) * r]; };
    if (s.maq) for (const m of s.maq) { const [x, y] = m.lejos(m.k === 'ariete' ? (S.as ? 5.6 : 24) : S.as ? mix(24, 5.2, clamp(S.d * 1.25, 0, 1)) : 28), l = Math.hypot(x - m.a, y - m.b), p = Math.min(l, dt * 3); if (l > 0.01) { m.a += (x - m.a) / l * p; m.b += (y - m.b) / l * p; } m.t += dt; const pelea = S.as && !S.b;
      if (m.k === 'catapulta') { const q = m.t % 5.4; m.fr = !pelea ? 0 : q < 3.4 ? 0 : q < 3.5 ? 1 : q < 3.6 ? 2 : q < 3.7 ? 3 : q < 4.2 ? 4 : q < 4.6 ? 5 : q < 5 ? 6 : 7; if (m.fr === 2 && !m.ya) { m.ya = 1; const al = Math.random(), g = S.dir + (Math.random() - 0.5) * 0.9, r = o.Rm * (0.3 + 0.5 * Math.random()), [u, v] = al < 0.6 ? muro() : [Math.cos(g) * r, Math.sin(g) * r]; dispara(s, al < 0.35 ? 'fuego' : al < 0.6 || !n ? 'piedra' : 'fuego', m.a - m.x, m.b - m.y, 4, u, v, al < 0.6 ? 5 : 3, 1.7); } if (m.fr !== 2) m.ya = 0; }
      else if (m.k === 'ariete') { const q = m.t % 1.9; m.fr = !pelea || l > 1 ? 1 : q < 0.7 ? 0 : q < 0.8 ? 1 : q < 0.88 ? 2 : q < 1.1 ? 3 : q < 1.4 ? 4 : 5; if (m.fr === 3 && !m.ya) { m.ya = 1; pega(m.pa + m.x, m.pb + m.y, 1.6, 0.6); } if (m.fr !== 3) m.ya = 0; }
      else m.fr = S.d > 0.75 || S.b ? 2 : S.d > 0.6 ? 1 : 0;
      const nx = -m.y, ny = m.x, L = m.k === 'catapulta' ? [[2.6, 1], [-2.4, 2.4], [2.2, 3.6]] : m.k === 'ariete' ? [[2.6, 1], [-2.6, 1], [2.5, 4.4], [-2.5, 4.4]] : [[1.2, 4.2], [-1.2, 4.6], [0, 6]]; m.gente = L.map(([u, v], i) => ['lancero.q', (m.t * 2 + i * 3) | 0, m.d, m.a + nx * u + m.x * v, m.b + ny * u + m.y * v]); }
    if (S && S.as && !S.b && dt) { s.te = (s.te || 0) - dt; if (s.te < 0) { s.te = 0.07 + Math.random() * 0.16; const [x, y] = muro(), h = Math.hypot(x, y), l = 14 + Math.random() * 24, g = Math.atan2(y, x) + (Math.random() - 0.5) * 0.3, u = Math.cos(g) * (h + l), v = Math.sin(g) * (h + l); if (Math.random() < 0.6) dispara(s, 'flecha', x, y, 8.5, u, v, 0.6, 0.55 + l * 0.018); else dispara(s, Math.random() < 0.2 ? 'ardiente' : 'flecha', u, v, 1.6, x * 0.97, y * 0.97, 8, 0.6 + l * 0.018); } }
    for (const t of s.tiros) { t.t += dt / t.du; if (t.t >= 1 && (t.k === 'piedra' || t.k === 'fuego')) { pega(t.a1, t.b1, t.z1, 1.5); if (t.k === 'fuego' && viv.length < n && o.dm(t.a1, t.b1) < -4) prende(t.a1, t.b1, 16); } } s.tiros = s.tiros.filter(t => t.t < 1); for (const p of s.polvo) p.t += dt / 1.8; s.polvo = s.polvo.filter(p => p.t < 1);
  }
  function pintarAsedio(s, cosa, ve, T, noche, G) { // G: de lejos el fuego y las piedras crecen, para que se vean
    const cua = (a, b, z, r, m, c1, c2, c3) => cosa([[a - r, b, z + r / CE], [a + r, b, z + r / CE], [a + r, b, z - r / CE], [a - r, b, z - r / CE]], [[0, 0], [1, 0], [1, 1], [0, 1]], m, c1, c2, c3), luz = (a, b, r, k) => cosa([[a - r, b + r, 0], [a + r, b + r, 0], [a + r, b - r, 0], [a - r, b - r, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], 5, 0, 0, k);
    const humo = (a, b, z, e, f, k, n) => { for (let i = 0; i < n; i++) { const q = (T * 0.085 + f + i / n) % 1, r = (1.1 + q * 4.2) * e; cua(a + q * 10 * e + Math.sin(T * 0.5 + f * 9 + q * 3) * 0.6, b, z + q * 17 * e, r, 3, f, 2 + i / n * 0.9, Math.sin(Math.min(1, q * 5) * Math.PI / 2) * (1 - q * q) * k); } };
    for (const f of s.rotos) if (ve(f.a, f.b * SE + f.z * CE, 14)) humo(f.a, f.b - f.r * 0.3, f.z, 0.42, f.f, 0.34, 5);
    if (!s.fue) return;
    for (const f of s.fue) { if (!ve(f.a, f.b * SE + f.z * CE, 26)) continue; const b = f.b - f.r * .74, z = s.alto(f.a,b), k = f.k; luz(f.a, f.b - f.r - 2, 11 * G + Math.sin(T * 8 + f.f * 9) * 0.5, k * (0.35 + 0.6 * noche)); humo(f.a, b, z + f.z*.48 + G, G, f.f, 0.95 * k, 10);
      for (let i = 0; i < 6; i++) { const u = (i % 3 - 1) * f.r * 0.62 + (i > 2 ? f.r * 0.3 : 0), v = i > 2 ? -f.r * 0.5 : .35*Math.sin(i*4), h = (3.2 + Math.min(5,f.z*.45) + 2.2 * Math.sin(T * 5.3 + i * 2.1 + f.f * 7) * 0.35 + (i % 3 === 1 ? 1.6 : 0)) * G * (0.35 + 0.65 * k) * (0.7 + f.r * 0.1), w = (1.95 + (i % 2) * 0.55) * G * (0.5 + 0.5 * k), y = z + .5; cosa([[f.a + u - w, b + v, y + h], [f.a + u + w, b + v, y + h], [f.a + u + w, b + v, y - 0.5], [f.a + u - w, b + v, y - 0.5]], [[0, 0], [1, 0], [1, 1], [0, 1]], 7.3, f.f + i * 0.13, i * 0.17, Math.min(1, k * 1.6)); } }
    for (const p of s.polvo) if (ve(p.a, p.b * SE + p.z * CE, 8)) for (let i = 0; i < 4; i++) cua(p.a + Math.cos(i * 1.7 + p.f * 6) * p.t * 2.6 * p.e, p.b - 0.6, p.z + (Math.sin(i * 2.3) + 0.8) * p.t * 1.6 * p.e, (0.5 + p.t * 1.9) * p.e * G, 3, p.f, 4 + i * 0.2, (1 - p.t) * 0.75);
    for (const t of s.tiros) { const pos = q => { const l = Math.hypot(t.a1 - t.a0, t.b1 - t.b0); return [mix(t.a0, t.a1, q), mix(t.b0, t.b1, q), mix(t.z0, t.z1, q) + Math.sin(q * Math.PI) * l * (t.k === 'piedra' || t.k === 'fuego' ? 0.3 : 0.13)]; }, [a, b, z] = pos(t.t); if (!ve(a, b * SE + z * CE, 5)) continue;
      if (t.k === 'piedra' || t.k === 'fuego') { if (t.k === 'fuego') { for (let i = 1; i < 7; i++) { const q = pos(Math.max(0, t.t - i * 0.022)); cua(q[0], q[1], q[2], (0.75 - i * 0.07) * G, i > 3 ? 3 : 7, i * 0.21, i > 3 ? 2.2 : 0, 0.8 - i * 0.1); } } cua(a, b, z, 0.45 * G, 8, 0, 0, 1); if (t.k === 'fuego') cua(a, b - 0.1, z + 0.3, 0.85 * G, 7, 0.4, 0, 0.9); continue; }
      const p = pos(Math.max(0, t.t - 0.045)), x = a - p[0], y = (b - p[1]) * SE + (z - p[2]) * CE, l = Math.hypot(x, y) || 1, nx = -y / l * 0.05 * G, ny = x / l * 0.05 * G / CE, r = 1.2 * G / l; cosa([[a + nx, b, z + ny], [a - nx, b, z - ny], [a - x * r - nx, b, z - y * r / CE - ny], [a - x * r + nx, b, z - y * r / CE + ny]], [[0, 0], [1, 0], [1, 1], [0, 1]], 9, 0, 0, 0.9); if (t.k === 'ardiente') cua(a, b - 0.1, z + 0.1, 0.4, 7, 0.2, 0, 1); }
  }
  // ---------- tropas: soldados a escala real (mundo.js dice dónde está cada uno) ----------
  const TROPA = {}, CON_TROPA = new Set(['aldric', 'saltmar', 'eldwen', 'khardun', 'durnhal', 'thalyr', 'umbral', 'varn', 'myrr', 'neutral', 'troll', 'gigante', 'hada', 'triton', 'gnomo', 'centauro', 'asedio']); // reinos con su lámina tropa-<reino>
  function hojaTropa(f) { if (f in TROPA) { if (TROPA[f]) TROPA[f].uso = performance.now(); return TROPA[f]; } TROPA[f] = null; if (!gl || !CON_TROPA.has(f)) return null; Promise.all([fetch(`${DIR}tropa-${f}.json?${V}`).then(r => r.json()), imagen(`${DIR}tropa-${f}.webp?${V}`)]).then(async ([J, im]) => {
      // El mapa ya usa estandartes. La lámina reducida de los antiguos pelotones no se consulta.
      if (im.decode) await im.decode().catch(() => {});
      if (!gl) return;
      TROPA[f] = { J, X: subeHoja(im, { pre: 1, mip: 1, medio: 1 }), uso: performance.now() }; im.src = NADA; needFrame = true; }).catch(() => { }); return null; }
  const escalaRol=[1,.81,.94,.94,1.1,.93];
  function pintarTropa(s, H, L, cosa, ve, ppm) { // L: [figura, cuadro, rumbo, a, b]
    const J = H.J, W = J.w, h = J.h, PU = s.puente, gr = J.p.catapulta ? 1.12 : clamp(4.4 / (1.76 * ppm), 1, 1.7), V = []; // de muy lejos crecen apenas, para que se distingan
    for (const [k, fr, d, a, b0, sw, rol=0] of L) { if (!ve(a, b0 * SE, 6)) continue; const q = J.p[k]; if (!q) continue; const g = q.v[d]; let b = b0, z = 0; if (PU && Math.abs(a - PU[0]) < 9 && Math.abs(b - PU[1]) < 5) { z = 2.1 * (1 - ((a - PU[0]) / 9) ** 2) + 0.1; b = PU[1] + clamp(b - PU[1], -1.3, 1.3); } if (s.RE) z = s.alto(a, b); V.push([g, g.f[fr % g.f.length], a, b, z, q.ppm / (gr*escalaRol[rol]), sw, rol]); }
    V.sort((x, y) => y[3] - x[3]); const uv = (g, f) => { const x0 = f[0] / W, x1 = (f[0] + g.w) / W, y0 = f[1] / h, y1 = (f[1] + g.h) / h; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; };
    for (const [g, f, a, b, z0, R, sw] of V) { if (z0 || sw) continue; const l = -g.ax / R * 0.62, r = (g.w - g.ax) / R * 0.62, z = g.ay / R / CE * 0.92, q = (u, t) => [a + HYs * u + LSX * z * t - LSX * 0.12, b - HXs * u + LSY * z * t, 0]; cosa([q(l, 1), q(r, 1), q(r, 0), q(l, 0)], uv(g, f), 1, 0, 1); }
    const t = performance.now() / 1000;
    for (const [g, f, a, b, z0, R, sw, rol] of V) { if (sw) { // nadando: asoma de la cintura para arriba, sube y baja con la ola y deja espuma
        const w = (g.w - g.ax) / R, S = Math.min(1.6, g.ay / R / CE * 0.34) + 0.08 * Math.sin(t * 2.2 + a * 1.7 + b), fila = Math.max(4, g.ay - S * CE * R), l = a - g.ax / R, r = a + w, U = uv(g, f), y1 = (f[1] + fila) / h, e = Math.min(0.9, w * 0.55) * (1 + 0.15 * Math.sin(t * 3 + a)); cosa([[a - e, b + 0.12, 0], [a + e, b + 0.12, 0], [a + e, b - 0.3, 0], [a - e, b - 0.3, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], 3, (a * 0.37) % 1, 0.4, 0.32); cosa([[l, b, g.ay / R / CE - S], [r, b, g.ay / R / CE - S], [r, b, 0], [l, b, 0]], [U[0], U[1], [U[2][0], y1], [U[3][0], y1]], 0, 0, 1, -rol); continue; }
      const l = a - g.ax / R, r = a + (g.w - g.ax) / R, z = g.ay / R / CE, d = (g.h - g.ay) / R / SE; cosa([[l, b, z0 + z], [r, b, z0 + z], [r, b - d, z0], [l, b - d, z0]], uv(g, f), 0, 0, 1, -rol); }
  }
  const LSX = -LX, LSY = -LY, LSN = Math.hypot(LX, LY), HYs = -LSY / LSN, HXs = -LSX / LSN;

  // ---------- de la escena a la placa ----------
  function subir(s, foto) { // piezas quietas: de atrás hacia adelante, y su sombra en el mapa de sombras
    const arma = (L, W) => { L.sort((x, y) => y.b - x.b); const v = new Float32Array(L.length * 6 * 12); let n = 0; const u = new Float32Array(L.length * 6 * 7); let m = 0;
    for (const e of L) { n = pieza(v, n, e, W); const S = e.q.s; if (!S) continue; const z0 = e.z + e.q.z[0] * e.k, z1 = e.z + e.q.z[1] * e.k, bz = [e.a - e.z * LX, e.b - e.z * LY], c = [[S.p, S.q], [S.p + S.w * S.dp, S.q], [S.p + S.w * S.dp, S.q + S.h * S.dq], [S.p, S.q + S.h * S.dq]].map(([p, q]) => [bz[0] + e.k * (-HY * p + HX * q), bz[1] + e.k * (HX * p + HY * q)]); let x0 = S.x / W.zw, x1 = (S.x + S.w) / W.zw; const y0 = S.y / W.zh, y1 = (S.y + S.h) / W.zh; if (S.sg < 0) [x0, x1] = [x1, x0]; const t = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; for (const i of [0, 1, 2, 0, 2, 3]) { u[m++] = c[i][0]; u[m++] = c[i][1]; u[m++] = t[i][0]; u[m++] = t[i][1]; u[m++] = z0; u[m++] = z1; u[m++] = 0; } } return { v, n: n / 12, s: lote([[2, 0], [2, 2], [3, 4]], 7, u.subarray(0, m)), m: m / 7 }; }, Q = arma(s.fijo, s.A.J.t), CQ = s.cerros && s.cerros.length ? arma(s.cerros, s.CR.J.t) : null;
    s.nf = Q.n; s.vf = lote([[2, 0], [2, 2], [4, 4], [4, 8]], 12, Q.v); if (CQ) { s.nq = CQ.n; s.vq = lote([[2, 0], [2, 2], [4, 4], [4, 8]], 12, CQ.v); } s.vm = lote([[2, 0], [2, 2], [4, 4], [4, 8]], 12, null, 60 * 72); s.vc = lote([[3, 0], [2, 3], [4, 5]], 9, null, foto ? 0 : 60000 * 9);
    // Las fotos se exportan a un máximo de 1600 px. Reservar 4096 sólo para ciudades en vivo.
    const T = foto || CHICO ? (s.CA ? 1024 : 2048) : s.CA ? 2048 : 4096, tm = Math.min(T, gl.getParameter(gl.MAX_TEXTURE_SIZE)); s.Sm = textura({ w: tm, h: tm }, { uno: 1 }); s.sR = [s.g0[0], s.g0[1], 1 / s.gw, 1 / s.gh]; const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.Sm, 0); gl.viewport(0, 0, tm, tm); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.sombra.p); gl.uniform4fv(P.sombra.u.sR, s.sR); for (const [q, Z] of [[Q, s.A.Z], [CQ, s.CR && s.CR.Z]]) if (q) { pone(P.sombra, { Z }); gl.bindVertexArray(q.s.v); gl.drawArrays(gl.TRIANGLES, 0, q.m); gl.deleteBuffer(q.s.b); gl.deleteVertexArray(q.s.v); }
    if (s.RE) { const R = s.RE; s.vr = lote([[3, 0], [3, 3]], 6, R.V); s.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, R.I, gl.STATIC_DRAW); s.nr = R.I.length; gl.useProgram(P.sombraR.p); gl.uniform4fv(P.sombraR.u.sR, s.sR); gl.drawElements(gl.TRIANGLES, s.nr, gl.UNSIGNED_INT, 0); R.V = R.I = null; } gl.blendEquation(gl.FUNC_ADD); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); s.fijo = null;
  }
  function lote(at, n, datos, tam) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos || tam * 4, datos ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); at.forEach(([k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, n * 4, o * 4); }); return { v, b }; }
  function pieza(v, n, e, W) { const q = e.q, x0 = e.a + q.x * e.k, y1 = e.b * SE + e.z * CE + q.y * e.k, x1 = x0 + q.w / q.ppm * e.k, y0 = y1 - q.h / q.ppm * e.k, u0 = q.ax / W.w, u1 = (q.ax + q.w) / W.w, v0 = q.ay / W.h[q.hoja], v1 = (q.ay + q.h) / W.h[q.hoja], z0 = e.z + q.z[0] * e.k, z1 = e.z + q.z[1] * e.k, c = [[x0, y1, u0, v0], [x1, y1, u1, v0], [x1, y0, u1, v1], [x0, y0, u0, v1]]; for (const i of [0, 1, 2, 0, 2, 3]) { const t = c[i]; v[n++] = t[0]; v[n++] = t[1]; v[n++] = t[2]; v[n++] = t[3]; v[n++] = z0; v[n++] = z1; v[n++] = e.sesgo; v[n++] = e.fz; v[n++] = q.hoja; v[n++] = e.tono; v[n++] = e.id; v[n++] = e.pl ? (y0 - 0.02) / SE : e.mu ? 2e6 : 1e6; } return n; }
  function pone(o, t) { for (const k in t) if (o.u[k] != null && t[k]) { gl.activeTexture(gl.TEXTURE0 + NU[k]); gl.bindTexture(k === 'T' ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, t[k]); gl.uniform1i(o.u[k], NU[k]); } }
  const tira = q => { if (!q || !gl) return; gl.deleteTexture(q.E); gl.deleteTexture(q.X); gl.deleteRenderbuffer(q.d); gl.deleteFramebuffer(q.f); };
  function blanco(w, h) { if (F && F.w === w && F.h === h) return; tira(F); QS.forEach(tira); QS.length = 0; F = lienzo(w, h); }
  // con la cámara quieta, el suelo y las piezas fijas se guardan ya dibujados: cada cuadro solo repinta lo que se mueve
  const QS = []; let zona = [0, 0, 0, 0];
  function quieto(s, k, w, h, T) { // el guardado de esta escena: null si la cámara se está moviendo; .listo si ya sirve
    if (s.k1 !== k) { s.k1 = k; return null; } let q = QS.find(e => e.s === s); if (!q) { const max = CHICO ? 2 : 5; if (QS.length < max) QS.push(q = lienzo(w, h)); else { q = QS.reduce((a, b) => a.T < b.T ? a : b); if (T - q.T < 0.5) return null; } q.s = s; q.k = ''; } q.T = T; q.listo = q.k === k; q.k = k; return q;
  }
  function copia(de, a) { const [x, y, W, H] = zona, y0 = a.h - y - H; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, de.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a.f); const r = m => gl.blitFramebuffer(x, y0, x + W, y0 + H, x, y0, x + W, y0 + H, m, gl.NEAREST); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); r(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]); r(gl.COLOR_BUFFER_BIT); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); }
  let BIO = null, BW = 1, BH = 1; const CYM = 0.62;
  function bioma(d, w, h, W, H) { if (!gl) return false; if (BIO) gl.deleteTexture(BIO); BIO = textura({ w, h, d }); gl.bindTexture(gl.TEXTURE_2D, BIO); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); BW = W; BH = H; QS.forEach(q => { q.k = ''; }); return true; } // el mapa del mundo en chico: una sola textura para todas las escenas, así una provincia se funde con la otra
  function lienzo(w, h) { const F = { w, h, T: 0, E: textura({ w, h }), X: textura({ w, h }, { cerca: 1 }), d: gl.createRenderbuffer(), f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, F.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.E, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, F.X, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, F.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, F.d); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return F; }
  const BM = new Float32Array(120 * 72), BC = new Float32Array(60000 * 9); let nc = 0;
  const cosa = (p, u, m, c1 = 0, c2 = 0, c3 = 0) => { if (nc > BC.length - 60) return; for (const i of [0, 1, 2, 0, 2, 3]) { BC[nc++] = p[i][0]; BC[nc++] = p[i][1]; BC[nc++] = p[i][2]; BC[nc++] = u[i][0]; BC[nc++] = u[i][1]; BC[nc++] = m; BC[nc++] = c1; BC[nc++] = c2; BC[nc++] = c3; } };
  function dibujar(s, c, T, noche, marca, w, h) { // c: {x, y, z} de ciudad.js en unidades del mapa; w,h en píxeles; z en píxeles por unidad
    if (!gl) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } blanco(w, h); const K = s.K, ppm = c.z / K, cam = [c.x * K, -c.y * K, 2 * ppm / w, 2 * ppm / h], com = { Sm: s.Sm, Bm: BIO && s.PV && s.r.site ? BIO : null }, A = s.A, an = w / ppm / 2, al = h / ppm / 2, ve = (a, y, m) => Math.abs(a - cam[0]) < an + m && Math.abs(y - cam[1]) < al + m;
    const usa = (o, t) => { gl.useProgram(o.p); pone(o, Object.assign({}, com, t)); if (o.u.sR) gl.uniform4fv(o.u.sR, s.sR); if (o.u.t) gl.uniform1f(o.u.t, T); if (o.u.noche) gl.uniform1f(o.u.noche, noche); if (o.u.bS) { const q = s.r.site; if (com.Bm) gl.uniform4f(o.u.bS, q.x / BW, q.y / BH, 1 / K / BW, -CYM / K / BH); else gl.uniform4f(o.u.bS, 0, 0, 0, 0); } if (o.u.clima) gl.uniform3f(o.u.clima, s.clima[0], s.clima[1], s.PV ? 1 : 0); if (o.u.cam) gl.uniform4fv(o.u.cam, cam); };
    zona = [0, 0, w, h]; if (c.funde) { const f = v => Math.round(v), x0 = f(w / 2 + (-s.SX * K - cam[0]) * ppm), y0 = f(h / 2 + (-(s.SY + s.OY) * K - cam[1]) * ppm), xa = clamp(x0, 0, w), ya = clamp(y0, 0, h), xb = clamp(x0 + f(2 * s.SX * K * ppm), 0, w), yb = clamp(y0 + f(2 * s.SY * K * ppm), 0, h); zona = [xa, h - yb, xb - xa, yb - ya]; if (xb <= xa || yb <= ya) return true; }
    const Q = quieto(s, [c.x, c.y, c.z, w, h, marca].join(), w, h, T), corta = () => { gl.disable(gl.SCISSOR_TEST); if (c.funde) { gl.enable(gl.SCISSOR_TEST); gl.scissor(zona[0], h - zona[1] - zona[3], zona[2], zona[3]); } };
    gl.viewport(0, 0, w, h); corta(); if (!Q || !Q.listo) { gl.bindFramebuffer(gl.FRAMEBUFFER, Q ? Q.f : F.f); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
    usa(P.suelo, { M1: s.M1, M2: s.M2, M3: s.M3, T: A.T }); gl.uniform4fv(P.suelo.u.gR, s.sR); gl.bindVertexArray(P.tri); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (s.nr) { usa(P.relieve, { T: A.T }); gl.uniform2f(P.relieve.u.org, ...s.RE.o); gl.bindVertexArray(s.vr.v); gl.drawElements(gl.TRIANGLES, s.nr, gl.UNSIGNED_INT, 0); } if (s.nq) { usa(P.pieza, { A0: s.CR.L, D0: s.CR.D, A1: s.CR.L, D1: s.CR.D }); gl.uniform1f(P.pieza.u.marca, -9); gl.bindVertexArray(s.vq.v); gl.drawArrays(gl.TRIANGLES, 0, s.nq); } usa(P.pieza, { A0: A.L[0], D0: A.D[0], A1: A.L[1] || A.L[0], D1: A.D[1] || A.D[0] }); gl.uniform1f(P.pieza.u.marca, marca || -9); gl.bindVertexArray(s.vf.v); gl.drawArrays(gl.TRIANGLES, 0, s.nf); }
    if (Q) copia(Q, F); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (Q) { usa(P.pieza, { A0: A.L[0], D0: A.D[0], A1: A.L[1] || A.L[0], D1: A.D[1] || A.D[0] }); gl.uniform1f(P.pieza.u.marca, marca || -9); }
    // lo que se mueve
    nc = 0; let n = 0; const mv = s.movil.concat((s.aspas || []).map(q => ({ q: A.k.aspas[Math.floor(((T * 0.09 + q.f) * 8) % 8)][0], a: q.a, b: q.b, z: 0, k: 1, sesgo: 0.5, tono: 1, id: 0, fz: -0.4 }))).filter(e => ve(e.a, e.b * SE, 26)).sort((x, y) => y.b - x.b); for (const e of mv) { if (n > BM.length - 72) break; n = pieza(BM, n, e, A.J.t); }
    if (n) { gl.bindVertexArray(s.vm.v); gl.bindBuffer(gl.ARRAY_BUFFER, s.vm.b); if (s.tm !== 1) { gl.bufferData(gl.ARRAY_BUFFER, BM.byteLength, gl.DYNAMIC_DRAW); s.tm = 1; } gl.bufferSubData(gl.ARRAY_BUFFER, 0, BM, 0, n); gl.drawArrays(gl.TRIANGLES, 0, n / 12); }
    pintar(s, cosa, ve, T, ppm, noche);
    for (const m of s.mastil) { const W = m.w, hh = W * 0.52, N = 10; if (!ve(m.a, m.b * SE + m.z * CE, W * 2)) continue; const on = u => (Math.sin(T * 4.6 - u * 7.5 + m.f) * 0.055 + Math.sin(T * 7.1 - u * 14 + m.f * 2) * 0.022) * W * u, zt = m.z - 0.12, pt = (u, v) => [m.a + W * u * (0.985 - 0.02 * Math.sin(T * 4.6 - u * 5)), m.b, zt - v * hh / CE * 0.8 + (on(u) - 0.05 * W * u * u) / CE]; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; cosa([pt(a, 0), pt(b, 0), pt(b, 1), pt(a, 1)], [[a, 0], [b, 0], [b, 1], [a, 1]], 2, m.f); } }
    for (const m of s.humo) { if (!ve(m.a, m.b * SE + m.z * CE, 8)) continue; for (let i = 0; i < 6; i++) { const f = (T * 0.11 + m.f + i / 6) % 1, r = (0.35 + f * 1.7) * m.e, a = m.a + f * 2.6 + Math.sin(T * 0.6 + m.f * 9 + f * 3) * 0.3, z = m.z + f * 6.5 * m.e, q = Math.sin(Math.min(1, f * 5) * Math.PI / 2) * (1 - f) * 0.5 * (1 - noche * 0.6); cosa([[a - r, m.b, z + r / CE], [a + r, m.b, z + r / CE], [a + r, m.b, z - r / CE], [a - r, m.b, z - r / CE]], [[0, 0], [1, 0], [1, 1], [0, 1]], 3, m.f, i / 6, q); } }
    pintarAsedio(s, cosa, ve, T, noche, clamp(6 / ppm, 1.15, 2));
    if (nc) { usa(P.cosa, { G: A.G, B: A.B, V: A.V }); gl.bindVertexArray(s.vc.v); gl.bindBuffer(gl.ARRAY_BUFFER, s.vc.b); if (s.foto) gl.bufferData(gl.ARRAY_BUFFER, nc * 4, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BC, 0, nc); gl.drawArrays(gl.TRIANGLES, 0, nc / 9); }
    for (const [f, L] of [...(c.tropas || []), ...(s.maq && s.maq.length ? [['asedio', s.maq.map(m => [m.k, m.fr, m.d, m.a, m.b])], [s.maq.f, s.maq.flatMap(m => m.gente)]] : [])]) { const H = hojaTropa(f); if (!H) continue; nc = 0; pintarTropa(s, H, L, cosa, ve, ppm); if (!nc) continue; usa(P.cosa, { G: A.G, B: A.B, V: H.X }); gl.bindVertexArray(s.vc.v); gl.bindBuffer(gl.ARRAY_BUFFER, s.vc.b); if (s.foto) gl.bufferData(gl.ARRAY_BUFFER, nc * 4, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BC, 0, nc); gl.drawArrays(gl.TRIANGLES, 0, nc / 9); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (c.funde) { gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); } gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); usa(P.final, { E: F.E, X: F.X }); gl.uniform1f(P.final.u.arrecife, s.p.terrain === 'arrecife' ? 1 : 0); gl.uniform2f(P.final.u.res, w, h); gl.uniform4f(P.final.u.borde, s.CA ? 1 : 0, -s.OY * K, c.funde ? s.SX * K : 0, s.SY * K); gl.bindVertexArray(P.tri); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); return true;
  }
  function tocar(s, x, y) { // edificio bajo el dedo: x,y en unidades del mapa
    const K = s.K, a = x * K, yy = -y * K; let best = null, bb = 1e9; for (const it of s.items) for (let z = it.z; z >= 0; z -= 0.7) { const [u, v] = aM(a, (yy - z * CE) / SE); if (Math.abs(u - it.x) <= it.hx && Math.abs(v - it.y) <= it.hy) { const b = (it.y - it.x) * H2; if (b < bb) { bb = b; best = it; } break; } } return best;
  }
  function soltar(s) { if (!s || !gl) return; for (const t of [s.M1, s.M2, s.M3, s.Sm]) gl.deleteTexture(t); if (s.ib) gl.deleteBuffer(s.ib); for (const v of [s.vf, s.vm, s.vc, s.vq, s.vr]) if (v) { gl.deleteBuffer(v.b); gl.deleteVertexArray(v.v); } const i = QS.findIndex(q => q.s === s); if (i >= 0) { QS[i].s = null; QS[i].k = ''; QS[i].T = -9; } }
  // G3 · plano sin WebGL: mismos p, r y C que armar (rnd nuevo con la misma semilla); devuelve el plano o null si seguir() cortó
  const planoDe = (p, r, C) => armar(p, r, Object.assign({}, C, { hueco: 1 }));
  const api = { get listo() { return !!gl; }, REINOS, adelanta, prepararArte: arte, hojaTropa, CON_TROPA, rumbo, bioma, podar, caidas: 0, armar, plano: planoDe, hereda, dibujar, paso, tocar, soltar, motor, get cv() { return cv; }, get zona() { return zona; }, prueba: 0, SE, CE, perdido: false }; return api;
})();
