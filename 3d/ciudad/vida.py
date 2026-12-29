# Lo que anda suelto y donde se junta la gente en las ciudades, distinto en cada raza: aves, perros, lobos, ciervos, focas..., el fogón, el pozo y el banco con dos vecinos charlando.
# uso: python vida.py sueltos|perros|aves|pavos|lobos|galgos|chicos|focas|ciervos|cabras|bestias - <carpeta>      (animales: una lámina por tanda, sirve para todos los reinos: <carpeta>/<tanda>.png y .json)
#      python vida.py fuego|pozo|banco <reino> <carpeta>      (con los colores y la gente del reino: <carpeta>/<tanda>-<reino>.png)
#      python vida.py hoja <reino> <carpeta>                  (junta lo que lleva ese reino en img/ciudad3/vida-<reino>.webp y .json)
import sys, os, json, math; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_]
PPMV = 60; NA, NP = 8, 6; COL = 24; GDE = {'ciervos': 44, 'cabras': 44, 'bestias': 40}      # las tandas de animales grandes van a menos píxeles por metro
r_ = lambda techo, piedra, madera, animales, pareja=('viejo', 'aldeana'), **k: dict(techo=techo, piedra=piedra, madera=madera, animales=animales.split(), pareja=pareja, **k)
# colores y forma del pozo (cubierta, agua), del fuego (llama, ronda), e = cuánto más grande es todo, sep = lugar en el banco, y qué animales andan por la ciudad
REINO = dict(aldric=r_('#34507c', '#b9b2a2', '#5f4129', 'gallina gallina2 gallo perro perro2 chancho'),
    saltmar=r_('#a8543a', '#d2c6ae', '#6e4c30', 'gallina gallina2 gallo gaviota perro gato chancho'), myrr=r_('#6a3a8c', '#dccba6', '#74482c', 'gallina gallina2 gallo galgo2 gato cabra'),
    varn=r_('#a8412e', '#cfc6b4', '#5a3824', 'gallina gallina2 gallo mastin perro2 chancho', cubierta='templete'), eldwen=r_('#5f7f3a', '#dcd8cc', '#8a6a44', 'pavo pava ganso galgo galgo2 conejo ciervo cierva', cubierta='arco', flor=('#8ab4e0', '#f0e6d2')),
    thalyr=r_('#3f5a34', '#8f8c7e', '#4e3a28', 'faisan faisana lobo zorro conejo ciervo cierva', cubierta='ramas', flor=('#d8d0a0', '#7a9a4a')), khardun=r_('#5c5f68', '#8d8a86', '#5a3c26', 'gallina gallina2 gallo mastin perro2 cabra', sep=.56, bajo=.8),
    durnhal=r_('#7a4a24', '#7c7068', '#4c301e', 'gallina gallina2 gallo mastin perro chancho cabra', sep=.56, bajo=.8), umbral=r_('#2a2830', '#3c3a42', '#2c2426', 'cuervo sabueso espectro', cubierta='horca', agua='#46ff9a', llama=('#30ff84', '#12c060', '#0c8a48'), ronda='craneos'),
    troll=r_('#6a5236', '#7f7a6c', '#5a4630', 'gallina gallina2 gallo lobo mastin jabali', cubierta='cuero', e=1.3, sep=.62), gnomo=r_('#b0342a', '#a89c86', '#7a5434', 'gallina gallina2 gallo gato perro2 conejo cabra', cubierta='hongo', bajo=.62, sep=.42),
    hada=r_('#c86aa8', '#c8c0cc', '#7c6a54', 'ganso pava zorro gato conejo ciervob ciervab', cubierta='flores', bajo=.85, agua='#8fd8ff', flor=('#e89ac8', '#f4e4f0', '#b0a0ea'), llama=('#ff8ad8', '#b070ff', '#8a50e0'), ronda='hongos', sep=.48),
    centauro=r_('#9a5a30', '#b09a78', '#6a4a2c', 'gallina gallina2 gallo galgo2 perro cabra', cubierta='cuero', e=1.25, mesa=1), gigante=r_('#4a5c70', '#8c98a4', '#4c3a2e', 'ganso lobo2 lobo cabra mamut', cubierta='colmillos', e=1.6, sep=.72, agua='#9fe0ff', llama=('#8fdcff', '#3a9cf0', '#2a6ad0')),
    triton=r_('#e0705a', '#a8c0b8', '#8a6a50', 'gaviota cangrejo foca tortuga', cubierta='concha', agua='#58e8e0', ronda='coral', llama=('#7ff0e0', '#30c0c8', '#2090b0')))
PASO = dict(gallina=.26, gallina2=.26, gallo=.30, perro=.72, perro2=.72, chancho=.52, ganso=.42, pavo=.46, pava=.44, faisan=.34, faisana=.32, gaviota=.26, cuervo=.26, lobo=.86, lobo2=.86, mastin=.86, zorro=.58, galgo=.82, galgo2=.82, gato=.42, sabueso=.86, conejo=.50, cangrejo=.30, tortuga=.30, foca=.42, ciervo=1.35, cierva=1.35, ciervob=1.35, ciervab=1.35, cabra=.68, jabali=.62, mamut=.95, espectro=1.6)
ALTO = dict(gallina=.5, gallina2=.5, gallo=.6, perro=.7, perro2=.7, chancho=.75, pozo=3, banco=1.4, ganso=.85, pavo=.9, pava=.8, faisan=.6, faisana=.55, gaviota=.45, cuervo=.45, lobo=.85, lobo2=.85, mastin=.85, zorro=.5, galgo=.8, galgo2=.8, gato=.4, sabueso=.85, conejo=.3, cangrejo=.2, tortuga=.35, foca=.7, ciervo=1.7, cierva=1.6, ciervob=1.7, ciervab=1.6, cabra=.95, jabali=.8, mamut=1.5, espectro=1.7)
ANIM = dict(sueltos='gallina gallina2 gallo chancho', perros='perro perro2', aves='ganso pava faisana gaviota cuervo', pavos='pavo faisan', lobos='lobo lobo2 mastin sabueso', galgos='galgo galgo2 zorro gato', chicos='conejo cangrejo tortuga', focas='foca', ciervos='ciervo cierva ciervob ciervab', cabras='cabra jabali', bestias='mamut espectro'); ANIM = {k: v.split() for k, v in ANIM.items()}
def hoja(re, D):
    import numpy as np; from PIL import Image
    T = []
    for f in [q for q in ANIM if any(k in REINO[re]['animales'] for k in ANIM[q])] + [q + '-' + re for q in ('fuego', 'pozo', 'banco')]:
        A = np.array(Image.open(f'{D}/{f}.png')); J = json.load(open(f'{D}/{f}.json')); W, H = J['cel']; pp = J.get('ppm', PPMV)
        for k, d, n, f0 in J['T']:      # nombre, rumbo, cuadros y primera celda
            if f in ANIM and k.split('.')[0] not in REINO[re]['animales']: continue
            C = [A[(i // J['cols']) * H:(i // J['cols'] + 1) * H, i % J['cols'] * W:(i % J['cols'] + 1) * W] for i in range(f0, f0 + n)]; m = np.max([x[..., 3] for x in C], 0) > 6; ys, xs = np.where(m); assert xs.min() > 0 and xs.max() < W - 1 and ys.min() > 0 and ys.max() < H - 1, (k, d, 'se sale de la celda')
            x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; T.append((k, d, x1 - x0, y1 - y0, J['pie'][0] * W - x0, (1 - J['pie'][1]) * H - y0, [c[y0:y1, x0:x1] for c in C], pp))
    P = sorted([(q[3], q[2], i, j) for i, q in enumerate(T) for j in range(len(q[6]))], reverse=True); W = 3072; x = y = h = 0; pos = {}
    for b, a, i, j in P:
        if x + a > W: x = 0; y += h + 2; h = 0
        pos[i, j] = (int(x), int(y)); x += a + 2; h = max(h, b)
    H = int(y + h); S_ = np.zeros((H, W, 4), 'u1'); J = {}; 
    for i, (k, d, a, b, ax, ay, C, pp) in enumerate(T):
        q = J.setdefault(k, dict(ppm=pp, v=[None] * 8)); b0 = k.split('.')[0]
        if k in PASO: q['paso'] = PASO[k]
        if b0 in ALTO: q['alto'] = round(ALTO[b0] * (REINO[re].get('e', 1) if b0 in ('pozo', 'banco') else 1), 2)
        q['v'][d] = dict(w=int(a), h=int(b), ax=round(float(ax), 1), ay=round(float(ay), 1), f=[list(pos[i, j]) for j in range(len(C))])
        for j, c in enumerate(C): u, v = pos[i, j]; S_[v:v + b, u:u + a] = c
    S_[S_[..., 3] < 6] = 0; O = A_ + '/../../img/ciudad3/vida-' + re; Image.fromarray(S_).save(O + '.webp', quality=82, method=5, alpha_quality=85); json.dump(dict(w=W, h=H, p=J), open(O + '.json', 'w'), separators=(',', ':')); print(W, H, os.path.getsize(O + '.webp') // 1024, 'KB')
if __name__ == '__main__' and sys.argv[1] == 'hoja': hoja(*sys.argv[2:4]); sys.exit()
import bichos as B; from bichos import *; import base; from mathutils import Matrix; from razas import brillo, hueso; NA, NP = 8, 6
def pluma(c): m = mt('pluma', c, rug=.8, bump=.8, esc=55, variar=.35); return m
def ave(k, f, pica):      # gallina y gallo: cuerpo de gota, alas pegadas, cola en abanico; caminan cabeceando y picotean
    s = Bicho(); w = 2 * math.pi * f; gallo = k == 'gallo'; C = dict(gallina=('#8a4f28', '#5c3018', '#6e3b1d', '#2e2018'), gallina2=('#d8cfbd', '#b9ab94', '#c9bda8', '#8d7f6a'), gallo=('#7a2f16', '#c07a26', '#23322c', '#16241f'), ganso=('#d8d4c8', '#e2ded4', '#a8a298', '#c8c4ba'), pavo=('#17406e', '#1d5a96', '#6a5a44', '#1f6a4e'), pava=('#6a5a48', '#4a6a5a', '#54483a', '#3e362c'), faisan=('#7a3c1a', '#1d4a3c', '#8a5a2c', '#6a4622'), faisana=('#8a6e4a', '#94785a', '#6a5236', '#5a462e'), gaviota=('#dcdad4', '#e4e2dc', '#7e858c', '#34363a'), cuervo=('#1e2028', '#22252e', '#181a22', '#14151c'))[k]; PI = dict(ganso='#d8782a', gaviota='#dca832', cuervo='#2a2a2e', pavo='#8a8478', pava='#8a8478').get(k, '#b98a3a'); CUE = dict(ganso=.17, pavo=.13, pava=.12, faisan=.03, faisana=.02).get(k, 0); cres = k[:4] == 'gall'; larga = k in ('pavo', 'faisan')
    cu, cg, al, co = [pluma(c) for c in C]; ro = mt('cresta', '#b3221c', rug=.5, bump=.05); pa = mt('pata', PI, rug=.6); e = 1.15 if gallo else 1
    am = 0 if pica else 1; z = .235 * e; bam = .006 * math.sin(2 * w) * am; v = lambda x, y, zz: V3((x, y * e, (zz - .235) * e + z + bam))
    s.tubo([(*v(0, .19, .31), .02, .03), (*v(0, .13, .285), .062, .070), (*v(0, .04, .25), .092, .098), (*v(0, -.06, .245), .093, .100), (*v(0, -.13, .275), .066, .076), (*v(0, -.165, .31), .04, .045)], cu, 18, 16)
    a = (.35 + 1.15 * max(0, math.sin(w)) ** .5 if pica else .0); c = v(0, -.10, .28); ad = .022 * math.sin(2 * w) * am; G = lambda x, y, zz: giraX(v(x, y - ad / e, zz), a, c); lz = .06 if gallo else CUE
    s.tubo([(*v(0, -.09, .28), .062, .07), (*G(0, -.150, .335), .046, .05), (*G(0, -.172, .39 + lz * .5), .032, .034), (*G(0, -.18, .425 + lz), .028, .03)], cg, 12, 12)
    s.bola(G(0, -.187, .435 + lz), (.031, .036, .031), cg, 10, 8); p0, p1 = G(0, -.215, .432 + lz), G(0, -.258 - (.02 if k in ('ganso', 'gaviota', 'cuervo') else 0), .420 + lz); s.M.palo(p0, p1, .020 if k == 'ganso' else .013, .008 if k == 'ganso' else .002, pa, 7)
    n = 5 if gallo else 3; cres and [s.bola(G(0, -.21 + i * .055 / n * (1.6 if gallo else 1), .468 + lz + (.012 if gallo else 0) * (1 - abs(i - n / 2 + .5) / n)), (.007, .012, .026 if gallo else .014), ro, 6, 5) for i in range(n)]; cres and s.bola(G(0, -.213, .405 + lz), (.012, .011, .024 if gallo else .015), ro, 7, 5)
    for q in (-1, 1):
        s.bola(G(q * .029, -.198, .44 + lz), .0065, mt('ojo', '#14100c', rug=.2, bump=0), 5, 4)
        for i, (y, zz, l, h) in enumerate(((-.03, .265, .095, .062), (.035, .262, .095, .052), (.09, .265, .085, .036))): s.bola(v(q * (.083 - i * .006), y, zz), (.021, l * e, h * e), (al, cu, co)[i] if gallo else (al, al, cu)[i], 12, 8)
        ph = w + (0 if q > 0 else math.pi); st = .06 * math.sin(ph) * am; up = .035 * max(0, math.cos(ph)) * am; r = v(q * .042, .02, .18); pie = V3((q * .045, -.01 + -st * 1.0, .012 + up)); ro_ = V3((q * .044, .03 - st * .3, .105 + up * .5)); s.M.palo(r, ro_, .026 * e, .012, cu, 7); s.M.palo(ro_, pie, .0095, .009, pa, 6); [s.M.palo(pie, pie + V3((q * dx, dy, -.006)), .008, .004, pa, 5) for dx, dy in ((0, -.055), (.03, -.04), (-.03, -.04), (0, .03))]
    if k in ('pavo', 'pava'): [(s.M.palo(G(0, -.18, .455 + lz), G(q * .02, -.165, .505 + lz), .003, .003, co, 4), s.bola(G(q * .02, -.165, .51 + lz), .008, cg, 5, 4)) for q in (-1, 0, 1)]      # penacho
    if larga:      # cola que arrastra: la del pavo real, con ojos dorados y azules
        n = 15 if k == 'pavo' else 7; an = .30 if k == 'pavo' else .10; Lc = .78 if k == 'pavo' else .62; oj, oa = mt('ojo_p', '#b98a2a', rug=.5), mt('ojo_a', '#1d3f9a', rug=.4)
        for i in range(n):
            u = i / (n - 1) * 2 - 1; l = Lc * (1 - .22 * u * u); g = lambda y: (u * an * (y / Lc) ** .7 * .8, .13 + y, .30 - .20 * (y / Lc) ** .8 + (1 - u * u) * .05); s.tubo([(*g(.01), .02, .02), (*g(l * .4), .035, .014), (*g(l * .8), .036, .010), (*g(l), .012, .004)], co if i % 2 or k == 'pavo' else al, 10, 7)
            if k == 'pavo': [(s.bola(V3(g(l * v)) + Z_ * .012, (.026, .034, .008), oj, 7, 4), s.bola(V3(g(l * v)) + Z_ * .017, (.013, .018, .008), oa, 6, 4)) for v in ((.95, .62) if i % 2 else (.80, .45))]
        return s
    nc = 9 if gallo else 7      # cola
    for i in range(nc):
        t = i / (nc - 1) - .5; o = v(t * .05, .15, .31)
        if gallo: s.tubo([(*o, .014, .02), (*(o + V3((t * .06, .07, .10 - abs(t) * .05))), .012, .026), (*(o + V3((t * .11, .15, .11 - abs(t) * .10))), .010, .024), (*(o + V3((t * .14, .21, .03 - abs(t) * .14))), .003, .006)], co if i % 3 else al, 9, 7)
        elif k in ('ganso', 'gaviota', 'cuervo'): s.tubo([(*(o + Z_ * -.02), .016, .018), (*(o + V3((t * .05, .08, -.03))), .013, .010), (*(o + V3((t * .09, .16 if k != 'ganso' else .11, -.05))), .006, .004)], co if i % 2 or k != 'gaviota' else al, 7, 7)
        else: s.tubo([(*o, .014, .022), (*(o + V3((t * .055, .06, .075 - abs(t) * .05))), .011, .026), (*(o + V3((t * .08, .095, .105 - abs(t) * .08))), .004, .010)], co if i % 2 else al, 7, 7)
    return s
PELAJE = dict(lobo=('#4c4a48', '#262428', '#7a746a'), lobo2=('#c8c8c4', '#a8a8a8', '#dcdad4'), mastin=('#3a2c24', '#1c1614', '#7a4e2c'), zorro=('#86421c', '#2a1a14', '#3a221a'), galgo=('#a8a6a0', '#8a8884', '#bcbab4'), galgo2=('#b58a52', '#94683a', '#c8a472'), gato=('#7a6248', '#4a3a2c', '#c8b698'), sabueso=(('#1f9a68', .55), ('#46ff9a', 1.6), ('#2ac080', .9)))      # cuerpo, orejas y patas
def perro(k, f, modo):      # modo: 0 camina, 1 parado (olfatea y mueve la cola), 2 echado
    s = Bicho(); w = 2 * math.pi * f; am = modo == 0; pelo = pinta('perro2', '#b5a88f', '#33241a', 2.6, .52) if k == 'perro2' else tela('#5a3a22', fibra=140, rug=.9); osc = tela('#2f2018' if k == 'perro' else '#33241a', fibra=140, rug=.8); osc2 = mt('trufa', '#17110e', rug=.35, bump=0); cla = tela('#8a6540', fibra=140, rug=.9) if k == 'perro' else pelo; bam = .008 * math.sin(2 * w) * am; lob = k in ('lobo', 'lobo2', 'zorro', 'sabueso', 'gato'); cg = dict(lobo=1.7, lobo2=1.7, zorro=1.9, sabueso=1.4).get(k, 1); X = PELAJE.get(k)
    if X: pelo, osc, cla = [brillo(*c) if isinstance(c, tuple) else tela(c, fibra=140, rug=.9) for c in X]
    if k == 'sabueso': osc2 = brillo('#d8ffe8', 5)
    if modo == 2:      # echado, con la cabeza sobre las manos
        r = .006 * math.sin(w); s.tubo([(0, .36, .13, .05, .06), (.01, .29, .145, .12, .125), (.0, .10, .15, .125, .13 + r), (0, -.12, .16, .125, .14 + r), (0, -.24, .18, .10, .12), (0, -.33, .21, .07, .08)], pelo, 22, 16)
        for q in (-1, 1): s.bola((q * .11, .23, .12), (.075, .13, .115), pelo, 14, 9); s.tubo([(q * .14, .20, .045, .032, .035), (q * .165, .05, .035, .028, .03), (q * .16, -.02, .03, .03, .026)], cla, 9, 8); s.tubo([(q * .085, -.20, .10, .045, .055), (q * .085, -.33, .045, .032, .036), (q * .075, -.50, .032, .03, .028)], cla, 10, 8)
        s.tubo([(0, .37, .10, .03, .03), (.09, .42, .05, .025 * cg, .025 * cg), (.20, .33, .035, .022 * cg, .022 * cg), (.24, .20, .035, .008, .008)], pelo, 12, 8); b = V3((0, -.35, .20)); h = .62
    else:
        s.tubo([(0, .32, .50, .04, .05), (0, .27, .49, .092, .105), (0, .10, .475, .095, .108), (0, -.08, .455, .112, .142), (0, -.22, .47, .105, .140), (0, -.30, .50, .07, .09)], pelo, 24, 18)
        for q in (-1, 1): s.bola((q * .075, -.20, .43 + bam), (.055, .085, .125), pelo, 12, 9); s.bola((q * .068, .235, .42 + bam), (.058, .095, .125), pelo, 12, 9)
        for i, (sx, tr) in enumerate(((-1, 1), (1, 1), (-1, 0), (1, 0))):
            a, sw = marcha(f, i, .42, tr); a *= am; sw *= am; seg = (.17, .15, .09) if tr else (.16, .16, .07); ang = (a + (.22 if tr else .06), a - (.55 if tr else .08) - sw * (.5 if tr else .9), a + (.22 if tr else .0) - sw * .8); L = sum(l * math.cos(q) for l, q in zip(seg, ang)); s.pata(sx * .075, .235 if tr else -.20, max(.40 if tr else .385, L + .025) if sw > .05 else L + .025, seg, ang, (.062, .036, .021, .026), cla, (.027, .028, osc if k == 'perro' else cla))
        co = .16 * math.sin(2 * w if modo else w) * (1.6 if modo else .7); s.tubo([(0, .30, .53, .030, .032), (co * .4, .38, .56, .022, .024), (co, .44, .62, .019, .021), (co * 1.4, .45, .70, .006, .007)] if not lob else [(0, .30, .52, .030, .032), (co * .3, .40, .47, .030 * cg, .032 * cg), (co * .6, .50, .38, .032 * cg, .034 * cg), (co * .9, .56, .27, .008, .008)], pelo, 14, 9)
        if lob and k != 'gato': s.tubo([(0, -.12, .50, .10, .13), (0, -.22, .52, .125, .165), (0, -.30, .56, .10, .14), (0, -.34, .60, .05, .07)], osc if k in ('lobo', 'sabueso') else pelo, 12, 14)      # melena del cuello
        ba = (.55 + .10 * math.sin(2 * w)) if modo else .06 * math.sin(w); c = V3((0, -.24, .50)); G = lambda x, y, z: dobla(c + V3((x, y, z)), ba, c); B.dobla.L = .22; s.tubo([(0, -.20, .50, .085, .105), (*G(0, -.06, .05), .072, .085), (*G(0, -.14, .15), .055, .064), (*G(0, -.175, .19), .05, .055)], pelo, 14, 14); b = G(0, -.185, .205); h = .22 + ba * .7
    F = lambda x, y, z: giraX(b + V3((x, y, z)), h, b)
    s.tubo([(*F(0, .055, .0), .03, .035), (*F(0, .01, .012), .066, .064), (*F(0, -.06, .008), .060, .056), (*F(0, -.105, -.010), .036, .036), (*F(0, -.175, -.018), .029, .028), (*F(0, -.205, -.018), .016, .016)], pelo, 18, 14); s.bola(F(0, -.207, -.008), (.014, .012, .011), osc2, 8, 6); s.bola(F(0, -.15, -.032), (.024, .05, .014), cla, 9, 6)
    for q in (-1, 1):
        if lob: s.tubo([(*F(q * .040, .012, .055), .024, .014), (*F(q * .052, .016, .100), .017, .010), (*F(q * .058, .016, .140), .003, .003)], osc, 8, 8); s.bola(F(q * .034, -.088, .030), .0095, brillo('#d8ffe8', 6) if k == 'sabueso' else osc2, 6, 5); continue
        s.tubo([(*F(q * .045, .005, .062), .020, .012), (*F(q * .075, .012, .050), .030, .012), (*F(q * .092, .0, .0), .026, .010), (*F(q * .090, -.012, -.035), .006, .005)], osc, 9, 8); s.bola(F(q * .034, -.088, .030), .0095, osc2, 6, 5)
    if k == 'zorro': s.bola((.24, .20, .035) if modo == 2 else (co * .85, .54, .30), (.032, .045, .045), osc if 0 else tela('#e6ded0', fibra=140), 8, 6)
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
def fogon(f, c={}):      # piedras en ronda, leños cruzados, brasas y lenguas de fuego que cambian en cada cuadro
    s = Bicho(); R = random.Random(7); w = 2 * math.pi * f; pie = mt('piedra_f', '#7d766c', bump=.9, esc=14); le = mt('lena_f', '#4a3323', bump=1, esc=22); ll = c.get('llama', ('#ff8a12', '#ff4a08', '#ff3a06')); ro = c.get('ronda', 'piedra'); br = llama(ll[2], 1.6)
    for i in range(13):
        a = 2 * math.pi * i / 13 + R.uniform(-.08, .08); r = R.uniform(.095, .13); s.bola((.62 * math.cos(a), .62 * math.sin(a), r * .45), (r * 1.15, r, r * .8), mt('coral%d' % (i % 3), ('#e0705a', '#e8a04a', '#d8c8b4')[i % 3], bump=.8, esc=30) if ro == 'coral' else mt('piedra_n', '#34323a', bump=.9, esc=14) if ro == 'craneos' else pie, 9, 7); x, y = .74 * math.cos(a), .74 * math.sin(a); u = V3((math.cos(a), math.sin(a), 0))
        if ro == 'craneos' and i % 3 == 0: h = hueso(); s.bola((x, y, .22), (.10, .10, .10), h, 9, 7); s.bola(V3((x, y, .15)) + u * .05, (.06, .06, .05), h, 7, 5); [s.bola(V3((x, y, .23)) + u * .085 + V3((-u.y, u.x, 0)) * q * .04, .028, brillo('#46ff9a', 3), 6, 5) for q in (-1, 1)]
        if ro == 'hongos' and i % 2 == 0: h = R.uniform(.16, .34); s.M.palo((x, y, 0), (x, y, h), .035, .028, mt('pie_h', '#eadfd0'), 8); s.bola((x, y, h), (.11, .11, .075), mt('som%d' % (i % 4), ('#c0407a', '#e0e0e0', '#8a50c0')[i % 4 % 3], rug=.5), 10, 7); [s.bola((x + .06 * math.cos(b), y + .06 * math.sin(b), h + .06), .014, brillo('#ffd0f0', 2.), 5, 4) for b in (.4, 2.5, 4.6)]
        if ro == 'coral' and i % 2 == 0: k = mt('rama_c%d' % (i % 4), ('#e0604a', '#e8a04a', '#c04a70')[i % 4 % 3], bump=.6, esc=30); [s.tubo([(x, y, 0, .035, .035), (x + dx * .5, y + dy * .5, h * .6, .026, .026), (x + dx, y + dy, h, .010, .010)], k, 7, 6) for dx, dy, h in ((.05, .02, .38), (-.08, .04, .28), (.02, -.09, .24))]
    s.bola((0, 0, .0), (.55, .55, .05), mt('ceniza_f', '#4b4642', bump=.8, esc=30), 18, 8)
    for i in range(0 if ro == 'coral' else 7): a = 2 * math.pi * i / 7 + .2; s.M.palo((.46 * math.cos(a), .46 * math.sin(a), .06), (-.05 * math.cos(a), -.05 * math.sin(a), .44), .055, .042, le, 8)
    for i in range(26): a = R.uniform(0, 6.3); r = .30 * math.sqrt(R.random()); s.bola((r * math.cos(a), r * math.sin(a), .06), (.045, .04, .03), br, 6, 5)
    if ro == 'coral':      # sin fuego bajo el mar: una perla encendida en su valva, con burbujas de luz
        va = mt('valva', '#e8d8c8', rug=.4, bump=.4); s.bola((0, 0, .10), (.42, .42, .12), va, 20, 8); [s.M.palo((.12 * math.cos(a), .12 * math.sin(a), .2), (.44 * math.cos(a), .44 * math.sin(a), .24), .03, .045, va, 6) for a in [2 * math.pi * i / 14 for i in range(14)]]; s.bola((0, 0, .36 + .01 * math.sin(w)), .17, brillo(ll[0], 2.4), 18, 12)
        for i in range(16): u = (f + i / 16) % 1; a = i * 2.4; r = .12 + .16 * math.sin(i * 1.7) ** 2; s.bola((r * math.cos(a + u), r * math.sin(a + u), .35 + u * .9), .018 + .02 * (1 - u) * (i % 3 + 1) / 2, brillo(ll[1], 2.), 7, 5)
        return s
    for i in range(15):
        a = R.uniform(0, 6.3); r = .20 * math.sqrt(R.random()); p = R.uniform(0, 6.3); n = R.choice((1, 1, 2)); h = (.80 - r * 1.9) * (.72 + .30 * math.sin(n * w + p)); x, y = r * math.cos(a), r * math.sin(a); g = R.uniform(.07, .11); q = lambda t: .10 * t * math.sin(w + p + t * 4)
        s.tubo([(x, y, .08, g * .6, g * .6), (x * .9 + q(.3), y * .9, .08 + h * .28, g, g), (x * .6 + q(.65), y * .6, .08 + h * .62, g * .62, g * .62), (x * .3 + q(1), y * .3, .08 + h, .006, .006)], llama(ll[0], 2.2) if i % 3 else llama(ll[1], 2), 12, 9)
    return s
def pozo(c):      # brocal de piedra, dos postes, techito a dos aguas, torno con soga y balde
    s = Bicho(); M = s.M; pi = mt('piedra_p', c['piedra'], bump=1, esc=9, variar=.4); os_ = brillo(c['agua'], .9) if c.get('agua') else mt('hueco', '#14181a', rug=.2, bump=0); cub = c.get('cubierta'); ma = mt('madera_p', c['madera'], bump=.9, esc=18); te = mt('teja_p', c['techo'], bump=.5, esc=12, variar=.35); so = tela('#a8946a', fibra=50); R = random.Random(2)
    for j in range(4):
        for i in range(15): a = 2 * math.pi * (i + .5 * (j % 2)) / 15; k = R.uniform(.96, 1.05); u = V3((math.cos(a), math.sin(a), 0)); v = V3((-u.y, u.x, 0)); M.caja(u * .70 * k + Z_ * (.12 + j * .215), u * .11, v * .137, Z_ * .098, pi)
    M.torno([(.60, .0), (.60, .84)], mt('junta', '#6e675b', bump=.6), 24, tapa=False); M.torno([(.78, 0), (.76, .02)], pi, 24)
    for i in range(12): a = 2 * math.pi * i / 12; u = V3((math.cos(a), math.sin(a), 0)); v = V3((-u.y, u.x, 0)); M.caja(u * .70 + Z_ * .905, u * .15, v * .180, Z_ * .045, pi)
    s.bola((0, 0, .72 if c.get('agua') else .60), (.60, .60, .01), os_, 24, 6)
    if cub and cub not in ('cuero', 'hongo'): return cubre(s, c, cub, ma, te, so, pi)
    for q in (-1, 1): M.viga((q * .82, 0, 0), (q * .82, 0, 2.15), .13, ma); M.viga((q * .82, -.42, 1.72), (q * .82, 0, 2.05), .07, ma); M.viga((q * .82, .42, 1.72), (q * .82, 0, 2.05), .07, ma); M.viga((q * .82, -.80, 1.86), (q * .82, 0, 2.42), .09, ma); M.viga((q * .82, .80, 1.86), (q * .82, 0, 2.42), .09, ma)
    M.viga((-1.02, 0, 2.44), (1.02, 0, 2.44), .10, ma); M.palo((-.98, 0, 1.38), (.90, 0, 1.38), .075, .075, ma, 10); M.palo((-.98, 0, 1.38), (-.98, -.24, 1.50), .025, .025, ma); M.palo((-.98, -.24, 1.50), (-1.18, -.24, 1.50), .022, .022, ma)
    for i in range(9): M.palo((-.18 + i * .045, 0, 1.38), (-.14 + i * .045, 0, 1.38), .095, .095, so, 10)
    M.palo((.10, -.09, 1.38), (.10, -.09, 1.05), .014, .014, so); M.torno([(.10, .80), (.125, 1.03), (.115, 1.03), (.09, .86)], mt('duela', '#7a5634', bump=.9, esc=18), 14, (.10, -.09))
    if cub == 'hongo':      # sombrero de hongo
        s.M.torno([(.2, 2.2), (1.25, 2.12), (1.28, 2.26), (1.02, 2.62), (.55, 2.88), (.02, 2.96)], te, 28); s.M.torno([(1.24, 2.13), (.15, 2.32)], mt('laminas', '#e8dcc0', bump=.5), 28, tapa=False)
        for i in range(15): a = i * 2.4; g = .2 + .72 * (i / 15) ** .7; s.bola((1.2 * g * math.cos(a), 1.2 * g * math.sin(a), 2.95 - .62 * g ** 2.3), (.11, .11, .035), mt('lunar', '#f0e6d2'), 9, 6)
        return s
    if cub == 'cuero':      # cueros cosidos y tensos sobre los palos
        n = 12
        for q in (-1, 1):
            P = [(-1.12 + 2.24 * i / n, q * (1 - v) * 1.0, 1.80 + .72 * v - .10 * math.sin(math.pi * v) - .05 * math.sin(math.pi * 3 * i / n) ** 2 * (1 - v)) for v in [k / 6 for k in range(7)] for i in range(n + 1)]; M.pol(P, [(a * (n + 1) + b, a * (n + 1) + b + 1, (a + 1) * (n + 1) + b + 1, (a + 1) * (n + 1) + b) for a in range(6) for b in range(n)], pinta('cuero_p%d' % q, c['techo'], '#a8906a' if q > 0 else '#4a3826', 1.4, .55), True)
            [s.M.palo((x, q * 1.0, 1.81), (x + .03, q * 1.02, 1.55), .02, .006, so, 5) for x in (-1, -.6, -.2, .25, .65, 1.05)]
        for x in (-1.05, 1.05): [M.palo((x, q * .1, 2.42), (x * 1.06, -q * .35, 2.95), .045, .012, hueso(), 7) for q in (-1, 1)]
        return s
    for q in (-1, 1):      # tejas por hilada
        for j in range(6):
            t0, t1 = j / 6, (j + 1.25) / 6; p = lambda t: (q * .92 * (1 - t), 1.83 + .68 * t)
            for i in range(11): x = -1.02 + (i + .5 * (j % 2)) * .196; x0, x1 = max(-1.05, x), min(1.05, x + .185); y0, z0 = p(t0); y1, z1 = p(min(1, t1)); k = R.uniform(0, .02); x1 > x0 and M.pol([(x0, y0, z0 + .045 + k), (x1, y0, z0 + .045 + k), (x1, y1, z1 + .02), (x0, y1, z1 + .02), (x0, y0, z0 + .0), (x1, y0, z0 + .0)], [(0, 1, 2, 3), (4, 5, 1, 0)], te)
        M.pol([(-1.0, q * .90, 1.83), (1.0, q * .90, 1.83), (1.0, 0, 2.48), (-1.0, 0, 2.48)], [(0, 1, 2, 3)], ma)
    M.palo((-1.07, 0, 2.55), (1.07, 0, 2.55), .06, .06, te, 8); return s
def cubre(s, c, cub, ma, te, so, pi):      # lo que hay sobre el brocal en los pueblos que no usan techo de tejas
    M = s.M; R = random.Random(9); pf = [mt('flor%d' % i, q, rug=.6) for i, q in enumerate(c.get('flor', ('#e8e0d0',)))]; ve = mt('verde_p', '#4f6e36', bump=.6, esc=20); U_ = lambda a, r, z: V3((r * math.cos(a), r * math.sin(a), z))
    def ramo(p, r, n): [s.bola(V3(p) + V3((R.uniform(-r, r), R.uniform(-r, r), R.uniform(-r, r))), R.uniform(.045, .085), ve if R.random() < .5 else R.choice(pf), 7, 5) for _ in range(n)]
    def balde(x, y, z0, z1): M.palo((x, y, z1), (x, y, z0 + .25), .014, .014, so); M.torno([(.10, z0), (.125, z0 + .23), (.115, z0 + .23), (.09, z0 + .06)], mt('duela', '#7a5634', bump=.9, esc=18), 14, (x, y))
    if cub == 'templete':      # cuatro columnas y tejadito romano
        ma_ = mt('marmol', '#dcd6c8', bump=.3, esc=8)
        for x in (-.86, .86):
            for y in (-.62, .62): M.torno([(.13, 0), (.13, .12), (.095, .16), (.08, 1.95), (.12, 2.02), (.13, 2.10)], ma_, 14, (x, y))
        M.cubo(-1.05, 1.05, -.80, .80, 2.10, 2.26, ma_); [M.pol([(-1.12, q * .90, 2.26), (1.12, q * .90, 2.26), (1.12, 0, 2.72), (-1.12, 0, 2.72)], [(0, 1, 2, 3)], te) for q in (-1, 1)]; [M.pol([(x, -.84, 2.26), (x, .84, 2.26), (x, 0, 2.68)], [(0, 1, 2)], ma_) for x in (-1.04, 1.04)]
        for q in (-1, 1): [M.viga((x, q * .92, 2.29), (x, 0, 2.76), .07, te) for x in [-1.08 + .24 * i for i in range(10)]]
        M.palo((-1.14, 0, 2.77), (1.14, 0, 2.77), .06, .06, te, 8); balde(0, 0, 1.15, 2.1)
    if cub in ('arco', 'flores'):      # arco de piedra blanca o de tallos, con flores trepadas
        mm = pi if cub == 'arco' else mt('tallo', '#6e7f4a', bump=.6, esc=20); A = [(-.86 * math.cos(a), 0, .55 + 1.75 * math.sin(a) ** .85 if 0 < a < 3.14 else 0) for a in [math.pi * i / 16 for i in range(17)]]; s.tubo([(x, y, z, .075, .075) for x, y, z in A], mm, 40, 10); cub == 'flores' and s.tubo([(x, .10 * math.sin(i * 1.3), z + .03, .045, .045) for i, (x, y, z) in enumerate(A)], ve, 40, 7)
        [ramo(A[i], .13, 9 if cub == 'arco' else 14) for i in ((1, 3, 5, 11, 14) if cub == 'arco' else range(1, 16))]; [ramo(U_(a, .84, .15), .12, 8) for a in [R.uniform(0, 6.3) for _ in range(7)]]; b = brillo('#e8f4ff', 2.2) if cub == 'arco' else brillo('#ffd8f4', 2.6); M.palo((0, 0, 2.28), (0, 0, 1.98), .012, .012, so); s.bola((0, 0, 1.86), (.10, .10, .14), b, 12, 9)
    if cub == 'ramas':      # tres ramas torcidas que se cruzan, hiedra y un balde
        for a in (.6, 2.7, 4.6): p = U_(a, .84, 0); s.tubo([(*p, .11, .11), (*U_(a + .25, .80, .9), .08, .08), (*U_(a + .1, .45, 1.8), .06, .06), (*U_(a + 2.6, .20, 2.45), .035, .035), (*U_(a + 2.7, .55, 2.75), .008, .008)], ma, 22, 9); ramo(U_(a + .25, .80, .9), .12, 10); ramo(U_(a + .1, .5, 1.75), .16, 14); ramo(U_(a, .9, .15), .14, 9)
        balde(0, 0, 1.0, 2.1)
    if cub == 'horca':      # horca negra con cadena y farol verde, y púas en el brocal
        M.viga((-.92, 0, 0), (-.92, 0, 2.55), .15, ma); M.viga((-1.0, 0, 2.5), (.35, 0, 2.5), .13, ma); M.viga((-.92, 0, 1.9), (-.35, 0, 2.48), .08, ma); hi = mt('hierro_p', '#2c2c32', rug=.5, metal=.5); [s.bola((.12, 0, 2.40 - i * .075), (.028, .014, .045) if i % 2 else (.014, .028, .045), hi, 7, 5) for i in range(8)]
        s.bola((.12, 0, 1.68), (.10, .10, .14), brillo('#46ff9a', 3), 10, 8); [M.palo(U_(a, .13, 1.52) + V3((.12, 0, 0)), U_(a, .10, 1.84) + V3((.12, 0, 0)), .014, .014, hi, 5) for a in [2 * math.pi * i / 6 for i in range(6)]]; M.torno([(.15, 1.84), (.02, 1.95)], hi, 8, (.12, 0))
        for i in range(8): a = 2 * math.pi * i / 8 + .3; M.palo(U_(a, .74, .92), U_(a, .86, 1.28), .05, .004, hi, 6)
        h = hueso(); s.bola((-.92, 0, 2.70), (.12, .13, .13), h, 10, 8); [s.bola((-.92 + q * .05, -.11, 2.71), .032, brillo('#46ff9a', 4), 6, 5) for q in (-1, 1)]; s.bola((-.92, -.06, 2.60), (.07, .07, .05), h, 7, 5)
    if cub == 'colmillos':      # dos colmillos de mamut cruzados arriba
        h = hueso(); [s.tubo([(q * .90, 0, 0, .13, .13), (q * 1.06, 0, .95, .11, .11), (q * .78, 0, 1.85, .075, .075), (q * .16, 0, 2.35, .035, .035), (-q * .10, 0, 2.42, .006, .006)], h, 24, 11) for q in (-1, 1)]; [M.torno([(.14, z), (.155, z + .05), (.14, z + .10)], mt('cinta', c['techo']), 12, (q * x, 0)) for q in (-1, 1) for x, z in ((.97, .40), (1.05, .95))]
        balde(0, 0, 1.15, 2.28); R2 = random.Random(3); [s.bola(U_(a, .80, .97), (R2.uniform(.12, .22), R2.uniform(.10, .16), .05), mt('nieve_p', '#e8eef4', bump=.2), 9, 6) for a in [R2.uniform(0, 6.3) for _ in range(9)]]
    if cub == 'concha':      # una gran valva abierta detrás, con su perla
        n = 13
        for lado in (1, -1):
            P = [(0, .52, .80)] + [(1.05 * math.cos(a) * k_, .62 + .22 * math.sin(a) * k_ + lado * .02, .80 + 1.35 * math.sin(a) * k_) for k_ in (.5, 1.) for a, k_ in [(math.pi * (.06 + .88 * i / (2 * n)), k_ * (1 + .05 * (i % 2))) for i in range(2 * n + 1)]]; w = 2 * n + 1; mm = mt('valva%d' % lado, '#e8b8a0' if lado > 0 else '#d8705c', rug=.4, bump=.4); M.pol(P, [(0, 1 + i, 2 + i) for i in range(w - 1)] + [(1 + i, 1 + w + i, 2 + w + i, 2 + i) for i in range(w - 1)], mm)
        s.bola((0, .30, 1.02), .17, brillo('#e8fff8', 1.6), 16, 12); co_ = [mt('cor%d' % i, q, bump=.6, esc=30) for i, q in enumerate(('#e0604a', '#e8a04a', '#c04a70'))]
        for i in range(9): a = i * .7 + .2; p = U_(a, .92, 0); [s.tubo([(*p, .05, .05), (*(p + U_(a + g, .10, .22)), .035, .035), (*(p + U_(a + g, .18, .20 + .10 * (i % 3) + .15)), .012, .012)], co_[i % 3], 7, 6) for g in (-.9, .3, 1.5)]
    return s
def banco(re, c, i):      # dos vecinos sentados que se turnan para hablar: devuelve las mallas con su lugar
    G = GENTE[re]; e = c.get('e', 1); sp = c.get('sep', .40)
    if c.get('mesa'):      # los centauros no se sientan: comen de pie, uno a cada lado de una mesa alta
        o = []; b = Bicho(); M = b.M; ma = mt('madera_b', c['madera'], bump=.8, esc=16)
        for j, k in enumerate(c['pareja']): habla = i // 4 == j; o.append((Traje({**G[k], 'gesto': (1, 2, 3, 2)[i % 4] if habla else (0, 0, 1, 0)[i % 4]}, None).fin(k), (.95 if j else -.95, .1, 0), -1.35 if j else 1.35))
        M.torno([(.50, 1.02), (.52, 1.05), (.50, 1.10)], ma, 22); M.torno([(.24, 0), (.13, .12), (.10, .9), (.22, 1.02)], ma, 12); M.torno([(.07, 1.10), (.09, 1.2), (.05, 1.32), (.06, 1.36)], mt('jarra', '#a85a34'), 12, (.16, .12)); [b.bola((x, y, 1.14), .05, mt('fruta', '#b8402a'), 8, 6) for x, y in ((-.15, .1), (-.08, .16), (-.12, .03))]; [M.torno([(.035, 1.10), (.045, 1.2)], mt('copa', '#c89a4a', metal=.7, rug=.4), 9, q) for q in ((.28, -.12), (-.3, -.12))]
        o.append((M.fin('banco'), (0, 0, 0), 0)); return o
    o = []; b = Bicho(); ma = mt('madera_b', c['madera'], bump=.8, esc=16); z = None
    for j, k in enumerate(c['pareja']):
        habla = i // 4 == j; g = (1, 2, 3, 2)[i % 4] if habla else (0, 0, 1, 0)[i % 4]; d = {**G[k], 'vuela': 0, 'lleva': [q for q in G[k].get('lleva', ()) if q not in ('cesta', 'baston')], 'saya': .16, 'piernas_p': SENT, 'inclina': 5, 'gesto': g, 'brazos': {}}
        if d.get('mujer'): d['falda'] = d.get('falda', .1)
        t = Traje(d, None); z = min(z or 9, t.hp - .10 * t.k); x = sp if j else -sp; o.append((t.fin(k), (x, 0, 0), -.32 if j else .32))
    M = b.M; an = sp + .52; [M.viga((-an, y, z), (an, y, z), .16, ma, .055) for y in (-.07, .11)]; [M.viga((x, y, 0), (x * .96, y * .5 + .02, z - .02), .07, ma, .10) for x in (.2 - an, an - .2) for y in (-.15, .20)]; M.viga((.2 - an, .03, z * .45), (an - .2, .03, z * .45), .05, ma, .08)
    o.append((b.M.fin('banco'), (0, 0, 0), 0)); return o
def conejo(f, pasta):
    s = Bicho(); w = 2 * math.pi * f; am = 0 if pasta else 1; h = .10 * max(0, math.sin(w)) * am; es = .05 * math.cos(w) * am; m = tela('#8a7458', fibra=140, rug=.9); cl = tela('#d8ccb8', fibra=140); nb = .012 * math.sin(4 * w) if pasta else 0
    s.tubo([(0, .17 + es, .10 + h, .05, .05), (0, .13 + es, .13 + h, .085, .10), (0, .03, .135 + h, .082, .098), (0, -.07 - es, .12 + h, .062, .072), (0, -.12 - es, .13 + h, .04, .05)], m, 16, 14); s.bola((0, .20 + es, .14 + h), .035, cl, 8, 6); c = V3((0, -.15 - es, .17 + h - (.05 if pasta else 0))); s.tubo([(*(c + V3((0, .05, -.01))), .035, .035), (*c, .046, .05), (*(c + V3((0, -.055, -.012 + nb))), .034, .036), (*(c + V3((0, -.085, -.018 + nb))), .014, .016)], m, 10, 12)
    for q in (-1, 1): s.tubo([(*(c + V3((q * .018, .01, .04))), .012, .008), (*(c + V3((q * .03, .04, .09))), .018, .008), (*(c + V3((q * .035, .06, .15))), .005, .004)], m, 8, 7); s.bola(c + V3((q * .040, -.03, .012)), .008, mt('ojo', '#14100c', rug=.2, bump=0), 5, 4); s.bola((q * .065, .10 + es, .09 + h), (.035, .07, .07), m, 9, 7); s.tubo([(q * .07, .15 + es * 1.5, .03 + h, .02, .02), (q * .07, .04 + es * 2, .02 + h * .8, .02, .018)], m, 5, 7); s.tubo([(q * .035, -.09 - es, .09 + h, .02, .02), (q * .035, -.11 - es * 2, .015 + h * .8, .014, .014)], m, 5, 7)
    return s
def cangrejo(f, quieto):      # camina de costado: el frente del dibujo es su lado
    s = Bicho(); w = 2 * math.pi * f; am = .25 if quieto else 1; m = mt('capar', '#c84a2c', rug=.45, bump=.7, esc=40); os_ = mt('capar2', '#9a3420', rug=.5, bump=.5); z = .11 + .008 * math.sin(2 * w) * am; s.bola((0, 0, z), (.115, .15, .055), m, 16, 10)
    for q in (-1, 1):      # q: adelante o atrás en su marcha
        for i in range(3): x = -.05 + i * .06; ph = w + i * 2.1 + (q > 0) * math.pi; d = .035 * math.sin(ph) * am; u = .03 * max(0, math.cos(ph)) * am; p = V3((x, q * .20 + d * .5, z + .05)); s.M.palo((x, q * .10, z), p, .016, .013, os_, 6); s.M.palo(p, (x * 1.1, q * .28 + d, u), .012, .004, os_, 6)
        a = V3((-.12, q * .15, z + .02)); b = a + V3((-.08, -q * .03, .03 + .02 * math.sin(w + q))); s.M.palo((-.07, q * .10, z), a, .018, .018, os_, 6); s.bola(b, (.060, .036, .036), m, 10, 7); [s.M.palo(b + V3((-.03, r * .012, 0)), b + V3((-.10, r * .028, .008)), .016, .003, m, 6) for r in (-1, 1)]; s.M.palo((-.08, q * .035, z + .03), (-.105, q * .04, z + .085), .007, .007, os_, 5); s.bola((-.105, q * .04, z + .09), .013, mt('ojo', '#14100c', rug=.2, bump=0), 6, 5)
    return s
def tortuga(f, quieta):
    s = Bicho(); w = 2 * math.pi * f; am = 0 if quieta else 1; m = pinta('piel_t', '#7a9a78', '#4a6a54', 6, .5); ca = pinta('capar_t', '#5a6a34', '#8a7038', 4.5, .5); z = .13 + .012 * math.sin(2 * w) * am; s.bola((0, 0, z + .03), (.27, .36, .16), ca, 20, 12); s.bola((0, 0, z - .02), (.29, .38, .06), mt('borde_t', '#3e4a28', bump=.5), 20, 8)
    [s.bola((x, y, z + .155 - (x * x + y * y) * .95), (.07, .075, .03), mt('placa_t', '#46562a', rug=.6), 7, 5) for x, y in ((0, 0), (0, .16), (0, -.16), (.14, .08), (.14, -.09), (-.14, .08), (-.14, -.09))]
    hz = .03 * math.sin(w) + (.03 if quieta else 0); s.tubo([(0, -.32, z, .06, .06), (0, -.42, z + .03 + hz, .055, .055), (0, -.50, z + .05 + hz, .068, .062), (0, -.58, z + .035 + hz, .035, .035)], m, 12, 12); [s.bola((q * .055, -.52, z + .07 + hz), .012, mt('ojo', '#14100c', rug=.2, bump=0), 6, 5) for q in (-1, 1)]
    for i, (q, y, l) in enumerate(((-1, -.24, .34), (1, -.24, .34), (-1, .27, .18), (1, .27, .18))): d = .10 * math.sin(w + (i in (1, 2)) * math.pi) * am; s.tubo([(q * .20, y, z, .05, .035), (q * (.22 + l * .55), y + d - .02, z - .05, .07, .022), (q * (.22 + l), y + d + .10, .025, .02, .010)], m, 10, 9)
    return s
def foca(f, modo):      # 0 se arrastra, 1 cabeza en alto, 2 duerme
    s = Bicho(); w = 2 * math.pi * f; m = pinta('foca', '#7c858c', '#4a5258', 5, .56); os_ = mt('trufa', '#17110e', rug=.35, bump=0); o = .04 * math.sin(w) * (modo == 0); r = .01 * math.sin(w); al = (.50, .62, .24)[modo] + (.03 * math.sin(w) if modo < 2 else r * .4); y1 = (-.52, -.44, -.60)[modo]
    s.tubo([(0, .78, .08, .04, .03), (0, .64, .10, .085, .075), (0, .36, .17 + o, .17, .155 + r), (0, .02, .20 - o * .5, .215, .19 + r), (0, -.26, .24 + o, .185, .19), (0, (y1 - .26) / 2 - .03, (al + .24) / 2, .13, .14), (0, y1, al, .105, .11), (0, y1 - .10, al + .02, .095, .095), (0, y1 - .19, al, .055, .055), (0, y1 - .22, al - .005, .03, .03)], m, 34, 18); s.bola((0, y1 - .225, al + .012), (.022, .015, .016), os_, 7, 5)
    for q in (-1, 1): modo < 2 and s.bola((q * .070, y1 - .125, al + .045), .017, os_, 7, 5); [s.M.palo((q * .035, y1 - .19, al - .012), (q * .12, y1 - .20, al - .02 - .02 * i), .003, .001, tela('#d8d4cc'), 4) for i in range(3)]; d = .08 * math.sin(w) * (modo == 0); s.tubo([(q * .17, -.14, .14, .05, .03), (q * .30, -.10 + d, .05, .075, .018), (q * .40, .02 + d, .018, .02, .008)], m, 9, 9); s.tubo([(q * .03, .74, .08, .03, .02), (q * .09, .86, .05, .055, .014), (q * .13, .98, .03, .02, .006)], m, 8, 8)
    return s
def agacha(s, c, a, L, zm=0):      # baja la cabeza a pastar: gira lo que está delante de la base del cuello
    c = V3(c); v0 = dobla.L; dobla.L = L; s.M.v = [tuple(dobla(v, a, c)) if v[1] < c.y and v[2] > zm else v for v in s.M.v]; dobla.L = v0; return s
def campo(k, f, pasta):      # las bestias de monta, sin silla, sueltas
    import monturas as T; T.silla = lambda *a, **q: None; b = .10 * math.sin(2 * math.pi * f)
    if k[:5] in ('cierv',):
        bl = k[-1] == 'b' and k != 'ciervob' or k == 'ciervob'; te, co, bo = T.tela, T.cordon, Bicho.bola; T.tela = lambda c, *a, **q: te(c if bl else '#6e4e36', *a, **q)
        if k in ('cierva', 'ciervab'): T.cordon = lambda *a, **q: None
        Bicho.bola = lambda s, c, r, m, *a: None if 'petalo' in m.name else bo(s, c, r, m, *a)
        try: s = T.ciervo({}, None if pasta else f)[0]
        finally: T.tela, T.cordon, Bicho.bola = te, co, bo
        return agacha(s, (0, -.42, 1.12), 1.62 + b, .42, .98) if pasta else s
    if k == 'cabra': s = T.carnero({}, None if pasta else f)[0]; return agacha(s, (0, -.40, .80), 1.05 + b, .34, .62) if pasta else s
    if k == 'jabali': s = T.jabali({}, None if pasta else f)[0]; return agacha(s, (0, -.85, 1.25), .30 + b * .6, .5, .60) if pasta else s
    if k == 'mamut':
        tu = Bicho.tubo; Bicho.tubo = lambda s, pts, m, *a: None if m.name.startswith('cuero') else tu(s, pts, m, *a); me = T.met; T.met = lambda *a, **q: mt('lana_m', '#4a2c1a', rug=.95, bump=1.4, esc=30); br = T.brillo; T.brillo = lambda *a, **q: mt('lana_m', '#4a2c1a')
        try: s = T.mamut({}, None if pasta else f)[0]
        finally: T.met, T.brillo, Bicho.tubo = me, br, tu
        return agacha(s, (0, -1.2, 2.8), .10 + b * .8, .8) if pasta else s
    if k == 'espectro':
        an = T._an; T._an = lambda q, g, p: an(q, g, 1 if pasta else 0)
        try: return T.cab('espectro', f)
        finally: T._an = an
ESC = dict(ganso=1.55, pavo=1.6, pava=1.45, faisan=1.25, faisana=1.15, gaviota=1.05, cuervo=1.1, lobo=1.14, lobo2=1.16, mastin=1.2, zorro=.78, galgo=1.12, galgo2=1.12, gato=.56, sabueso=1.18, conejo=1.25, cangrejo=1.35, tortuga=1.0, foca=1.0, jabali=.50, mamut=.42, cabra=1.06); FINO = dict(galgo=(.76, 1, 1.04), galgo2=(.76, 1, 1.04), gato=(.9, .95, .92), mastin=(1.16, 1, 1), zorro=(.9, 1.05, .92), sabueso=(.86, 1.04, 1))
CEL = dict(sueltos=((96, 96), (.5, .42)), perros=((92, 96), (.5, .36)), aves=((112, 116), (.5, .38)), pavos=((190, 180), (.5, .46)), lobos=((116, 124), (.5, .38)), galgos=((104, 116), (.5, .38)), chicos=((92, 84), (.5, .46)), focas=((150, 140), (.5, .44)), ciervos=((204, 188), (.5, .38)), cabras=((116, 112), (.5, .40)), bestias=((200, 200), (.5, .32)))
def bicho_(k, f, modo):      # modo: 0 camina, 1 parado o comiendo, 2 echado
    s = chancho(f, modo) if k == 'chancho' else perro(k, f, modo) if k in PELAJE or k[:5] == 'perro' else conejo(f, modo) if k == 'conejo' else cangrejo(f, modo) if k == 'cangrejo' else tortuga(f, modo) if k == 'tortuga' else foca(f, modo) if k == 'foca' else campo(k, f, modo) if k in ANIM['ciervos'] + ANIM['cabras'] + ANIM['bestias'] else ave(k, f, modo)
    e = ESC.get(k, 1); x, y, z = FINO.get(k, (1, 1, 1)); s.M.v = [(a * e * x, b * e * y, c * e * z) for a, b, c in s.M.v]; return [(s.M.fin(k), (0, 0, 0), 0)]
def tanda(que, re):      # [(nombre, rumbos, [mallas de cada cuadro])], tamaño de la celda y dónde pisa
    T8 = range(8); una = lambda s, n: [(s.M.fin(n), (0, 0, 0), 0)]
    if que in ANIM: return [(k + x, T8, [(lambda i=i, k=k, m=m, n=n: bicho_(k, i / n, m)) for i in range(n)]) for k in SOLO or ANIM[que] for x, m, n in [('', 0, NA), ('.p', 1, NP)] + ([('.e', 2, 4)] if que in ('perros', 'lobos', 'galgos', 'focas') else [])], *CEL[que]
    c = REINO[re]; e = c.get('e', 1); Z = lambda *q: tuple(round(v * e) for v in q)
    if e != 1 and que != 'banco':
        g = una; una = lambda s, n: (setattr(s.M, 'v', [(a * e, b * e, z * e) for a, b, z in s.M.v]), g(s, n))[1]
    if que == 'fuego': return [('fogon', [0], [una(fogon(i / 10, c), 'f') for i in range(10)])], Z(116, 118), (.5, .33)
    if que == 'pozo':
        s = [pozo(c), pozo(c)]; b = c.get('bajo', 1)
        for q in s: q.M.v = [(x * (.55 + .45 * b), y * (.55 + .45 * b), z * b) for x, y, z in q.M.v]
        return [('pozo', [5, 7], [una(s[0], 'p')])], Z(190, 260), (.5, .25)
    if que == 'banco': return [('banco', [5, 6, 7], [banco(re, c, i) for i in range(8)])], (300, 230) if c.get('mesa') else (Z(200, 180) if e > 1 or re == 'hada' else (170, 140)), (.5, .30)
SOLO = os.environ.get('SOLO', '').split()
if __name__ == '__main__':
    que, re, D = sys.argv[1:4]; ver = int(os.environ.get('VER', 0)); s = escena(32); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; p0 = GDE.get(que, PPMV)
    T, cel, pie = tanda(que, re); k = ver or 1; cel = (cel[0] * k, cel[1] * k); ppm = p0 * k; L = []; J = []; sal = f'{D}/{que}{"" if que in ANIM else "-" + re}{"-ver" if ver else ""}'
    if ver: T = [(n, list(d)[-2:], q[1:2] if len(q) > 1 else q) for n, d, q in T]      # prueba de cerca
    for n, ds, cu in T:
        cu = [q() if callable(q) else q for q in cu]
        for d in ds: J.append([n, d, len(cu), len(L)]); L += [(q, d) for q in cu]
    cols = min(len(L), (8 if len(L) > 12 else 6) if ver else COL); fil = -(-len(L) // cols); W_, H_ = cel[0] * cols, cel[1] * fil; cw, ch = cel[0] / ppm, cel[1] / ppm
    for i, (q, d) in enumerate(L):
        x, y, a = (i % cols + pie[0]) * cw - W_ / ppm / 2, (H_ / ppm / 2 - (i // cols + 1 - pie[1]) * ch) / SE, giro(d) if que != 'pozo' else {5: -.35, 7: .55}[d]; o = S(x, y)
        for me, p, r in q: poner(s, me, o + Matrix.Rotation(a, 3, 'Z') @ V3(p), a + r)
    camara(s, 0, 0, max(W_, H_) / ppm, W_, H_); s.render.filepath = sal + '.png'; bpy.ops.render.render(write_still=True); json.dump(dict(cel=cel, pie=pie, cols=cols, ppm=p0, T=J), open(sal + '.json', 'w'))
