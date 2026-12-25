// Tablero de escabullirse, compartido por las campañas que lo usan (piezas.js: maze; hadas.js: misión 2).
// Solo dibuja: las reglas viven en cada campaña. Todo lo que hay en el tablero tiene su dibujo y su nombre al costado.
(function () {
  const T = CAMP.kit.T, svg = (s, b = '0 0 24 24') => `<svg viewBox="${b}" aria-hidden="true">${s}</svg>`;
  const ICO = {
    pieza: svg('<path fill="#ffcf5c" stroke="#5a3a08" stroke-width="1.2" stroke-linejoin="round" d="M10.3 2h3.4l.5 2.7 1.9.8 2.3-1.6 2.4 2.4-1.6 2.3.8 1.9 2.7.5v3.4l-2.7.5-.8 1.9 1.6 2.3-2.4 2.4-2.3-1.6-1.9.8-.5 2.7h-3.4l-.5-2.7-1.9-.8-2.3 1.6-2.4-2.4 1.6-2.3-.8-1.9L1.300 14.400V11l2.700-.5.8-1.900L3.200 6.300l2.400-2.400 2.300 1.600 1.900-.8z"/><circle cx="12" cy="12.600" r="3.600" fill="#3b2a14" stroke="#5a3a08"/>'),
    perla: svg('<circle cx="12" cy="12" r="8.500" fill="#f4f1ff" stroke="#6f86a8" stroke-width="1.400"/><circle cx="9" cy="8.800" r="2.600" fill="#fff"/><path d="M6.500 15.500a7 7 0 0 0 11 .5" fill="none" stroke="#b9a9d6" stroke-width="1.800" stroke-linecap="round"/>'),
    sal: svg('<path fill="#f7fbff" stroke="#5d7f97" stroke-width="1.300" stroke-linejoin="round" d="M12 2.500 20.500 7v10L12 21.500 3.500 17V7z"/><path fill="#c9dfee" d="M12 12l8-4.500v9L12 21z"/><path fill="#e3f0f9" d="M12 12 4 7.500v9L12 21z"/>'),
    salida: svg('<path fill="#1d2b17" stroke="#a6e07c" stroke-width="1.800" d="M5 22V10a7 7 0 0 1 14 0v12z"/><path fill="none" stroke="#c9f5a4" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M12 9v8m-3.200-3L12 17.200l3.200-3.200"/>'),
    cerrada: svg('<path fill="#2b2420" stroke="#c0b09a" stroke-width="1.800" d="M5 22V10a7 7 0 0 1 14 0v12z"/><rect x="8.500" y="13" width="7" height="5.500" rx="1" fill="#d8c7a8"/><path fill="none" stroke="#d8c7a8" stroke-width="1.600" d="M9.900 13v-1.800a2.100 2.100 0 0 1 4.200 0V13"/>'),
    ojo: svg('<path fill="#fff4dc" d="M2 12s3.700-6.500 10-6.500S22 12 22 12s-3.700 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3.700" fill="#6d1c12"/>'),
    zz: svg('<path fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="M5 6h7l-7 8h7M14 12h5l-5 6h5"/>'),
    roca: svg('<path fill="#a8927a" stroke="#2b2118" stroke-width="1.200" stroke-linejoin="round" d="M2 20l2.500-8L9 8.500l4.500 3L15.500 20z"/><path fill="#c7b196" d="M4.500 12 9 8.500l1.500 4.500-4 1.500z"/><path fill="#8d7862" stroke="#2b2118" stroke-width="1.200" stroke-linejoin="round" d="M12 20l1.500-6 4-2 4 3.500.8 4.500z"/>'),
    coral: svg('<path fill="none" stroke="#f08f7d" stroke-width="3" stroke-linecap="round" d="M12 21V6M12 15l-5-3.500V6M12 12.500l5-3V5M7 9.500 4 8M17 9l3-1"/>'),
    seto: svg('<path fill="#4f9457" stroke="#163019" stroke-width="1.200" d="M4 21c-2-3-1.500-6 1-7-1-4 2-6.500 4.500-6C10.500 4.500 15 4.500 16 8c3 0 4.500 3 3 6 2.500 1.500 2.500 5 .5 7z"/><path fill="#75b878" d="M8 11.500c.5-2 2.500-3 4-2.500-1 2-2.500 3-4 2.500zM13 15c1-2 3-2.500 4.500-1.500-1 1.800-2.700 2.400-4.500 1.500z"/>'),
    va: svg('<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M5 14.500 12 7.500l7 7"/>'),
  };
  const SI = '#';
  // o: { small, title, look, face, lv, y, x, see, safe(dy,dx), gd (guardias por casilla), got (cosas juntadas), item, hide, w {it, gd, hd}, d (queda recurso), trick, used, msg }
  CAMP.kit.sigilo = function (o) {
    const g = o.lv.g, all = g.join('').split('o').length - 1, have = Object.keys(o.got || {}).length, open = have >= all, w = o.w;
    let h = '';
    g.forEach((row, y) => { for (let x = 0; x < row.length; x++) {
      const c = row[x], k = y + ',' + x, me = o.y === y && o.x === x, q = o.gd[k], dy = y - o.y, dx = x - o.x, adj = c !== SI && Math.abs(dy) + Math.abs(dx) === 1, ok = adj && o.safe(dy, dx);
      const cls = [c === SI ? 'r' : c === 'b' ? 'b' : c === 'X' ? open ? 'x' : 'xx' : '', o.see.has(k) && c !== SI ? 's' : '', adj ? ok ? 'a' : 'a no' : ''].join(' ').trim();
      const data = adj ? `data-cp="x" data-y="${dy}" data-x="${dx}"` : q && o.d ? `data-cp="x" data-z="${q.i}"` : 'tabindex="-1" disabled';
      h += `<button class="${cls}" ${data}>${c === 'b' ? `<i class="dib hd">${ICO[o.hide]}</i>` : ''}${c === 'X' ? `<i class="dib">${ICO[open ? 'salida' : 'cerrada']}</i><em>${T('Salida', 'Exit', 'Saída')}</em>` : ''}${c === 'o' && !o.got[k] ? `<i class="dib it">${ICO[o.item]}</i>` : ''}${me ? `<i class="me">${o.face}</i><em>${T('Tú', 'You', 'Você')}</em>` : ''}${q ? `<i class="gd${q.sl ? ' zz' : ''}" style="--a:${q.dx > 0 ? 0 : q.dy > 0 ? 90 : q.dx < 0 ? 180 : 270}deg">${ICO[q.sl ? 'zz' : 'ojo']}</i>` : ''}${adj && !q ? `<i class="va" style="--a:${dy < 0 ? 0 : dx > 0 ? 90 : dy > 0 ? 180 : 270}deg">${ICO.va}</i>` : ''}</button>`;
    } });
    const B = (dy, dx, a, t) => `<button class="gbtn" data-cp="x" data-y="${dy}" data-x="${dx}" aria-label="${a}">${t || a}</button>`;
    const step = (n, done, on, ic, t, d) => `<li class="${done ? 'ok' : on ? 'on' : ''}">${n ? `<b>${done ? '✓' : n}</b>` : ''}<i>${ICO[ic]}</i><span>${t}${d ? `<small>${d}</small>` : ''}</span></li>`;
    const leg = (cls, inner, t) => `<li><i class="${cls}">${inner}</i><span>${t}</span></li>`;
    return `<div class="cpin cpst2 mz mz-${o.look}"><header><small>${o.small}</small><h1>${o.title}</h1></header>
      ${o.msg ? `<p class="cpwarn">${o.msg}</p>` : ''}
      <ol class="hso">${all ? step(1, open, true, o.item, `${w.it} ${have}/${all}`) : ''}${step(all ? 2 : 0, false, open, open ? 'salida' : 'cerrada', T('Llega a la salida', 'Reach the exit', 'Chegue à saída'), open ? '' : T('Se abre cuando tengas todo', 'It opens once you have everything', 'Abre quando você tiver tudo'))}</ol>
      <div class="hsw"><div class="hsg" style="--c:${g[0].length}">${h}</div><div class="hsd">
      <div class="hsk"><span></span>${B(-1, 0, T('Arriba', 'Up', 'Cima'), '▲')}<span></span>${B(0, -1, T('Izquierda', 'Left', 'Esquerda'), '◀')}${B(0, 0, T('Esperar', 'Wait', 'Esperar'))}${B(0, 1, T('Derecha', 'Right', 'Direita'), '▶')}<span></span>${B(1, 0, T('Abajo', 'Down', 'Baixo'), '▼')}<span></span></div>
      <ul class="hsl">${leg('gd', ICO.ojo, `${w.gd} ${T('Si su luz amarilla te toca, vuelves al principio.', 'If their yellow light touches you, you start again.', 'Se a luz amarela tocar em você, volta ao começo.')}`)}${leg('dib', ICO[o.hide], w.hd)}${leg('va', ICO.va, T('Flecha verde: paso seguro. Roja: te van a ver.', 'Green arrow: safe step. Red: they will see you.', 'Seta verde: passo seguro. Vermelha: vão ver você.'))}</ul>
      <p>${T('Das un paso y después ellos dan el suyo.', 'You take one step, then they take theirs.', 'Você dá um passo e depois eles dão o deles.')}</p>
      <p class="hint">${o.d ? o.trick : o.used}</p></div></div></div>`;
  };
  document.head.insertAdjacentHTML('beforeend', `<style>
.cpst2 .hsw{display:flex;gap:22px;align-items:flex-start}
.hsg{--floor:#6b5d50;--wall:#17120e;--edge:#2e251d;flex:none;display:grid;grid-template-columns:repeat(var(--c),1fr);width:min(620px,58vw);padding:8px;border-radius:8px;background:var(--wall)}
.mz-mar .hsg{--floor:#2f7486;--wall:#061a22;--edge:#103c49}.mz-noche .hsg{--floor:#56607f;--wall:#10131f;--edge:#262c42}
.hsg button{position:relative;aspect-ratio:1;min-width:0;padding:0;border:0;border-radius:0;color:inherit;font:inherit;background:var(--floor);box-shadow:inset 0 0 0 1px rgba(0,0,0,.22);cursor:default}
.hsg .r{background:var(--wall);box-shadow:inset 0 0 0 1px var(--edge)}
.hsg .s{background:#e9bf45}.hsg .b.s{background:linear-gradient(rgba(233,191,69,.3),rgba(233,191,69,.3)),var(--floor)}
.hsg .x{box-shadow:inset 0 0 0 3px #a6e07c}.hsg .xx{box-shadow:inset 0 0 0 2px #c0b09a}
.hsg .a,.hsg [data-z]{cursor:pointer}
.hsg i,.hsl i,.hso i{display:block;font-style:normal}.hsg i{position:absolute;inset:8%;pointer-events:none}.hsg svg,.hsl svg,.hso svg{display:block;width:100%;height:100%}
.hsg .it{inset:4%;filter:drop-shadow(0 0 5px rgba(255,226,140,.95));animation:hsit 1.3s ease-in-out infinite alternate}@keyframes hsit{to{transform:scale(1.14)}}
.hsg .me{inset:3%;z-index:3;border-radius:50%;overflow:hidden;border:2px solid #fff;background:#fff;box-shadow:0 0 0 2px #2b78d8,0 0 14px 5px rgba(120,185,255,.9)}#campOv .hsg .me img{display:block;width:100%;height:100%;max-width:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;object-fit:cover;object-position:50% 14%}
.hsg em{position:absolute;z-index:4;left:50%;bottom:92%;transform:translateX(-50%);padding:2px 6px;border-radius:4px;font:700 12px/1.15 var(--sans,sans-serif);font-style:normal;white-space:nowrap;pointer-events:none;color:#10240a;background:#b9ec92}.hsg .xx em{color:#241c12;background:#d8c7a8}.hsg .me+em{color:#fff;background:#2b78d8}
.hsg .gd,.hsl .gd{border-radius:50%;background:#a52f1e;border:2px solid #ffe1b8}.hsg .gd{z-index:2;inset:13%}.hsg .gd svg,.hsl .gd svg{width:74%;height:74%;margin:13%}
.hsg .gd:after{content:'';position:absolute;inset:-32%;transform:rotate(var(--a));background:#7d1f12;clip-path:polygon(83% 36%,100% 50%,83% 64%)}.hsg .zz{background:#4b4f63}.hsg .zz:after{display:none}
.hsg .va{z-index:1;inset:25%;color:#b6f58a;transform:rotate(var(--a));filter:drop-shadow(0 1px 1px #000)}.hsg .no .va{color:#ff6a4f}.hsg .a:not(.no){box-shadow:inset 0 0 0 2px #9be36a}.hsg .no{box-shadow:inset 0 0 0 2px #e5513a}
.hso{list-style:none;display:flex;gap:10px;margin:0 0 12px;padding:0}.hso li{display:flex;align-items:center;gap:9px;flex:1;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.14);font-size:17px;line-height:1.25;opacity:.75}.hso .on{opacity:1;border-color:var(--gold);background:rgba(224,176,84,.13);font-weight:700}.hso .ok{border-color:#7fb95a}.hso b{color:var(--gold)}.hso .ok b{color:#a6e07c}.hso i{flex:none;width:28px;height:28px}.hso small{display:block;font-size:14px;font-weight:400}
.hsd{flex:1;display:flex;flex-direction:column;gap:12px}.hsk{display:grid;grid-template-columns:repeat(3,minmax(56px,88px));gap:6px;justify-content:center}#campOv .hsk .gbtn{min-height:46px;padding:4px}
.hsl{list-style:none;margin:0;padding:0;display:grid;gap:8px}.hsl li{display:flex;gap:10px;align-items:center;font-size:16px;line-height:1.3}.hsl i{position:relative;box-sizing:border-box;flex:none;width:30px;height:30px}.hsl .va{padding:5px;color:#b6f58a}
@media (max-width:760px),(max-height:520px){.cpst2 .hsw{flex-direction:column;align-items:center;gap:10px}.hsg{width:min(100%,80vh);box-sizing:border-box;padding:3px}.hsg em{font-size:10px;padding:1px 4px}.hsg .me{box-shadow:0 0 0 1px #2b78d8,0 0 9px 3px rgba(120,185,255,.9)}.hso{gap:6px;margin-bottom:12px}.hso li{padding:6px 8px;gap:6px;font-size:15px}.hso small{font-size:12.5px}.hso i{width:22px;height:22px}.cpst2 p{font-size:15.5px;line-height:1.4}.hsd{width:100%}}
@media (prefers-reduced-motion:reduce){.hsg .it{animation:none}}
</style>`);
})();
