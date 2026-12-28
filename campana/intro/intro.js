/* Introducción de la campaña de Valdmora: escenas ilustradas con cámara, humo, brasas, textos y música.
   Uso: const i = ValdIntro.abrir({ base: 'campana/intro/', lang: 'es', version: 'larga' | 'corta', alTerminar() {}, alSaltar() {} });
   Hay que llamarla desde un clic, para que el navegador deje sonar la música.
   Locución: la versión larga tiene una pista por idioma con la música y la voz ya mezcladas (en el iPhone no se puede bajar el volumen de la
   música desde el código, así que mezclarlas en vivo taparía la voz). VOZ dice en qué segundo de cada escena entra cada frase.
   Las escenas van en compases porque la música está compuesta sobre ellos. Si una voz necesita más lugar, se cambia "c" y se vuelven a
   generar la música y las tres pistas con el mismo reparto (coronas/campana/intro/fuente y voz-gemini en la carpeta del proyecto). */
(() => {
  const BAR = 4 * 60 / 76; // 4 tiempos a 76 por minuto
  // n: número de ilustración · c: compases · cam: [x, y, zoom] al empezar y al terminar · alto: foco horizontal en pantallas verticales · p: partículas
  // epico: textos grandes en letras doradas, para la victoria contra Umbral
  // t: textos (es, en, pt); en la versión corta, con el compás en que entran y salen; en la larga, los tiempos salen de VOZ · golpes: compases en que tiembla la imagen · rel: cuánto relieve (menos donde hay columnas, que si no se doblan)
  const LARGA = [
    { n: 1, c: 4, cam: [[.46, .5, 1.04], [.5, .5, 1.2]], alto: [.35, .55], p: { ceniza: 90, brasa: 40 }, t: [
      ['Hace más de dos siglos, el cielo del este se volvió gris.', 'More than two centuries ago, the eastern sky turned grey.', 'Há mais de dois séculos, o céu do leste ficou cinza.'],
      ['De las grietas de Umbral salió un ejército de ceniza.', 'Out of the cracks of Umbral marched an army of ash.', 'Das fendas de Umbral saiu um exército de cinza.']] },
    { n: 2, c: 2, cam: [[.42, .52, 1.2], [.5, .5, 1.08]], alto: [.3, .5], p: { ceniza: 130, brasa: 25 }, t: [
      ['Cada reino peleó por su lado.', 'Each kingdom fought on its own.', 'Cada reino lutou por conta própria.'],
      ['Y cada uno perdió.', 'And each one lost.', 'E cada um perdeu.']] },
    { n: 3, c: 4, cam: [[.36, .56, 1.28], [.56, .5, 1.08]], alto: [.24, .72], p: { brasa: 110, ceniza: 30 }, t: [
      ['Al mundo lo salvaron otros:', 'It was others who saved the world:', 'Quem salvou o mundo foram outros:'],
      ['trolls, centauros, gigantes, hadas, tritones y gnomos.', 'trolls, centaurs, giants, fairies, tritons and gnomes.', 'trolls, centauros, gigantes, fadas, tritões e gnomos.']] },
    { n: 13, c: 2, cam: [[.36, .46, 1.34], [.56, .52, 1.08]], alto: [.34, .62], p: { nieve: 90, brasa: 70 }, golpes: [0.02, 1.02], epico: 1, t: [
      ['Los gigantes trajeron el invierno.', 'The giants brought the winter.', 'Os gigantes trouxeram o inverno.'],
      ['Los trolls no cedieron ni un paso.', 'The trolls did not yield a single step.', 'Os trolls não cederam um só passo.']] },
    { n: 14, c: 2, cam: [[.33, .52, 1.3], [.6, .46, 1.1]], alto: [.26, .74], p: { polvo: 80, ceniza: 50 }, epico: 1, t: [
      ['Juntos hicieron retroceder a Umbral', 'Together they drove Umbral back', 'Juntos fizeram Umbral recuar'],
      ['hasta las montañas del este.', 'to the mountains of the east.', 'até as montanhas do leste.']] },
    { n: 15, c: 3, rel: .5, cam: [[.5, .54, 1.06], [.505, .54, 1.42]], alto: [.44, .51], p: { nieve: 70, brasa: 80 }, golpes: [1.07, 2.03], epico: 1, t: [
      ['La empujaron tras una puerta colosal', 'They forced it behind a colossal door', 'Empurraram-na para trás de uma porta colossal'],
      ['y entre todos la cerraron.', 'and, all as one, they closed it.', 'e, todos juntos, a fecharam.']] },
    { n: 4, c: 3, cam: [[.5, .44, 1.04], [.515, .48, 1.34]], alto: [.5, .515], p: { nieve: 110 }, golpes: [.4, 1.24], epico: 1, t: [
      ['Los gnomos la sellaron con el Gran Cerrojo.', 'The gnomes sealed it with the Great Lock.', 'Os gnomos a selaram com o Grande Ferrolho.'],
      ['Detrás, la ceniza quedó dormida.', 'Behind it, the ash fell asleep.', 'Atrás dele, a cinza adormeceu.']] },
    { n: 5, c: 4, rel: .22, cam: [[.52, .46, 1.36], [.52, .5, 1.1]], alto: [.38, .66], p: { polvo: 90 }, t: [
      ['Sobre un trono de sal, todos juraron:', 'Upon a throne of salt, they all swore:', 'Sobre um trono de sal, todos juraram:'],
      ['un solo rey, una puerta cerrada y una silla para cada pueblo.', 'one king, one closed door, and a seat for every people.', 'um só rei, uma porta fechada e uma cadeira para cada povo.']] },
    { n: 6, c: 2, rel: .22, cam: [[.4, .56, 1.24], [.6, .56, 1.24]], alto: [.2, .8], p: { polvo: 110 }, t: [
      ['Las seis sillas se tallaron.', 'The six seats were carved.', 'As seis cadeiras foram talhadas.'],
      ['Nadie los llamó a sentarse.', 'No one was ever called to sit.', 'Ninguém os chamou para sentar.']] },
    { n: 7, c: 3, cam: [[.5, .54, 1.08], [.36, .44, 1.34]], alto: [.55, .33], p: { niebla: 1, polvo: 20 }, t: [
      ['Los reinos les quitaron la tierra a quienes los habían salvado.', 'The kingdoms took the land of those who had saved them.', 'Os reinos tomaram a terra de quem os havia salvado.'],
      ['Y los pueblos antiguos se fueron sin hacer ruido.', 'And the ancient peoples left without a sound.', 'E os povos antigos foram embora sem fazer barulho.']] },
    { n: 8, c: 3, cam: [[.5, .5, 1.05], [.42, .5, 1.36]], alto: [.72, .39], p: { polvo: 40 }, t: [
      ['Pasaron dos siglos.', 'Two centuries went by.', 'Passaram-se dois séculos.'],
      ['El rey Aldemar llevaba al cuello la única llave del Cerrojo.', 'King Aldemar wore the only key to the Lock around his neck.', 'O rei Aldemar levava no pescoço a única chave do Ferrolho.']] },
    { n: 9, c: 3, rel: .22, cam: [[.5, .42, 1.3], [.5, .54, 1.08]], alto: [.5, .47], p: { nieve: 50, brasa: 12 }, t: [
      ['Hace tres inviernos, la corte anunció que lo había matado una fiebre.', 'Three winters ago, the court announced that a fever had killed him.', 'Há três invernos, a corte anunciou que uma febre o havia matado.'],
      ['No dejó heredero. La llave no apareció.', 'He left no heir. The key was never found.', 'Não deixou herdeiro. A chave não apareceu.']] },
    { n: 10, c: 2, cam: [[.5, .5, 1.22], [.5, .46, 1.06]], alto: [.2, .74], p: { brasa: 40, polvo: 30 }, t: [
      ['Cada casa culpó a las otras.', 'Every house blamed the others.', 'Cada casa culpou as outras.'],
      ['Y todas afilaron la espada.', 'And they all sharpened their swords.', 'E todas afiaram a espada.']] },
    { n: 11, c: 5, cam: [[.52, .5, 1.04], [.515, .46, 1.5]], alto: [.5, .54], p: { nieve: 70, ceniza: 70, brasa: 40 }, golpes: [2.25, 2.4, 2.55, 3.9, 4.05, 4.2], t: [
      ['Mientras tanto, en el este, la puerta empezó a ceder.', 'Meanwhile, in the east, the door began to give way.', 'Enquanto isso, no leste, a porta começou a ceder.'],
      ['Del otro lado, alguien golpea.', 'On the other side, someone is knocking.', 'Do outro lado, alguém está batendo.']] },
    { n: 12, c: 5, rel: .22, cam: [[.5, .56, 1.34], [.5, .5, 1.06]], alto: [.5, .5], p: { ceniza: 80, polvo: 50 }, t: [
      ['El Trono de Sal está vacío.', 'The Salt Throne is empty.', 'O Trono de Sal está vazio.']], titulo: 2 },
  ];
  // segundo de la escena en que Riko empieza cada frase, en el orden de LARGA
  const VOZ = {
    es: [[0.63, 6.81], [0.19, 3.22], [0.38, 4.11], [0.13, 3.0], [0.13, 3.3], [0.13, 4.11], [0.25, 5.94], [0.38, 5.05], [0.25, 3.32], [0.25, 4.74], [0.38, 3.32], [0.25, 5.05], [0.19, 3.16], [0.47, 8.68], [0.63]],
    en: [[0.63, 7.05], [0.19, 3.22], [0.38, 4.11], [0.13, 3.0], [0.13, 3.16], [0.13, 4.11], [0.25, 5.94], [0.38, 5.05], [0.25, 3.32], [0.25, 4.74], [0.38, 3.32], [0.25, 5.05], [0.19, 3.16], [0.47, 8.68], [0.63]],
    pt: [[0.63, 6.87], [0.19, 3.3], [0.38, 4.11], [0.13, 3.0], [0.13, 3.55], [0.13, 4.11], [0.25, 5.94], [0.38, 5.05], [0.25, 3.43], [0.25, 4.74], [0.38, 3.32], [0.25, 5.05], [0.19, 3.16], [0.47, 8.68], [0.63]],
  };
  // Versión corta (22 compases, 1:10): una sola frase por escena. n: número de ilustración; lo que no se escribe acá sale de la larga.
  const CORTA = [
    { n: 1, c: 2, t: [[0.25, 1.95, 'Hace más de dos siglos, un ejército de ceniza salió del este.', 'More than two centuries ago, an army of ash came out of the east.', 'Há mais de dois séculos, um exército de cinza saiu do leste.']] },
    { n: 3, c: 2, t: [[0.1, 1.95, 'Seis pueblos antiguos salvaron a los reinos', 'Six ancient peoples saved the kingdoms', 'Seis povos antigos salvaram os reinos']] },
    { n: 4, c: 2, golpes: [1], t: [[0.1, 1.95, 'y encerraron la ceniza tras el Gran Cerrojo.', 'and locked the ash behind the Great Lock.', 'e trancaram a cinza atrás do Grande Ferrolho.']] },
    { n: 5, c: 2, t: [[0.1, 1.95, 'A cambio, los reinos les prometieron seis sillas junto al trono.', 'In return, the kingdoms promised them six seats beside the throne.', 'Em troca, os reinos lhes prometeram seis cadeiras junto ao trono.']] },
    { n: 6, c: 2, t: [[0.1, 1.95, 'Nunca los dejaron sentarse.', 'They were never allowed to sit.', 'Nunca os deixaram sentar.']] },
    { n: 9, c: 3, t: [[0.1, 1.5, 'Hace tres inviernos murió el rey, sin heredero.', 'Three winters ago the king died without an heir.', 'Há três invernos o rei morreu, sem herdeiro.'], [1.55, 2.93, 'La llave del Cerrojo desapareció con él.', 'The key to the Lock vanished with him.', 'A chave do Ferrolho desapareceu com ele.']] },
    { n: 10, c: 2, t: [[0.08, 1.95, 'Ahora todos quieren su corona.', 'Now everyone wants his crown.', 'Agora todos querem a sua coroa.']] },
    { n: 11, c: 3, golpes: [1.25, 1.4, 1.55, 2.2, 2.35, 2.5], t: [[0.1, 1.2, 'Y en el este, la puerta empieza a ceder.', 'And in the east, the door begins to give way.', 'E no leste, a porta começa a ceder.'], [1.7, 2.93, 'Del otro lado, alguien golpea.', 'On the other side, someone is knocking.', 'Do outro lado, alguém está batendo.']] },
    { n: 12, c: 4, titulo: 1, t: [[0.05, 0.95, 'El Trono de Sal está vacío.', 'The Salt Throne is empty.', 'O Trono de Sal está vazio.']] },
  ].map(e => ({ ...LARGA.find(x => x.n === e.n), epico: 0, ...e }));
  const VERS = { larga: { esc: LARGA, mus: l => `narrada-${l}.mp3`, voz: VOZ, credito: 1 }, corta: { esc: CORTA, mus: () => 'musica-corta.mp3' } };
  const UI = {
    es: { saltar: 'Saltar', pausa: 'Pausar', seguir: 'Seguir', son: 'Sonido', escena: 'Escena', sub: 'El trono ya no se hereda: se conquista.<br>¿Te atreves a tomarlo?', empezar: 'Comenzar', otra: 'Ver de nuevo', cred: 'Música: fragmentos de Into The Wilds, Fate and Fortune y Memories Of Stone, de' },
    en: { saltar: 'Skip', pausa: 'Pause', seguir: 'Resume', son: 'Sound', escena: 'Scene', sub: 'The throne is no longer inherited. It is conquered.<br>Do you dare to take it?', empezar: 'Begin', otra: 'Watch again', cred: 'Music: excerpts from Into The Wilds, Fate and Fortune and Memories Of Stone, by' },
    pt: { saltar: 'Pular', pausa: 'Pausar', seguir: 'Continuar', son: 'Som', escena: 'Cena', sub: 'O trono já não se herda: se conquista.<br>Você ousa tomá-lo?', empezar: 'Começar', otra: 'Ver de novo', cred: 'Música: trechos de Into The Wilds, Fate and Fortune e Memories Of Stone, de' },
  };
  for (const { esc } of Object.values(VERS)) { let t = 0; for (const e of esc) { e.ini = t; e.dur = e.c * BAR; t += e.dur; } esc.total = t; }
  const FUN = .9; // segundos de fundido entre escenas

  const CSS = `
.vint{outline:0;position:fixed;inset:0;z-index:9999;background:#050403;overflow:hidden;font-family:"Alegreya Sans","Segoe UI",system-ui,sans-serif;color:#f4e9cf;user-select:none;-webkit-user-select:none}
.vint canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.vint .txt{position:absolute;left:50%;bottom:max(11vh,76px);transform:translateX(-50%);width:min(900px,calc(100% - 44px));margin:0;text-align:center;font-size:clamp(23px,2.7vw,38px);line-height:1.28;font-weight:500;text-wrap:balance;text-shadow:0 1px 3px #000,0 0 22px #000,0 0 40px #000;pointer-events:none}
@media(max-aspect-ratio:9/10){.vint .txt{bottom:auto;top:71%}}
.vint .txt.epi{width:min(1240px,calc(100% - 36px));font:700 clamp(27px,4.3vw,66px)/1.14 "Cinzel","Cinzel Decorative",Georgia,serif;text-transform:uppercase;letter-spacing:.03em;text-shadow:none;color:transparent;background:linear-gradient(100deg,transparent 42%,rgba(255,255,255,.95) 50%,transparent 58%) var(--luz,150%) 0/260% 100% no-repeat,linear-gradient(#fff3c9,#f3cf78 46%,#c98a2c 78%,#f0cd78);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 2px 1px #1c0f02) drop-shadow(0 0 14px rgba(0,0,0,.95)) drop-shadow(0 0 26px rgba(236,160,50,.5))}
.vint .tit{position:absolute;left:0;right:0;top:9%;text-align:center;pointer-events:none;opacity:0;padding:0 16px}
.vint .tit b{display:block;font:700 clamp(42px,9vw,124px)/1 "Cinzel Decorative",Georgia,serif;color:#f0cd78;text-shadow:0 2px 0 #3b2506,0 0 40px rgba(0,0,0,.9),0 0 90px rgba(233,170,70,.35)}
.vint .tit span{display:block;margin-top:.45em;font-size:clamp(23px,3vw,42px);line-height:1.2;font-weight:700;text-wrap:balance;text-shadow:0 1px 3px #000,0 0 20px #000}
.vint .tit.pel b{font-size:clamp(38px,7vw,96px)}.vint .tit.pel span{font-size:clamp(19px,2.2vw,30px);font-weight:500}.vint .tit.pel ol{list-style:none;counter-reset:p;display:inline-block;margin:.9em 0 0;padding:.7em 1.3em;text-align:left;background:rgba(10,7,4,.62);border:1px solid rgba(240,205,120,.35);border-radius:8px}.vint .tit.pel li{padding-left:1.3em;text-indent:-1.3em;counter-increment:p;margin:.35em 0}.vint .tit.pel li:before{content:counter(p);text-indent:0;display:inline-block;width:1.3em;color:#f0cd78;font-weight:700}
.vint .fin{position:absolute;left:0;right:0;bottom:max(12vh,84px);display:flex;flex-wrap:wrap;gap:12px;justify-content:center;opacity:0;visibility:hidden;transition:opacity .8s}
.vint .fin.ver{opacity:1;visibility:visible}
.vint button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;min-height:44px;min-width:44px;touch-action:manipulation}
.vint button:focus-visible{outline:2px solid #f0cd78;outline-offset:2px}
.vint .fin button{font-size:19px;padding:11px 28px;border-radius:6px;border:1px solid rgba(240,205,120,.55);background:rgba(16,11,6,.72)}
.vint .fin small{flex-basis:100%;text-align:center;font-size:8pt;line-height:1.35;padding:0 20px;text-shadow:0 1px 3px #000,0 0 12px #000}.vint .fin a{color:#f0cd78}
.vint .fin .ok{background:#d9a63f;border-color:#f3d488;color:#201304;font-weight:700}
.vint .bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:6px;padding:0 max(14px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));transition:opacity .5s}
.vint.quieto .bar{opacity:.25}
.vint .bar svg{width:22px;height:22px;display:block;margin:auto;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vint .pts{flex:1;display:flex;gap:4px;min-width:0}
.vint .pts button{flex:1;min-width:0;padding:0;display:flex;align-items:center}
.vint .pts i{display:block;height:3px;width:100%;border-radius:2px;background:rgba(244,233,207,.25);overflow:hidden}
.vint .pts u{display:block;height:100%;width:100%;background:#f0cd78;transform-origin:left;transform:scaleX(0)}
.vint .sal{font-size:17px;padding:0 10px}`;
  const ICO = { pausa: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',
    son: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', mudo: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></svg>' };

  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}';
  // v va de 0 a 1 con el cero arriba. La profundidad mueve cada punto a distinta velocidad; el humo se arrastra con dos copias desfasadas.
  const FS = `precision highp float;varying vec2 v;uniform sampler2D I,P;uniform vec2 C,S,O;uniform float T,A,D,B,F;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){
 vec2 q=vec2(v.x,v.y/B);if(q.y>1.){gl_FragColor=vec4(0.,0.,0.,A);return;}
 vec2 r=(q-.5)*S,u=C+r;
 for(int i=0;i<4;i++){float d=texture2D(P,u).r-.4;u=C+r*(1.-D*d)+O*d;}
 u=clamp(u,.002,.998);
 float g=texture2D(P,u).g;vec3 c;
 if(g>.02){vec2 w=vec2(.03+.02*n(u*5.),(n(u*6.+3.)-.5)*.022)*g;float a=fract(T*.09),b=fract(T*.09+.5);
  c=mix(texture2D(I,clamp(u-w*(a-.5),.002,.998)).rgb,texture2D(I,clamp(u-w*(b-.5),.002,.998)).rgb,abs(a-.5)*2.);}
 else c=texture2D(I,u).rgb;
 float m=max(c.r,max(c.g,c.b)),fu=smoothstep(.22,.55,c.r-c.b)*smoothstep(.45,.85,m),az=smoothstep(.12,.4,c.b-c.r)*smoothstep(.45,.8,m);
 float t1=n(vec2(T*3.1,floor(u.x*9.)+floor(u.y*7.)*13.)),t2=n(vec2(T*7.,u.x*14.));
 c*=1.+fu*(.5*t1+.25*t2-.22)+az*(.55*t2-.15);
 if(F>0.){float k=fb(vec2(u.x*3.-T*.05,u.y*7.))*smoothstep(.25,.5,u.y)*smoothstep(.85,.55,u.y);c=mix(c,vec3(.62,.69,.74),k*F);}
 vec2 e=q-.5;c*=1.-dot(e,e)*.75;
 float s=B<1.?smoothstep(1.,.8,q.y):1.-.62*smoothstep(.62,1.,q.y);c*=s;
 c+=(h(v*917.+fract(T))-.5)*.022;
 gl_FragColor=vec4(c,A);}`;

  const suave = x => x * x * (3 - 2 * x), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const azar = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  // Dentro del juego: calla su música mientras dura la introducción, sin tocar lo que el jugador tiene guardado en Configuración
  function musicaDelJuego() {
    const S = typeof SND !== 'undefined' && SND; if (!S || !S.cfg) return null;
    const vol = S.cfg.music, K = 'coronas-audio', guardado = localStorage.getItem(K);
    S.set('music', 0); guardado === null ? localStorage.removeItem(K) : localStorage.setItem(K, guardado);
    return { mudo: S.cfg.mute || vol <= 0, vol, volver() { S.set('music', vol); } };
  }

  // Voz de una película que se arma según la partida (campana/marcha.js): una pista con todas las frases; cada una suena cuando llega su texto.
  // Va aparte de la música porque qué frases tocan cambia de partida en partida. Si no se puede cargar, quedan los textos.
  function locutor(url, frases, esc) {
    const AC = window.AudioContext || window.webkitAudioContext, V = { lista: !AC, despierta() { }, calla() { }, sigue() { }, vol() { }, fin() { } }; if (!AC) return V;
    let ac, buf = null, son = null; try { ac = new AC(); } catch (e) { V.lista = true; return V; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    const g = ac.createGain(); g.connect(ac.destination);
    const L = esc.flatMap(e => e.t.filter(x => x[3] && frases[x[3]]).map(x => ({ t: e.ini + x[0] + .15, i: frases[x[3]][0], d: frases[x[3]][1] })));
    fetch(url).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((o, n) => ac.decodeAudioData(b, o, n))).then(b => { buf = b; }).catch(() => { }).then(() => { V.lista = true; });
    V.despierta = () => { if (ac.state !== 'running' && ac.state !== 'closed') { const p = ac.resume(); p && p.catch(() => { }); } };
    V.calla = () => { if (son) { try { son.n.stop(); } catch (e) { } son = null; } };
    V.sigue = t => { const x = L.find(x => t >= x.t && t < x.t + x.d - .15); if (son && t >= son.x.t + son.x.d) son = null; if (!x || !buf || son && son.x === x || ac.state !== 'running') return; V.calla(); const n = ac.createBufferSource(); n.buffer = buf; n.connect(g); n.start(0, x.i + t - x.t, x.d - (t - x.t) + .2); son = { n, x }; };
    V.vol = v => { g.gain.value = Math.max(0, Math.min(1, v)); };
    V.fin = () => { V.calla(); ac.close && ac.close().catch(() => { }); };
    return V;
  }

  function abrir(op = {}) {
    const pel = op.film; if (pel) { let s = 0; for (const e of pel.esc) { e.c = e.dur / BAR; e.ini = s; s += e.dur; } pel.esc.total = s; } // película aparte (campana/marcha.js): sus tiempos van en segundos
    const { esc: ESC, mus: MUS, voz: VZ, credito: CRED } = pel || VERS[op.version] || VERS.larga, FINAL = ESC.length - 1;
    const base = op.base || '', lang = UI[op.lang] ? op.lang : 'es', L = UI[lang], iT = { es: 2, en: 3, pt: 4 }[lang];
    // textos de cada escena: segundo en que entran, segundo en que salen y qué dicen
    const TXT = ESC.map((e, i) => pel ? e.t : VZ ? e.t.map((x, k) => { const v = VZ[lang][i]; return [Math.max(0, v[k] - .15), k + 1 < e.t.length ? v[k + 1] - .15 : (e.titulo ?? e.c) * BAR - .2, x[iT - 2]]; }) : e.t.map(x => [x[0] * BAR, x[1] * BAR, x[iT]]));
    const quietud = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('vintcss')) { const s = document.createElement('style'); s.id = 'vintcss'; s.textContent = CSS; document.head.append(s); }
    const el = document.createElement('div'); el.className = 'vint'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Valdmora'); el.tabIndex = -1;
    el.innerHTML = `<canvas></canvas><canvas></canvas><div class="tit${pel ? ' pel' : ''}"><b>${pel ? pel.titulo : 'Valdmora'}</b><span>${pel ? pel.sub : L.sub}</span></div><p class="txt" aria-live="polite"></p>
      <div class="fin"><button class="ok">${pel ? pel.boton : L.empezar}</button><button class="otra">${L.otra}</button>${CRED ? `<small>${L.cred} <a href="https://www.scottbuckley.com.au" target="_blank" rel="noopener">Scott Buckley</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small>` : ''}</div>
      <div class="bar"><button class="pau" aria-label="${L.pausa}">${ICO.pausa}</button><div class="pts">${ESC.map((e, i) => `<button style="flex-grow:${e.c}" aria-label="${L.escena} ${i + 1}"><i><u></u></i></button>`).join('')}</div><button class="son" aria-label="${L.son}">${ICO.son}</button><button class="sal">${L.saltar}</button></div>`;
    (op.donde || document.body).append(el);
    const $ = s => el.querySelector(s), [cv, cp] = el.querySelectorAll('canvas'), g2 = cp.getContext('2d'), txt = $('.txt'), tit = $('.tit'), fin = $('.fin'), us = [...el.querySelectorAll('.pts u')];

    // ---------- reloj: lo marca la música; sin música (o muda por error) sigue solo ----------
    const juego = op.prueba ? null : musicaDelJuego();
    const mus = new Audio(base + MUS(lang)); mus.preload = 'auto';
    let t = op.desde || 0, corre = false, vivo = true, ult = 0, espera = 0, mudo = op.mudo ?? !!(juego && juego.mudo), vol = op.volumen ?? (juego && juego.vol > 0 ? Math.min(1, .3 + juego.vol) : 1);
    mus.muted = mudo; mus.volume = lim(vol);
    const voz = pel && pel.voz && !op.prueba && !(typeof SND !== 'undefined' && SND.cfg && SND.cfg.voz === false) ? locutor(base + pel.voz.src(lang), pel.voz.frases[lang], pel.esc) : null; if (voz) voz.vol(mudo ? 0 : vol);
    const tocar = () => { corre = true; voz && voz.despierta(); if (Math.abs(mus.currentTime - t) > .1) mus.currentTime = Math.min(t, ESC.total); const p = mus.play(); p && p.catch(() => { }); pinta(); };
    const parar = () => { corre = false; mus.pause(); voz && voz.calla(); pinta(); };
    const ir = s => { t = lim(s, 0, ESC.total); voz && voz.calla(); try { mus.currentTime = t; } catch (e) { } fin.classList.remove('ver'); tocar(); };
    const pinta = () => { const b = $('.pau'); b.innerHTML = corre ? ICO.pausa : ICO.play; b.setAttribute('aria-label', corre ? L.pausa : L.seguir); $('.son').innerHTML = mudo ? ICO.mudo : ICO.son; };
    function cerrar(f) { if (!vivo) return; vivo = false; parar(); voz && voz.fin(); removeEventListener('keydown', tecla, true); removeEventListener('resize', medir); document.removeEventListener('visibilitychange', oculto); const x = gl && gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); el.remove(); juego && juego.volver(); f && f(); }

    // ---------- imagen ----------
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: !!op.prueba }); let U = null, c2 = null;
    if (gl) {
      const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
      gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const k of 'IPCSOTADBF') U[k] = gl.getUniformLocation(pr, k); gl.uniform1i(U.I, 0); gl.uniform1i(U.P, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else c2 = cv.getContext('2d');
    const img = u => { const i = new Image(); i.src = base + u; return i; }, G = ESC.map(() => null), nn = i => String(ESC[i].n).padStart(2, '0');
    const pedir = i => { if (i < ESC.length && !G[i]) G[i] = ESC[i].img ? { a: img(ESC[i].img), b: img(ESC[i].prof) } : { a: img('img/' + nn(i) + '.webp'), b: img('prof/' + nn(i) + '.png') }; return G[i]; };
    const tex = im => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return x; };
    const lista = im => im.complete && im.naturalWidth > 0;
    let W = 1, H = 1, alto = false, B = 1;
    const medir = () => { const w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio || 1, 2, 1920 / Math.max(w, h * .9)); W = cv.width = Math.round(w * d); H = cv.height = Math.round(h * d); cp.width = W; cp.height = H; alto = w / h < .9; B = alto ? .68 : 1; gl && gl.viewport(0, 0, W, H); };
    function dibuja(i, alfa) {
      const e = ESC[i], s = pedir(i); if (!lista(s.a) || !lista(s.b)) return false;
      const k = quietud ? .5 : lim((t - e.ini + FUN / 2) / (e.dur + FUN)), kk = suave(k) * .35 + k * .65, [a, b] = e.cam;
      const z = a[2] + (b[2] - a[2]) * kk, asp = (W / (H * B)) / (16 / 9);
      let sx = 1, sy = 1; if (asp < 1) sx = asp; else sy = 1 / asp;
      const zz = alto ? 1.02 + (z - 1) * .35 : z; sx /= zz; sy /= zz;
      let x = alto ? e.alto[0] + (e.alto[1] - e.alto[0]) * kk : a[0] + (b[0] - a[0]) * kk, y = a[1] + (b[1] - a[1]) * kk, tb = 0;
      for (const gp of e.golpes || []) { const q = t - e.ini - gp * BAR; if (q > 0 && q < .5 && !quietud) tb += Math.sin(q * 70) * Math.exp(-q * 9) * .007; }
      x = lim(x, sx / 2 + .012, 1 - sx / 2 - .012); y = lim(y + tb, sy / 2 + .012, 1 - sy / 2 - .012);
      s.v = [x, y, sx, sy]; // qué parte de la imagen se ve: con eso se dibuja encima (rutas sobre el mapa)
      if (c2) { c2.globalAlpha = alfa; const iw = s.a.naturalWidth, ih = s.a.naturalHeight; c2.fillStyle = '#000'; c2.fillRect(0, 0, W, H); c2.drawImage(s.a, (x - sx / 2) * iw, (y - sy / 2) * ih, sx * iw, sy * ih, 0, 0, W, H * B); return true; }
      if (!s.ta) { s.ta = tex(s.a); s.tb = tex(s.b); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.ta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.tb);
      gl.uniform2f(U.C, x, y); gl.uniform2f(U.S, sx, sy); const re = quietud ? 0 : e.rel ?? 1; gl.uniform2f(U.O, (.5 - k) * .03 * re, (k - .5) * .012 * re);
      gl.uniform1f(U.T, quietud ? 0 : t); gl.uniform1f(U.A, alfa); gl.uniform1f(U.D, k * .11 * re); gl.uniform1f(U.B, B); gl.uniform1f(U.F, e.p.niebla ? .5 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    }
    // partículas: su lugar sale solo del tiempo, así se puede pausar o saltar sin que se rompan
    function particulas(e, alfa) {
      const u = Math.min(W, H * 1.4) / 900, HB = H * B, q = t;
      const lote = (n, sem, f) => { n = Math.round(n * (alto ? .55 : 1)); for (let i = 0; i < n; i++) f(azar(i + sem), azar(i * 3.7 + sem), azar(i * 7.3 + sem)); }, m = (x, y) => ((x % y) + y) % y;
      const P = e.p;
      if (P.ceniza) lote(P.ceniza, 10, (a, b, c) => { const z = .4 + c * c * 1.8; g2.globalAlpha = alfa * (.25 + .45 * b); g2.fillStyle = '#b9b2a8'; const x = m(a * W + q * (22 + 30 * b) * u * z + Math.sin(q * .8 + a * 40) * 16 * u, W + 20) - 10, y = m(b * HB + q * (26 + 26 * a) * u * z, HB + 20) - 10; g2.beginPath(); g2.ellipse(x, y, 1.7 * z * u, .9 * z * u, q * (a - .5) * 3 + a * 6, 0, 7); g2.fill(); });
      if (P.nieve) lote(P.nieve, 20, (a, b, c) => { const z = .4 + c * c * 1.9; g2.globalAlpha = alfa * (.3 + .5 * b); g2.fillStyle = '#e9f1f7'; const x = m(a * W - q * (14 + 40 * b) * u * z + Math.sin(q + a * 40) * 12 * u, W + 20) - 10, y = m(b * HB + q * (34 + 30 * a) * u * z, HB + 20) - 10; g2.beginPath(); g2.arc(x, y, 1.25 * z * u, 0, 7); g2.fill(); });
      if (P.polvo) lote(P.polvo, 30, (a, b, c) => { const z = .5 + c * 1.1; g2.globalAlpha = alfa * (.1 + .32 * (.5 + .5 * Math.sin(q * (.5 + a) + b * 40))); g2.fillStyle = '#ffeec4'; const x = m(a * W + Math.sin(q * .21 + b * 30) * 40 * u + q * 5 * u, W), y = m(b * HB + Math.cos(q * .17 + a * 30) * 30 * u - q * 3 * u, HB); g2.beginPath(); g2.arc(x, y, z * u, 0, 7); g2.fill(); });
      if (P.brasa) { g2.globalCompositeOperation = 'lighter'; lote(P.brasa, 40, (a, b, c) => { const v = .1 + .13 * b, f = m(q * v + c, 1), x = a * W + Math.sin(q * 1.3 + a * 50) * 22 * u + f * 60 * u * (b - .2), y = HB * (.92 - f * (.45 + .4 * b)), r = (.9 + 1.5 * a) * u, br = Math.sin(f * 3.14) * (.6 + .4 * Math.sin(q * 9 + a * 60)); g2.globalAlpha = alfa * br * .22; g2.fillStyle = '#ff7a1e'; g2.beginPath(); g2.arc(x, y, r * 3.2, 0, 7); g2.fill(); g2.globalAlpha = alfa * br; g2.fillStyle = '#ffc36b'; g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fill(); }); g2.globalCompositeOperation = 'source-over'; }
      g2.globalAlpha = 1;
    }
    let textoAct = '';
    function cuadro() {
      let i = ESC.length - 1; while (i > 0 && t < ESC[i].ini) i--; const e = ESC[i], loc = t - e.ini;
      pedir(i); pedir(i + 1); if (G[i + 2] === null && corre) pedir(i + 2);
      if (gl) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { c2.globalAlpha = 1; c2.fillStyle = '#000'; c2.fillRect(0, 0, W, H); }
      const en = i ? lim(loc / FUN) : lim(loc / 2.2);
      if (en < 1 && i) dibuja(i - 1, 1);
      const ok = dibuja(i, en); g2.clearRect(0, 0, W, H);
      if (!quietud) { if (en < 1 && i) particulas(ESC[i - 1], 1 - en); if (ok) particulas(e, en); }
      const encima = (j, a, s) => { const v = G[j].v; ESC[j].sobre(g2, (x, y) => [((x - v[0]) / v[2] + .5) * W, ((y - v[1]) / v[3] + .5) * H * B], s, a, Math.min(W, H * 1.4) / 900); g2.globalAlpha = 1; };
      if (en < 1 && i && ESC[i - 1].sobre && G[i - 1] && G[i - 1].v) encima(i - 1, 1 - en, t - ESC[i - 1].ini); if (ok && e.sobre) encima(i, en, loc);
      // textos
      const cb = loc / BAR, l = TXT[i].find(x => loc >= x[0] && loc < x[1]), s = l ? l[2] : '';
      if (s !== textoAct && s) { txt.textContent = textoAct = s; txt.classList.toggle('epi', !!e.epico); } else if (!s) textoAct = '';
      txt.style.opacity = l ? Math.min(lim((loc - l[0]) / .6), lim((l[1] - loc) / .35)) : 0;
      // los épicos caen con peso, siguen acercándose despacio y los cruza un brillo
      const q = l && e.epico ? loc - l[0] : -1, gr = q < 0 || quietud ? 1 : 1 + .22 * Math.pow(1 - lim(q / .5), 3) + .012 * q;
      txt.style.transform = `translateX(-50%) scale(${gr.toFixed(4)})`; if (q >= 0) txt.style.setProperty('--luz', (quietud ? 150 : 130 - 160 * lim((q - .45) / 1.3)) + '%');
      const ti = e.titulo != null ? (cb - e.titulo) * BAR : -1; tit.style.opacity = lim(ti / 1.1); tit.style.transform = `scale(${1.05 - .05 * lim(ti / 5)})`;
      if (ti > 2.4 !== fin.classList.contains('ver')) { fin.classList.toggle('ver', ti > 2.4); if (ti > 2.4) $('.fin .ok').focus({ preventScroll: true }); }
      us.forEach((u, k) => { u.style.transform = `scaleX(${lim((t - ESC[k].ini) / ESC[k].dur)})`; });
      return ok;
    }
    let listo = false;
    function bucle(ms) {
      if (!vivo) return; const dt = Math.min(.1, (ms - ult) / 1000 || 0); ult = ms;
      if (corre) {
        // si la imagen de la escena que sigue todavía no llegó, se espera en vez de mostrar negro
        const i = ESC.findIndex(e => t < e.ini + e.dur), s = i >= 0 && pedir(i); listo = !s || (lista(s.a) && lista(s.b));
        if (!listo) { if (!mus.paused) mus.pause(); voz && voz.calla(); }
        else if (voz && !voz.lista && (espera += dt) < 8) { if (!mus.paused) mus.pause(); }
        else if (!mus.error && mus.readyState < 3 && (espera += dt) < 8) { if (mus.paused) mus.play().catch(() => { }); } // que el texto no se adelante a la voz mientras la pista carga
        else { if (mus.paused && !mus.ended && !mus.error && t < ESC.total - .3) { mus.currentTime = t; mus.play().catch(() => { }); }
          const m = mus.currentTime; t += dt; if (!mus.paused && !mus.ended && m > 0) t += lim(m - t, -.25, .25) * (Math.abs(m - t) > .25 ? 1 : .12); }
        if (t >= ESC.total) { t = ESC.total; }
        if (voz && !mus.paused) voz.sigue(t);
      }
      cuadro(); requestAnimationFrame(bucle);
    }
    // ---------- controles ----------
    let tq; const mover = () => { voz && corre && voz.despierta(); el.classList.remove('quieto'); clearTimeout(tq); tq = setTimeout(() => el.classList.add('quieto'), 2600); };
    const tecla = ev => { ev.stopPropagation(); if (ev.key === 'Escape') saltar(); else if (ev.key === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); corre ? parar() : tocar(); } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { let i = ESC.findIndex(e => t < e.ini + e.dur); if (i < 0) i = FINAL; ir(ESC[lim(i + (ev.key === 'ArrowRight' ? 1 : t - ESC[i].ini > 1.5 ? 0 : -1), 0, FINAL)].ini); } mover(); };
    const saltar = () => { cerrar(op.alSaltar || op.alTerminar); }, oculto = () => { if (document.hidden && corre) parar(); };
    $('.pau').onclick = () => corre ? parar() : tocar(); $('.sal').onclick = saltar; $('.ok').onclick = () => cerrar(op.alTerminar); $('.otra').onclick = () => ir(0);
    $('.son').onclick = () => { mudo = !mudo; mus.muted = mudo; voz && voz.vol(mudo ? 0 : vol); pinta(); };
    el.querySelectorAll('.pts button').forEach((b, i) => b.onclick = () => ir(ESC[i].ini));
    addEventListener('keydown', tecla, true); addEventListener('resize', medir); document.addEventListener('visibilitychange', oculto); el.addEventListener('pointermove', mover); el.addEventListener('pointerdown', mover);
    el.focus({ preventScroll: true }); // si no, la barra espaciadora vuelve a apretar el botón que la abrió
    medir(); mover(); document.fonts && document.fonts.load('700 40px Cinzel').catch(() => { });
    if (op.prueba) { corre = false; return { cerrar, en: s => { t = s; return cuadro(); }, cargar: () => Promise.all(ESC.map((e, i) => { const s = pedir(i); return Promise.all([s.a.decode(), s.b.decode()]); })) }; }
    requestAnimationFrame(bucle); tocar();
    return { cerrar, ir, parar, tocar, get t() { return t; }, get corre() { return corre; } };
  }
  window.ValdIntro = { abrir, VERSIONES: VERS, precargar(base = '') { for (const u of ['img/01.webp', 'img/03.webp']) new Image().src = base + u; } };
})();
