# Cuerpo humano realista para los soldados: malla base de MakeHuman (hm08, CC0) con un objetivo de musculatura,
# posada a mano (brazo derecho sostiene la lanza, el izquierdo el escudo) y partida en zonas para vestirla:
# las armaduras y la ropa se sacan de la misma piel, empujada hacia afuera, así siguen la anatomía.
# Fuentes: 3d/unidades/mh/base.obj y *.target (github.com/makehumancommunity/makehuman, CC0).
import math, os
from mathutils import Vector, Matrix, Quaternion
MH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mh')

def _load():
    V, G, grp = [], {}, None
    for ln in open(MH + '/base.obj'):
        if ln.startswith('v '): V.append(Vector(tuple(map(float, ln.split()[1:4]))))
        elif ln.startswith('g '): grp = ln.split()[1]
        elif ln.startswith('f '): G.setdefault(grp, []).append([int(x.split('/')[0]) - 1 for x in ln.split()[1:]])
    return V, G
_V, _G = _load()

def _target(name):
    D = {}
    p = MH + '/' + name + '.target'
    if not os.path.exists(p): return D
    for ln in open(p):
        if ln[0] in '#\n': continue
        q = ln.split(); D[int(q[0])] = Vector(tuple(map(float, q[1:4])))
    return D
_MUS = _target('universal-male-young-maxmuscle-averageweight'); _MALE = _target('caucasian-male-young'); _FEM = _target('caucasian-female-young')

def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def body(height=1.8, muscle=0.6, sx=1.0, sy=1.0, legs=1.0, pose=None, female=False):
    """devuelve (verts, faces, label por vértice, joints) en metros, z arriba, frente -Y, pies en z=0"""
    G0 = _FEM if female else _MALE
    V = [v + G0.get(i, Vector()) + _MUS.get(i, Vector()) * muscle for i, v in enumerate(_V)]
    J = {}
    for k, fs in _G.items():
        if k.startswith('joint-'):
            vs = [V[i] for f in fs for i in f]; J[k[6:]] = sum(vs, Vector()) / len(vs)
    used = sorted({i for f in _G['body'] for i in f}); idx = {o: n for n, o in enumerate(used)}
    P = [Vector((V[i].x, -V[i].z, V[i].y)) for i in used]          # obj: y arriba, frente +z -> z arriba, frente -y
    J = {k: Vector((v.x, -v.z, v.y)) for k, v in J.items()}
    F = [[idx[i] for i in f] for f in _G['body']]
    ZMIN0 = min(p.z for p in P); H00 = max(p.z for p in P) - ZMIN0   # alto en reposo: la escala no cambia al sentarse
    # zonas (en reposo)
    zn, zk, zh, za = J['neck'].z, J['l-knee'].z, J['pelvis'].z if 'pelvis' in J else J['l-upper-leg'].z, J['l-ankle'].z
    L = []
    for p in P:
        ax = abs(p.x); side = 'l' if p.x > 0 else 'r'
        sh, el, ha = J[side + '-shoulder'], J[side + '-elbow'], J[side + '-hand']
        if p.z > zn + 0.25: L.append('head'); continue
        dfn = (ha - el).normalized()
        if ax > abs(sh.x) * 0.92 and (p - ha).dot(dfn) > -0.1 and (p - ha).length < 2.4: L.append('hand'); continue   # dedos, aunque bajen de la cadera
        da = (el - sh).normalized(); t = (p - sh).dot(da)
        if ax > abs(sh.x) * 0.92 and t > -0.1 and p.z > zh + 1.0:
            df = (ha - el); tf = (p - el).dot(df.normalized())
            L.append('hand' if tf > df.length * 0.92 else 'fore' if tf > 0 else 'upper'); continue
        if p.z > zn - 0.05: L.append('neck'); continue
        if p.z > zh + 0.3: L.append('torso'); continue
        if p.z > zk + 0.6: L.append('thigh'); continue
        if p.z > za + 0.35: L.append('shin'); continue
        L.append('foot')
    # pose: brazos por rotaciones con pesos suaves (piel lineal)
    pose = pose or {}
    for side, sgn in (('r', -1), ('l', 1)):
        if side + 'up' not in pose: continue
        sh, el, ha = J[side + '-shoulder'], J[side + '-elbow'], J[side + '-hand']
        du = (el - sh); R1 = du.normalized().rotation_difference(Vector(pose[side + 'up']).normalized())
        el2 = sh + R1 @ (el - sh); ha1 = sh + R1 @ (ha - sh)
        R2 = (ha1 - el2).normalized().rotation_difference(Vector(pose[side + 'fore']).normalized())
        for i, p in enumerate(P):
            if p.x * sgn < abs(sh.x) * 0.5: continue
            dseg = lambda a, b: (p - (a + (b - a) * max(0.0, min(1.0, (p - a).dot(b - a) / (b - a).length_squared)))).length
            if min(dseg(sh, el), dseg(el, ha + (ha - el) * 0.35)) > 1.3: continue   # sólo el brazo, no el torso ni las piernas
            t1 = (p - sh).dot(du.normalized()); w1 = ss(-0.9, 0.35, t1) * ss(abs(sh.x) * 0.5, abs(sh.x) * 0.95, p.x * sgn)
            q = sh + R1 @ (p - sh); q = p.lerp(q, w1)
            t2 = (p - el).dot((ha - el).normalized()); w2 = ss(-0.35, 0.35, t2) * w1
            q2 = el2 + R2 @ (q - el2); P[i] = q.lerp(q2, w2)
        for k in list(J):   # articulaciones de la mano (dedos) siguen al antebrazo
            if k.startswith(side + '-finger') or k.startswith(side + '-hand'): J[k] = el2 + R2 @ ((sh + R1 @ (J[k] - sh)) - el2)
        J[side + '-elbow'] = el2
        # puño: los dedos se cierran alrededor del asta / las correas
        if pose.get('fist', False):
            W = J[side + '-hand']; K = sum((J['%s-finger-%d-1' % (side, n)] for n in (2, 3, 4, 5)), Vector()) / 4
            d = (K - W).normalized(); X = (J[side + '-finger-2-1'] - J[side + '-finger-5-1']).normalized(); X = (X - d * X.dot(d)).normalized()
            curl = pose.get(side + 'curl', 1.0); t1 = J[side + '-finger-1-1']
            fid = [k for k in J if k.startswith(side + '-finger-') and k.endswith('-1')]
            for i, p in enumerate(P):
                if L[i] != 'hand': continue
                near = min(fid, key=lambda k: (p - J[k]).length)
                if near.endswith('-1-1'):   # pulgar: se cierra sobre los dedos
                    t = (p - t1).dot(d)
                    if t > -0.05: P[i] = t1 + Quaternion(d, -sgn * 0.7 * curl) @ (p - t1)
                    continue
                t = (p - K).dot(d)
                if t > -0.15:
                    a = min(1.0, (t + 0.15) / 0.95) * 2.6 * curl
                    P[i] = K + Quaternion(X, a * sgn) @ (p - K)
            hv = [P[i] for i in range(len(P)) if L[i] == 'hand' and P[i].x * sgn > 0]; J[side + '-fist'] = sum(hv, Vector()) / max(1, len(hv))
    # piernas (jinetes): cadera y rodilla con pesos suaves, igual que los brazos
    for side, sgn in (('r', -1), ('l', 1)):
        if side + 'thigh' not in pose: continue
        H, K, A = J[side + '-upper-leg'], J[side + '-knee'], J[side + '-ankle']
        dk = (K - H); R1 = dk.normalized().rotation_difference(Vector(pose[side + 'thigh']).normalized())
        K2 = H + R1 @ (K - H); A1 = H + R1 @ (A - H)
        R2 = (A1 - K2).normalized().rotation_difference(Vector(pose[side + 'shin']).normalized())
        for i, p in enumerate(P):
            if p.z > H.z + 1.2 or L[i] in ('hand', 'fore', 'upper', 'head'): continue
            ws = ss(-0.25, 0.35, p.x * sgn)
            if ws <= 0: continue
            t1 = (p - H).dot(dk.normalized()); w1 = ss(-0.9, 0.5, t1) * ws
            q = H + R1 @ (p - H); q = p.lerp(q, w1)
            t2 = (p - K).dot((A - K).normalized()); w2 = ss(-0.45, 0.45, t2) * w1
            q2 = K2 + R2 @ (q - K2); P[i] = q.lerp(q2, w2)
        for k in list(J):
            if k.startswith(side + '-') and any(w in k for w in ('ankle', 'foot', 'toe')): J[k] = K2 + R2 @ ((H + R1 @ (J[k] - H)) - K2)
        J[side + '-knee'] = K2
    # escala a metros, proporciones por raza (piernas más cortas para enanos)
    zmin = ZMIN0; H0 = H00; k = height / H0
    def tr(p):
        z = (p.z - zmin) * k; zh2 = (J['l-upper-leg'].z - zmin) * k
        if legs != 1.0: z = z * legs if z < zh2 else zh2 * legs + (z - zh2)
        return Vector((p.x * k * sx, p.y * k * sy, z))
    P = [tr(p) for p in P]; J = {a: tr(b) for a, b in J.items()}
    return P, F, L, J
