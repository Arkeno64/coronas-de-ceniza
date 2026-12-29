# Ejército en 3D con el mismo cuerpo, la misma ropa y la misma luz que los vecinos de «Ver ciudad» (vecinos.py):
# lancero, arquero, guardia y caballero, parados y marchando, en ocho rumbos.
# uso: python tropas.py <salida.png> <reino> marcha|quieto|pelea     (con VER=3 sale una prueba de cerca)
import sys, os; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import vecinos as W; from vecinos import *
import bichos as B, monturas as Mo, razas as Rz
PPMT = 72; CELT = (176, 244); PIET = (.5, .22); CELC = (272, 336); PIEC = (.5, .27); CELP = (320, 316); CELQ = (360, 356); PIEP = (.5, .36); PPMR = dict(gigante=46, troll=60, centauro=60); PPMC = dict(gigante=38)      # celda del que va a pie, del montado y de los que pelean
acero = lambda: mt('acero', '#b4b8c0', rug=.32, metal=.85, bump=.08); bronce = lambda: mt('bronce', '#c09a50', rug=.35, metal=.85); asta = lambda: mt('asta', '#6b4c30', bump=.6)
class Soldado(Traje):
    def vestir(t):      # la ropa de siempre, más botas cerradas, guantes y cuello de malla
        super().vestir(); k = t.k; nu = t.d.get('desnudas') or t.d.get('desnudo'); bo = mt('bota', t.d.get('bota', '#3a2718'), rug=.75); nu or t.d.get('flaco') or t.capa(lambda f: all(t.L[i] == 'hand' for i in f), bo, .007)
        for s, q in (('l', 1), ('r', -1)):
            A = np.array([tuple(p) for p, l in zip(t.P, t.L) if l == 'foot' and p.x * q > 0]); a, b = A.min(0), A.max(0); c = (a + b) / 2; h = (b - a) / 2; t.bola((c[0], c[1] - h[1] * .12, a[2] + .045 * k), (h[0] * 1.02 + .012, h[1] * .98 + .012, .062 * k), bo, 16, 10)
        if t.d.get('gorro') not in ('capucha', 'velo') and not nu and not t.d.get('sinmalla'): n = t.J['neck']; t.M.torno([(.150 * k, n.z - .055 * k), (.112 * k, n.z - .005 * k), (.092 * k, n.z + .06 * k)], mt('malla', '#7d8088', rug=.45, metal=.7, bump=1.2, esc=160), 20, (0, n.y + .005 * k), tapa=False)
    def l_capa(t): t.d.get('capa') and t.manto(tela(t.d['capa']), t.d.get('lcapa', .95), -.02, math.pi + .02, .085, orla=tela(t.d['orla']))
    def l_pica(t):      # lanza larga de infantería, apoyada al hombro al marchar
        k = t.k; h = t.J['r-hand'] + V3((0, -.05 * k, 0)); a, b = V3((h.x - .02, h.y - .04 * k, .03)), V3((h.x + .02, h.y + .10 * k, 2.28 * k)); t.M.palo(a, b, .019 * k, .016 * k, asta(), 9); u = (b - a).normalized(); t.M.palo(b - u * .05, b + u * .06, .028 * k, .030 * k, acero(), 8); t.M.palo(b + u * .05, b + u * .34 * k, .046 * k, .002, acero(), 4)
        c = b - u * .10 * k; m = tela(t.d['a']); n = 7; P = [c + V3((0, .02 + .50 * k * i / n, -.02 * i / n + .02 * math.sin(t.w * 2 + i))) + V3((.03 * math.sin(i * 1.3 + t.w * 2), 0, 0)) - u * (q * .24 * k * (1 - .75 * i / n)) for q in (0, 1) for i in range(n + 1)]
        t.M.pol(P, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, True)      # banderín
    def l_adarga(t):      # escudo de lágrima con los colores del reino, la banda y el umbo
        k = t.k; h = t.J['l-hand'] * .45 + t.J['l-elbow'] * .55; c = V3((h.x + .10 * k, h.y - .02 * k, h.z - .04 * k)); n = 36; R = []
        for i in range(n): a = 2 * math.pi * i / n; y, z = math.cos(a), math.sin(a); R.append((.27 * k * y * (1 if z > 0 else (1 - .72 * z * z)), (.32 if z > 0 else .62) * k * z))
        p = lambda q, r, e=0: c + V3((.07 * k * (1 - (q[0] * r / (.27 * k)) ** 2) + e, q[0] * r, q[1] * r)); niv = (1, .72, .4, .02); P = [p(q, r) for r in niv for q in R]; C = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)]
        t.M.pol(P, C, mt('escudo', t.d['a'], rug=.5), True); t.M.pol([q - V3((.02 * k, 0, 0)) for q in P], C, asta(), True)
        for i in range(n): t.M.viga(P[i], P[(i + 1) % n], .028 * k, bronce())
        for z0, z1, y0, y1 in ((-.52, .29, 0, 0), (.07, .07, -.24, .24)):      # la cruz
            g = 8; Q = [p((y0 * k + (y1 - y0) * k * i / g, z0 * k + (z1 - z0) * k * i / g), 1, .012 * k) for i in range(g + 1)]; [t.M.viga(Q[i], Q[i + 1], .055 * k, mt('claro', '#e6dcc0', rug=.6), .02 * k) for i in range(g)]
        t.bola(p((0, .07 * k), 1, .02 * k), (.045 * k, .06 * k, .06 * k), acero(), 14, 8)
    def l_arco(t):      # arco largo en la mano izquierda
        k = t.k; h = t.J['l-hand'] + V3((0, -.06 * k, 0)); n = 14; L = .80 * k; Q = [h + V3((0, -.02 * k + .24 * k * (2 * i / n - 1) ** 2, L * (2 * i / n - 1) + .06 * k)) for i in range(n + 1)]
        for i in range(n): r = lambda j: (.022 - .012 * abs(2 * j / n - 1)) * k; t.M.palo(Q[i], Q[i + 1], r(i), r(i + 1), mt('tejo', t.d.get('carco', '#8a5a30'), rug=.5), 7)
        t.M.palo(Q[0], Q[-1], .0045 * k, .0045 * k, tela('#e4dcc4'), 4); t.M.palo(h - Z_ * .05 * k, h + Z_ * .09 * k, .028 * k, .028 * k, mt('cuero', '#4a2f1c'), 9)
    def l_carcaj(t):
        k = t.k; y = max(p.y for p, l in zip(t.P, t.L) if l == 'torso' and p.z > t.wz + .2 * k); a = V3((.10 * k, y + .08 * k, t.wz + .02 * k)); b = V3((-.15 * k, y + .10 * k, t.J['neck'].z - .02 * k)); u = (b - a).normalized(); cu = mt('cuero', '#5e3a22', bump=.5); t.M.palo(a, b, .052 * k, .068 * k, cu, 14); t.M.palo(b - u * .05 * k, b, .073 * k, .073 * k, bronce(), 14)
        for i in range(11): q = i * 2.4; o = V3((math.cos(q), math.sin(q) * .7, 0)) * .045 * k * math.sqrt(i / 11); e = b + u * (.18 + .02 * (i % 3)) * k + o; t.M.palo(b + o, e, .006 * k, .006 * k, asta(), 4); [t.M.viga(e - u * .09 * k, e, .035 * k, mt('pluma', '#e8e0cc' if i % 3 else t.d['a'], rug=.8), .004) for _ in (0,)]
    def l_alabarda(t):
        k = t.k; h = t.J['r-hand'] + V3((0, -.05 * k, 0)); a, b = V3((h.x, h.y, .02)), V3((h.x, h.y + .04 * k, 2.05 * k)); t.M.palo(a, b, .021 * k, .018 * k, asta(), 9); t.M.palo(b, b + Z_ * .36 * k, .030 * k, .002, acero(), 4)
        ho = [(0, .10), (-.10, .14), (-.25, .24), (-.29, .06), (-.27, -.10), (-.20, -.17), (-.10, -.08), (0, -.08)]; P = [b + V3((q, y, z - .04)) * 1 for q in (-.010 * k, .010 * k) for y, z in [(y * k, z * k) for y, z in ho]]; n = len(ho)
        t.M.pol(P, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], acero()); t.M.palo(b, b + V3((0, .19 * k, -.03 * k)), .022 * k, .002, acero(), 5)
        for z in (-.14, -.19): t.M.torno([(.034 * k, b.z + z * k - .02), (.034 * k, b.z + z * k + .02)], tela(t.d['orla']), 9, (b.x, b.y), tapa=False)
    def l_coraza(t):      # placas: peto con filo, hombreras en capas, brazales y grebas
        k = t.k; ac = acero(); t.torso_banda(ac, .042, t.wz + .05 * k, t.J['neck'].z - .04 * k, arr=0)
        for s, q in (('l', 1), ('r', -1)):
            h, e, m = t.J[s + '-shoulder'], t.J[s + '-elbow'], t.J[s + '-hand']; u = (e - h).normalized()
            for i in range(3): t.bola(h + V3((.02 * k * q, 0, .012 * k)) + u * .062 * k * i, ((.092 - .009 * i) * k, (.100 - .010 * i) * k, (.066 - .006 * i) * k), ac, 16, 9)
            v = (m - e).normalized(); t.M.palo(e + v * .02 * k, m - v * .02 * k, .056 * k, .046 * k, ac, 14); t.bola(e, (.056 * k,) * 3, ac, 12, 8)
        t.capa(lambda f: all(t.L[i] == 'shin' for i in f), ac, .052)
    def l_penacho(t):      # pluma del yelmo
        k = t.k; m = mt('pena', t.d.get('pena', '#a8322a'), rug=.9, bump=.8); c = V3((0, t.cab.y, t.top + .05 * k))
        for i in range(9): u = i / 8; t.bola(c + V3((.012 * math.sin(t.w * 2 + u * 3), .02 + .26 * u * k, (.05 + .10 * math.sin(math.pi * min(1, u * 1.1 + .12)) - .16 * u * u) * k)), (.036 * k * (1 - .45 * u), .048 * k, .05 * k * (1 - .4 * u)), m, 9, 7, arr=.25)
    def g_yelmo(t, m, x, y, Cz, at):      # yelmo cerrado de caballero
        k = t.k; ac = acero(); y += .004 * k; t.M.torno([(.112 * k, t.top - .25 * k), (.122 * k, t.top - .16 * k), (.120 * k, t.top - .06 * k), (.092 * k, t.top + .015 * k), (.045 * k, t.top + .045 * k), (.004, t.top + .052 * k)], ac, 28, (x, y)); ne = mt('ranura', '#14110e', rug=.9, bump=0)
        t.M.viga((x - .075 * k, y - .100 * k, t.top - .115 * k), (x + .075 * k, y - .100 * k, t.top - .115 * k), .018 * k, ne, .05 * k); t.M.viga((x, y - .121 * k, t.top - .24 * k), (x, y - .121 * k, t.top + .0 * k), .014 * k, bronce(), .016 * k)
        t.capa(lambda f: all(t.L[i] in ('head', 'neck') and Cz(i) < .3 for i in f), mt('malla', '#7d8088', rug=.45, metal=.7, bump=1.2, esc=160), .03)
def arreos(s, H, d, a2):      # gualdrapa, barda, silla y riendas del caballo
    ga = d.get('gualdrapa', (d['a'], d['orla'])); G, O = (tela(x) for x in (ga or ('#000000', '#000000'))); n = 40; F = 8      # gualdrapa: cae del lomo y se abre con el paso
    for y0, y1, sg in ((-.62, -.16, 1), (.10, .86, -1)) if ga else ():
        for q in (-1, 1):
            m = 12; P = []
            for j in range(F + 1):
                u = j / F
                for i in range(m + 1): v = i / m; y = y0 + (y1 - y0) * v; r = (.33 if sg > 0 else .37) + .04 * math.sin(math.pi * v); ang = min(1, u * 2.2) * math.pi / 2; x = (r + .035) * math.sin(ang) + .03 * math.sin(v * 14 + a2 * 2) * u + .05 * max(0, u - .4); z = 1.13 + (.41 if sg > 0 else .44) * math.cos(ang) - max(0, u - .45) * 1.05 - .05 * abs(math.sin(v * 9)) * (u > .95); P.append((q * x, y + .04 * math.sin(a2 + q) * u, z))
            w = m + 1; C = [(j * w + i, (j + 1) * w + i, (j + 1) * w + i + 1, j * w + i + 1) for j in range(F) for i in range(m)]; H.pol(P, C, G, True); H.pol([V3(p) + V3((q * .008, 0, 0)) for p in P[(F - 1) * w:]], [(i, w + i, w + i + 1, i + 1) for i in range(m)], O, True)
    cu = mt('cuero', '#4a2f1c'); s.tubo([(0, -.24, 1.52, .13, .05), (0, -.10, 1.47, .20, .06), (0, .12, 1.47, .21, .06), (0, .27, 1.55, .17, .06)], cu, 12, 14)      # silla
    [s.tubo([(q * .11, -.95, 1.86), (q * .13, -.62, 1.62), (q * .09, -.30, 1.68)] and [(q * .11, -.95, 1.80, .012, .012), (q * .15, -.62, 1.58, .012, .012), (q * .06, -.26, 1.66, .012, .012)], cu, 10, 5) for q in (-1, 1)]
    if d.get('barda'): Mo.barda(s, *d['barda'])
def montado(c, d, f):      # jinete con la pierna abierta sobre la silla, lanza en alto y gualdrapa del reino
    a2 = 2 * math.pi * (f or 0); q = d['pelaje']
    if q in Mo.ESPECIAL: s, (ys, zs), bam = Mo.ESPECIAL[q](d, f); H = s.M
    else: s = Mo.cab(q, f); H = s.M; bam = .02 * math.sin(2 * a2) if f is not None else 0; ys, zs = .02, 1.55; arreos(s, H, d, a2)
    P = dict(rthigh=(-.62, -.62, -.62), lthigh=(.62, -.62, -.62), rshin=(-.06, .16, -1), lshin=(.06, .16, -1)); t = Soldado({**d, 'piernas_p': P, 'vuela': 0}, None); T = t.M; sube = zs - (t.hp - .10 * t.k) + bam; nn = len(H.v); H.v += [(v[0], v[1] + ys, v[2] + sube) for v in T.v]; mm = [H.m(x) for x in T.ms]
    H.f += [[nn + i for i in q] for q in T.f]; H.mi += [mm[i] for i in T.mi]; H.sm += T.sm; return H
LARGA = dict(rup=(-.24, -.30, -1), rfore=(-.05, -1, .12), lup=(.30, -.10, -1), lfore=(.05, -.8, -.45)); TIRO = dict(lup=(.22, -.42, -1), lfore=(.06, -1, -.15)); JINETE = dict(rup=(-.35, -.25, -1), rfore=(-.10, -1, .25), lup=(.22, -.35, -1), lfore=(-.25, -1, -.05))
PENA = dict(saltmar=('#c79a4a', '#8a2f3a'), eldwen=('#d8c890', '#3c5a3a'), thalyr=('#dfe4ea', '#3d4f86'), khardun=('#a8322a', '#5c3026'), durnhal=('#d8a23c', '#4a3c34'), umbral=('#5a1f22', '#1f1b1e'), varn=('#e0d8c8', '#4a4644'), myrr=('#d8b25a', '#b0713c'))      # penacho y capa de la guardia
def tropa(re):
    c = GENTE[re]; g = c['guardia']; az = g['a']; o = g['orla']; base_ = dict(peinado='calvo', a=az, b=g['b'], orla=o, piel=g['piel'], pelo=g['pelo'], bolsa=0, cana=.4, mus=.7, paso=.95, pena=PENA.get(re, ('#a8322a',))[0], **{q: g[q] for q in ('alto', 'ancho', 'orejas', 'barba', 'cabeza', 'nariz', 'colmillos') if q in g}); capa = PENA.get(re, (0, '#7a2a2c'))[-1]
    T = dict(
        lancero={**base_, 'saya': .42, 'gorro': 'casco', 'camisa': '#7d7a74', 'chaleco': az, 'abierto': 0, 'lleva': ['pica', 'adarga'], 'brazos': LARGA},
        arquero={**base_, 'a': az, 'camisa': '#cbbb98', 'chaleco': az, 'abierto': 0, 'orla': o, 'saya': .34, 'gorro': 'capucha', 'gc': az, 'lleva': ['arco', 'carcaj'], 'brazos': TIRO, 'mus': .5},
        guardia={**base_, 'saya': .46, 'gorro': 'casco', 'capa': capa, 'lcapa': 1.0, 'lleva': ['capa', 'coraza', 'alabarda', 'penacho'], 'brazos': {**LARGA, 'lup': (.2, -.05, -1), 'lfore': (.02, -.4, -1)}, 'mus': .85, 'ancho': 1.05 * g.get('ancho', 1)},
        caballero={**base_, 'monta': 1, 'pelaje': 'corcel', 'saya': .22, 'gorro': 'yelmo', 'capa': az, 'lcapa': .62, 'lleva': ['capa', 'coraza', 'pica', 'adarga', 'penacho'], 'brazos': JINETE, 'mus': .8}); return Rz.tropa_de(re, g, T)
def gira(M, n, c, eje, gr, corre=0):      # gira lo agregado a la malla desde el vértice n
    a = math.radians(gr); C, S_ = math.cos(a), math.sin(a)
    for i in range(n, len(M.v)):
        x, y, z = (M.v[i][j] - c[j] for j in range(3)); z += corre
        if eje == 'x': y, z = y * C - z * S_, y * S_ + z * C
        else: x, z = x * C + z * S_, -x * S_ + z * C
        M.v[i] = (x + c[0], y + c[1], z + c[2])
def bajada(f):      # el arma se inclina hacia adelante en la mano (d['cae'], en grados)
    def g(t):
        n = len(t.M.v); f(t)
        if t.d.get('cae'): gira(t.M, n, tuple(t.J['r-hand']), 'x', t.d['cae'], t.d.get('corre', 0) * t.k)
    return g
Soldado.l_pica = bajada(Soldado.l_pica); Soldado.l_alabarda = bajada(Soldado.l_alabarda); Soldado.l_arma = bajada(Soldado.l_arma); Soldado.l_sable = bajada(Soldado.l_sable)
ZANCO = dict(rthigh=(-.08, .42, -1), rshin=(-.04, .5, -1), lthigh=(.08, -.55, -1), lshin=(.02, .12, -1)); TUMBA = dict(rthigh=(-.30, -.10, -1), rshin=(-.02, .30, -1), lthigh=(.22, -.45, -1), lshin=(.10, .60, -1))
def pelea(k, d, f):      # 0 toma impulso, 1 golpea, 2 caído
    if f == 2:
        if d.get('monta') or d.get('caballo'): H = montado(None, d, None) if d.get('monta') else Soldado(d, None).cierra(); gira(H, 0, (0, 0, 0), 'y', 88)
        else: H = Soldado({**d, 'piernas_p': TUMBA, 'brazos': dict(rup=(-.8, .1, -.7), rfore=(-.7, .1, -.5), lup=(.7, .1, -.2), lfore=(.5, .1, .7)), 'inclina': 0, 'vuela': 0}, None).M; gira(H, 0, (0, 0, 0), 'x', 88)
        A = np.array([tuple(v) for v in H.v]); z = np.percentile(A[:, 2], 4); m = (np.percentile(A[:, :2], 3, 0) + np.percentile(A[:, :2], 97, 0)) / 2; H.v = [(v[0] - m[0], v[1] - m[1], max(.01 + .02 * (i % 7) / 7, v[2] - z)) for i, v in enumerate(H.v)]; return H
    if d.get('monta'): return montado(None, {**d, 'cae': (62, 84)[f], 'corre': (-.35, .05)[f], 'brazos': {**JINETE, 'rup': ((-.35, .35, -1), (-.3, -.6, -1))[f], 'rfore': (-.05, -1, (.05, .12)[f])}}, None)
    e = {**d, 'piernas_p': ZANCO, 'inclina': (2, 13)[f]}
    if k == 'arquero': e['brazos'] = dict(lup=(.10, -1, -.06), lfore=(.02, -1, .02), rup=((-.55, -.75, -.05), (-.75, .45, -.02))[f], rfore=((.35, -1, .05), (.75, -.65, .06))[f])
    elif k in ('lancero', 'caballero'): e.update(cae=(74, 84)[f], corre=(-.45, -.10)[f], brazos=dict(rup=((-.25, .55, -1), (-.2, -.8, -.7))[f], rfore=(-.02, -1, (-.05, .05)[f]), lup=(.25, -.55, -1), lfore=(-.20, -1, .05)))
    else: e.update(cae=(-28, 72)[f], corre=(-.1, -.25)[f], brazos=dict(rup=((-.55, -.35, .35), (-.2, -.8, -.6))[f], rfore=((-.1, -.35, 1), (.05, -1, -.1))[f], lup=((.1, -.7, .1), (.2, -.7, -.7))[f], lfore=((-.55, -.4, .8), (-.35, -1, -.05))[f]))
    return Soldado(e, None).cierra()
def malla(d, f):
    if d.get('monta'): return montado(None, d, f)
    return Soldado(d, f).cierra()
if __name__ == '__main__':
    sal, re, que = sys.argv[1:4]; s = escena(32); luz(s, 5.6, (1, .83, .62), (.56, .66, .86), .75); s.view_settings.exposure = .5; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    ver = int(os.environ.get('VER', 0)); T = tropa(re); so = os.environ.get('SOLO'); ks = so.split(',') if so else list(T); nf = 10 if que == 'marcha' else 1; cu = [i / nf for i in range(nf)] if que == 'marcha' else [0, 1, 2] if que == 'pelea' else [None]
    if ver: cu = cu[2:3] if que == 'marcha' else cu
    for grupo, cel, pie in ((['lancero', 'arquero', 'guardia'], CELT, PIET), (['caballero'], CELC, PIEC)):
        ks_ = [k for k in grupo if k in ks]
        if not ks_: continue
        if que == 'pelea': cel = CELP if grupo[0] != 'caballero' else CELQ; pie = PIEP
        for o in [o for o in s.objects if o.type == 'MESH']: bpy.data.objects.remove(o)
        ppm = (PPMC if grupo[0] == 'caballero' else PPMR).get(re, PPMR.get(re, PPMT)) * (ver or 1); C = tuple(q * (ver or 1) for q in cel); rum = (7, 1, 3, 5) if ver else range(8); cols = 4 if ver else 8; W_, H_ = C[0] * len(cu) * (cols if ver else 2), C[1] * len(ks_) * (1 if ver else 4); cw, ch = C[0] / ppm, C[1] / ppm
        for t, k in enumerate(ks_):
            for i, f in enumerate(cu):
                me = (pelea(k, T[k], f) if que == 'pelea' else malla(T[k], f)).fin(k)
                for j, d in enumerate(rum): r, x = (t, i * cols + j) if ver else (t * 4 + j // 2, j % 2 * len(cu) + i); poner(s, me, S((x + pie[0]) * cw - W_ / ppm / 2, (H_ / ppm / 2 - (r + 1 - pie[1]) * ch) / SE), giro(d))
        camara(s, 0, 0, max(W_, H_) / ppm, W_, H_); s.render.filepath = sal.replace('.png', '-monta.png') if grupo[0] == 'caballero' else sal; bpy.ops.render.render(write_still=True)
