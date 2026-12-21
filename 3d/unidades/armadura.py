# Armadura de placas con forma real, ajustada al cuerpo MakeHuman de cada figura:
# cada pieza se arma con anillos medidos sobre la piel (centro y radios por tramo), se le da espesor,
# borde enrollado y remaches. Piezas: peto con arista y faldar de lamas, hombreras de lamas superpuestas,
# brazales y codales con aleta, quijotes, rodilleras con aleta, grebas, guanteletes, yelmo (almete) con visera.
import bpy, bmesh, math
from mathutils import Vector, Matrix

def _frame(A, B):
    z = (B - A).normalized(); ref = Vector((0, -1, 0)) if abs(z.y) < 0.9 else Vector((1, 0, 0))
    x = ref - z * ref.dot(z); x.normalize(); y = z.cross(x); return x, y, z   # x = hacia el frente del cuerpo (-Y) si se puede

def fit(F, A, B, labs, t, slab=0.018, side=None):
    """centro y semiejes (frente, costado) de la piel en el tramo t de A->B"""
    x, y, z = _frame(A, B); C = A + (B - A) * t; us, vs = [], []
    for i, p in enumerate(F.P):
        if F.L[i] not in labs: continue
        d = p - C
        if abs(d.dot(z)) > slab or d.length > 0.35: continue
        if side is not None and p.x * side < 0.01: continue   # sólo el miembro de ese lado
        us.append(d.dot(x)); vs.append(d.dot(y))
    if len(us) < 4: return C, 0.05, 0.05, (x, y, z)
    cu, cv = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
    return C + x * cu + y * cv, (max(us) - min(us)) / 2, (max(vs) - min(vs)) / 2, (x, y, z)

def _loft(F, rings, m, closed=True, thick=0.003, smooth=True):
    b = bmesh.new(); V = [[b.verts.new(p) for p in r] for r in rings]; n = len(rings[0])
    for i in range(len(V) - 1):
        for j in range(n if closed else n - 1):
            k = (j + 1) % n; b.faces.new((V[i][j], V[i][k], V[i + 1][k], V[i + 1][j]))
    o = F.bm(b, m, smooth=smooth)
    if thick: F.applymod(o, 'SOLIDIFY', thickness=thick, offset=1)
    return o

def _rim(F, pts, r, m, closed=True, seg=6):
    """borde enrollado: un tubo barrido a lo largo del canto de la placa (una sola malla, sin tapas)"""
    n = len(pts)
    if n < 2: return
    b = bmesh.new(); R = []
    for j in range(n):
        p = pts[j]; t = (pts[(j + 1) % n] if closed or j < n - 1 else p) - (pts[j - 1] if closed or j > 0 else p)
        if t.length < 1e-6: t = Vector((0, 0, 1))
        t.normalize(); u = t.orthogonal().normalized(); v = t.cross(u)
        R.append([b.verts.new(p + (u * math.cos(a) + v * math.sin(a)) * r) for a in [2 * math.pi * k / seg for k in range(seg)]])
    for j in range(n if closed else n - 1):
        A, B = R[j], R[(j + 1) % n]
        for k in range(seg):
            try: b.faces.new((A[k], A[(k + 1) % seg], B[(k + 1) % seg], B[k]))
            except ValueError: pass
    F.bm(b, m)

def rivets(F, pts, r, m):
    for p, nrm in pts: F.sphere(p + nrm * r * 0.3, (r, r, r), m, 8, 5)

def ring(C, rx, ry, fr, n=28, a0=-math.pi, a1=math.pi, ridge=0.0, bulge=None):
    x, y, z = fr; out = []
    for j in range(n):
        a = a0 + (a1 - a0) * j / (n - (0 if (a1 - a0) >= 2 * math.pi - 1e-6 else 1))
        rr = 1.0 + ridge * max(0.0, math.cos(a)) ** 12 + (bulge(a) if bulge else 0)
        out.append(C + x * math.cos(a) * rx * rr + y * math.sin(a) * ry * rr)
    return out

def tube(F, A, B, labs, t0, t1, m, off=0.012, n=28, steps=6, arc=None, ridge=0.0, flare=(0, 0), rim=0.004, riv=None, side=None, rimm=None):
    """placa tubular que abraza el miembro entre t0 y t1 (arc = (a0, a1) en radianes para placas abiertas; 0 = frente)"""
    rings = []; a0, a1 = arc or (-math.pi, math.pi); closed = arc is None
    for s in range(steps + 1):
        t = t0 + (t1 - t0) * s / steps; C, rx, ry, fr = fit(F, A, B, labs, t, side=side)
        fl = flare[0] * (1 - s / steps) ** 2 + flare[1] * (s / steps) ** 2
        rings.append(ring(C, rx + off + fl, ry + off + fl, fr, n, a0, a1, ridge))
    o = _loft(F, rings, m, closed)
    if rim:
        _rim(F, rings[0], rim, rimm or m, closed); _rim(F, rings[-1], rim, rimm or m, closed)
        if not closed: _rim(F, [r[0] for r in rings], rim, rimm or m, False); _rim(F, [r[-1] for r in rings], rim, rimm or m, False)
    if riv:
        for rg in (rings[0], rings[-1]):
            C = sum(rg, Vector()) / len(rg)
            rivets(F, [(p + (C - p).normalized() * 0.006, (p - C).normalized()) for p in rg[::max(1, len(rg) // 6)]], 0.0045, riv)
    return rings

def lames(F, A, B, labs, ts, m, off=0.014, step=0.006, arc=None, rim=0.004, riv=None, n=28, flare=0.0, side=None):
    """lamas superpuestas (faldar, hombreras): cada banda un poco más grande que la anterior"""
    for i in range(len(ts) - 1):
        o2 = off + step * i
        tube(F, A, B, labs, ts[i], ts[i + 1] + (ts[i + 1] - ts[i]) * 0.25, m, o2, n, 2, arc, 0, (0, flare * (i + 1)), rim, riv if i == len(ts) - 2 else None, side)

def cop(F, C, axis, out, r, m, wing=True, riv=None):
    """codal / rodillera: cazoleta y aleta en abanico hacia afuera"""
    axis = axis.normalized(); o = out - axis * out.dot(axis); o.normalize(); w = axis.cross(o)
    rings = []
    for k in range(7):   # cazoleta (casquete esférico) mirando hacia 'out'
        ph = k / 6 * 1.25
        rings.append([C + (o * math.cos(ph) + (axis * math.cos(a) + w * math.sin(a)) * math.sin(ph)) * r for a in [2 * math.pi * j / 20 for j in range(20)]])
    rings[0] = [C + o * r] * 20
    _loft(F, rings, m, True, 0.003); _rim(F, rings[-1], 0.004, m)
    if wing:   # aleta: medio disco con nervio
        pts = [C + o * r * 0.4 + (w * math.cos(a) * 1.0 + o * 0.15 * math.sin(a) + axis * math.sin(a) * 0.55) * r * 1.9 for a in [math.pi * (j / 12 - 0.5) for j in range(13)]]
        b = bmesh.new(); c0 = b.verts.new(C + o * r * 0.55); vs = [b.verts.new(p) for p in pts]
        for j in range(12): b.faces.new((c0, vs[j], vs[j + 1]))
        F.applymod(F.bm(b, m), 'SOLIDIFY', thickness=0.004, offset=0); _rim(F, pts, 0.0035, m, False)
    if riv: rivets(F, [(C + o * r * 0.98, o)], 0.006, riv)

def pauldron(F, J, sd, m, s=1.0, riv=None, rimm=None):
    """hombrera: casquete sobre el hombro y 4 lamas que bajan por el brazo, abiertas hacia la axila"""
    S, E = (J[4], J[5]) if sd == 'r' else (J[7], J[8]); sx = -1 if sd == 'r' else 1
    up = Vector((0, 0, 1)); ax = (E - S).normalized()
    for i in range(5):
        t = -0.12 + i * 0.1; C, rx, ry, fr = fit(F, S, E, ('upper',), max(0.05, t), side=sx)
        x, y, z = fr; g = 0.026 + 0.004 * (4 - i)      # holgura sobre el brazo (más arriba, más ancha)
        Cc = S + (E - S) * t + Vector((sx * 0.006, 0, 0.004 * (4 - i)))
        def arc_(cc, k):
            return [cc + (x * math.cos(a) * (rx + g * k) + y * math.sin(a) * (ry + g * k)) for a in [-math.pi * 0.85 + 1.7 * math.pi * j / 20 for j in range(21)]]
        r1 = [p for p in arc_(Cc, 1.0)]; r2 = [p for p in arc_(Cc + ax * 0.055, 0.8)]
        # que se abra hacia la axila
        keep = [k for k in range(21) if (r1[k] - Cc).x * sx > -0.02]
        r1 = [r1[k] for k in keep]; r2 = [r2[k] for k in keep]
        if len(r1) > 3: _loft(F, [r1, r2], m, False, 0.003); _rim(F, r2, 0.004, rimm or m, False)
    # casquete
    Cs = S + Vector((sx * 0.02, 0, 0.035)); R = 0.095 * s
    F.sphere(Cs, (R * 1.05, R * 1.12, R * 0.62), m, 18, 10, M=Matrix.Rotation(math.radians(-sx * 24), 4, 'Y'))
    if riv:
        for a in (-0.6, 0, 0.6): F.sphere(Cs + Vector((sx * R * 0.55, math.sin(a) * R * 0.8, R * 0.3)), (0.0055,) * 3, riv, 8, 5)

def breastplate(F, J, m, riv=None, rimm=None, faulds=3):
    """peto con arista central, espaldar, y faldar de lamas"""
    A, B = J[0] + Vector((0, 0, 0.05)), J[3] - Vector((0, 0, 0.06))
    rings = []
    for s in range(9):
        t = s / 8; C, rx, ry, fr = fit(F, A, B, ('torso',), t, slab=0.025)
        k = 1.0 + 0.06 * math.sin(math.pi * t)   # pecho abombado
        rings.append(ring(C, rx * k + 0.022, ry + 0.02, fr, 32, ridge=0.08 * (0.4 + 0.6 * math.sin(math.pi * min(1, t * 1.3)))))
    _loft(F, rings, m, True, 0.004); _rim(F, rings[-1], 0.005, rimm or m); _rim(F, rings[0], 0.005, rimm or m)
    # escote y sisas: ribete en la parte alta
    for k in range(faulds):   # faldar: lamas que bajan y se abren
        t0 = -0.08 - k * 0.11; rg1 = []; rg2 = []
        C, rx, ry, fr = fit(F, A, B, ('torso', 'thigh'), max(-0.3, t0), slab=0.03)
        C2, rx2, ry2, _ = fit(F, A, B, ('torso', 'thigh'), max(-0.35, t0 - 0.12), slab=0.03)
        r_a = ring(C + Vector((0, 0, 0.01)), rx + 0.03 + k * 0.012, ry + 0.028 + k * 0.01, fr, 32)
        r_b = ring(C2, rx2 + 0.042 + k * 0.016, ry2 + 0.036 + k * 0.013, fr, 32)
        _loft(F, [r_a, r_b], m, True, 0.003); _rim(F, r_b, 0.0045, rimm or m)
        if riv: rivets(F, [(p, Vector((p.x - C.x, p.y - C.y, 0)).normalized()) for p in r_b[::4]], 0.004, riv)

def gorget(F, J, m, rimm=None):
    n = J[3]
    for k in range(3):
        z0 = n.z - 0.06 + k * 0.03; r0 = (0.095 - k * 0.01) * J['w']
        rg1 = [Vector((n.x + math.cos(a) * r0, n.y + math.sin(a) * r0 * 0.92, z0)) for a in [2 * math.pi * j / 24 for j in range(24)]]
        rg2 = [Vector((n.x + math.cos(a) * (r0 - 0.012), n.y + math.sin(a) * (r0 - 0.012) * 0.92, z0 + 0.04)) for a in [2 * math.pi * j / 24 for j in range(24)]]
        _loft(F, [rg1, rg2], m, True, 0.003); _rim(F, rg1, 0.0035, rimm or m)

def armet(F, J, m, visor_dark, plume=None, plume2=None, riv=None):
    """almete: calota con cresta, visera con ranura y respiraderos, babera, reborde y remaches de giro"""
    c, r = J['head'], J['hr']; R = r * 1.12
    # calota (casquete alargado hacia atrás)
    rings = []
    for k in range(10):
        ph = 0.05 + k / 9 * 1.55   # desde arriba hasta la nuca
        rings.append([c + Vector((math.cos(a) * math.sin(ph) * R, math.sin(a) * math.sin(ph) * R * 1.08 + 0.01, math.cos(ph) * R * 1.05 + r * 0.1)) for a in [2 * math.pi * j / 28 for j in range(28)]])
    _loft(F, rings, m, True, 0.003)
    F.sphere(c + Vector((0, 0.01, R * 1.05 + r * 0.1)), (R * 0.1, R * 0.1, R * 0.05), m, 10, 4)
    # cresta: lámina de adelante hacia atrás
    pts = [c + Vector((0, math.sin(a) * R * 1.1 + 0.01, math.cos(a) * R * 1.06 + r * 0.1)) for a in [-1.2 + 2.6 * j / 14 for j in range(15)]]
    b = bmesh.new(); vs1 = [b.verts.new(p) for p in pts]; vs2 = [b.verts.new(p + (p - c).normalized() * r * 0.13) for p in pts]
    for j in range(14): b.faces.new((vs1[j], vs1[j + 1], vs2[j + 1], vs2[j]))
    F.applymod(F.bm(b, m), 'SOLIDIFY', thickness=0.004, offset=0)
    # piezas de las mejillas que cierran hasta la barbilla (babera) y reborde inferior
    low = []
    for k in range(6):
        z = c.z - r * (0.1 + k * 0.17); w = R * (1.02 - 0.06 * k); d = R * (1.1 - 0.05 * k)
        low.append([Vector((c.x + math.cos(a) * w, c.y + math.sin(a) * d + 0.01, z)) for a in [2 * math.pi * j / 28 for j in range(28)]])
    _loft(F, [rings[-1]] + low, m, True, 0.003); _rim(F, low[-1], 0.005, m)
    # visera: concha en punta delante de la cara con ranura de visión y respiraderos
    ez = J.get('eyez', c.z); vrows = []
    for k in range(6):   # de la frente a la nariz: la ranura queda a la altura de los ojos (fila 2), boca y mentón a la vista
        z = ez + r * 0.36 - k * r * 0.17; wv = R * (0.95 - 0.06 * abs(k - 2))
        vrows.append([Vector((c.x + math.sin(a) * wv, c.y - math.cos(a) * R * 1.1 - 0.012 - r * 0.18 * math.cos(a) ** 6 * (1 - abs(k - 3) / 4), z)) for a in [-1.25 + 2.5 * j / 16 for j in range(17)]])
    _loft(F, vrows, m, False, 0.003)
    _rim(F, vrows[0], 0.004, m, False); _rim(F, [rw[0] for rw in vrows], 0.004, m, False); _rim(F, [rw[-1] for rw in vrows], 0.004, m, False)
    sl = vrows[2]; F.cyl(sl[3] + Vector((0, -0.004, -0.004)), sl[13] + Vector((0, -0.004, -0.004)), 0.0055, 0.0055, visor_dark, 6)   # ranura
    for sx in (-1, 1):
        for q in range(4):   # respiraderos: fila de agujeros a cada lado, bajo la ranura
            pt = vrows[3][8 + sx * (2 + q)].lerp(vrows[4][8 + sx * (2 + q)], 0.5); F.sphere(pt + Vector((0, -0.0025, 0)), (0.003,) * 3, visor_dark, 6, 4)
        if riv: F.sphere(c + Vector((sx * R * 1.0, -r * 0.1, r * 0.08)), (0.012, 0.012, 0.012), riv, 10, 6)   # pivote de la visera
    if plume:   # penacho de plumas que cae hacia atrás
        base = c + Vector((0, R * 0.15, R * 1.12 + r * 0.1))
        for k in range(7):
            ang = -0.4 + k * 0.13; L = r * (2.2 - abs(k - 3) * 0.15); pts = []
            for q in range(7):
                t = q / 6; pts.append(base + Vector((math.sin(ang) * L * 0.25 * t, L * 0.75 * t, L * 0.55 * math.sin(math.pi * t * 0.8) - L * 0.35 * t * t)))
            mm = plume if k % 2 == 0 or not plume2 else plume2
            for q in range(6): F.cyl(pts[q], pts[q + 1], r * (0.09 - 0.012 * q), r * (0.09 - 0.012 * (q + 1)) + 0.002, mm, 8, sy=0.45)

def gauntlet_cuffs(F, J, m):
    for sd in 'rl':
        W = J['w' + sd]; d = J['d' + sd]
        x, y, z = _frame(W - d * 0.1, W)
        r1 = [W - d * 0.07 + (x * math.cos(a) + y * math.sin(a)) * 0.048 for a in [2 * math.pi * j / 20 for j in range(20)]]
        r2 = [W + d * 0.01 + (x * math.cos(a) + y * math.sin(a)) * 0.04 for a in [2 * math.pi * j / 20 for j in range(20)]]
        _loft(F, [r1, r2], m, True, 0.003); _rim(F, r1, 0.0035, m)
        for k in range(3):   # lamas del dorso de la mano
            G = J['g' + sd]; dh = Vector((d.x, d.y, 0)).normalized()
            F.box(W + d * (0.025 + k * 0.018) + Vector((0, 0, 0.0)), (0.05, 0.022, 0.012), m, M=Matrix.Rotation(math.atan2(d.y, d.x) - math.pi / 2, 4, 'Z') @ Matrix.Rotation(0.2, 4, 'X'), bev=0.5, smooth=True)

def plate_suit(F, J, m, riv, rimm=None, legs=True, arms=True, s=1.0, faulds=3):
    """el conjunto completo sobre un cuerpo ya vestido con cota"""
    breastplate(F, J, m, riv, rimm, faulds); gorget(F, J, m, rimm)
    for sd in 'rl': pauldron(F, J, sd, m, s, riv, rimm)
    if arms:
        for S, E, W in ((J[4], J[5], J['wr']), (J[7], J[8], J['wl'])):
            tube(F, S, E, ('upper',), 0.35, 0.82, m, 0.012, 24, 4, rim=0.0035, side=1 if S.x > 0 else -1)            # brazal superior
            tube(F, E, W, ('fore',), 0.15, 0.92, m, 0.012, 24, 5, flare=(0, 0.012), rim=0.0035, riv=riv, side=1 if S.x > 0 else -1)          # brazal
            out = Vector((math.copysign(1, S.x), 0.4, 0)); cop(F, E, (W - S), out, 0.05 * s, m, True, riv)          # codal
        gauntlet_cuffs(F, J, m)
    if legs:
        for H, K, A_, sx in ((J[10], J[11], J[12], -1), (J[13], J[14], J[15], 1)):
            tube(F, H, K, ('thigh',), 0.3, 0.9, m, 0.014, 24, 5, arc=(-1.9, 1.9), ridge=0.05, rim=0.004, side=sx)  # quijote (frente del muslo)
            tube(F, K, A_, ('shin',), 0.1, 1.0, m, 0.012, 24, 6, ridge=0.06, flare=(0.004, 0.0), rim=0.004, riv=riv, side=sx)  # greba
            cop(F, K + Vector((0, -0.035, 0)), (H - A_), Vector((0, -1, 0)), 0.055 * s, m, True, riv)                # rodillera

def bracers(F, J, m, riv=None):
    """brazales (cuero o metal) en los antebrazos, con borde y remaches"""
    for S, E, W in ((J[4], J[5], J['wr']), (J[7], J[8], J['wl'])):
        tube(F, E, W, ('fore',), 0.25, 0.95, m, 0.011, 22, 4, flare=(0, 0.01), rim=0.0035, riv=riv, side=1 if S.x > 0 else -1)

def greaves(F, J, m, riv=None):
    for H, K, A_, sx in ((J[10], J[11], J[12], -1), (J[13], J[14], J[15], 1)):
        tube(F, K, A_, ('shin',), 0.1, 0.85, m, 0.012, 22, 5, ridge=0.05, rim=0.004, riv=riv, side=sx)
