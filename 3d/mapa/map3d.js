/* Valdmora 3D: prueba de mapa en relieve con WebGL (three.js). Solo vista previa, no va a producción.
   Usa logic.js para generar el mundo (mismas provincias, terreno y reinos) y lo levanta en 3D.
   v2: relieve con erosión hidráulica, sombreado del terreno por píxel (roca estratificada, nieve, pasto, arena),
   oclusión ambiental horneada, sombras de nubes, agua con profundidad y espuma, árboles con copas y colores variados. */
(function () {
  const $ = id => document.getElementById(id);
  const S = 2;                         // una muestra cada 2 celdas del mapa
  const K = S / 3;                     // escala para que el ruido tenga el mismo tamaño que antes
  const HS = 1.35;                     // escala vertical
  let GRND = null;   // altura del suelo en coordenadas del mundo (para que la cámara no se meta bajo tierra)
  let RMASK = null, CITYD = [], OCC = null, WALLC = [], FREEC = new Map(), BMID = [], ocean = null, atmo = null, world = null, PAR = { tex: null, k: 0, cv: null }, RIV = [], veg = [], NX, NY, SC, renderer, scene, cam, sun, hemi, terrain, terrMat, water, waterMat, sky, groups = [], labels = [], polit = false, t0 = performance.now();
  const sunDir = new THREE.Vector3(0.5, 0.8, 0.3);
  const view = { tx: 0, tz: 0, dist: 120, yaw: 0.35, pitch: 0.95 };
  // dentro del juego (iframe con ?embed): la ventana del juego, que tiene la partida en vivo
  const EMB = (() => { try { const A = parent !== window && parent.V3DAPI; return /[?&]embed/.test(location.search) && A && A.state && A.state.provs ? A : null; } catch (e) { return null; } })();
  // ---------- ruido ----------
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263 + WSEED * 1442695) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  // ---------- globo: el mundo se curva sobre una esfera; de lejos se ve el planeta entero ----------
  const GLOBE = { value: new THREE.Vector4(0, 0, 0, 0) }; // x, z del centro de la vista, 1/radio, fuerza de la vista de planeta
  const GLOBE2 = { value: new THREE.Vector4(1, 0, 1, 0) }; // compresión de latitud, sen y cos de la latitud del centro
  // el mapa da la vuelta entera al planeta (Este-Oeste, como en el 2D) y el norte y sur van hacia los polos
  // día y noche del planeta (Emiliano 2026-12-23: «que haya sectores de día y de noche cuando jugamos en 3d»): punto subsolar fijo en el planeta, la Hora lo mueve
  const SUNU = { value: new THREE.Vector4(0, 0, 1, 0) }, SUNK = { value: new THREE.Vector4(0, 0, 0, 0) }; // xyz = dirección del sol en el marco del planeta, w = 2π/ancho · x = radianes de latitud por unidad
  const DAY_PARS = `uniform vec4 uSun; uniform vec4 uSunK;
    float gDay(vec3 w){ float lon = w.x * uSun.w, lat = clamp(-w.z * uSunK.x, -1.5707, 1.5707); return dot(vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon)), uSun.xyz); }
    vec3 gNight(float d){ float k = smoothstep(-0.13, 0.12, d); vec3 c = mix(vec3(0.30,0.37,0.60), vec3(1.), k); return c * (1. + vec3(0.16,0.0,-0.14) * exp(-d * d * 90.)); }
    vec3 gNightF(float d){ return mix(vec3(0.16,0.21,0.36), vec3(1.), smoothstep(-0.13, 0.12, d)); }`;
  const PLAN = `vec3 gPlanW(vec3 N){ vec3 v = vec3(N.x, N.y * uGlobe2.z - N.z * uGlobe2.y, N.y * uGlobe2.y + N.z * uGlobe2.z); float b = asin(clamp(v.z, -1., 1.)), a = atan(v.x, v.y); return vec3(uGlobe.x + a / uGlobe.z, 0., b / (uGlobe2.x * uGlobe.z)); }`;
  const DAY_FOG = `gl_FragColor.rgb *= gNight(vDayG);
    #ifdef USE_FOG
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * gNightF(vDayG), smoothstep(fogNear, fogFar, vFogDepth));
    #endif`;
  const GLOBE_PARS = `uniform vec4 uGlobe; uniform vec4 uGlobe2;
    vec3 gRx(vec3 v){ return vec3(v.x, v.y * uGlobe2.z + v.z * uGlobe2.y, -v.y * uGlobe2.y + v.z * uGlobe2.z); }
    void gFrame(vec3 w, out vec3 E, out vec3 U, out vec3 N){ float a = (w.x - uGlobe.x) * uGlobe.z, b = w.z * uGlobe2.x * uGlobe.z;
      float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
      U = gRx(vec3(cb * sa, cb * ca, sb)); E = gRx(vec3(ca, -sa, 0.)); N = gRx(vec3(-sb * sa, -sb * ca, cb)); }
    vec3 gBend(vec3 w){ if (uGlobe.z <= 0.) return w; vec3 E, U, N; gFrame(w, E, U, N); float R = 1. / uGlobe.z; vec3 q = U * (R + w.y);
      return vec3(uGlobe.x + q.x, q.y - R, uGlobe.y + q.z); }
    vec3 gRotN(vec3 w, vec3 v){ if (uGlobe.z <= 0.) return v; vec3 E, U, N; gFrame(w, E, U, N); return v.x * E + v.y * U + v.z * N; }`;
  const GLOBE_PROJ = `vec4 mvPosition = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      mvPosition = instanceMatrix * mvPosition;
    #endif
    vec4 gW = modelMatrix * mvPosition; vDayG = gDay(gW.xyz); gW.xyz = gBend(gW.xyz); mvPosition = viewMatrix * gW; gl_Position = projectionMatrix * mvPosition;`;
  const GLOBE_NRM = `#include <defaultnormal_vertex>
    { vec4 gp = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      gp = instanceMatrix * gp;
    #endif
      gp = modelMatrix * gp; transformedNormal = mat3(viewMatrix) * gRotN(gp.xyz, transpose(mat3(viewMatrix)) * transformedNormal); }`;
  function globeMat(m) { if (!m || m.userData.globe || m.isShaderMaterial) return; m.userData.globe = 1;
    const prev = m.onBeforeCompile, key0 = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { prev.call(this, sh, r); sh.uniforms.uGlobe = GLOBE; sh.uniforms.uGlobe2 = GLOBE2;
      sh.uniforms.uSun = SUNU; sh.uniforms.uSunK = SUNK;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLOBE_PARS + DAY_PARS + '\nvarying float vDayG;').replace('#include <project_vertex>', GLOBE_PROJ).replace('#include <defaultnormal_vertex>', GLOBE_NRM);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DAY_PARS + '\nvarying float vDayG;').replace('#include <fog_fragment>', DAY_FOG); };
    m.customProgramCacheKey = () => key0 + '|globo2'; m.needsUpdate = true; }
  function globeAll() { if (!world) return; world.traverse(o => { if (!o.material) return; o.frustumCulled = false; if (Array.isArray(o.material)) o.material.forEach(globeMat); else globeMat(o.material); }); }
  function gBend(v) { const G = GLOBE.value, G2 = GLOBE2.value; if (G.z <= 0) return v; const R = 1 / G.z, a = (v.x - G.x) * G.z, b = v.z * G2.x * G.z, r = R + v.y;
    const x = Math.cos(b) * Math.sin(a), y = Math.cos(b) * Math.cos(a), z = Math.sin(b);
    return v.set(G.x + r * x, r * (y * G2.z + z * G2.y) - R, G.y + r * (-y * G2.y + z * G2.z)); }
  // radio: casi plano de cerca; desde dist 200 el mapa (300 de ancho) cierra la vuelta completa
  let WW = 300; const KW = () => WW / 300; // ancho del mundo en unidades (mundo grande = ×√3)
  const RF = () => WW / (2 * Math.PI), globeR = d => Math.max(RF(), RF() * Math.pow(150 * KW() / Math.max(8, d), 1.1));
  const ss = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }
  const fbm = (x, y, o) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
  // multifractal con crestas: las crestas altas se vuelven más rugosas (como montañas de verdad)
  const ridgeMF = (x, y, o) => { let s = 0, a = 0.5, f = 1, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(vn(x * f, y * f) * 2 - 1); r = r * r * w; s += a * r; w = Math.min(1, r * 1.8); f *= 2.07; a *= 0.52; } return s; };
  const BASEH = { llanura: 0.9, costa: 0.5, bosque: 1.3, colina: 1.4, montana: 1.7, ceniza: 1.2 };
  const T3 = i => SEEDS[i][3] === 'arrecife' ? 'costa' : SEEDS[i][3]; // el arrecife hundido se ve, por ahora, como una isla baja de arena
  const TK = ['llanura', 'bosque', 'colina', 'montana', 'costa', 'ceniza'];
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- erosión hidráulica por gotas ----------
  function erode(H, mask, drops, rng) {
    const W = NX, Hh = NY, inertia = 0.06, cap = 5, minSlope = 0.01, dep = 0.3, ers = 0.35, evap = 0.02, grav = 4, maxSteps = 48;
    const grad = (x, y) => { const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, i = yi * W + xi;
      const a = H[i], b = H[i + 1], c = H[i + W], d = H[i + W + 1];
      return [(b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u, a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v]; };
    for (let n = 0; n < drops; n++) {
      let x = 2 + rng() * (W - 5), y = 2 + rng() * (Hh - 5); const i0 = (y | 0) * W + (x | 0); if (mask[i0] < 0.05) continue;
      let dx = 0, dy = 0, sp = 1, wat = 1, sed = 0;
      for (let s = 0; s < maxSteps; s++) {
        const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, i = yi * W + xi; const g = grad(x, y);
        dx = dx * inertia - g[0] * (1 - inertia); dy = dy * inertia - g[1] * (1 - inertia);
        const l = Math.hypot(dx, dy); if (l < 1e-6) break; dx /= l; dy /= l;
        const nx = x + dx, ny = y + dy; if (nx < 2 || ny < 2 || nx >= W - 3 || ny >= Hh - 3) break;
        const dh = grad(nx, ny)[2] - g[2], c = Math.max(-dh, minSlope) * sp * wat * cap, m = mask[i];
        if (sed > c || dh > 0) { const a = dh > 0 ? Math.min(dh, sed) : (sed - c) * dep; sed -= a;
          H[i] += a * (1 - u) * (1 - v); H[i + 1] += a * u * (1 - v); H[i + W] += a * (1 - u) * v; H[i + W + 1] += a * u * v; }
        else { const a = Math.min((c - sed) * ers * m, -dh); sed += a;
          // el desgaste se reparte en un pincel 3x3 para no cavar pozos
          for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const w = (ox || oy) ? (ox && oy ? 0.05 : 0.1) : 0.4; H[i + oy * W + ox] -= a * w; } }
        sp = Math.sqrt(Math.max(0, sp * sp + dh * grav)); wat *= 1 - evap; x = nx; y = ny;
      }
    }
  }

  // ---------- material del terreno (sombreado por píxel encima del estándar de three) ----------
  const GLSL_NOISE = `
    float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
    float vnz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
    float fbm4(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vnz(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }`;
  function makeTerrainMat() {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
    m.userData.uT = { value: 0 }; m.userData.uTex = { value: TEXARR }; m.userData.uPar = { value: null }; m.userData.uParch = { value: 0 }; m.userData.uExt = { value: new THREE.Vector2(1, 1) }; m.userData.uCt = { value: null }; m.userData.uCtR = { value: new THREE.Vector4(0, 0, 64, 0) };
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = m.userData.uT; sh.uniforms.uTex = m.userData.uTex; if (TEXARR) sh.defines = Object.assign(sh.defines || {}, { USE_TEXARR: 1 }); sh.uniforms.uPar = m.userData.uPar; sh.uniforms.uParch = m.userData.uParch; sh.uniforms.uExt = m.userData.uExt; sh.uniforms.uCt = m.userData.uCt; sh.uniforms.uCtR = m.userData.uCtR; if (m.userData.uCt.value) sh.defines = Object.assign(sh.defines || {}, { USE_CT: 1 });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec4 aW; attribute vec4 aX; attribute vec4 aP; varying vec4 vW4; varying vec4 vX4; varying vec4 vP4; varying vec3 vWp; varying vec3 vNw;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vW4 = aW; vX4 = aX; vP4 = aP; vWp = (modelMatrix*vec4(position,1.)).xyz; vNw = normalize(mat3(modelMatrix)*normal);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform float uT;
          #ifdef USE_TEXARR
          precision highp sampler2DArray; uniform sampler2DArray uTex;
          // dos escalas con giro para que no se note la repetición
          vec3 tx(vec2 p, float l){ vec2 a = p*0.17; vec2 b = mat2(0.8,-0.6,0.6,0.8)*p*0.061 + 7.3; return mix(texture(uTex, vec3(a, l)).rgb, texture(uTex, vec3(b, l)).rgb, 0.45); }
          vec3 txTri(vec3 w, vec3 n, float l){ vec3 a = abs(n); a = pow(a, vec3(4.)); a /= (a.x+a.y+a.z); return texture(uTex, vec3(w.zy*0.17, l)).rgb*a.x + tx(w.xz, l)*a.y + texture(uTex, vec3(w.xy*0.17, l)).rgb*a.z; }
          #endif
          uniform sampler2D uPar; uniform sampler2D uCt; uniform vec4 uCtR; uniform float uParch; uniform vec2 uExt; varying vec4 vW4; varying vec4 vX4; varying vec4 vP4; varying vec3 vWp; varying vec3 vNw; ${GLSL_NOISE}
          float gRock; float gAO; float gLava; float gCloud; float gLum = 0.5;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            vec2 p = vWp.xz; float y = vWp.y;
            vec3 nw = normalize(vNw); float slope = 1. - nw.y;
            float forest = vW4.x, mount = vW4.y, ash = vW4.z, sand = vW4.w, hill = vX4.y;
            float n1 = fbm4(p*0.05), n2 = fbm4(p*0.42+3.1), n3 = vnz(p*2.7), n4 = fbm4(p*0.012+7.);
            // suelo: tierra ocre seca con manchas de pasto verde (como Total War y Humankind)
            vec3 dry = mix(vec3(0.58,0.47,0.28), vec3(0.70,0.58,0.37), n1);
            dry = mix(dry, vec3(0.52,0.40,0.24), smoothstep(0.55,0.8,fbm4(p*0.2+4.))*0.5);
            vec3 green = mix(vec3(0.31,0.39,0.16), vec3(0.44,0.49,0.22), n2);
            float gm = smoothstep(0.38, 0.62, n4 + forest*0.45 + hill*0.08 + (fbm4(p*0.09+21.)-.5)*0.5);
            vec3 grass = mix(dry, green, gm);
            grass *= 0.86 + 0.24*n2 + 0.1*(n3-.5);
            vec3 floorF = mix(vec3(0.16,0.21,0.10), vec3(0.24,0.26,0.13), n2);
            vec3 col = mix(grass, floorF, smoothstep(0.35,0.8,forest));
            // roca estratificada
            vec3 an = abs(nw); an /= (an.x+an.y+an.z);
            float r2 = fbm4(vWp.zy*0.42)*an.x + n2*an.y + fbm4(vWp.xy*0.42+5.)*an.z;
            float r3 = vnz(vWp.zy*2.7)*an.x + n3*an.y + vnz(vWp.xy*2.7)*an.z;
            float st = sin(y*3.1 + n1*5. + r2*2.)*.5+.5;
            vec3 rock = mix(vec3(0.38,0.37,0.36), vec3(0.63,0.62,0.59), st*0.45 + r2*0.55);
            rock = mix(rock, vec3(0.50,0.45,0.38), smoothstep(0.55,0.85,n1)*0.4);
            rock *= 0.72 + 0.45*r3;
            float rk = smoothstep(0.22, 0.42, slope + (n2-.5)*0.18);
            rk = max(rk, mount*smoothstep(1.6, 2.5, y + n1*0.8));
            rk = max(rk, smoothstep(0.55,0.7,slope));
            col = mix(col, rock, rk);
            // ceniza volcánica
            vec3 basalt = mix(vec3(0.13,0.12,0.12), vec3(0.24,0.21,0.20), n2) * (0.85+0.3*n3);
            col = mix(col, basalt, smoothstep(0.3,0.7,ash));
            gLava = smoothstep(0.955,0.985, 1.-abs(fbm4(p*0.8+vec2(0.,uT*0.01))*2.-1.)) * smoothstep(0.6,0.9,ash);
            // arena de playa (mojada junto al agua) y lecho bajo el agua
            vec3 sandC = mix(vec3(0.70,0.64,0.47), vec3(0.80,0.74,0.56), n2);
            sandC = mix(sandC*0.72, sandC, smoothstep(0.15,0.55,y));
            col = mix(col, sandC, sand*(1.-rk));
            // orillas del río: barro húmedo y canto rodado, el agua queda metida en su cauce
            float bank = smoothstep(0.05, 0.75, vX4.w + (n2-.5)*0.35);
            vec3 mud = mix(vec3(0.22,0.19,0.13), vec3(0.34,0.30,0.22), n3) * (0.8 + 0.4*smoothstep(0.6,0.8,vnz(p*6.)));
            col = mix(col, mud, bank*0.85*(1.-rk*0.5));
            col = mix(col, mix(vec3(0.45,0.44,0.33), vec3(0.18,0.24,0.24), smoothstep(-0.3,-5.,y)), smoothstep(0.1,-0.2,y));
            // nieve: arriba, en caras poco empinadas, con borde irregular
            float sl = 3.6 + (n1-.5)*0.8 - nw.z*0.25;
            float snow = smoothstep(sl, sl+0.45, y) * smoothstep(0.62, 0.38, slope + (n3-.5)*0.15) * (1.-ash) * smoothstep(0.35, 0.75, mount);
            col = mix(col, vec3(0.93,0.95,0.98)*(0.92+0.08*n2), snow);
            gRock = rk*(1.-snow);
            #ifdef USE_TEXARR
            {
              // suelo con texturas reales: llanura (verde, musgo, ocre seco), bosque (hojas), colinas (pasto con rocas), roca (acantilado, triplanar), alta montaña (grava)
              vec3 tg = tx(p, 0.), to = tx(p, 1.), tm = tx(p, 2.), ts = tx(p, 7.), td = tx(p, 13.);
              float m1 = fbm4(p*0.03+11.), m2 = fbm4(p*0.07+5.);
              float dryK = smoothstep(0.5, 0.9, n4 + (m2-.5)*0.25 - forest*0.4);
              float veryDry = smoothstep(0.78, 0.92, n4 + (n3-.5)*0.3 - forest*0.5 - hill*0.3);
              vec3 green = mix(mix(tg, tm, smoothstep(0.3,0.7,n1)*0.6), td, smoothstep(0.5,0.8,m1)*0.4);
              vec3 dry = mix(mix(to, ts, smoothstep(0.35,0.75,m2)), td*0.95, 0.35);
              vec3 plain = mix(mix(green, dry, dryK), tx(p, 12.)*vec3(1.08,1.02,0.9), veryDry*0.85);
              vec3 hillC = mix(mix(tx(p, 4.), tx(p, 8.), smoothstep(0.3,0.7,m2)), tx(p, 16.), smoothstep(0.45,0.7,n1)*0.6);
              vec3 T = mix(plain, hillC, clamp(hill*1.2 + mount*0.5, 0., 1.));
              T = mix(T, mix(tx(p, 19.), tx(p, 18.), smoothstep(0.35,0.6,n2)), clamp(hill*0.6,0.,0.5)*smoothstep(0.45,0.7,n1));
              T = mix(T, mix(mix(tx(p, 22.), tx(p, 21.), smoothstep(0.4,0.65,n2)), tx(p, 0.)*0.8, 0.22), smoothstep(0.3,0.75,forest));
              vec3 rk2 = mix(txTri(vWp, nw, 5.), txTri(vWp, nw, 11.)*vec3(0.98,0.98,1.02), smoothstep(1.7,2.8,y));
              rk2 = mix(rk2, txTri(vWp, nw, 6.), smoothstep(0.55,0.8,n2)*0.35);
              T = mix(T, rk2, rk);
              T = mix(T, tx(p, 15.)*vec3(0.62,0.56,0.54), smoothstep(0.3,0.7,ash));
              vec3 sandT = mix(tx(p, 14.)*vec3(1.3,1.22,1.05), tx(p, 1.)*1.15, 0.3); sandT = mix(sandT*0.75, sandT, smoothstep(0.15,0.55,y));
              T = mix(T, sandT, sand*(1.-rk));
              T = mix(T, mix(vec3(0.45,0.44,0.33), vec3(0.18,0.24,0.24), smoothstep(-0.3,-5.,y)), smoothstep(0.1,-0.2,y));
              T *= 0.92 + 0.16*n1;
              // nieve con textura: borde con parches, arriba nieve limpia
              vec3 snT = mix(tx(p, 17.)*1.05, tx(p, 10.)*vec3(1.22,1.24,1.28), smoothstep(0.35, 0.9, snow));
              T = mix(vec3(dot(T, vec3(0.3,0.59,0.11))), T, 0.82) * vec3(1.0,0.98,0.96);
              col = mix(T * 1.02, snT, snow); gLum = dot(col, vec3(0.3,0.59,0.11));
            }
            #endif
            // pie de murallas y edificios (Emiliano 2026-12-28: «la fusión con el suelo»): tierra pisada alrededor, sombra de contacto pegada a la base y pasto que no llega al muro
            #ifdef USE_CT
            if (uCtR.w > 0.5) { vec2 uc = vec2((vWp.x - uCtR.x) / uCtR.z + 0.5, 0.5 - (vWp.z - uCtR.y) / uCtR.z), px = 1. / vec2(2048.);
              float c0 = texture2D(uCt, uc, 1.).r, c1 = 0., c2 = 0.;
              for (int k = 0; k < 8; k++) { float a = float(k) * 0.785398; vec2 o = vec2(cos(a), sin(a)); c1 += texture2D(uCt, uc + o * px * 5., 1.5).r; c2 += texture2D(uCt, uc + o * px * 24., 3.5).r; }
              c1 /= 8.; c2 = max(c1, c2 / 8.);
              float bk = n2 * 0.5 + n3 * 0.5, dirtK = smoothstep(0.02, 0.4, c2 * (0.75 + 0.5 * bk)) * (1. - rk * 0.6) * (1. - snow);
              vec3 dirtC = mix(vec3(0.40,0.33,0.22), vec3(0.55,0.46,0.31), n2) * (0.85 + 0.3 * smoothstep(0.55, 0.8, vnz(p * 9.)));
              float ef = smoothstep(0.5, 0.42, max(abs(uc.x - 0.5), abs(uc.y - 0.5)));   // la ventana se desvanece en el borde
              col = mix(col, dirtC, dirtK * 0.85 * ef);
              float nb = smoothstep(0.03, 0.35, c1) * (1. - c0) * ef, pv = vnz(p * 17.), pb = smoothstep(0.74, 0.8, pv) * nb;   // piedras sueltas y cascotes al pie
              col = mix(col, vec3(0.5, 0.48, 0.44) * (0.75 + 0.5 * smoothstep(0.8, 0.9, vnz(p * 17. + vec2(0.06, -0.06)))), pb * 0.85);
              float tuf = smoothstep(0.62, 0.7, vnz(p * 7. + 11.)) * smoothstep(0.05, 0.2, c2) * smoothstep(0.5, 0.25, c1) * ef;   // matas de pasto donde la tierra pisada se termina
              col = mix(col, vec3(0.30, 0.36, 0.15) * (0.8 + 0.4 * n3), tuf * 0.7 * (1. - snow));
              col *= 1. - 0.7 * smoothstep(0.04, 0.45, c1) * (1. - c0 * 0.6) * ef; }
            #endif
            // colores de reino y fronteras
            col = mix(col, vP4.rgb, vP4.a);
            col *= 1. - vX4.z;
            gAO = vX4.x;
            gCloud = 1. - 0.3*smoothstep(0.48, 0.72, fbm4(p*0.006 + vec2(uT*0.006, uT*0.002)));
            diffuseColor.rgb = col * mix(0.55, 1., gAO);
            // de lejos: el mapa se vuelve pergamino dibujado
            if (uParch > 0.001) { vec2 uvp = vWp.xz / uExt + 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uPar, uvp).rgb, uParch); gCloud = mix(gCloud, 1., uParch); gLava *= 1. - uParch; gRock *= 1. - uParch; }
          }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {
            vec2 p = vWp.xz; float e = 0.06; float s = 0.35 + 1.6*gRock;
            float f0 = fbm4(p*1.3), fx = fbm4((p+vec2(e,0.))*1.3), fz = fbm4((p+vec2(0.,e))*1.3);
            vec3 nw = normalize(vNw + vec3(-(fx-f0)/e, 0., -(fz-f0)/e) * 0.09 * s);
            // en paredes empinadas: relieve también en vertical (grietas y estratos)
            float stp = 1. - abs(normalize(vNw).y);
            vec2 q = vec2(vWp.x + vWp.z, vWp.y*1.6);
            float g0 = fbm4(q*0.9), gx = fbm4((q+vec2(e,0.))*0.9), gy = fbm4((q+vec2(0.,e))*0.9);
            nw = normalize(nw + (vec3(-(gx-g0)/e*0.7, -(gy-g0)/e, -(gx-g0)/e*0.7)) * 0.12 * stp * gRock);
            { // relieve fino de las texturas del suelo (bump por derivadas de pantalla), se apaga a lo lejos
              vec3 sx = dFdx(vWp), sy = dFdy(vWp); vec3 R1 = cross(sy, nw), R2 = cross(nw, sx); float det = dot(sx, R1);
              float bs = 0.045 * smoothstep(90., 8., length(cameraPosition - vWp)) * (1. - uParch);
              vec2 dH = vec2(dFdx(gLum), dFdy(gLum)) * bs; vec3 grad = sign(det) * (dH.x * R1 + dH.y * R2);
              nw = normalize(abs(det) * nw - grad); }
            normal = normalize((viewMatrix*vec4(nw,0.)).xyz);
          }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          reflectedLight.directDiffuse *= gCloud * (1. - 0.7*uParch); reflectedLight.indirectDiffuse *= mix(0.6, 1., gAO) * (1. - 0.7*uParch);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += vec3(1.0,0.35,0.08) * gLava * 1.4 + diffuseColor.rgb * 0.62 * uParch;`);
    };
    return m;
  }

  // modelos low-poly (Blender): casas, torres, torreón, murallas, árboles, rocas y el lancero
  const ASSET = {}; let LANCER = null;
  function glbParse(b64, cb) { const go = bin => new THREE.GLTFLoader().parse(bin, '', cb, e => { console.log('glb', e); cb(null); });   // 'url:archivo.glb' = kit servido aparte (página liviana)
    if (b64.startsWith('b64url:')) { fetch(b64.slice(7)).then(r => r.text()).then(t => go(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer)).catch(e => { console.log('glb', e); cb(null); }); return; }
    if (b64.startsWith('url:')) { fetch(b64.slice(4)).then(r => r.arrayBuffer()).then(go).catch(e => { console.log('glb', e); cb(null); }); return; } go(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer); }
  const BGU = THREE.BufferGeometryUtils;
  const WIND = { value: 0 };
  function packObj(o) { // una malla con grupos por material, lista para InstancedMesh
    const parts = []; o.updateMatrixWorld(true);
    o.traverse(m => { if (!m.isMesh) return; const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); const nv = g.attributes.position.count;
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(nv * 2), 2));
      if (!g.attributes.color || g.attributes.color.itemSize !== 3 || g.attributes.color.normalized || !(g.attributes.color.array instanceof Float32Array)) { const c3 = new Float32Array(nv * 3); const src = g.attributes.color; for (let i = 0; i < nv; i++) { c3[i * 3] = src ? src.getX(i) : 1; c3[i * 3 + 1] = src ? src.getY(i) : 1; c3[i * 3 + 2] = src ? src.getZ(i) : 1; } g.setAttribute('color', new THREE.Float32BufferAttribute(c3, 3)); }
      const mt = m.material; mt.vertexColors = true; if (mt.map) { mt.map.encoding = THREE.LinearEncoding; mt.map.anisotropy = 4; mt.map.needsUpdate = true; }
      const NM = { Sillar: 'sillar', MuroGris: 'muro_gris', Muro: 'piedra_lajas', Teja: 'teja_neutral' }[mt.name]; if (NM && window.TEXBN && TEXBN[NM]) { mt.normalMap = texN(NM); mt.normalScale.set(0.9, 0.9); }
      const TT = { Hoja: ['follaje', 3.2, [0.6, 0.74, 0.5]], Pino: ['follaje', 3.0, [0.62, 0.78, 0.66]], Corteza: ['corteza', 2.2, [1, 1, 1]], Seco: ['corteza', 2.2, [0.85, 0.82, 0.8]] }[mt.name];
      if (TT && window.TEXB && TEXB[TT[0]] && !mt.userData.tt) { mt.userData.tt = 1; const t = new THREE.TextureLoader().load(TEXB[TT[0]]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(TT[1], TT[1]); t.anisotropy = 4; mt.map = t; mt.color.setRGB(...TT[2]);
        const n = texN(TT[0]); if (n) { const q = n.clone(); q.needsUpdate = true; q.repeat.set(TT[1], TT[1]); mt.normalMap = q; mt.normalScale.set(0.8, 0.8); } }
      if ((mt.name === 'Hoja' || mt.name === 'Pino') && !mt.userData.wind) { mt.userData.wind = 1; mt.onBeforeCompile = sh => { sh.uniforms.uWind = WIND;
          sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
            float wph = uWind * 0.7 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.6; float wk = max(0., position.y - 0.3) * 0.012;
            transformed.x += sin(wph) * wk; transformed.z += cos(wph * 0.8) * wk * 0.6;
          #endif`); }; mt.customProgramCacheKey = () => 'wind' + mt.name; }
      if (STONE[mt.name]) stoneFx(mt, true); else if (PLASTER.test(mt.name || '')) stoneFx(mt, true, true);
      mt.needsUpdate = true; parts.push([g, mt]); });
    const geo = BGU.mergeBufferGeometries(parts.map(p => p[0].index ? p[0].toNonIndexed() : p[0]), true); return { geo, mats: parts.map(p => p[1]) }; }
  // piedra con relieve (referencia Castle Siege, 2026-12-28): manchas de tono por bloque y por zona, piedra algo más cálida y menos blanca, normal más marcada y, en las piezas del kit (base en y = 0), suciedad y humedad al pie del muro
  const STONE = { Sillar: 1, SillarOscuro: 1, MuroGris: 1, Mamposteria: 1, Muro: 1, Marmol: 1, Ladrillo: 1 }, PLASTER = /^(Revoque|Superficie|Metal y molduras)/;   // revoque y los edificios de Codex (colores en los vértices, sin textura): manchas, grano y suciedad, sin sillares
  function stoneFx(mt, grime, plaster) { if (!mt || mt.userData.stone) return; mt.userData.stone = 1; if (mt.normalMap) mt.normalScale.set(1.6, 1.6);
    const prev = mt.onBeforeCompile, key0 = mt.customProgramCacheKey();
    mt.onBeforeCompile = function (sh, r) { prev.call(this, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSW; varying float vSL; varying vec3 vSN;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vSL = position.y; { vec4 sw = vec4(position, 1.);
        #ifdef USE_INSTANCING
          sw = instanceMatrix * sw;
        #endif
        vSW = (modelMatrix * sw).xyz; vec3 sn = objectNormal;
        #ifdef USE_INSTANCING
          sn = mat3(instanceMatrix) * sn;
        #endif
        vSN = normalize(mat3(modelMatrix) * sn); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vSW; varying float vSL; varying vec3 vSN;
        float sH(float n){ return fract(sin(n) * 43758.5453); }
        float sN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float n = dot(i, vec3(1., 57., 113.));
          return mix(mix(mix(sH(n), sH(n + 1.), f.x), mix(sH(n + 57.), sH(n + 58.), f.x), f.y), mix(mix(sH(n + 113.), sH(n + 114.), f.x), mix(sH(n + 170.), sH(n + 171.), f.x), f.y), f.z); }`).replace('#include <map_fragment>', `#include <map_fragment>
        { float st = sN(vSW * 2.3) * 0.55 + sN(vSW * 9.) * 0.45; diffuseColor.rgb *= mix(vec3(0.8, 0.79, 0.77), vec3(1.05, 1.01, 0.94), st);
          ${plaster ? `{ float sn2 = sN(vSW * 6. + 19.), gr = sN(vSW * 38.), st2 = sN(vSW * 3.1 + 7.) * 0.6 + sN(vSW * 11.) * 0.4;   // revoque gastado: grano, manchas de humedad y desconchados
            diffuseColor.rgb *= (0.86 + 0.18 * gr) * mix(vec3(0.7, 0.66, 0.6), vec3(1.02, 1., 0.97), smoothstep(0.2, 0.75, st2));
            float sat = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
            if (sat > 0.25 && vSN.y > 0.15) { float tr = fract(vSW.y / 0.035), tu = fract((vSW.x + vSW.z) / 0.05 + floor(vSW.y / 0.035) * 0.5);   // cúpulas y techos de color: tejas vidriadas en hileras
              diffuseColor.rgb *= (0.78 + 0.3 * sH(floor(vSW.y / 0.035) * 3.7 + floor((vSW.x + vSW.z) / 0.05 + floor(vSW.y / 0.035) * 0.5) * 9.1)) * (1. - 0.45 * (1. - smoothstep(0.0, 0.14, min(tr, 1. - tr)))) * (1. - 0.25 * (1. - smoothstep(0., 0.1, min(tu, 1. - tu)))); }
            else if (sn2 > 0.62) diffuseColor.rgb *= 0.78; }` : ''}
          if (${plaster ? 'false' : 'true'} && abs(vSN.y) < 0.7) { const float BH = 0.075, BL = 0.15; float u = abs(vSN.x) > abs(vSN.z) ? vSW.z : vSW.x, fy = vSW.y / BH, row = floor(fy), bu = (u + mod(row, 2.) * BL * 0.5) / BL, bi = floor(bu);   // hiladas de sillares grandes: juntas hundidas, borde de arriba con luz y el de abajo en sombra (relieve falso que se lee de lejos)
            float vy = fract(fy), jv = min(vy, 1. - vy), jh = min(fract(bu), 1. - fract(bu)) * BL / BH, e = min(jv, jh), j = 1. - smoothstep(0.04, 0.12, e), rnd = sH(row * 7.1 + bi * 13.7);
            float bev = smoothstep(0.7, 0.92, vy) * 0.16 - smoothstep(0.3, 0.08, vy) * 0.2;
            diffuseColor.rgb *= (${mt.map ? '0.82 + 0.28' : '0.74 + 0.38'} * rnd) * (1. + bev) * (1. - ${mt.map ? '0.5' : '0.62'} * j); diffuseColor.rgb *= mix(vec3(1.), vec3(1.06, 0.98, 0.86), rnd * 0.6); }
          float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); diffuseColor.rgb *= mix(1., 0.8, smoothstep(0.55, 0.95, mx)) * vec3(1.03, 0.98, 0.9);   // el blanco liso pasa a piedra clara
          ${grime ? 'float gb = 1. - smoothstep(0.02, 0.55, vSL); diffuseColor.rgb *= mix(vec3(1.), vec3(0.6, 0.58, 0.5), gb * (0.65 + 0.35 * st));' : ''} }`); };
    mt.customProgramCacheKey = () => key0 + '|piedra' + (grime ? 'g' : '') + (plaster ? 'p' : ''); mt.needsUpdate = true; }
  const TNC = {}; function texN(k) { if (!window.TEXBN || !TEXBN[k]) return null; if (!TNC[k]) { const t = new THREE.TextureLoader().load(TEXBN[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; TNC[k] = t; } return TNC[k]; }
  function loadAssets(done) {
    if (!window.ASSET_GLB) return done();
    glbParse(window.ASSET_GLB, g => { if (g) for (const o of g.scene.children) ASSET[o.name] = packObj(o);
      const k4 = () => window.KIT4_GLB ? glbParse(window.KIT4_GLB, g4 => { if (g4) for (const o of g4.scene.children) ASSET[o.name] = packObj(o); after(); }) : after();   // edificios de Codex elegidos (kit-codex.glb): reemplazan a los del mismo nombre
      const k3 = () => window.KIT3_GLB ? glbParse(window.KIT3_GLB, g3 => { if (g3) for (const o of g3.scene.children) ASSET[o.name] = packObj(o); k4(); }) : k4();
      if (window.KIT2_GLB) { const g0 = g; return glbParse(window.KIT2_GLB, g2 => { if (g2) for (const o of g2.scene.children) ASSET[o.name] = packObj(o); k3(); }); } k3();
      function after() {
      // tropas: un archivo por facción (tropas/<f>.glb, objetos <f>_<tropa>); sólo se cargan las facciones de la partida
      const UG = window.UNIT_GLB || {}; LANCER = {};
      const need = new Set(), inPlay = GAME ? new Set([...GAME.provs.map(p => p.owner), ...GAME.armies.map(a => a.f), ...(GAME.umb ? ['umbral'] : [])]) : null;   // en una partida, solo las facciones que juegan (antes bajaba las 9: 260 MB)
      for (const f of Object.keys(F)) { if (inPlay && !inPlay.has(f)) continue; const k = UG[f] ? f : F[f] && F[f].pid && UG[F[f].pid] ? F[f].pid : null; if (k) need.add(k); }
      if (UG.aldric) need.add('aldric');
      if (UG.barcos) need.add('barcos');   // barcos de todas las facciones (barcos.glb, objetos <f>_<barco>)   // respaldo para facciones sin modelo propio (gnomos)
      for (const k of [...need]) if (UG['codex_' + k]) need.add('codex_' + k);   // modelos de Codex (tropas/codex_<facción>.glb): se cargan al final y reemplazan al de la facción con el mismo nombre (Emiliano 2026-12-23: «el de Codex, y que siga»)
      const todo = [...need].sort((a, b) => a.startsWith('codex_') - b.startsWith('codex_')), got = todo.map(() => undefined); let applied = 0;   // se bajan todos a la vez y se aplican en orden
      const apply = () => { while (applied < todo.length && got[applied] !== undefined) { const g3 = got[applied++]; if (g3) { g3.scene.updateMatrixWorld(true); for (const o of g3.scene.children) { const m = /^([a-z]+)_([a-z]+)$/.exec(o.name); if (m) (LANCER[m[1]] = LANCER[m[1]] || {})[m[2]] = packObj(o); } } }
        if (applied === todo.length) { if (!Object.keys(LANCER).length) LANCER = null; done(); } };
      if (!todo.length) { LANCER = null; return done(); }
      todo.forEach((f, i) => glbParse(UG[f], g3 => { got[i] = g3 || null; apply(); })); } });  }
  // texturas reales del suelo (Poly Haven, CC0, que mandó Emiliano): un arreglo de capas de 512x512
  let TEXARR = null;
  function loadTex(done) {
    const L = (window.TEX3D || []), n = L.length; if (!n) return done();
    const SZ = 512, data = new Uint8Array(SZ * SZ * 4 * n); let left = n;
    L.forEach((src, k) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = SZ; const g = c.getContext('2d'); g.drawImage(im, 0, 0, SZ, SZ); data.set(g.getImageData(0, 0, SZ, SZ).data, k * SZ * SZ * 4);
      if (--left === 0) { TEXARR = new THREE.DataArrayTexture(data, SZ, SZ, n); TEXARR.wrapS = TEXARR.wrapT = THREE.RepeatWrapping; TEXARR.minFilter = THREE.LinearMipmapLinearFilter; TEXARR.magFilter = THREE.LinearFilter; TEXARR.generateMipmaps = true; TEXARR.anisotropy = 8; TEXARR.needsUpdate = true; done(); } };
      im.onerror = () => { if (--left === 0) done(); }; im.src = src; });
  }
  function makeSky() { // espacio negro con estrellas y la Vía Láctea (Emiliano 2026-12-23: «el cielo debe ser negro y con estrellas y constelaciones»)
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunVis: { value: 1 }, warm: { value: 0 }, sp: { value: 0 }, dayK: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 sunDir; uniform float sunVis; uniform float warm; uniform float dayK; varying vec3 vD; ${GLSL_NOISE}
        float h31(vec3 q){ return fract(sin(dot(q, vec3(12.9898,78.233,37.719))) * 43758.5453); }
        float stars(vec3 d, float sc, float th){ vec3 g = d * sc, q = floor(g); float h = h31(q); if (h < th) return 0.; vec3 o = vec3(fract(h * 17.3), fract(h * 31.7), fract(h * 53.1)) * 0.6 + 0.2; float r = length(fract(g) - o); return smoothstep(0.32, 0.0, r) * (0.35 + 0.65 * fract(h * 91.7)); }
        void main(){ vec3 d = normalize(vD); vec3 c = vec3(0.004,0.006,0.013);
          vec3 mw = normalize(vec3(0.35, 0.55, 0.76)); float b = dot(d, mw), lon = atan(d.z, d.x);
          float band = exp(-b * b / 0.035) * (0.45 + 0.9 * fbm4(vec2(lon * 2.2, b * 9.) + 3.7)) ; band *= 0.6 + 0.6 * fbm4(vec2(lon * 7., b * 26.));
          c += band * vec3(0.055,0.06,0.085) + exp(-b * b / 0.004) * fbm4(vec2(lon * 14., b * 60.)) * vec3(-0.02,-0.02,-0.02);
          float s1 = stars(d, 180., 0.985), s2 = stars(d, 420., 0.975 - band * 0.12), s3 = stars(d, 900., 0.96 - band * 0.2);
          float tint = fract(sin(dot(floor(d * 180.), vec3(7.1, 3.3, 5.9))) * 9133.1);
          c += s1 * mix(vec3(1.,0.86,0.7), vec3(0.75,0.85,1.), tint) * 1.3 + s2 * vec3(0.85,0.9,1.) * 0.8 + s3 * vec3(0.7,0.75,0.9) * 0.45;
          vec3 sd = normalize(sunDir); float s = max(dot(d, sd), 0.); vec3 sc = mix(vec3(1.,0.92,0.78), vec3(1.,0.55,0.25), warm);
          /* amanecer y atardecer: el sol baja hasta el horizonte (lo tapa el suelo), se pone naranja y enciende una franja cálida a ese lado */
          vec2 hz = normalize(d.xz + 1e-5), sz = normalize(sd.xz + 1e-5); float side = pow(max(dot(hz, sz), 0.), 3.), low = exp(-abs(d.y + 0.02) * 9.);
          c += warm * sunVis * side * low * (vec3(1.,0.42,0.14) * 0.55 + vec3(0.9,0.5,0.6) * 0.15 * exp(-abs(d.y - 0.12) * 6.));
          /* de día, con la cámara cerca del suelo, el cielo es celeste (Emiliano 2026-12-28): más oscuro arriba, claro en el horizonte, naranja y rosado del lado del sol al amanecer y al atardecer; de noche y al alejarse vuelve el espacio negro */
          if (dayK > 0.001) { float up = max(d.y, 0.); vec3 sky = mix(vec3(0.56,0.72,0.92), vec3(0.15,0.36,0.74), pow(up, 0.45));
            float sw = warm * (0.25 + 0.75 * side) * exp(-up * 3.5); sky = mix(sky, mix(vec3(0.98,0.56,0.3), vec3(0.92,0.62,0.66), smoothstep(0.02, 0.25, up)), sw);
            sky = mix(sky, sky * vec3(0.75,0.72,0.9), warm * (1. - side) * 0.5); if (d.y < 0.) sky = mix(vec3(0.64,0.77,0.92), vec3(0.4,0.5,0.62), min(1., -d.y * 4.));
            c = mix(c, sky, dayK); }
          c += sunVis * sc * (smoothstep(0.99985, 0.99993, s) * 3. + pow(s, 900.) * (0.8 + warm) + pow(s, 60.) * (0.12 + 0.3 * warm)); gl_FragColor = vec4(c,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), mat); m.renderOrder = -1; m.frustumCulled = false; return m;
  }
  function makeConst() { // constelaciones: estrellas brillantes unidas por líneas tenues, fijas en el cielo
    const r = mulberry32(4242), R = 1350, P = [], S = [], L = [], dir = (a, b) => new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a));
    for (let k = 0; k < 16; k++) { let a = r() * 6.283, b = Math.asin(r() * 1.6 - 0.6); const st = [];
      for (let n = 0, N = 4 + Math.floor(r() * 4); n < N; n++) { st.push(dir(a, b).multiplyScalar(R)); const t = r() * 6.283, step = 0.05 + r() * 0.07; a += Math.cos(t) * step / Math.max(0.3, Math.cos(b)); b = Math.max(-1.2, Math.min(1.4, b + Math.sin(t) * step)); }
      st.forEach((v, n) => { P.push(v.x, v.y, v.z); S.push(n === 0 ? 7 : 3.5 + r() * 3); if (n) { const u = n > 2 && r() < 0.3 ? st[n - 2 - Math.floor(r() * (n - 2))] : st[n - 1]; L.push(u.x, u.y, u.z, v.x, v.y, v.z); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('sz', new THREE.Float32BufferAttribute(S, 1));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float sz; void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = sz * 1.6; }',
      fragmentShader: 'void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); float a = smoothstep(0.5, 0.0, r); a = a * a + smoothstep(0.12, 0.0, r); gl_FragColor = vec4(vec3(0.92,0.95,1.) * a, 1.); }' }));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x5c78b8, transparent: true, opacity: 0.32, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    const grp = new THREE.Group(); grp.add(lines, pts); grp.renderOrder = -1; pts.frustumCulled = lines.frustumCulled = false; return grp;
  }
  function makeBodies() { // dos lunas tenues que orbitan el planeta y una estrella roja lejana del lado opuesto al sol (Emiliano: «que levemente se vean dos satélites naturales… y del lado de la noche, por detrás del globo, una estrella, tipo roja»)
    const moon = (rgb, seed) => new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ fog: false, uniforms: { L: { value: SUN_TRUE }, c: { value: new THREE.Color(...rgb) }, sd: { value: seed } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 L, c; uniform float sd; varying vec3 vN; varying vec3 vP; ${GLSL_NOISE}
        void main(){ float cr = fbm4(vP.xy * 3. + vP.z * 2. + sd) * 0.6 + fbm4(vP.yz * 9. + sd) * 0.4; float d = max(dot(normalize(vN), normalize(L)), 0.);
          vec3 col = c * (0.75 + 0.5 * cr) * (0.035 + 0.75 * smoothstep(0., 0.6, d)); gl_FragColor = vec4(col, 1.); }` }));
    const m1 = moon([0.78, 0.76, 0.72], 1.3), m2 = moon([0.74, 0.62, 0.52], 7.7); m1.frustumCulled = m2.frustumCulled = false;
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
    const star = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { vis: { value: 0 } },
      vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 150.; }',
      fragmentShader: 'uniform float vis; void main(){ float r = length(gl_PointCoord - 0.5) * 2.; float core = smoothstep(0.1, 0.03, r), halo = exp(-r * 5.) * 0.9 + exp(-r * 14.) * 0.8; gl_FragColor = vec4((vec3(1., 0.32, 0.18) * halo + vec3(1., 0.75, 0.6) * core) * vis, 1.); }' }));
    star.frustumCulled = false; return { m1, m2, star };
  }
  function makeLights() { // luces de las ciudades en el lado de noche
    const T = window.__towns || [], P = [], S = []; for (const t of T) { P.push(t.x, t.y + 0.5, t.z); S.push(t.t === 'capital' ? 2.2 : 1.3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('sz', new THREE.Float32BufferAttribute(S, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uGlobe: GLOBE, uGlobe2: GLOBE2, uSun: SUNU, uSunK: SUNK, px: { value: 1 } },
      vertexShader: GLOBE_PARS + DAY_PARS + '\nattribute float sz; uniform float px; varying float vN; void main(){ vN = 1. - smoothstep(-0.12, 0.06, gDay(position)); vec4 mv = viewMatrix * vec4(gBend(position), 1.); gl_Position = projectionMatrix * mv; gl_PointSize = vN > 0.01 ? clamp(sz * px / -mv.z, 2., 90.) : 0.; }',
      fragmentShader: 'varying float vN; void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r); a = a * a * 0.55 + smoothstep(0.14, 0.0, r) * 0.5; gl_FragColor = vec4(vec3(1.,0.68,0.32) * a * vN, 1.); }' }));
    m.frustumCulled = false; return m;
  }

  // océano del planeta (fuera del mapa) y halo de atmósfera
  function makeOcean() {
    const mat = new THREE.ShaderMaterial({ fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { sunDir: { value: null }, skyC: { value: null }, uGlobe: { value: null }, uGlobe2: { value: null } }]),
      vertexShader: '#include <common>\n#include <fog_pars_vertex>\nvarying vec3 vN; varying vec3 vWp; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vWp = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `#include <common>
        #include <fog_pars_fragment>
        uniform vec3 sunDir, skyC; uniform vec4 uGlobe, uGlobe2; varying vec3 vN; varying vec3 vWp; ${GLSL_NOISE}
        ${DAY_PARS}
        vec3 gPlanW(vec3 N){ vec3 v = vec3(N.x, N.y * uGlobe2.z - N.z * uGlobe2.y, N.y * uGlobe2.y + N.z * uGlobe2.z); float b = asin(clamp(v.z, -1., 1.)), a = atan(v.x, v.y); return vec3(uGlobe.x + a / uGlobe.z, 0., b / (uGlobe2.x * uGlobe.z)); }
        void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vWp), L = normalize(sunDir); float fres = pow(1. - max(dot(N, V), 0.), 4.);
          vec3 col = mix(vec3(0.04,0.14,0.24), skyC, 0.12 + fres * 0.55);
          float lz = N.y * uGlobe2.y + N.z * uGlobe2.z; float lonA = atan(N.x, N.z * uGlobe2.y - N.y * uGlobe2.z), ice = smoothstep(0.86, 0.88, abs(lz) + 0.075 * (fbm4(vec2(lonA * 1.6, lz * 4.) + 7.3) - 0.5) + 0.04 * (fbm4(N.xy * 11. + N.z * 5.) - 0.5) + 0.022 * sin(lonA * 5. + 1.7) + 0.014 * sin(lonA * 11. + 0.4)); ice = max(ice, smoothstep(0.86, 0.87, abs(lz) + 0.05 * (fbm4(N.xy * 23. + N.z * 9.) - 0.5)) * step(0.55, fbm4(N.xz * 19. + 3.1)) * 0.9); col = mix(col, vec3(0.86,0.91,0.95), ice);   // costa polar irregular, con témpanos sueltos

          col += pow(max(dot(reflect(-L, N), V), 0.), 60.) * vec3(1.,0.95,0.82) * 0.5 * (1. - ice);
          gl_FragColor = vec4(col, 1.); float vDayG = gDay(gPlanW(N));
          ${DAY_FOG}
        }` });
    mat.uniforms.uGlobe = GLOBE; mat.uniforms.uGlobe2 = GLOBE2; mat.uniforms.uSun = SUNU; mat.uniforms.uSunK = SUNK; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 128), mat); m.frustumCulled = false; return m;
  }
  function makeAtmo() { // capa de atmósfera: aire celeste abajo, franja azul violácea de ozono arriba, rojiza en el borde entre el día y la noche
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sunDir: { value: null }, uGlobe: { value: null }, uGlobe2: { value: null }, uSun: { value: null }, uSunK: { value: null }, lim0: { value: 0.7 }, inner: { value: 0.35 } },
      vertexShader: 'varying vec3 vN; varying vec3 vWp; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vWp = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform vec3 sunDir; uniform vec4 uGlobe, uGlobe2; uniform float lim0, inner; varying vec3 vN; varying vec3 vWp; ${DAY_PARS}
        ${PLAN}
        void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vWp); float f = 1. - max(dot(N, V), 0.);
          float h = smoothstep(lim0 - 0.02, 1., f), lim = smoothstep(lim0 * 0.45, lim0, f);
          float dens = (f < lim0 ? lim * inner : 1.) * exp(-h * 2.6) * (1. - smoothstep(0.88, 1., h));
          vec3 col = mix(vec3(0.62,0.84,1.), vec3(0.22,0.44,1.), smoothstep(0.05, 0.45, h));
          col += vec3(0.32,0.16,0.75) * exp(-pow((h - 0.62) / 0.08, 2.)) * 0.9;   // capa de ozono
          float d = gDay(gPlanW(N)); col = mix(col, vec3(1.,0.5,0.28), exp(-d * d * 45.) * 0.55 * (1. - h));
          float lit = 0.07 + 0.93 * smoothstep(-0.22, 0.16, d);
          gl_FragColor = vec4(col * dens * lit * 1.25, 1.); }` });
    mat.uniforms.uGlobe = GLOBE; mat.uniforms.uGlobe2 = GLOBE2; mat.uniforms.uSun = SUNU; mat.uniforms.uSunK = SUNK; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), mat); m.frustumCulled = false; m.renderOrder = 2; return m;
  }


  // ---------- geometría de árboles y rocas ----------
  function merge(list) { // [geometría, color, centro de copa o null]
    let n = 0; const parts = list.map(([g, c, ctr]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, c, ctr]; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const [q, c, ctr] of parts) { q.computeVertexNormals(); const Pp = q.attributes.position, Nn = q.attributes.normal;
      for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i), z = Pp.getZ(i); pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z;
        let nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i);
        if (ctr) { const dx = x - ctr[0], dy = y - ctr[1], dz = z - ctr[2], l = Math.hypot(dx, dy, dz) || 1; nx = mix(nx, dx / l, 0.75); ny = mix(ny, dy / l, 0.75); nz = mix(nz, dz / l, 0.75); const l2 = Math.hypot(nx, ny, nz); nx /= l2; ny /= l2; nz /= l2; }
        nor[o * 3] = nx; nor[o * 3 + 1] = ny; nor[o * 3 + 2] = nz;
        const sh = ctr ? Math.min(1.1, 0.62 + 0.4 * Math.max(0, (y - ctr[1]) / 0.6 + 0.5)) : 1; col[o * 3] = c[0] * sh; col[o * 3 + 1] = c[1] * sh; col[o * 3 + 2] = c[2] * sh; o++; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  }
  const jitter = (g, amt, seed) => { const r = mulberry32(seed), Pp = g.attributes.position, m = new Map();
    for (let i = 0; i < Pp.count; i++) { const k = `${Pp.getX(i).toFixed(3)},${Pp.getY(i).toFixed(3)},${Pp.getZ(i).toFixed(3)}`; if (!m.has(k)) m.set(k, [(r() - .5) * amt, (r() - .5) * amt, (r() - .5) * amt]); const d = m.get(k); Pp.setXYZ(i, Pp.getX(i) + d[0], Pp.getY(i) + d[1], Pp.getZ(i) + d[2]); } return g; };
  const TRUNK = [0.30, 0.22, 0.15];
  function pineGeo(seed) { const parts = [[new THREE.CylinderGeometry(0.05, 0.08, 0.6, 5).translate(0, 0.3, 0), TRUNK, null]];
    [[0.48, 0.75, 0.55], [0.38, 0.7, 0.95], [0.26, 0.62, 1.3], [0.14, 0.45, 1.6]].forEach(([r, h, y], k) => parts.push([jitter(new THREE.ConeGeometry(r, h, 8, 1, true).translate(0, y, 0), 0.07, seed * 10 + k), [1, 1, 1], [0, y - 0.1, 0]]));
    return merge(parts); }
  function oakGeo(seed) { const r = mulberry32(seed), parts = [[new THREE.CylinderGeometry(0.06, 0.1, 0.75, 5).translate(0, 0.37, 0), TRUNK, null]];
    for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = k ? 0.22 + r() * 0.14 : 0, s = k ? 0.3 + r() * 0.12 : 0.46;
      parts.push([jitter(new THREE.IcosahedronGeometry(s * 1.08, 0).translate(Math.cos(a) * d, 0.95 + (k ? (r() - 0.3) * 0.35 : 0.05), Math.sin(a) * d), 0.06, seed * 10 + k), [1, 1, 1], [0, 1.0, 0]]); }
    return merge(parts); }
  function deadGeo() { const parts = [[new THREE.CylinderGeometry(0.03, 0.07, 1.1, 5).translate(0, 0.55, 0), [0.22, 0.2, 0.19], null]];
    for (const [a, y, l] of [[0.5, 0.7, 0.4], [2.6, 0.85, 0.35], [4.2, 0.6, 0.3]]) { const b = new THREE.CylinderGeometry(0.015, 0.03, l, 4).translate(0, l / 2, 0); b.rotateZ(0.9); b.rotateY(a); b.translate(0, y, 0); parts.push([b, [0.22, 0.2, 0.19], null]); }
    return merge(parts); }
  const bushGeo = seed => merge([[jitter(new THREE.IcosahedronGeometry(0.28, 1).scale(1, 0.7, 1).translate(0, 0.16, 0), 0.08, seed), [1, 1, 1], [0, 0.1, 0]]]);
  const rockGeo = seed => merge([[jitter(new THREE.DodecahedronGeometry(0.3, 0).scale(1, 0.6, 0.8), 0.12, seed), [1, 1, 1], null]]);

  function build() {
    NX = Math.floor(GW / S); NY = Math.floor(GH / S); WW = Math.round(300 * MS); SC = WW / NX; // unidades del mundo por muestra
    const ids = GEO.ids, N = NX * NY, idg = new Int32Array(N);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) idg[y * NX + x] = ids[Math.min(GH - 1, y * S + 1) * GW + Math.min(GW - 1, x * S + 1)];
    const dl = new Float32Array(N), dw = new Float32Array(N), INF = 1e6;
    for (let i = 0; i < N; i++) { dl[i] = idg[i] >= 0 ? INF : 0; dw[i] = idg[i] >= 0 ? 0 : INF; }
    const cham = d => { for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; let v = d[i]; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - NX] + 1); if (x) v = Math.min(v, d[i - NX - 1] + 1.41); if (x < NX - 1) v = Math.min(v, d[i - NX + 1] + 1.41); } d[i] = v; }
      for (let y = NY - 1; y >= 0; y--) for (let x = NX - 1; x >= 0; x--) { const i = y * NX + x; let v = d[i]; if (x < NX - 1) v = Math.min(v, d[i + 1] + 1); if (y < NY - 1) { v = Math.min(v, d[i + NX] + 1); if (x < NX - 1) v = Math.min(v, d[i + NX + 1] + 1.41); if (x) v = Math.min(v, d[i + NX - 1] + 1.41); } d[i] = v; } };
    cham(dl); cham(dw); for (let i = 0; i < N; i++) { dl[i] *= K; dw[i] *= K; } // en las unidades de la versión anterior
    const blur = (a, r) => { const o = new Float32Array(N), t = new Float32Array(N);
      for (let y = 0; y < NY; y++) { let s = 0, c = 0; for (let x = -r; x < NX; x++) { if (x + r < NX) { s += a[y * NX + x + r]; c++; } if (x - r - 1 >= 0) { s -= a[y * NX + x - r - 1]; c--; } if (x >= 0) t[y * NX + x] = s / c; } }
      for (let x = 0; x < NX; x++) { let s = 0, c = 0; for (let y = -r; y < NY; y++) { if (y + r < NY) { s += t[(y + r) * NX + x]; c++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * NX + x]; c--; } if (y >= 0) o[y * NX + x] = s / c; } } return o; };
    const R = r => Math.max(1, Math.round(r / K));
    let hb = new Float32Array(N);
    for (let i = 0; i < N; i++) hb[i] = idg[i] >= 0 ? BASEH[T3(idg[i])] || 1 : -3;
    hb = blur(blur(hb, R(6)), R(4));
    const wts = TK.map(k => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = idg[i] >= 0 && T3(idg[i]) === k ? 1 : 0; return blur(blur(a, R(3)), R(2)); });
    const [pln, frs, hil, mtn, cst, ash] = wts;
    const mtnW = blur(mtn, R(8)); // estribaciones: el macizo se ensancha más allá de la provincia
    const H = new Float32Array(N);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = y * NX + x, u = x * K, v = y * K, wx = u / 18, wy = v / 18;
      if (idg[i] >= 0) {
        const coast = Math.min(1, dl[i] / 9), inl = sm(Math.min(1, dl[i] / 14));
        let h = 0.25 + hb[i] * (0.35 + 0.65 * sm(coast));
        h += (fbm(wx, wy, 6) - 0.5) * 1.5;
        // cordilleras: crestas con dominio deformado para que no queden conos sueltos
        const qx = u / 30 + (fbm(u / 40, v / 40, 3) - 0.5) * 1.6, qy = v / 30 + (fbm(u / 40 + 5.2, v / 40 + 1.3, 3) - 0.5) * 1.6;
        const rm = ridgeMF(qx, qy, 5);
        h += mtn[i] * Math.pow(rm, 1.5) * 0.8 * inl + mtnW[i] * rm * 0.4 * inl;
        h += hil[i] * (fbm(u / 10, v / 10, 4) - 0.3) * 1.8 + hil[i] * ridgeMF(u / 16, v / 16, 3) * 0.7;
        h += ash[i] * ridgeMF(u / 14, v / 14, 4) * 1.2;
        H[i] = Math.max(0.12, h * sm(Math.min(1, dl[i] / 3 + 0.25)));
      } else {
        const d = dw[i];
        H[i] = -0.4 - Math.min(1, d / 40) ** 1.2 * 6 + (fbm(wx * 2, wy * 2, 3) - 0.5) * 0.8;
      }
    }
    // erosión: solo en tierras altas, deja valles, quebradas y abanicos
    { const mask = new Float32Array(N); for (let i = 0; i < N; i++) mask[i] = idg[i] >= 0 ? Math.min(1, mtnW[i] * 1.6 + hil[i] * 0.7 + ash[i] * 0.6 + 0.08) : 0;
      erode(H, mask, Math.round(N * 0.2), mulberry32(WSEED + 11));
      for (let i = 0; i < N; i++) if (idg[i] >= 0) H[i] = Math.max(0.12, H[i]); }
    { const H2 = blur(H, 2); for (let i = 0; i < N; i++) { const k = idg[i] >= 0 ? 0.6 : 0.6; H[i] = mix(H[i], H2[i], k); } }
    // ríos: los mismos cauces que el mapa 2D, tallados en el relieve
    RIV = rivers3D(); const rmask = RMASK = new Float32Array(N), RBANK = new Float32Array(N); OCC = new Uint8Array(N); FREEC.clear();
    for (const pts of RIV) pts.forEach(([x, y], k) => { const t = k / pts.length, w = 0.9 + 1.6 * t, r = Math.ceil(w + 2);
      for (let yy = Math.floor(y) - r; yy <= Math.ceil(y) + r; yy++) for (let xx = Math.floor(x) - r; xx <= Math.ceil(x) + r; xx++) { if (xx < 1 || yy < 1 || xx >= NX - 1 || yy >= NY - 1) continue; const i = yy * NX + xx; if (idg[i] < 0) continue;
        const d = Math.hypot(xx - x, yy - y); if (d < w + 2) RBANK[i] = Math.max(RBANK[i], Math.min(1, 1 - (d - w - 0.2) / 1.8)); if (d > w + 1) continue; const f = d < w ? 1 : 1 - (d - w); rmask[i] = Math.max(rmask[i], f); } });
    // dentro de las ciudades el río va bajo tierra (canal): ahí no se talla el cauce, las casas y la muralla siguen sin huecos
    CITYD = state.provs.filter(p => !p.sea && (p.capital || p.city)).map(p => [p.x * RS / S, p.y * RS / S, (p.capital ? 4.4 : 2.9) * 1.15 / SC * 0.85]);
    const inCityD = (x, y) => CITYD.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; if (rmask[i] > 0 && idg[i] >= 0 && H[i] * HS > 0.1 && inCityD(x, y)) { rmask[i] = 0; RBANK[i] = 0; } }
    { const lo = blur(H, 2); for (let i = 0; i < N; i++) if (rmask[i] > 0) H[i] = Math.max(0.14, mix(H[i], Math.min(H[i], lo[i]) - 0.2, rmask[i])); }
    // explanadas: el terreno de cada ciudad (y de cada edificio de provincia) se nivela suavemente para que nada quede enterrado ni flotando
    for (const p of state.provs) { if (p.sea) continue;
      const cx = p.x * RS / S, cy = p.y * RS / S, rw = p.capital ? 4.4 : p.city ? 2.9 : 1.1, r = rw * 1.15 / SC, r2 = r * 1.6, k0 = p.capital || p.city ? 0.85 : 0.75;
      let sw = 0, sh = 0; for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(NY - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(NX - 1, Math.ceil(cx + r)); x++) { const i = y * NX + x; if (idg[i] < 0 || Math.hypot(x - cx, y - cy) > r) continue; const w = 1 + (rmask[i] > 0 ? -0.9 : 0); sw += w; sh += H[i] * w; }
      if (!sw) continue; const tg = Math.max(0.16, sh / sw);
      for (let y = Math.max(0, Math.floor(cy - r2)); y <= Math.min(NY - 1, Math.ceil(cy + r2)); y++) for (let x = Math.max(0, Math.floor(cx - r2)); x <= Math.min(NX - 1, Math.ceil(cx + r2)); x++) { const i = y * NX + x; if (idg[i] < 0) continue;
        const d = Math.hypot(x - cx, y - cy); if (d > r2) continue; const t = d < r * 0.75 ? 1 : 1 - (d - r * 0.75) / (r2 - r * 0.75), w = t * t * (3 - 2 * t) * k0 * (1 - rmask[i]);
        H[i] = mix(H[i], tg, w); } }
    // oclusión ambiental horneada: cuánto cielo ve cada punto (8 direcciones)
    const AO = new Float32Array(N), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x, h0 = Math.max(0, H[i]) * HS; let occ = 0;
      for (const [dx, dy] of DIRS) { let mx = 0; for (let s = 1; s <= 14; s += (s < 4 ? 1 : 2)) { const xx = Math.round(x + dx * s), yy = Math.round(y + dy * s); if (xx < 0 || yy < 0 || xx >= NX || yy >= NY) break;
        const t = (Math.max(0, H[yy * NX + xx]) * HS - h0) / (s * SC); if (t > mx) mx = t; } occ += mx / Math.sqrt(1 + mx * mx); }
      AO[i] = 1 - Math.min(0.85, occ / 8 * 1.6); }
    // malla
    const geo = new THREE.PlaneGeometry(NX * SC, NY * SC, NX - 1, NY - 1); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < N; i++) pos.setY(i, H[i] * HS);
    geo.computeVertexNormals(); const nor = geo.attributes.normal;
    const aW = new Float32Array(N * 4), aX = new Float32Array(N * 4), aP = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const land = idg[i] >= 0;
      aW[i * 4] = land ? frs[i] : 0; aW[i * 4 + 1] = land ? mtnW[i] : 0; aW[i * 4 + 2] = land ? ash[i] : 0;
      aW[i * 4 + 3] = land ? Math.min(1, Math.max(0, 1 - dl[i] / 1.7) * (1 - mtn[i]) + cst[i] * 0.15) : 0;
      aX[i * 4] = AO[i]; aX[i * 4 + 1] = land ? hil[i] : 0; aX[i * 4 + 3] = land ? RBANK[i] : 0; }
    geo.setAttribute('aW', new THREE.BufferAttribute(aW, 4)); geo.setAttribute('aX', new THREE.BufferAttribute(aX, 4)); geo.setAttribute('aP', new THREE.BufferAttribute(aP, 4));
    geo.userData = { idg, H };
    terrMat = makeTerrainMat();
    terrain = new THREE.Mesh(geo, terrMat); terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);
    // agua: color según profundidad, espuma en la orilla
    const dep = new Uint8Array(N); for (let i = 0; i < N; i++) dep[i] = idg[i] >= 0 ? 0 : Math.max(1, Math.min(255, Math.round(-H[i] * HS / 9 * 255)));
    const dtex = new THREE.DataTexture(dep, NX, NY, THREE.RedFormat, THREE.UnsignedByteType); dtex.magFilter = dtex.minFilter = THREE.LinearFilter; dtex.unpackAlignment = 1; dtex.needsUpdate = true;
    waterMat = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, sunDir: { value: new THREE.Vector3(0.5, 0.8, 0.3) }, dep: { value: null }, ext: { value: new THREE.Vector2(NX * SC, NY * SC) }, skyC: { value: new THREE.Color(0.62, 0.74, 0.8) }, uPar: { value: null }, uParch: { value: 0 } }]),
      vertexShader: '#include <common>\n#include <fog_pars_vertex>\n' + GLOBE_PARS + '\nvarying vec3 vW; varying vec3 vGN; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vGN = gRotN(w.xyz, vec3(0.,1.,0.)); vec4 mvPosition = viewMatrix*vec4(gBend(w.xyz),1.); gl_Position = projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `#include <common>
        #include <fog_pars_fragment>
        uniform float t; uniform vec3 sunDir; uniform sampler2D dep; uniform vec2 ext; uniform vec3 skyC; uniform sampler2D uPar; uniform float uParch; uniform vec4 uGlobe; varying vec3 vW; varying vec3 vGN; ${GLSL_NOISE}
        ${DAY_PARS}
        float wv(vec2 p){ return vnz(p+vec2(t*0.25,t*0.1)) + 0.5*vnz(p*2.3-vec2(t*0.2,-t*0.3)) + 0.25*vnz(p*5.1+vec2(t*0.5,t*0.4)); }
        void main(){ vec2 uv = vW.xz/ext + 0.5; float d = (uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) ? 1. : texture2D(dep, uv).r; float dm = d*9.;
          vec2 p = vW.xz*0.45; float a = wv(p), b = wv(p+vec2(0.15,0.)), c = wv(p+vec2(0.,0.15));
          vec3 N = normalize(vec3((a-b)*0.55, 1., (a-c)*0.55)); vec3 V = normalize(cameraPosition - vW);
          float fres = pow(1.-max(dot(N,V),0.), 4.); vec3 R = reflect(-normalize(sunDir), N); float spec = pow(max(dot(R,V),0.), 120.);
          vec3 shallow = vec3(0.30,0.56,0.52), mid = vec3(0.10,0.33,0.40), deep = vec3(0.04,0.14,0.24);
          vec3 col = mix(shallow, mid, smoothstep(0.,1.6,dm)); col = mix(col, deep, smoothstep(1.2,6.,dm));
          col = mix(col, skyC, 0.12+fres*0.55) + spec*vec3(1.,0.95,0.82)*1.1;
          float foam = smoothstep(0.6, 0.05, dm) * smoothstep(0.45, 0.8, vnz(vW.xz*2.2 + vec2(t*0.6,0.)) + 0.35*sin(dm*18. - t*2.)) * step(0.001, d);
          col = mix(col, vec3(0.93,0.95,0.94), foam*0.7);
          float alpha = mix(0.35, 0.93, smoothstep(0., 2.5, dm)) + fres*0.1 + foam*0.3;
          { float an = uv.x * 6.2832, ey = min(uv.y, 1. - uv.y), sd = step(0.5, uv.y) * 13.7; vec2 cs = vec2(cos(an), sin(an));   // hielo polar irregular en el borde norte/sur del mapa (empalma con el casquete del globo)
            float lim = 0.035 + 0.03 * fbm4(cs * 2.2 + sd) + 0.012 * sin(an * 7. + sd) + 0.008 * fbm4(cs * 9. + vW.xz * 0.02);
            float ice = smoothstep(lim + 0.004, lim - 0.002, ey); ice = max(ice, smoothstep(lim + 0.035, lim + 0.03, ey) * step(0.6, fbm4(vW.xz * 0.35 + sd)) * 0.92);
            col = mix(col, vec3(0.86,0.91,0.95), ice); alpha = mix(alpha, 1., ice); }
          if (uParch > 0.001) { vec2 uq = clamp(uv, 0., 1.); vec3 pc = texture2D(uPar, uq).rgb; if (uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) pc = vec3(0.42,0.31,0.21); col = mix(col, pc, uParch); alpha = mix(alpha, 1., uParch); }
          gl_FragColor = vec4(col, clamp(alpha,0.,1.)); float vDayG = gDay(vW);
          ${DAY_FOG}
        }` });
    waterMat.uniforms.dep.value = dtex; waterMat.uniforms.uSun = SUNU; waterMat.uniforms.uSunK = SUNK; waterMat.uniforms.uGlobe = GLOBE; waterMat.uniforms.uGlobe2 = GLOBE2;
    water = new THREE.Mesh(new THREE.PlaneGeometry(NX * SC * 1.02, NY * SC * 1.02, 200, Math.round(200 * NY / NX)).rotateX(-Math.PI / 2), waterMat); water.frustumCulled = false; water.position.y = 0.05; scene.add(water);
    // vegetación y rocas (instanciados, con color variado por ejemplar)
    const rng = mulberry32(7), L = { pine: [], oak: [], dead: [], bush: [], rock: [] };
    const clr = new Float32Array(N); // claros alrededor de ciudades y pueblos (sin árboles encima de las casas)
    for (const p of state.provs) if (!p.sea && (p.city || p.capital)) { const cx = p.x * RS / S, cy = p.y * RS / S, R = (p.capital ? (p.owner === 'aldric' ? 8.5 : 4.6) : 3.3) * 1.15 / SC;
      for (let y = Math.max(0, cy - R - 2 | 0); y < Math.min(NY, cy + R + 2); y++) for (let x = Math.max(0, cx - R - 2 | 0); x < Math.min(NX, cx + R + 2); x++) { const d = Math.hypot(x - cx, y - cy), f = 1 - ss(d, R * 0.75, R * 1.15); if (f > clr[y * NX + x]) clr[y * NX + x] = f; } }
    for (let y = 2; y < NY - 2; y++) for (let x = 2; x < NX - 2; x++) { const i = y * NX + x; if (idg[i] < 0 || dl[i] < 1.2 || rmask[i] > 0.05 || clr[i] > 0.5 + rng() * 0.5) continue;
      const slope = 1 - nor.getY(i), h = H[i] * HS, clump = fbm(x * K / 5, y * K / 5, 3), px = x + rng() - 0.5, py = y + rng() - 0.5;
      if (ash[i] > 0.5) { if (rng() < 0.05 && slope < 0.4) L.dead.push([px, py, 0.6 + rng() * 0.6]); continue; }
      if (slope > 0.5 || h > 3.8) { if (rng() < 0.02 && h < 4.6) L.rock.push([px, py, 0.6 + rng() * 1.2]); continue; }
      const alt = ss(h, 1.4, 3);       // con la altura dominan los pinos y el bosque ralea
      let dens = frs[i] * 1.5 * ss(clump, 0.28, 0.5) + pln[i] * 0.03 * ss(clump, 0.55, 0.7) + hil[i] * 0.12 * ss(clump, 0.45, 0.65) + mtnW[i] * 0.2 * (1 - alt) * ss(clump, 0.4, 0.6);
      dens *= (1 - ss(slope, 0.32, 0.5) * 0.8) * (1 - ss(h, 2.7, 3.8));
      for (let k = 0; k < 2; k++) if (rng() < dens * 0.8) (rng() < 0.35 + alt * 0.6 + mtnW[i] * 0.2 - frs[i] * 0.1 ? L.pine : L.oak).push([x + rng() - 0.5, y + rng() - 0.5, 0.55 + rng() * 0.55]);
      if (rng() < (pln[i] + hil[i]) * 0.012 + frs[i] * 0.03) L.bush.push([px, py, 0.6 + rng() * 0.8]);
      if (rng() < (hil[i] * 0.02 + mtnW[i] * 0.015) * ss(slope, 0.15, 0.4)) L.rock.push([px, py, 0.4 + rng() * 0.8]);
    }
    const vmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    const hAt = (fx, fy) => { const x = Math.max(0, Math.min(NX - 2, fx)), y = Math.max(0, Math.min(NY - 2, fy)), xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, i = yi * NX + xi;
      return HS * (H[i] * (1 - u) * (1 - v) + H[i + 1] * u * (1 - v) + H[i + NX] * (1 - u) * v + H[i + NX + 1] * u * v); };
    GRND = (wx, wz) => hAt(wx / SC + NX / 2, wz / SC + NY / 2);
    // vegetación por trozos de mapa: cada trozo se oculta si queda fuera de cámara o lejos (mucho menos trabajo para la placa)
    const CHK = 24;
    // versión lejana de cada árbol: copa de pocas caras con el mismo material (unas 100 caras en vez de ~1500)
    const lodOf = g => { if (g.lo !== undefined) return g.lo; g.lo = null; const geo = g.geo; if (!geo || !g.mats) return null;
      const fi = g.mats.findIndex(m => /^(Hoja|Pino|Seco)/.test(m.name)), ti = g.mats.findIndex(m => /^Corteza/.test(m.name)); if (fi < 0) return null;
      geo.computeBoundingBox(); const bb = geo.boundingBox, h = bb.max.y - bb.min.y, w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, pine = /^Pino/.test(g.mats[fi].name);
      const f = (pine ? new THREE.ConeGeometry(w * 0.45, h * 0.86, 7, 1).translate(cx, bb.min.y + h * 0.57, cz) : new THREE.IcosahedronGeometry(1, 1).scale(w * 0.47, h * 0.34, w * 0.47).translate(cx, bb.min.y + h * 0.64, cz)).toNonIndexed();
      const parts = [f];
      if (ti >= 0) parts.push(new THREE.CylinderGeometry(w * 0.04, w * 0.06, h * 0.42, 5, 1, true).translate(cx, bb.min.y + h * 0.21, cz).toNonIndexed());
      parts.forEach(q => { q.clearGroups(); if (!q.attributes.color) q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(0.85), 3)); for (const k of Object.keys(q.attributes)) if (!(k in geo.attributes)) q.deleteAttribute(k); for (const k of Object.keys(geo.attributes)) if (!(k in q.attributes)) q.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * geo.attributes[k].itemSize), geo.attributes[k].itemSize)); });
      const m = BGU.mergeBufferGeometries(parts, false); if (!m) return null; let o = 0; parts.forEach((q, k) => { m.addGroup(o, q.attributes.position.count, k ? ti : fi); o += q.attributes.position.count; }); return g.lo = m; };
    const inst = (geos, arr, sc, tint) => { if (!arr.length) return; const per = Math.ceil(arr.length / geos.length);
      geos.forEach((g, gi) => { const all = arr.slice(gi * per, (gi + 1) * per); if (!all.length) return; const byC = new Map();
        for (const t of all) { const key = Math.floor(t[0] / CHK) + ',' + Math.floor(t[1] / CHK); if (!byC.has(key)) byC.set(key, []); byC.get(key).push(t); }
        for (const sub of byC.values()) { const im = new THREE.InstancedMesh(g.geo || g, g.mats || vmat, sub.length); let mx = 0, my = 0, top = 0;
          sub.forEach((t, k) => { e.set((rng() - 0.5) * 0.12, rng() * 6.28, (rng() - 0.5) * 0.12); q.setFromEuler(e); const s = t[2] * sc, hy = hAt(t[0], t[1]);
            m4.compose(new THREE.Vector3((t[0] - NX / 2) * SC, hy - 0.04, (t[1] - NY / 2) * SC), q, new THREE.Vector3(s, s * (0.85 + rng() * 0.35), s)); im.setMatrixAt(k, m4);
            tint(col, rng(), t); im.setColorAt(k, col); mx += t[0]; my += t[1]; top = Math.max(top, hy); });
          mx /= sub.length; my /= sub.length; im.frustumCulled = false;
          im.userData.ch = new THREE.Sphere(new THREE.Vector3((mx - NX / 2) * SC, top * 0.5, (my - NY / 2) * SC), CHK * SC * 0.75 + 2);
          im.castShadow = true; im.receiveShadow = true; scene.add(im); groups.push(im); veg.push(im);
          const lg = lodOf(g); if (lg) { const lo = new THREE.InstancedMesh(lg, g.mats, sub.length); lo.instanceMatrix = im.instanceMatrix; lo.instanceColor = im.instanceColor; lo.frustumCulled = false; lo.userData.ch = im.userData.ch; lo.castShadow = true; lo.receiveShadow = true; lo.visible = false; im.userData.lo = lo; scene.add(lo); groups.push(lo); } } }); };
    const TS = 0.5;
    const A = n => ASSET[n];
    if (A('pino_a')) {
      inst([A('pino_a'), A('pino_b'), A('pino_c'), A('pino_d') || A('pino_a')], L.pine, TS, (c, r) => c.setRGB(0.82 + r * 0.25, 0.88 + r * 0.2, 0.82 + r * 0.2));
      inst([A('roble_a'), A('roble_b'), A('roble_c'), A('roble_d') || A('roble_a'), A('alamo_a') || A('roble_b'), A('roble_a'), A('alamo_b') || A('roble_c')], L.oak, TS * 1.05, (c, r, t) => { const au = vn(t[0] * K / 12, t[1] * K / 12); c.setRGB(0.85 + r * 0.2 + au * 0.15, 0.9 + r * 0.15, 0.78 + r * 0.15); });
      inst([A('seco_a')], L.dead, TS * 1.1, (c, r) => c.setRGB(0.8 + r * 0.2, 0.8 + r * 0.2, 0.8 + r * 0.2));
      inst([A('arbusto_a'), A('arbusto_b')], L.bush, TS * 1.1, (c, r) => c.setRGB(0.85 + r * 0.25, 0.9 + r * 0.15, 0.8));
      inst([A('roca_a'), A('roca_b'), A('roca_c')], L.rock, TS * 1.5, (c, r) => c.setRGB(0.8 + r * 0.25, 0.78 + r * 0.22, 0.75 + r * 0.2));
    } else {
    inst([pineGeo(1), pineGeo(2), pineGeo(3)], L.pine, TS, (c, r) => c.setRGB(0.09 + r * 0.04, 0.19 + r * 0.05, 0.11 + r * 0.03));
    inst([oakGeo(4), oakGeo(5), oakGeo(6)], L.oak, TS, (c, r, t) => { const au = vn(t[0] * K / 12, t[1] * K / 12); c.setRGB(0.12 + r * 0.06 + au * 0.08, 0.23 + r * 0.06 + au * 0.02, 0.09 + r * 0.03); });
    inst([deadGeo()], L.dead, TS, (c, r) => c.setRGB(0.9 + r * 0.2, 0.9 + r * 0.2, 0.9 + r * 0.2));
    inst([bushGeo(8), bushGeo(9)], L.bush, TS, (c, r) => c.setRGB(0.24 + r * 0.08, 0.30 + r * 0.06, 0.15));
    inst([rockGeo(10), rockGeo(11), rockGeo(12)], L.rock, TS * 1.2, (c, r) => c.setRGB(0.36 + r * 0.1, 0.34 + r * 0.09, 0.32 + r * 0.07));
    }
    // cintas de agua de los ríos
    // río: cinta apoyada sobre el cauce (cada vértice a la altura de su propio suelo: no queda tapada por las orillas),
    // ancho limitado por la curva (sin pliegues en los meandros), llega hasta el mar, con corriente y espuma en las orillas
    // (Emiliano 2026-12-23: «hay que prestar atención acá… a los ríos metámosle más textura»)
    const rtex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d'), r = mulberry32(91);
      c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, 128, 256);
      for (let n = 0; n < 420; n++) { const x = r() * 128, y = r() * 256, L = 10 + r() * 34, lt = r() < 0.5; c.strokeStyle = lt ? `rgba(255,255,255,${0.06 + r() * 0.14})` : `rgba(0,0,0,${0.08 + r() * 0.14})`; c.lineWidth = 0.8 + r() * 1.6;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + (r() - 0.5) * 8, y + L * 0.33, x + (r() - 0.5) * 8, y + L * 0.66, x + (r() - 0.5) * 6, y + L); c.stroke();
        for (const dx of [-128, 128]) { c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx, y + L); c.stroke(); } }
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
    // agua pintada por Gemini (Emiliano 2026-12-23: «que se note que es agua en serio»): textura sin costuras que corre a lo largo del cauce
    const RAGUA = window.TEXB && TEXB.agua_rio ? (() => { const t = new THREE.TextureLoader().load(TEXB.agua_rio); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.42, 0.42); t.anisotropy = 8; return t; })() : null;
    const hMx = (sx, sy) => Math.max(hAt(sx, sy), hAt(Math.floor(sx), Math.floor(sy)), hAt(Math.ceil(sx), Math.floor(sy)), hAt(Math.floor(sx), Math.ceil(sy)), hAt(Math.ceil(sx), Math.ceil(sy)));   // el punto más alto de la celda: la cinta nunca queda bajo el terreno
    const rmat = new THREE.MeshStandardMaterial({ map: RAGUA || rtex, vertexColors: true, color: 0xffffff, emissive: RAGUA ? 0x000000 : 0x0b2a36, roughness: RAGUA ? 0.55 : 0.3, transparent: !!RAGUA, depthWrite: !RAGUA, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    if (RAGUA) rmat.onBeforeCompile = sh => {   // color del vértice: r = espuma de orilla, g = hondura (el centro más oscuro)
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `float lum = dot(diffuseColor.rgb, vec3(0.333));
        diffuseColor.rgb = mix(vec3(0.05, 0.17, 0.21), vec3(0.19, 0.36, 0.38), smoothstep(0.25, 0.85, lum)) * mix(1.0, 0.7, vColor.g);   // mismos tonos que el mar (Emiliano 2026-12-24: «se ve raro los ríos»)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.29, 0.24), clamp(vColor.r * (0.3 + lum), 0.0, 1.0));   // orilla: agua baja turbia, no espuma blanca
        diffuseColor.a *= vColor.b;`); };
    rmat.userData.flow = true; window.__rtex = RAGUA || rtex;
    const RIVD = [], BURP = []; let bedMoved = false;   // cauces guardados para los canales bajo las ciudades
    for (const pts1 of RIV) { let pts0 = pts1.slice(); while (pts0.length > 3 && hAt(...pts0[pts0.length - 2]) < 0.07) pts0.pop();   // hasta entrar al mar: la boca queda bajo el agua del mar
      let pts = pts0; for (let it = 0; it < 3; it++) { const q2 = [pts[0]]; for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]]; q2.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q2.push(pts[pts.length - 1]); pts = q2; }
      const NP = pts.length, T = pts.map((_, k) => { const a = pts[Math.max(0, k - 2)], b = pts[Math.min(NP - 1, k + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l]; });
      const Wd = pts.map((_, k) => { let w = (0.9 + 1.6 * k / NP) * 0.7; for (const dk of [3, 6]) { const a = Math.max(0, k - dk), b = Math.min(NP - 1, k + dk); const ang = Math.acos(Math.max(-1, Math.min(1, T[a][0] * T[b][0] + T[a][1] * T[b][1]))); let len = 0; for (let q = a; q < b; q++) len += Math.hypot(pts[q + 1][0] - pts[q][0], pts[q + 1][1] - pts[q][1]); if (ang > 0.01) w = Math.min(w, len / ang * 0.8); } return Math.max(0.25, w); });
      for (let it = 0; it < 4; it++) for (let k = 1; k < NP - 1; k++) Wd[k] = Math.min(Wd[k], (Wd[k - 1] + Wd[k] + Wd[k + 1]) / 3 + 0.02);
      for (let k = 0; k < NP; k++) Wd[k] *= 0.86 + 0.28 * vn(pts[k][0] * 0.35 + 7.3, pts[k][1] * 0.35);   // el cauce se ensancha y se angosta
      const HR = pts.map(([x, y], k) => { const [tx, ty] = T[k], w = Wd[k]; return Math.max(0.07, hMx(x, y), hMx(x - ty * w * 0.3, y + tx * w * 0.3), hMx(x + ty * w * 0.3, y - tx * w * 0.3)) + 0.03; });
      { const inC = pts.map(([x, y]) => CITYD.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r) && hAt(x, y) > 0.1);
        for (let k = 0; k < NP; k++) if (inC[k]) { let a = k, b = k; while (a >= 0 && inC[a]) a--; while (b < NP && inC[b]) b++; HR[k] = a >= 0 && b < NP ? Math.min(HR[a], HR[b]) : a >= 0 ? HR[a] : b < NP ? HR[b] : HR[k]; } }
      // pendiente pareja: el agua baja en una rampa suave (antes, a la altura máxima de cada celda, quedaba escalonada en las laderas);
      // donde el suelo queda por encima de esa rampa se rebaja el lecho, no se sube el agua (Emiliano 2026-12-24: «arreglá el detalle»)
      let HC = HR.slice(); for (let pass = 0; pass < 3; pass++) HC = HC.map((h, k) => { let a = 0, n = 0; for (let q = Math.max(0, k - 5); q <= Math.min(NP - 1, k + 5); q++) { a += HC[q]; n++; } return a / n; });
      for (let k = 0; k < NP; k++) HC[k] = Math.max(0.1, HC[k]);
      // la boca se abre y entra en el mar desvaneciéndose (antes terminaba en un corte recto sobre la playa)
      const NR = NP; if (pts1.length > pts0.length || hAt(...pts[NP - 1]) < 0.1) { const [tx, ty] = T[NP - 1], [lx, ly] = pts[NP - 1]; for (let q = 1; q <= 3; q++) { const d = q * 0.4; pts.push([lx + tx * d, ly + ty * d]); T.push([tx, ty]); Wd.push(Wd[NP - 1] * (1 + q * 0.08)); HR.push(HR[NP - 1]); HC.push(HC[NP - 1]); } }
      const NA = pts.length, mouth = NA > NR;
      const pos = [], idx = [], col = [], uvs = [], AC = [-1, -0.8, 0, 0.8, 1]; let along = 0; const prevS = AC.map(() => null);
      pts.forEach(([x, y], k) => { const [tx, ty] = T[k], w = Wd[k] * Math.min(1, 0.35 + k / 6); if (k) along += Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]) * SC;
        const hc = HC[k];   // agua plana de orilla a orilla: la barranca la recorta con una línea limpia
        const fade = Math.min(1, k / 4) * (mouth && k >= NR - 3 ? Math.max(0, 1 - (k - NR + 3) / (NA - NR + 2)) : 1);   // nace de a poco y se pierde en el mar
        AC.forEach((sg, c) => { let px = x - ty * w * sg, py = y + tx * w * sg; const pv = prevS[c];
          if (pv && (px - pv[0]) * tx + (py - pv[1]) * ty < 0.02) { px = pv[0] + tx * 0.02; py = pv[1] + ty * 0.02; }   // en la curva cerrada el lado de adentro no retrocede: sin pliegues ni muescas
          prevS[c] = [px, py];
          pos.push((px - NX / 2) * SC, hc, (py - NY / 2) * SC); uvs.push((sg + 1) * 0.5 * Math.max(0.5, w * SC * 0.9), along * 0.55);
          const e = Math.abs(sg), deep = 1 - e; if (RAGUA) col.push(e ** 4 * 0.8, deep * Math.min(1, w * SC * 0.6), (e > 0.9 ? 0 : 1) * fade); else col.push(0.09 + 0.45 * e ** 6, 0.28 + 0.4 * e ** 6, 0.38 + 0.34 * e ** 6); });
        if (k) { const o = (k - 1) * 5; for (let c = 0; c < 4; c++) idx.push(o + c, o + c + 1, o + 5 + c, o + c + 1, o + 6 + c, o + 5 + c); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
      for (let k = 0; k < NP; k++) { const [x, y] = pts[k], r = Wd[k] * 1.15 + 0.6, top = (HC[k] - 0.035) / HS;   // lecho rebajado bajo la rampa
        for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) { if (xx < 0 || yy < 0 || xx >= NX || yy >= NY) continue; const i = yy * NX + xx; if (H[i] <= top) continue;
          const d = Math.hypot(xx - x, yy - y), t = d < Wd[k] * 1.15 ? 1 : 1 - (d - Wd[k] * 1.15) / 0.6; if (t <= 0) continue; H[i] = mix(H[i], top, t * t * (3 - 2 * t)); bedMoved = true; } }
      const m = new THREE.Mesh(g, rmat); m.userData.noCt = 1; m.receiveShadow = true; scene.add(m); groups.push(m); RIVD.push({ pts, T, W: pts.map((_, k) => Wd[k] * Math.min(1, 0.35 + k / 6)), HC, m }); }
    if (bedMoved) { const ps = terrain.geometry.attributes.position; for (let k = 0; k < NX * NY; k++) ps.setY(k, H[k] * HS); ps.needsUpdate = true; terrain.geometry.computeVertexNormals(); }
    // ciudades y capitales
    // texturas de muros: sillar en torres y torre del homenaje, piedra gris en la muralla, lajas y ladrillo en las casas
    const TB = window.TEXB || {}, texB = (k, rx, ry) => { if (!TB[k]) return null; const t = new THREE.TextureLoader().load(TB[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
    const KIT = !!ASSET.casa_a, nrmOf = (k, rx, ry) => { const n = texN(k); if (!n) return null; const q = n.clone(); q.needsUpdate = true; q.repeat.set(rx, ry); return q; };
    const wallM = (k, rx, ry, c) => { const t = texB(k, rx, ry), m = new THREE.MeshStandardMaterial({ color: t ? 0xffffff : c, map: t, roughness: 0.92, vertexColors: KIT, normalMap: KIT ? nrmOf(k, rx, ry) : null }); stoneFx(m, false); return m; };
    const keepM = wallM('sillar', 2, 4, 0xbdb3a0), towerM = wallM('sillar', 1.6, 2, 0xbdb3a0), murM = wallM('muro_gris', 14, 1.2, 0xbdb3a0), houseM = wallM('piedra_lajas', 0.7, 0.7, 0xbdb3a0), brickM = wallM('ladrillo', 0.6, 0.6, 0x9a5a40);
    // tejas: una textura por reino, teñida con su color
    const ROOFT = { aldric: 0.3, varn: 0.15, thalyr: 0.2, eldwen: 0.25, khardun: 0.15, durnhal: 0.2, myrr: 0.2, saltmar: 0.2, umbral: 0.5, neutral: 0 }, roofC = {};
    const roofFor = (f, cone) => { const key = f + (cone ? 'c' : ''); if (roofC[key]) return roofC[key]; const tf = TB['teja_' + f] ? f : f === 'umbral' ? 'eldwen' : 'neutral';
      const t = texB('teja_' + tf, cone ? 2 : 1, cone ? 1 : 1); if (t) t.rotation = 0; const fc = F[f] && f !== 'neutral' ? new THREE.Color(...F[f].rgb.map(v => v / 255)) : new THREE.Color(1, 1, 1); const mx = Math.max(fc.r, fc.g, fc.b, 0.01);
      const tint = f === 'umbral' ? new THREE.Color(0.32, 0.27, 0.3) : new THREE.Color(1, 1, 1).lerp(new THREE.Color(fc.r / mx, fc.g / mx, fc.b / mx), ROOFT[f] || 0.3);
      return roofC[key] = t ? new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.8, flatShading: true, vertexColors: KIT, normalMap: KIT ? nrmOf('teja_' + tf, cone ? 2 : 1, 1) : null }) : roof; };
    // muros de casas: todas las texturas recicladas con varios tonos (claro, cálido, frío)
    const WALLS = [['revoque', 0.7], ['revoque', 0.7], ['piedra_lajas', 0.7], ['ladrillo', 0.6], ['muro_gris', 0.6], ['sillar_oscuro', 0.5], ['mamposteria', 0.6], ['pizarra', 0.6], ['canto_rodado', 0.6], ['sillar', 0.6]];
    const TONES = [[1, 1, 1], [1.08, 1.0, 0.86], [0.86, 0.88, 0.94], [0.78, 0.74, 0.7]], wallC = {};
    const woodM = (() => { const t = texB('teja_eldwen', 0.8, 0.5); return t ? new THREE.MeshStandardMaterial({ map: t, color: new THREE.Color(0.72, 0.52, 0.34), roughness: 0.9, vertexColors: KIT }) : null; })();
    const wallPick = rr => { const q = rr(); if (woodM && q < 0.18) return woodM; const W = WALLS[Math.floor(rr() * WALLS.length)], T = Math.floor(rr() * TONES.length), key = W[0] + T;
      if (!wallC[key]) { const t = texB(W[0], W[1], W[1]); wallC[key] = t ? new THREE.MeshStandardMaterial({ map: t, color: new THREE.Color(...TONES[T]), roughness: 0.92, vertexColors: KIT, normalMap: KIT ? nrmOf(W[0], W[1], W[1]) : null }) : houseM; } return wallC[key]; };
    // techo a dos aguas a la medida de la casa (ancho w, largo d), con aleros; grupo 0 = faldones (tejas), grupo 1 = hastiales (muro)
    const gableGeo = (w, d, h, o) => { const X = w / 2 + o, Z = d / 2 + o, U = 2.4, sl = Math.hypot(X, h);
      const P = [-X, 0, -Z, -X, 0, Z, 0, h, Z, 0, h, -Z,   X, 0, Z, X, 0, -Z, 0, h, -Z, 0, h, Z,   -w / 2, 0, Z - o, w / 2, 0, Z - o, 0, h, Z - o,   w / 2, 0, -Z + o, -w / 2, 0, -Z + o, 0, h, -Z + o];
      const UV = [0, 0, d * U, 0, d * U, sl * U, 0, sl * U,   0, 0, d * U, 0, d * U, sl * U, 0, sl * U,   0, 0, 1, 0, 0.5, h / w,   0, 0, 1, 0, 0.5, h / w];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
      g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 11, 12, 13]); g.addGroup(0, 12, 0); g.addGroup(12, 6, 1); g.computeVertexNormals(); return g; };
    const plinthM = wallM('sillar_oscuro', 1, 1, 0x8a8070), stone = keepM, roof = new THREE.MeshStandardMaterial({ color: 0x7a3a2a, roughness: 0.85, flatShading: true }), wood = new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 0.9 });
    const cityOld = () => {
    for (const p of state.provs) {
      if (!p.city && !p.capital) continue;
      const gx = p.x * RS / S, gy = p.y * RS / S; if (gx < 0 || gy < 0 || gx >= NX || gy >= NY) continue;
      const g = new THREE.Group(), base = hAt(gx, gy), r2 = mulberry32(p.id + 3);
      const nH = p.capital ? 16 : 8;
      const placed = [];
      for (let k = 0, tries = 0; k < nH && tries < nH * 6; tries++) { const a = r2() * 6.28, d = (p.capital ? 1.75 : 0.5) + r2() * (p.capital ? 1.5 : 1.5), w = 0.36 + r2() * 0.2, hgt = 0.2 + r2() * 0.16;
        { const qx = Math.cos(a) * d, qz = Math.sin(a) * d; if (placed.some(([x2, z2]) => Math.hypot(x2 - qx, z2 - qz) < 0.62)) continue; placed.push([qx, qz]); k++; }
        const hx = Math.cos(a) * d, hz = Math.sin(a) * d, hy = Math.max(-0.3, hAt(gx + hx * 1.15 / SC, gy + hz * 1.15 / SC) - base) / 1.15;
        const wm = wallPick(r2), hs = new THREE.Mesh(new THREE.BoxGeometry(w, hgt + 0.3, w * 1.4), wm); hs.position.set(hx, hy + (hgt - 0.3) / 2, hz); hs.rotation.y = a;
        const rh = 0.16 + w * 0.42, rf = new THREE.Mesh(gableGeo(w, w * 1.4, rh, 0.05), [roofFor(p.owner || 'neutral'), wm]); rf.position.set(hx, hy + hgt, hz); rf.rotation.y = a; g.add(hs, rf); }
      if (p.capital) { const keep = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.9), stone); keep.position.y = 0.65; g.add(keep);
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.75, 24, 1, true), murM); wall.position.y = 0.1; g.add(wall);
        for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, dx = Math.cos(a) * 1.35, dz = Math.sin(a) * 1.35; const tw2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 1.2, 8), towerM); tw2.position.set(dx, 0.3, dz); const tr = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 8), roofFor(p.owner || 'neutral', true)); tr.position.set(dx, 1.1, dz); g.add(tw2, tr); }
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), wood); pole.position.y = 2.2; g.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshStandardMaterial({ color: new THREE.Color(...F[p.owner].rgb.map(v => v / 255)), side: THREE.DoubleSide })); fl.position.set(0.36, 2.55, 0); fl.userData.flag = true; g.add(fl); }
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.position.set((gx - NX / 2) * SC, base, (gy - NY / 2) * SC); g.scale.setScalar(1.15); (window.__towns = window.__towns || []).push({ x: g.position.x, z: g.position.z, y: base, aldric: p.capital && p.owner === 'aldric', c: coast, t: p.capital ? 'capital' : coast ? 'puerto' : hilly ? 'colina' : p.id % 2 ? 'calle' : 'damero' }); g.userData.cr = p.capital ? 7 : 4.5; scene.add(g); groups.push(g);
    }
    };
    const SPRI = window.SPR === true && window.SPR_IMG || {}, R1 = 0.62, KB0 = 0.28;
    const SPRD = { e_mina_oro: ['01-mina-oro-aldric-1', 1.3, R1], e_aserradero: ['02-aserradero-aldric-1', 1.3, R1], e_mina_hierro: ['03-mina-hierro-aldric-1', 1.3, R1], e_cantera: ['04-cantera-aldric-1', 1.3, R1], e_granja: ['05-granja-aldric-1', 1.35, R1],
      e_rancho: ['14-praderas-caballos-3', 1.4, R1], e_santuario: ['15-santuario-3', 1.3, R1], e_puerto: ['16-puerto-natural-3', 1.3, R1], e_bandidos: ['17-bandidos-3', 1.3, R1],
      lonja: ['20-mercado-1', 0.95, KB0], cuartel5: ['22-cuartel-2', 1.15, KB0], establo5: ['23-establos-2', 1.15, KB0], e_almacen: ['24-almacenes-1', 0.85, KB0], hospital5: ['26-hospital-1', 0.9, KB0], atalaya: ['27-atalaya-3', 0.42, KB0], e_talleres: ['28-talleres-1', 0.95, KB0],
      palacio: ['19-palacio-3', 1.9, 0.27], catedral: ['36-catedral-3', 1.3, 0.27], supercuartel: ['30-supercuartel-3', 1.0, 0.27],
      e_casa_a: ['18-casas-0', 0.66, 0.277], e_casa_b: ['18-casas-2', 0.6, 0.277], e_casa_c: ['18-casas-3', 0.62, 0.277], e_casa_d: ['18-casas-0', 0.6, 0.277],
      casa_a: ['18-casas-2', 0.58, 0.42], casa_b: ['18-casas-3', 0.6, 0.42], casa_c: ['18-casas-0', 0.62, 0.42], casa_d: ['18-casas-3', 0.56, 0.42] };
    const sprMat = {}, sprM = k => { if (sprMat[k]) return sprMat[k]; const t = new THREE.TextureLoader().load(SPRI[k][0]); t.anisotropy = 4;
      const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.9, 0.9), toneMapped: false });
      const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); return sprMat[k] = [m, d]; };
    window.__spr = [];
    const FP = [], FD = [], PAVE = [], BAN = [], GATES = new Map(); let FMASK = null;
    if (!ASSET.casa_a) cityOld(); else {
      const matKey = new Map(); let mk = 0; const keyOf = m => { if (!matKey.has(m)) matKey.set(m, 'm' + (mk++)); return matKey.get(m); };
      const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
      const assetMat0 = (m, owner, wall) => /^Teja(\.\d+)?$/.test(m.name) ? roofFor(owner || 'neutral') : m.name === 'Muro' ? (wall || houseM) : m;
      // Umbral: todo ennegrecido (piedra quemada, madera carbonizada); el fuego y el metal quedan como están
      const BLKM = new Map(), assetMat = (m, owner, wall) => { const r = assetMat0(m, owner, wall); if (!BLK || !r || /Fuego|Hierro|Oro|Estandarte|Ventana|Agua/.test(r.name || '')) return r;
        let d = BLKM.get(r); if (!d) { d = r.clone(); d.color = (r.color || new THREE.Color(1, 1, 1)).clone().multiplyScalar(0.3).lerp(new THREE.Color(0.06, 0.05, 0.05), 0.25); BLKM.set(r, d); } return d; }; let BLK = false, SUBR = null;
      // pueblos comprables en la prueba: cada uno toma una región neutral alejada de las capitales (en el juego real vendrán de la partida)
      const PSEED = []; if (!window.__game) { const caps = state.provs.filter(q => q.capital), cand = state.provs.filter(q => q.city && !q.capital && !q.sea).map(q => [Math.min(...caps.map(c => Math.hypot(c.x - q.x, c.y - q.y))), q]).sort((a, b) => b[0] - a[0]);
        for (const r of ['triton', 'hada', 'gigante', 'gnomo', 'centauro', 'troll']) for (const [, q] of cand) { if (PSEED.some(s2 => Math.hypot(s2[0] - q.x, s2[1] - q.y) < 160)) continue; PSEED.push([q.x, q.y, r]); break; } }
      const provLoop = LIST => { for (const p of LIST) {   // una ciudad o provincia con edificios; se reusa para rearmar solo las que cambian durante la partida
        const RESP = !p.city && !p.capital; if (RESP && (p.sea || !ASSET.e_granja)) continue; BLK = false; SUBR = null;
        const gx = p.x * RS / S, gy = p.y * RS / S; if (gx < 0 || gy < 0 || gx >= NX || gy >= NY) continue;
        const base = hAt(gx, gy), r2 = mulberry32(p.id + 3), buckets = new Map(), owner = p.owner || 'neutral'; const sprs = [];
        const put = (name, x, z, rot, s, sx, wall, lift) => { if (SUBR && SUBR[name]) { const q = SUBR[name]; name = q[0]; s *= q[1]; } const A2 = ASSET[name]; if (!A2) return; if (!/^(muelle|espigon|barco|pedestal|e_puerto|astillero5|superastillero|campo_)/.test(name) && RMASK) { const ix = Math.round(gx + x * 1.15 / SC), iy = Math.round(gy + z * 1.15 / SC); if (RMASK[iy * NX + ix] > 0.45) return; }   // nada construido sobre el cauce
          if (!name.startsWith('campo_')) { if (!A2.bb) { A2.geo.computeBoundingBox(); A2.bb = A2.geo.boundingBox; } occMark(gx, gy, x, z, Math.max(A2.bb.max.x - A2.bb.min.x, A2.bb.max.z - A2.bb.min.z) * s * (sx || 1) * 0.5); }
          if (name.startsWith('campo_')) { if (!okLand(x, z, 0.45)) return; if (!A2.bb) { A2.geo.computeBoundingBox(); A2.bb = A2.geo.boundingBox; } FD.push([name.slice(6), gx, gy, x, z, rot, (A2.bb.max.x - A2.bb.min.x) * s * (sx || 1), (A2.bb.max.z - A2.bb.min.z) * s]); return; } if (/^(capilla|pozo|torre$)/.test(name) && !(hAt(gx + x * 1.15 / SC, gy + z * 1.15 / SC) > 0.17)) return;
          const y = Math.max(name === 'muelle' || name === 'espigon' || name === 'pedestal' || name === 'astillero5' || name === 'superastillero' || name === 'e_puerto' ? 0.06 : name === 'barco' ? 0.02 : -9, hAt(gx + x * 1.15 / SC, gy + z * 1.15 / SC)) - base + (lift || 0); { const SP = SPRD[name]; if (SP && SPRI[SP[0]]) { sprs.push([SP, x, y, z, s * (sx || 1)]); return; } } let yy = y; if (!/^(barco|muelle|espigon|pedestal|coloso|e_puerto|astillero5|superastillero|campo_|puesto_|pozo)/.test(name)) {   // en ladera: apoya en lo más alto y rellena con un zócalo de piedra
            if (!A2.bb) { A2.geo.computeBoundingBox(); A2.bb = A2.geo.boundingBox; } const bx = Math.max(-A2.bb.min.x, A2.bb.max.x) * s * (sx || 1) * 0.9, bz = Math.max(-A2.bb.min.z, A2.bb.max.z) * s * 0.9;
            const c = Math.cos(rot), sn = Math.sin(rot); let hi = y, lo = y;
            for (const [u, w] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1], [0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5]]) { const px = x + u * bx * c + w * bz * sn, pz = z - u * bx * sn + w * bz * c, h = W2(px, pz) - base; hi = Math.max(hi, h); lo = Math.min(lo, h); }
            yy = hi + 0.004; FP.push([gx, gy, x, z, rot, bx / 0.9, bz / 0.9, base + yy * 1.15]); if (yy - lo > 0.3) { const pg = new THREE.BoxGeometry(bx * 1.75, yy - lo + 0.06, bz * 1.75).toNonIndexed(); const n = pg.attributes.position.count; pg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.85), 3));
              const uv = pg.attributes.uv; for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * bx * 3, uv.getY(i) * (yy - lo + 0.06) * 3);
              Q.setFromAxisAngle(UP, rot); M4.compose(V.set(x, (yy + lo) / 2 - 0.02, z), Q, S3.set(1, 1, 1)); pg.applyMatrix4(M4); const k = keyOf(plinthM); if (!buckets.has(k)) buckets.set(k, [plinthM, []]); buckets.get(k)[1].push(pg); } }
          Q.setFromAxisAngle(UP, rot); S3.set(s * (sx || 1), s, s); M4.compose(V.set(x, yy, z), Q, S3);
          const g = A2.geo.clone().applyMatrix4(M4);
          A2.geo.groups.forEach((gr, gi) => { const mat = assetMat(A2.mats[gr.materialIndex], owner, wall); const k = keyOf(mat); if (!buckets.has(k)) buckets.set(k, [mat, []]);
            const sub = new THREE.BufferGeometry(); for (const at of ['position', 'normal', 'uv', 'color']) { const src = g.attributes[at]; sub.setAttribute(at, new THREE.BufferAttribute(src.array.slice(gr.start * src.itemSize, (gr.start + gr.count) * src.itemSize), src.itemSize)); } buckets.get(k)[1].push(sub); }); };
        if (p.capital && p.owner === 'aldric' && window.CAPMAX !== false) Object.assign(p.b = p.b || {}, { muro: 5, supermuro: 1, mercado: 5, cuartel: 5, establo: 5, supercuartel: 1, hospital: 5, atalaya: 1, prod: 5, puerto: 5, superastillero: 1, coloso: 1 });
        const placed = [], free = (x, z, r) => !placed.some(([a, b2, rr]) => Math.hypot(a - x, b2 - z) < r + rr);
        // ---- trazados: cada pueblo según su lugar (calle, damero, colina, puerto); capital con muralla irregular ----
        const W2 = (x, z) => hAt(gx + x * 1.15 / SC, gy + z * 1.15 / SC), steep = (x, z, r) => { let a = 1e9, b = -1e9; for (const [u, w] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const h = W2(x + u, z + w); a = Math.min(a, h); b = Math.max(b, h); } return b - a; }, rivAt = (x, z) => RMASK && RMASK[Math.round(gy + z * 1.15 / SC) * NX + Math.round(gx + x * 1.15 / SC)] > 0.3, okLand = (x, z, r) => { r = r || 0.3; return !rivAt(x, z) && !rivAt(x + r, z) && !rivAt(x - r, z) && !rivAt(x, z + r) && !rivAt(x, z - r) && steep(x, z, r) < 0.1 + r * 0.15 && W2(x, z) > 0.17 && W2(x + r, z) > 0.13 && W2(x - r, z) > 0.13 && W2(x, z + r) > 0.13 && W2(x, z - r) > 0.13; };
        let nH = 0; const EC = ['e_casa_a', 'e_casa_b', 'e_casa_a', 'e_casa_b', 'e_casa_c', 'e_casa_d', 'e_casa_e', 'e_casa_e', 'e_casa_d', 'e_casa_f'], HN = ['casa_a', 'casa_b', 'casa_c', 'casa_d'], strips = [], face = (dx, dz) => Math.atan2(dx, dz);
        const house1 = (x, z, rot, sc) => { if (r2() < 0.08) return false; x += (r2() - 0.5) * 0.24; z += (r2() - 0.5) * 0.24; rot += (r2() - 0.5) * 0.6 + (r2() < 0.15 ? Math.PI / 2 : 0); sc *= 0.85 + r2() * 0.3; if (!free(x, z, 0.27 * sc / 0.5) || !okLand(x, z)) return false; placed.push([x, z, 0.26 * sc / 0.5]); nH++;
          if (ASSET.e_casa_a) put(EC[Math.floor(r2() * EC.length)], x, z, rot + (r2() - 0.5) * 0.14, sc * 0.66 * (0.9 + r2() * 0.2), 1, wallPick(r2)); else put(HN[Math.floor(r2() * 4)], x, z, rot + (r2() - 0.5) * 0.14, sc * (0.9 + r2() * 0.2), 1, wallPick(r2)); return true; };
        let wx = 0, wz = 0, nwat = 0, hmin = 1e9, hmax = -1e9;
        for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; for (const d of [1.4, 2.4]) { const h = W2(Math.cos(a) * d, Math.sin(a) * d); if (h < 0.15) { wx += Math.cos(a); wz += Math.sin(a); nwat++; } hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); } }
        let coast = nwat >= 3; const hilly = hmax - hmin > 0.8;
        const shoreAt = (ox, oz, dx, dz) => { let d = 0.3; while (d < 2.8 && W2(ox + dx * d, oz + dz * d) > 0.1) d += 0.08; return d; };
        if (coast) { const l = Math.hypot(wx, wz) || 1; if (shoreAt(0, 0, wx / l, wz / l) > 2.5) coast = false; }
        let dir = r2() * 6.283; { let best = 1e9; for (const q of state.provs) if (q !== p && !q.sea && (q.city || q.capital)) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < best) { best = d; dir = Math.atan2(q.y - p.y, q.x - p.x); } } }
        if (coast) { const wl = Math.hypot(wx, wz) || 1; wx /= wl; wz /= wl; if (Math.abs(Math.cos(dir) * wx + Math.sin(dir) * wz) > 0.7) dir = Math.atan2(wx, -wz); }
        const ux = Math.cos(dir), uz = Math.sin(dir), vx = -uz, vz = ux;
        const calle = (t0, t1, sc, off, gapP, sideOnly) => { // casas a ambos lados de una calle recta
          street(ux * t0, uz * t0, ux * t1, uz * t1, 0.2);
          for (let t = t0; t <= t1; t += 0.6 + r2() * 0.08) for (const sd of sideOnly ? [sideOnly] : [-1, 1]) { if (r2() < (gapP || 0.12)) continue; const o = off + (r2() - 0.5) * 0.08;
            house1(ux * t + vx * sd * o, uz * t + vz * sd * o, face(-vx * sd, -vz * sd), sc); } };
        function street(x0, z0, x1, z1, w) {   // sólo los tramos sobre tierra: nunca calles sobre el agua
          const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.08)), dry = t => { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; return W2(x, z) > 0.17 && W2(x + w * 0.6, z) > 0.15 && W2(x - w * 0.6, z) > 0.15 && W2(x, z + w * 0.6) > 0.15 && W2(x, z - w * 0.6) > 0.15; };
          let a = null; for (let k = 0; k <= n; k++) { const t = k / n, ok = dry(t); if (ok && a === null) a = t; if ((!ok || k === n) && a !== null) { const b = ok ? t : (k - 1) / n; if (b > a) strips.push([x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * b, z0 + (z1 - z0) * b, w]); a = null; } } }
        const plaza = (x, z) => { put('pozo', x, z, r2() * 6, 0.45); placed.push([x, z, 0.3]); };
        const KB = 0.28, bld = (nm, r, d0, d1, n0) => { for (let t = 0; t < (n0 || 60); t++) { const a = r2() * 6.283, d = d0 + r2() * (d1 - d0), x = Math.cos(a) * d, z = Math.sin(a) * d;   // un edificio del kit nuevo donde entre
            if (!free(x, z, r * KB) || !okLand(x, z, Math.min(r, 1.6) * KB)) continue; put(nm, x, z, face(-x, -z) + (r2() - 0.5) * 0.5, KB, 1, wallPick(r2)); placed.push([x, z, r * KB]); return true; } return false; };

        // ---- trazado urbano según las planimetrías de Emiliano (2026-12-20): calles de las puertas a la plaza, manzanas de casas pegadas mirando a la calle, patios adentro ----
        const RACE = (F[p.owner] && F[p.owner].race) || (() => { let b = 'marcas', bd = 1e9; for (const q of state.provs) if (q.capital && F[q.owner] && F[q.owner].race) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = F[q.owner].race; } } for (const [x, y, r] of PSEED) { const d = Math.hypot(x - p.x, y - p.y) * 1.4; if (d < bd) { bd = d; b = r; } } return b; })(); let planned = false; BLK = RACE === 'umbral';
        const LAY = { troll: 'thalyr', hada: 'thalyr', centauro: 'thalyr', gnomo: 'marcas', triton: 'myrr', gigante: 'durn' }[RACE] || RACE;   // trazado de calles que usa cada pueblo   // las villas neutrales toman el estilo del reino más cercano
        const RK = { durn: 'dur', thalyr: 'tha', myrr: 'myr', umbral: 'umb', troll: 'trl', gnomo: 'gno', hada: 'had', centauro: 'cen', triton: 'tri', gigante: 'gig' }[RACE];
        // edificios grandes propios de cada cultura en lugar de los de Aldric
        SUBR = RK && ASSET['c_' + RK + '_palacio'] ? (() => { const c = n => ASSET['c_' + RK + '_' + n] ? 'c_' + RK + '_' + n : 'c_' + RK + '_salon', T = 'c_' + RK + '_templo'; return { palacio: ['c_' + RK + '_palacio', 1], catedral: [T, 1], capilla: [T, 0.45], e_santuario: [T, 0.5], lonja: [c('lonja'), 1], cuartel5: [c('cuartel'), 1], supercuartel: [c('cuartel'), 1.25] }; })() : null;
        const ROWN = RK && ASSET['e_' + RK + '_a'] ? ['a', 'a', 'b', 'c', 'a', 'b'].map(k => 'e_' + RK + '_' + k) : ['e_casa_a', 'e_casa_b', 'e_casa_e', 'e_casa_a', 'e_casa_b', 'e_casa_d', 'e_casa_e'];   // casas propias de cada raza
        const bbW = nm => { const A = ASSET[nm]; if (!A) return 0; if (!A.bb) { A.geo.computeBoundingBox(); A.bb = A.geo.boundingBox; } return A.bb.max.x - A.bb.min.x; };
        const rowHouse = (x, z, rot, sc) => { const nm = ROWN[Math.floor(r2() * ROWN.length)], s = sc * 0.66 * (0.94 + r2() * 0.12), w = bbW(nm) * s * 0.92; if (!w || !free(x, z, w * 0.34) || !okLand(x, z, 0.15)) return 0;
          put(nm, x, z, rot + (r2() - 0.5) * 0.05, s, 1, wallPick(r2)); placed.push([x, z, w * 0.42]); nH++; return w; };
        const curve = (a, b, jit, n) => { n = n || 7; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, j = (r2() - 0.5) * 2 * jit * L, o = [];
          for (let k = 0; k <= n; k++) { const t = k / n, q = Math.sin(t * Math.PI) * j; o.push([a[0] + dx * t + nx * q, a[1] + dz * t + nz * q]); } return o; };
        const lay = (pts, w) => { for (let k = 1; k < pts.length; k++) street(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], w); };
        const pip = (V, x, z) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const [xi, zi] = V[i], [xj, zj] = V[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
        const rows = (pts, off, sc, s0, s1, ok) => {     // casas pegadas a ambos lados de la calle, de frente a ella
          const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); const TL = cum[cum.length - 1];
          const at = d => { let k = 1; while (k < pts.length - 1 && cum[k] < d) k++; const t = (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]), [a, b] = [pts[k - 1], pts[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
          for (const sd of [-1, 1]) for (let d = s0 || 0; d < TL - (s1 || 0);) { const [x, z, tx, tz] = at(d), nx = -tz * sd, nz = tx * sd, px = x + nx * off, pz = z + nz * off;
            if (ok && !ok(px, pz)) { d += 0.08; continue; } const w = rowHouse(px, pz, face(-nx, -nz), sc); d += w ? w + 0.01 : 0.09; if (w && r2() < 0.06) d += 0.15; } };
        // un trazado completo dentro de un polígono de muralla V (coordenadas locales): calles de cada puerta a la plaza P, una ronda interior y casas en hilera
        const planStreets = (V, gates, P, sc, off) => { const ins = (x, z) => pip(V, x, z) && !nearWall(V, x, z, 0.2);
          const mids = gates.map(k => { const [x0, z0] = V[k], [x1, z1] = V[(k + 1) % V.length]; return [(x0 + x1) / 2 * 0.97, (z0 + z1) / 2 * 0.97]; });
          const radial = mids.map(m => curve(m, P, 0.1)); radial.forEach(c => lay(c, 0.11));
          const RF = 0.5 + r2() * 0.1, ring = V.map(([x, z]) => [P[0] + (x - P[0]) * RF, P[1] + (z - P[1]) * RF]); ring.push(ring[0]); lay(ring, 0.09);
          radial.forEach(c => rows(c, off, sc, 0.22, 0.32, ins)); rows(ring, off * 0.92, sc, 0, 0, ins);
          // calles cortas entre la ronda y la muralla
          for (let k = 0; k < V.length; k += 2) { if (gates.includes(k)) continue; const [x0, z0] = V[k], a = [ring[k][0], ring[k][1]], b = [P[0] + (x0 - P[0]) * 0.9, P[1] + (z0 - P[1]) * 0.9]; const c = curve(a, b, 0.08, 3); lay(c, 0.08); rows(c, off * 0.9, sc, 0.18, 0.05, ins); }
          // relleno de casas en lo que queda (sin llenar del todo: patios)
          for (let t = 0; t < 140; t++) { const x = P[0] + (r2() - 0.5) * 6, z = P[1] + (r2() - 0.5) * 6; if (!ins(x, z) || r2() < 0.35) continue; let bd = 1e9, ba = 0; for (const c of [...radial, ring]) for (const q of c) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; ba = face(q[0] - x, q[1] - z); } } rowHouse(x, z, ba, sc); }
          return mids; };
        const nearWall = (V, x, z, r) => { for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const [ax, az] = V[j], [bx2, bz2] = V[i], vx2 = bx2 - ax, vz2 = bz2 - az, l2 = vx2 * vx2 + vz2 * vz2, t = Math.max(0, Math.min(1, ((x - ax) * vx2 + (z - az) * vz2) / l2)); if (Math.hypot(ax + vx2 * t - x, az + vz2 * t - z) < r) return true; } return false; };
        const wetF = (x, z, r) => { if (!RMASK) return false; const sx = gx + x * 1.15 / SC, sy = gy + z * 1.15 / SC, R = Math.ceil(r * 1.15 / SC) + 1;   // campos lejos de los ríos (Emiliano: «los campos no deben de quedar en los ríos»)
          for (let yy = Math.floor(sy) - R; yy <= Math.ceil(sy) + R; yy++) for (let xx = Math.floor(sx) - R; xx <= Math.ceil(sx) + R; xx++) { if (xx < 0 || yy < 0 || xx >= NX || yy >= NY) continue; if (RMASK[yy * NX + xx] > 0.02) return true; } return false; };
        const fieldZone = (cx, cz, ang, nx, nz, cell, ok) => { const ca = Math.cos(ang), sa = Math.sin(ang), C = [], Z = [];
          for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = (i - nx / 2 + (i % nx && (r2() - 0.5) * 0.55)) * cell, v = (j - nz / 2 + (j % nz && (r2() - 0.5) * 0.55)) * cell * (0.85 + 0.3 * Math.sin(i * 1.7 + ang)); C.push([cx + u * ca - v * sa, cz + u * sa + v * ca]); }
          const TY = ['trigo', 'trigo', 'huerta', 'pasto', 'trigo', 'vina', 'pasto', 'huerta'];
          for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = [C[j * (nx + 1) + i], C[j * (nx + 1) + i + 1], C[(j + 1) * (nx + 1) + i + 1], C[(j + 1) * (nx + 1) + i]], mx = q.reduce((a, b) => a + b[0], 0) / 4, mz = q.reduce((a, b) => a + b[1], 0) / 4;
            const edge = i === 0 || j === 0 || i === nx - 1 || j === nz - 1; if ((edge && (i === 0 || i === nx - 1) && (j === 0 || j === nz - 1) && r2() < 0.6) || (edge && r2() < 0.12) || !(W2(mx, mz) > 0.17 && q.every(([x, z]) => W2(x, z) > 0.14) && steep(mx, mz, cell * 0.4) < 0.32) || wetF(mx, mz, cell * 0.5) || q.some(([x, z]) => wetF(x, z, 0.25)) || !free(mx, mz, cell * 0.4) || (ok && !ok(mx, mz))) continue;
            const sh = 0.93 + r2() * 0.04; occMark(gx, gy, mx, mz, cell * 0.5); FD.push(['Q', TY[Math.floor(r2() * TY.length)], gx, gy, q.map(([x, z]) => [mx + (x - mx) * sh, mz + (z - mz) * sh])]); Z.push([mx, mz, cell * 0.45]); } for (const z of Z) placed.push(z); };
        const BN = [], linkOut = V => {   // une cada edificio de afuera con el camino o la puerta más cercana
          for (const [bx, bz] of BN) { if (pip(V, bx, bz)) continue; let best = null, bd = 1e9; for (const [x0, z0, x1, z1] of strips) for (const [x, z] of [[x0, z0], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) { if (pip(V, x, z) && !nearWall(V, x, z, 0.35)) continue; const d = Math.hypot(x - bx, z - bz); if (d > 0.3 && d < bd) { bd = d; best = [x, z]; } }
            if (best && bd < 4) lay(curve([bx, bz], best, 0.12, Math.max(3, Math.round(bd / 0.3))), 0.09); } };
        const bldNear = (nm, r, x, z, rot, ok) => { for (let t = 0; t < 40; t++) { const jx = x + (r2() - 0.5) * t * 0.06, jz = z + (r2() - 0.5) * t * 0.06; if ((ok && !ok(jx, jz)) || !free(jx, jz, r * KB) || !okLand(jx, jz, Math.min(r, 1.6) * KB)) continue; put(nm, jx, jz, rot, KB, 1, wallPick(r2)); placed.push([jx, jz, r * KB]); BN.push([jx, jz]); return true; } return false; };
        if (RESP) {
          // provincia sin ciudad: el edificio de su recurso principal (o de su rasgo), con su estandarte
          const tb = TER[p.terrain] && TER[p.terrain].p || {}; let res = DEPOSITS[p.id] || Object.keys(tb).sort((a, b) => tb[b] - tb[a])[0] || 'grano';
          let nm = { oro: 'e_mina_oro', madera: 'e_aserradero', hierro: 'e_mina_hierro', piedra: 'e_cantera', grano: 'e_granja' }[res] || 'e_granja';
          if (p.trait === 'caballos') nm = 'e_rancho'; else if (p.trait === 'santuario') nm = 'e_santuario'; else if (p.trait === 'bandidos') nm = 'e_bandidos';
          const KR = 0.62; let ok = false;
          if ((p.trait === 'puerto' || (coast && r2() < 0.35)) && coast) { const d = shoreAt(0, 0, wx, wz); put('e_puerto', wx * (d - 0.35), wz * (d - 0.35), Math.atan2(-wx, -wz), KR); ok = true; nm = 'e_puerto'; }
          for (let t = 0; !ok && t < 60; t++) { const a = r2() * 6.283, d = t ? r2() * (1.6 + t * 0.03) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!okLand(x, z, 1.0)) continue; const ra = r2() * 6.283; put(nm, x, z, ra, KR); ok = true;
            if (nm === 'e_granja') { placed.push([x, z, 1.25]); const a2 = r2() * 6.283; fieldZone(x + Math.cos(a2) * 2.5, z + Math.sin(a2) * 2.5, a2 + (r2() - 0.5) * 0.6, 4, 3, 0.8); if (r2() < 0.6) { const a3 = a2 + 1.8 + r2() * 1.2; fieldZone(x + Math.cos(a3) * 2.3, z + Math.sin(a3) * 2.3, a3, 3, 2, 0.75); } } }
          if (ok) (window.__res = window.__res || []).push({ x: (gx - NX / 2) * SC, z: (gy - NY / 2) * SC, y: base, t: nm });
        } else if (p.capital && ASSET.palacio) {
          // capital con edificios según sus niveles (kit de la capital al máximo, escala K)
          const K = 0.27, b = p.b || {}, lvW = b.muro || 0, rot0 = Math.atan2(uz, ux) + Math.PI / 2;
          const rp = (x, y) => { const c = Math.cos(rot0), s2 = Math.sin(rot0); return [x * c - y * s2, x * s2 + y * c]; };   // gira el plano para que la puerta mire al camino
          const P2 = (name, bx, by, a, sc, sx, lift) => { const [x, z] = rp(bx * K, -by * K); put(name, x, z, (a || 0) - rot0, (sc || 1) * K, sx, wallPick(r2), lift); return [x, z]; };
          const land = (bx, by, r) => { const [x, z] = rp(bx * K, -by * K); return okLand(x, z, (r || 1) * K); };
          const occ = (bx, by, r) => { const [x, z] = rp(bx * K, -by * K); placed.push([x, z, r * K]); };
          const freeB = (bx, by, r) => { const [x, z] = rp(bx * K, -by * K); return free(x, z, r * K) && okLand(x, z, Math.min(r, 2.2) * K); };
          const ringPts = (R, n, amp, ph) => { const o = []; for (let k = 0; k < n; k++) { const a = ph + 6.283 * k / n, rr = R * (1 + amp * Math.sin(3 * a + 1.3) + amp * 0.5 * Math.sin(5 * a)); o.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return o; };
          const wallRing = (pts, seg, tw, tsc, gateName, gateLen, gates) => { const n = pts.length;
            for (let k = 0; k < n; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[(k + 1) % n], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
              if (!land(mx, my, 0.8)) continue;
              if (gates.includes(k)) { const [qx, qz] = P2(gateName, mx, my, a, 1), l = Math.hypot(qx, qz); GATES.set(p.id, [gx + qx * (l + 0.7) / l * 1.15 / SC, gy + qz * (l + 0.7) / l * 1.15 / SC, gx, gy, l * 1.12 * 1.15 / SC]); const sl = (L - gateLen) / 2; for (const sg of [-1, 1]) if (sl > 0.1) P2(seg, mx + sg * (gateLen / 2 + sl / 2) * Math.cos(a), my + sg * (gateLen / 2 + sl / 2) * Math.sin(a), a, 1, sl * 1.02); }
              else if (p.breach && gates.length && (k === (gates[0] + (n >> 1)) % n || k === (gates[0] + (n >> 1) + 1) % n)) { for (const sg of [-1, 1]) P2(seg, mx + sg * L * 0.36 * Math.cos(a), my + sg * L * 0.36 * Math.sin(a), a, 1, L * 0.28); }   // muralla rota: brecha frente a la puerta, quedan los muñones
              else P2(seg, mx, my, a, 1, L * 1.02);
              for (let t = 0; t <= 1; t += 0.25) occ(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.7);
              if (land(x0, y0, 0.8)) { P2(tw, x0, y0, 0, tsc); occ(x0, y0, 1.0 * tsc); } } };
          // palacio en el centro, catedral y plaza
          P2('palacio', 0, 1.5, 0, 1); occ(0, 1.5, 3.4); window.__kp = rp(0, -1.5 * K); if (p.capital && F[p.owner]) for (const sg of [-1, 1]) { const [bx2, bz2] = rp(sg * 2.6 * K, -5.2 * K); BAN.push(['e', p.owner, gx + bx2 * 1.15 / SC, gy + bz2 * 1.15 / SC, -rot0, p.id]); }   // estandartes del reino ante el palacio
          if (land(-4.6, -1, 2)) { P2('catedral', -4.6, -1, 0, 1); occ(-4.6, -1, 2.6); }
          if (b.mercado) { P2('lonja', 3.2, -3.4, 0, 1); occ(3.2, -3.4, 1.7); for (let k = 0; k < 2 + b.mercado * 2; k++) { const a = r2() * 6.28, d = 0.6 + r2() * 1.2, x = 3.2 + Math.cos(a) * d * 1.6, y = -5.4 + Math.sin(a) * d * 0.8; if (freeB(x, y, 0.35)) { P2(['puesto_a', 'puesto_b', 'puesto_c', 'puesto_d'][k % 4], x, y, r2() - 0.5, 1); occ(x, y, 0.35); } } }
          plaza(...rp(1.2 * K, 5.6 * K));
          let IN = ringPts(8.6, 14, 0.05, 0.12);   // forma del recinto según la raza: Myrr casi cuadrado, Umbral en estrella, Durnkin más chico y macizo
          if (LAY === 'myrr') IN = IN.map(([x, y]) => { const a = Math.atan2(y, x), f = 1 / Math.max(Math.abs(Math.cos(a + 0.3)), Math.abs(Math.sin(a + 0.3))); return [x * Math.min(1.25, f * 0.86), y * Math.min(1.25, f * 0.86)]; });
          else if (LAY === 'umbral') IN = IN.map(([x, y], k) => k % 2 ? [x * 0.78, y * 0.78] : [x * 1.08, y * 1.08]);
          else if (LAY === 'durn') IN = IN.map(([x, y]) => [x * 0.9, y * 0.9]);
          if (lvW > 0) wallRing(IN, lvW >= 3 ? 'muro5' : 'muro5', 'torre', 1.25 / 1.0 * (lvW >= 3 ? 1 : 0.8), 'puerta5', 1.7, [IN.reduce((bi, q, k) => (IN[k][1] + IN[(k + 1) % 14][1]) < (IN[bi][1] + IN[(bi + 1) % 14][1]) ? k : bi, 0)]);
          let Rout = 9.2;
          if (b.supermuro) { const OUT = ringPts(15.2, 18, 0.04, 0.05); Rout = 15.2; const gs = [OUT.reduce((bi, q, k) => (OUT[k][1] + OUT[(k + 1) % 18][1]) < (OUT[bi][1] + OUT[(bi + 1) % 18][1]) ? k : bi, 0)];
            wallRing(OUT, 'supermuro', 'supertorre', 1, 'superpuerta', 4.6, gs); }
          // edificios militares y de servicio entre murallas (o alrededor si no hay supermuralla)
          const want = []; if (b.cuartel) want.push(['cuartel5', 2.3]); if (b.supercuartel) want.push(['supercuartel', 2.9]); if (b.establo) want.push(['establo5', 2.4]); if (b.hospital) want.push(['hospital5', 1.9]);
          if (b.atalaya) want.push(['atalaya', 0.8]); if (ASSET.e_almacen) want.push(['e_almacen', 1.7], ['e_talleres', 1.7]); for (let k = 0; k < Math.min(3, b.prod || 0); k++) want.push([k % 2 ? 'forja' : 'granero', 1.0]);
          if (!coast) for (const w of ['coloso', 'biblio', 'santua', 'bastion']) if (b[w] && w === 'coloso') want.push(['pedestal+coloso', 3.3]);
          for (const [nm, r] of want) { for (let t = 0; t < 80; t++) { const a = r2() * 6.283, d = 10.2 + r2() * (Rout - 11.5 > 0 ? Rout - 11.5 : 3), x = Math.cos(a) * d, y = Math.sin(a) * d;
              if (!freeB(x, y, r)) continue; if (nm === 'pedestal+coloso') { const [px, pz] = P2('pedestal', x, y, 0, 0.6); P2('coloso', x, y, a, 0.6, 1, 0.06 + 3.0 * 0.6 * K + 0.1); } else BN.push(P2(nm, x, y, a + Math.PI / 2 + (r2() - 0.5) * 0.4, 1)); occ(x, y, r); break; } }
          // puerto: astillero, superastillero, barcos, Coloso en la bocana
          if (coast) { const ds = shoreAt(0, 0, wx, wz) / K, sx2 = -wz, sz2 = wx, at = (d, l) => [wx * d + sx2 * l, -(wz * d + sz2 * l)];   // en unidades del plano (y invertida)
            const toB = (d, l) => { const x = (wx * d + sx2 * l), z = (wz * d + sz2 * l); const c = Math.cos(-rot0), s2 = Math.sin(-rot0); return [(x * c - z * s2) / K, -(x * s2 + z * c) / K]; };
            const faceA = Math.atan2(-wz, wx) + rot0 - Math.PI / 2;
            if (b.puerto) { const [x, y] = toB(ds * K - 0.2, -5 * K); P2('astillero5', x, y, faceA, 1); occ(x, y, 3); }
            if (b.superastillero) { const [x, y] = toB(ds * K + 0.3, 6 * K); P2('superastillero', x, y, faceA, 1); occ(x, y, 4.6); }
            for (let k = 0; k < Math.min(5, 1 + (b.puerto || 0)); k++) { const [x, y] = toB(ds * K + (2 + r2() * 4) * K, (r2() - 0.5) * 16 * K); P2('barco', x, y, r2() * 6.28, 1); }
            if (b.coloso) { const [x, y] = toB(ds * K + 9 * K, 0); P2('pedestal', x, y, 0, 1); P2('coloso', x, y, faceA + Math.PI, 1, 1, 0.06 + 3.0 * K); for (const sg of [-1, 1]) for (let k = 0; k < 7; k++) { const t = k / 6, [ex, ey] = toB(ds * K + (1 + 7 * t) * K, sg * (13 - 10 * t) * K); P2('espigon', ex, ey, faceA + sg * 0.6, 1, 1.4); } } }
          // casas: plano de calles dentro del recinto (calles de la puerta a la plaza, ronda, callejas) y arrabales sobre los caminos que salen de las puertas
          { const V = IN.map(([x, y]) => rp(x * K * 0.97, -y * K * 0.97)), n = V.length, g0 = IN.reduce((bi, q, k) => (IN[k][1] + IN[(k + 1) % n][1]) < (IN[bi][1] + IN[(bi + 1) % n][1]) ? k : bi, 0);
            const P = rp(0, -3.0 * K), gates = [g0, (g0 + Math.round(n / 3)) % n, (g0 + Math.round(2 * n / 3)) % n];
            const mids = planStreets(V, gates, P, 0.4, 0.27);
            const ROut = (b.supermuro ? 14.2 : 12.5) * K, outOk = (x, z) => !pip(V, x, z) && !nearWall(V, x, z, 0.3) && Math.hypot(x, z) < ROut;
            for (const [k, m] of mids.entries()) { const l = Math.hypot(m[0], m[1]) || 1, ox = m[0] / l, oz = m[1] / l, e = Math.min(ROut, l + (k ? 1.4 : 2.2)), c = curve([m[0] + ox * 0.3, m[1] + oz * 0.3], [ox * e + oz * (r2() - 0.5) * 0.5, oz * e - ox * (r2() - 0.5) * 0.5], 0.12, 6);
              lay(c, 0.11); rows(c, 0.27, 0.4, 0.12, 0.2, outOk); }
            // arrabal en anillo entre la muralla y la supermuralla (si la hay)
            if (b.supermuro) { const R2 = IN.map(([x, y]) => rp(x * K * 1.32, -y * K * 1.32)); R2.push(R2[0]); lay(R2, 0.09); rows(R2, 0.27, 0.4, 0, 0, outOk); }
            if (lvW > 0) PAVE.push([gx, gy, b.supermuro ? IN.map(([x, y]) => rp(x * K * 1.72, -y * K * 1.72)) : V]); linkOut(V);
            if (LAY === 'thalyr') { const TR = ['roble_a', 'roble_b', 'alamo_a', 'alamo_b'].filter(q => ASSET[q]); for (let t = 0; t < 40 && TR.length; t++) { const a = r2() * 6.283, d = (2 + r2() * 6) * K, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 0.14) || !okLand(x, z, 0.1)) continue; put(TR[t % TR.length], x, z, r2() * 6, 0.6); placed.push([x, z, 0.12]); } } }
          // campos y molinos según granjas y talleres
          for (let k = 0; k < Math.min(4, 1 + (b.prod || 0)); k++) { const a = r2() * 6.283, [x, z] = rp(Math.cos(a) * (Rout + 6) * K, -Math.sin(a) * (Rout + 6) * K); fieldZone(x, z, Math.atan2(z, x) + (r2() - 0.5) * 0.5, 5, 4, 2.4 * K); }
          for (let k = 0, t = 0; k < Math.floor((b.prod || 0) / 2) && t < 100; t++) { const a = r2() * 6.283, d = Rout + 3 + r2() * 6, x = Math.cos(a) * d, y = Math.sin(a) * d; if (freeB(x, y, 1)) { P2('molino5', x, y, r2() * 6, 1.2); occ(x, y, 1); k++; } }
        } else if (!p.capital && LAY === 'marcas') {
          // villa de las Marcas: muralla ovalada con torres, puertas hacia los caminos, calles a la plaza de la iglesia, ciudadela en lo alto y arrabal fuera de la puerta
          planned = true; const varn = p.owner === 'varn', walled = varn || ((p.b || {}).muro || 0) > 0 || r2() < 0.6, Rr = 2.15 + r2() * 0.45 + (varn ? 0.2 : 0), N = 15, ph = r2() * 6, el = 0.78 + r2() * 0.18, ea = r2() * 3.14;
          const V = []; for (let k = 0; k < N; k++) { const a = k / N * 6.283 + ph, ca = Math.cos(a - ea), sa = Math.sin(a - ea); let r = Rr * (1 + 0.07 * Math.sin(2 * a + ph) + 0.05 * Math.sin(5 * a)) / Math.hypot(ca, sa / el);
            while (r > 0.7 && !(W2(Math.cos(a) * r, Math.sin(a) * r) > 0.17 && W2(Math.cos(a) * (r + 0.25), Math.sin(a) * (r + 0.25)) > 0.12 && steep(Math.cos(a) * r, Math.sin(a) * r, 0.2) < 0.2)) r -= 0.06; V.push([Math.cos(a) * r, Math.sin(a) * r]); }
          const edgeTo = (dx, dz, not) => { let bk = 0, bv = -9; for (let k = 0; k < N; k++) { if (not && not.includes(k)) continue; const mx = V[k][0] + V[(k + 1) % N][0], mz = V[k][1] + V[(k + 1) % N][1], c = (mx * dx + mz * dz) / (Math.hypot(mx, mz) || 1); if (c > bv) { bv = c; bk = k; } } return bk; };
          const g1 = edgeTo(ux, uz), g2 = edgeTo(-ux + vx * (r2() - 0.5), -uz + vz * (r2() - 0.5), [g1, (g1 + 1) % N, (g1 + N - 1) % N]); const gates = [g1, g2]; if (Rr > 1.65) gates.push(edgeTo(vx * (r2() < 0.5 ? 1 : -1), vz, [g1, g2]));
          if (walled) { for (let k = 0; k < N; k++) { const [x0, z0] = V[k], [x1, z1] = V[(k + 1) % N], L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rot = Math.atan2(-(z1 - z0), x1 - x0);
              if (gates.includes(k)) { put('puerta', mx, mz, rot, 0.42); const sl = (L - 0.46) / 2; if (sl > 0.08) { const ex = (x1 - x0) / L, ez = (z1 - z0) / L; put('muralla', x0 + ex * sl / 2, z0 + ez * sl / 2, rot, 0.42, sl / 0.42); put('muralla', x1 - ex * sl / 2, z1 - ez * sl / 2, rot, 0.42, sl / 0.42); }
                if (k === g1) { const l = Math.hypot(mx, mz); GATES.set(p.id, [gx + mx * (l + 0.45) / l * 1.15 / SC, gy + mz * (l + 0.45) / l * 1.15 / SC, gx, gy, Rr * 1.12 * 1.15 / SC]); } }
              else if (p.breach && (k === (g1 + (N >> 1)) % N || k === (g1 + (N >> 1) + 1) % N)) { const sl = L * 0.22; put('muralla', x0 + (x1 - x0) * 0.11, z0 + (z1 - z0) * 0.11, rot, 0.42, sl / 0.42); for (let t = 0; t < 3; t++) { const u = 0.35 + t * 0.22; put(['roca_a', 'roca_b', 'roca_c'][t], x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, k * 1.7 + t, 0.2 + 0.04 * t); } }   // muralla rota: tramo derrumbado con escombros
              else put('muralla', mx, mz, rot, 0.42, L / 0.42 * 1.04);
              put(k % 3 === 0 || varn ? 'torre' : 'torre_baja', x0, z0, r2() * 6, k % 3 === 0 || varn ? 0.3 : 0.34); placed.push([x0, z0, 0.2]);
              for (let t = 0; t <= 1; t += 0.12) placed.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 0.1]); } }
          // ciudadela en el punto más alto cerca del borde, lejos de las puertas
          let cb = null, ch = -1e9; for (let k = 0; k < N; k++) { if (gates.includes(k) || gates.includes((k + N - 1) % N)) continue; const x = V[k][0] * 0.7, z = V[k][1] * 0.7, h = W2(x, z); if (h > ch) { ch = h; cb = [x, z]; } }
          if (cb) { put('torreon', cb[0], cb[1], face(-cb[0], -cb[1]), varn ? 0.5 : 0.42); placed.push([cb[0], cb[1], varn ? 0.5 : 0.42]); if (varn) for (const sg of [-1, 1]) { const tx = cb[0] - cb[1] * 0.25 * sg, tz = cb[1] + cb[0] * 0.25 * sg; put('torre', tx, tz, 0, 0.3); placed.push([tx, tz, 0.15]); } window.__kp = cb; }
          const P = [(r2() - 0.5) * 0.3 - (cb ? cb[0] * 0.2 : 0), (r2() - 0.5) * 0.3 - (cb ? cb[1] * 0.2 : 0)];
          plaza(P[0] + 0.12, P[1] + 0.1); put('capilla', P[0] - 0.32, P[1] - 0.26, face(0.32, 0.26), 0.42); placed.push([P[0] - 0.32, P[1] - 0.26, 0.42]);
          const ins = (x, z) => pip(V, x, z) && !nearWall(V, x, z, 0.2);
          bldNear('lonja', 1.5, P[0] + 0.5, P[1] - 0.3, face(-0.5, 0.3), ins); bldNear('hospital5', 1.4, P[0] - 0.7, P[1] + 0.6, r2() * 6, ins);
          for (const nm of ['e_almacen', 'e_talleres']) { const m = V[g1], q = V[(g1 + 1) % N]; bldNear(nm, 1.5, (m[0] + q[0]) * 0.33 + (r2() - 0.5) * 0.5, (m[1] + q[1]) * 0.33 + (r2() - 0.5) * 0.5, face(-m[0], -m[1]), ins); }
          const mids = planStreets(V, gates, P, varn ? 0.38 : 0.4, 0.27);
          // fuera de la muralla: arrabal sobre el camino de la puerta principal, cuartel y establos junto a otra puerta, campos alrededor
          const g = mids[0], gl = Math.hypot(g[0], g[1]), ox = g[0] / gl, oz = g[1] / gl, arr = curve([g[0] + ox * 0.25, g[1] + oz * 0.25], [g[0] + ox * 1.9 + vx * (r2() - 0.5) * 0.6, g[1] + oz * 1.9 + vz * (r2() - 0.5) * 0.6], 0.15, 5);
          lay(arr, 0.11); rows(arr, 0.27, 0.4, 0.15, 0.3, (x, z) => !pip(V, x, z) && !nearWall(V, x, z, 0.25));
          const g2m = mids[1] || mids[0], g2l = Math.hypot(g2m[0], g2m[1]); for (const [nm, r] of [['cuartel5', 1.9], ['establo5', 1.9], ['atalaya', 0.6]]) bldNear(nm, r, g2m[0] / g2l * (g2l + 0.75) + (r2() - 0.5) * 0.8, g2m[1] / g2l * (g2l + 0.75) + (r2() - 0.5) * 0.8, face(-g2m[0], -g2m[1]), (x, z) => !pip(V, x, z) && !nearWall(V, x, z, 0.5));
          { const outW = (x, z) => !pip(V, x, z) && !nearWall(V, x, z, 0.45); const a0 = Math.atan2(-uz, -ux) + (r2() - 0.5) * 1.2; fieldZone(Math.cos(a0) * (Rr + 1.7), Math.sin(a0) * (Rr + 1.7), a0 + (r2() - 0.5) * 0.5, 4, 3, 0.62, outW); const a1 = a0 + (r2() < 0.5 ? 1 : -1) * (1.3 + r2() * 0.6); fieldZone(Math.cos(a1) * (Rr + 1.5), Math.sin(a1) * (Rr + 1.5), a1, 3, 3, 0.58, outW); }
          if (walled) PAVE.push([gx, gy, V]); linkOut(V);
        } else if (!p.capital && (LAY === 'myrr' || LAY === 'umbral' || LAY === 'durn' || LAY === 'thalyr')) {
          // villas con plano según la raza (como las planimetrías antiguas): Myrr = muralla poligonal con alcazaba y zoco, Umbral = empalizada en estrella con campamento,
          // Durnkin = fortaleza en la roca con terrazas ladera abajo, Thalyr = sin muralla, calles curvas alrededor del gran árbol
          planned = true; const ins0 = V => (x, z) => pip(V, x, z) && !nearWall(V, x, z, 0.2);
          const polyV = (N, R, rf, cx, cz) => { const V = []; for (let k = 0; k < N; k++) { const a = k / N * 6.283 + (cx || 0) * 0 + R * 0; let r = rf(a, k);
              const ox = cx || 0, oz = cz || 0; while (r > 0.6 && !(W2(ox + Math.cos(a) * r, oz + Math.sin(a) * r) > 0.17 && W2(ox + Math.cos(a) * (r + 0.25), oz + Math.sin(a) * (r + 0.25)) > 0.12 && steep(ox + Math.cos(a) * r, oz + Math.sin(a) * r, 0.2) < 0.22)) r -= 0.06; V.push([ox + Math.cos(a) * r, oz + Math.sin(a) * r]); } return V; };
          const edgeTo = (V, dx, dz, not, cx, cz) => { let bk = 0, bv = -9; const N = V.length; for (let k = 0; k < N; k++) { if (not && not.includes(k)) continue; const mx = (V[k][0] + V[(k + 1) % N][0]) / 2 - (cx || 0), mz = (V[k][1] + V[(k + 1) % N][1]) / 2 - (cz || 0), c = (mx * dx + mz * dz) / (Math.hypot(mx, mz) || 1); if (c > bv) { bv = c; bk = k; } } return bk; };
          // muralla sobre el polígono V: tramos, puertas en los lados de gates, torres en los vértices (tw(k) -> [nombre, escala] o null)
          const wallUp = (V, gates, ws, tw, mat, cx, cz, R, main, ruin) => { const N = V.length, g0 = main >= 0 ? main : gates[0] || 0, BRK = p.breach && main !== -1 ? [(g0 + (N >> 1)) % N, (g0 + (N >> 1) + 1) % N] : []; for (let k = 0; k < N; k++) { const [x0, z0] = V[k], [x1, z1] = V[(k + 1) % N], L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rot = Math.atan2(-(z1 - z0), x1 - x0);
              if (p.breach && BRK.includes(k) && !gates.includes(k)) { put('muralla', x0 + (x1 - x0) * 0.11, z0 + (z1 - z0) * 0.11, rot, ws, L * 0.22 / ws, mat); for (let t = 0; t < 3; t++) { const u = 0.35 + t * 0.22; put(['roca_a', 'roca_b', 'roca_c'][t], x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, k * 1.7 + t, ws * 0.5 + 0.04 * t); } const t2 = tw(k); if (t2) { put(t2[0], x0, z0, r2() * 6, t2[1], 1, mat); placed.push([x0, z0, 0.2]); } for (let q = 0; q <= 1; q += 0.12) placed.push([x0 + (x1 - x0) * q, z0 + (z1 - z0) * q, 0.1]); continue; }   // muralla rota: tramo derrumbado frente a la puerta principal, con escombros
              if (ruin && !gates.includes(k) && r2() < ruin) { for (let t = 0; t < 3; t++) { const u = 0.2 + t * 0.3 + (r2() - 0.5) * 0.1; put(['roca_a', 'roca_b', 'roca_c'][t % 3], x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, r2() * 6, 0.18 + r2() * 0.1); } const sl = L * (0.15 + r2() * 0.2); put('muralla', x0 + (x1 - x0) * sl / L / 2, z0 + (z1 - z0) * sl / L / 2, rot, ws, sl / ws, mat); const t2 = tw(k); if (t2) put(t2[0], x0, z0, r2() * 6, t2[1], 1, mat); continue; }   // tramo derrumbado: escombros
              if (gates.includes(k)) { put('puerta', mx, mz, rot, ws, 1, mat); const sl = (L - ws * 1.1) / 2; if (sl > 0.08) { const ex = (x1 - x0) / L, ez = (z1 - z0) / L; put('muralla', x0 + ex * sl / 2, z0 + ez * sl / 2, rot, ws, sl / ws, mat); put('muralla', x1 - ex * sl / 2, z1 - ez * sl / 2, rot, ws, sl / ws, mat); }
                if (k === main) { const ox = mx - (cx || 0), oz = mz - (cz || 0), l = Math.hypot(ox, oz) || 1; GATES.set(p.id, [gx + (mx + ox / l * 0.45) * 1.15 / SC, gy + (mz + oz / l * 0.45) * 1.15 / SC, gx + (cx || 0) * 1.15 / SC, gy + (cz || 0) * 1.15 / SC, R * 1.12 * 1.15 / SC]); } }
              else put('muralla', mx, mz, rot, ws, L / ws * 1.04, mat);
              const t = tw(k); if (t) { put(t[0], x0, z0, r2() * 6, t[1], 1, mat); placed.push([x0, z0, 0.2]); }
              for (let s = 0; s <= 1; s += 0.12) placed.push([x0 + (x1 - x0) * s, z0 + (z1 - z0) * s, 0.1]); } };
          const outF = (V, m) => (x, z) => !pip(V, x, z) && !nearWall(V, x, z, m || 0.45);
          if (LAY === 'myrr') {
            // ciudad del desierto: muralla poligonal casi rectangular con torres cuadradas, alcazaba amurallada en la esquina alta (o junto al mar), zoco de callejas
            const N = 8, ph = r2() * 6.283, Rr = 2.1 + r2() * 0.4, el = 0.72 + r2() * 0.2;
            const V = polyV(N, Rr, (a) => { const b = a + ph, sq = 1 / Math.max(Math.abs(Math.cos(b)), Math.abs(Math.sin(b)) / el); return Rr * Math.min(1.25, sq * 0.82) * (0.94 + r2() * 0.12); });
            const g1 = edgeTo(V, ux, uz), g2 = edgeTo(V, -ux, -uz, [g1, (g1 + 1) % N, (g1 + N - 1) % N]), gates = [g1, g2];
            wallUp(V, gates, 0.42, k => ['torre_baja', 0.36], undefined, 0, 0, Rr, g1);
            // alcazaba: vértice más alto lejos de las puertas, con su propio recinto
            let ak = -1, ah = -1e9; for (let k = 0; k < N; k++) { if (gates.includes(k) || gates.includes((k + N - 1) % N)) continue; const h = W2(V[k][0], V[k][1]) + (coast ? 0.3 * (V[k][0] * wx + V[k][1] * wz) / Rr : 0); if (h > ah) { ah = h; ak = k; } }
            let AV = null; if (ak >= 0) { const c = [V[ak][0] * 0.72, V[ak][1] * 0.72], ar = 0.62, a0 = Math.atan2(c[1], c[0]) + Math.PI / 4; AV = [0, 1, 2, 3].map(i => [c[0] + Math.cos(a0 + i * Math.PI / 2) * ar, c[1] + Math.sin(a0 + i * Math.PI / 2) * ar]);
              const ag = edgeTo(AV, -c[0], -c[1], null, c[0], c[1]); wallUp(AV, [ag], 0.34, () => ['torre_baja', 0.32], undefined, c[0], c[1], ar, -1); put('torreon', c[0], c[1], face(-c[0], -c[1]), 0.44); placed.push([c[0], c[1], 0.62]); }
            const P = [(r2() - 0.5) * 0.4, (r2() - 0.5) * 0.4], ins = (x, z) => ins0(V)(x, z) && !(AV && (pip(AV, x, z) || nearWall(AV, x, z, 0.2)));
            plaza(P[0], P[1]); bldNear('lonja', 1.5, P[0] + 0.45, P[1] + 0.25, r2() * 6, ins); bldNear('capilla', 1.2, P[0] - 0.4, P[1] - 0.3, r2() * 6, ins);
            for (const nm of ['e_almacen', 'e_talleres', 'hospital5']) bldNear(nm, 1.4, (r2() - 0.5) * Rr, (r2() - 0.5) * Rr, r2() * 6, ins);
            const mids = planStreets(V, gates, P, 0.36, 0.24);
            // zoco: callejas cortas y quebradas que se meten entre las manzanas
            for (let t = 0; t < 10; t++) { const a = r2() * 6.283, d = 0.4 + r2() * Rr * 0.5, s = [P[0] + Math.cos(a) * d, P[1] + Math.sin(a) * d]; if (!ins(s[0], s[1])) continue; const b = a + (r2() - 0.5) * 2, e = [s[0] + Math.cos(b) * 0.6, s[1] + Math.sin(b) * 0.6]; if (!ins(e[0], e[1])) continue; const c = [s, [(s[0] + e[0]) / 2 + (r2() - 0.5) * 0.2, (s[1] + e[1]) / 2 + (r2() - 0.5) * 0.2], e]; lay(c, 0.06); rows(c, 0.2, 0.34, 0.05, 0.05, ins); }
            const g2m = mids[1] || mids[0], gl = Math.hypot(g2m[0], g2m[1]); for (const [nm, r] of [['cuartel5', 1.9], ['establo5', 1.9]]) bldNear(nm, r, g2m[0] / gl * (gl + 0.8) + (r2() - 0.5) * 0.8, g2m[1] / gl * (gl + 0.8) + (r2() - 0.5) * 0.8, face(-g2m[0], -g2m[1]), outF(V, 0.5));
            { const a0 = Math.atan2(-uz, -ux) + (r2() - 0.5); fieldZone(Math.cos(a0) * (Rr + 1.6), Math.sin(a0) * (Rr + 1.6), a0, 4, 3, 0.55, outF(V)); }
            PAVE.push([gx, gy, V]); linkOut(V);
          } else if (LAY === 'umbral') {
            // campamento de la Ceniza: empalizada en estrella con torres en las puntas, fortaleza negra al centro, chozas sin orden
            const N = 14, Rr = 2.0 + r2() * 0.4, ph = r2() * 6.283;
            const V = polyV(N, Rr, (a, k) => Rr * (k % 2 ? 0.74 : 1.06) * (0.95 + r2() * 0.1)).map(([x, z]) => [x * Math.cos(ph) - z * Math.sin(ph), x * Math.sin(ph) + z * Math.cos(ph)]);
            const g1 = edgeTo(V, ux, uz), g2 = edgeTo(V, -ux, -uz, [g1, (g1 + 1) % N, (g1 + N - 1) % N]), gates = [g1, g2];
            wallUp(V, gates, 0.36, k => k % 2 ? null : ['torre_baja', 0.3], undefined, 0, 0, Rr, g1, 0.22);
            put('torreon', 0, 0, r2() * 6, 0.5); placed.push([0, 0, 0.55]); for (let k = 0; k < 3; k++) { const a = k * 2.09 + r2(), x = Math.cos(a) * 0.55, z = Math.sin(a) * 0.55; put('torre', x, z, 0, 0.3); placed.push([x, z, 0.16]); }
            const ins = ins0(V); for (const g of gates) { const m = [(V[g][0] + V[(g + 1) % N][0]) / 2, (V[g][1] + V[(g + 1) % N][1]) / 2]; const c = curve(m, [m[0] * 0.25, m[1] * 0.25], 0.18, 5); lay(c, 0.1); rows(c, 0.24, 0.34, 0.1, 0.1, ins); }
            for (const nm of ['cuartel5', 'establo5', 'e_almacen', 'e_talleres']) bldNear(nm, 1.6, (r2() - 0.5) * Rr * 1.2, (r2() - 0.5) * Rr * 1.2, r2() * 6, ins);
            for (let t = 0; t < 160; t++) { const x = (r2() - 0.5) * Rr * 2.2, z = (r2() - 0.5) * Rr * 2.2; if (!ins(x, z) || r2() < 0.3) continue; rowHouse(x, z, r2() * 6.283, 0.34); }
            PAVE.push([gx, gy, V]); linkOut(V);
          } else if (LAY === 'durn') {
            // fortaleza enana en lo alto: recinto pequeño y macizo en la cima, casas en terrazas (arcos) ladera abajo, camino en zigzag hasta la puerta
            let C = [0, 0], hb = -1e9; for (let t = 0; t < 60; t++) { const a = r2() * 6.283, d = r2() * 1.4, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!okLand(x, z, 0.5)) continue; const h = W2(x, z); if (h > hb) { hb = h; C = [x, z]; } }
            let dx = 0, dz = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, h = W2(C[0] + Math.cos(a) * 1.5, C[1] + Math.sin(a) * 1.5); dx -= Math.cos(a) * h; dz -= Math.sin(a) * h; } { const l = Math.hypot(dx, dz); if (l < 1e-3) { dx = ux; dz = uz; } else { dx /= l; dz /= l; } }
            const R0 = 0.95, V = polyV(8, R0, () => R0 * (0.92 + r2() * 0.16), C[0], C[1]), g1 = edgeTo(V, dx, dz, null, C[0], C[1]);
            wallUp(V, [g1], 0.46, () => ['torre', 0.36], undefined, C[0], C[1], 2.6, g1); put('torreon', C[0] - dx * 0.15, C[1] - dz * 0.15, face(dx, dz), 0.52); placed.push([C[0], C[1], 0.62]);
            const da = Math.atan2(dz, dx), arcs = []; for (const [r, sp] of [[1.45, 1.1 + r2() * 0.5], [2.0, 1.2 + r2() * 0.6], [2.6, 0.9 + r2() * 0.7]]) { const pts = [], ph = r2() * 6, a0 = da + (r2() - 0.5) * 0.6; for (let k = 0; k <= 10; k++) { const a = a0 - sp + 2 * sp * k / 10, rr = r * (1 + 0.09 * Math.sin(a * 3 + ph) + 0.05 * Math.sin(a * 7 + ph * 2)); pts.push([C[0] + Math.cos(a) * rr, C[1] + Math.sin(a) * rr]); } arcs.push(pts); lay(pts, 0.1); rows(pts, 0.25, 0.37, 0.1, 0.1, (x, z) => outF(V, 0.35)(x, z) && okLand(x, z, 0.12) && r2() > 0.3); }
            // escalera / zigzag que une las terrazas con la puerta
            const zz = [[(V[g1][0] + V[(g1 + 1) % 8][0]) / 2, (V[g1][1] + V[(g1 + 1) % 8][1]) / 2]]; arcs.forEach((a, i) => zz.push(a[i % 2 ? 4 : 6])); lay(zz, 0.1);
            for (const nm of ['e_talleres', 'e_almacen', 'cuartel5', 'establo5', 'hospital5']) bldNear(nm, 1.5, C[0] + dx * (1.7 + r2() * 1.2) + (r2() - 0.5) * 1.6, C[1] + dz * (1.7 + r2() * 1.2) + (r2() - 0.5) * 1.6, face(-dx, -dz), outF(V, 0.4));
            { const a0 = da + (r2() - 0.5) * 0.8; fieldZone(C[0] + Math.cos(a0) * 3.9, C[1] + Math.sin(a0) * 3.9, a0, 3, 3, 0.55); }
            PAVE.push([gx, gy, V]); linkOut(V);
          } else {
            // ciudad élfica: sin muralla, el gran árbol y el santuario al centro, calles en espiral y anillos curvos, casas sueltas entre árboles
            const T = 'roble_a' in ASSET ? 'roble_a' : (ASSET.roble_b ? 'roble_b' : null); if (T) { put(T, 0, 0, r2() * 6, 1.45); } placed.push([0, 0, 0.6]);
            bldNear('e_santuario', 1.2, 0.95, 0.2, face(-1, 0)); plaza(-0.7, 0.5);
            const NS = 4, rot0 = r2() * 6.283, tw = r2() < 0.5 ? 1 : -1, arms = [];
            for (let s = 0; s < NS; s++) { const pts = []; for (let k = 0; k <= 9; k++) { const t = k / 9, a = rot0 + s / NS * 6.283 + tw * t * 1.9, r = 0.7 + t * 2.3; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } arms.push(pts); lay(pts, 0.09); }
            for (const R of [1.35, 2.2]) { const pts = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.283, r = R * (1 + 0.06 * Math.sin(3 * a + rot0)); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } lay(pts, 0.07); arms.push(pts); }
            const okT = (x, z) => okLand(x, z, 0.12) && Math.hypot(x, z) > 0.75; let gi = 0;
            for (const a of arms) { rows(a, 0.25, 0.36, 0.15, 0.1, (x, z) => okT(x, z) && r2() > 0.55); }
            const TR = ['roble_a', 'roble_b', 'roble_c', 'alamo_a', 'alamo_b'].filter(n => ASSET[n]); for (let t = 0; t < 70 && TR.length; t++) { const a = r2() * 6.283, d = 0.9 + r2() * 2.4, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 0.14) || !okLand(x, z, 0.1)) continue; put(TR[Math.floor(r2() * TR.length)], x, z, r2() * 6, 0.55 + r2() * 0.35); placed.push([x, z, 0.12]); gi++; }
            for (const nm of ['lonja', 'e_almacen', 'e_talleres', 'hospital5', 'establo5']) bld(nm, 1.4, 1.2, 3.2);
            { const a0 = r2() * 6.283; fieldZone(Math.cos(a0) * 3.9, Math.sin(a0) * 3.9, a0, 3, 3, 0.58); }
          }
        } else if (p.capital) {
          // muralla con forma propia (polígono irregular), torres en las esquinas y puerta hacia el camino
          const N = 10, ph = r2() * 6, ph2 = r2() * 6, Rw = a => 1.55 * (1 + 0.16 * Math.sin(3 * a + ph) + 0.08 * Math.sin(5 * a + ph2));
          const V2 = []; for (let k = 0; k < N; k++) { const a = k / N * 6.283; let r = Rw(a); while (r > 0.7 && !(W2(Math.cos(a) * r, Math.sin(a) * r) > 0.17 && W2(Math.cos(a) * (r + 0.25), Math.sin(a) * (r + 0.25)) > 0.12)) r -= 0.06; V2.push([Math.cos(a) * r, Math.sin(a) * r, a, r]); }
          let gate = 0, gb = -9; for (let k = 0; k < N; k++) { const [x0, z0] = V2[k], [x1, z1] = V2[(k + 1) % N], c = ((x0 + x1) * ux + (z0 + z1) * uz) / Math.hypot(x0 + x1, z0 + z1); if (c > gb) { gb = c; gate = k; } }
          for (let k = 0; k < N; k++) { const [x0, z0] = V2[k], [x1, z1] = V2[(k + 1) % N], L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rot = Math.atan2(-(z1 - z0), x1 - x0);
            if (k === gate) { put('puerta', mx, mz, rot, 0.55); { const l = Math.hypot(mx, mz); const rM = Math.max(...V2.map(v => v[3])); GATES.set(p.id, [gx + mx * (l + 0.5) / l * 1.15 / SC, gy + mz * (l + 0.5) / l * 1.15 / SC, gx, gy, rM * 1.08 * 1.15 / SC]); } const sl = (L - 0.6) / 2; if (sl > 0.1) { const ex = (x1 - x0) / L, ez = (z1 - z0) / L; put('muralla', x0 + ex * sl / 2, z0 + ez * sl / 2, rot, 0.55, sl / 0.55); put('muralla', x1 - ex * sl / 2, z1 - ez * sl / 2, rot, 0.55, sl / 0.55); } }
            else if (p.breach && (k === (gate + (N >> 1)) % N || k === (gate + (N >> 1) + 1) % N)) { put('muralla', x0 + (x1 - x0) * 0.11, z0 + (z1 - z0) * 0.11, rot, 0.55, L * 0.22 / 0.55); for (let t = 0; t < 3; t++) { const u = 0.35 + t * 0.22; put(['roca_a', 'roca_b', 'roca_c'][t], x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, k * 1.7 + t, 0.24 + 0.05 * t); } }   // muralla rota: tramo derrumbado con escombros
            else put('muralla', mx, mz, rot, 0.55, L / 0.55 * 1.04);
            put(k % 3 === 0 ? 'torre' : 'torre_baja', x0, z0, r2() * 6, k % 3 === 0 ? 0.42 : 0.48); placed.push([x0, z0, 0.25]); }
          for (let k = 0; k < N; k++) { const [x0, z0] = V2[k], [x1, z1] = V2[(k + 1) % N]; for (let t = 0; t <= 1; t += 0.2) placed.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 0.12]); }
          let kx = -ux * 0.35 + vx * (r2() - 0.5) * 0.4, kz = -uz * 0.35 + vz * (r2() - 0.5) * 0.4; if (!(W2(kx, kz) > 0.3)) { kx = ux * 0.2; kz = uz * 0.2; } put('torreon', kx, kz, face(ux, uz), 0.6); window.__kp = [kx, kz]; placed.push([kx, kz, 0.72]);
          const gx0 = (V2[gate][0] + V2[(gate + 1) % N][0]) / 2, gz0 = (V2[gate][1] + V2[(gate + 1) % N][1]) / 2, gr = Math.hypot(gx0, gz0);
          street(kx, kz, gx0, gz0, 0.22);
          for (let t = 0.75; t < gr - 0.3; t += 0.55) for (const sd of [-1, 1]) house1(ux * t + vx * sd * 0.42, uz * t + vz * sd * 0.42, face(-vx * sd, -vz * sd), 0.36);
          const inside = (x, z) => { let a = Math.atan2(z, x); if (a < 0) a += 6.283; const k = Math.floor(a / 6.283 * N) % N, f = a / 6.283 * N - Math.floor(a / 6.283 * N), r = V2[k][3] * (1 - f) + V2[(k + 1) % N][3] * f; return Math.hypot(x, z) < r - 0.3; };
          for (let k = 0, t = 0; k < 9 && t < 200; t++) { const a = r2() * 6.283, d = 0.6 + r2() * 1.1, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inside(x, z) && house1(x, z, face(-x, -z) + (r2() < 0.5 ? 0 : Math.PI / 2), 0.34)) k++; }
          plaza(ux * 0.55 + vx * 0.5, uz * 0.55 + vz * 0.5);
          // arrabal sobre el camino, fuera de la puerta, y unas granjas sueltas
          calle(gr + 0.5, gr + 3.0, 0.44, 0.5, 0.18);
          put('capilla', ux * (gr + 1.4) - vx * 1.1, uz * (gr + 1.4) - vz * 1.1, face(vx, vz), 0.42); placed.push([ux * (gr + 1.4) - vx * 1.1, uz * (gr + 1.4) - vz * 1.1, 0.45]);
          for (let k = 0, t = 0; k < 6 && t < 120; t++) { const a = r2() * 6.283, d = Rw(a) + 0.7 + r2() * 1.6, x = Math.cos(a) * d, z = Math.sin(a) * d; if (house1(x, z, r2() * 6.28, 0.44)) k++; }
        } else if (coast) {
          // puerto: hileras frente al agua y un muelle
          const ds = shoreAt(0, 0, wx, wz), sx2 = -wz, sz2 = wx;
          // hileras que siguen la curva de la orilla
          for (const [back, sc] of [[0.45, 0.44], [1.1, 0.42]]) for (let t = -1.9; t <= 1.9; t += 0.58 + r2() * 0.06) { if (r2() < 0.15) continue;
            const ox = sx2 * t, oz = sz2 * t, d = shoreAt(ox, oz, wx, wz); if (d > 2.7) continue; house1(ox + wx * (d - back), oz + wz * (d - back), face(wx, wz), sc); }
          const sp = []; for (let t = -2.1; t <= 2.11; t += 0.35) { const ox = sx2 * t, oz = sz2 * t, d = Math.min(2.7, shoreAt(ox, oz, wx, wz)); sp.push([ox + wx * (d - 0.83), oz + wz * (d - 0.83)]); }
          for (let k = 1; k < sp.length; k++) street(sp[k - 1][0], sp[k - 1][1], sp[k][0], sp[k][1], 0.17);
          put('muelle', wx * (ds + 0.05) + sx2 * 0.4, wz * (ds + 0.05) + sz2 * 0.4, face(wx, wz), 0.6, 1, null, 0.05);
          const cx2 = wx * (ds - 2.0) + sx2 * (r2() - 0.5) * 1.6, cz2 = wz * (ds - 2.0) + sz2 * (r2() - 0.5) * 1.6; put('capilla', cx2, cz2, face(wx, wz), 0.42); placed.push([cx2, cz2, 0.45]);
          street(cx2 + wx * 0.4, cz2 + wz * 0.4, wx * (ds - 0.83), wz * (ds - 0.83), 0.15);
          for (let k = 0, t = 0; k < 4 && t < 80; t++) { const a = r2() * 6.283, d = 1.2 + r2() * 1.2, x = Math.cos(a) * d, z = Math.sin(a) * d; if (x * wx + z * wz < ds - 1.6 && house1(x, z, r2() * 6.28, 0.42)) k++; }
        } else if (hilly) {
          // pueblo apiñado: la torre en lo alto, casas alrededor siguiendo dos direcciones dominantes
          let bx = 0, bz = 0, bh = -1e9; for (let k = 0; k < 24; k++) { const a = r2() * 6.283, d = r2() * 1.2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = W2(x, z); if (h > bh) { bh = h; bx = x; bz = z; } }
          put('torre', bx, bz, r2() * 6, 0.52); placed.push([bx, bz, 0.35]); plaza(bx + 0.5, bz + 0.3);
          const a0 = r2() * 6.28; for (let k = 0, t = 0; k < 13 && t < 300; t++) { const a = r2() * 6.283, d = 0.45 + Math.sqrt(r2()) * 1.7, x = bx + Math.cos(a) * d, z = bz + Math.sin(a) * d; if (house1(x, z, a0 + (r2() < 0.5 ? 0 : Math.PI / 2), 0.42)) k++; }
        } else if (p.id % 2) {
          // pueblo de calle: se estira sobre el camino
          calle(-2.2, 2.2, 0.44, 0.5, 0.12); put('capilla', ux * 0 + vx * 1.15, uz * 0 + vz * 1.15, face(-vx, -vz), 0.42); placed.push([vx * 1.15, vz * 1.15, 0.5]); plaza(-vx * 0.0 + ux * 1.0, uz * 1.0);
        } else {
          // damero: calle principal y una transversal, manzanas alineadas
          street(-ux * 2, -uz * 2, ux * 2, uz * 2, 0.2); street(-vx * 1.7, -vz * 1.7, vx * 1.7, vz * 1.7, 0.18); plaza(ux * 0.3 + vx * 0.3, uz * 0.3 + vz * 0.3);
          for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const s1 = i * 0.6, s2 = j * 0.62; if (Math.abs(s1) < 0.35 || Math.abs(s2) < 0.3 || r2() < 0.18) continue;
            const x = ux * s1 + vx * s2, z = uz * s1 + vz * s2, toMain = Math.abs(s2) < Math.abs(s1) * 0.9; house1(x, z, toMain ? face(-vx * Math.sign(s2), -vz * Math.sign(s2)) : face(-ux * Math.sign(s1), -uz * Math.sign(s1)), 0.42); }
          put('capilla', -ux * 1.35 - vx * 1.35, -uz * 1.35 - vz * 1.35, face(ux, uz), 0.42);
        }
        if (!RESP && ASSET.e_almacen && !planned && !(p.capital && p.owner === 'aldric' && window.CAPMAX !== false)) { const c0 = p.capital ? 2.6 : 1.3, c1 = p.capital ? 4.2 : 3.4; const want = [['lonja', 1.6], ['cuartel5', 1.9], ['establo5', 1.9], ['hospital5', 1.5], ['e_almacen', 1.6], ['e_talleres', 1.6], ['atalaya', 0.6]];
          for (const [nm, r] of want) if (!(p.capital && nm === 'lonja' && (p.b || {}).mercado)) bld(nm, r, c0, c1, 90);
          if (coast) { const d = shoreAt(0, 0, wx, wz), sx2 = -wz, sz2 = wx, l = (r2() < 0.5 ? -1 : 1) * 1.4; put('astillero5', wx * (d - 0.1) + sx2 * l, wz * (d - 0.1) + sz2 * l, Math.atan2(-wz, wx) - Math.PI / 2, KB); } }
        if (planned && coast) { const d = shoreAt(0, 0, wx, wz), sx2 = -wz, sz2 = wx, l = (r2() < 0.5 ? -1 : 1) * 1.4; put('astillero5', wx * (d - 0.1) + sx2 * l, wz * (d - 0.1) + sz2 * l, Math.atan2(-wz, wx) - Math.PI / 2, KB); }
        if (!RESP && !planned) { const extra = 2 + Math.floor(r2() * 5); for (let k = 0, t = 0; k < extra && t < 120; t++) { const a = r2() * 6.283, d = (p.capital ? 3.2 : 1.9) + r2() * 1.6; if (house1(Math.cos(a) * d, Math.sin(a) * d, r2() * 6.28, 0.42)) k++; } }
        if (!RESP && !planned && !p.capital && nH < 6) { const a0 = r2() * 6.28; for (let t = 0; nH < 8 && t < 300; t++) { const a = r2() * 6.283, d = 0.4 + Math.sqrt(r2()) * 2.2; house1(Math.cos(a) * d, Math.sin(a) * d, a0 + (r2() < 0.5 ? 0 : Math.PI / 2), 0.42); } }
        // calles de tierra dentro del pueblo
        if (strips.length && window.ROADTEX3D) { const pos = [], uv = [], idx = []; let vo = 0;
          for (const [x0, z0, x1, z1, w] of strips) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 0.12)), tx = (x1 - x0) / L, tz = (z1 - z0) / L;
            for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
              for (const sg of [-1, 1]) { const qx = x - tz * w * sg, qz = z + tx * w * sg; pos.push(qx, Math.max(0.14, W2(qx, qz), W2(x, z), W2(qx + tx * 0.12, qz + tz * 0.12), W2(qx - tx * 0.12, qz - tz * 0.12)) - base + 0.05, qz); uv.push(sg < 0 ? 0 : 1, t * L * 1.5); }
              if (k) { const o = vo + (k - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } } vo += (n + 1) * 2; }
          const sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg2.setIndex(idx); sg2.computeVertexNormals();
          const stM = window.__stM || (window.__stM = (() => { return new THREE.MeshStandardMaterial({ map: softRoadTex(), color: 0xb0a48c, roughness: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); })());
          const sm = new THREE.Mesh(sg2, stM); sm.receiveShadow = true; sm.userData.street = 1; window.__streets = (window.__streets || []).concat([sm]); }
        const g = new THREE.Group();
        for (const [k, [mat, list]] of buckets) { const mg = BGU.mergeBufferGeometries(list); if (!mg) { console.log('merge fail', mat.name); continue; } const gm = new THREE.Mesh(mg, mat); gm.castShadow = gm.receiveShadow = true; g.add(gm); }
        for (const sm of (window.__streets || [])) g.add(sm); window.__streets = [];
        for (const [SP, x, y, z, sc] of sprs) { const [m, d] = sprM(SP[0]), I = SPRI[SP[0]], w = SP[1] * sc / SP[2], h = w * I[2] / I[1];
          const pg = new THREE.PlaneGeometry(w, h); pg.translate(0, h / 2 - h * 0.06, 0); const ms = new THREE.Mesh(pg, m); ms.customDepthMaterial = d; ms.castShadow = true; ms.receiveShadow = false;
          ms.position.set(x, y, z); ms.rotation.order = 'YXZ'; g.add(ms); window.__spr.push(ms); }
        if (p.capital) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ color: new THREE.Color(...F[p.owner].rgb.map(v => v / 255)), side: THREE.DoubleSide })); fl.position.set((window.__kp || [0])[0] + 0.21, ASSET.palacio ? 10.2 * 0.27 : 1.72, (window.__kp || [0, 0])[1]); fl.userData.flag = true; g.add(fl); }
        g.position.set((gx - NX / 2) * SC, base, (gy - NY / 2) * SC); g.scale.setScalar(1.15); if (!RESP) (window.__towns = window.__towns || []).push({ x: g.position.x, z: g.position.z, y: base, aldric: p.capital && p.owner === 'aldric', c: coast, t: p.capital ? 'capital' : coast ? 'puerto' : hilly ? 'colina' : p.id % 2 ? 'calle' : 'damero', r: RACE }); g.userData.cr = p.capital ? 7 : 4.5; g.userData.pid = p.id; scene.add(g); groups.push(g);
      } }; LIVE.occ0 = OCC ? OCC.slice() : null; provLoop(state.provs); LIVE.provLoop = provLoop;
    }
      // explanadas con la forma de cada edificio: el suelo se nivela justo bajo su huella (rectángulo girado) y se funde en 1,5 muestras
      if (FP.length) { const H = terrain.geometry.userData.H, idg = terrain.geometry.userData.idg;
        for (const [gx, gy, x, z, rot, bx, bz, yw] of FP) { const cx = gx + x * 1.15 / SC, cy = gy + z * 1.15 / SC, hx = bx * 1.15 / SC, hz = bz * 1.15 / SC, m = 1.5, Rr = Math.hypot(hx, hz) + m, c = Math.cos(rot), sn = Math.sin(rot), tg = yw / HS - 0.004;
          for (let j = Math.max(0, Math.floor(cy - Rr)); j <= Math.min(NY - 1, Math.ceil(cy + Rr)); j++) for (let i = Math.max(0, Math.floor(cx - Rr)); i <= Math.min(NX - 1, Math.ceil(cx + Rr)); i++) { const k = j * NX + i; if (idg[k] < 0) continue;
            const dx = i - cx, dz = j - cy, u = Math.abs(dx * c - dz * sn) - hx, w = Math.abs(dx * sn + dz * c) - hz, e = Math.hypot(Math.max(0, u), Math.max(0, w)); if (e >= m) continue;
            const t = 1 - e / m; H[k] = mix(H[k], tg, t * t * (3 - 2 * t)); } }
        const pos = terrain.geometry.attributes.position; for (let k = 0; k < NX * NY; k++) pos.setY(k, H[k] * HS); pos.needsUpdate = true; terrain.geometry.computeVertexNormals(); }
      // canales bajo las ciudades: donde el suelo de una ciudad tapa el río, el agua sigue por un caño abovedado; techo de tierra continuo y bocas de piedra de muralla a la entrada y la salida
      if (RIVD.length) { const H = terrain.geometry.userData.H, idg = terrain.geometry.userData.idg, nvc = mm => { mm.vertexColors = false; mm.normalMap = null; mm.color.set(0xd8d0c0); mm.needsUpdate = true; return mm; }, cM = nvc(wallM('muro_gris', 2.2, 2.2, 0xa8a090)), capM = nvc(wallM('sillar', 2.5, 1, 0xbdb3a0)), darkM = new THREE.MeshBasicMaterial({ color: 0x030405 });
        const hMy = (sx, sy) => Math.max(hAt(sx, sy), hAt(Math.floor(sx), Math.floor(sy)), hAt(Math.ceil(sx), Math.floor(sy)), hAt(Math.floor(sx), Math.ceil(sy)), hAt(Math.ceil(sx), Math.ceil(sy)));
        let nTun = 0; const tun = window.__tun = [];
        const inCity = (x, y) => CITYD.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r);   // las mismas explanadas donde no se talló el cauce
        for (const R of RIVD) { const { pts, T, W, HC, m } = R, n = pts.length;
          const bur = pts.map(([x, y]) => inCity(x, y) && hAt(x, y) > 0.1);   // dentro de la ciudad el río va siempre por canal (antes quedaba abierto entre las casas si el suelo era bajo)
          for (let k = 1; k < n; k++) if (!bur[k] && bur[k - 1]) { let j = k; while (j < n && !bur[j]) j++; if (j < n && j - k <= 10) for (let q = k; q < j; q++) bur[q] = true; }
          const ps = m.geometry.attributes.position; let moved = false;
          for (let k = 0; k < n; k++) { if (!bur[k]) continue; let j = k; while (j < n && bur[j]) j++; let a = k, b = j - 1; k = j;
            { let L = 0; for (let q = a; q < b; q++) L += Math.hypot(pts[q + 1][0] - pts[q][0], pts[q + 1][1] - pts[q][1]);   // un roce corto del suelo no es un canal: el agua sube apenas y lo cubre
              let occ = false; for (let q = a; q <= b && !occ; q++) for (let dy = -1; dy <= 1 && !occ; dy++) for (let dx = -1; dx <= 1; dx++) { const ix = Math.round(pts[q][0]) + dx, iy = Math.round(pts[q][1]) + dy; if (ix >= 0 && iy >= 0 && ix < NX && iy < NY && OCC[iy * NX + ix]) { occ = true; break; } }   // solo hay canal si encima hay edificios
              if (!occ || L < 1.5 || Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]) < 2 || (a < 2 && L < 3)) { for (let q = Math.max(0, a - 4); q <= Math.min(n - 1, b + 4); q++) { const [x, y] = pts[q], lift = hMy(x, y) + 0.015; for (let c = 0; c < 5; c++) if (ps.getY(q * 5 + c) < lift) { ps.setY(q * 5 + c, lift); moved = true; } } continue; } }
            for (let q = Math.max(0, a - 2); q <= Math.min(n - 1, b + 2); q++) BURP.push([pts[q][0], pts[q][1], W[q] + 0.8]);   // ahí el río va por canal: el camino pasa por encima, sin puente
            const src = a < 2; if (src) {   // nace bajo la ciudad: sin boca suelta en el campo; el agua brota de a poco pasando las casas
              a = 0; for (let q = 0; q <= b; q++) for (let c = 0; c < 5; c++) { ps.setY(q * 5 + c, HC[q] - 0.3); moved = true; }
              const ca = m.geometry.attributes.color; for (let q = 0; q <= Math.min(n - 1, b + 7); q++) for (let c = 0; c < 5; c++) ca.setZ(q * 5 + c, ca.getZ(q * 5 + c) * Math.max(0, q - b - 1) / 7); ca.needsUpdate = true; }
            if (b > n - 3) { let e = b; while (e > a + 1 && hAt(...pts[e]) < 0.12) e--; b = e; }   // desemboca en una ciudad de la costa: el canal sale al mar por una boca en la orilla
            // techo continuo: el suelo cubre todo el tramo, cortado en plano justo en cada boca
            const ends = [[a, -1], [b, 1]];
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = a; q <= b; q++) { const r = W[q] + 1.4; x0 = Math.min(x0, pts[q][0] - r); x1 = Math.max(x1, pts[q][0] + r); y0 = Math.min(y0, pts[q][1] - r); y1 = Math.max(y1, pts[q][1] + r); }
            for (let gy = Math.max(0, Math.floor(y0)); gy <= Math.min(NY - 1, Math.ceil(y1)); gy++) for (let gx = Math.max(0, Math.floor(x0)); gx <= Math.min(NX - 1, Math.ceil(x1)); gx++) { const i = gy * NX + gx; if (idg[i] < 0) continue;
              let bd = 1e9, bq = a; for (let q = a; q <= b; q++) { const d = Math.hypot(gx - pts[q][0], gy - pts[q][1]); if (d < bd) { bd = d; bq = q; } }
              let cut = false; for (const [e, sg] of ends) if (bq === e && ((gx - pts[e][0]) * T[e][0] + (gy - pts[e][1]) * T[e][1]) * sg > -0.15) cut = true;
              if (cut && !(a === 0 && bq === a) && !(b === n - 1 && bq === b)) continue;
              const w = W[bq], t = bd < w + 0.45 ? 1 : bd > w + 1.4 ? 0 : 1 - (bd - w - 0.45) / 0.95; if (t <= 0) continue;
              const tg = (HC[bq] + 0.05) / HS; if (H[i] < tg) H[i] = mix(H[i], tg, t * t * (3 - 2 * t)); }
            for (let q = a + 1; q < b; q++) for (let c = 0; c < 5; c++) { ps.setY(q * 5 + c, HC[q] - 0.2); moved = true; }
            // bocas: muro de piedra con arco de medio punto, interior oscuro, coronación de sillar
            for (const [e, sg] of ends) { if ((sg < 0 && a === 0) || (sg > 0 && (b === n - 1 || src))) continue;
              const [ex, ey] = pts[e], [tx, ty] = T[e], w = W[e] * SC, hw = w * 1.02, yb = HC[e] - 0.09;
              let top = HC[e] + 0.05; for (const s of [-1.6, -0.8, 0, 0.8, 1.6]) top = Math.max(top, hMy(ex - ty * W[e] * s - tx * sg * 0.6, ey + tx * W[e] * s - ty * sg * 0.6));
              const ah = Math.min(hw * 0.9, Math.max(0.05, top - HC[e] - 0.04)), Wh = hw + Math.max(0.08, w * 0.45), Ht = top - yb + 0.07;
              const sh = new THREE.Shape(); sh.moveTo(-Wh, 0); sh.lineTo(Wh, 0); sh.lineTo(Wh, Ht); sh.lineTo(-Wh, Ht); sh.lineTo(-Wh, 0);
              const ho = new THREE.Path(), yS = HC[e] - yb + 0.02, ra = Math.max(0.04, Math.min(hw, ah)); ho.moveTo(-hw, 0.01); ho.lineTo(hw, 0.01); ho.lineTo(hw, yS); ho.absellipse(0, yS, hw, ra, 0, Math.PI, false); ho.lineTo(-hw, 0.01); sh.holes.push(ho);   // arco rebajado: nunca más alto que el suelo de encima
              const dep = Math.max(0.06, w * 0.35), gm = new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 14 });
              const G = new THREE.Group(), wall = new THREE.Mesh(gm, cM); wall.position.z = -dep / 2; wall.castShadow = wall.receiveShadow = true; G.add(wall);
              const cap = new THREE.Mesh(new THREE.BoxGeometry(Wh * 2 + 0.05, 0.035, dep + 0.05), capM); cap.position.y = Ht + 0.015; cap.castShadow = true; G.add(cap);
              for (const sx of [-1, 1]) { const ww = new THREE.Mesh(new THREE.BoxGeometry(dep * 0.9, Ht * 0.8, w * 0.9), cM); ww.position.set(sx * (Wh - dep * 0.45), Ht * 0.4, sg * w * 0.45 + sg * dep * 0.3); ww.castShadow = true; G.add(ww); }
              const inn = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 - 0.004, yS + ra * 0.98, 0.03), darkM); inn.position.set(0, (yS + ra * 0.98) / 2, -sg * (dep / 2 + 0.02));   // fondo oscuro pegado a la boca: no asoma por el techo G.add(inn);
              G.position.set((ex - NX / 2) * SC, yb, (ey - NY / 2) * SC); G.rotation.y = Math.atan2(tx, ty); scene.add(G); groups.push(G); nTun++; tun.push([ex, ey, sg]); (window.__tunG = window.__tunG || []).push(G); } }
          if (moved) { ps.needsUpdate = true; m.geometry.computeVertexNormals(); } }
        if (nTun) { const pos = terrain.geometry.attributes.position; for (let k = 0; k < NX * NY; k++) pos.setY(k, H[k] * HS); pos.needsUpdate = true; terrain.geometry.computeVertexNormals(); } }
      // calles de los pueblos: se hicieron antes de nivelar; las vuelvo a apoyar sobre el suelo nuevo para que no se hundan
      const hMax = (sx, sy) => Math.max(hAt(sx, sy), hAt(Math.floor(sx), Math.floor(sy)), hAt(Math.ceil(sx), Math.floor(sy)), hAt(Math.floor(sx), Math.ceil(sy)), hAt(Math.ceil(sx), Math.ceil(sy)));
      for (const g of groups) { if (!g.userData.cr) continue; const gx0 = g.position.x / SC + NX / 2, gy0 = g.position.z / SC + NY / 2, b0 = g.position.y, sc = g.scale.x;
        g.children.forEach(m => { if (!m.userData.street) return; const ps = m.geometry.attributes.position;
          for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), z = ps.getZ(i), need = (hMax(gx0 + x * sc / SC, gy0 + z * sc / SC) + 0.03 - b0) / sc; if (ps.getY(i) < need) ps.setY(i, need); }
          ps.needsUpdate = true; m.geometry.computeVertexNormals(); }); }
      // campos de cultivo: textura pintada sobre el terreno (no son 3D)
      if (FD.length) { const FT = {}, ftex = k => { if (FT[k]) return FT[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), rn = mulberry32(k.length * 97);
          const P = { trigo: ['#b89a55', '#8e7440', '#cdb46c'], huerta: ['#76593c', '#5f7d3c', '#8a9a52'], vina: ['#86684a', '#566e34', '#6e8240'], pasto: ['#8aa052', '#76903f', '#9cb062'] }[k] || ['#8a7a50', '#6a5a3a', '#9a8a60'];
          c.fillStyle = P[0]; c.fillRect(0, 0, 128, 128);
          for (let y = 0; y < 128; y += 8) { c.fillStyle = P[1]; c.globalAlpha = k === 'pasto' ? 0.25 : 0.8; c.fillRect(0, y, 128, k === 'huerta' || k === 'vina' ? 3 : 2); c.fillStyle = P[2]; c.globalAlpha = 0.6; if (k !== 'pasto') c.fillRect(0, y + 4, 128, k === 'vina' ? 2 : 2); }
          c.globalAlpha = 0.18; for (let n = 0; n < 900; n++) { c.fillStyle = rn() < 0.5 ? '#000' : '#fff'; c.fillRect(rn() * 128, rn() * 128, 1 + rn() * 2, 1); }
          c.globalAlpha = 0.85; c.strokeStyle = '#5a4a2e'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 125, 125); c.globalAlpha = 0.5; c.strokeStyle = '#4c6a30'; c.lineWidth = 2; c.strokeRect(4, 4, 120, 120);
          if (k === 'vina') { c.globalAlpha = 0.9; c.fillStyle = P[1]; for (let y = 2; y < 128; y += 8) for (let x = 0; x < 128; x += 6) c.fillRect(x, y - 1, 4, 4); }
          const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.encoding = THREE.sRGBEncoding;
          return FT[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); };
        // empedrado: todo el suelo dentro de las murallas, una sola textura de piedras
        if (PAVE.length) { const PV = [], PU = [], PI = []; let pv = 0; const pipL = (V, x, z) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const [xi, zi] = V[i], [xj, zj] = V[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
          for (const [gx, gy, V] of PAVE) { const st = 0.1, xs = V.map(v => v[0]), zs = V.map(v => v[1]), X0 = Math.min(...xs) - st, Z0 = Math.min(...zs) - st, nx = Math.ceil((Math.max(...xs) - X0) / st) + 2, nz = Math.ceil((Math.max(...zs) - Z0) / st) + 2, ids = new Int32Array((nx + 1) * (nz + 1)).fill(-1);
            const vid = (i, j) => { const q = j * (nx + 1) + i; if (ids[q] < 0) { const lx = X0 + i * st, lz = Z0 + j * st, sx = gx + lx * 1.15 / SC, sy = gy + lz * 1.15 / SC, wx2 = (gx - NX / 2) * SC + lx * 1.15, wz2 = (gy - NY / 2) * SC + lz * 1.15; PV.push(wx2, hMax(sx, sy) + 0.02, wz2); PU.push(wx2 * 0.55, wz2 * 0.55); ids[q] = pv++; } return ids[q]; };
            for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const cx = X0 + (i + 0.5) * st, cz = Z0 + (j + 0.5) * st; if (!pipL(V, cx, cz) || hAt(gx + cx * 1.15 / SC, gy + cz * 1.15 / SC) < 0.17) continue; const a = vid(i, j), b = vid(i + 1, j), c = vid(i + 1, j + 1), d = vid(i, j + 1); PI.push(a, d, b, b, d, c); } }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(PV, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(PU, 2)); g.setIndex(PI); g.computeVertexNormals();
          const t = texB('canto_rodado', 1, 1) || texB('piedra_lajas', 1, 1); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, color: 0xd2cec6, roughness: 0.95, normalMap: nrmOf ? nrmOf('canto_rodado', 1, 1) : null, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
          m.receiveShadow = true; m.frustumCulled = false; scene.add(m); groups.push(m); }
        const byT = {}; FMASK = new Uint8Array(NX * NY);
        for (const f of FD) { if (f[0] !== 'Q') continue; const [, k, gx, gy, q] = f, n = 6, g = new THREE.PlaneGeometry(1, 1, n, n); g.rotateX(-Math.PI / 2); const ps = g.attributes.position;
          for (let i = 0; i < ps.count; i++) { const u = ps.getX(i) + 0.5, v = ps.getZ(i) + 0.5, lx = (q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v, lz = (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v, sx = gx + lx * 1.15 / SC, sy = gy + lz * 1.15 / SC;
            ps.setXYZ(i, (gx - NX / 2) * SC + lx * 1.15, hMax(sx, sy) + 0.03, (gy - NY / 2) * SC + lz * 1.15); }
          g.computeVertexNormals(); (byT[k] = byT[k] || []).push(g);
          const sq = q.map(([x, z]) => [gx + x * 1.15 / SC, gy + z * 1.15 / SC]), x0 = Math.floor(Math.min(...sq.map(a => a[0]))), x1 = Math.ceil(Math.max(...sq.map(a => a[0]))), y0 = Math.floor(Math.min(...sq.map(a => a[1]))), y1 = Math.ceil(Math.max(...sq.map(a => a[1])));
          for (let yy = Math.max(0, y0); yy <= Math.min(NY - 1, y1); yy++) for (let xx = Math.max(0, x0); xx <= Math.min(NX - 1, x1); xx++) { let c = false; for (let a = 0, b = 3; a < 4; b = a++) { const [xa, ya] = sq[a], [xb, yb] = sq[b]; if ((ya > yy) !== (yb > yy) && xx < (xb - xa) * (yy - ya) / (yb - ya) + xa) c = !c; } if (c) FMASK[yy * NX + xx] = 1; } }
        for (const [k, gx, gy, x, z, rot, w, d] of FD.filter(f => f[0] !== 'Q')) { const nw = Math.max(3, Math.ceil(w * 1.15 / SC * 3)), nd = Math.max(3, Math.ceil(d * 1.15 / SC * 3)), g = new THREE.PlaneGeometry(w, d, nw, nd); g.rotateX(-Math.PI / 2);
          const ps = g.attributes.position, uv = g.attributes.uv, c = Math.cos(rot), sn = Math.sin(rot);
          for (let i = 0; i < ps.count; i++) { const u = ps.getX(i), v = ps.getZ(i), lx = x + u * c + v * sn, lz = z - u * sn + v * c, sx = gx + lx * 1.15 / SC, sy = gy + lz * 1.15 / SC;
            ps.setXYZ(i, (gx - NX / 2) * SC + lx * 1.15, hMax(sx, sy) + 0.03, (gy - NY / 2) * SC + lz * 1.15); uv.setXY(i, uv.getX(i), uv.getY(i)); }
          g.computeVertexNormals(); (byT[k] = byT[k] || []).push(g); }
        for (const k in byT) { const mg = BGU.mergeBufferGeometries(byT[k]); if (!mg) continue; const ms = new THREE.Mesh(mg, ftex(k)); ms.receiveShadow = true; ms.frustumCulled = false; scene.add(ms); groups.push(ms); } }
    // ejércitos: formaciones de lanceros 3D con el color de cada reino
    if (SPRI['46-lanceros-0']) {
      // tropas como sprites de la lámina 46: frente, perfil y espalda según desde dónde mira la cámara; los azules toman el color del reino
      const tintM = {}, troopM = (f, k) => { const key = f + k; if (tintM[key]) return tintM[key]; const t = new THREE.TextureLoader().load(SPRI[k][0]); t.anisotropy = 4;
        const c = f === 'aldric' ? null : new THREE.Color(...F[f].rgb.map(v => v / 255));
        const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.9, 0.9), toneMapped: false });
        if (c) { m.onBeforeCompile = sh => { sh.uniforms.uTint = { value: c }; sh.fragmentShader = 'uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
            { vec3 cc = diffuseColor.rgb; float bl = cc.b - max(cc.r, cc.g); if (bl > 0.04) { float l = dot(cc, vec3(0.3, 0.5, 0.2)); diffuseColor.rgb = mix(cc, uTint * (l * 2.2), clamp(bl * 4.0, 0.0, 1.0)); } }`); }; m.customProgramCacheKey = () => 'tint' + f; }
        const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); return tintM[key] = [m, d]; };
      window.__arm = []; window.__troops = [];
      for (const a of state.armies) { if (a.at === null || a.f === 'neutral') continue; const p = P(a.at); if (!p) continue;
        const gx = p.x * RS / S + (p.capital ? 7.5 : p.city ? 5 : 1.5), gy = p.y * RS / S + (p.capital ? 5 : 3); if (gx < 1 || gy < 1 || gx >= NX - 1 || gy >= NY - 1) continue;
        const n = Math.max(3, Math.min(6, Math.ceil(count(a.u) / 3))), r3 = mulberry32(a.id * 7 + 1), face = r3() * 6.283;
        for (let k = 0; k < n; k++) { const fx = gx + ((k % 3) - 1) * 0.42 / SC + (r3() - 0.5) * 0.08 / SC, fy = gy + (Math.floor(k / 3) - 0.5) * 0.5 / SC;
          const mats = [0, 1, 2].map(i => troopM(a.f, '46-lanceros-' + i)), I = SPRI['46-lanceros-0'], h = 0.95, w = h * I[1] / I[2];
          const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0, 0.47, 0); const ms = new THREE.Mesh(pg, mats[0][0]); ms.customDepthMaterial = mats[0][1]; ms.castShadow = true;
          ms.position.set((fx - NX / 2) * SC, hAt(fx, fy), (fy - NY / 2) * SC); ms.rotation.order = 'YXZ'; ms.userData = { face, mats, h }; scene.add(ms); groups.push(ms); window.__troops.push(ms); }
        window.__arm.push({ f: a.f, x: (gx - NX / 2) * SC, z: (gy - NY / 2) * SC, y: hAt(gx, gy) }); }
    } else if (EMB) {   // en el juego los ejércitos los dibuja la capa en vivo (liveSync)
    } else if (LANCER) {
      // cada ejército muestra de 3 a 6 figuras, repartidas entre sus tropas de tierra según cuántas tiene de cada una
      const byK = new Map(); window.__arm = [];
      const LAND = ['lan', 'arq', 'bal', 'cab', 'amo', 'cpe', 'gua', 'cle', 'exp'];
      const lanK = f => LANCER[f] ? f : F[f] && F[f].pid && LANCER[F[f].pid] ? F[f].pid : null;   // reino propio, o el pueblo que lo reemplaza
      for (const a of state.armies) { if (a.at === null || a.f === 'neutral') continue; const p = P(a.at); if (!p) continue;
        const gx = p.x * RS / S + (p.capital ? 7.5 : p.city ? 5 : 1.5), gy = p.y * RS / S + (p.capital ? 5 : 3); if (gx < 1 || gy < 1 || gx >= NX - 1 || gy >= NY - 1) continue;
        const n = Math.max(3, Math.min(6, Math.ceil(count(a.u) / 3))), r3 = mulberry32(a.id * 7 + 1);
        const tot = LAND.reduce((s2, u) => s2 + (a.u[u] || 0), 0); let types = [];
        if (tot > 0) { const q = LAND.map(u => [u, (a.u[u] || 0) / tot * n]).filter(x => x[1] > 0); q.forEach(x => { for (let i = 0; i < Math.floor(x[1]); i++) types.push(x[0]); });
          q.sort((x, y) => (y[1] % 1) - (x[1] % 1)); for (const x of q) if (types.length < n) types.push(x[0]); }
        while (types.length < n) types.push('lan');
        types.sort((x, y) => LAND.indexOf(x) - LAND.indexOf(y));   // al frente los de a pie, atrás los jinetes
        types.forEach((u, k) => { const row = Math.floor(k / 3), mnt = /^(cab|amo|cpe)$/.test(u);
          const fx = gx + ((k % 3) - 1) * (mnt ? 0.62 : 0.5) / SC, fy = gy + (row - 0.5) * (mnt ? 0.95 : 0.6) / SC;
          const key = a.f + '|' + u; if (!byK.has(key)) byK.set(key, []); byK.get(key).push([fx, fy, r3()]); });
        BAN.push(['g', a.f, gx - 0.75 / SC, gy - 0.45 / SC, Math.PI * 0.15]); window.__arm.push({ f: a.f, x: (gx - NX / 2) * SC, z: (gy - NY / 2) * SC, y: hAt(gx, gy) }); }
      const tintC = {}; const lanMats = (f, mdl) => mdl.mats.map(m => { if (lanK(f)) return m; const c = new THREE.Color(...F[f].rgb.map(v => v / 255));   // sin modelo propio: el de Aldric teñido
        if (['TelaAzul', 'Banderin', 'TabardoAldric', 'MantaAldric', 'GualdrapaAldric', 'HabitoAldric', 'CapuchaAldric', 'TunicaAldric', 'CapaAldric', 'PenachoAzul'].includes(m.name)) { const q = m.clone(); q.map = null; q.color = c.clone().multiplyScalar(0.9); return q; }
        if (/^(Escudo|Emblema)/.test(m.name)) { const q = m.clone(); q.map = null; q.color = c.clone().multiplyScalar(0.75); return q; } return m; });
      const LS = 0.3, m4b = new THREE.Matrix4(), qb = new THREE.Quaternion();
      for (const [key, list] of byK) { const [f, u] = key.split('|'); const set = LANCER[lanK(f)] || LANCER.aldric; const mdl = set && (set[u] || set.lan); if (!mdl) continue;
        const im = new THREE.InstancedMesh(mdl.geo, lanMats(f, mdl), list.length);
        list.forEach(([x, y, r], k) => { qb.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.15 + (r - 0.5) * 0.4); m4b.compose(new THREE.Vector3((x - NX / 2) * SC, hAt(x, y), (y - NY / 2) * SC), qb, new THREE.Vector3(LS, LS, LS)); im.setMatrixAt(k, m4b); });
        im.castShadow = true; im.receiveShadow = true; scene.add(im); groups.push(im); }
    } else {
    // ejércitos: estandartes con el color del reino
    for (const a of state.armies) { if (a.at === null || a.f === 'neutral') continue; const p = P(a.at); if (!p) continue;
      const gx = p.x * RS / S + 3.3, gy = p.y * RS / S + 2.2; if (gx < 0 || gy < 0 || gx >= NX || gy >= NY) continue;
      const g = new THREE.Group(), c = new THREE.Color(...F[a.f].rgb.map(v => v / 255));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 5), new THREE.MeshStandardMaterial({ color: 0x3a2a1a })); pole.position.y = 1.1;
      const FT = window.FLAGS && FLAGS[a.f] ? (window.__flt = window.__flt || {})[a.f] || (__flt[a.f] = new THREE.TextureLoader().load(FLAGS[a.f])) : null;   // banderas pintadas de cada reino (Gemini)
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6, 6, 1), new THREE.MeshStandardMaterial({ color: FT ? 0xffffff : c, map: FT, side: THREE.DoubleSide, roughness: 0.7 })); fl.position.set(0.46, 1.9, 0); fl.userData.flag = true;
      g.add(pole, fl); for (let k = 0; k < Math.min(6, Math.ceil(count(a.u) / 3)); k++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 2, 6), new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(0.7) })); s.position.set(-0.5 + (k % 3) * 0.35, 0.3, 0.35 + Math.floor(k / 3) * 0.35); g.add(s); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set((gx - NX / 2) * SC, hAt(gx, gy), (gy - NY / 2) * SC); scene.add(g); groups.push(g); }
    }
    // estandartes (palacios) y gallardetes (ejércitos) con las banderas pintadas de cada reino
    { const TX = {}, tex = k => window.FLAGS && FLAGS[k] ? TX[k] || (TX[k] = new THREE.TextureLoader().load(FLAGS[k])) : null;
      const poleM = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.8 }), goldM = new THREE.MeshStandardMaterial({ color: 0xc9a03a, roughness: 0.4, metalness: 0.6 });
      const MM = {}, mat = (k, f) => MM[k] || (MM[k] = (() => { const t = tex(k) || tex(f); const c = new THREE.Color(...(F[f] || (window.PUEBLOS || {})[f] || { rgb: [150, 150, 150] }).rgb.map(v => v / 255));
        return new THREE.MeshStandardMaterial({ map: t, color: t ? 0xffffff : c, side: THREE.DoubleSide, roughness: 0.75, alphaTest: 0.5 }); })());
      const wave = (g, ax, amp) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = ax === 'x' ? P.getX(i) : P.getY(i); P.setZ(i, Math.sin(u * 7.5) * amp * Math.abs(u)); } g.computeVertexNormals(); return g; };
      LIVE.banMat = mat; LIVE.banE = []; for (const [kind, f, bx, by, yaw, pid] of BAN) { if (bx < 1 || by < 1 || bx >= NX - 1 || by >= NY - 1) continue; const g = new THREE.Group(), y0 = hAt(bx, by);
        if (kind === 'e') { const H = 1.9, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, H, 6), poleM); pole.position.y = H / 2;
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 5), poleM); bar.rotation.z = Math.PI / 2; bar.position.y = H - 0.06;
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 6), goldM); tip.position.y = H + 0.06;
          const ok = tex(f + '_e'), w = 0.42, h = ok ? w * 3 : w * 1.5, fl = new THREE.Mesh(wave(new THREE.PlaneGeometry(w, h, 1, 8), 'y', 0.02), mat(f + '_e', f)); fl.position.set(0, H - 0.08 - h / 2, 0.03); if (pid != null) LIVE.banE.push([pid, f, fl]);
          g.add(pole, bar, tip, fl); }
        else { const H = 1.6, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, H, 5), poleM); pole.position.y = H / 2;
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 5), goldM); tip.position.y = H + 0.07;
          const ok = tex(f + '_g'), w = ok ? 1.0 : 0.6, h = ok ? w / 3 : w / 1.5, fl = new THREE.Mesh(wave(new THREE.PlaneGeometry(w, h, 10, 1), 'x', 0.05), mat(f + '_g', f)); fl.position.set(w / 2, H - h / 2 - 0.02, 0);
          g.add(pole, tip, fl); }
        g.traverse(o => { if (o.isMesh) o.castShadow = o.material !== MM[kind === 'e' ? f + '_e' : f + '_g']; }); g.rotation.y = yaw; g.position.set((bx - NX / 2) * SC, y0, (by - NY / 2) * SC); scene.add(g); groups.push(g); (window.__banW = window.__banW || []).push({ k: kind, f, x: g.position.x, y: y0, z: g.position.z }); } }
    if (typeof roadEdges === 'function' && window.ROADTEX3D) {
      const rt = softRoadTex();
      const rm = new THREE.MeshStandardMaterial({ map: rt, color: 0xb0a48c, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
      const pos = [], uv = [], idx = []; let vo = 0;
      const CS = state.provs.filter(p => !p.sea && (p.city || p.capital)), RE = new Map();
      for (const c of CS) { CS.filter(q => q !== c).map(q => [Math.hypot(q.x - c.x, q.y - c.y), q]).sort((u, v) => u[0] - v[0]).slice(0, 2).forEach(([d, q]) => { if (d * RS / S < 120) RE.set(Math.min(c.id, q.id) + '-' + Math.max(c.id, q.id), [c.id, q.id]); }); }
      // camino buscando el paso más fácil: evita pendientes, agua y bosque denso; un poco de ruido para que serpentee
      if (window.DBG) for (const [x, y, cx, cy, r] of GATES.values()) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3), new THREE.MeshBasicMaterial({ color: 0xff0000 })); m.position.set((x - NX / 2) * SC, hAt(x, y) + 1.5, (y - NY / 2) * SC); scene.add(m); }
      const WALLS2 = WALLC = [...GATES.values()], roadPath = (ax, ay, bx, by) => { const M = 22, x0 = Math.max(1, Math.floor(Math.min(ax, bx) - M)), y0 = Math.max(1, Math.floor(Math.min(ay, by) - M)), x1 = Math.min(NX - 2, Math.ceil(Math.max(ax, bx) + M)), y1 = Math.min(NY - 2, Math.ceil(Math.max(ay, by) + M));
        if (x1 < x0 || y1 < y0 || !isFinite(ax + ay + bx + by)) return null;   // un extremo fuera de la grilla: sin camino (antes rompía el armado del mapa)
        const W = x1 - x0 + 1, Hh = y1 - y0 + 1, n = W * Hh, gs = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), done = new Uint8Array(n);
        const id = (x, y) => (y - y0) * W + (x - x0), cost = new Float32Array(n);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * NX + x, h = H[i] * HS; cost[id(x, y)] = h < 0.16 ? 400 : 1 + rmask[i] * 8 + frs[i] * 0.8 + mtnW[i] * 1.5 + (fbm(x / 9 + 3.1, y / 9 + 7.7, 3) - 0.3) * 2.2 + (FMASK && FMASK[i] ? 9 : 0); for (const w of WALLS2) if (Math.hypot(x - w[2], y - w[3]) < w[4] * 1.05) cost[id(x, y)] += 900; }
        const heap = [], push = (k, p) => { heap.push([p, k]); let c = heap.length - 1; while (c) { const q = (c - 1) >> 1; if (heap[q][0] <= heap[c][0]) break; [heap[q], heap[c]] = [heap[c], heap[q]]; c = q; } },
          pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let c = 0; for (;;) { const a2 = 2 * c + 1, b2 = a2 + 1; let m = c; if (a2 < heap.length && heap[a2][0] < heap[m][0]) m = a2; if (b2 < heap.length && heap[b2][0] < heap[m][0]) m = b2; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return t; };
        const sx = Math.round(ax), sy = Math.round(ay), ex = Math.round(bx), ey = Math.round(by), S0 = id(sx, sy), E0 = id(ex, ey); gs[S0] = 0; push(S0, 0);
        const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
        while (heap.length) { const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === E0) break; const x = k % W + x0, y = (k / W | 0) + y0, h0 = H[y * NX + x] * HS;
          for (let d = 0; d < 8; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx < x0 || ny < y0 || nx > x1 || ny > y1) continue; const k2 = id(nx, ny); if (done[k2]) continue;
            const L = d < 4 ? 1 : 1.414, dh = Math.abs(H[ny * NX + nx] * HS - h0) / (L * SC), g = gs[k] + L * (Math.max(0.3, (cost[k] + cost[k2]) / 2) + dh * dh * 60 + dh * 8);
            if (g < gs[k2]) { gs[k2] = g; from[k2] = k; push(k2, g + Math.hypot(nx - ex, ny - ey) * 0.55); } } }
        if (from[E0] < 0) return null; let pts = []; for (let k = E0; k >= 0; k = from[k]) pts.push([k % W + x0, (k / W | 0) + y0]); pts.reverse();
        pts = pts.filter((p2, k) => k % 3 === 0 || k === pts.length - 1); pts[0] = [ax, ay]; pts[pts.length - 1] = [bx, by];
        for (let it = 0; it < 3; it++) { const q2 = [pts[0]]; for (let k = 0; k < pts.length - 1; k++) { const [u, v] = [pts[k], pts[k + 1]]; q2.push([u[0] * 0.75 + v[0] * 0.25, u[1] * 0.75 + v[1] * 0.25], [u[0] * 0.25 + v[0] * 0.75, u[1] * 0.25 + v[1] * 0.75]); } q2.push(pts[pts.length - 1]); pts = q2; }
        return pts; };
      const RPS = [];
      for (const [a, b] of RE.values()) { const A0 = P(a), B0 = P(b); const GA = GATES.get(a), GB = GATES.get(b), ax = GA ? GA[0] : A0.x * RS / S, ay = GA ? GA[1] : A0.y * RS / S, bx = GB ? GB[0] : B0.x * RS / S, by = GB ? GB[1] : B0.y * RS / S;   // a las ciudades amuralladas se entra por la puerta
        const path = roadPath(ax, ay, bx, by); window.__rd = (window.__rd || 0) + 1; if (!path) continue; window.__rdOk = (window.__rdOk || 0) + 1; (window.__rp = window.__rp || []).push(path); RPS.push([path, A0, B0, GA, GB]); }
      // el camino se asienta en el suelo: el terreno bajo la calzada se nivela de lado a lado (como un camino abierto en la ladera)
      // y sigue una pendiente suave a lo largo; nunca se toca el agua (mar ni río)
      { const geoT = terrain.geometry, posT = geoT.attributes.position, tgt = new Float32Array(N), wgt = new Float32Array(N);
        for (const [path] of RPS) { const sm = path.map(([x, y]) => hAt(x, y)); const s2 = sm.map((h, k) => { let a = 0, c = 0; for (let j = Math.max(0, k - 3); j <= Math.min(sm.length - 1, k + 3); j++) { a += sm[j]; c++; } return a / c; });
          path.forEach(([x, y], k) => { const h = s2[k]; if (h < 0.18) return; const R = 0.42 / SC + 1.2;
            for (let yy = Math.floor(y - R); yy <= Math.ceil(y + R); yy++) for (let xx = Math.floor(x - R); xx <= Math.ceil(x + R); xx++) { if (xx < 1 || yy < 1 || xx >= NX - 1 || yy >= NY - 1) continue; const i = yy * NX + xx; if (idg[i] < 0 || rmask[i] > 0.05 || H[i] * HS < 0.17) continue;
              const d = Math.hypot(xx - x, yy - y); if (d > R) continue; const f = d < R - 1.2 ? 1 : 1 - (d - (R - 1.2)) / 1.2; const ww = f * f; tgt[i] += h * ww; wgt[i] += ww; } }); }
        let ch = 0; for (let i = 0; i < N; i++) if (wgt[i] > 0) { const f = Math.min(1, wgt[i]); const nh = (H[i] * HS) * (1 - f) + (tgt[i] / wgt[i]) * f; H[i] = nh / HS; posT.setY(i, nh); ch++; }
        if (ch) { posT.needsUpdate = true; geoT.computeVertexNormals(); } }
      const bridges = [];
      for (const [path, A0, B0, GA, GB] of RPS) {
        const cum = [0]; for (let k = 1; k < path.length; k++) cum.push(cum[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
        const TL = cum[cum.length - 1], c0 = GA ? 0 : (A0.capital ? 2.4 : 1.1) / SC, c1 = TL - (GB ? 0 : (B0.capital ? 2.4 : 1.1) / SC); if (c1 - c0 < 2) continue;
        const n = Math.max(16, Math.round((c1 - c0) / 0.22)); let seg = 0, acc = 0, px0 = null, py0, wasDry = true, span = null, sawSea = false, pend = null;
        const at = d => { while (seg < path.length - 2 && cum[seg + 1] < d) seg++; const t = (d - cum[seg]) / Math.max(1e-6, cum[seg + 1] - cum[seg]); return [path[seg][0] + (path[seg + 1][0] - path[seg][0]) * t, path[seg][1] + (path[seg + 1][1] - path[seg][1]) * t]; };
        for (let k = 0; k <= n; k++) { const dd = c0 + (c1 - c0) * k / n, [x, y] = at(dd), sv = seg, [x2, y2] = at(Math.min(TL, dd + 0.3)); seg = sv;
          let tx = x2 - x, ty = y2 - y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; if (px0 !== null) acc += Math.hypot(x - px0, y - py0) * SC; px0 = x; py0 = y; const w = 0.19 / SC;
          for (const sg of [-1, 0, 1]) { const qx = x - ty * w * sg, qy = y + tx * w * sg; pos.push((qx - NX / 2) * SC, Math.max(0.14, hAt(qx, qy)) + 0.025, (qy - NY / 2) * SC); uv.push((sg + 1) / 2, acc * 0.6); }   // tres puntos de lado a lado, cada uno sobre el suelo
          const ix = Math.round(x), iy = Math.round(y), ii = iy * NX + ix, river = (rmask[ii] || 0) > 0.85, sea = idg[ii] < 0 && !river, wet = river || sea; const dry = !wet;   // río: puente; mar: sin camino
          if (k && dry && wasDry) { const o = vo + (k - 1) * 3; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4, o + 1, o + 4, o + 2, o + 2, o + 4, o + 5); }
          // un islote corto en medio del cruce no parte el puente en dos (antes quedaban dos medios puentes con un hueco sobre el agua)
          const close = de => { const L0 = de - span[1]; if (L0 * SC < 3.6) { const md = (span[1] + de) / 2; let q = 0; while (q < path.length - 2 && cum[q + 1] < md) q++; const tq = (md - cum[q]) / Math.max(1e-6, cum[q + 1] - cum[q]), mx = path[q][0] + (path[q + 1][0] - path[q][0]) * tq, my = path[q][1] + (path[q + 1][1] - path[q][1]) * tq; if (!bridges.some(b => Math.hypot(b[4] - mx, b[5] - my) * SC < 2.2) && !BURP.some(([bx, by, br]) => Math.hypot(bx - mx, by - my) < br)) bridges.push([span[1], de, path, cum.slice(), mx, my]); } span = null; pend = null; };
          if (sea) span = null, pend = null, sawSea = true; else if (wet && wasDry && k) { if (span && pend != null && (dd - pend) * SC < 0.9) pend = null; else { span = [k - 1, dd - (c1 - c0) / n]; pend = null; sawSea = false; } }
          if (dry && !wasDry && span && !sawSea) pend = dd; if (dry && span && pend != null && ((dd - pend) * SC >= 0.9 || k === n)) close(pend);
          wasDry = dry; }   // sin calzada sobre el agua: ahí va un puente
        vo += (n + 1) * 3; }
            if (pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, rm); m.receiveShadow = true; scene.add(m); groups.push(m); }
      // puentes donde el camino cruza un río (Emiliano: «cuando los caminos cruzan ríos, que se hagan puentes»):
      // tablero de madera con algo de lomo, barandas, estribos de piedra en las orillas y pilas en los largos
      const buildBridges = list => {
        const PW = [], PS = [], m4c = new THREE.Matrix4(), qc = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), vc = new THREE.Vector3(), sc3 = new THREE.Vector3(1, 1, 1);
        const put = (arr, x, y, z, sx, sy, sz, yaw, pitch) => { const g = new THREE.BoxGeometry(sx, sy, sz); eu.set(pitch || 0, yaw || 0, 0); qc.setFromEuler(eu); m4c.compose(vc.set(x, y, z), qc, sc3); g.applyMatrix4(m4c); arr.push(g.toNonIndexed()); };
        for (const [d0, d1, path, cum] of list) {
          const pAt = d => { let k = 1; while (k < path.length - 1 && cum[k] < d) k++; const t = Math.max(0, Math.min(1, (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]))); return [path[k - 1][0] + (path[k][0] - path[k - 1][0]) * t, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * t]; };
          const e0 = Math.max(0, d0 - 0.5 / SC), e1 = Math.min(cum[cum.length - 1], d1 + 0.5 / SC), A = pAt(e0), B = pAt(e1), hA = hAt(...A), hB = hAt(...B);
          const Lw = (e1 - e0) * SC, nS = Math.max(4, Math.ceil(Lw / 0.22)), lift = 0.1 + Math.min(0.25, Lw * 0.06), W2 = 0.5;
          const hOf = t => hA + (hB - hA) * t + 0.035 + lift * Math.pow(Math.sin(Math.PI * t), 0.7);
          const wp = t => { const [x, y] = pAt(e0 + (e1 - e0) * t); return [(x - NX / 2) * SC, hOf(t), (y - NY / 2) * SC]; };
          for (let i = 0; i < nS; i++) { const a = wp(i / nS), b = wp((i + 1) / nS), dx = b[0] - a[0], dz = b[2] - a[2], dl = Math.hypot(dx, dz) || 1e-4, yaw = Math.atan2(dx, dz), pit = -Math.atan2(b[1] - a[1], dl);
            const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, cz = (a[2] + b[2]) / 2, nx = Math.cos(yaw), nz = -Math.sin(yaw);
            put(PW, cx, cy, cz, W2, 0.045, dl * 1.04, yaw, pit);                                                   // tablero
            for (const sd of [-1, 1]) { put(PW, cx + nx * sd * W2 * 0.48, cy + 0.11, cz + nz * sd * W2 * 0.48, 0.025, 0.022, dl * 1.04, yaw, pit);   // pasamanos
              if (i % 2 === 0) put(PW, a[0] + nx * sd * W2 * 0.48, a[1] + 0.055, a[2] + nz * sd * W2 * 0.48, 0.035, 0.11, 0.035, yaw, 0); }   // pies derechos
            if (i === 0 || i === nS - 1) { const e = i === 0 ? a : b; put(PS, e[0], e[1] - 0.12, e[2], W2 * 1.25, 0.24, 0.3, yaw, 0); }   // estribos de piedra en las orillas
          }
          if (Lw > 1.6) for (const t of Lw > 3.2 ? [1 / 3, 2 / 3] : [0.5]) { const p = wp(t), [gx, gy] = pAt(e0 + (e1 - e0) * t), hb = Math.min(0.06, hAt(gx, gy)) - 0.05, hp = p[1] - hb; const q = wp(t + 0.01), yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
            put(PS, p[0], hb + hp / 2 - 0.02, p[2], W2 * 0.9, hp, 0.16, yaw, 0); put(PS, p[0], hb + 0.05, p[2], W2 * 1.0, 0.1, 0.24, yaw, 0); }   // pilas
        }
        const MG = BGU.mergeBufferGeometries;
        if (PW.length) { const g = MG(PW); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x6b4e33, roughness: 0.85, map: softRoadTex() })); m.castShadow = true; m.receiveShadow = true; scene.add(m); groups.push(m); }
        if (PS.length) { const g = MG(PS); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x8e877b, roughness: 0.95 })); m.castShadow = true; m.receiveShadow = true; scene.add(m); groups.push(m); }
        window.__bridges = list.length; window.__bpos = list.map(([d0, d1, path, cum]) => { let k = 1; while (k < path.length - 1 && cum[k] < (d0 + d1) / 2) k++; return [(path[k][0] - NX / 2) * SC, (path[k][1] - NY / 2) * SC]; }); };
      if (bridges.length) buildBridges(bridges);
    }
    labels = state.provs.map(p => ({ p, v: new THREE.Vector3((p.x * RS / S - NX / 2) * SC, hAt(p.x * RS / S, p.y * RS / S) + 1.5, (p.y * RS / S - NY / 2) * SC) }));
    PAR.d = { idg, H, dl, dw, mtnW, frs, ash };
    applyPolit();
  }
  // ríos: mismo algoritmo que el mapa 2D (ui.js buildRivers), en coordenadas de muestras
  function occMark(gx, gy, x, z, r) { if (!OCC) return; const cx = gx + x * 1.15 / SC, cy = gy + z * 1.15 / SC, R = r * 1.15 / SC + 0.6;   // dónde hay edificios: las tropas se paran al lado, no encima (Emiliano: «los soldados no deben de estar encima de los edificios»)
    for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++) for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++) if (xx >= 0 && yy >= 0 && xx < NX && yy < NY && Math.hypot(xx - cx, yy - cy) <= R) OCC[yy * NX + xx] = 1; }
  function rivers3D() {
    const Ng = GW * GH, ids = GEO.ids, ld = new Float32Array(Ng), out = [];
    for (let i = 0; i < Ng; i++) ld[i] = ids[i] >= 0 ? 1e6 : 0;
    for (let y = 1; y < GH; y++) for (let x = 1; x < GW - 1; x++) { const i = y * GW + x; if (!ld[i]) continue; ld[i] = Math.min(ld[i], ld[i - 1] + 1, ld[i - GW] + 1, ld[i - GW - 1] + 1.41, ld[i - GW + 1] + 1.41); }
    for (let y = GH - 2; y >= 0; y--) for (let x = GW - 2; x > 0; x--) { const i = y * GW + x; if (!ld[i]) continue; ld[i] = Math.min(ld[i], ld[i + 1] + 1, ld[i + GW] + 1, ld[i + GW + 1] + 1.41, ld[i + GW - 1] + 1.41); }
    const L = (x, y) => ld[pix(x, y)] / RS, F2 = window.fbm;
    const src = SEEDS.map((s, i) => i).filter(i => (SEEDS[i][3] === 'montana' || SEEDS[i][3] === 'colina') && L(SEEDS[i][1], SEEDS[i][2]) > 60).sort((a, b) => L(SEEDS[b][1], SEEDS[b][2]) - L(SEEDS[a][1], SEEDS[a][2]));
    const starts = [];
    for (const i of src) { const s = SEEDS[i]; if (starts.every(([x, y]) => Math.hypot(x - s[1], y - s[2]) > 150)) starts.push([s[1] + 18, s[2] + 10]); if (starts.length >= 34) break; }
    for (const [sx, sy] of starts) {
      let x = sx, y = sy, ang = 0, best = 1e9; const pts = [[x, y]];
      for (let a = 0; a < 16; a++) { const t = a / 16 * 6.283, v = L(x + Math.cos(t) * 30, y + Math.sin(t) * 30); if (v < best) { best = v; ang = t; } }
      for (let step = 0; step < 500; step++) {
        let bA = ang, bV = 1e9;
        const wig = Math.sin(step * 0.23 + sx) * 0.5; for (let k = -4; k <= 4; k++) { const t = ang + wig * 0.3 + k * 0.22, nx = x + Math.cos(t) * 7, ny = y + Math.sin(t) * 7, v = L(nx, ny) * 0.6 + Math.abs(k + wig * 2) * 0.5 + (F2(nx / 40 + sx, ny / 40) - 0.5) * 9; if (v < bV) { bV = v; bA = t; } }
        ang = bA; x += Math.cos(ang) * 7; y += Math.sin(ang) * 7; pts.push([x, y]);
        if (L(x, y) < 1) break;
      }
      if (pts.length > 12 && L(x, y) < 2) { // meandros: se re-muestrea y se ondula a los costados, más amplio río abajo
        let sm2 = pts; for (let it = 0; it < 2; it++) { const q2 = [sm2[0]]; for (let k = 0; k < sm2.length - 1; k++) { const [u, v] = [sm2[k], sm2[k + 1]]; q2.push([u[0] * 0.75 + v[0] * 0.25, u[1] * 0.75 + v[1] * 0.25], [u[0] * 0.25 + v[0] * 0.75, u[1] * 0.25 + v[1] * 0.75]); } q2.push(sm2[sm2.length - 1]); sm2 = q2; }
        const cum = [0]; for (let k = 1; k < sm2.length; k++) cum.push(cum[k - 1] + Math.hypot(sm2[k][0] - sm2[k - 1][0], sm2[k][1] - sm2[k - 1][1])); const TL = cum[cum.length - 1];
        let ph = sx * 0.37, seg = 0; const mr = []; const nS = Math.ceil(TL / 2.5);
        for (let k = 0; k <= nS; k++) { const d = TL * k / nS; while (seg < sm2.length - 2 && cum[seg + 1] < d) seg++; const t = (d - cum[seg]) / Math.max(1e-6, cum[seg + 1] - cum[seg]);
          const x2 = sm2[seg][0] + (sm2[seg + 1][0] - sm2[seg][0]) * t, y2 = sm2[seg][1] + (sm2[seg + 1][1] - sm2[seg][1]) * t, dx = sm2[seg + 1][0] - sm2[seg][0], dy = sm2[seg + 1][1] - sm2[seg][1], l = Math.hypot(dx, dy) || 1;
          const u = d / TL, lam = 38 + 30 * F2(d / 90 + sy, sx * 0.01), amp = (5 + 14 * u) * Math.min(1, u * 8, (1 - u) * 10) * (0.6 + 0.8 * F2(d / 70, sy * 0.01 + 4));
          ph += 2.5 / lam * 6.283; const off = Math.sin(ph) * amp + Math.sin(ph * 2.3 + 1.7) * amp * 0.25; mr.push([x2 - dy / l * off, y2 + dx / l * off]); }
        out.push(mr.map(([px, py]) => [px * RS / S, py * RS / S])); }
    }
    return out;
  }
  // ---------- vista lejana: pergamino en sepia con montañas y bosques dibujados en tinta ----------
  function buildParch() {
    const { idg, H, dl, dw, mtnW, frs, ash } = PAR.d, PW = 2048, PH = Math.round(2048 * NY / NX), kx = NX / PW;
    const cv = PAR.cv || (PAR.cv = document.createElement('canvas')); cv.width = PW; cv.height = PH; const c = cv.getContext('2d');
    const img = c.createImageData(PW, PH), d = img.data, r = mulberry32(5);
    const at = (A, px, py) => A[Math.min(NY - 1, Math.floor(py * kx)) * NX + Math.min(NX - 1, Math.floor(px * kx))];
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const i = Math.min(NY - 1, Math.floor(py * kx)) * NX + Math.min(NX - 1, Math.floor(px * kx)), j = (py * PW + px) * 4, id = idg[i];
      const grain = (r() - 0.5) * 10 + (vn(px / 40, py / 40) - 0.5) * 18 + (vn(px / 260 + 9, py / 260) - 0.5) * 26;
      let R, G, B;
      if (id < 0) { const w = dw[i]; R = 112; G = 84; B = 58; if (w < 5) { const k = 1 - w / 5; R += 60 * k; G += 50 * k; B += 34 * k; }
        if (Math.abs(w - 7) < 0.25 || Math.abs(w - 13) < 0.25) { R -= 22; G -= 18; B -= 12; } }
      else { R = 206; G = 182; B = 138; const p = P(id);
        const hx = (H[Math.min(i + 1, H.length - 1)] - H[Math.max(i - 1, 0)]), hy = (H[Math.min(i + NX, H.length - 1)] - H[Math.max(i - NX, 0)]), shd = Math.max(-0.35, Math.min(0.2, (-hx * 0.7 - hy * 0.5) * 0.35));
        R *= 1 + shd; G *= 1 + shd; B *= 1 + shd;
        if (ash[i] > 0.5) { R -= 60; G -= 62; B -= 58; }
        if (polit && p.owner !== 'neutral') { const o = F[p.owner].rgb; R = mix(R, o[0], 0.5); G = mix(G, o[1], 0.5); B = mix(B, o[2], 0.5); }
        if (dl[i] < 0.9) { R = 70; G = 48; B = 30; }
        else { const x = i % NX, y = (i / NX) | 0; if ((x > 0 && idg[i - 1] >= 0 && idg[i - 1] !== id) || (y > 0 && idg[i - NX] >= 0 && idg[i - NX] !== id)) { R *= 0.62; G *= 0.58; B *= 0.52; } } }
      d[j] = R + grain; d[j + 1] = G + grain * 0.9; d[j + 2] = B + grain * 0.7; d[j + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const ink = 'rgba(58,38,22,', S2 = 1 / kx;
    // ríos en tinta
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const pts of RIV) { c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x * S2, y * S2) : c.moveTo(x * S2, y * S2)); c.strokeStyle = ink + '0.75)'; c.lineWidth = 1.6; c.stroke(); }
    // bosques: copitas redondas
    const pts = [];
    for (let py = 4; py < PH - 4; py += 7) for (let px = 4; px < PW - 4; px += 7) { const x = px + (r() - 0.5) * 5, y = py + (r() - 0.5) * 5; const f = at(frs, x, y), m = at(mtnW, x, y), id = at(idg, x, y);
      if (id < 0 || at(dl, x, y) < 1.5) continue;
      if (m > 0.45 && r() < 0.85) pts.push(['m', x, y, 6 + at(H, x, y) * 0.8]); else if (f > 0.45 && r() < 0.8) pts.push(['t', x, y, 2.4 + r()]); }
    pts.sort((a, b) => a[2] - b[2]);
    for (const [k, x, y, s] of pts) {
      if (k === 't') { c.beginPath(); c.arc(x, y - s, s, 0, 7); c.fillStyle = 'rgba(214,196,150,0.9)'; c.fill(); c.strokeStyle = ink + '0.8)'; c.lineWidth = 0.8; c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 1.6); c.stroke(); continue; }
      // montaña: perfil con la ladera derecha rayada
      const w = s * (0.8 + r() * 0.4), h = s * (1.0 + r() * 0.5), tx = x + (r() - 0.5) * w * 0.3;
      c.beginPath(); c.moveTo(x - w, y); c.lineTo(tx, y - h); c.lineTo(x + w, y); c.closePath(); c.fillStyle = 'rgba(226,208,166,0.95)'; c.fill();
      c.strokeStyle = ink + '0.85)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - w, y); c.lineTo(tx, y - h); c.lineTo(x + w, y); c.stroke();
      c.lineWidth = 0.6; for (let q = 1; q < 5; q++) { const t = q / 5; c.beginPath(); c.moveTo(tx + (x + w - tx) * t, y - h + h * t); c.lineTo(tx + (x + w - tx) * t - w * 0.12, y); c.stroke(); }
    }
    // nombres de provincias
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const p of state.provs) { if (p.sea) continue; const x = p.x * RS / S * S2, y = p.y * RS / S * S2, big = p.capital || p.city;
      c.font = `${big ? 'italic 600 ' : 'italic '}${big ? 15 : 11}px "IM Fell English", Georgia, serif`; c.lineWidth = 3; c.strokeStyle = 'rgba(230,214,176,0.85)'; c.strokeText(p.name, x, y); c.fillStyle = ink + '0.95)'; c.fillText(p.name, x, y); }
    if (!PAR.tex) { PAR.tex = new THREE.CanvasTexture(cv); PAR.tex.anisotropy = 4; PAR.tex.flipY = false; } PAR.tex.image = cv; PAR.tex.needsUpdate = true;
    terrMat.userData.uPar.value = PAR.tex; terrMat.userData.uExt.value.set(NX * SC, NY * SC); waterMat.uniforms.uPar.value = PAR.tex;
  }
  function applyPolit() {
    const g = terrain.geometry, { idg } = g.userData, aP = g.attributes.aP.array, aX = g.attributes.aX.array;
    for (let i = 0; i < idg.length; i++) {
      const id = idg[i]; aP[i * 4 + 3] = 0; aX[i * 4 + 2] = 0; if (id < 0) continue;
      const p = P(id);
      if (polit && p.owner !== 'neutral') { const o = F[p.owner].rgb; aP[i * 4] = o[0] / 255; aP[i * 4 + 1] = o[1] / 255; aP[i * 4 + 2] = o[2] / 255; aP[i * 4 + 3] = 0.42; }
      let other; for (const j of [i - 1, i + 1, i - NX, i + NX]) { if (j < 0 || j >= idg.length) continue; const v = idg[j]; if (v >= 0 && v !== id) { other = v; break; } }
      if (other !== undefined) aX[i * 4 + 2] = P(other).owner !== p.owner ? (polit ? 0.5 : 0.25) : (polit ? 0.15 : 0.06);
    }
    g.attributes.aP.needsUpdate = true; g.attributes.aX.needsUpdate = true; buildParch();
  }
  let SUN_H = 15.5, SUN_LON0 = null, stars = null, cityL = null, bodies = null; const SUN_TRUE = new THREE.Vector3(1, 0, 0), SUNV = { d: 1 };
  function setSun(hour) { SUN_H = hour; camUpdate(); window.__sun = [SUNU.value.toArray(), SUNK.value.x, SUN_LON0, sunDir.toArray()]; }
  function updSun() { if (!sun || !SC) return; // el sol queda fijo sobre el planeta: el lado de enfrente es de noche; la luz que ves sale del sol (o la luna) sobre el lugar que mirás
    const w = 2 * Math.PI / WW, latK = 0.985 * Math.PI / 2 / (NY * SC / 2); SUNK.value.x = latK;
    const lonS = (SUN_LON0 || 0) - (SUN_H - 12) / 24 * 2 * Math.PI, latS = 0.04, Sx = Math.cos(latS) * Math.sin(lonS), Sy = Math.sin(latS), Sz = Math.cos(latS) * Math.cos(lonS); SUNU.value.set(Sx, Sy, Sz, w);
    const lon = view.tx * w, lat = Math.max(-1.5, Math.min(1.5, -view.tz * latK)), cl = Math.cos(lat), sl = Math.sin(lat), so = Math.sin(lon), co = Math.cos(lon);
    const d = Sx * cl * so + Sy * sl + Sz * cl * co, e = Sx * co - Sz * so, n = -Sx * sl * so + Sy * cl - Sz * sl * co, day = d > -0.02, k = day ? 1 : -1;
    SUN_TRUE.set(e, d, -n).normalize(); SUNV.d = d; sunDir.set(e * k, Math.max(day ? 0.12 : 0.3, d * k), -n * k).normalize(); const a = Math.abs(d), warm = day ? Math.exp(-d * d * 22) : 0;
    // luz de cine (referencia Castle Siege, Emiliano 2026-12-28): sol de tarde más fuerte y dorado, cielo azul que rellena desde arriba, rebote cálido del suelo y bruma que se tiñe con el sol
    const gold = day ? Math.exp(-d * d * 5) : 0, u0 = sky.material.uniforms; sun.intensity = day ? 1.15 + 1.1 * Math.min(1, a * 2.2) : 0.75 + 0.6 * Math.min(1, a * 1.8);
    if (day) sun.color.setRGB(1, 0.94 - gold * 0.16 - warm * 0.12, 0.84 - gold * 0.3 - warm * 0.2); else sun.color.setRGB(0.78, 0.85, 1);
    hemi.intensity = day ? 0.72 : 0.62; if (day) { hemi.color.setRGB(0.6 + gold * 0.16, 0.7 + gold * 0.06, 0.88 - gold * 0.1); hemi.groundColor.setRGB(0.42 + gold * 0.08, 0.33 + gold * 0.03, 0.22); } else { hemi.color.setHex(0xcfdcea); hemi.groundColor.setHex(0x4a3e2c); }
    const dk = Math.max(0, Math.min(1, (d + 0.06) / 0.2)) * (1 - ss(view.dist, 45 * KW(), 120 * KW())); u0.dayK.value = dk; if (stars) stars.visible = dk < 0.55;
    if (scene && scene.fog) scene.fog.color.setRGB(0.36 + gold * 0.16, 0.42 + gold * 0.06, 0.52 - gold * 0.1).lerp(new THREE.Color(0.58 + gold * 0.26, 0.72 + gold * 0.02, 0.9 - gold * 0.22), dk);   // la bruma toma el color del cielo de esa hora   // bruma azul oscura: lo lejano se funde con el cielo negro en vez de quedar gris
    waterMat.uniforms.sunDir.value.copy(sunDir); const u = sky.material.uniforms; u.sunDir.value.copy(SUN_TRUE); u.sunVis.value = Math.max(0, Math.min(1, (d + 0.06) * 14)); u.warm.value = Math.exp(-d * d * 60); }   /* el disco usa la dirección real del sol: sale y se pone por el horizonte en vez de apagarse */
  function camUpdate() { lastIn = performance.now(); view.pitch = Math.max(0.2, Math.min(1.45, view.pitch)); view.dist = Math.max(8, Math.min(230 * KW(), view.dist)); if (view.dist >= 150 * KW()) view.tx = ((view.tx + WW / 2) % WW + WW) % WW - WW / 2;
    const cx = view.tx + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, cz = view.tz + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist, cy = Math.sin(view.pitch) * view.dist;
    let ty = view.ty || 0; if (GRND && !view.ty) ty = Math.max(0, GRND(view.tx, view.tz)) * (1 - ss(view.dist, 30, 70));   /* de cerca la cámara mira al suelo real y nunca queda debajo */
    const cyy = GRND && view.dist < 70 ? Math.max(cy + ty, GRND(cx, cz) + 0.5) : cy + ty; cam.position.set(cx, cyy, cz); { const gw0 = ss(view.dist, 70 * KW(), 150 * KW()); cam.lookAt(view.tx, ty - globeR(view.dist) * gw0 * gw0, view.tz); }   /* de lejos se mira al centro del planeta: queda centrado en la pantalla */
    // de lejos el mapa se curva hasta verse como un planeta (Emiliano 2026-12-16: «en 3d siempre se debería apreciar un globo terráqueo»)
    PAR.k = 0; const GR = globeR(view.dist), gw = ss(view.dist, 70 * KW(), 150 * KW());
    const HH = NY * SC / 2, /* el mapa cubre la esfera entera, de polo a polo (Emiliano: «que el globo siempre sea el 100% del mapa») */ sz = 1 + (0.985 * Math.PI / 2 * RF() / HH - 1) * gw, bt = view.tz * sz / GR;
    GLOBE.value.set(view.tx, view.tz, 1 / GR, gw); GLOBE2.value.set(sz, Math.sin(bt), Math.cos(bt), 0);
    if (terrMat) terrMat.userData.uParch.value = 0; if (waterMat) waterMat.uniforms.uParch.value = 0; if (world) world.scale.y = 1 - 0.5 * gw;
    if (ocean) { ocean.scale.setScalar(GR - 0.12); ocean.position.set(view.tx, -GR, view.tz); const AR = GR + Math.max(0.4, Math.min(GR * 0.05, (cy + ty) * 0.45)); atmo.scale.setScalar(AR); atmo.material.uniforms.lim0.value = 1 - Math.sqrt(1 - (GR / AR) ** 2); atmo.material.uniforms.inner.value = 0.03 + 0.32 * gw; atmo.position.copy(ocean.position); }
    if (stars) stars.position.copy(cam.position); if (cityL) cityL.material.uniforms.px.value = innerHeight * 0.5 / Math.tan(cam.fov * Math.PI / 360);
    updSun();
    if (bodies && ocean) { const C = ocean.position, t = performance.now() / 1000, Rp = RF(), bw = Math.max(0.15, gw);
      const orb = (m, r, a, inc, sz) => { m.position.set(C.x + Math.cos(a) * r, C.y + Math.sin(a) * Math.sin(inc) * r + GR, C.z + Math.sin(a) * Math.cos(inc) * r); m.scale.setScalar(sz); };
      orb(bodies.m1, Rp * 2.1 + GR - Rp, t * 0.021 + 2.4, 0.35, Rp * 0.2); orb(bodies.m2, Rp * 2.9 + GR - Rp, -t * 0.013 + 0.6, -0.5, Rp * 0.11);
      bodies.m1.position.y -= GR; bodies.m2.position.y -= GR; bodies.m1.visible = bodies.m2.visible = bw > 0.2;
      const toC = C.clone().sub(cam.position).normalize(), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      bodies.star.position.copy(cam.position).addScaledVector(toC.add(up.multiplyScalar(0.32)).add(rt.multiplyScalar(0.42)).normalize(), 1350);   // detrás del globo, asomando por un costado
      bodies.star.material.uniforms.vis.value = Math.max(0, Math.min(1, -SUNV.d * 5 + 0.2)) * (0.35 + 0.65 * gw); }
    if (cam) { const nr = Math.max(0.3, view.dist * 0.06); if (Math.abs(cam.near - nr) > 0.01) { cam.near = nr; cam.updateProjectionMatrix(); } }
    if (scene && scene.fog) { scene.fog.near = view.dist * 0.8 + gw * 600; scene.fog.far = view.dist * 3.6 + 110 + gw * 2000; }
    if (sun) { // la sombra sigue a la cámara: más nítida de cerca
      sun.target.position.set(view.tx, 0, view.tz); sun.target.updateMatrixWorld(); const r = Math.max(7, Math.min(180, view.dist * 1.9)), sc = sun.shadow.camera; sun.shadow.normalBias = r * 0.0035; sun.shadow.bias = -0.0002;   // de cerca la sombra cubre poco y se ve nítida, sin despegarse de las casas
      sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.updateProjectionMatrix(); sun.position.copy(sun.target.position).addScaledVector(sunDir, 300); } }
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), BS = new THREE.Sphere();
  // textura de camino suave: menos contraste y bordes que se funden con el pasto (Emiliano: «tienen mucho contraste»)
  let SOFTROAD = null;
  function softRoadTex() { if (SOFTROAD) return SOFTROAD; const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const t = SOFTROAD = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    const im = new Image(); im.onload = () => { const c = cv.getContext('2d'); c.drawImage(im, 0, 0, 128, 256); const d = c.getImageData(0, 0, 128, 256), a = d.data;
      let mr = 0, mg = 0, mb = 0; for (let i = 0; i < a.length; i += 4) { mr += a[i]; mg += a[i + 1]; mb += a[i + 2]; } const n = a.length / 4; mr /= n; mg /= n; mb /= n;
      for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4, u = Math.abs(x / 127 - 0.5) * 2, e = Math.min(1, Math.max(0, (1 - u) / 0.55)), jit = Math.sin(y * 0.21 + x * 0.05) * 0.12 + Math.sin(y * 0.057) * 0.15;
        for (let k = 0; k < 3; k++) a[i + k] = [mr, mg, mb][k] + (a[i + k] - [mr, mg, mb][k]) * 0.45;   // la mitad del contraste
        a[i + 3] = 255 * Math.max(0, Math.min(1, e * e * (3 - 2 * e) * 0.92 + jit * (1 - e))); }
      c.putImageData(d, 0, 0); t.needsUpdate = true; }; im.src = window.ROADTEX3D; return t; }
  function vegCull() { cam.updateMatrixWorld(); PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    const lim = Math.max(70, view.dist * 3.2), show = view.dist < 150;
    const near = Math.max(7, Math.min(view.dist * 1.2, 32));   // de lejos todos con la copa simple (antes, con la cámara alta, iban todos detallados: 17 M de triángulos)                                     // árboles detallados sólo cerca; más lejos, la copa simple
    for (const v of veg) { const c = v.userData.ch, lo = v.userData.lo; let vis = show, d = 0; if (c && show) { BS.radius = c.radius; gBend(BS.center.copy(c.center)); d = BS.center.distanceTo(cam.position) - c.radius; vis = FR.intersectsSphere(BS) && d < lim; }
      if (lo) { v.visible = vis && d < near; lo.visible = vis && d >= near; } else v.visible = vis; }
    const clim = Math.max(60, view.dist * 3.2);                                     // ciudades fuera de cámara o muy lejos no se dibujan
    for (const g of groups) { const cr = g.userData.cr; if (!cr) continue; BS.radius = cr; gBend(BS.center.copy(g.position)); g.visible = FR.intersectsSphere(BS) && BS.center.distanceTo(cam.position) - cr < clim; } }
  const POST = { on: false };
  function setupPost() { if (!THREE.EffectComposer || !renderer.capabilities.isWebGL2) return;
    const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new THREE.EffectComposer(renderer, rt), rp = new THREE.RenderPass(scene, cam); comp.addPass(rp);
    const fp = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, exposure: { value: 1.18 }, tilt: { value: 0 }, res: { value: new THREE.Vector2(sz.x, sz.y) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float exposure, tilt; uniform vec2 res; varying vec2 vUv;
        vec3 aces(vec3 c){ c *= exposure / 0.6; mat3 m1 = mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777); mat3 m2 = mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602);
          c = m1*c; vec3 a = c*(c+0.0245786)-0.000090537, b = c*(0.983729*c+0.4329510)+0.238081; return clamp(m2*(a/b), 0., 1.); }
        void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
          float bl = tilt * smoothstep(0.18, 0.5, abs(vUv.y - 0.55)) * 3.5;
          if (bl > 0.05) { vec3 acc = c; float w = 1.; for (int i = 0; i < 8; i++) { float a = float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * bl * (0.5 + float(i) / 8.) / res; acc += texture2D(tDiffuse, vUv + o).rgb; w += 1.; } c = acc / w; }
          c = aces(c);
          float l = dot(c, vec3(0.2126,0.7152,0.0722));
          float gr = clamp((c.g - max(c.r, c.b)) * 4., 0., 1.); c = mix(vec3(l), c, 1.04 - 0.22 * gr);   // verdes menos chillones, el resto apenas más vivo
          c = (c - 0.5) * 1.08 + 0.5;                                                       // contraste
          c *= mix(vec3(0.95,0.99,1.06), vec3(1.06,1.0,0.9), smoothstep(0.15, 0.75, l));    // sombras frías, luces doradas
          vec2 q = vUv - 0.5; c *= 1. - 0.32 * dot(q, q) * 1.6;                              // viñeta
          gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
    comp.addPass(fp); Object.assign(POST, { on: true, comp, rp, fp });
    addEventListener('resize', () => { const z = renderer.getDrawingBufferSize(new THREE.Vector2()); comp.setSize(z.x / renderer.getPixelRatio(), z.y / renderer.getPixelRatio()); fp.uniforms.res.value.set(z.x, z.y); }); }
  function drawLabels() { const cv = $('lbl'), c = cv.getContext('2d'), w = Math.round(innerWidth * devicePixelRatio), h = Math.round(innerHeight * devicePixelRatio); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.clearRect(0, 0, w, h);
    if (GLOBE.value.w > 0.25) return; c.textAlign = 'center'; c.font = `${Math.round(13 * devicePixelRatio)}px "IM Fell English SC", Georgia, serif`; c.lineWidth = 3 * devicePixelRatio; c.strokeStyle = 'rgba(20,14,8,.85)'; c.fillStyle = '#f4e7c4';
    for (const L of labels) { const v = gBend(L.v.clone()).project(cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue; const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; const d = cam.position.distanceTo(L.v); if (d > 110 && !L.p.capital && !L.p.city) continue;
      // con la cámara baja sólo se leen los nombres cercanos: los lejanos se apagan y los que quedan detrás de una loma no se ven (Emiliano 2026-12-28)
      const lim = Math.max(28, view.dist * 2.4) * (L.p.capital ? 1.6 : L.p.city ? 1.25 : 1), al = 1 - ss(d, lim * 0.7, lim); if (al <= 0.02) continue;
      if (GRND && view.dist < 60) { let hid = false; const P = cam.position; for (let k = 1; k < 10 && !hid; k++) { const t = k / 10, qx = P.x + (L.v.x - P.x) * t, qz = P.z + (L.v.z - P.z) * t, qy = P.y + (L.v.y + 0.3 - P.y) * t; if (GRND(qx, qz) > qy) hid = true; } if (hid) continue; }
      c.globalAlpha = al; c.strokeText(L.p.name, x, y); c.fillText(L.p.name, x, y); c.globalAlpha = 1; }
    if (EMB) { drawArmyMarks(c, w, h); drawSiegeMarks(c, w, h); } }
  // guarnición: escudo almenado (con el número de soldados) sobre la ciudad; asedio: barras bajo el nombre, como en 2D
  function drawSiegeMarks(c, w, h) { const k = devicePixelRatio, prj = L => { const v = gBend(L.v.clone()).project(cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) return null; return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (LIVE.gar) for (const [pid, g] of LIVE.gar) { const L = labels[pid]; if (!L) continue; const q = prj(L); if (!q) continue; c.font = `${Math.round(13 * k)}px "IM Fell English SC", Georgia, serif`; const tw = c.measureText(L.p.name).width / 2; const sel = g.ids.includes(EMB.selArmy), x = q[0] - tw - 16 * k, y = q[1] - 2 * k, bw = 12 * k, bh = 14 * k, m = bw / 2.5;
      LIVE.mk.push([g.ids[0], x / k, y / k]);
      c.beginPath(); c.moveTo(x - bw, y - bh); for (let i = 0; i < 5; i++) { const x0 = x - bw + i * m; c.lineTo(x0, y - bh - (i % 2 ? 0 : 4 * k)); c.lineTo(x0 + m, y - bh - (i % 2 ? 0 : 4 * k)); }
      c.lineTo(x + bw, y + bh * 0.25); c.quadraticCurveTo(x + bw, y + bh, x, y + bh * 1.25); c.quadraticCurveTo(x - bw, y + bh, x - bw, y + bh * 0.25); c.closePath();
      const cl = colOf(g.f); c.fillStyle = `rgb(${cl.r * 255 | 0},${cl.g * 255 | 0},${cl.b * 255 | 0})`; c.fill(); c.lineWidth = (sel ? 3 : 1.6) * k; c.strokeStyle = sel ? '#f2c94c' : 'rgba(20,14,8,.9)'; c.stroke();
      c.font = `bold ${Math.round(10.5 * k)}px Georgia, serif`; c.lineWidth = 3 * k; c.strokeStyle = 'rgba(20,14,8,.85)'; c.fillStyle = '#fff'; c.strokeText(Math.round(g.n), x, y + 1 * k); c.fillText(Math.round(g.n), x, y + 1 * k); }
    if (LIVE.bat) for (const pid of LIVE.bat) { const L = labels[pid]; if (!L) continue; const q = prj(L); if (q) swords(c, q[0], q[1] - 24 * k, 11 * k); }
    if (LIVE.sgl) for (const [pid, b] of LIVE.sgl) { const L = labels[pid]; if (!L) continue; const q = prj(L); if (!q) continue; const bw = 52 * k, bh = 5 * k, x0 = q[0] - bw / 2; let y = q[1] + 9 * k;
      const bar = (v, col) => { c.fillStyle = 'rgba(30,20,10,.85)'; c.fillRect(x0 - k, y - k, bw + 2 * k, bh + 2 * k); c.fillStyle = col; c.fillRect(x0, y, bw * Math.max(0, Math.min(1, v)), bh); y += bh + 3 * k; };
      if (b.sg != null) bar(b.sg, b.sgc); if (b.wall != null) bar(b.wall, '#b9b2a2'); if (b.food != null) bar(b.food, '#e3b13f'); if (b.starve != null) bar(b.starve, '#c0392b'); }
    c.textBaseline = 'alphabetic'; }
  // marca de cada ejército (escudo con el color del reino y cuántas tropas lleva): se lee desde cualquier distancia, como en 2D
  // espadas cruzadas (batalla), como en el mapa 2D
  function swords(c, x, y, r) { const k = 1 + 0.08 * Math.sin(performance.now() / 120); r *= k; c.save(); c.translate(x, y); c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, r * 1.15, 0, 7); c.fillStyle = 'rgba(60,20,14,.78)'; c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = '#d9b25a'; c.stroke();
    for (const sg of [-1, 1]) { c.save(); c.rotate(sg * Math.PI / 4); c.strokeStyle = '#eee3c8'; c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(0, r * 0.75); c.lineTo(0, -r * 0.8); c.stroke();
      c.strokeStyle = '#c9a04a'; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(-r * 0.32, r * 0.42); c.lineTo(r * 0.32, r * 0.42); c.stroke(); c.restore(); }
    c.restore(); }
  function drawArmyMarks(c, w, h) { const k = devicePixelRatio, sel = EMB.selArmy, grp = EMB.selGroup || []; LIVE.mk = [];
    c.font = `bold ${Math.round(10 * k)}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fk = figK(); for (const a of LIVE.arms) { const v = gBend(new THREE.Vector3(a.x, a.y + 0.55 * fk, a.z)).project(cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue;   // el escudo flota arriba de la tropa (su punta sobre las cabezas), no la tapa
      const on = a.id === sel || grp.includes(a.id), dA = cam.position.distanceTo(v3.set(a.x, a.y, a.z)), alA = on ? 1 : 1 - ss(dA, Math.max(40, view.dist * 3.2) * 0.7, Math.max(40, view.dist * 3.2)); if (alA <= 0.02) continue;   // con la cámara baja los escudos lejanos se apagan como los nombres
      const bw = 11 * k, bh = 12 * k, x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h - bh * 1.1; c.globalAlpha = alA;
      LIVE.mk.push([a.id, x / k, y / k]);
      if (a.fight) { const pr = (performance.now() / 1000 * 1.5) % 1; c.beginPath(); c.arc(x, y + bh * 0.2, bw * (1.3 + pr * 1.1), 0, 7); c.strokeStyle = `rgba(214,60,40,${0.9 * (1 - pr)})`; c.lineWidth = 2.5 * k; c.stroke(); if (!a.meet || a.id < a.meet) swords(c, x, y - bh * 2.1, bw * 0.95); }
      c.beginPath(); c.moveTo(x - bw, y - bh); c.lineTo(x + bw, y - bh); c.lineTo(x + bw, y + bh * 0.25); c.quadraticCurveTo(x + bw, y + bh, x, y + bh * 1.25); c.quadraticCurveTo(x - bw, y + bh, x - bw, y + bh * 0.25); c.closePath();
      c.fillStyle = a.col; c.fill(); c.lineWidth = (on ? 3 : 1.6) * k; c.strokeStyle = on ? '#f2c94c' : 'rgba(20,14,8,.9)'; c.stroke();
      c.lineWidth = 3 * k; c.strokeStyle = 'rgba(20,14,8,.85)'; c.fillStyle = '#fff'; c.strokeText(a.n, x, y); c.fillText(a.n, x, y); c.globalAlpha = 1; }
    c.textBaseline = 'alphabetic'; }
  // 60 cuadros por segundo mientras se mueve la cámara, 30 si no; la sombra se recalcula sólo al mover
  let lastF = 0, lastIn = performance.now(), GA = 0;
  ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove'].forEach(e => addEventListener(e, () => { lastIn = performance.now(); }, { passive: true, capture: true }));
  function loop() { requestAnimationFrame(loop); if (window.__rtex) window.__rtex.offset.y = -performance.now() * 0.00016; /* corriente del río */ if (window.__spr) for (const ms of window.__spr) ms.rotation.set(-view.pitch * 0.8, view.yaw, 0); if (window.__troops) for (const ms of window.__troops) { const u = ms.userData; let r = ((view.yaw - u.face) % 6.283 + 9.425) % 6.283 - 3.1416, i = Math.abs(r) < 0.8 ? 0 : Math.abs(r) > 2.35 ? 2 : 1;
      const I = window.SPR_IMG['46-lanceros-' + i]; if (ms.material !== u.mats[i][0]) { ms.material = u.mats[i][0]; ms.customDepthMaterial = u.mats[i][1]; } ms.scale.set(u.h * I[1] / I[2] * (i === 1 && r < 0 ? -1 : 1), u.h, 1); ms.rotation.set(-view.pitch * 0.6, view.yaw, 0); } const now = performance.now(), act = now - lastIn < 1500; if (now - lastF < (act ? 16 : 33) - 3) return; lastF = now; renderer.shadowMap.needsUpdate = act || now - lastIn < 1600; const t = (now - t0) / 1000; waterMat.uniforms.t.value = t; terrMat.userData.uT.value = t; WIND.value = t;
    for (const g of groups) if (g.isGroup) g.children.forEach(o => { if (o.userData.flag) o.rotation.y = Math.sin(t * 2 + g.position.x) * 0.25; });
    cullWorld(now); try { ctCheck(); } catch (e) { } if (EMB) liveSync(now); if ((++GA & 63) === 1) globeAll(); vegCull(); if (POST.on) { POST.rp.scene = scene; POST.rp.camera = cam; POST.fp.uniforms.tilt.value = 1 - ss(view.dist, 12, 45); POST.comp.render(); } else renderer.render(scene, cam); drawLabels(); }
  // partida real (valdmora.com/ver3d/?partida): toma la partida guardada del juego en este navegador
  const GAME = EMB ? JSON.parse(JSON.stringify(EMB.state)) : (() => { if (!/[?&]partida/.test(location.search)) return null; try { const g = JSON.parse(localStorage.getItem('coronas-ceniza-v5')); return g && g.v === 5 && g.seed && g.provs ? g : null; } catch (e) { return null; } })();
  if (GAME) window.CAPMAX = false; window.__game = !!GAME;
  function init(seed, st) {
    if (!(SEEDS.length && WSEED === seed >>> 0 && renderer)) resetWorld(seed); if (st) {   // al rearmar la misma partida la geografía no cambia: no se vuelve a generar (ahorra segundos)
    state = st; if (typeof syncPueblos === 'function') syncPueblos(); } else newGame('aldric', {});
    if (renderer) {   // al rearmar el mundo se liberan las mallas, materiales y texturas del anterior (antes quedaban en memoria hasta que la pestaña se caía)
      const seen = new Set(), free = x => { if (x && !seen.has(x)) { seen.add(x); x.dispose(); } };
      scene.traverse(o => { free(o.geometry); for (const m of [].concat(o.material || [])) { free(m); for (const k in m) if (m[k] && m[k].isTexture) free(m[k]); } });
      renderer.renderLists.dispose(); scene.clear(); groups = []; veg = []; PAR.tex = null; for (const k of ['__banW', '__res', '__rp', '__tunG', '__tun']) window[k] = []; } else {
      renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.max(1, Math.min(1.5, devicePixelRatio, Math.sqrt(4e6 / (innerWidth * innerHeight))))); renderer.setSize(innerWidth, innerHeight);
      renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; setupPost();
      cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.3, 4000);
    }
    scene = new THREE.Scene(); window.__sc = scene; scene.fog = new THREE.Fog(0x7f9cc4, 160, 520); window.__towns = [];
    sky = makeSky(); scene.add(sky);
    hemi = new THREE.HemisphereLight(0xcfdcea, 0x4a3e2c, 0.65); scene.add(hemi);
    sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.near = 10; sc.far = 800; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.2; scene.add(sun, sun.target);
    build(); world = new THREE.Group(); for (const o of scene.children.slice()) if (o !== sky && o !== water && o !== sun && o !== sun.target && o !== hemi) world.add(o); scene.add(world); globeAll(); CT.dirty = true;
    ocean = makeOcean(); ocean.material.uniforms.sunDir = waterMat.uniforms.sunDir; ocean.material.uniforms.skyC = waterMat.uniforms.skyC; atmo = makeAtmo(); atmo.material.uniforms.sunDir = waterMat.uniforms.sunDir; stars = makeConst(); cityL = makeLights(); bodies = makeBodies(); scene.add(ocean, atmo, stars, cityL, bodies.m1, bodies.m2, bodies.star);
    renderer.setClearColor(0x000000); waterMat.uniforms.skyC.value.setRGB(0.42, 0.56, 0.76); ocean.material.uniforms.skyC = waterMat.uniforms.skyC; setSun(+$('hora').value);
    $('info').textContent = `Mapa nº ${WSEED % 100000} · ${WORLD_N[layoutOf(WSEED)]} · ${NL} provincias`;
  }
  // ---------- controles: arrastrar mueve, clic derecho o Mayús gira, rueda acerca ----------
  let drag = null;
  addEventListener('contextmenu', e => e.preventDefault());
  // ratón: arrastrar mueve, clic derecho / Alt (o Mayús fuera del juego) gira. Táctil: un dedo mueve, dos dedos acercan y giran, un toque es un clic.
  const PTR = new Map(); let pinch = null;
  $('gl').addEventListener('pointerdown', e => { PTR.set(e.pointerId, [e.clientX, e.clientY]); $('gl').setPointerCapture(e.pointerId);
    if (PTR.size === 2) { const [p, q] = [...PTR.values()]; pinch = { d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, a: Math.atan2(q[1] - p[1], q[0] - p[0]), dist: view.dist, yaw: view.yaw, my: (p[1] + q[1]) / 2, pitch: view.pitch }; drag = null; return; }
    if (PTR.size > 2) return;
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, b: e.button, moved: false, rot: EMB ? e.button === 2 || e.button === 1 || e.altKey : e.button === 2 || e.shiftKey }; });
  $('gl').addEventListener('pointermove', e => { if (PTR.has(e.pointerId)) PTR.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && PTR.size === 2) { const [p, q] = [...PTR.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, ag = Math.atan2(q[1] - p[1], q[0] - p[0]);
      view.dist = pinch.dist * pinch.d / d; view.yaw = pinch.yaw - (ag - pinch.a); view.pitch = pinch.pitch + ((p[1] + q[1]) / 2 - pinch.my) * 0.004; camUpdate(); return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > (e.pointerType === 'touch' ? 10 : 6)) drag.moved = true; if (!drag.moved) return;
    if (drag.rot) { view.yaw -= dx * 0.005; view.pitch += dy * 0.004; } else { const k = view.dist / 600; view.tx -= (dx * Math.cos(view.yaw) + dy * Math.sin(view.yaw)) * k; view.tz -= (-dx * Math.sin(view.yaw) + dy * Math.cos(view.yaw)) * k; }
    camUpdate(); });
  const ptrEnd = e => { PTR.delete(e.pointerId); if (PTR.size < 2) pinch = null; };
  $('gl').addEventListener('pointerup', e => { if (EMB && drag && !drag.moved && PTR.size === 1) liveClick(e, drag.b); ptrEnd(e); });
  $('gl').addEventListener('pointercancel', e => { ptrEnd(e); drag = null; });
  addEventListener('pointerup', () => drag = null);
  $('gl').addEventListener('wheel', e => { e.preventDefault(); view.dist *= Math.exp(e.deltaY * 0.0012); camUpdate(); }, { passive: false });
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  $('pol').addEventListener('click', () => { polit = !polit; $('pol').classList.toggle('on', polit); applyPolit(); });
  $('nuevo').addEventListener('click', () => { $('wait').hidden = false; setTimeout(() => { init((seedWithLayout(Math.random(), WORLD_TYPES[Math.floor(Math.random() * WORLD_TYPES.length)]) | MIX_BIT) >>> 0); $('wait').hidden = true; }, 30); });
  $('grande').addEventListener('click', () => { $('wait').hidden = false; setTimeout(() => { init((seedWithLayout(Math.random(), WORLD_TYPES[Math.floor(Math.random() * WORLD_TYPES.length)]) | MIX_BIT | HUGE_BIT) >>> 0); $('lejos').click(); $('wait').hidden = true; }, 30); });
  $('hora').addEventListener('input', e => setSun(+e.target.value));
  $('cerca').addEventListener('click', () => { view.ty = 0; const c = state.provs.find(p => p.capital && p.owner === (GAME ? state.player : 'aldric')) || state.provs.find(p => p.owner === state.player) || state.provs[0]; view.tx = (c.x * RS / S - NX / 2) * SC; view.tz = (c.y * RS / S - NY / 2) * SC; if (SUN_LON0 === null) SUN_LON0 = view.tx * 2 * Math.PI / WW; /* de entrada es de día en tu capital */ view.dist = 34; view.pitch = 0.7; camUpdate(); });
  $('ras').addEventListener('click', () => { $('cerca').click(); view.ty = 0; view.dist = 12; view.pitch = 0.55; camUpdate(); });
  $('tropa').addEventListener('click', () => { const L = window.__arm || []; if (!L.length) return; const a = L.find(q => q.f === 'aldric' && !q.seen) || L.find(q => !q.seen) || (L.forEach(q => q.seen = false), L[0]); a.seen = true; view.tx = a.x; view.tz = a.z + 0.2; view.ty = a.y; view.dist = 3.2; view.pitch = 0.38; camUpdate(); });
  $('lejos').addEventListener('click', () => { view.ty = 0; view.tx = 0; view.tz = 0; view.dist = 160 * KW(); view.pitch = 1.05; camUpdate(); });
  // ---------- jugar en 3D (Emiliano 2026-12-21: «centrémonos en que el 3D sea jugable») ----------
  // Dentro del juego el mapa 3D sigue a la partida en vivo: ejércitos que marchan, dueños de las provincias, selección y caminos.
  // Los clics se convierten en coordenadas del mapa del juego y se los pasa al juego (click3d / rclick3d), que hace lo mismo que en 2D.
  const LIVE = { pools: new Map(), last: 0, own: '', prev: new Map(), arms: [], rings: [], path: null, pathKey: '' };
  const LANDU = ['lan', 'arq', 'bal', 'cab', 'amo', 'cpe', 'gua', 'cle', 'exp'];
  function hW(fx, fy) { const { H } = terrain.geometry.userData, x = Math.max(0, Math.min(NX - 2, fx)), y = Math.max(0, Math.min(NY - 2, fy)), xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, i = yi * NX + xi;
    return HS * (H[i] * (1 - u) * (1 - v) + H[i + 1] * u * (1 - v) + H[i + NX] * (1 - u) * v + H[i + NX + 1] * u * v); }
  const gOf = (x, y) => [x * RS / S, y * RS / S];                         // coordenadas del juego -> muestras del 3D
  const wOf = (gx, gy) => [(gx - NX / 2) * SC, (gy - NY / 2) * SC];       // muestras -> mundo 3D
  // fluidez: antes se dibujaba el mundo entero en cada cuadro (20-40 millones de triángulos); ahora solo lo que está cerca de lo que mira la cámara
  const camR = () => view.dist * 1.9 + 14;
  const nearCam = (x, z, r) => { let dx = x - view.tx; dx -= Math.round(dx / WW) * WW; return (Math.hypot(dx, z - view.tz) - (r || 0)) / camR(); };   // < 1: a la vista
  const figMax = () => view.dist < 30 ? 6 : view.dist < 60 ? 3 : view.dist < 150 ? 2 : 0;
  const figK = () => Math.max(1, Math.min(4, view.dist / 13));   // de lejos las tropas crecen (como fichas) para que se vean siempre   // figuras por ejército según la distancia
  let CULL = null, CULLG = null, CULLN = -1, CULLT = 0;
  function cullWorld(now) { if (now - CULLT < 200) return; CULLT = now;
    if (!CULL || CULLG !== groups || CULLN !== groups.length) { CULL = []; CULLG = groups; CULLN = groups.length; const bx = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
      for (const o of groups) { if (!o || o === terrain || !o.isObject3D) continue; bx.setFromObject(o); if (bx.isEmpty()) continue; bx.getCenter(c); const r = bx.getSize(sz).length() / 2; if (r > 16) continue; CULL.push([o, c.x, c.z, r]); } }
    let ch = false; const far = view.dist > 70;
    for (const [o, x, z, r] of CULL) { const v = nearCam(x, z, r) < 1; if (o.visible !== v) { o.visible = v; ch = true; }
      if (v && o.userData.cr) { if (!o.userData.small) { const bx = new THREE.Box3(), sz = new THREE.Vector3(); o.userData.small = o.children.filter(c => c.isMesh && bx.setFromObject(c).getSize(sz).length() < 1.4); }   // de lejos la ciudad muestra muralla, torres y palacio; las casas chicas aparecen al acercarse
        if (o.userData.far !== far) { o.userData.far = far; for (const c of o.userData.small) c.visible = !far; ch = true; } } } if (ch && renderer) renderer.shadowMap.needsUpdate = true; }
  const yOf = (gx, gy) => Math.max(0.05, hW(gx, gy));
  // dónde se para un ejército quieto: al costado de la ciudad, como en la vista previa
  function freeG(x, y) { // el punto libre (sin edificios, murallas, río ni mar) más cercano
    const busy = (u, v) => { const ix = Math.round(u), iy = Math.round(v); if (ix < 1 || iy < 1 || ix >= NX - 1 || iy >= NY - 1) return true; const i = iy * NX + ix;
      if (OCC && OCC[i]) return true; if (RMASK && RMASK[i] > 0.2) return true; if (hW(u, v) < 0.17) return true; for (const w of WALLC) if (Math.hypot(u - w[2], v - w[3]) < w[4] * 1.08) return true; return false; };
    const ok = (u, v) => !busy(u, v) && !busy(u + 1.2, v) && !busy(u - 1.2, v) && !busy(u, v + 1.2) && !busy(u, v - 1.2);   // espacio para toda la tropa
    if (ok(x, y)) return [x, y];
    for (let r = 1; r < 40; r += 0.75) for (let k = 0, n = Math.ceil(r * 5); k < n; k++) { const a = k / n * 6.2832 + r, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (ok(u, v)) return [u, v]; }
    return [x, y]; }
  function armyG(a) {
    if (a.at !== null) { const p = P(a.at), key = a.at + '|' + (p.capital ? 1 : p.city ? 2 : 0); let g = FREEC.get(key); if (!g) { g = freeG(p.x * RS / S + (p.capital ? 7.5 : p.city ? 5 : 1.5), p.y * RS / S + (p.capital ? 5 : 3)); FREEC.set(key, g); } return g; }
    const d = EMB.dpos(a); return gOf(d[0], d[1]);
  }
  const lanKey = f => LANCER && LANCER[f] ? f : F[f] && F[f].pid && LANCER && LANCER[F[f].pid] ? F[f].pid : null;
  const tintNames = ['TelaAzul', 'Banderin', 'TabardoAldric', 'MantaAldric', 'GualdrapaAldric', 'HabitoAldric', 'CapuchaAldric', 'TunicaAldric', 'CapaAldric', 'PenachoAzul', 'MAT_Franja_aldric', 'MAT_Vela_aldric'];
  function liveMats(f, mdl) { if (lanKey(f)) return mdl.mats; const rgb = (F[f] || EMB.F[f] || { rgb: [150, 150, 150] }).rgb, c = new THREE.Color(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    return mdl.mats.map(m => { if (tintNames.includes(m.name)) { const q = m.clone(); q.map = null; q.color = c.clone().multiplyScalar(0.9); return q; }
      if (/^(Escudo|Emblema)/.test(m.name)) { const q = m.clone(); q.map = null; q.color = c.clone().multiplyScalar(0.75); return q; } return m; }); }
  function pool(key, n) {
    let p = LIVE.pools.get(key); if (p && p.cap >= n) return p;
    if (p) { world.remove(p.im); p.im.dispose(); }
    const [f, u] = key.split('|'), set = LANCER[lanKey(f)] || LANCER.aldric, mdl = set && (set[u] || set.lan); if (!mdl) return null;
    const cap = Math.max(8, n + 6), im = new THREE.InstancedMesh(mdl.geo, liveMats(f, mdl), cap); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    (Array.isArray(im.material) ? im.material : [im.material]).forEach(globeMat); world.add(im); p = { im, cap }; LIVE.pools.set(key, p); return p;
  }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), UPY = new THREE.Vector3(0, 1, 0), LS3 = 0.3;
  const RACEK = { gigante: 1.3, hada: 0.72, gnomo: 0.78 };   // Emiliano 2026-12-24: gigantes un poco más grandes que el resto, hadas y gnomos más chicos
  function syncArmies() {
    const lists = new Map(), bases = []; LIVE.arms = []; LIVE.gar = new Map();
    if (EMB.seeGar) for (const a of EMB.state.armies) if (EMB.seeGar(a)) { const g = LIVE.gar.get(a.at) || { n: 0, f: a.f, ids: [] }; g.n += count(a.u); g.ids.push(a.id); LIVE.gar.set(a.at, g); }
    for (const a of EMB.state.armies) {
      if (a.at === null && a.to == null) continue; if (!EMB.seeArmy(a)) continue;
      const g = armyG(a); if (!g || !isFinite(g[0])) continue;
      // hacia dónde mira: si marcha, hacia donde va; si no, de tres cuartos a la cámara
      let face = Math.PI * 0.15; const pv = LIVE.prev.get(a.id);
      if (a.at === null) { const q = P(a.to), dx = q.x * RS / S - g[0], dy = q.y * RS / S - g[1]; if (dx * dx + dy * dy > 1e-4) face = Math.atan2(dx, dy); else if (pv) face = pv.face; }
      LIVE.prev.set(a.id, { face });
      // en el mar: barcos (los de guerra que lleve, o botes si solo lleva tropas); los tritones nadan
      const sea = hW(g[0], g[1]) < 0.02 && RACE(a.f) !== 'triton';
      if (sea) { const NAVU = ['lev', 'nav', 'gal', 'tra'], nt = NAVU.reduce((s2, u) => s2 + (a.u[u] || 0), 0), cs = Math.cos(face), sn = Math.sin(face), f = a.f, bob = Math.sin(performance.now() / 900 + a.id) * 0.015;
        let ships = []; if (nt > 0) { const n2 = Math.max(1, Math.min(4, Math.ceil(nt / 2))); NAVU.forEach(u => { if (a.u[u]) ships.push(u); }); let i = 0; while (ships.length < n2) ships.push(ships[i++ % ships.length]); ships = ships.slice(0, n2); }
        else ships = Array(Math.max(1, Math.min(3, Math.ceil((count(a.u) || 0) / 6) || 1))).fill('bote');
        ships.forEach((u, k2) => { const side = ((k2 % 2) * 2 - 1) * (ships.length > 1 ? 0.75 : 0), fwd = -Math.floor(k2 / 2) * 1.9 + (k2 % 2) * 0.5, ox = side * cs + fwd * sn, oz = -side * sn + fwd * cs, key = f + '|' + u;
          if (!lists.has(key)) lists.set(key, []); lists.get(key).push([g[0] + ox / SC, g[1] + oz / SC, face, 0.05 + bob, 0.36]); });
        const [wx, wz] = wOf(g[0], g[1]), rgb = (F[a.f] || EMB.F[a.f] || { rgb: [140, 140, 140] }).rgb; LIVE.arms.push({ id: a.id, x: wx, z: wz, y: 0.1, n: count(a.u), col: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` }); continue; }
      { const [wx0, wz0] = wOf(g[0], g[1]); if (nearCam(wx0, wz0, 0) > 1 || figMax() === 0) { const rgb = (F[a.f] || EMB.F[a.f] || { rgb: [140, 140, 140] }).rgb; LIVE.arms.push({ id: a.id, x: wx0, z: wz0, y: yOf(g[0], g[1]), n: count(a.u), col: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` }); continue; } }   // fuera de vista o muy lejos: solo su escudo
      const tot = LANDU.reduce((s2, u) => s2 + (a.u[u] || 0), 0), n = Math.max(Math.min(3, figMax()), Math.min(figMax(), Math.ceil(count(a.u) / 3))); let types = [];
      if (tot > 0) { const qq = LANDU.map(u => [u, (a.u[u] || 0) / tot * n]).filter(x => x[1] > 0); qq.forEach(x => { for (let i = 0; i < Math.floor(x[1]); i++) types.push(x[0]); });
        qq.sort((x, y) => (y[1] % 1) - (x[1] % 1)); for (const x of qq) if (types.length < n) types.push(x[0]); }
      while (types.length < n) types.push('lan');
      types.sort((x, y) => LANDU.indexOf(x) - LANDU.indexOf(y));
      const r3 = mulberry32(a.id * 7 + 1), cs = Math.cos(face), sn = Math.sin(face), f = a.f === 'neutral' ? 'neutral' : a.f;
      types.forEach((u, k) => { const row = Math.floor(k / 3), mnt = /^(cab|amo|cpe)$/.test(u), side = ((k % 3) - 1) * (mnt ? 0.62 : 0.5), fwd = -(row - 0.5) * (mnt ? 0.95 : 0.6);
        const fk = figK(), ox = (side * cs + fwd * sn) * fk, oz = (-side * sn + fwd * cs) * fk, gx = g[0] + ox / SC, gy = g[1] + oz / SC, key = f + '|' + u;
        if (!lists.has(key)) lists.set(key, []); lists.get(key).push([gx, gy, face + (a.at === null ? 0 : (r3() - 0.5) * 0.4)]); });
      const [wx, wz] = wOf(g[0], g[1]); const rgb = (F[a.f] || EMB.F[a.f] || { rgb: [140, 140, 140] }).rgb; bases.push([wx, yOf(g[0], g[1]), wz, rgb]); LIVE.arms.push({ id: a.id, x: wx, z: wz, y: yOf(g[0], g[1]), n: count(a.u), col: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` });
    }
    if (EMB.fight) { const byId = new Map(EMB.state.armies.map(a => [a.id, a])); for (const r of LIVE.arms) { const a = byId.get(r.id); r.fight = !!a && EMB.fight(a); r.meet = a && a.meet; } }
    for (const [key, p] of LIVE.pools) if (!lists.has(key)) p.im.count = 0;
    for (const [key, list] of lists) { const p = pool(key, list.length); if (!p) continue; p.im.count = list.length; const rk = RACEK[key.split('|')[0]] || 1;
      list.forEach(([gx, gy, fc, yy, sc], k) => { const [x, z] = wOf(gx, gy), S3 = (sc || LS3 * rk) * figK(); q4.setFromAxisAngle(UPY, fc); m4.compose(new THREE.Vector3(x, yy != null ? yy : yOf(gx, gy), z), q4, new THREE.Vector3(S3, S3, S3)); p.im.setMatrixAt(k, m4); });
      p.im.instanceMatrix.needsUpdate = true; }
    // disco del color del reino bajo cada tropa: se lee a media distancia, aunque la tropa esté en sombra o en el bosque
    if (!LIVE.base) { const g2 = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), m2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false }); globeMat(m2);
      LIVE.base = new THREE.InstancedMesh(g2, m2, 512); LIVE.base.count = 0; LIVE.base.frustumCulled = false; LIVE.base.renderOrder = 4; LIVE.base.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(512 * 3), 3); world.add(LIVE.base); }
    const bm = LIVE.base, bk = 0.62 * figK(), bc = new THREE.Color(); bm.count = Math.min(512, bases.length);
    for (let i = 0; i < bm.count; i++) { const [x, y, z, rgb] = bases[i]; m4.makeScale(bk, 1, bk).setPosition(x, y + 0.03, z); bm.setMatrixAt(i, m4); bc.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); bm.setColorAt(i, bc); }
    bm.instanceMatrix.needsUpdate = true; if (bm.instanceColor) bm.instanceColor.needsUpdate = true;
  }
  // anillo dorado bajo lo seleccionado y la ruta del ejército elegido
  const ringGeo = new THREE.RingGeometry(0.62, 0.78, 48).rotateX(-Math.PI / 2), ringMat = new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
  const ringProv = new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
  const ringGeoP = new THREE.RingGeometry(0.74, 0.78, 96).rotateX(-Math.PI / 2);   // provincia elegida: aro fino dorado (el anillo blanco ancho tapaba el suelo con la luz nueva)
  function ring(i, x, y, z, r, mat) { let m = LIVE.rings[i]; if (!m) { m = new THREE.Mesh(ringGeo, ringMat); m.renderOrder = 5; m.frustumCulled = false; globeMat(ringMat); globeMat(ringProv); world.add(m); LIVE.rings[i] = m; }
    m.material = mat; m.geometry = mat === ringProv ? ringGeoP : ringGeo; m.visible = true; m.position.set(x, y + 0.06, z); m.scale.setScalar(r); }
  const pathMat = new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  function setPath(pts) {
    const key = pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(';'); if (key === LIVE.pathKey) return; LIVE.pathKey = key;
    if (LIVE.path) { world.remove(LIVE.path); LIVE.path.geometry.dispose(); LIVE.path = null; } if (pts.length < 2) return;
    const dense = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * SC / 0.4)); for (let k = 0; k < n; k++) dense.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); }
    dense.push(pts[pts.length - 1]); const pos = [], idx = [], wd = 0.09;
    dense.forEach(([gx, gy], i) => { const j = Math.min(dense.length - 1, i + 1), h = Math.max(0, i - 1), dx = dense[j][0] - dense[h][0], dy = dense[j][1] - dense[h][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * wd / SC, ny = dx / l * wd / SC;
      for (const sg of [1, -1]) { const x = gx + nx * sg, y = gy + ny * sg, [wx, wz] = wOf(x, y); pos.push(wx, yOf(x, y) + 0.08, wz); }
      if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    globeMat(pathMat); LIVE.path = new THREE.Mesh(g, pathMat); LIVE.path.renderOrder = 6; LIVE.path.frustumCulled = false; world.add(LIVE.path);
  }
  function syncSel() {
    let n = 0; const S2 = EMB.state, sel = S2.armies.find(a => a.id === EMB.selArmy), grp = (EMB.selGroup || []).map(id => S2.armies.find(a => a.id === id)).filter(Boolean);
    for (const a of sel && !grp.includes(sel) ? [sel, ...grp] : grp.length ? grp : sel ? [sel] : []) { const r = LIVE.arms.find(q => q.id === a.id); if (r) ring(n++, r.x, r.y, r.z, 1.15 * figK(), ringMat); }
    if (!sel && EMB.selProv >= 0) { const p = P(EMB.selProv); if (p) { const gx = p.x * RS / S, gy = p.y * RS / S, [x, z] = wOf(gx, gy); ring(n++, x, yOf(gx, gy), z, p.capital ? 6 : p.city ? 4 : 2.5, ringProv); } }
    for (let i = n; i < LIVE.rings.length; i++) LIVE.rings[i].visible = false;
    // ruta: desde el ejército elegido por su camino y las órdenes encadenadas
    const pts = []; if (sel && sel.f === S2.player) { pts.push(armyG(sel)); const ids = [...(sel.at === null && sel.to != null ? [sel.to] : []), ...(sel.path || []), ...(sel.ord || [])]; for (const id of ids) { const q = P(id); if (q) pts.push([q.x * RS / S, q.y * RS / S]); } }
    setPath(pts);
  }
  function syncOwners() {
    const S2 = EMB.state; let sig = ''; for (const p of S2.provs) sig += p.owner + ','; if (sig === LIVE.own) return; LIVE.own = sig;
    S2.provs.forEach((p, i) => { if (state.provs[i]) { state.provs[i].owner = p.owner; state.provs[i].city = p.city; state.provs[i].capital = p.capital; } });
    applyPolit();
    if (LIVE.banE && LIVE.banMat) for (const b of LIVE.banE) { const o = (S2.provs[b[0]] || {}).owner; if (o && o !== b[1] && F[o]) { b[1] = o; b[2].material = LIVE.banMat(o + '_e', o); renderer.shadowMap.needsUpdate = true; } }
  }
  // obras terminadas, ciudades fundadas o tomadas: el mundo se rearma (cuando la cámara está quieta, como mucho cada 20 s)
  // qué cambia el mundo: ciudades fundadas o que cambian de dueño en todo el mapa; obras nuevas solo cerca de la cámara (lo lejano se pone al día en el próximo rearmado)
  const citySig = S2 => { let s2 = ''; for (const p of S2.provs) if (p.city || p.capital) s2 += p.id + (p.capital ? 'K' : 'C') + p.owner + ';'; return s2; };
  const bSig = p => p.b ? JSON.stringify(p.b) + (p.breach ? 'b' : '') : '';
  const snapB = S2 => { LIVE.bm = new Map(S2.provs.map(p => [p.id, bSig(p) + '|' + (p.city || p.capital ? p.owner : '')])); LIVE.bw = new Map(S2.provs.map(p => [p.id, wallSig(p)])); LIVE.bo = new Map(S2.provs.map(p => [p.id, p.owner])); };
  const wallSig = p => (p.b && (p.b.muro || 0)) + (p.b && p.b.supermuro ? 's' : '') + (p.breach ? 'b' : '');
  // rearmar congela unos segundos: solo por lo que se ve y le importa al jugador (ciudades cerca de la cámara que cambian de dueño, murallas cerca, obras propias cerca)
  // una ciudad que cambia de dueño ya no rearma el mundo: conserva su arquitectura, y el color político y los estandartes cambian al instante
  const worldDirty = S2 => { const me = S2.player; for (const p of S2.provs) { const old = LIVE.bm.get(p.id); if (old === undefined || old === bSig(p) + '|' + (p.city || p.capital ? p.owner : '')) continue;
      const [x, z] = wOf(p.x * RS / S, p.y * RS / S); if (nearCam(x, z, 0) >= 0.8) continue; const was = LIVE.bw.get(p.id);
      if (was !== wallSig(p)) return true; if (p.owner === me && old.slice(0, old.lastIndexOf('|')) !== bSig(p)) return true; } return false; };
  // una muralla rota o una obra terminada rearma solo esa ciudad (antes se rearmaba todo el mapa y la pantalla se congelaba varios segundos)
  // máscara vista desde arriba de todo lo construido (murallas, casas, torres): el terreno la usa para la tierra pisada y la sombra de contacto al pie
  const CT = { rt: null, cam: null, mat: null };
  function bakeContact(cx, cz) { if (!renderer || !terrMat || !world) return; const W = 64, D = 64; cx = cx || 0; cz = cz || 0;
    if (!CT.rt) { CT.rt = new THREE.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); CT.mat = new THREE.ShaderMaterial({ uniforms: { hm: { value: null }, g0: { value: new THREE.Vector4() }, hn: { value: new THREE.Vector2() } },   // sólo lo que se levanta del suelo: el piso de la plaza, caminos y campos no cuentan
      vertexShader: 'varying vec3 vW; void main(){ vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vec4 w = modelMatrix * p; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `precision highp float; uniform sampler2D hm; uniform vec4 g0; uniform vec2 hn; varying vec3 vW;
        float hT(vec2 i){ i = clamp(i, vec2(0.), hn - 1.); return texelFetch(hm, ivec2(i), 0).r; }
        void main(){ vec2 g = (vW.xz - g0.xy) / g0.zw, i = floor(g), f = g - i; float h = mix(mix(hT(i), hT(i + vec2(1., 0.)), f.x), mix(hT(i + vec2(0., 1.)), hT(i + vec2(1., 1.)), f.x), f.y);
          if (vW.y - h < 0.12) discard; gl_FragColor = vec4(1.); }` }); }
    if (!CT.hm || CT.hmT !== terrain) { const ps = terrain.geometry.attributes.position, hd = new Float32Array(NX * NY); for (let i = 0; i < NX * NY; i++) hd[i] = ps.getY(i);
      if (CT.hm) CT.hm.dispose(); CT.hm = new THREE.DataTexture(hd, NX, NY, THREE.RedFormat, THREE.FloatType); CT.hm.needsUpdate = true; CT.hmT = terrain;
      CT.mat.uniforms.hm.value = CT.hm; CT.mat.uniforms.hn.value.set(NX, NY); CT.mat.uniforms.g0.value.set(ps.getX(0), ps.getZ(0), (ps.getX(NX - 1) - ps.getX(0)) / (NX - 1), (ps.getZ(NX * (NY - 1)) - ps.getZ(0)) / (NY - 1)); }
    CT.cam = new THREE.OrthographicCamera(-W / 2, W / 2, D / 2, -D / 2, 1, 600); CT.cam.position.set(cx, 300, cz); CT.cam.up.set(0, 0, -1); CT.cam.lookAt(cx, 0, cz); CT.x = cx; CT.z = cz; CT.dirty = false; CT.cam.updateMatrixWorld();
    const vg = new Set(veg), hid = [], sy = world.scale.y, fog = scene.fog, ov = scene.overrideMaterial, sm = renderer.shadowMap.enabled, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
    const skip = o => o === terrain || o === water || vg.has(o) || o.userData.noCt || o.isPoints || o.isSprite || o.isLine;
    world.traverse(o => { if (o.visible && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && skip(o)) { hid.push(o); o.visible = false; } });
    const top = []; for (const o of scene.children) if (o !== world && o.visible) { top.push(o); o.visible = false; }
    world.scale.y = 1; world.updateMatrixWorld(true); scene.fog = null; scene.overrideMaterial = CT.mat; renderer.shadowMap.enabled = false;
    renderer.setRenderTarget(CT.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, CT.cam); renderer.setRenderTarget(null);
    renderer.setClearColor(cc, ca); renderer.shadowMap.enabled = sm; scene.overrideMaterial = ov; scene.fog = fog; world.scale.y = sy; world.updateMatrixWorld(true);
    for (const o of hid) o.visible = true; for (const o of top) o.visible = true;
    terrMat.userData.uCtR.value.set(cx, cz, W, 1); if (terrMat.userData.uCt.value !== CT.rt.texture) { terrMat.userData.uCt.value = CT.rt.texture; terrMat.needsUpdate = true; } }
  function ctCheck() { if (!terrMat) return; if (view.dist > 70) { terrMat.userData.uCtR.value.w = 0; return; } if (CT.dirty || !CT.rt || Math.hypot(view.tx - CT.x, view.tz - CT.z) > 12 || terrMat.userData.uCtR.value.w < 0.5) bakeContact(view.tx, view.tz); }
  window.__ct = () => Object.assign(CT, { r: renderer, ext: [NX * SC, NY * SC] });
  function reCity(ids) { const S2 = EMB.state;
    for (const id of ids) { if (S2.provs[id]) state.provs[id] = JSON.parse(JSON.stringify(S2.provs[id]));
      for (const g of groups.slice()) if (g.userData.pid === id) { if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); groups.splice(groups.indexOf(g), 1); } }
    if (OCC && LIVE.occ0) for (const id of ids) { const p = state.provs[id]; if (!p) continue; const cx = p.x * RS / S, cy = p.y * RS / S, R0 = (p.capital ? 8 : 5.5) * 1.15 / SC;   // el suelo vuelve a estar libre como antes de levantar esta ciudad: así sale igual que antes, con los cambios
      for (let j = Math.max(0, Math.floor(cy - R0)); j <= Math.min(NY - 1, Math.ceil(cy + R0)); j++) for (let i = Math.max(0, Math.floor(cx - R0)); i <= Math.min(NX - 1, Math.ceil(cx + R0)); i++) if (Math.hypot(i - cx, j - cy) <= R0) OCC[j * NX + i] = LIVE.occ0[j * NX + i]; }
    const before = new Set(scene.children); LIVE.provLoop(ids.map(id => state.provs[id]).filter(Boolean));
    for (const o of scene.children.slice()) if (!before.has(o)) { world.add(o); o.traverse(m => { if (m.material) { m.frustumCulled = false; [].concat(m.material).forEach(globeMat); } }); }
    CULL = null; renderer.shadowMap.needsUpdate = true; CT.dirty = true; }
  function syncWorld(now) {
    if (now - (LIVE.wt || 0) < 1000) return; LIVE.wt = now; if (!LIVE.bm) { snapB(EMB.state); return; } if (!LIVE.provLoop) return;
    const S2 = EMB.state, ids = [];
    for (const p of S2.provs) { const old = LIVE.bm.get(p.id); if (old === undefined) continue;
      if (LIVE.bw.get(p.id) === wallSig(p) && old.slice(0, old.lastIndexOf('|')) === bSig(p)) continue;
      const [x, z] = wOf(p.x * RS / S, p.y * RS / S); if (nearCam(x, z, 0) >= 1.2) continue;   // lo lejano se pone al día cuando la cámara se acerca
      ids.push(p.id); if (ids.length >= 2) break; }
    if (!ids.length) return; const tI = performance.now(); reCity(ids);
    for (const id of ids) { const p = S2.provs[id]; LIVE.bm.set(id, bSig(p) + '|' + (p.city || p.capital ? p.owner : '')); LIVE.bw.set(id, wallSig(p)); }
    LIVE.initMs = Math.round(performance.now() - tI); LIVE.nb = (LIVE.nb || 0) + 1; LIVE.ncity = (LIVE.ncity || 0) + ids.length;
  }

  // asedios en 3D (v237): barras como en 2D y el campamento del sitiador (tiendas con su color) alrededor de la ciudad
  const colOf = f => { const r = (F[f] || EMB.F[f] || { rgb: [150, 40, 30] }).rgb; return new THREE.Color(r[0] / 255, r[1] / 255, r[2] / 255); };
  function syncSiege() {
    const S2 = EMB.state; LIVE.sgl = []; LIVE.bat = EMB.batAt ? S2.provs.filter(p => EMB.batAt(p)).map(p => p.id) : []; if (!EMB.sgBars) return;
    for (const p of S2.provs) if (p.siege || p.hg || p.wallDmg > 0) { const b = EMB.sgBars(p); if (b) LIVE.sgl.push([p.id, b]); }
    const camp = LIVE.sgl.filter(([id, b]) => b.f && (b.sg != null || b.food != null || b.starve != null)), key = camp.map(([id, b]) => id + b.f).join(',');
    if (key === LIVE.tentKey && LIVE.tents) return; LIVE.tentKey = key;
    if (!LIVE.tents) { const body = new THREE.ConeGeometry(0.26, 0.38, 6, 1).translate(0, 0.19, 0), flag = new THREE.BoxGeometry(0.012, 0.42, 0.012).translate(0, 0.21, 0), pen = new THREE.BoxGeometry(0.12, 0.07, 0.008).translate(0.06, 0.38, 0);
      const mB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), mF = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }); globeMat(mB); globeMat(mF);
      const N = 400, tb = new THREE.InstancedMesh(body, mB, N), tf = new THREE.InstancedMesh(BGU.mergeBufferGeometries([flag, pen]), mF, N);
      for (const m of [tb, tf]) { m.count = 0; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); world.add(m); }
      LIVE.tents = [tb, tf]; }
    const [tb, tf] = LIVE.tents, cloth = new THREE.Color(0.78, 0.72, 0.6); let n = 0;
    for (const [id, b] of camp) { const p = S2.provs[id]; if (!p) continue; const gx = p.x * RS / S, gy = p.y * RS / S, cd = CITYD.find(([cx, cy]) => Math.hypot(cx - gx, cy - gy) < 0.5), rr = (cd ? cd[2] / 0.85 : 2.4) + 0.9, col = colOf(b.f), body = cloth.clone().lerp(col, 0.5), r3 = mulberry32(id * 31 + 7);
      for (let k = 0; k < 14 && n < 400; k++) { const a = k / 14 * 6.283 + (r3() - 0.5) * 0.3, rad = rr + (r3() - 0.5) * 0.7, x = gx + Math.cos(a) * rad, y = gy + Math.sin(a) * rad; if (hW(x, y) < 0.03 || (RMASK && RMASK[Math.round(y) * NX + Math.round(x)] > 0.3)) continue;
        const [wx, wz] = wOf(x, y); m4.compose(new THREE.Vector3(wx, yOf(x, y), wz), q4.setFromAxisAngle(UPY, r3() * 6.283), new THREE.Vector3(1, 0.9 + r3() * 0.3, 1)); tb.setMatrixAt(n, m4); tf.setMatrixAt(n, m4); tb.setColorAt(n, body); tf.setColorAt(n, col); n++; } }
    for (const m of [tb, tf]) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } renderer.shadowMap.needsUpdate = true;
  }
  // la hora del 3D sigue el reloj del juego: de noche en el juego, de noche en el mapa (la noche queda legible: luz de luna azul). El sol se acerca de a poco a la hora del juego, sin saltos aunque el juego vaya acelerado
  function syncHour() { const S2 = EMB.state; if (!S2 || S2.time == null) return;
    if (SUN_LON0 === null) { const c = S2.provs.find(p => p.capital && p.owner === S2.player) || S2.provs.find(p => p.owner === S2.player); if (!c) return; SUN_LON0 = (c.x * RS / S - NX / 2) * SC * 2 * Math.PI / WW; }
    const tgt = ((S2.time % 24) + 24) % 24; let d = tgt - SUN_H; d = ((d + 12) % 24 + 24) % 24 - 12; if (Math.abs(d) < 0.01) return;
    const nh = Math.abs(d) > 6 ? tgt : SUN_H + d * 0.3; const moved = Math.abs(nh - (LIVE.shH == null ? -9 : LIVE.shH)) > 0.08;
    SUN_H = ((nh % 24) + 24) % 24; updSun(); if (moved) { LIVE.shH = SUN_H; renderer.shadowMap.needsUpdate = true; } }
  function liveSync(now) { if (!terrain || now - LIVE.last < 120) return; LIVE.last = now; try { syncHour(); syncWorld(now); syncOwners(); syncArmies(); syncSel(); syncSiege(); } catch (e) { if (!LIVE.err) { LIVE.err = 1; console.error(e); } } }
  // clic: rayo desde la cámara hasta el suelo (en la vista cercana el mapa es plano), y el ejército más cercano en pantalla
  const rc = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  function groundAt(cx, cy) {
    if (GLOBE.value.w > 0.05) return null; const r = $('gl').getBoundingClientRect(); v2.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); rc.setFromCamera(v2, cam);
    const o = rc.ray.origin, d = rc.ray.direction, ys = world ? world.scale.y : 1, step = Math.max(0.04, view.dist * 0.004), above = t => { const x = o.x + d.x * t, z = o.z + d.z * t; return o.y + d.y * t - yOf(x / SC + NX / 2, z / SC + NY / 2) * ys; };
    let t0 = 0, t = step; const tmax = view.dist * 6; while (t < tmax && above(t) > 0) { t0 = t; t += step; } if (t >= tmax) return null;
    for (let k = 0; k < 10; k++) { const m = (t0 + t) / 2; if (above(m) > 0) t0 = m; else t = m; }
    const gx = (o.x + d.x * t) / SC + NX / 2, gy = (o.z + d.z * t) / SC + NY / 2; return [gx * S / RS, gy * S / RS];
  }
  function armyAt(cx, cy) { const r = $('gl').getBoundingClientRect(); let best = null, bd = 30;
    for (const a of LIVE.arms) { v3.set(a.x, a.y + 0.35, a.z).project(cam); if (v3.z > 1) continue; const sx = (v3.x + 1) / 2 * r.width + r.left, sy = (1 - v3.y) / 2 * r.height + r.top, dd = Math.hypot(sx - cx, sy - cy); if (dd < bd) { bd = dd; best = a.id; } }
    for (const [id, x, y] of LIVE.mk || []) { const dd = Math.hypot(x + r.left - cx, y + r.top - cy); if (dd < 22 && dd < bd + 8) { bd = dd; best = id; } }
    return best; }
  function liveClick(e, b) { const w = groundAt(e.clientX, e.clientY), id = armyAt(e.clientX, e.clientY); if (!w && id == null) return;
    const g = w || [0, 0]; try { if (b === 2) EMB.rclick3d(g[0], g[1], id, e.shiftKey); else if (b === 0) EMB.click3d(g[0], g[1], id, e.shiftKey); } catch (err) { console.error(err); } LIVE.pathKey = ''; LIVE.last = 0; }
  // el juego mueve la cámara (centrar en un ejército, en una provincia…)
  function focus(x, y, d) { const [gx, gy] = gOf(x, y), [wx, wz] = wOf(gx, gy); view.tx = wx; view.tz = wz; view.ty = 0; if (d) view.dist = d; else if (view.dist > 60) view.dist = 34; camUpdate(); }
  if (EMB) { addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; try { parent.document.dispatchEvent(new parent.KeyboardEvent('keydown', { key: e.key, code: e.code, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true })); } catch (err) { } });
    document.documentElement.classList.add('embed'); }
  window.MAP3D = { get cam() { return cam; }, focus, groundAt, screenAt(x, y) { const [gx, gy] = gOf(x, y), [wx, wz] = wOf(gx, gy); v3.set(wx, yOf(gx, gy), wz).project(cam); const r = $('gl').getBoundingClientRect(); return [(v3.x + 1) / 2 * r.width + r.left, (1 - v3.y) / 2 * r.height + r.top]; }, screenOf(id) { const a = LIVE.arms.find(q => q.id === id); if (!a) return null; v3.set(a.x, a.y + 0.35, a.z).project(cam); const r = $('gl').getBoundingClientRect(); return [(v3.x + 1) / 2 * r.width + r.left, (1 - v3.y) / 2 * r.height + r.top]; }, get live() { return LIVE; }, stats() { renderer.info.autoReset = false; renderer.info.reset(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); const r = Object.assign({}, renderer.info.render); renderer.info.autoReset = true; let ms = 0, vis = 0, inst = 0; scene.traverse(o => { if (o.isMesh) { ms++; if (o.isInstancedMesh) inst += o.count; } }); return JSON.stringify(r) + ' geo ' + renderer.info.memory.geometries + ' tex ' + renderer.info.memory.textures + ' meshes ' + ms + ' inst ' + inst; }, get scene() { return scene; }, get provs() { return state.provs; }, info() { return JSON.stringify(renderer.info.render) + ' prog ' + renderer.info.programs.length; }, get veg() { return veg; }, view, camUpdate, setSun, init, get polit() { return polit; }, togglePolit() { $('pol').click(); },
    riv() { return RIV; }, g2w(x, y) { return { x: (x - NX / 2) * SC, z: (y - NY / 2) * SC }; },
    toWorld(p) { return { x: (p.x * RS / S - NX / 2) * SC, z: (p.y * RS / S - NY / 2) * SC }; },
    peak() { const { H } = terrain.geometry.userData; let m = 0, mi = 0; for (let i = 0; i < H.length; i++) if (H[i] > m) { m = H[i]; mi = i; } return { x: ((mi % NX) - NX / 2) * SC, z: (((mi / NX) | 0) - NY / 2) * SC, h: m * HS }; } };
  if (EMB) { polit = true; $('bar').hidden = true; $('info').hidden = true; const hp = $('help'); if (hp) hp.hidden = true; }
  if (GAME) { $('cerca').textContent = 'Mi capital'; $('nuevo').hidden = $('grande').hidden = true; const a = document.createElement('a'); a.href = '../'; a.textContent = '← Volver al juego'; a.className = 'volver'; $('bar').prepend(a); }
  setTimeout(() => loadTex(() => loadAssets(() => { if (GAME) init(GAME.seed, GAME); else { const qs = /[?&]semilla=(\d+)/.exec(location.search); init(qs ? +qs[1] >>> 0 : (seedWithLayout(Math.random(), 'tres') | MIX_BIT) >>> 0); } $('wait').hidden = true; if (!GAME && /[?&]partida/.test(location.search)) $('info').textContent = 'No encontré una partida guardada en este navegador: muestro un mapa de prueba.'; $('cerca').click(); loop(); })), 30);
})();
