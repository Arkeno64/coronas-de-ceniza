# Lo que anda suelto y donde se junta la gente en «Ver ciudad»: gallinas, gallo, perros, chanchos, el fogón, el pozo y el banco con dos vecinos charlando.
# uso: python vida.py sueltos|perros|fuego|pozo|banco <reino> <carpeta>      (una lámina por tanda: <carpeta>/<tanda>.png y .json)
#      python vida.py hoja <reino> <carpeta>                                 (las junta en img/ciudad3/vida-<reino>.webp y .json)
import sys, os, json, math; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_]
PPMV = 60; NA, NP = 8, 6
REINO = dict(aldric=dict(techo='#34507c', piedra='#b9b2a2', madera='#5f4129', pareja=('viejo', 'aldeana')))      # colores del pozo y quiénes charlan en el banco
def hoja(re, D):
    import numpy as np; from PIL import Image
    T = []
    for f in ('sueltos', 'perros', 'fuego', 'pozo', 'banco'):
        A = np.array(Image.open(f'{D}/{f}.png')); J = json.load(open(f'{D}/{f}.json')); W, H = J['cel']
        for k, d, n, f0 in J['T']:      # nombre, rumbo, cuadros y primera celda
            C = [A[(i // J['cols']) * H:(i // J['cols'] + 1) * H, i % J['cols'] * W:(i % J['cols'] + 1) * W] for i in range(f0, f0 + n)]; m = np.max([x[..., 3] for x in C], 0) > 6; ys, xs = np.where(m); assert xs.min() > 0 and xs.max() < W - 1 and ys.min() > 0 and ys.max() < H - 1, (k, d, 'se sale de la celda')
            x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; T.append((k, d, x1 - x0, y1 - y0, J['pie'][0] * W - x0, (1 - J['pie'][1]) * H - y0, [c[y0:y1, x0:x1] for c in C]))
    P = sorted([(q[3], q[2], i, j) for i, q in enumerate(T) for j in range(len(q[6]))], reverse=True); W = 3072; x = y = h = 0; pos = {}
    for b, a, i, j in P:
        if x + a > W: x = 0; y += h + 2; h = 0
        pos[i, j] = (int(x), int(y)); x += a + 2; h = max(h, b)
    H = int(y + h); S_ = np.zeros((H, W, 4), 'u1'); J = {}; PASO = dict(gallina=.26, gallina2=.26, gallo=.30, perro=.72, perro2=.72, chancho=.52); ALTO = dict(gallina=.5, gallina2=.5, gallo=.6, perro=.7, perro2=.7, chancho=.75, pozo=3, banco=1.4)
    for i, (k, d, a, b, ax, ay, C) in enumerate(T):
        q = J.setdefault(k, dict(ppm=PPMV, v=[None] * 8)); b0 = k.split('.')[0]
        if k in PASO: q['paso'] = PASO[k]
        if b0 in ALTO: q['alto'] = ALTO[b0]
        q['v'][d] = dict(w=int(a), h=int(b), ax=round(float(ax), 1), ay=round(float(ay), 1), f=[list(pos[i, j]) for j in range(len(C))])
        for j, c in enumerate(C): u, v = pos[i, j]; S_[v:v + b, u:u + a] = c
    S_[S_[..., 3] < 6] = 0; O = A_ + '/../../img/ciudad3/vida-' + re; Image.fromarray(S_).save(O + '.webp', quality=82, method=5, alpha_quality=85); json.dump(dict(w=W, h=H, p=J), open(O + '.json', 'w'), separators=(',', ':')); print(W, H, os.path.getsize(O + '.webp') // 1024, 'KB')
if __name__ == '__main__' and sys.argv[1] == 'hoja': hoja(*sys.argv[2:4]); sys.exit()
import bichos as B; from bichos import *; import base; from mathutils import Matrix
def pluma(c): m = mt('pluma', c, rug=.8, bump=.8, esc=55, variar=.35); return m
def ave(k, f, pica):      # gallina y gallo: cuerpo de gota, alas pegadas, cola en abanico; caminan cabeceando y picotean
    s = Bicho(); w = 2 * math.pi * f; gallo = k == 'gallo'; C = dict(gallina=('#8a4f28', '#5c3018', '#6e3b1d', '#2e2018'), gallina2=('#d8cfbd', '#b9ab94', '#c9bda8', '#8d7f6a'), gallo=('#7a2f16', '#c07a26', '#23322c', '#16241f'))[k]
    cu, cg, al, co = [pluma(c) for c in C]; ro = mt('cresta', '#b3221c', rug=.5, bump=.05); pa = mt('pata', '#b98a3a', rug=.6); e = 1.15 if gallo else 1
    am = 0 if pica else 1; z = .235 * e; bam = .006 * math.sin(2 * w) * am; v = lambda x, y, zz: V3((x, y * e, (zz - .235) * e + z + bam))
    s.tubo([(*v(0, .19, .31), .02, .03), (*v(0, .13, .285), .062, .070), (*v(0, .04, .25), .092, .098), (*v(0, -.06, .245), .093, .100), (*v(0, -.13, .275), .066, .076), (*v(0, -.165, .31), .04, .045)], cu, 18, 16)
    a = (.35 + 1.15 * max(0, math.sin(w)) ** .5 if pica else .0); c = v(0, -.10, .28); ad = .022 * math.sin(2 * w) * am; G = lambda x, y, zz: giraX(v(x, y - ad / e, zz), a, c); lz = .06 if gallo else .0
    s.tubo([(*v(0, -.09, .28), .062, .07), (*G(0, -.150, .335), .046, .05), (*G(0, -.172, .39 + lz * .5), .032, .034), (*G(0, -.18, .425 + lz), .028, .03)], cg, 12, 12)
    s.bola(G(0, -.187, .435 + lz), (.031, .036, .031), cg, 10, 8); p0, p1 = G(0, -.215, .432 + lz), G(0, -.258, .420 + lz); s.M.palo(p0, p1, .013, .002, pa, 7)
    n = 5 if gallo else 3; [s.bola(G(0, -.21 + i * .055 / n * (1.6 if gallo else 1), .468 + lz + (.012 if gallo else 0) * (1 - abs(i - n / 2 + .5) / n)), (.007, .012, .026 if gallo else .014), ro, 6, 5) for i in range(n)]; s.bola(G(0, -.213, .405 + lz), (.012, .011, .024 if gallo else .015), ro, 7, 5)
    for q in (-1, 1):
        s.bola(G(q * .029, -.198, .44 + lz), .0065, mt('ojo', '#14100c', rug=.2, bump=0), 5, 4)
        for i, (y, zz, l, h) in enumerate(((-.03, .265, .095, .062), (.035, .262, .095, .052), (.09, .265, .085, .036))): s.bola(v(q * (.083 - i * .006), y, zz), (.021, l * e, h * e), (al, cu, co)[i] if gallo else (al, al, cu)[i], 12, 8)
        ph = w + (0 if q > 0 else math.pi); st = .06 * math.sin(ph) * am; up = .035 * max(0, math.cos(ph)) * am; r = v(q * .042, .02, .18); pie = V3((q * .045, -.01 + -st * 1.0, .012 + up)); ro_ = V3((q * .044, .03 - st * .3, .105 + up * .5)); s.M.palo(r, ro_, .026 * e, .012, cu, 7); s.M.palo(ro_, pie, .0095, .009, pa, 6); [s.M.palo(pie, pie + V3((q * dx, dy, -.006)), .008, .004, pa, 5) for dx, dy in ((0, -.055), (.03, -.04), (-.03, -.04), (0, .03))]
    nc = 9 if gallo else 7      # cola
    for i in range(nc):
        t = i / (nc - 1) - .5; o = v(t * .05, .15, .31)
        if gallo: s.tubo([(*o, .014, .02), (*(o + V3((t * .06, .07, .10 - abs(t) * .05))), .012, .026), (*(o + V3((t * .11, .15, .11 - abs(t) * .10))), .010, .024), (*(o + V3((t * .14, .21, .03 - abs(t) * .14))), .003, .006)], co if i % 3 else al, 9, 7)
        else: s.tubo([(*o, .014, .022), (*(o + V3((t * .055, .06, .075 - abs(t) * .05))), .011, .026), (*(o + V3((t * .08, .095, .105 - abs(t) * .08))), .004, .010)], co if i % 2 else al, 7, 7)
    return s
def perro(k, f, modo):      # modo: 0 camina, 1 parado (olfatea y mueve la cola), 2 echado
    s = Bicho(); w = 2 * math.pi * f; am = modo == 0; pelo = pinta('perro2', '#b5a88f', '#33241a', 2.6, .52) if k == 'perro2' else tela('#5a3a22', fibra=140, rug=.9); osc = tela('#2f2018' if k == 'perro' else '#33241a', fibra=140, rug=.8); osc2 = mt('trufa', '#17110e', rug=.35, bump=0); cla = tela('#8a6540', fibra=140, rug=.9) if k == 'perro' else pelo; bam = .008 * math.sin(2 * w) * am
    if modo == 2:      # echado, con la cabeza sobre las manos
        r = .006 * math.sin(w); s.tubo([(0, .36, .13, .05, .06), (.01, .29, .145, .12, .125), (.0, .10, .15, .125, .13 + r), (0, -.12, .16, .125, .14 + r), (0, -.24, .18, .10, .12), (0, -.33, .21, .07, .08)], pelo, 22, 16)
        for q in (-1, 1): s.bola((q * .11, .23, .12), (.075, .13, .115), pelo, 14, 9); s.tubo([(q * .14, .20, .045, .032, .035), (q * .165, .05, .035, .028, .03), (q * .16, -.02, .03, .03, .026)], cla, 9, 8); s.tubo([(q * .085, -.20, .10, .045, .055), (q * .085, -.33, .045, .032, .036), (q * .075, -.50, .032, .03, .028)], cla, 10, 8)
        s.tubo([(0, .37, .10, .03, .03), (.09, .42, .05, .025, .025), (.20, .33, .035, .022, .022), (.24, .20, .035, .008, .008)], pelo, 12, 8); b = V3((0, -.35, .20)); h = .62
    else:
        s.tubo([(0, .32, .50, .04, .05), (0, .27, .49, .092, .105), (0, .10, .475, .095, .108), (0, -.08, .455, .112, .142), (0, -.22, .47, .105, .140), (0, -.30, .50, .07, .09)], pelo, 24, 18)
        for q in (-1, 1): s.bola((q * .075, -.20, .43 + bam), (.055, .085, .125), pelo, 12, 9); s.bola((q * .068, .235, .42 + bam), (.058, .095, .125), pelo, 12, 9)
        for i, (sx, tr) in enumerate(((-1, 1), (1, 1), (-1, 0), (1, 0))):
            a, sw = marcha(f, i, .42, tr); a *= am; sw *= am; seg = (.17, .15, .09) if tr else (.16, .16, .07); ang = (a + (.22 if tr else .06), a - (.55 if tr else .08) - sw * (.5 if tr else .9), a + (.22 if tr else .0) - sw * .8); L = sum(l * math.cos(q) for l, q in zip(seg, ang)); s.pata(sx * .075, .235 if tr else -.20, max(.40 if tr else .385, L + .025) if sw > .05 else L + .025, seg, ang, (.062, .036, .021, .026), cla, (.027, .028, osc if k == 'perro' else cla))
        co = .16 * math.sin(2 * w if modo else w) * (1.6 if modo else .7); s.tubo([(0, .30, .53, .030, .032), (co * .4, .38, .56, .022, .024), (co, .44, .62, .019, .021), (co * 1.4, .45, .70, .006, .007)], pelo, 14, 9)
        ba = (.55 + .10 * math.sin(2 * w)) if modo else .06 * math.sin(w); c = V3((0, -.24, .50)); G = lambda x, y, z: dobla(c + V3((x, y, z)), ba, c); B.dobla.L = .22; s.tubo([(0, -.20, .50, .085, .105), (*G(0, -.06, .05), .072, .085), (*G(0, -.14, .15), .055, .064), (*G(0, -.175, .19), .05, .055)], pelo, 14, 14); b = G(0, -.185, .205); h = .22 + ba * .7
    F = lambda x, y, z: giraX(b + V3((x, y, z)), h, b)
    s.tubo([(*F(0, .055, .0), .03, .035), (*F(0, .01, .012), .066, .064), (*F(0, -.06, .008), .060, .056), (*F(0, -.105, -.010), .036, .036), (*F(0, -.175, -.018), .029, .028), (*F(0, -.205, -.018), .016, .016)], pelo, 18, 14); s.bola(F(0, -.207, -.008), (.014, .012, .011), osc2, 8, 6); s.bola(F(0, -.15, -.032), (.024, .05, .014), cla, 9, 6)
    for q in (-1, 1): s.tubo([(*F(q * .045, .005, .062), .020, .012), (*F(q * .075, .012, .050), .030, .012), (*F(q * .092, .0, .0), .026, .010), (*F(q * .090, -.012, -.035), .006, .005)], osc, 9, 8); s.bola(F(q * .034, -.088, .030), .0095, osc2, 6, 5)
    return s
def chancho(f, hoza):
    s = Bicho(); w = 2 * math.pi * f; am = 0 if hoza else 1; pi = pinta('chancho', '#a87462', '#3c2c24', 1.9, .55); pez = mt('pezu', '#3a2c24'); ho = mt('morro_c', '#b8796a', rug=.5)
    s.tubo([(0, .50, .50, .07, .08), (0, .44, .47, .17, .18), (0, .22, .445, .225, .245), (0, -.05, .43, .23, .255), (0, -.28, .455, .205, .23), (0, -.42, .47, .14, .16)], pi, 26, 20)
    for q in (-1, 1): s.bola((q * .125, .33, .40), (.095, .15, .19), pi, 13, 9); s.bola((q * .125, -.25, .38), (.085, .12, .17), pi, 13, 9)
    for i, (sx, tr) in enumerate(((-1, 1), (1, 1), (-1, 0), (1, 0))): a, sw = marcha(f, i, .30, tr); a *= am; sw *= am; seg = (.13, .10, .05); ang = (a + (.15 if tr else 0), a - (.35 if tr else 0) - sw * .7, a + (.1 if tr else 0) - sw * .6); L = sum(l * math.cos(q) for l, q in zip(seg, ang)); s.pata(sx * .13, .33 if tr else -.25, L + .035, seg, ang, (.075, .048, .034, .036), pi, (.036, .038, pez))
    ba = .55 + .13 * math.sin(2 * w) if hoza else .03 * math.sin(w * 2); c = V3((0, -.34, .47)); G = lambda x, y, z: giraX(c + V3((x, y, z)), ba, c)
    s.tubo([(0, -.30, .47, .17, .20), (*G(0, -.08, .01), .155, .17), (*G(0, -.19, .0), .12, .13), (*G(0, -.28, -.03), .07, .075), (*G(0, -.35, -.045), .05, .052), (*G(0, -.375, -.047), .045, .047)], pi, 18, 16); s.bola(G(0, -.375, -.046), (.048, .014, .045), ho, 12, 8)
    for q in (-1, 1): s.bola(G(q * .016, -.388, -.044), (.008, .005, .012), pez, 6, 5); s.bola(G(q * .078, -.225, .045), .011, pez, 6, 5); s.tubo([(*G(q * .07, -.12, .105), .045, .014), (*G(q * .10, -.18, .13), .04, .012), (*G(q * .11, -.245, .085), .006, .005)], pi, 8, 8)
    s.tubo([(.03 * math.cos(t * 7) * min(1, t * 3), .52 + t * .09, .52 + .035 * math.sin(t * 7), .012, .012) for t in [i / 9 for i in range(10)]], pi, 24, 6); return s
def llama(col, e):
    n = 'fuego%s%.1f' % (col, e)
    if n in W.mats: return W.mats[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); x = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = lin(col); em.inputs[1].default_value = e; w = N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .35; p = N.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = .8; L.new(w.outputs['Facing'], p.inputs[0]); L.new(p.outputs[0], x.inputs[0]); L.new(em.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); W.mats[n] = m; return m
def fogon(f):      # piedras en ronda, leños cruzados, brasas y lenguas de fuego que cambian en cada cuadro
    s = Bicho(); R = random.Random(7); w = 2 * math.pi * f; pie = mt('piedra_f', '#7d766c', bump=.9, esc=14); le = mt('lena_f', '#4a3323', bump=1, esc=22); br = llama('#ff3a06', 1.6)
    for i in range(13): a = 2 * math.pi * i / 13 + R.uniform(-.08, .08); r = R.uniform(.095, .13); s.bola((.62 * math.cos(a), .62 * math.sin(a), r * .45), (r * 1.15, r, r * .8), pie, 9, 7)
    s.bola((0, 0, .0), (.55, .55, .05), mt('ceniza_f', '#4b4642', bump=.8, esc=30), 18, 8)
    for i in range(7): a = 2 * math.pi * i / 7 + .2; s.M.palo((.46 * math.cos(a), .46 * math.sin(a), .06), (-.05 * math.cos(a), -.05 * math.sin(a), .44), .055, .042, le, 8)
    for i in range(26): a = R.uniform(0, 6.3); r = .30 * math.sqrt(R.random()); s.bola((r * math.cos(a), r * math.sin(a), .06), (.045, .04, .03), br, 6, 5)
    for i in range(15):
        a = R.uniform(0, 6.3); r = .20 * math.sqrt(R.random()); p = R.uniform(0, 6.3); n = R.choice((1, 1, 2)); h = (.80 - r * 1.9) * (.72 + .30 * math.sin(n * w + p)); x, y = r * math.cos(a), r * math.sin(a); g = R.uniform(.07, .11); q = lambda t: .10 * t * math.sin(w + p + t * 4)
        s.tubo([(x, y, .08, g * .6, g * .6), (x * .9 + q(.3), y * .9, .08 + h * .28, g, g), (x * .6 + q(.65), y * .6, .08 + h * .62, g * .62, g * .62), (x * .3 + q(1), y * .3, .08 + h, .006, .006)], llama('#ff8a12', 2.2) if i % 3 else llama('#ff4a08', 2), 12, 9)
    return s
def pozo(c):      # brocal de piedra, dos postes, techito a dos aguas, torno con soga y balde
    s = Bicho(); M = s.M; pi = mt('piedra_p', c['piedra'], bump=1, esc=9, variar=.4); os_ = mt('hueco', '#14181a', rug=.2, bump=0); ma = mt('madera_p', c['madera'], bump=.9, esc=18); te = mt('teja_p', c['techo'], bump=.5, esc=12, variar=.35); so = tela('#a8946a', fibra=50); R = random.Random(2)
    for j in range(4):
        for i in range(15): a = 2 * math.pi * (i + .5 * (j % 2)) / 15; k = R.uniform(.96, 1.05); u = V3((math.cos(a), math.sin(a), 0)); v = V3((-u.y, u.x, 0)); M.caja(u * .70 * k + Z_ * (.12 + j * .215), u * .11, v * .137, Z_ * .098, pi)
    M.torno([(.60, .0), (.60, .84)], mt('junta', '#6e675b', bump=.6), 24, tapa=False); M.torno([(.78, 0), (.76, .02)], pi, 24)
    for i in range(12): a = 2 * math.pi * i / 12; u = V3((math.cos(a), math.sin(a), 0)); v = V3((-u.y, u.x, 0)); M.caja(u * .70 + Z_ * .905, u * .15, v * .180, Z_ * .045, pi)
    s.bola((0, 0, .60), (.60, .60, .01), os_, 24, 6)
    for q in (-1, 1): M.viga((q * .82, 0, 0), (q * .82, 0, 2.15), .13, ma); M.viga((q * .82, -.42, 1.72), (q * .82, 0, 2.05), .07, ma); M.viga((q * .82, .42, 1.72), (q * .82, 0, 2.05), .07, ma); M.viga((q * .82, -.80, 1.86), (q * .82, 0, 2.42), .09, ma); M.viga((q * .82, .80, 1.86), (q * .82, 0, 2.42), .09, ma)
    M.viga((-1.02, 0, 2.44), (1.02, 0, 2.44), .10, ma); M.palo((-.98, 0, 1.38), (.90, 0, 1.38), .075, .075, ma, 10); M.palo((-.98, 0, 1.38), (-.98, -.24, 1.50), .025, .025, ma); M.palo((-.98, -.24, 1.50), (-1.18, -.24, 1.50), .022, .022, ma)
    for i in range(9): M.palo((-.18 + i * .045, 0, 1.38), (-.14 + i * .045, 0, 1.38), .095, .095, so, 10)
    M.palo((.10, -.09, 1.38), (.10, -.09, 1.05), .014, .014, so); M.torno([(.10, .80), (.125, 1.03), (.115, 1.03), (.09, .86)], mt('duela', '#7a5634', bump=.9, esc=18), 14, (.10, -.09))
    for q in (-1, 1):      # tejas por hilada
        for j in range(6):
            t0, t1 = j / 6, (j + 1.25) / 6; p = lambda t: (q * .92 * (1 - t), 1.83 + .68 * t)
            for i in range(11): x = -1.02 + (i + .5 * (j % 2)) * .196; x0, x1 = max(-1.05, x), min(1.05, x + .185); y0, z0 = p(t0); y1, z1 = p(min(1, t1)); k = R.uniform(0, .02); x1 > x0 and M.pol([(x0, y0, z0 + .045 + k), (x1, y0, z0 + .045 + k), (x1, y1, z1 + .02), (x0, y1, z1 + .02), (x0, y0, z0 + .0), (x1, y0, z0 + .0)], [(0, 1, 2, 3), (4, 5, 1, 0)], te)
        M.pol([(-1.0, q * .90, 1.83), (1.0, q * .90, 1.83), (1.0, 0, 2.48), (-1.0, 0, 2.48)], [(0, 1, 2, 3)], ma)
    M.palo((-1.07, 0, 2.55), (1.07, 0, 2.55), .06, .06, te, 8); return s
def banco(re, c, i):      # dos vecinos sentados que se turnan para hablar: devuelve las mallas con su lugar
    G = GENTE[re]; o = []; b = Bicho(); ma = mt('madera_b', c['madera'], bump=.8, esc=16); z = None
    for j, k in enumerate(c['pareja']):
        habla = i // 4 == j; g = (1, 2, 3, 2)[i % 4] if habla else (0, 0, 1, 0)[i % 4]; d = {**G[k], 'lleva': [q for q in G[k].get('lleva', ()) if q not in ('cesta', 'baston')], 'saya': .16, 'piernas_p': SENT, 'inclina': 5, 'gesto': g, 'brazos': {}}
        if d.get('mujer'): d['falda'] = d.get('falda', .1)
        t = Traje(d, None); z = min(z or 9, t.hp - .10 * t.k); x = .40 if j else -.40; o.append((t.fin(k), (x, 0, 0), -.32 if j else .32))
    M = b.M; [M.viga((-.92, y, z), (.92, y, z), .16, ma, .055) for y in (-.07, .11)]; [M.viga((x, y, 0), (x * .96, y * .5 + .02, z - .02), .07, ma, .10) for x in (-.72, .72) for y in (-.15, .20)]; M.viga((-.72, .03, z * .45), (.72, .03, z * .45), .05, ma, .08)
    o.append((b.M.fin('banco'), (0, 0, 0), 0)); return o
def tanda(que, re):      # [(nombre, rumbos, [mallas de cada cuadro])], tamaño de la celda y dónde pisa
    c = REINO[re]; T8 = range(8); una = lambda s, n: [(s.M.fin(n), (0, 0, 0), 0)]
    if que == 'sueltos': return [q for k in ('gallina', 'gallina2', 'gallo') for q in ((k, T8, [una(ave(k, i / NA, 0), k) for i in range(NA)]), (k + '.p', T8, [una(ave(k, i / NP, 1), k) for i in range(NP)]))] + [('chancho', T8, [una(chancho(i / NA, 0), 'c') for i in range(NA)]), ('chancho.p', T8, [una(chancho(i / NP, 1), 'c') for i in range(NP)])], (96, 96), (.5, .42)
    if que == 'perros': return [q for k in ('perro', 'perro2') for q in ((k, T8, [una(perro(k, i / NA, 0), k) for i in range(NA)]), (k + '.p', T8, [una(perro(k, i / NP, 1), k) for i in range(NP)]), (k + '.e', T8, [una(perro(k, i / 4, 2), k) for i in range(4)]))], (92, 96), (.5, .36)
    if que == 'fuego': return [('fogon', [0], [una(fogon(i / 10), 'f') for i in range(10)])], (100, 110), (.5, .30)
    if que == 'pozo': return [('pozo', [5, 7], [una(pozo(c), 'p')])], (170, 240), (.5, .24)
    if que == 'banco': return [('banco', [5, 6, 7], [banco(re, c, i) for i in range(8)])], (140, 130), (.5, .28)
if __name__ == '__main__':
    que, re, D = sys.argv[1:4]; ver = int(os.environ.get('VER', 0)); s = escena(32); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    T, cel, pie = tanda(que, re); k = ver or 1; cel = (cel[0] * k, cel[1] * k); ppm = PPMV * k; L = []; J = []
    if ver: T = [(n, list(d)[-2:], q[1:2] if len(q) > 1 else q) for n, d, q in T]      # prueba de cerca
    for n, ds, cu in T:
        for d in ds: J.append([n, d, len(cu), len(L)]); L += [(q, d) for q in cu]
    cols = min(len(L), 4 if ver else 24); fil = -(-len(L) // cols); W_, H_ = cel[0] * cols, cel[1] * fil; cw, ch = cel[0] / ppm, cel[1] / ppm
    for i, (q, d) in enumerate(L):
        x, y, a = (i % cols + pie[0]) * cw - W_ / ppm / 2, (H_ / ppm / 2 - (i // cols + 1 - pie[1]) * ch) / SE, giro(d) if que != 'pozo' else {5: -.35, 7: .55}[d]; o = S(x, y); 
        for me, p, r in q: poner(s, me, o + Matrix.Rotation(a, 3, 'Z') @ V3(p), a + r)
    camara(s, 0, 0, max(W_, H_) / ppm, W_, H_); s.render.filepath = f'{D}/{que}{"-ver" if ver else ""}.png'; bpy.ops.render.render(write_still=True); json.dump(dict(cel=cel, pie=pie, cols=cols, T=J), open(f'{D}/{que}{"-ver" if ver else ""}.json', 'w'))
