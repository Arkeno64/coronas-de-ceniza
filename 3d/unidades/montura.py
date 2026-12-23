# Caballo para la caballería (jinete sentado encima). Rehecho 2026-12-23 (Emiliano: «se siguen notando que son
# creados por ti»): el v1 era esferas y cilindros sueltos. Ahora el cuerpo es UNA superficie continua que se
# barre por la columna (ancas, lomo, cinchera, pecho, cuello con cresta, cabeza con frente, carrillo y hocico),
# patas con anatomía (antebrazo, rodilla, caña fina, menudillo, cuartilla, casco; atrás muslo, babilla, corvejón),
# crin y cola en mechones, y los arreos apoyados sobre la superficie del cuerpo (manta, silla, cincha, cabezada,
# riendas con caída, estriberas y estribos). Misma firma que v1: horse(F, x0, y0, s, ...).
import math, bmesh
from mathutils import Vector

def _cr(P, t):
    """Catmull-Rom sobre una lista de tuplas (interpola cada componente)"""
    n = len(P) - 1; t = max(0.0, min(1.0, t)) * n; i = min(int(t), n - 1); u = t - i
    p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    return tuple(0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3))

def _loft(F, rings, m, cap0=True, cap1=True):
    """rings: lista de listas de puntos (cerradas, misma cantidad) -> malla suave"""
    b = bmesh.new(); V = [[b.verts.new(p) for p in r] for r in rings]; n = len(rings[0])
    for i in range(len(V) - 1):
        for j in range(n): b.faces.new((V[i][j], V[i][(j + 1) % n], V[i + 1][(j + 1) % n], V[i + 1][j]))
    for ok, R in ((cap0, V[0]), (cap1, V[-1])):
        if ok:
            c = b.verts.new(sum((v.co for v in R), Vector()) / n)
            for j in range(n): b.faces.new((R[(j + 1) % n], R[j], c) if R is V[0] else (R[j], R[(j + 1) % n], c))
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
    return F.bm(b, m)

def _frame(T):
    X = Vector((1, 0, 0)); U = T.cross(X)
    if U.length < 1e-4: U = Vector((0, 0, 1))
    U.normalize(); X = U.cross(T).normalized(); return X, U

def horse(F, x0, y0, s, coat, mane, hoof, leather, blanket, bit, barding=None, chanfron=None, hands=None, centaur=False, zoff=0.0):
    """centaur: sólo el cuerpo de caballo (sin cuello ni cabeza ni arreos), el pecho sube para recibir el torso humano"""
    V = lambda x, y, z: Vector((x0 + x * s, y0 + y * s, z * s + zoff))
    # ---------- cuerpo: (y, z, medio ancho, medio alto, panza) a lo largo de la columna, de la cola al hocico ----------
    SP = [(0.84, 1.33, 0.07, 0.07, 0.0), (0.78, 1.30, 0.17, 0.19, 0.0), (0.66, 1.25, 0.25, 0.25, 0.05), (0.48, 1.19, 0.285, 0.30, 0.1),
          (0.26, 1.15, 0.275, 0.29, 0.25), (0.02, 1.11, 0.30, 0.32, 0.5), (-0.22, 1.12, 0.285, 0.33, 0.35), (-0.42, 1.16, 0.245, 0.31, 0.1),
          (-0.56, 1.23, 0.20, 0.25, 0.0), (-0.66, 1.40, 0.15, 0.215, 0.0), (-0.76, 1.57, 0.115, 0.17, 0.0), (-0.86, 1.72, 0.09, 0.125, 0.0),
          (-0.94, 1.75, 0.095, 0.115, 0.0), (-1.02, 1.67, 0.093, 0.11, 0.0), (-1.10, 1.58, 0.072, 0.085, 0.0), (-1.18, 1.51, 0.06, 0.07, 0.0),
          (-1.245, 1.46, 0.058, 0.066, 0.0), (-1.285, 1.43, 0.03, 0.035, 0.0)]
    if centaur: SP = SP[:9] + [(-0.60, 1.40, 0.17, 0.2, 0.0), (-0.60, 1.50, 0.135, 0.15, 0.0)]
    NR, NS = 44 if not centaur else 34, 18; body = []; frames = []
    for i in range(NR):
        t = i / (NR - 1); y, z, w, h, belly = _cr(SP, t); y2, z2 = _cr(SP, min(1, t + 0.01))[:2]; y1, z1 = _cr(SP, max(0, t - 0.01))[:2]
        T = Vector((0, y2 - y1, z2 - z1)).normalized(); X, U = _frame(T); C = Vector((0, y, z)); ring = []
        head = y < -0.9 and not centaur
        for j in range(NS):
            a = 2 * math.pi * j / NS; ca, sa = math.cos(a), math.sin(a)
            ww = w * (1 + 0.08 * max(0, -ca) * belly)          # panza un poco más ancha abajo
            hh = h * (1 + 0.12 * max(0, -ca) * belly)
            if ca > 0: ww *= 1 - 0.28 * ca ** 3                # lomo y cresta del cuello: más angostos arriba
            if head and ca < 0: ww *= 1 - 0.25 * (-ca)          # quijada: la cara se angosta hacia abajo
            if head and abs(y + 1.02) < 0.06 and ca < 0: hh *= 1.12   # carrillo
            p = C + X * (sa * ww) + U * (ca * hh); ring.append(p)
        body.append(ring); frames.append((C, X, U, w, h))
    _loft(F, [[V(p.x, p.y, p.z) for p in r] for r in body], coat)
    F.applymod(F.parts[-1], 'SUBSURF', levels=1)
    def surf(y, a, off=0.0):
        """punto sobre la superficie del cuerpo en la coordenada y (de la columna) y ángulo a (0 = arriba)"""
        k = min(range(NR), key=lambda i: abs(frames[i][0].y - y)); C, X, U, w, h = frames[k]
        ca, sa = math.cos(a), math.sin(a); ww = w * (1 - 0.28 * ca ** 3 if ca > 0 else 1); return C + X * (sa * (ww + off)) + U * (ca * (h + off))
    # ---------- patas ----------
    def leg(pts, flat):
        """pts: (x, y, z, radio lateral, radio frontal)"""
        pts = [(x, y, z - zoff / s * max(0.0, 1 - z / 1.12), rx, ry) for x, y, z, rx, ry in pts]   # con zoff (centauro) las patas siguen llegando al suelo
        R = []; n = 22
        for i in range(n):
            t = i / (n - 1); x, y, z, rx, ry = _cr(pts, t); x2, y2, z2 = _cr(pts, min(1, t + 0.02))[:3]; x1, y1, z1 = _cr(pts, max(0, t - 0.02))[:3]
            T = Vector((x2 - x1, y2 - y1, z2 - z1)).normalized(); A = Vector((1, 0, 0)); B = T.cross(A).normalized(); A = B.cross(T).normalized()
            R.append([V(x, y, z) + (A * (math.sin(2 * math.pi * j / 12) * rx) + B * (math.cos(2 * math.pi * j / 12) * ry)) * s for j in range(12)])
        _loft(F, R, coat, cap0=False)
        bx, by, bz = pts[-1][:3]
        F.cyl(V(bx, by - 0.012, (0.07 - zoff) / s), V(bx, by, (0.07 - zoff) / s + 0.075), 0.06 * s, 0.045 * s, hoof, 14)   # casco
        F.cyl(V(bx, by - 0.012, (0.07 - zoff) / s + 0.07), V(bx, by, (0.07 - zoff) / s + 0.1), 0.05 * s, 0.04 * s, mane, 10)  # cerneja
    for sx in (-1, 1):
        x = sx * 0.13
        leg([(x * 0.95, -0.40, 1.08, 0.105, 0.15), (x, -0.44, 0.88, 0.095, 0.12), (x, -0.465, 0.70, 0.07, 0.085), (x, -0.47, 0.56, 0.058, 0.07),
             (x, -0.47, 0.42, 0.043, 0.053), (x, -0.47, 0.27, 0.042, 0.05), (x, -0.475, 0.19, 0.05, 0.06), (x, -0.495, 0.14, 0.04, 0.044), (x, -0.515, 0.11, 0.044, 0.048)], False)
        leg([(x * 1.05, 0.46, 1.16, 0.14, 0.2), (x * 1.08, 0.44, 0.92, 0.125, 0.17), (x * 1.04, 0.56, 0.74, 0.08, 0.105), (x, 0.66, 0.58, 0.057, 0.075),
             (x, 0.70, 0.50, 0.05, 0.072), (x, 0.665, 0.36, 0.043, 0.053), (x, 0.655, 0.25, 0.042, 0.05), (x, 0.65, 0.18, 0.05, 0.06), (x, 0.625, 0.13, 0.04, 0.044), (x, 0.60, 0.11, 0.044, 0.048)], False)
    if not centaur:
        # ---------- orejas, ojos, ollares ----------
        for sx in (-1, 1):
            b0 = V(sx * 0.055, -0.93, 1.83); tip = V(sx * 0.075, -0.90, 1.97)
            F.cyl(b0, tip, 0.032 * s, 0.004 * s, coat, 8, sy=0.55)
            F.sphere(V(sx * 0.083, -1.0, 1.73), (0.018 * s, 0.022 * s, 0.016 * s), bit, 10, 6)
            F.sphere(V(sx * 0.035, -1.27, 1.465), (0.014 * s, 0.01 * s, 0.018 * s), mat_dark(bit), 8, 6)
        # ---------- crin: mechones que caen hacia un costado desde la cresta, y copete ----------
        rows = []
        for k in range(14):
            t = k / 13; y, z = _cr(SP, 0.52 + 0.17 * t)[:2]; base = surf(y, 0.0); c = Vector((base.x, base.y, base.z))
            row = []
            for j in range(5):
                u = j / 4; L = (0.10 + 0.03 * math.sin(k * 2.3)) * u
                row.append(V(c.x + 0.025 + 0.07 * u + 0.012 * math.sin(k * 3.1 + j), c.y + 0.02 * u, c.z + 0.035 - L))
            rows.append(row)
        F.sheet(rows, mane, 0.03 * s)
        F.sheet([[V(0.0 + 0.02 * j, -0.98 - 0.03 * j, 1.80 - 0.04 * j), V(0.03 + 0.02 * j, -0.99 - 0.03 * j, 1.80 - 0.045 * j)] for j in range(4)], mane, 0.02 * s)
    # ---------- cola: tres mechones que salen juntos y se abren un poco ----------
    for q, (dx, dy, ph) in enumerate(((0, 0, 0.0), (0.03, 0.01, 1.3), (-0.03, 0.012, 2.4), (0.012, -0.03, 3.7), (-0.014, 0.035, 5.1))):
        L = 1 - 0.07 * q
        pts = [(dx * 0.3, 0.84, 1.33, 0.05, 0.05), (dx * 0.6, 0.93 + dy * 0.3, 1.25, 0.06, 0.06), (dx, 0.99 + dy * 0.6, 1.05, 0.065, 0.06),
               (dx * 1.4 + 0.012 * math.sin(ph), 1.0 + dy, 1.05 - 0.27 * L, 0.06, 0.055), (dx * 1.8 + 0.015 * math.sin(ph * 2), 0.98 + dy, 1.05 - 0.5 * L, 0.04, 0.04), (dx * 2, 0.96 + dy, 1.05 - 0.62 * L, 0.01, 0.01)]
        R = []
        for i in range(14):
            t = i / 13; x, y, z, rx, ry = _cr(pts, t); x2, y2, z2 = _cr(pts, min(1, t + 0.03))[:3]; x1, y1, z1 = _cr(pts, max(0, t - 0.03))[:3]
            T = Vector((x2 - x1, y2 - y1, z2 - z1)).normalized(); A = Vector((1, 0, 0)); B = T.cross(A).normalized(); A = B.cross(T).normalized()
            R.append([V(x, y, z) + (A * math.sin(2 * math.pi * j / 8) * rx + B * math.cos(2 * math.pi * j / 8) * ry) * s for j in range(8)])
        _loft(F, R, mane)
    if centaur: return
    # ---------- arreos: manta, silla, cincha, estriberas y estribos ----------
    def drape(y0_, y1_, a0, a1, off, ny, na):
        return [[surf(y0_ + (y1_ - y0_) * i / (ny - 1), a0 + (a1 - a0) * j / (na - 1), off) for j in range(na)] for i in range(ny)]
    W = lambda r: [[V(p.x, p.y, p.z) for p in row] for row in r]
    F.sheet(W(drape(-0.30, 0.34, -1.45, 1.45, 0.012, 7, 11)), blanket, 0.012 * s)                     # manta del reino
    F.sheet(W(drape(-0.20, 0.24, -1.05, 1.05, 0.03, 6, 9)), leather, 0.03 * s)                         # asiento
    for yy, hgt in ((-0.19, 0.08), (0.24, 0.07)):                                                       # arzones
        top = surf(yy, 0.0, 0.03); F.cyl(V(top.x, top.y, top.z), V(top.x, top.y, top.z + hgt), 0.11 * s, 0.07 * s, leather, 12, sy=0.45)
    gy = -0.24; g = [surf(gy, -math.pi + 2 * math.pi * j / 15, 0.006) for j in range(16)]                 # cincha
    for k in range(15):
        if abs(math.cos(-math.pi + 2 * math.pi * k / 15)) < 0.99: F.cyl(V(g[k].x, g[k].y, g[k].z), V(g[k + 1].x, g[k + 1].y, g[k + 1].z), 0.012 * s, 0.012 * s, leather, 5)
    for sx in (-1, 1):
        top = surf(0.02, sx * 1.35, 0.02); bot = V(sx * 0.33, 0.02, 0.88)
        F.cyl(V(top.x, top.y, top.z), bot, 0.01 * s, 0.01 * s, leather, 5)
        F.cyl(bot + Vector((0, -0.035 * s, -0.04 * s)), bot + Vector((0, 0.035 * s, -0.04 * s)), 0.012 * s, 0.012 * s, bit, 6)          # estribo
        for dy in (-0.035, 0.035): F.cyl(bot, bot + Vector((0, dy * s, -0.04 * s)), 0.007 * s, 0.007 * s, bit, 5)
    # ---------- cabezada y riendas ----------
    def band(y, off=0.008, r=0.009):
        g = [surf(y, -math.pi + 2 * math.pi * j / 13, off) for j in range(14)]
        for k in range(13): F.cyl(V(g[k].x, g[k].y, g[k].z), V(g[k + 1].x, g[k + 1].y, g[k + 1].z), r * s, r * s, leather, 5)
    band(-1.17); band(-0.95); band(-1.03, 0.008, 0.007)
    mouth = surf(-1.235, math.pi / 2, 0.01); mouth = V(0, mouth.y, mouth.z - 0.02)
    for sx in (-1, 1): F.cyl(mouth + Vector((sx * 0.055 * s, 0, 0)), mouth + Vector((sx * 0.075 * s, 0, 0)), 0.018 * s, 0.018 * s, bit, 10)   # argollas del bocado
    if hands:
        for h in hands:
            for sx in (-1, 1):
                a = mouth + Vector((sx * 0.065 * s, 0, 0)); prev = a
                for k in range(1, 9):
                    t = k / 8; p = a.lerp(h, t) - Vector((0, 0, 0.12 * s * math.sin(math.pi * t)))   # la rienda cae un poco
                    F.cyl(prev, p, 0.0065 * s, 0.0065 * s, leather, 5); prev = p
    # ---------- barda (caballero): tela del reino que cae del cuerpo hasta medio muslo, con pliegues ----------
    if barding:
        rows = []
        for i in range(11):
            y = -0.66 + 1.42 * i / 10; row = []
            for j in range(21):
                a = -2.25 + 4.5 * j / 20
                if abs(a) < 1.55: p = surf(y, a, 0.035)
                else:
                    e = surf(y, math.copysign(1.55, a), 0.035); d = (abs(a) - 1.55) / 0.7
                    hem = 0.62 + 0.04 * math.sin(i * 1.9) ; fold = 0.018 * math.sin(i * 2.6 + j) * d
                    p = Vector((e.x + math.copysign(0.02 + fold, a), e.y, e.z - (e.z - hem) * d))
                row.append(V(p.x, p.y, p.z))
            rows.append(row)
        F.sheet(rows, barding, 0.012 * s)
        F.sheet(W(drape(-0.92, -0.62, -1.5, 1.5, 0.03, 5, 9)), barding, 0.01 * s)                       # cuello
    if chanfron: F.sheet(W(drape(-1.16, -0.94, -1.1, 1.1, 0.02, 6, 9)), chanfron, 0.012 * s)            # testera de acero

_DARK = {}
def mat_dark(m):
    """ollares: el mismo material oscuro de los ojos"""
    return m
