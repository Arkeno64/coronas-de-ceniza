# Vecinos que caminan: cuerpo de MakeHuman (CC0) posado paso a paso y vestido por zonas. Sale una lámina de sprites por pueblo.
import sys; sys.path[:0] = [__file__.rsplit('/', 1)[0], __file__.rsplit('/', 1)[0] + '/../unidades']
from base import *; import mh, json
V3 = Vector; CEL = (128, 96); PXM = 36; PIE = (.23, .19)     # celda, px por metro, dónde pisa (fracción desde abajo a la izquierda)
ROPA = {
 'humanos': dict(alto=1.75, sx=1.05, trajes=[('mujer', '#5b7396', '#d9cdb2', '#6b3f22'), ('hombre', '#8a5a34', '#4a4236', '#3a2616'), ('carga', '#5f7a4a', '#5b4a38', '#8a6236'), ('guardia', '#41609a', '#4a4a50', '#8d9097')]),
 'elfos': dict(alto=1.92, sx=.92, trajes=[('mujer', '#e6e0cf', '#3b8a72', '#d8b56a'), ('hombre', '#3f7a5e', '#d9d0b8', '#cfa55a'), ('mujer', '#7fa3a0', '#efe6cf', '#8a5a30'), ('guardia', '#4a8266', '#c9b98a', '#c9a44c')]),
 'gnomos': dict(alto=1.12, sx=1.35, trajes=[('gorro', '#a8432f', '#5b4a38', '#d8cdb8'), ('gorro', '#3f7f78', '#6b5030', '#a5643a'), ('mujer', '#c9812f', '#efe3c8', '#8a4a2a'), ('carga', '#6b6f3f', '#4a3a2c', '#c0a070')]),
 'enanos': dict(alto=1.32, sx=1.45, trajes=[('barba', '#7a3a2a', '#4a4038', '#b5672a'), ('barba', '#45586b', '#50402f', '#4a3524'), ('mujer', '#a8702f', '#d8cbb0', '#7a4524'), ('guardia', '#b9762a', '#55565c', '#7d8086')]),
}
EXTRA = {}
def persona(tipo, c1, c2, c3, raza, fase=None, mats={}):
    R = ROPA[raza]; H = R['alto'] * (.94 if tipo == 'mujer' else 1); w = 0 if fase is None else fase * 2 * math.pi; q = 0 if fase is None else 1; pose = {}
    for sd, ph, sg in (('r', w, -1), ('l', w + math.pi, 1)):
        th = math.radians(22) * math.sin(ph) * q; kn = math.radians(6 + 30 * max(0, math.cos(ph + .35)) ** 1.4) * q      # la rodilla se dobla al llevar la pierna adelante
        pose[sd + 'thigh'] = (0, -math.sin(th), -math.cos(th)); pose[sd + 'shin'] = (0, -math.sin(th - kn), -math.cos(th - kn))
        ar = -math.radians(24) * math.sin(ph) * q; pose[sd + 'up'] = (sg * .2, -math.sin(ar), -math.cos(ar)); pose[sd + 'fore'] = (sg * .06, -math.sin(ar + .35), -math.cos(ar + .35))
    if tipo == 'guardia': pose['rup'] = (-.25, -.25, -1); pose['rfore'] = (-.12, -1, .12)
    if tipo == 'carga': pose['lup'] = (.25, -.2, -1); pose['lfore'] = (-.15, -.9, .9)
    P, F, L, J = mh.body(H, .45, R['sx'], R['sx'], 1.0 if raza in ('humanos', 'elfos') else .8, pose, tipo == 'mujer')
    P = [V3(p) for p in P]; top = max(p.z for p in P); k = H / 1.75
    def mt(n, c, **a):
        key = n + c
        if key not in mats: mats[key] = material(key, [c], bump=0, suciedad=0, nieve=False, variar=.12, **a)
        return mats[key]
    piel = mt('piel', '#c99a78'); A = mt('a', c1); B = mt('b', c2); C = mt('c', c3); bota = mt('bota', '#3a281b')
    nr = [V3() for _ in P]
    for f in F:
        n = (P[f[1]] - P[f[0]]).cross(P[f[2]] - P[f[0]])
        for i in f: nr[i] += n
    inf = {'torso': .035, 'upper': .035, 'fore': .03, 'thigh': .035, 'shin': .025, 'foot': .02}
    hz = J['neck'].z; ho = {i for i, p in enumerate(P) if L[i] == 'head' and (p.z > top - .07 * k or (p.y > J['neck'].y - .015 * k and p.z > hz + .07 * k))}
    Q = [p + nr[i].normalized() * (.028 * k if i in ho else inf.get(L[i], 0) * k) for i, p in enumerate(P)]
    M = Malla(); GR = {}
    for f in F:
        l = L[f[0]]
        if tipo == 'mujer' and (l in ('thigh', 'shin') or l == 'foot' and P[f[0]].z > .16 * k): continue
        m = C if all(i in ho for i in f) else piel if l in ('head', 'neck', 'hand') else A if l in ('torso', 'upper', 'fore') else bota if l == 'foot' or (l == 'shin' and tipo != 'mujer') else B
        GR.setdefault(m.name, (m, []))[1].append(f)
    if tipo == 'guardia' : pass
    n0 = 0
    for m, fs in GR.values(): n = len(M.v); k_ = M.m(m); M.v += [tuple(p) for p in Q]; M.f += [[i + n for i in f] for f in fs]; M.mi += [k_] * len(fs); M.sm += [True] * len(fs)
    wz = J['pelvis'].z + .1 * k if 'pelvis' in J else H * .56; bx = .19 * k * R['sx']; by = .15 * k * R['sx']; st = abs(math.sin(w)) * q
    def falda(z0, ex, ey, m, dy=0):
        n = 18; V = []; K = 5
        for j in range(K + 1):
            t = j / K
            for i in range(n): a = 2 * math.pi * i / n; pl = 1 + .06 * t * math.cos(6 * a); V.append(((bx + (ex - bx) * t) * math.cos(a) * pl, J['neck'].y * .2 + dy * t + (by + (ey - by) * t) * math.sin(a) * pl, wz + (z0 - wz) * t))
        M.pol(V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(K) for i in range(n)], m, True)
    hd = V3((0, J['neck'].y - .02 * k, 0)); mano = [V3() , 0]
    if tipo == 'mujer':
        falda(.09 * k, .30 * k, (.27 + .13 * st) * k, A); V = [(-.13 * k, -by * 1.12 - .02, wz), (.13 * k, -by * 1.12 - .02, wz), (.17 * k, -(.27 + .13 * st) * k * .84, .3 * k), (-.17 * k, -(.27 + .13 * st) * k * .84, .3 * k)]; M.pol(V, [(0, 3, 2, 1)], B)
    else: falda(wz - .34 * k, .25 * k * R['sx'], (.21 + .09 * st) * k * R['sx'], A); M.torno([(bx * 1.08, wz - .02), (bx * 1.08, wz + .05 * k)], bota, 14, (0, 0), tapa=False)
    if tipo in ('hombre',) and raza == 'humanos': M.torno([(.21, top - .05), (.2, top - .035), (.115, top - .02), (.1, top + .08), (.01, top + .1)], mt('d', '#6b5535'), 14, hd.xy)
    if tipo == 'gorro': M.torno([(.15 * k * 1.3, top - .1 * k), (.12 * k * 1.3, top + .06 * k), (.07 * k * 1.2, top + .28 * k), (.01, top + .5 * k)], A, 12, (0, hd.y + .02)); M.pol([(-.1 * k, hd.y - .13 * k, top - .2 * k), (.1 * k, hd.y - .13 * k, top - .2 * k), (.07 * k, hd.y - .22 * k, top - .42 * k), (0, hd.y - .2 * k, top - .55 * k), (-.07 * k, hd.y - .22 * k, top - .42 * k)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], C)
    if tipo == 'barba' or (raza == 'enanos' and tipo == 'guardia'):
        cb = C if tipo == 'barba' else mt('barba', '#8a4a22'); M.torno([(.02, top - .72 * k), (.12 * k, top - .5 * k), (.17 * k, top - .3 * k), (.13 * k, top - .17 * k)], cb, 12, (0, hd.y - .12 * k))
    if tipo == 'barba': M.torno([(.19 * k, top - .1 * k), (.18 * k, top + .01 * k), (.1 * k, top + .07 * k), (.02, top + .09 * k)], B, 12, hd.xy)
    if tipo == 'carga': 
        y = J['neck'].y + .3 * k; M.torno([(.15 * k, wz + .06 * k), (.2 * k, wz + .3 * k), (.22 * k, wz + .55 * k)], C, 12, (0, y)); 
        for i in range(14): a = i * 2.4; r = .15 * k * math.sqrt(i / 14); M.torno([(.01, wz + .5 * k), (.07 * k, wz + .58 * k), (.01, wz + .67 * k)], mt('fruta%d' % (i % 3), ['#c4452d', '#d9b34a', '#7a9a3a'][i % 3]), 7, (r * math.cos(a), y + r * math.sin(a)))
    if tipo == 'guardia':
        ac = mt('acero', '#a9adb5', rug=.4, metal=.6); M.torno([(.145 * k, top - .13 * k), (.14 * k, top - .02 * k), (.09 * k, top + .05 * k), (.01, top + .1 * k)], ac, 14, (0, hd.y)); 
        for l in ('torso',): 
            fs = [f for f in F if all(L[i] in ('torso',) for i in f)]; n = len(M.v); M.v += [tuple(Q[i] + nr[i].normalized() * .012) for i in range(len(Q))]; M.f += [[i + n for i in f] for f in fs]; M.mi += [M.m(ac if raza != 'elfos' else mt('oroarm', '#c9a44c', rug=.4, metal=.6))] * len(fs); M.sm += [True] * len(fs)
        h = J['r-hand']; h = V3((h.x, h.y - .06 * k, 0)); AS = Malla(); AS.palo(h, h + V3((0, 0, 2.05 * max(k, .9))), .018, .016, mt('asta', '#5a4029')); z = 2.05 * max(k, .9); AS.torno([(.012, z), (.045, z + .06), (.002, z + .28)], ac, 5, h.xy); EXTRA[M] = AS
        V = [(-.2 * k, hd.y + .16 * k, hz * .97), (.2 * k, hd.y + .16 * k, hz * .97), (.27 * k, hd.y + (.32 + .1 * st) * k, .35 * k), (-.27 * k, hd.y + (.32 + .1 * st) * k, .35 * k)]; M.pol(V, [(0, 1, 2, 3)], A)
    return M.fin(tipo), EXTRA.pop(M).fin('asta') if M in EXTRA else None      # el asta va aparte: su sombra larga se saldría de la celda
def ast(s, a):
    if a: u = s.collection.objects[-1]; poner(s, a, u.location, u.rotation_euler.z).visible_shadow = False
def giro(th): return math.radians(th + 135)      # th: rumbo en pantalla, 0 derecha, 90 hacia el fondo
if __name__ == '__main__':
    raza, sal = sys.argv[1], sys.argv[2]; s = escena(28); s.cycles.use_denoising = True; luz(s); mats = {}; T = ROPA[raza]['trajes']; cols, fil = 16, len(T) * 4; W, H = CEL[0] * cols, CEL[1] * fil
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; cw, ch = CEL[0] / PXM, CEL[1] / PXM; se = math.sin(math.radians(EL))
    for t, tr in enumerate(T):
        for f in range(8):
            me, asta = persona(*tr, raza, f / 8, mats)
            for d in range(8): c = (d % 2) * 8 + f; r = t * 4 + d // 2; poner(s, me, S((c + PIE[0]) * cw - W / PXM / 2, (H / PXM / 2 - (r + 1 - PIE[1]) * ch) / se), giro(d * 45)); ast(s, asta)
    g = Malla(); g.pol([(-150, -150, 0), (150, -150, 0), (150, 150, 0), (-150, 150, 0)], [(0, 1, 2, 3)], material('piso', ['#808080'])); o = poner(s, g.fin('piso'), (0, 0, 0)); o.is_shadow_catcher = True
    camara(s, 0, 0, W / PXM, W, H); s.render.filepath = sal; bpy.ops.render.render(write_still=True)
