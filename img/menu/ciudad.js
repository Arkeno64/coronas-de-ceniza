// Fondo vivo del menú: una ciudad pintada (imagen de 3d/menu) con gente, humo, banderas, molinos y luz encima, en un WebGL chico.
// Sin WebGL, con gráficos por software o con «reducir movimiento», queda la imagen quieta.
(() => {
  const CIUDADES = /*datos*/{"humanos": {"img": "humanos-38a7972b.webp", "chica": "humanos-m-9a4ebeec.webp", "datos": "humanos-d-105aafc0.webp", "gente": "humanos-g-071151a4.webp", "aves": "humanos-a-e778383f.webp", "tela": "humanos-b-f047f4f7.webp", "escena": "humanos-fb2285ae.json"}, "elfos": {"img": "elfos-79fe45ef.webp", "chica": "elfos-m-a6c0103e.webp", "datos": "elfos-d-f71f1005.webp", "gente": "elfos-g-63121357.webp", "aves": "elfos-a-371a4825.webp", "tela": "elfos-b-fcace0e2.webp", "escena": "elfos-6550d331.json"}, "gnomos": {"img": "gnomos-5f7b91a7.webp", "chica": "gnomos-m-45d4cc7e.webp", "datos": "gnomos-d-2cde4aed.webp", "gente": "gnomos-g-aa0cb643.webp", "aves": "gnomos-a-db5fd51a.webp", "tela": "gnomos-b-ebfb5db0.webp", "escena": "gnomos-c02dcd80.json"}, "enanos": {"img": "enanos-28228a57.webp", "chica": "enanos-m-34cc5714.webp", "datos": "enanos-d-a8d9bec1.webp", "gente": "enanos-g-245666a0.webp", "aves": "enanos-a-f0aededb.webp", "tela": "enanos-b-28de28da.webp", "escena": "enanos-917cc590.json"}}/*fin*/; // lo escribe 3d/menu/empaquetar.py
  const RAZAS = ['humanos', 'elfos', 'gnomos', 'enanos'];
  const CW = 128 / 36, CH = 96 / 36, PX = .23, PY = .19, COLS = 16, ROWS = 16; // celda de la lámina de vecinos en metros, dónde pisa
  const VS = `attribute vec2 p;attribute vec2 q;attribute vec2 k;attribute vec4 c;uniform vec4 cam;varying vec2 uv;varying vec2 w;varying vec2 kb;varying vec4 col;
void main(){uv=q;w=p;kb=k;col=c;gl_Position=vec4((p-cam.xy)*cam.zw,0.,1.);}`;
  const COMUN = `precision highp float;varying vec2 uv;varying vec2 w;varying vec2 kb;varying vec4 col;uniform sampler2D img,dat,gen,asp,eng,tel,ave;uniform float t,noche,H,A,SE,CE,nieve;
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
vec2 im(vec2 p){return vec2(p.x,.5-p.y/H);}
float nube(vec2 p){vec2 g=vec2(p.x*A,p.y*A/SE)*.028;return smoothstep(.42,.68,fbm(g+vec2(-t*.012,t*.004)));}
vec3 luz(vec3 c,float v){vec3 n=c*vec3(.25,.35,.60);float l=dot(c,vec3(.3,.59,.11));n=mix(n,vec3(l)*vec3(.20,.29,.52),.45);return mix(c,n,noche*(1.-v));}`;
  const FONDO = COMUN + `void main(){vec2 u=im(w);vec4 d=texture2D(dat,u);
float s=d.g*.0011;float f=t*1.5+w.x*38.+w.y*27.;vec2 o=vec2(sin(f)+.5*sin(f*2.3+w.y*90.),.45*cos(f*1.2+w.x*60.))*s*(.65+.5*sin(t*.35+w.x*7.));
float ag=(1.-smoothstep(.046,.0545,d.r))*(1.-nieve*.6);vec2 g=vec2(w.x,w.y*1.8)*A;o+=ag*vec2(sin(g.y*3.+t*1.7+sin(g.x*1.3)),cos(g.x*2.2-t*1.3))*.0009;
vec3 c=texture2D(img,u+o).rgb;float br=smoothstep(.70,.80,ns(g*vec2(1.6,3.4)+vec2(-t*.7,t*.5))*.6+ns(g*3.7+vec2(t*.9,-t*.4))*.4);c+=ag*br*vec3(.34,.38,.36)*(1.-.6*noche);
float n=nube(w);c*=1.-.17*n*(1.-noche);float fl=.86+.14*sin(t*7.+floor(w.x*90.)*3.1)*sin(t*4.3+floor(w.x*90.))+.1*(ns(vec2(t*2.,floor(w.x*70.)))-.5);
float v=d.b;c=luz(c,v*.9);c+=v*vec3(1.,.55,.16)*(.10+.32*noche)*fl;c*=mix(1.,fl,v*.5);
if(noche>.01){float r=0.;for(int i=0;i<8;i++){float a=float(i)*.785;r+=texture2D(dat,u+vec2(cos(a),sin(a)*1.78)*.0075).b+texture2D(dat,u+vec2(cos(a+.4),sin(a+.4)*1.78)*.017).b*.8;}c+=r*.05*noche*vec3(1.,.5,.16)*fl*(texture2D(img,u).rgb*1.5+.12);}
gl_FragColor=vec4(c,1.);}`;
  const COSAS = COMUN + `void main(){vec4 d=texture2D(dat,im(w));float z=d.r*32.-2.;float b=(w.y*A-z*CE)/SE;float ve=1.;
if(kb.y<900.){ve=max(smoothstep(-.9,-.45,b-kb.y),1.-smoothstep(.2,.45,z));}
vec4 c;float k=kb.x;
if(k<.5){c=texture2D(gen,uv);if(c.a<.01)discard;}
else if(k<1.5){float q=uv.x,r=uv.y,a=q*7.5-r*1.2-t*4.6+col.r,b=q*14.+r*2.3-t*7.1+col.r*2.;
float m=smoothstep(.0,.3,q)*col.g,s=(cos(a)*.72+cos(b)*.34)*m;
float g=.16*sin(r*8.-q*9.+col.r)*exp(-q*4.);
float l=.98+.44*s+g+.14*pow(max(0.,s),3.);
c=texture2D(tel,uv,-.6);float hi=sin(uv.x*620.)*sin(uv.y*330.)*.03;c.rgb*=max(.36,l+hi)*(1.02-.10*r);c.rgb+=c.a*vec3(.10,.08,.04)*max(0.,s-.45);}
else if(k<2.5){float r=length(uv-.5)*2.;float a=smoothstep(1.,.1,r+(.5-fbm(uv*2.6+col.rg*30.+vec2(0.,-t*.12)))*.9)*col.a;c=vec4(vec3(col.b)*a,a);}
else if(k<3.5)c=texture2D(asp,uv);
else if(k<4.5)c=texture2D(eng,uv);
else if(k<5.5){float r=length(uv-.5)*2.;float a=smoothstep(1.,.35,r)*col.a;c=vec4(col.rgb*a,a);}
else if(col.r<.5)c=vec4(0.,0.,0.,texture2D(ave,uv,2.).a*col.a);
else c=texture2D(ave,uv,-.5);
float lu=k>4.5&&k<5.5?1.:0.;vec3 q=c.a>0.?c.rgb/c.a:c.rgb;if(k<4.5||k>5.5)q*=1.-.2*nube(w)*(1.-noche);q=luz(q,lu*step(1.5,col.g+col.r));gl_FragColor=vec4(q*c.a,c.a)*ve;}`;
  const cargar = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const lienzo = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); f(x, n / 2); return c; };
  // aspas del molino: cuatro bastidores con lona
  const aspas = () => lienzo(512, (x, r) => { for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.fillStyle = 'rgba(236,224,196,.94)'; x.fillRect(4, -r * .97, r * .24, r * .76); x.strokeStyle = '#4a3422'; x.lineWidth = 5; for (let k = 0; k <= 8; k++) { const y = -r * .97 + r * .76 * k / 8; x.beginPath(); x.moveTo(0, y); x.lineTo(r * .24 + 5, y); x.stroke(); } x.strokeRect(4, -r * .97, r * .24, r * .76); x.lineWidth = 13; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * .98); x.stroke(); x.restore(); } x.fillStyle = '#3a281a'; x.beginPath(); x.arc(0, 0, 17, 0, 7); x.fill(); });
  const engranaje = () => lienzo(256, (x, r) => { const R = r * .82; x.lineJoin = 'round'; const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#e2a661'); g.addColorStop(.5, '#a96a30'); g.addColorStop(1, '#6d3f1b'); x.fillStyle = g; x.strokeStyle = '#3f2410'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; [[-.16, R], [-.1, r * .98], [.1, r * .98], [.16, R]].forEach(([d, q], j) => x[i || j ? 'lineTo' : 'moveTo'](Math.cos(a + d) * q, Math.sin(a + d) * q)); } x.closePath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4, b = a + Math.PI * .4 - .22; x.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); x.arc(0, 0, R * .8, a, b); x.arc(0, 0, R * .34, b - .1, a + .1, true); x.closePath(); } x.fill('evenodd'); x.stroke(); x.fillStyle = '#4a4a50'; x.beginPath(); x.arc(0, 0, r * .13, 0, 7); x.fill(); x.stroke(); });

  function crear(raza, base, op) {
    const el = document.createElement('div'); el.className = 'mmciudad'; el.dataset.raza = raza;
    const chico = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) < 1500 || Math.min(innerWidth, innerHeight) < 500;
    const F = CIUDADES[raza], foto = document.createElement('img'); foto.alt = ''; foto.draggable = false; foto.decoding = 'async'; foto.src = base + (chico ? F.chica : F.img); el.appendChild(foto);
    foto.onload = () => el.classList.add('lista'); foto.onerror = () => { if (op.alFallar) op.alFallar(); };
    let muerto = false, gl = null, raf = 0;
    const api = { el, raza, fin() { muerto = true; cancelAnimationFrame(raf); if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); gl = null; } el.remove(); }, cuadro: null };
    if (op.quieta) return api;
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: !!op.forzar });
    if (gl && !op.forzar) { const d = gl.getExtension('WEBGL_debug_renderer_info'), r = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(r)) gl = null; }
    if (!gl) return api;
    Promise.all([foto.decode ? foto.decode().then(() => foto) : cargar(foto.src), cargar(base + F.datos), cargar(base + F.gente), fetch(base + F.escena).then(r => r.json()), cargar(base + F.tela), cargar(base + F.aves)]).then(([img, dat, gen, E, tela, ave]) => {
      if (muerto) return;
      const prog = fs => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); ['p', 'q', 'k', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; ['cam', 'img', 'dat', 'gen', 'asp', 'eng', 'tel', 'ave', 't', 'noche', 'H', 'A', 'SE', 'CE', 'nieve'].forEach(n => u[n] = gl.getUniformLocation(p, n)); return { p, u }; };
      const P1 = prog(FONDO), P2 = prog(COSAS), mx = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      const tex = (n, im, pre) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (im.width > mx) { const c = document.createElement('canvas'); c.width = mx; c.height = Math.round(im.height * mx / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im = c; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); };
      tex(0, img); tex(1, dat); tex(2, gen, 1); tex(3, aspas(), 1); tex(4, engranaje(), 1); for (const [i, im] of [[5, tela], [6, ave]]) { tex(i, im, 1); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      const A = E.ancho, H = 9 / 16, SE = E.se, CE = E.ce, N = 26, bf = gl.createBuffer(), Y = b => b * SE / A; // unidades: anchos de la imagen; y hacia arriba
      let V = new Float32Array(130000), n = 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW);
      [[2, 0], [2, 8], [2, 16], [4, 24]].forEach(([s, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 40, o); });
      const v = (x, y, q, r, k, b, c) => { V[n++] = x; V[n++] = y; V[n++] = q; V[n++] = r; V[n++] = k; V[n++] = b; V[n++] = c[0]; V[n++] = c[1]; V[n++] = c[2]; V[n++] = c[3]; };
      const quad = (p, uv, k, b, c) => { for (const i of [0, 1, 2, 0, 2, 3]) v(p[i][0], p[i][1], uv[i][0], uv[i][1], k, b, c); };
      const caja = (x0, y0, x1, y1, uv, k, b, c) => quad([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], uv, k, b, c), UNO = [[0, 1], [1, 1], [1, 0], [0, 0]], B1 = [1, 1, 1, 1];
      // rutas y vecinos
      const rutas = E.rutas.map(r => { let L = [0]; for (let i = 1; i < r.length; i++) L.push(L[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return { r, L, T: L[L.length - 1] }; });
      const suma = rutas.reduce((s, r) => s + r.T, 0), talla = { gnomos: .66, enanos: .76 }[raza] || 1, G = [];
      rutas.forEach(R => { const m = Math.max(1, Math.round(44 * R.T / suma)); for (let i = 0; i < m; i++) G.push({ R, d: (i + Math.random() * .8) / m * R.T, s: (1 + Math.random() * .45) * (talla < 1 ? .8 : 1), t: Math.random() < .12 ? 3 : Math.floor(Math.random() * 3), l: Math.random() * .9 - .45, f: Math.random() * 8 }); });
      const hum = E.humo.flatMap((p, i) => Array.from({ length: 10 }, (_, j) => ({ p, f: (j + (i * .37) % 1) / 10, r: Math.random(), w: .75 + ((i * 7919) % 10) / 20 })));
      const polvo = Array.from({ length: { enanos: 170, elfos: 60, gnomos: 34, humanos: 0 }[raza] }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), r: Math.random() }));
      // aves (láminas de 3d/menu/aves.py): n en la bandada, tamaño, aleteos por segundo, cuánto planean, si van en V, separación
      const AV = { humanos: { n: 7, e: 1.25, hz: 2.9, pl: .35, sep: 2.3 }, elfos: { n: 3, e: 1.5, hz: 1.35, pl: .45, sep: 4 }, gnomos: { n: 7, e: 1.45, hz: 2, pl: .06, sep: 2.5, uve: 1 }, enanos: { n: 5, e: 1.25, hz: 1.9, pl: .6, sep: 3.6 } }[raza];
      const aves = Array.from({ length: AV.n }, (_, i) => { const l = i % 2 ? 1 : -1, m = Math.ceil(i / 2), z = AV.uve ? .12 : .8; return { atras: m * AV.sep * (AV.uve ? 1 : .8) + (Math.random() - .5) * z * AV.sep, lado: l * m * AV.sep * (AV.uve ? .62 : .55) + (Math.random() - .5) * z * AV.sep, f: Math.random(), hz: AV.hz * (.93 + Math.random() * .14), w: Math.random() * 6, plan: 0 }; });
      const h = op.hora !== undefined ? op.hora : new Date().getHours() + new Date().getMinutes() / 60, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, noche = 1 - sm(6, 7.5, h) + sm(18.5, 20.5, h);
      let k = 1, hz = 1000 / 30, W0 = 0, H0 = 0, ult = 0, t0 = performance.now(), lentos = 0;
      function medir() { const w = el.clientWidth, a = el.clientHeight, d = Math.min(devicePixelRatio || 1, 2) * k; W0 = w; H0 = a; const e = Math.min(1, Math.sqrt(4.2e6 / Math.max(1, w * a * d * d))); cv.width = Math.max(1, Math.round(w * d * e)); cv.height = Math.max(1, Math.round(a * d * e)); }
      function dibujar(t, dt) {
        n = 0; if (el.clientWidth !== W0 || el.clientHeight !== H0) medir();
        // encuadre: cubre la pantalla, con la plaza a la vista en pantallas angostas, y se mueve apenas
        const asp = W0 / H0, z = 1.05, vw = Math.min(1, H * asp) / z, vh = vw / asp, cx = Math.max(vw / 2, Math.min(1 - vw / 2, asp < 1 ? .625 : .5)) + Math.sin(t * .045) * (1 - vw) * .4 * (asp < 1 ? .12 : 1), cy = Math.cos(t * .037) * (H - vh) * .3;
        const C = [Math.max(vw / 2, Math.min(1 - vw / 2, cx)), cy, 2 / vw, 2 / vh];
        caja(0, -H / 2, 1, H / 2, UNO, 0, 0, B1); const nf = n / 10;
        const vis = (x, y, m) => Math.abs(x - C[0]) < vw / 2 + m && Math.abs(y - C[1]) < vh / 2 + m;
        for (const g of G) {
          g.d += g.s * dt; if (g.d > g.R.T) { g.d = 0; g.t = Math.random() < .12 ? 3 : Math.floor(Math.random() * 3); }
          const L = g.R.L, r = g.R.r; let i = g.i || 1; if (L[i - 1] > g.d) i = 1; while (i < L.length - 1 && L[i] < g.d) i++; g.i = i;
          const q = (g.d - L[i - 1]) / (L[i] - L[i - 1] || 1), da = r[i][0] - r[i - 1][0], db = r[i][1] - r[i - 1][1], m = Math.hypot(da, db) || 1; let a = Math.atan2(db, da); if (g.a === undefined) g.a = a; a = ((a - g.a + 9.4248) % 6.2832) - 3.1416; g.a += a * Math.min(1, dt * 4);
          g.x = r[i - 1][0] + da * q - db / m * g.l; g.b = r[i - 1][1] + db * q + da / m * g.l; g.al = Math.min(1, g.d / 2, (g.R.T - g.d) / 2);
        }
        G.sort((a, b) => b.b - a.b);
        for (const g of G) {
          const x = g.x / A + .5, y = Y(g.b); if (!vis(x, y, .05) || g.al < .5) continue;
          const d = ((Math.round(g.a / .7854) % 8) + 8) % 8, f = Math.floor(g.f + g.d / (1.32 * talla) * 8) % 8, c = (d % 2) * 8 + f, w = g.t * 4 + (d >> 1), e = .004, u0 = (c + e) / COLS, u1 = (c + 1 - e) / COLS, v0 = (w + e) / ROWS, v1 = (w + 1 - e) / ROWS, x0 = x - PX * CW / A, y0 = y - PY * CH / A;
          caja(x0, y0, x0 + CW / A, y0 + CH / A, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], 0, g.b, B1);
        }
        for (const r of E.ruedas) { const a = t * (r.k === 'aspas' ? -.55 : (r.o[0] * 977 % 1 > .5 ? .7 : -.7)), c = Math.cos(a), s = Math.sin(a), q = (p, m) => { const i = p * c - m * s, j = p * s + m * c; return [r.o[0] + r.u[0] * i + r.v[0] * j, r.o[1] + r.u[1] * i + r.v[1] * j]; }; quad([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], UNO, r.k === 'aspas' ? 3 : 4, r.o[2] - 1.5, B1); }
        // banderas: tela en malla; las mismas ondas que usa el sombreado mueven los puntos, con ráfagas y algo de caída
        E.banderas.forEach((p, i) => {
          if (!vis(p[0], p[1], .06)) return; const e = p[3] * 1.12 / A, f = i * 1.7, w = .72 + .28 * Math.sin(t * .55 + f * 3), S = 18, R = 4, P = [];
          for (let k = 0; k <= R; k++) { const r = k / R; let x = p[0]; for (let j = 0; j <= S; j++) { const q = j / S, a = q * 7.5 - r * 1.2 - t * 4.6 + f, b = q * 14 + r * 2.3 - t * 7.1 + f * 2, m = Math.min(1, q * 2.6) * w; if (j) x += 2.75 * e / S * (.95 - .16 * Math.abs(Math.cos(a)) * m); P.push([x + r * q * .1 * e, p[1] - .1 * e - r * 1.62 * e - q * (.2 + .3 * (1 - w)) * e + (Math.sin(a) * .16 + Math.sin(b) * .045) * m * e]); } }
          for (let k = 0; k < R; k++) for (let j = 0; j < S; j++) { const o = k * (S + 1) + j, u0 = j / S, u1 = (j + 1) / S, v0 = k / R, v1 = (k + 1) / R; quad([P[o + S + 1], P[o + S + 2], P[o + 1], P[o]], [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], 1, p[2] - 2, [f, w, 0, 1]); }
        });
        for (const s of hum) { const f = (s.f + t * .062 * s.w) % 1, r = (.35 + f * 1.9) * s.w / A, x = s.p[0] + (f * f * 4.2 + Math.sin(t * .6 + s.r * 9 + f * 4) * .35 * f) / A, y = s.p[1] + f * 7.5 * s.w / A; if (vis(x, y, .05)) caja(x - r, y - r, x + r, y + r, UNO, 2, s.p[2] - 1, [s.r, f * .3, raza === 'gnomos' ? .62 : .82, .5 * Math.min(1, f * 9) * (1 - f) ** 1.4]); }
        { // cada bandada cruza hacia un lado y la siguiente hacia el otro; primero todas las sombras
          const T = (t + 20) % 47, izq = Math.floor((t + 20) / 47) % 2, vx = izq ? -.030 : .032, vy = izq ? .008 : .011, L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L, m = AV.e / A, x0 = (izq ? 1.15 : -.15) + T * vx, y0 = (izq ? -.15 : -.19) + Math.sin(Math.floor((t + 20) / 47) * 2.4) * .05 + T * vy;
          for (const a of aves) {
            if (a.plan > 0) a.plan -= dt; else { a.f += dt * a.hz; if (a.f >= 1) { a.f -= 1; if (Math.random() < AV.pl * .4) { a.plan = .5 + Math.random() * 1.6; a.f = 0; } } } // el planeo empieza con las alas a media altura
            a.x = x0 - ux * a.atras / A - uy * a.lado / A + Math.sin(t * .31 + a.w) * .25 / A; a.y = y0 - uy * a.atras / A + ux * a.lado / A + Math.sin(t * .43 + a.w * 2) * .3 / A;
          }
          for (const s of [1, 0]) for (const a of aves) { const x = a.x + s * 11 / A, y = a.y - s * 9 / A; if (!vis(x, y, .03)) continue; const f = a.plan > 0 ? 15 : Math.floor(a.f * 15) % 15, c = f % 8, r = (f >> 3) + izq * 2, e = .012; caja(x - m, y - m * (s ? .8 : 1), x + m, y + m * (s ? .8 : 1), [[(c + e) / 8, (r + 1 - e) / 4], [(c + 1 - e) / 8, (r + 1 - e) / 4], [(c + 1 - e) / 8, (r + e) / 4], [(c + e) / 8, (r + e) / 4]], 6, 999, s ? [0, 0, 0, .26 * (1 - .7 * noche)] : B1); }
        }
        for (const p of polvo) {
          let x, y, r, c; if (raza === 'enanos') { x = (p.x + t * .008 * (1 + p.z) + Math.sin(t * .7 + p.r * 9) * .004) % 1; y = 1 - (p.y + t * (.028 + .03 * p.z)) % 1; r = (.045 + .075 * p.z) / A; c = [1, 1, 1, .75]; }
          else if (raza === 'elfos') { const lu = p.r > .5; x = (p.x + t * (lu ? .002 : .009) + Math.sin(t * .5 + p.r * 30) * .012) % 1; y = lu ? (p.y + Math.sin(t * .4 + p.r * 50) * .02 + 1) % 1 : 1 - (p.y + t * .014) % 1; r = (lu ? .13 : .07) / A; c = lu ? [1, .93, .5, (.25 + .45 * noche) * (.5 + .5 * Math.sin(t * 2 + p.r * 80))] : [.98, .74, .85, .85]; }
          else { x = (p.x + t * .011 + Math.sin(t * .8 + p.r * 30) * .014) % 1; y = 1 - (p.y + t * (.013 + .012 * p.z)) % 1; r = (.06 + .05 * p.z) / A; c = p.r > .5 ? [.86, .48, .16, .9] : [.78, .62, .2, .9]; }
          y = (y - .5) * H; if (vis(x, y, .01)) caja(x - r, y - r * (raza === 'enanos' ? 1 : .6 + .4 * Math.sin(t * 3 + p.r * 40)), x + r, y + r, UNO, 5, 999, c);
        }
        gl.viewport(0, 0, cv.width, cv.height); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V.subarray(0, n));
        const usar = P => { gl.useProgram(P.p); const u = P.u; gl.uniform4f(u.cam, ...C); ['img', 'dat', 'gen', 'asp', 'eng', 'tel', 'ave'].forEach((m, i) => gl.uniform1i(u[m], i)); gl.uniform1f(u.t, t); gl.uniform1f(u.noche, noche); gl.uniform1f(u.H, H); gl.uniform1f(u.A, A); gl.uniform1f(u.SE, SE); gl.uniform1f(u.CE, CE); gl.uniform1f(u.nieve, raza === 'enanos' ? 1 : 0); };
        gl.disable(gl.BLEND); usar(P1); gl.drawArrays(gl.TRIANGLES, 0, nf); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); usar(P2); gl.drawArrays(gl.TRIANGLES, nf, n / 10 - nf);
      }
      cv.addEventListener('webglcontextlost', () => { muerto = true; cv.remove(); });
      el.appendChild(cv); medir(); dibujar(0, 0); requestAnimationFrame(() => cv.classList.add('lista')); api.cuadro = (t, dt) => dibujar(t, dt); api.cv = cv;
      if (op.manual) return;
      const paso = ahora => {
        if (muerto) return; if (!el.isConnected) { api.fin(); if (actual === api) actual = null; return; } // se cerró el menú: se libera la memoria de video
        raf = requestAnimationFrame(paso); const dt = ahora - ult; if (dt < hz - 3) return; ult = ahora;
        if (dt < 1000) { lentos = dt > 70 ? lentos + 1 : Math.max(0, lentos - .5); if (lentos > 25) { lentos = 0; if (k > .6) { k = .5; medir(); } else { muerto = true; cv.remove(); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return; } } } // equipo lento: primero menos nitidez, después la imagen quieta
        dibujar((ahora - t0) / 1000, Math.min(.1, dt / 1000));
      };
      raf = requestAnimationFrame(paso);
    }).catch(e => { console.warn('fondo del menú', e); cv.remove(); });
    return api;
  }
  let actual = null, elegida = null;
  window.CIUDAD_VIVA = {
    RAZAS, crear,
    // una ciudad al azar por visita, distinta de la anterior; al volver al menú se conserva
    poner(donde, op = {}) {
      const q = new URLSearchParams(location.search), pide = op.raza || q.get('ciudad'); // ?ciudad=elfos para ver una en particular
      if (pide && RAZAS.includes(pide)) elegida = pide;
      if (!elegida) { let u = null; try { u = localStorage.getItem('valdmora-ciudad'); } catch (e) { } const L = RAZAS.filter(r => r !== u); elegida = L[Math.floor(Math.random() * L.length)]; try { localStorage.setItem('valdmora-ciudad', elegida); } catch (e) { } }
      if (!actual || actual.raza !== elegida) { if (actual) actual.fin(); actual = crear(elegida, op.base || 'img/menu/', { alFallar: op.alFallar, quieta: matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData), forzar: q.has('vivo'), hora: q.has('hora') ? +q.get('hora') : undefined, manual: q.has('manual') }); }
      donde.appendChild(actual.el); return actual;
    },
    otra() { elegida = null; }, get actual() { return actual; },
  };
})();
