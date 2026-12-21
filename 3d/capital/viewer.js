window.addEventListener('error', e => { const w = document.getElementById('wait'); if (w) { w.hidden = false; w.textContent = 'Error: ' + (e.message || e) ; } });
window.addEventListener('unhandledrejection', e => { const w = document.getElementById('wait'); if (w) { w.hidden = false; w.textContent = 'Error: ' + (e.reason && e.reason.message || e.reason); } });
(function () {
  const SAFE = {}; try { const t = localStorage.getItem('cap3d_try'); if (t === 'sombras') SAFE.noShadow = 1; if (t === 'efectos') SAFE.noPost = 1; if (t === 'dibujo') { SAFE.noShadow = 1; SAFE.noPost = 1; SAFE.low = 1; } } catch (e) {}
  const $ = id => document.getElementById(id);
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: !SAFE.low, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch (e) { $('wait').textContent = 'Tu navegador no pudo iniciar WebGL: ' + e.message; return; }
  renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1)); renderer.outputEncoding = THREE.LinearEncoding; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fbcd0); scene.fog = new THREE.Fog(0xa9c3d2, 70, 160);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.3, 400);
  const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x6a5a3e, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.35); sun.position.set(-30, 45, 22); sun.castShadow = !SAFE.noShadow;
  sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 160; sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.15;
  scene.add(sun); scene.add(sun.target);
  // agua
  const wm = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, fogColor: { value: scene.fog.color }, fogNear: { value: 70 }, fogFar: { value: 160 } }, transparent: true, fog: true,
    vertexShader: 'varying vec3 vW; varying float vFogDepth; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix*w; vFogDepth = -mv.z; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float t; uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec3 vW; varying float vFogDepth;
      float h(vec2 p){ return sin(p.x*1.7+t*0.9)*sin(p.y*1.3-t*0.7)+0.5*sin(p.x*3.1-p.y*2.3+t*1.4); }
      void main(){ vec3 V = normalize(cameraPosition - vW); vec2 p = vW.xz; float e=0.08; vec3 n = normalize(vec3(h(p+vec2(e,0.))-h(p-vec2(e,0.)), 6., h(p+vec2(0.,e))-h(p-vec2(0.,e))));
        float fr = pow(1.-max(dot(n,V),0.),3.); vec3 deep = vec3(0.07,0.24,0.32), sky = vec3(0.62,0.74,0.82);
        vec3 L = normalize(vec3(-30.,45.,22.)); float sp = pow(max(dot(reflect(-L,n),V),0.),120.)*1.6;
        vec3 c = mix(deep, sky, 0.25+0.6*fr) + sp; float f = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor = vec4(mix(c, fogColor, f), 0.9); }` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), wm); water.position.y = -0.2; scene.add(water);
  // cámara orbital
  const view = { tx: 0, ty: 1, tz: 0, yaw: 0.5, pitch: 0.62, dist: 62 };
  function camUpdate() { view.pitch = Math.max(0.12, Math.min(1.45, view.pitch)); view.dist = Math.max(4, Math.min(140, view.dist));
    const cp = Math.cos(view.pitch); cam.position.set(view.tx + Math.sin(view.yaw) * cp * view.dist, view.ty + Math.sin(view.pitch) * view.dist, view.tz + Math.cos(view.yaw) * cp * view.dist);
    cam.lookAt(view.tx, view.ty, view.tz); dirty = 2; renderer.shadowMap.needsUpdate = true; }
  let dirty = 2, drag = null; const cv = $('gl');
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup', () => drag = null);
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    if (drag.b === 2 || drag.sh) { const k = view.dist * 0.0016, s = Math.sin(view.yaw), c = Math.cos(view.yaw); view.tx -= (dx * c - dy * s) * k; view.tz -= (-dx * s - dy * c) * k * -1; }
    else { view.yaw -= dx * 0.006; view.pitch += dy * 0.004; } camUpdate(); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); view.dist *= Math.exp(e.deltaY * 0.0012); camUpdate(); }, { passive: false });
  let pinch = 0; cv.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) { view.dist *= pinch / d; camUpdate(); } pinch = d; } }, { passive: true });
  cv.addEventListener('touchend', () => pinch = 0);
  const VIEWS = {
    general: { tx: 0, ty: 1, tz: -4, yaw: 0.5, pitch: 0.62, dist: 62 },
    palacio: { tx: 0, ty: 2.5, tz: -1, yaw: 0.35, pitch: 0.36, dist: 17 },
    coloso: { tx: 0, ty: 4.5, tz: 27, yaw: 0.5, pitch: 0.18, dist: 20 },
    puerto: { tx: 1, ty: 1, tz: 19, yaw: 3.05, pitch: 0.42, dist: 26 },
    murallas: { tx: -14, ty: 2, tz: -2, yaw: -1.25, pitch: 0.3, dist: 20 },
    militar: { tx: 10.5, ty: 1, tz: 1, yaw: 1.2, pitch: 0.55, dist: 20 },
    mercado: { tx: 3, ty: 1, tz: 4.5, yaw: 0.2, pitch: 0.5, dist: 11 },
  };
  document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { Object.assign(view, VIEWS[b.dataset.v]); camUpdate(); }));
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (comp) { comp.setSize(w, h); fp.uniforms.res.value.set(w, h); } dirty = 2; }
  // posproceso: ACES + saturación + viñeta
  let comp = null, fp = null;
  if (THREE.EffectComposer && renderer.capabilities.isWebGL2 && !SAFE.noPost) {
    const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 });
    comp = new THREE.EffectComposer(renderer, rt); comp.addPass(new THREE.RenderPass(scene, cam));
    fp = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(sz.x, sz.y) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
        vec3 aces(vec3 c){ c /= 0.8; mat3 m1 = mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777); mat3 m2 = mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602);
          c = m1*c; vec3 a = c*(c+0.0245786)-0.000090537, b = c*(0.983729*c+0.4329510)+0.238081; return clamp(m2*(a/b), 0., 1.); }
        void main(){ vec3 c = aces(texture2D(tDiffuse, vUv).rgb); float l = dot(c, vec3(0.2126,0.7152,0.0722)); c = mix(vec3(l), c, 1.1); c = (c-0.5)*1.05+0.5;
          c *= mix(1., smoothstep(1.15, 0.35, length(vUv-0.5)*1.4), 0.35); gl_FragColor = vec4(pow(max(c,0.), vec3(1./2.2)), 1.); }` });
    comp.addPass(fp);
  } else { renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; }
  addEventListener('resize', resize);
  // modelo
  const step = (msg, fn) => { $('wait').textContent = 'Levantando la capital… ' + msg; setTimeout(() => { try { fn(); } catch (e) { $('wait').textContent = 'Error (' + msg + '): ' + e.message; } }, 30); };
  const tmo = setTimeout(() => { if (!$('wait').hidden) $('wait').textContent += '  · tarda demasiado, avisale a Claude en qué paso quedó.'; }, 40000);
  step('(1/4 leyendo archivo)', () => {
    const s = atob(window.CAPITAL_GLB), bin = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bin[i] = s.charCodeAt(i);
    step('(2/4 armando modelo)', () => {
      new THREE.GLTFLoader().parse(bin.buffer, '', g => step('(3/4 ubicando edificios)', () => build(g)), e => { $('wait').textContent = 'Error al leer el modelo: ' + (e && e.message || e); });
    });
  });
  function build(g) {
    g.scene.updateMatrixWorld(true);
    const TX = window.CAPITAL_TEX || {}, tcache = {}, fixed = new Set(); window.__texWait = []; window.__texAll = [];
    const groups = new Map(); let ground = null;
    g.scene.traverse(m => { if (!m.isMesh) return; const mt = m.material;
      if (!fixed.has(mt)) { fixed.add(mt);
        const src = TX[mt.name]; if (src && !mt.map) { const t = new THREE.Texture(), im = new Image(); window.__texAll.push([mt.name, t]); window.__texWait.push(new Promise(res => { im.onload = () => { t.image = im; res(); }; setTimeout(res, 15000); })); im.onerror = () => console.log('tex', mt.name); im.src = src; t.flipY = false; t.encoding = comp ? THREE.LinearEncoding : THREE.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; mt.map = t; }
        if (mt.metalness > 0.5) { mt.metalness = 0.4; mt.roughness = 0.4; if (mt.name === 'Bronce') mt.color.setRGB(0.62, 0.44, 0.2); else if (mt.name === 'BronceOscuro') mt.color.setRGB(0.36, 0.26, 0.14); }
        if (mt.name.startsWith('Teja')) mt.color.setRGB(0.72, 0.62, 0.6); if (mt.name === 'Pizarra') mt.color.setRGB(0.62, 0.66, 0.74);
        mt.vertexColors = !!m.geometry.attributes.color; mt.needsUpdate = true; }
      if (m.name.startsWith('suelo') || (m.parent && m.parent.name.startsWith('suelo'))) { ground = m; return; }
      const k = m.geometry.uuid + '|' + mt.uuid; if (!groups.has(k)) groups.set(k, [m.geometry, mt, []]); groups.get(k)[2].push(m.matrixWorld.clone()); });
    step('(4/6 preparando ' + groups.size + ' piezas)', () => {
      let tris = 0;
      for (const [, [geo, mt, mats0]] of groups) { const nm = (geo.name || '') + '|' + mt.name; let mats = mats0;
        if (mt.name === 'Hoja' || mt.name === 'Pino' || mt.name === 'Corteza') mats = mats0.filter((M, i) => i % 5 < 2);    // menos árboles alrededor
        if (!mats.length) continue; const im = new THREE.InstancedMesh(geo, mt, mats.length); mats.forEach((M, i) => im.setMatrixAt(i, M)); im.castShadow = im.receiveShadow = true; scene.add(im);
        tris += (geo.index ? geo.index.count : geo.attributes.position.count) / 3 * mats.length; }
      if (ground) { ground.removeFromParent(); ground.geometry.applyMatrix4(ground.matrixWorld); ground.position.set(0, 0, 0); ground.rotation.set(0, 0, 0); ground.scale.set(1, 1, 1); ground.material.vertexColors = false; ground.material.color.setRGB(0.66, 0.74, 0.54); ground.receiveShadow = true; scene.add(ground); }
      console.log('triangulos', Math.round(tris));
      resize(); camUpdate();
      step('(5/6 compilando materiales)', () => {
        renderer.compile(scene, cam);
        const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })(), mark = s => { try { LS && (s ? LS.setItem('cap3d_try', s) : LS.removeItem('cap3d_try')); } catch (e) {} };
        step('(6/8 primer dibujo, sin sombras ni efectos)', () => {
          mark('dibujo'); sun.castShadow = false; renderer.render(scene, cam);
          step('(7/8 sombras)', () => {
            if (!SAFE.noShadow) { mark('sombras'); sun.castShadow = true; renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); }
            step('(8/8 efectos de imagen)', () => {
              if (comp && !SAFE.noPost) { mark('efectos'); comp.render(); } else if (comp) { comp = null; renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; }
              step('(9/10 esperando texturas)', () => { Promise.all(window.__texWait).then(() => {
                const L = window.__texAll.filter(x => x[1].image); let i = 0;
                const up = () => { if (i >= L.length) return step('(10/10 dibujo final)', () => { renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); mark(null); clearTimeout(tmo); $('wait').hidden = true; loop(); });
                  const [nm, t] = L[i++]; step('(9/10 subiendo textura ' + i + ' de ' + L.length + ': ' + nm + ')', () => { t.needsUpdate = true; renderer.initTexture ? renderer.initTexture(t) : renderer.render(scene, cam); up(); }); };
                up(); }); });
            });
          });
        });
      });
    });
  }
  let last = 0; const t0 = performance.now();
  function loop() { requestAnimationFrame(loop); const now = performance.now(); if (now - last < 30) return; last = now; wm.uniforms.t.value = (now - t0) / 1000;
    if (comp) comp.render(); else renderer.render(scene, cam); renderer.shadowMap.needsUpdate = false; }
  window.CAP3D = { view, camUpdate, VIEWS }; window.__scene = scene;
})();
